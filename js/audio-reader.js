/* ============================================================================
   audio-reader.js — Dual-Mode Multi-Language Bible Audio Narration Engine
   Mode 1 ('mp3'):      Streams official studio human MP3 narration when
                        available (e.g., Romanian Cornilescu & KJV via
                        audio.bible.helloao.org) with speed, 15s skip & auto-next.
   Mode 2 ('tts'):      Language-aware verse-by-verse browser SpeechSynthesis
                        (English & Romanian offline voices) with live verse
                        highlighting, auto-scrolling & silent-TTS safety guard.
   Mode 3 ('external'): For languages without built-in browser TTS or direct
                        MP3 feeds (Asante Twi, Akuapem Twi, Éwé), provides a
                        direct 1-tap chapter link to official human audio.
   ============================================================================ */
(function (global) {
  'use strict';

  const ttsSupported = Boolean(
    typeof global.speechSynthesis !== 'undefined' &&
    typeof global.SpeechSynthesisUtterance !== 'undefined'
  );
  const mp3Supported = typeof global.Audio === 'function';
  const supported = ttsSupported || mp3Supported;

  const state = {
    supported: supported,
    mode: 'tts',            // 'mp3' | 'tts' | 'external'
    playing: false,
    paused: false,
    panelOpen: false,
    lang: 'en',
    ttsLang: 'en-US',
    translationName: '',
    hasStudioMp3: false,
    audioUrl: null,
    externalAudioUrl: null,
    mp3Time: 0,
    mp3Duration: 0,
    queue: [],
    currentIndex: -1,
    currentVerseNum: null,
    bookId: null,
    chapter: null,
    unitId: null,
    headingTitle: '',
    isStory: false,
    storyId: null,
    storyTitle: '',
    storyParaIdx: -1,
    rate: 1.0,
    voiceURI: '',
    autoNext: true,
    allVoices: [],
    voices: [],
    runToken: 0,
    consecutiveFastEnds: 0,
    lastError: null
  };

  let mp3El = null;
  let lastChapterArgs = null; // Stores last startChapter args so user can toggle MP3 <-> Device Voice cleanly
  const listeners = [];
  let onChapterFinishedCb = null;

  function emit(reason) {
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](getSnapshot(), reason); } catch (_e) {}
    }
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  }

  function setOnChapterFinished(fn) {
    onChapterFinishedCb = typeof fn === 'function' ? fn : null;
  }

  function matchesTargetLang(voiceLang, targetCode) {
    const vl = String(voiceLang || '').toLowerCase().replace(/_/g, '-');
    const tc = String(targetCode || 'en').toLowerCase();
    if (tc === 'zh_hk') {
      return vl.startsWith('zh-hk') || vl.startsWith('yue') || vl.startsWith('zh-tw') || vl.startsWith('zh-hant');
    }
    if (tc === 'zh_cn') {
      return vl.startsWith('zh-cn') || vl.startsWith('zh-sg') || vl.startsWith('cmn') || vl.startsWith('zh-hans') || vl === 'zh';
    }
    return vl.startsWith(tc.slice(0, 2));
  }

  function scoreVoice(v, targetLangCode) {
    const lang = String(v.lang || '').toLowerCase().replace(/_/g, '-');
    const name = String(v.name || '').toLowerCase();
    const tc = String(targetLangCode || 'en').toLowerCase();
    if (!matchesTargetLang(lang, tc)) return -100;

    let score = 100;
    if (tc === 'zh_hk') {
      if (lang.startsWith('zh-hk') || lang.startsWith('yue') || name.includes('cantonese') || name.includes('hong kong') || name.includes('粵') || name.includes('粤')) score += 80;
    } else if (tc === 'zh_cn') {
      if (lang.startsWith('zh-cn') || name.includes('mandarin') || name.includes('mainland') || name.includes('普通话')) score += 80;
    }
    if (name.includes('natural') || name.includes('neural') || name.includes('enhanced') || name.includes('premium')) score += 60;
    if (name.includes('online')) score += 25;
    if (name.includes('aria') || name.includes('guy') || name.includes('sonia') || name.includes('ryan') || name.includes('libby') || name.includes('samantha') || name.includes('daniel') || name.includes('alina') || name.includes('emil') || name.includes('ioana') || name.includes('denise') || name.includes('henri') || name.includes('thomas') || name.includes('amélie') || name.includes('amelie') || name.includes('audrey') || name.includes('hortense') || name.includes('tracy') || name.includes('danny') || name.includes('hiugaai') || name.includes('hiumaan') || name.includes('sinji') || name.includes('xiaoxiao') || name.includes('yunxi') || name.includes('huihui') || name.includes('yaoyao') || name.includes('tingting') || name.includes('google')) score += 20;
    if (v.default) score += 10;
    return score;
  }

  function filterVoicesForLang(langCode) {
    const tc = String(langCode || 'en').toLowerCase();
    let matching = state.allVoices.filter(function (v) {
      return matchesTargetLang(v.lang, tc);
    });
    if (matching.length === 0 && (tc === 'zh_hk' || tc === 'zh_cn')) {
      matching = state.allVoices.filter(function (v) {
        return String(v.lang || '').toLowerCase().startsWith('zh');
      });
    }
    matching.sort(function (a, b) {
      const diff = scoreVoice(b, tc) - scoreVoice(a, tc);
      if (diff !== 0) return diff;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
    state.voices = matching;
    return matching;
  }

  function loadVoices() {
    if (!ttsSupported) return [];
    let raw = [];
    try { raw = global.speechSynthesis.getVoices() || []; } catch (_e) { raw = []; }
    state.allVoices = raw;
    filterVoicesForLang(state.lang || 'en');
    emit('voices');
    return state.voices;
  }

  if (ttsSupported) {
    loadVoices();
    try {
      if (typeof global.speechSynthesis.addEventListener === 'function') {
        global.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      } else {
        global.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } catch (_e) {}
  }

  function pickVoice() {
    if (state.allVoices.length === 0) loadVoices();
    const langVoices = filterVoicesForLang(state.lang || 'en');
    if (state.voiceURI) {
      for (let i = 0; i < langVoices.length; i++) {
        if (langVoices[i].voiceURI === state.voiceURI) return langVoices[i];
      }
    }
    return langVoices[0] || null;
  }

  function prepareSpokenText(text, lang) {
    let s = String(text || '');
    if (lang === 'ro') {
      s = s
        .replace(/\bDOMNULUI\b/g, 'Domnului')
        .replace(/\bDOMNUL\b/g, 'Domnul')
        .replace(/\bDUMNEZEU\b/g, 'Dumnezeu');
    } else if (lang === 'fr') {
      s = s
        .replace(/\bÉTERNEL\b/g, 'Éternel')
        .replace(/\bSEIGNEUR\b/g, 'Seigneur')
        .replace(/\bDIEU\b/g, 'Dieu');
    } else {
      s = s
        .replace(/\bLORD'S\b/g, "Lord's")
        .replace(/\bLORD’S\b/g, "Lord’s")
        .replace(/\bLORD\b/g, 'Lord')
        .replace(/\bGOD\b/g, 'God')
        .replace(/\bIN THE\b/g, 'In the');
    }
    return s.replace(/[—–]/g, ', ').replace(/\s+/g, ' ').trim();
  }

  function buildQueue(chapterData, activeUnit, showFullChapter, headingTitle, lang) {
    const queue = [];
    const filterActive = Boolean(activeUnit && !activeUnit.isWholeChapter && !showFullChapter);

    if (headingTitle && lang === 'en') {
      const spokenTitle = String(headingTitle)
        .replace(/^1\s+/, 'First ')
        .replace(/^2\s+/, 'Second ')
        .replace(/^3\s+/, 'Third ')
        .replace(/(\d+):(\d+)[–-](\d+)/, 'chapter $1, verses $2 through $3')
        .replace(/\s+(\d+)$/, ', chapter $1');
      queue.push({ kind: 'intro', verseNum: null, text: spokenTitle + '.' });
    }

    const blocks = (chapterData && Array.isArray(chapterData.blocks)) ? chapterData.blocks : [];
    for (let i = 0; i < blocks.length; i++) {
      const blk = blocks[i];
      if (blk.type === 'subtitle' && (!filterActive || activeUnit.startVerse === 1)) {
        const sub = prepareSpokenText(blk.text, lang);
        if (sub) queue.push({ kind: 'subtitle', verseNum: null, text: sub });
      } else if (blk.type === 'paragraph' && Array.isArray(blk.items)) {
        for (let k = 0; k < blk.items.length; k++) {
          const v = blk.items[k];
          if (filterActive) {
            if (v.number < activeUnit.startVerse) continue;
            if (!activeUnit.isEndOfChapter && v.number > activeUnit.endVerse) continue;
          }
          const clean = prepareSpokenText(v.plain, lang);
          if (clean) {
            queue.push({ kind: 'verse', verseNum: v.number, text: clean });
          }
        }
      }
    }
    return queue;
  }

  function destroyMp3() {
    if (mp3El) {
      try {
        mp3El.pause();
        mp3El.onended = null;
        mp3El.onerror = null;
        mp3El.ontimeupdate = null;
        mp3El.onloadedmetadata = null;
        mp3El.src = '';
      } catch (_e) {}
      mp3El = null;
    }
    state.mp3Time = 0;
    state.mp3Duration = 0;
  }

  function cancelSpeech() {
    if (!ttsSupported) return;
    try { global.speechSynthesis.cancel(); } catch (_e) {}
  }

  function startMp3Playback(url) {
    if (typeof url !== 'string' || !url.startsWith('https://audio.bible.helloao.org/')) {
      return false;
    }
    destroyMp3();
    cancelSpeech();

    const token = ++state.runToken;
    state.mode = 'mp3';
    state.playing = true;
    state.paused = false;
    state.currentVerseNum = null;
    state.lastError = null;
    emit('progress');

    try {
      const audio = new global.Audio(url);
      audio.playbackRate = Math.max(0.6, Math.min(2.0, Number(state.rate) || 1.0));
      mp3El = audio;

      audio.onloadedmetadata = function () {
        if (token !== state.runToken) return;
        state.mp3Duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        emit('progress');
      };

      audio.ontimeupdate = function () {
        if (token !== state.runToken) return;
        state.mp3Time = audio.currentTime || 0;
        if (Number.isFinite(audio.duration)) state.mp3Duration = audio.duration;
        emit('progress');
      };

      audio.onended = function () {
        if (token !== state.runToken) return;
        destroyMp3();
        finishPlayback();
      };

      audio.onerror = function () {
        if (token !== state.runToken) return;
        destroyMp3();
        // If studio MP3 fails (e.g., offline), fall back cleanly to device TTS if available
        if (ttsSupported && state.ttsLang && state.queue.length > 0) {
          state.mode = 'tts';
          state.currentIndex = 0;
          state.consecutiveFastEnds = 0;
          state.lastError = null;
          speakCurrent();
        } else {
          state.playing = false;
          state.paused = false;
          state.lastError = state.lang === 'ro'
            ? 'Nu s-a putut reda audio studio acum. Verifică internetul sau încearcă vocea dispozitivului.'
            : (state.lang === 'fr'
                ? 'Impossible de lire l’audio studio pour le moment. Vérifiez votre connexion internet.'
                : (state.lang === 'zh_hk'
                    ? '暫時無法播放真人錄音，請檢查網絡連線或切換裝置語音。'
                    : (state.lang === 'zh_cn'
                        ? '暂时无法播放真人录音，请检查网络连接或切换设备语音。'
                        : 'Could not stream studio audio right now. Check your internet connection or try Device Voice.')));
          emit('error');
        }
      };

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (token !== state.runToken) return;
          state.playing = false;
          state.paused = true;
          emit('pause');
        });
      }
      return true;
    } catch (_e) {
      return false;
    }
  }

  function speakCurrent() {
    if (!ttsSupported || !state.playing) return;
    if (state.currentIndex < 0 || state.currentIndex >= state.queue.length) {
      finishPlayback();
      return;
    }

    const item = state.queue[state.currentIndex];
    state.currentVerseNum = item.verseNum;
    state.storyParaIdx = (typeof item.paraIdx === 'number') ? item.paraIdx : -1;
    emit('progress');

    const token = ++state.runToken;
    const startedAt = Date.now();
    cancelSpeech();

    const utt = new global.SpeechSynthesisUtterance(item.text);
    const voice = pickVoice();
    if (voice) {
      utt.voice = voice;
      utt.lang = voice.lang || state.ttsLang || 'en-US';
    } else {
      utt.lang = state.ttsLang || 'en-US';
    }
    utt.rate = Math.max(0.6, Math.min(2.0, Number(state.rate) || 1.0));
    utt.pitch = 1.0;

    utt.onend = function () {
      if (token !== state.runToken || !state.playing) return;
      const elapsed = Date.now() - startedAt;
      if (elapsed < 150) {
        state.consecutiveFastEnds++;
        if (state.consecutiveFastEnds >= 3) {
          state.runToken++;
          state.playing = false;
          state.paused = false;
          state.currentIndex = -1;
          state.currentVerseNum = null;
          state.lastError = state.isStory
            ? (state.lang === 'fr'
                ? 'Aucune voix de lecture n’a répondu dans ce navigateur. Vous pouvez lire l’histoire à haute voix ensemble, ou ouvrir Selah dans Edge, Chrome ou Safari.'
                : (state.lang === 'ro'
                    ? 'Nicio voce de citire nu a răspuns în acest browser. Puteți citi povestea cu voce tare împreună sau deschide Selah în Edge, Chrome sau Safari.'
                    : (state.lang === 'zh_hk'
                        ? '此瀏覽器暫無粵語朗讀語音。建議親子一起朗讀故事，或在 Edge、Chrome 或 Safari 開啟。'
                        : (state.lang === 'zh_cn'
                            ? '此浏览器暂无普通话朗读语音。建议亲子一起朗读故事，或在 Edge、Chrome 或 Safari 打开。'
                            : 'No active speech voice responded in this browser. You can read the story aloud together, or open Selah in Edge, Chrome, or Safari for voice read-aloud.'))))
            : (state.lang === 'ro'
                ? 'Nicio voce românească nu este instalată în acest browser. Folosește Biblia Cornilescu pentru audio studio MP3 sau deschide în Edge/Safari.'
                : (state.lang === 'fr'
                    ? 'Aucune voix française n’a répondu dans ce navigateur. Essayez une autre voix ou ouvrez Selah dans Edge ou Safari.'
                    : (state.lang === 'zh_hk'
                        ? '此瀏覽器暫無粵語裝置語音。請使用「和合本 (粵語)」收聽內置真人粵語錄音，或在 Edge / Safari 開啟。'
                        : (state.lang === 'zh_cn'
                            ? '此浏览器暂无普通话设备语音。请使用“和合本 (简体)”收听内置真人普通话录音，或在 Edge / Safari 打开。'
                            : 'No active speech voice responded on this browser. Try selecting a different voice above or opening in Edge, Chrome, or Safari.'))));
          emit('error');
          return;
        }
      } else {
        state.consecutiveFastEnds = 0;
      }
      state.currentIndex++;
      if (state.currentIndex < state.queue.length) {
        speakCurrent();
      } else {
        finishPlayback();
      }
    };

    utt.onerror = function (ev) {
      if (token !== state.runToken) return;
      const errType = ev && ev.error ? ev.error : '';
      if (errType === 'canceled' || errType === 'interrupted') return;
      state.playing = false;
      state.paused = false;
      state.lastError = state.isStory
        ? (state.lang === 'fr'
            ? 'La lecture vocale s’est mise en pause — vous pouvez lire l’histoire à haute voix ensemble !'
            : (state.lang === 'ro'
                ? 'Citirea cu voce tare s-a oprit — puteți citi povestea împreună!'
                : (state.lang === 'zh_hk'
                    ? '語音朗讀已暫停 — 歡迎家長與小朋友一起朗讀！'
                    : (state.lang === 'zh_cn'
                        ? '语音朗读已暂停 — 欢迎家长与小朋友一起朗读！'
                        : 'Story voice paused—you can read the story aloud together!'))))
        : (state.lang === 'ro'
            ? 'Citirea audio s-a oprit. Încearcă o altă voce sau audio studio.'
            : (state.lang === 'fr'
                ? 'La lecture audio s’est arrêtée. Essayez une autre voix.'
                : (state.lang === 'zh_hk'
                    ? '朗讀已停止，請嘗試切換其他語音或使用真人錄音。'
                    : (state.lang === 'zh_cn'
                        ? '朗读已停止，请尝试切换其他语音或使用真人录音。'
                        : 'Audio narration stopped (' + (errType || 'voice unavailable') + '). Try selecting another voice.'))));
      emit('error');
    };

    try {
      global.speechSynthesis.speak(utt);
    } catch (_e) {
      state.playing = false;
      state.paused = false;
      emit('error');
    }
  }

  function finishPlayback() {
    state.runToken++;
    state.playing = false;
    state.paused = false;
    state.currentVerseNum = null;
    state.storyParaIdx = -1;
    const wasStory = state.isStory;
    const finishedCtx = {
      bookId: state.bookId,
      chapter: state.chapter,
      unitId: state.unitId,
      autoNext: state.autoNext,
      isStory: wasStory,
      storyId: state.storyId
    };
    state.currentIndex = -1;
    emit('ended');
    if (!wasStory && onChapterFinishedCb) {
      onChapterFinishedCb(finishedCtx);
    }
  }

  function startStory(story, ageGroup, lang) {
    if (!ttsSupported || !story) return false;
    destroyMp3();
    cancelSpeech();

    const variant = (ageGroup === 'little' && story.littleOnes) ? story.littleOnes : story.growingKids;
    if (!variant || !Array.isArray(variant.paragraphs)) return false;

    const storyLang = (lang === 'fr' || lang === 'ro' || lang === 'zh_hk' || lang === 'zh_cn') ? lang : 'en';
    const ttsLang = storyLang === 'fr' ? 'fr-FR'
      : (storyLang === 'ro' ? 'ro-RO'
          : (storyLang === 'zh_hk' ? 'zh-HK'
              : (storyLang === 'zh_cn' ? 'zh-CN' : 'en-GB')));
    const introText = storyLang === 'fr'
      ? (story.title + '. ' + story.refLabel + '.')
      : (storyLang === 'ro'
          ? (story.title + '. ' + story.refLabel + '.')
          : (storyLang === 'zh_hk' || storyLang === 'zh_cn'
              ? (story.title + '。' + story.refLabel + '。')
              : (story.title + '. From ' + story.refLabel + '.')));
    const versePrefix = storyLang === 'fr'
      ? 'Verset à retenir, '
      : (storyLang === 'ro' ? 'Verset de memorat, '
          : (storyLang === 'zh_hk' ? '親子背誦金句，'
              : (storyLang === 'zh_cn' ? '亲子背诵金句，' : 'Memory verse, ')));
    const prayerPrefix = storyLang === 'fr'
      ? 'Prions ensemble. '
      : (storyLang === 'ro' ? 'Să ne rugăm împreună. '
          : (storyLang === 'zh_hk' ? '我們一起禱告。'
              : (storyLang === 'zh_cn' ? '我们一起祷告。' : 'Let us pray. ')));

    const queue = [];
    queue.push({ kind: 'intro', verseNum: null, paraIdx: -1, text: prepareSpokenText(introText, storyLang) });
    for (let i = 0; i < variant.paragraphs.length; i++) {
      const clean = prepareSpokenText(variant.paragraphs[i], storyLang);
      if (clean) queue.push({ kind: 'story-para', verseNum: null, paraIdx: i, text: clean });
    }
    if (story.memoryVerse && story.memoryVerse.text) {
      queue.push({ kind: 'story-verse', verseNum: null, paraIdx: -2, text: versePrefix + story.memoryVerse.ref + ': ' + prepareSpokenText(story.memoryVerse.text, storyLang) });
    }
    if (variant.prayer) {
      queue.push({ kind: 'story-prayer', verseNum: null, paraIdx: -3, text: prayerPrefix + prepareSpokenText(variant.prayer, storyLang) });
    }

    state.isStory = true;
    state.storyId = story.id;
    state.storyTitle = story.title;
    state.storyParaIdx = -1;
    state.bookId = null;
    state.chapter = null;
    state.unitId = null;
    state.headingTitle = story.title;
    state.lang = storyLang;
    state.ttsLang = ttsLang;
    state.translationName = storyLang === 'fr' ? 'Histoire enfants'
      : (storyLang === 'ro' ? 'Poveste copii'
          : (storyLang === 'zh_hk' ? '兒童聖經故事'
              : (storyLang === 'zh_cn' ? '儿童圣经故事' : 'Kids Story')));
    state.audioUrl = null;
    state.hasStudioMp3 = false;
    state.externalAudioUrl = null;
    state.panelOpen = false;
    state.mode = 'tts';
    state.lastError = null;
    state.consecutiveFastEnds = 0;
    filterVoicesForLang(storyLang);
    state.queue = queue;
    state.currentIndex = 0;
    state.playing = true;
    state.paused = false;
    speakCurrent();
    return true;
  }

  function startChapter(chapterData, options) {
    if (!supported) return false;
    const opts = options || {};
    lastChapterArgs = { chapterData: chapterData, options: opts };

    const trObj = (global.BibleAPI && global.BibleAPI.TRANSLATION_MAP[chapterData.translation]) || null;
    const lang = (trObj && trObj.lang) || 'en';
    const ttsLang = (trObj && trObj.ttsLang !== undefined) ? trObj.ttsLang : 'en-US';

    state.isStory = false;
    state.storyId = null;
    state.storyTitle = '';
    state.storyParaIdx = -1;
    state.bookId = chapterData.bookId;
    state.chapter = chapterData.chapter;
    state.unitId = opts.activeUnit ? opts.activeUnit.id : null;
    state.headingTitle = opts.headingTitle || '';
    state.lang = lang;
    state.ttsLang = ttsLang;
    state.translationName = trObj ? trObj.shortName : chapterData.translation;
    state.audioUrl = chapterData.audioUrl || null;
    state.hasStudioMp3 = Boolean(chapterData.audioUrl && mp3Supported);
    state.externalAudioUrl = (trObj && trObj.youVersionSlug && global.BibleAPI)
      ? global.BibleAPI.getYouVersionUrl(chapterData.bookId, chapterData.chapter, trObj.youVersionSlug)
      : null;
    state.panelOpen = true;
    state.lastError = null;
    state.consecutiveFastEnds = 0;

    filterVoicesForLang(lang);
    state.queue = buildQueue(chapterData, opts.activeUnit, opts.showFullChapter, opts.headingTitle, lang);

    // Languages without built-in browser TTS and without direct MP3 (e.g., Twi & Éwé):
    // open clean external human-audio mode instead of broken English-accented speech.
    if (!state.hasStudioMp3 && !ttsLang) {
      destroyMp3();
      cancelSpeech();
      state.mode = 'external';
      state.playing = false;
      state.paused = false;
      state.currentIndex = -1;
      state.currentVerseNum = null;
      emit('mode');
      return true;
    }

    // Prefer real human Studio MP3 when available (unless user requested a specific verse or forced TTS mode)
    const preferMp3 = state.hasStudioMp3 && !opts.startVerse && opts.forceMode !== 'tts';
    if (preferMp3) {
      return startMp3Playback(state.audioUrl);
    }

    // Fallback to verse-by-verse device TTS
    if (!ttsSupported || state.queue.length === 0) return false;
    destroyMp3();
    state.mode = 'tts';
    state.playing = true;
    state.paused = false;

    let startIdx = 0;
    if (opts.startVerse) {
      const found = state.queue.findIndex(function (it) { return it.verseNum === Number(opts.startVerse); });
      if (found >= 0) startIdx = found;
    }
    state.currentIndex = startIdx;
    speakCurrent();
    return true;
  }

  function switchAudioMode(targetMode) {
    if (!lastChapterArgs) return;
    const opts = Object.assign({}, lastChapterArgs.options, {
      forceMode: targetMode,
      startVerse: targetMode === 'mp3' ? null : lastChapterArgs.options.startVerse
    });
    startChapter(lastChapterArgs.chapterData, opts);
  }

  function pause() {
    if (!state.playing) return;
    if (state.mode === 'mp3' && mp3El) {
      try { mp3El.pause(); } catch (_e) {}
      state.playing = false;
      state.paused = true;
      emit('pause');
      return;
    }
    state.runToken++;
    cancelSpeech();
    state.playing = false;
    state.paused = true;
    emit('pause');
  }

  function resume() {
    if (!state.paused) return;
    if (state.mode === 'mp3' && mp3El) {
      state.playing = true;
      state.paused = false;
      try { mp3El.play(); } catch (_e) {}
      emit('progress');
      return;
    }
    if (!ttsSupported || state.queue.length === 0) return;
    if (state.currentIndex < 0 || state.currentIndex >= state.queue.length) {
      state.currentIndex = 0;
    }
    state.playing = true;
    state.paused = false;
    state.consecutiveFastEnds = 0;
    state.lastError = null;
    speakCurrent();
  }

  function stop(closePanel) {
    state.runToken++;
    destroyMp3();
    cancelSpeech();
    state.playing = false;
    state.paused = false;
    state.currentIndex = -1;
    state.currentVerseNum = null;
    state.storyParaIdx = -1;
    if (closePanel) state.panelOpen = false;
    emit('stop');
  }

  function stepVerse(delta) {
    if (state.mode === 'mp3' && mp3El) {
      const nextTime = Math.max(0, Math.min(state.mp3Duration || 9999, (mp3El.currentTime || 0) + (delta * 15)));
      try { mp3El.currentTime = nextTime; } catch (_e) {}
      state.mp3Time = nextTime;
      emit('progress');
      return;
    }
    if (state.queue.length === 0) return;
    let baseIdx = state.currentIndex;
    if (baseIdx < 0) {
      baseIdx = delta > 0 ? -1 : state.queue.length;
    }
    const nextIdx = Math.max(0, Math.min(state.queue.length - 1, baseIdx + delta));
    state.currentIndex = nextIdx;
    state.lastError = null;
    if (state.playing) {
      speakCurrent();
    } else {
      state.paused = true;
      state.currentVerseNum = state.queue[nextIdx].verseNum;
      emit('progress');
    }
  }

  function configure(partial) {
    if (!partial || typeof partial !== 'object') return;
    let shouldRestartTts = false;
    let changed = false;
    if (partial.rate !== undefined) {
      const nextRate = Number(partial.rate) || 1.0;
      if (Math.abs(nextRate - state.rate) > 0.001) {
        state.rate = nextRate;
        changed = true;
        if (state.mode === 'mp3' && mp3El) {
          try { mp3El.playbackRate = Math.max(0.6, Math.min(2.0, nextRate)); } catch (_e) {}
        } else if (state.playing && state.mode === 'tts') {
          shouldRestartTts = true;
        }
      }
    }
    if (partial.voiceURI !== undefined) {
      const nextUri = String(partial.voiceURI || '');
      if (nextUri !== state.voiceURI) {
        state.voiceURI = nextUri;
        changed = true;
        if (state.playing && state.mode === 'tts') shouldRestartTts = true;
      }
    }
    if (partial.autoNext !== undefined) {
      const nextAuto = Boolean(partial.autoNext);
      if (nextAuto !== state.autoNext) {
        state.autoNext = nextAuto;
        changed = true;
      }
    }
    if (partial.panelOpen !== undefined) {
      const nextOpen = Boolean(partial.panelOpen);
      if (nextOpen !== state.panelOpen) {
        state.panelOpen = nextOpen;
        changed = true;
      }
    }
    if (changed) emit('config');
    if (shouldRestartTts) speakCurrent();
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : String(r));
  }

  function getSnapshot() {
    const verseItems = state.queue.filter(function (q) { return q.kind === 'verse'; });
    const verseTotal = verseItems.length;
    let versePos = 0;
    if (state.currentVerseNum !== null) {
      const idx = verseItems.findIndex(function (q) { return q.verseNum === state.currentVerseNum; });
      if (idx >= 0) versePos = idx + 1;
    }

    let pct = 0;
    if (state.mode === 'mp3') {
      pct = state.mp3Duration > 0 ? Math.min(100, Math.round((state.mp3Time / state.mp3Duration) * 100)) : 0;
    } else if (state.queue.length > 0 && state.currentIndex >= 0) {
      pct = Math.round(((state.currentIndex + 1) / state.queue.length) * 100);
    }

    const storyParaTotal = state.isStory
      ? state.queue.filter(function (q) { return q.kind === 'story-para'; }).length
      : 0;

    return {
      supported: state.supported,
      mode: state.mode,
      playing: state.playing,
      paused: state.paused,
      panelOpen: state.panelOpen,
      lang: state.lang,
      ttsLang: state.ttsLang,
      translationName: state.translationName,
      hasStudioMp3: state.hasStudioMp3,
      externalAudioUrl: state.externalAudioUrl,
      mp3TimeLabel: formatSec(state.mp3Time),
      mp3DurationLabel: state.mp3Duration > 0 ? formatSec(state.mp3Duration) : '--:--',
      bookId: state.bookId,
      chapter: state.chapter,
      unitId: state.unitId,
      isStory: state.isStory,
      storyId: state.storyId,
      storyTitle: state.storyTitle,
      storyParaIdx: state.storyParaIdx,
      storyParaTotal: storyParaTotal,
      currentVerseNum: state.currentVerseNum,
      versePos: versePos,
      verseTotal: verseTotal,
      percent: pct,
      rate: state.rate,
      voiceURI: state.voiceURI,
      autoNext: state.autoNext,
      voices: state.voices,
      lastError: state.lastError
    };
  }

  global.addEventListener('beforeunload', function () {
    destroyMp3();
    cancelSpeech();
  });

  global.AudioReader = {
    isSupported: function () { return supported; },
    getSnapshot: getSnapshot,
    subscribe: subscribe,
    setOnChapterFinished: setOnChapterFinished,
    startChapter: startChapter,
    startStory: startStory,
    switchAudioMode: switchAudioMode,
    pause: pause,
    resume: resume,
    stop: stop,
    stepVerse: stepVerse,
    configure: configure,
    loadVoices: loadVoices
  };
})(window);
