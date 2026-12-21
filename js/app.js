/* ============================================================================
   app.js — Selah Main Application Controller
   Supports 6 Jan 1 – Dec 31 Reading Plans + Built-in Multi-Language Reader,
   Audio Narration, Concordance, Kids Bible Stories (Ages 1–10) & Offline Cache
   ============================================================================ */
(function (global) {
  'use strict';

  const Data = global.BibleData;
  const Plan = global.ReadingPlan;
  const API = global.BibleAPI;
  const Store = global.StorageSync;
  const I18n = global.AppI18n;
  const Audio = global.AudioReader;
  const Voice = global.VoiceNav;
  const Stories = global.KidsStories;
  const QR = global.QRCodeGen;

  // Activate user's saved plan immediately before initializing UI
  Plan.setActivePlan(Store.getSettings().planId || 'daily-chrono');

  // ---- Application UI State ----
  const ui = {
    currentView: 'today',
    selectedDayNumber: Plan.getTodayDayNumber(new Date()),
    isShowingLeapDay: (function () {
      const now = new Date();
      return now.getMonth() === 1 && now.getDate() === 29;
    })(),
    readerBookId: 'GEN',
    readerChapter: 1,
    readerUnitId: null,
    readerShowFullChapter: false,
    readerFocusVerse: null,
    readerSettingsOpen: false,
    readerChapterData: null,
    readerFromCache: false,
    readerFallbackNotice: null,
    readerEffectiveTranslation: null,
    readerLoading: false,
    readerError: null,
    readerAbort: null,
    autoStartAudio: false,
    planMonth: new Date().getMonth() + 1,
    planFilter: 'all',
    planQuery: '',
    notesTab: 'notes',
    notesQuery: '',
    pickerOrder: 'chronological',
    pickerSelectedBookId: null,
    pickerQuery: '',
    activeVerseCtx: null,
    concQuery: '',
    concSubmittedQuery: '',
    concScope: 'all',
    concMatchWhole: true,
    concPage: 1,
    concLoading: false,
    concLoadingMore: false,
    concError: null,
    concMeta: null,
    concResults: [],
    concAbort: null,
    concRecent: (function () {
      try {
        const raw = localStorage.getItem('chrono_bible_conc_recent');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.slice(0, 8) : [];
      } catch (_e) { return []; }
    })(),
    offlineDownloading: false,
    beginnerGuideOpen: false,
    planOptionsOpen: false,
    kidsFilter: 'all',
    kidsSelectedId: null,
    installGuideTab: (function () {
      const ua = String(navigator.userAgent || '').toLowerCase();
      if (/iphone|ipad|ipod/.test(ua)) return 'ios';
      if (/android/.test(ua)) return 'android';
      return 'ios';
    })(),
    swRegistration: null,
    updateReady: false,
    parentGateAnswer: null,
    confirmActionFn: null,
    lastFocusedEl: null,
    offlineAbort: null,
    offlineProgress: { completed: 0, total: 0, downloaded: 0, failed: 0 },
    cachedCountByTr: Object.create(null),
    selectedLanUrl: null,
    deferredInstallPrompt: null
  };

  function syncReaderToSelectedDay() {
    const day = Plan.getDayByNumber(ui.selectedDayNumber);
    if (day && day.chapters.length > 0) {
      let target = day.chapters[0];
      for (let i = 0; i < day.chapters.length; i++) {
        if (!Store.isChapterDone(day.chapters[i].id)) {
          target = day.chapters[i];
          break;
        }
      }
      ui.readerBookId = target.bookId;
      ui.readerChapter = target.chapter;
      ui.readerUnitId = target.id;
      ui.readerChapterData = null;
    }
  }
  syncReaderToSelectedDay();

  // ---- Helpers ----
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHex(color) {
    return (typeof color === 'string' && /^#[0-9A-Fa-f]{3,6}$/.test(color)) ? color : '#8B3A2F';
  }

  function getUiLang() {
    const s = Store.getSettings();
    return I18n ? I18n.resolveUiLang(s.uiLang, s.translation) : 'en';
  }

  function tr(key, vars) {
    return I18n ? I18n.t(getUiLang(), key, vars) : key;
  }

  function bookLabel(bookId) {
    if (I18n && typeof I18n.getBookName === 'function') {
      return I18n.getBookName(bookId, getUiLang());
    }
    const b = Data.BOOK_MAP[bookId];
    return b ? b.name : String(bookId || '');
  }

  function unitLabel(unit) {
    if (!unit) return '';
    if (I18n && typeof I18n.formatUnitLabel === 'function') {
      return I18n.formatUnitLabel(unit, getUiLang());
    }
    return Plan.formatUnitLabel(unit, false);
  }

  function formatUnitsSummary(units) {
    if (!Array.isArray(units) || units.length === 0) return '';
    const lang = getUiLang();
    if (lang === 'en') return '';
    const parts = [];
    let i = 0;
    while (i < units.length) {
      const start = units[i];
      if (!start.isWholeChapter) {
        parts.push(unitLabel(start));
        i++;
        continue;
      }
      let j = i;
      while (j + 1 < units.length && units[j + 1].isWholeChapter && units[j + 1].bookId === start.bookId && units[j + 1].chapter === units[j].chapter + 1) {
        j++;
      }
      const bName = bookLabel(start.bookId);
      parts.push(j > i ? (bName + ' ' + start.chapter + '–' + units[j].chapter) : (bName + ' ' + start.chapter));
      i = j + 1;
    }
    const sep = (lang === 'zh_hk' || lang === 'zh_cn') ? '；' : '; ';
    return parts.join(sep);
  }

  function colorLabel(c) {
    if (c === 'gold') return tr('colorGold');
    if (c === 'sage') return tr('colorSage');
    if (c === 'sky') return tr('colorSky');
    if (c === 'rose') return tr('colorRose');
    return c;
  }

  function getShareableAppUrl() {
    if (location && location.protocol === 'https:') {
      return location.origin + location.pathname;
    }
    return (I18n && I18n.PUBLIC_APP_URL) || 'https://arntzencaroline70-sys.github.io/selah-bible-app/';
  }

  function shareAppLink() {
    const url = getShareableAppUrl();
    const title = 'Selah - Bible App';
    const text = tr('shareAppDesc');
    if (navigator.share && typeof navigator.share === 'function') {
      navigator.share({ title: title, text: text, url: url }).catch(function () {});
    } else {
      copyText(url, tr('linkCopiedToast'));
    }
  }

  function getShareableKidsUrl(storyId) {
    const base = getShareableAppUrl();
    const s = Store.getSettings();
    const activeLang = API.getLanguageOptionForTranslation(s.translation);
    const langParam = activeLang && activeLang.id && activeLang.id !== 'en' ? activeLang.id : '';
    const params = [];
    if (langParam) params.push('lang=' + encodeURIComponent(langParam));
    params.push('view=kids');
    if (storyId && Stories && Stories.STORY_MAP[storyId]) {
      params.push('story=' + encodeURIComponent(storyId));
    }
    return base + '?' + params.join('&');
  }

  function shareKidsStoriesLink(storyId) {
    const url = getShareableKidsUrl(storyId);
    const title = 'Selah - ' + tr('kidsTitle');
    const text = tr('kidsSub');
    if (navigator.share && typeof navigator.share === 'function') {
      navigator.share({ title: title, text: text, url: url }).catch(function () {});
    } else {
      copyText(url, tr('kidsLinkCopiedToast'));
    }
  }

  const CHURCH_NAME = 'Hope Baptist Church';
  const CHURCH_WEBSITE_URL = 'https://www.hbchurch.org.uk/';
  const CHURCH_SERMONS_URL = 'https://www.youtube.com/@hopebaptistchurch8939/videos';

  function syncHeaderChurchLinks(isKidsSafe) {
    document.querySelectorAll('[data-church-link], [data-sermons-link]').forEach(function (a) {
      const targetUrl = a.hasAttribute('data-sermons-link') ? CHURCH_SERMONS_URL : CHURCH_WEBSITE_URL;
      if (isKidsSafe) {
        a.removeAttribute('href');
        a.removeAttribute('target');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('tabindex', '-1');
      } else {
        a.setAttribute('href', targetUrl);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        a.removeAttribute('aria-disabled');
        a.removeAttribute('tabindex');
      }
    });
  }

  function applyStaticI18nToDOM() {
    const lang = getUiLang();
    const htmlLang = lang === 'zh_hk' ? 'zh-HK' : (lang === 'zh_cn' ? 'zh-CN' : lang);
    document.documentElement.setAttribute('lang', htmlLang);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = tr(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.setAttribute('placeholder', tr(k));
    });
    const titles = {
      today: 'Selah',
      reader: tr('navReadShort'),
      plan: tr('navPlanShort'),
      timeline: tr('navBooksShort'),
      concordance: tr('navSearchShort'),
      kids: tr('navKidsShort'),
      notes: tr('navSavedShort'),
      sync: tr('navPhoneShort')
    };
    const mTitle = document.getElementById('mobile-header-title');
    if (mTitle) mTitle.textContent = titles[ui.currentView] || 'Selah';

    const chipsWrap = document.getElementById('voice-quick-chips');
    if (chipsWrap) {
      const chipBtns = chipsWrap.querySelectorAll('[data-voice-sample]');
      const chipData = [
        { label: tr('voiceChip1'), sample: tr('voiceChip1') },
        { label: tr('voiceChip2'), sample: tr('voiceChip2') },
        { label: tr('voiceChip3'), sample: tr('voiceChip3') },
        { label: tr('voiceChip4'), sample: 'Open Kids stories' }
      ];
      for (let i = 0; i < chipBtns.length && i < chipData.length; i++) {
        chipBtns[i].textContent = chipData[i].label;
        chipBtns[i].setAttribute('data-voice-sample', chipData[i].sample);
      }
    }
  }

  function openParentGate() {
    const a = 4 + Math.floor(Math.random() * 6);
    const b = 3 + Math.floor(Math.random() * 6);
    ui.parentGateAnswer = a + b;
    const modal = document.getElementById('parent-gate-modal');
    const qEl = document.getElementById('parent-gate-question');
    const inp = document.getElementById('parent-gate-input');
    const errEl = document.getElementById('parent-gate-error');
    if (!modal || !qEl || !inp) return;
    qEl.textContent = tr('parentGatePrompt', { a: a, b: b });
    inp.value = '';
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
    ui.lastFocusedEl = document.activeElement;
    modal.classList.remove('hidden');
    setTimeout(function () { inp.focus(); }, 30);
  }

  function closeParentGate() {
    const modal = document.getElementById('parent-gate-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    ui.parentGateAnswer = null;
    if (ui.lastFocusedEl && typeof ui.lastFocusedEl.focus === 'function') {
      try { ui.lastFocusedEl.focus(); } catch (_e) {}
    }
    ui.lastFocusedEl = null;
  }

  function toggleKidsSafeMode() {
    const s = Store.getSettings();
    if (!s.kidsSafeMode) {
      Store.updateSettings({ kidsSafeMode: true });
      showToast(tr('kidsSafeBanner'));
      return;
    }
    openParentGate();
  }

  function openConfirmModal(message, onConfirm) {
    ui.confirmActionFn = typeof onConfirm === 'function' ? onConfirm : null;
    const modal = document.getElementById('confirm-action-modal');
    const bodyEl = document.getElementById('confirm-action-body');
    if (!modal || !bodyEl) {
      if (ui.confirmActionFn && window.confirm(message)) ui.confirmActionFn();
      return;
    }
    bodyEl.textContent = message;
    ui.lastFocusedEl = document.activeElement;
    modal.classList.remove('hidden');
    const cancelBtn = document.getElementById('btn-cancel-confirm');
    if (cancelBtn) setTimeout(function () { cancelBtn.focus(); }, 30);
  }

  function closeConfirmModal() {
    const modal = document.getElementById('confirm-action-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    ui.confirmActionFn = null;
    if (ui.lastFocusedEl && typeof ui.lastFocusedEl.focus === 'function') {
      try { ui.lastFocusedEl.focus(); } catch (_e) {}
    }
    ui.lastFocusedEl = null;
  }

  function setVoiceUiState(isListening, statusMsg, transcript) {
    const micBtn = document.getElementById('btn-voice-mic-toggle');
    const statusEl = document.getElementById('voice-status-text');
    const txEl = document.getElementById('voice-transcript-box');
    if (micBtn) {
      micBtn.classList.toggle('is-listening', Boolean(isListening));
      micBtn.setAttribute('aria-pressed', isListening ? 'true' : 'false');
    }
    if (statusEl && statusMsg) statusEl.textContent = statusMsg;
    if (txEl) {
      if (transcript) {
        txEl.textContent = '“' + transcript + '”';
        txEl.classList.remove('hidden');
      } else {
        txEl.textContent = '';
        txEl.classList.add('hidden');
      }
    }
  }

  function executeVoiceCommand(cmd, transcript) {
    if (!cmd || cmd.type === 'empty') return;
    if (cmd.type === 'unknown') {
      setVoiceUiState(false, tr('voiceUnrecognized'), transcript || '');
      return;
    }
    closeVoiceModal();

    if (cmd.type === 'scripture') {
      if (cmd.autoListen) ui.autoStartAudio = true;
      openReader(cmd.bookId, cmd.chapter, cmd.verse || null, null);
      showToast((cmd.autoListen ? '▶ ' : '') + cmd.label);
      return;
    }
    if (cmd.type === 'view') {
      if (cmd.view === 'today' && cmd.autoListen) {
        ui.autoStartAudio = true;
        openDayInReader(Plan.getTodayDayNumber(new Date()));
        showToast(tr('todayHeading'));
        return;
      }
      switchView(cmd.view);
      if (cmd.view === 'sync') {
        refreshCacheCount();
        Store.fetchServerInfo().then(function () { renderSyncView(); });
      }
      return;
    }
    if (cmd.type === 'audio') {
      if (!Audio || !Audio.isSupported()) {
        showToast('Audio narration is not available in this browser.');
        return;
      }
      if (cmd.action === 'stop') {
        Audio.stop(true);
        showToast('Audio stopped.');
      } else if (cmd.action === 'pause') {
        Audio.pause();
        showToast('Audio paused.');
      } else {
        if (ui.currentView !== 'reader') {
          ui.autoStartAudio = true;
          openDayInReader(ui.selectedDayNumber);
        } else {
          startAudioNarration(null);
        }
      }
      return;
    }
    if (cmd.type === 'step') {
      if (ui.currentView !== 'reader') {
        openDayInReader(ui.selectedDayNumber);
        return;
      }
      const adj = getAdjacentChapter(ui.readerBookId, ui.readerChapter, cmd.delta > 0 ? 1 : -1);
      if (adj) {
        openReader(adj.bookId, adj.chapter, null, null);
        const bk = Data.BOOK_MAP[adj.bookId];
        showToast((bk ? bk.name : adj.bookId) + ' ' + adj.chapter);
      }
      return;
    }
    if (cmd.type === 'font') {
      const cur = Store.getSettings();
      const nextFs = Math.max(15, Math.min(27, (cur.fontSize || 19) + cmd.delta));
      Store.updateSettings({ fontSize: nextFs, largeUi: Boolean(cmd.largeUi) });
      showToast(tr('readerTextBtn') + ': ' + nextFs + 'px');
      return;
    }
    if (cmd.type === 'theme') {
      Store.updateSettings({ theme: cmd.theme });
      return;
    }
    if (cmd.type === 'simpleMode') {
      if (!Store.getSettings().simpleMode) toggleSimpleMode();
      return;
    }
    if (cmd.type === 'search' && cmd.query) {
      switchView('concordance');
      runConcordanceSearch(cmd.query, false);
      return;
    }
    showToast(transcript ? ('“' + transcript + '”') : tr('voiceNoSpeechNote'));
  }

  function startVoiceListening() {
    if (!Voice || !Voice.isSupported()) {
      setVoiceUiState(false, tr('voiceUnsupportedNote'), '');
      return;
    }
    if (Audio && Audio.isSupported() && Audio.getSnapshot().playing) {
      Audio.pause();
    }
    setVoiceUiState(true, tr('voiceListening'), '');
    Voice.start({
      lang: getUiLang(),
      onStart: function () {
        setVoiceUiState(true, tr('voiceListening'), '');
      },
      onInterim: function (txt) {
        setVoiceUiState(true, tr('voiceListening'), txt);
      },
      onResult: function (transcript, cmd) {
        setVoiceUiState(false, transcript, transcript);
        executeVoiceCommand(cmd, transcript);
      },
      onEndNoMatch: function () {
        setVoiceUiState(false, tr('voiceNoSpeechNote'), '');
      },
      onError: function (code) {
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setVoiceUiState(false, tr('voiceDeniedNote'), '');
        } else if (code === 'no-speech') {
          setVoiceUiState(false, tr('voiceNoSpeechNote'), '');
        } else if (code === 'unsupported') {
          setVoiceUiState(false, tr('voiceUnsupportedNote'), '');
        } else {
          setVoiceUiState(false, tr('voiceNoSpeechNote'), '');
        }
      }
    });
  }

  function openVoiceModal(autoStartMic) {
    const modal = document.getElementById('voice-nav-modal');
    if (!modal) return;
    ui.lastFocusedEl = document.activeElement;
    const inp = document.getElementById('voice-fallback-input');
    if (inp) inp.value = '';
    modal.classList.remove('hidden');

    if (Voice && Voice.isSupported() && autoStartMic !== false) {
      startVoiceListening();
    } else if (!Voice || !Voice.isSupported()) {
      setVoiceUiState(false, tr('voiceUnsupportedNote'), '');
    } else {
      setVoiceUiState(false, tr('voiceTapToSpeak'), '');
    }
    const micBtn = document.getElementById('btn-voice-mic-toggle');
    if (micBtn) setTimeout(function () { micBtn.focus(); }, 30);
  }

  function closeVoiceModal() {
    if (Voice) Voice.stop();
    setVoiceUiState(false, tr('voiceTapToSpeak'), '');
    const modal = document.getElementById('voice-nav-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (ui.lastFocusedEl && typeof ui.lastFocusedEl.focus === 'function') {
      try { ui.lastFocusedEl.focus(); } catch (_e) {}
    }
    ui.lastFocusedEl = null;
  }

  function buildKidsSafeBannerHtml() {
    const s = Store.getSettings();
    let out = '';
    if (s.simpleMode) {
      out +=
        '<div class="easy-mode-banner" role="status">' +
          '<span>' + esc(tr('easyModeBanner')) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-toggle-simple-mode="1">' + esc(tr('easyModeExitBtn')) + '</button>' +
        '</div>';
    }
    if (s.kidsSafeMode) {
      out +=
        '<div class="kids-safe-banner" role="status">' +
          '<span>' + esc(tr('kidsSafeBanner')) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-toggle-kids-safe="1">' + esc(tr('kidsSafeOffBtn')) + '</button>' +
        '</div>';
    }
    return out;
  }

  function toggleSimpleMode() {
    const s = Store.getSettings();
    if (!s.simpleMode) {
      document.body.classList.remove('focus-mode');
      const now = new Date();
      ui.isShowingLeapDay = (now.getMonth() === 1 && now.getDate() === 29);
      ui.selectedDayNumber = Plan.getTodayDayNumber(now);
      Store.updateSettings({
        simpleMode: true,
        fontSize: Math.max(23, s.fontSize || 19),
        defaultsConfirmed: true,
        welcomeDismissed: true
      });
      if (ui.currentView !== 'today' && ui.currentView !== 'reader' && ui.currentView !== 'notes') {
        switchView('today');
      }
      showToast(tr('easyModeBanner'));
      return;
    }
    openConfirmModal(tr('easyModeExitConfirm'), function () {
      Store.updateSettings({ simpleMode: false });
      showToast(tr('easyModeExitBtn') + ' ✓');
    });
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 3000);
  }

  function applySettingsToDOM() {
    const s = Store.getSettings();
    const desiredPlan = s.planId || 'daily-chrono';
    if (Plan.activePlanId !== desiredPlan) {
      Plan.setActivePlan(desiredPlan);
      syncReaderToSelectedDay();
    }

    if (Audio && Audio.isSupported()) {
      Audio.configure({
        rate: s.speechRate || 1.0,
        voiceURI: s.speechVoiceURI || '',
        autoNext: s.autoPlayNext !== false
      });
    }

    document.documentElement.setAttribute('data-theme', s.theme || 'parchment');
    document.documentElement.setAttribute('data-large-ui', (s.largeUi || s.simpleMode) ? 'true' : 'false');
    document.documentElement.setAttribute('data-simple-mode', s.simpleMode ? 'true' : 'false');
    document.documentElement.style.setProperty('--reader-font-size', (s.simpleMode ? Math.max(23, s.fontSize || 23) : (s.fontSize || 19)) + 'px');
    document.documentElement.style.setProperty('--reader-line-height', String(s.simpleMode ? 1.95 : (s.lineHeight || 1.82)));
    document.body.classList.toggle('hide-verse-nums', !s.showVerseNumbers);
    document.body.classList.toggle('no-red-letter', !s.redLetter);
    document.body.classList.toggle('kids-safe-mode', Boolean(s.kidsSafeMode));
    document.body.classList.toggle('simple-mode', Boolean(s.simpleMode));
    if (s.simpleMode) document.body.classList.remove('focus-mode');
    syncHeaderChurchLinks(Boolean(s.kidsSafeMode || s.simpleMode));

    const largeBtn = document.getElementById('btn-sidebar-large-ui');
    if (largeBtn) {
      largeBtn.classList.toggle('active', Boolean(s.largeUi));
      largeBtn.setAttribute('aria-pressed', s.largeUi ? 'true' : 'false');
    }

    const simpleBtn = document.getElementById('btn-sidebar-simple-mode');
    if (simpleBtn) {
      simpleBtn.classList.toggle('active', Boolean(s.simpleMode));
      simpleBtn.setAttribute('aria-pressed', s.simpleMode ? 'true' : 'false');
      const sp = simpleBtn.querySelector('[data-i18n]');
      if (sp) sp.setAttribute('data-i18n', s.simpleMode ? 'easyModeExitBtn' : 'easyModeLabel');
    }

    const easyHomeBtn = document.getElementById('btn-mobile-easy-home');
    const showEasyBack = Boolean(s.simpleMode && ui.currentView !== 'today');
    if (easyHomeBtn) {
      easyHomeBtn.classList.toggle('hidden', !showEasyBack);
    }
    document.body.classList.toggle('has-easy-back', showEasyBack);

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', s.theme === 'night' ? '#141311' : (s.theme === 'sepia' ? '#8A4518' : '#8B3A2F'));
    }

    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-theme-set') === (s.theme || 'parchment'));
    });

    applyStaticI18nToDOM();
  }

  function updateSidebarStats() {
    const stats = Store.getStats();
    const circ = 2 * Math.PI * 26;
    const offset = circ * (1 - stats.completedUnits / stats.totalUnits);

    const ring = document.getElementById('sidebar-ring-fill');
    if (ring) ring.setAttribute('stroke-dashoffset', offset.toFixed(2));

    const pctEl = document.getElementById('sidebar-pct-label');
    if (pctEl) pctEl.textContent = Math.round(stats.percent) + '%';

    const daysEl = document.getElementById('sidebar-days-label');
    if (daysEl) daysEl.textContent = tr('daysLabel', { done: stats.completedDays });

    const chEl = document.getElementById('sidebar-chapters-label');
    if (chEl) {
      if (Plan.mode === 'curated') {
        chEl.textContent = stats.completedChapters + ' / ' + stats.totalChapters + ' starter ch.';
      } else if (Plan.includesNt) {
        chEl.textContent = 'OT ' + stats.completedOtChapters + '/' + stats.otTotalChapters + ' • NT ' + stats.completedNtChapters + '/' + stats.ntTotalChapters;
      } else {
        chEl.textContent = stats.completedOtChapters + ' / ' + stats.otTotalChapters + ' ch.';
      }
    }

    const streakEl = document.getElementById('sidebar-streak-label');
    if (streakEl) {
      streakEl.textContent = stats.streak > 0
        ? tr('dayStreak', { n: stats.streak })
        : Plan.activePlanMeta.shortName;
    }

    const dot = document.getElementById('sync-dot');
    const txt = document.getElementById('sync-status-text');
    if (dot && txt) {
      if (Store.isServerAvailable()) {
        dot.className = 'status-dot online';
        txt.textContent = tr('syncWifi');
      } else {
        dot.className = 'status-dot local';
        txt.textContent = tr('syncLocal');
      }
    }
  }

  function buildTranslationOptionsHtml(selectedId) {
    const groups = [];
    const byGroup = Object.create(null);
    API.TRANSLATIONS.forEach(function (t) {
      const g = t.group || 'Other';
      if (!byGroup[g]) {
        byGroup[g] = [];
        groups.push(g);
      }
      byGroup[g].push(t);
    });
    return groups.map(function (g) {
      const opts = byGroup[g].map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (t.id === selectedId ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('');
      return '<optgroup label="' + esc(g) + '">' + opts + '</optgroup>';
    }).join('');
  }

  function buildLanguagePickerHtml(prefix, selectedTrId) {
    const activeLang = API.getLanguageOptionForTranslation(selectedTrId);
    const settings = Store.getSettings();
    const activeTrObj = API.TRANSLATION_MAP[selectedTrId];
    const hasNativeUi = Boolean(activeTrObj && (activeTrObj.lang === 'fr' || activeTrObj.lang === 'ro' || activeTrObj.lang === 'zh_hk' || activeTrObj.lang === 'zh_cn' || activeTrObj.lang === 'tw' || activeTrObj.lang === 'ee'));
    const uiForcedEnglish = settings.uiLang === 'en';
    const pills = API.LANGUAGE_OPTIONS.map(function (opt) {
      const isAct = opt.id === activeLang.id;
      return (
        '<button type="button" class="lang-pill' + (isAct ? ' active' : '') + '" data-lang-pick="' + esc(opt.id) + '" aria-pressed="' + isAct + '">' +
          esc(opt.label) +
        '</button>'
      );
    }).join('');
    return (
      '<div class="lang-picker-block" id="' + esc(prefix) + '-lang-picker">' +
        '<div class="lang-picker-head">' +
          '<span class="switcher-label">' + esc(tr('chooseLanguageLabel')) + '</span>' +
          (hasNativeUi
            ? '<button type="button" class="lang-ui-toggle" data-toggle-ui-lang="1">' +
                esc(uiForcedEnglish
                  ? (I18n ? I18n.t(activeTrObj.lang, 'useTranslatedMenus') : tr('useTranslatedMenus'))
                  : tr('keepEnglishMenus')) +
              '</button>'
            : '') +
        '</div>' +
        '<div class="lang-pills-row" role="group" aria-label="Choose Your Bible Language">' + pills + '</div>' +
      '</div>'
    );
  }

  function bindLanguagePicker(prefix, onSelectTr) {
    const wrap = document.getElementById(prefix + '-lang-picker');
    if (!wrap) return;
    const uiToggle = wrap.querySelector('[data-toggle-ui-lang]');
    if (uiToggle) {
      uiToggle.addEventListener('click', function () {
        const cur = Store.getSettings().uiLang;
        Store.updateSettings({ uiLang: cur === 'en' ? 'auto' : 'en' });
      });
    }
    wrap.querySelectorAll('[data-lang-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const langId = btn.getAttribute('data-lang-pick');
        const opt = API.LANGUAGE_OPTIONS.find(function (o) { return o.id === langId; });
        if (!opt) return;
        const currentTr = Store.getSettings().translation;
        const targetTr = opt.trIds.indexOf(currentTr) !== -1 ? currentTr : opt.defaultTr;
        if (typeof onSelectTr === 'function') {
          onSelectTr(targetTr, opt);
        } else {
          Store.updateSettings({ translation: targetTr, uiLang: 'auto', defaultsConfirmed: true });
          const trObj = API.TRANSLATION_MAP[targetTr];
          const suffix = (trObj && trObj.shortName !== opt.label) ? (' (' + trObj.shortName + ')') : '';
          showToast(opt.label + suffix + ' ✓');
          refreshCacheCount();
        }
      });
    });
  }

  function buildPlanAndTranslationBarHtml(prefix, compactMode) {
    const settings = Store.getSettings();
    const activeMeta = Plan.activePlanMeta;
    const activeTr = API.TRANSLATION_MAP[settings.translation] || API.TRANSLATIONS[0];
    const showDropdowns = !compactMode || ui.planOptionsOpen;

    const planOpts = Plan.PLAN_DEFINITIONS.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === activeMeta.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
    }).join('');

    const trOpts = buildTranslationOptionsHtml(settings.translation);

    return (
      '<div class="plan-switcher-bar' + (compactMode && !showDropdowns ? ' is-compact' : '') + '">' +
        buildLanguagePickerHtml(prefix, settings.translation) +
        (showDropdowns
          ? '<div class="switcher-field">' +
              '<label class="switcher-label" for="' + prefix + '-tr-select">' + esc(tr('bibleVersionLabel')) + '</label>' +
              '<select class="select-input select-compact" id="' + prefix + '-tr-select" style="width:100%;">' + trOpts + '</select>' +
            '</div>' +
            '<div class="switcher-field">' +
              '<label class="switcher-label" for="' + prefix + '-plan-select">' + esc(tr('readingPlanLabel')) + '</label>' +
              '<select class="select-input select-compact" id="' + prefix + '-plan-select" style="width:100%;">' + planOpts + '</select>' +
            '</div>'
          : '') +
        '<div class="switcher-desc">' +
          '<span><strong>' + esc(activeTr.shortName) + '</strong> • ' + esc(activeMeta.shortName) + (showDropdowns ? (' — <span style="color:var(--ink-muted);">' + esc(activeMeta.description) + '</span>') : '') + '</span>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span class="default-saved-badge">' + esc(tr('savedDefaultBadge')) + '</span>' +
            (compactMode
              ? '<button type="button" class="btn btn-secondary btn-sm" id="' + prefix + '-toggle-plan-opts">' + esc(showDropdowns ? tr('doneBtn') : tr('changeVersionPlan')) + '</button>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindPlanAndTranslationBar(prefix) {
    bindLanguagePicker(prefix);

    const toggleOptsBtn = document.getElementById(prefix + '-toggle-plan-opts');
    if (toggleOptsBtn) {
      toggleOptsBtn.addEventListener('click', function () {
        ui.planOptionsOpen = !ui.planOptionsOpen;
        renderCurrentView();
      });
    }

    const planSel = document.getElementById(prefix + '-plan-select');
    if (planSel) {
      planSel.addEventListener('change', function (e) {
        const nextPlanId = e.target.value;
        Plan.setActivePlan(nextPlanId);
        Store.updateSettings({ planId: nextPlanId, defaultsConfirmed: true });
        syncReaderToSelectedDay();
        showToast('Default plan saved: ' + Plan.activePlanMeta.shortName);
      });
    }

    const trSel = document.getElementById(prefix + '-tr-select');
    if (trSel) {
      trSel.addEventListener('change', function (e) {
        const nextTr = e.target.value;
        Store.updateSettings({ translation: nextTr, defaultsConfirmed: true });
        const trObj = API.TRANSLATION_MAP[nextTr];
        showToast('Default translation saved: ' + (trObj ? trObj.shortName : nextTr));
        refreshCacheCount();
      });
    }
  }

  function buildQuickJumpBarHtml(prefix) {
    return (
      '<div class="quick-jump-wrap" id="' + prefix + '-jump-wrap">' +
        '<form class="quick-jump-form" id="' + prefix + '-jump-form" autocomplete="off">' +
          '<svg class="quick-jump-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
          '<input type="search" class="quick-jump-input" id="' + prefix + '-jump-input" aria-label="Find a Bible book, chapter, or verse" placeholder="' + esc(tr('quickFindPlaceholder')) + '">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-open-voice="1" aria-label="' + esc(tr('voiceModalTitle')) + '" title="' + esc(tr('voiceModalTitle')) + '">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg> ' +
            esc(tr('voiceSpeakBtn')) +
          '</button>' +
          '<button type="submit" class="btn btn-primary btn-sm">' + esc(tr('goBtn')) + '</button>' +
        '</form>' +
        '<div class="quick-jump-dropdown hidden" id="' + prefix + '-jump-dropdown" role="listbox" aria-label="Matching Bible books and verses"></div>' +
      '</div>'
    );
  }

  function bindQuickJumpBar(prefix) {
    const wrap = document.getElementById(prefix + '-jump-wrap');
    const form = document.getElementById(prefix + '-jump-form');
    const input = document.getElementById(prefix + '-jump-input');
    const dd = document.getElementById(prefix + '-jump-dropdown');
    if (!wrap || !form || !input || !dd) return;

    function hideDropdown() {
      dd.classList.add('hidden');
    }

    function renderDropdown(rawVal) {
      const q = String(rawVal || '').trim();
      if (!q) {
        dd.innerHTML = '';
        hideDropdown();
        return;
      }

      const exactRef = API.parseScriptureReference(q);
      const bookMatches = API.searchBooks(q, 6);
      const rows = [];

      if (exactRef) {
        rows.push(
          '<div class="quick-jump-item is-featured" data-qj-ref="' + esc(exactRef.bookId) + ':' + exactRef.chapter + ':' + (exactRef.verse || '') + '" role="option">' +
            '<div class="quick-jump-item-main">' +
              '<span class="quick-jump-book-name">' + esc(exactRef.label) + '</span>' +
              '<span class="quick-jump-book-meta">' + esc(tr('directJump')) + '</span>' +
            '</div>' +
            '<span class="btn btn-success btn-sm">' + esc(tr('readArrow')) + '</span>' +
          '</div>'
        );
      }

      for (let i = 0; i < bookMatches.length; i++) {
        const b = bookMatches[i];
        const chText = b.chapters === 1 ? '1 chapter' : (b.chapters + ' chapters');
        rows.push(
          '<div class="quick-jump-item" data-qj-book="' + esc(b.id) + '" role="option">' +
            '<div class="quick-jump-item-main">' +
              '<span class="quick-jump-book-name">' + esc(b.name) + '</span>' +
              '<span class="stream-tag ' + (b.testament === 'OT' ? 'stream-tag-ot' : 'stream-tag-nt') + '">' + b.testament + '</span>' +
              '<span class="quick-jump-book-meta">' + esc(chText) + '</span>' +
            '</div>' +
            '<div class="quick-jump-item-actions">' +
              (b.chapters > 1
                ? '<button type="button" class="btn btn-secondary btn-sm" data-qj-pick="' + esc(b.id) + '">' + esc(tr('pickChapter')) + '</button>'
                : '') +
              '<button type="button" class="btn btn-secondary btn-sm" data-qj-read1="' + esc(b.id) + '">' + esc(b.chapters > 1 ? tr('readCh1') : tr('readArrow')) + '</button>' +
            '</div>' +
          '</div>'
        );
      }

      if (q.length >= 2) {
        rows.push(
          '<div class="quick-jump-item" data-qj-conc="' + esc(q) + '" role="option">' +
            '<div class="quick-jump-item-main">' +
              '<span style="font-size:13.5px;font-weight:650;color:var(--accent);">' + esc(tr('searchConcordanceFor', { q: q })) + '</span>' +
              '<span class="quick-jump-book-meta">' + esc(tr('all66Books')) + '</span>' +
            '</div>' +
            '<span class="btn btn-secondary btn-sm">' + esc(tr('navSearchShort')) + ' →</span>' +
          '</div>'
        );
      }

      if (rows.length === 0) {
        hideDropdown();
        return;
      }

      dd.innerHTML = rows.join('');
      dd.classList.remove('hidden');

      dd.querySelectorAll('[data-qj-ref]').forEach(function (el) {
        el.addEventListener('click', function () {
          const p = el.getAttribute('data-qj-ref').split(':');
          hideDropdown();
          input.value = '';
          openReader(p[0], Number(p[1]), p[2] ? Number(p[2]) : null, null);
        });
      });

      dd.querySelectorAll('[data-qj-pick]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const bId = btn.getAttribute('data-qj-pick');
          hideDropdown();
          input.value = '';
          openBookPicker(bId);
        });
      });

      dd.querySelectorAll('[data-qj-read1]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const bId = btn.getAttribute('data-qj-read1');
          hideDropdown();
          input.value = '';
          openReader(bId, 1, null, null);
        });
      });

      dd.querySelectorAll('[data-qj-book]').forEach(function (row) {
        row.addEventListener('click', function () {
          const bId = row.getAttribute('data-qj-book');
          const bk = Data.BOOK_MAP[bId];
          hideDropdown();
          input.value = '';
          if (bk && bk.chapters === 1) openReader(bId, 1, null, null);
          else openBookPicker(bId);
        });
      });

      dd.querySelectorAll('[data-qj-conc]').forEach(function (row) {
        row.addEventListener('click', function () {
          const term = row.getAttribute('data-qj-conc');
          hideDropdown();
          input.value = '';
          switchView('concordance');
          runConcordanceSearch(term, false);
        });
      });
    }

    input.addEventListener('input', function (e) {
      renderDropdown(e.target.value);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim()) renderDropdown(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        hideDropdown();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) {
        openBookPicker(null);
        return;
      }
      const exactRef = API.parseScriptureReference(q);
      if (exactRef) {
        hideDropdown();
        input.value = '';
        openReader(exactRef.bookId, exactRef.chapter, exactRef.verse, null);
        return;
      }
      const matches = API.searchBooks(q, 1);
      if (matches.length > 0) {
        const top = matches[0];
        hideDropdown();
        input.value = '';
        if (top.chapters === 1) openReader(top.id, 1, null, null);
        else openBookPicker(top.id);
        return;
      }
      if (q.length >= 2) {
        hideDropdown();
        input.value = '';
        switchView('concordance');
        runConcordanceSearch(q, false);
      }
    });
  }

  function getAdjacentChapter(bookId, chapter, delta) {
    let list = Plan.planBooks || Data.BOOKS;
    let idx = list.findIndex(function (b) { return b.id === bookId; });
    if (idx === -1) {
      list = Data.getBooksCanonical();
      idx = list.findIndex(function (b) { return b.id === bookId; });
    }
    const book = Data.BOOK_MAP[bookId];
    if (!book) return null;

    const nextCh = chapter + delta;
    if (nextCh >= 1 && nextCh <= book.chapters) {
      return { bookId: bookId, chapter: nextCh };
    }
    if (idx >= 0) {
      if (delta > 0 && idx + 1 < list.length) {
        return { bookId: list[idx + 1].id, chapter: 1 };
      }
      if (delta < 0 && idx - 1 >= 0) {
        const prevBook = list[idx - 1];
        return { bookId: prevBook.id, chapter: prevBook.chapters };
      }
    }
    return null;
  }

  function switchView(viewName) {
    ui.currentView = viewName;
    if (viewName !== 'reader') {
      document.body.classList.remove('focus-mode');
    }

    document.querySelectorAll('.view').forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + viewName);
    });
    document.querySelectorAll('.nav-btn, .mnav-btn').forEach(function (btn) {
      const isAct = btn.getAttribute('data-view') === viewName;
      btn.classList.toggle('active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const titles = {
      today: 'Selah',
      reader: tr('navReadShort'),
      plan: tr('navPlanShort'),
      timeline: tr('navBooksShort'),
      concordance: tr('navSearchShort'),
      kids: tr('navKidsShort'),
      notes: tr('navSavedShort'),
      sync: tr('navPhoneShort')
    };
    const mTitle = document.getElementById('mobile-header-title');
    if (mTitle) mTitle.textContent = titles[viewName] || 'Selah';

    const mConcBtn = document.getElementById('btn-mobile-concordance');
    if (mConcBtn) mConcBtn.classList.toggle('active', viewName === 'concordance');
    const mKidsBtn = document.getElementById('btn-mobile-kids');
    if (mKidsBtn) mKidsBtn.classList.toggle('active', viewName === 'kids');
    const easyHomeBtn = document.getElementById('btn-mobile-easy-home');
    const showEasyBack = Boolean(Store.getSettings().simpleMode && viewName !== 'today');
    if (easyHomeBtn) {
      easyHomeBtn.classList.toggle('hidden', !showEasyBack);
    }
    document.body.classList.toggle('has-easy-back', showEasyBack);

    if (Audio && Audio.isSupported()) {
      updateMiniAudioBar(Audio.getSnapshot());
    }

    renderCurrentView();
    if (viewName === 'plan' && ui.planMonth === Plan.getDayByNumber(Plan.getTodayDayNumber(new Date())).month && !ui.planQuery) {
      setTimeout(function () {
        const todayEl = document.querySelector('#view-plan .plan-day-row.is-today');
        if (todayEl) todayEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    } else {
      try { window.scrollTo(0, 0); } catch (_e) {}
    }
  }

  function openReader(bookId, chapter, focusVerse, unitId) {
    if (!ui.autoStartAudio && Audio && Audio.isSupported()) {
      const snap = Audio.getSnapshot();
      if (snap.playing || snap.paused || snap.panelOpen) {
        Audio.stop(true);
      }
    }
    ui.readerBookId = bookId;
    ui.readerChapter = Number(chapter) || 1;
    ui.readerFocusVerse = focusVerse ? Number(focusVerse) : null;
    ui.readerShowFullChapter = false;

    if (unitId && Plan.unitById[unitId]) {
      ui.readerUnitId = unitId;
      const mappedDay = Plan.unitToDay[unitId];
      if (mappedDay) {
        ui.selectedDayNumber = mappedDay;
        ui.isShowingLeapDay = false;
      }
    } else if (unitId === null) {
      ui.readerUnitId = null;
    } else {
      const chUnits = Plan.getUnitsForChapter(bookId, ui.readerChapter);
      if (chUnits.length === 1 && Plan.unitById[chUnits[0]]) {
        ui.readerUnitId = chUnits[0];
        const md = Plan.unitToDay[chUnits[0]];
        if (md) {
          ui.selectedDayNumber = md;
          ui.isShowingLeapDay = false;
        }
      } else {
        ui.readerUnitId = null;
      }
    }

    switchView('reader');
    loadReaderChapter();
  }

  function openReaderUnit(unit) {
    if (!unit) return;
    openReader(unit.bookId, unit.chapter, null, unit.id);
  }

  function openDayInReader(dayNumber) {
    const day = Plan.getDayByNumber(dayNumber);
    let target = day.chapters[0];
    for (let i = 0; i < day.chapters.length; i++) {
      if (!Store.isChapterDone(day.chapters[i].id)) {
        target = day.chapters[i];
        break;
      }
    }
    ui.selectedDayNumber = dayNumber;
    ui.isShowingLeapDay = false;
    openReaderUnit(target);
  }

  function dedupeChaptersForPrefetch(units) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < units.length; i++) {
      const k = units[i].bookId + ':' + units[i].chapter;
      if (!seen.has(k)) {
        seen.add(k);
        out.push({ bookId: units[i].bookId, chapter: units[i].chapter });
      }
    }
    return out;
  }

  // ==========================================================================
  // VIEW 1: TODAY (Adapts cleanly across all 5 Reading Plans!)
  // ==========================================================================
  function renderTodayView() {
    const container = document.getElementById('view-today');
    if (!container) return;

    const stats = Store.getStats();
    const todayNum = stats.todayDayNumber;
    const day = ui.isShowingLeapDay ? Plan.LEAP_DAY_INFO : Plan.getDayByNumber(ui.selectedDayNumber);
    const otBook = day.otBookId ? Data.BOOK_MAP[day.otBookId] : null;
    const ntBook = day.ntBookId ? Data.BOOK_MAP[day.ntBookId] : null;
    const otEra = day.otEraId ? Data.ERA_MAP[day.otEraId] : null;
    const ntEra = day.ntEraId ? Data.ERA_MAP[day.ntEraId] : null;
    const accentColor = safeHex((otEra && otEra.color) || (ntEra && ntEra.color) || '#8B3A2F');
    const dayComplete = !day.isLeapDay && Store.isDayComplete(day);
    const counts = Store.getDayCompletionCount(day);
    const settings = Store.getSettings();
    const trObj = API.TRANSLATION_MAP[settings.translation] || API.TRANSLATIONS[0];
    const planMeta = Plan.activePlanMeta;

    const isActuallyToday = !day.isLeapDay && day.dayNumber === todayNum;
    const realTodayLabel = (I18n && typeof I18n.formatTodayDate === 'function')
      ? I18n.formatTodayDate(new Date(), getUiLang())
      : new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    // ---- CALM EASY MODE TODAY VIEW (Alzheimer's / Dementia & Senior Friendly) ----
    if (settings.simpleMode) {
      const todayDayObj = Plan.getDayByNumber(todayNum);
      const todayDone = Store.isDayComplete(todayDayObj);
      const easyRowsHtml = todayDayObj.chapters.map(function (unit) {
        const done = Store.isChapterDone(unit.id);
        const label = unitLabel(unit);
        return (
          '<div class="easy-chapter-row' + (done ? ' done' : '') + '">' +
            '<span class="easy-chapter-name">' + (done ? '✓ ' : '') + esc(label) + '</span>' +
            '<button type="button" class="btn btn-primary" data-read-unit="' + esc(unit.id) + '">' + esc(tr('readBtn')) + '</button>' +
          '</div>'
        );
      }).join('');

      container.innerHTML =
        buildKidsSafeBannerHtml() +
        '<div class="easy-date-card">' +
          '<div class="easy-date-eyebrow">' + esc(tr('easyTodayIs')) + '</div>' +
          '<h1 class="easy-date-heading">' + esc(realTodayLabel) + '</h1>' +
          '<p class="easy-welcome-hint">' + esc(tr('easyWelcomeHint')) + '</p>' +
        '</div>' +

        '<div class="easy-big-actions">' +
          '<button type="button" class="btn btn-primary easy-big-btn" id="btn-start-today-reading">' +
            esc(tr('easyReadTodayBtn')) +
          '</button>' +
          (Audio && Audio.isSupported()
            ? '<button type="button" class="btn btn-secondary easy-big-btn" id="btn-listen-today">' +
                esc(tr('easyListenTodayBtn')) +
              '</button>'
            : '') +
          '<button type="button" class="btn btn-secondary easy-big-btn" data-open-voice="1">' +
            esc(tr('easySpeakBtn')) +
          '</button>' +
        '</div>' +

        '<div class="easy-chapters-card">' +
          '<h2 class="easy-chapters-title">' + esc(tr('easyChaptersTitle')) + '</h2>' +
          '<div class="easy-chapter-list">' + easyRowsHtml + '</div>' +
        '</div>' +

        '<button type="button" class="btn ' + (todayDone ? 'btn-success' : 'btn-secondary') + ' easy-big-btn" id="btn-toggle-day-complete">' +
          esc(todayDone ? tr('dayMarkedComplete') : tr('markDayComplete')) +
        '</button>';

      document.getElementById('btn-start-today-reading').addEventListener('click', function () {
        openDayInReader(todayNum);
      });
      const easyListenBtn = document.getElementById('btn-listen-today');
      if (easyListenBtn) {
        easyListenBtn.addEventListener('click', function () {
          ui.autoStartAudio = true;
          openDayInReader(todayNum);
        });
      }
      document.getElementById('btn-toggle-day-complete').addEventListener('click', function () {
        const nextVal = !Store.isDayComplete(todayDayObj);
        Store.setChaptersDone(todayDayObj.chapters.map(function (c) { return c.id; }), nextVal);
        showToast(nextVal ? tr('dayMarkedComplete') : tr('markDayComplete'));
      });
      container.querySelectorAll('[data-read-unit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const u = Plan.unitById[btn.getAttribute('data-read-unit')];
          if (u) openReaderUnit(u);
        });
      });
      return;
    }

    function renderUnitItem(unit) {
      const done = Store.isChapterDone(unit.id);
      const label = unitLabel(unit);
      const sub = unit.isWholeChapter
        ? ('~' + unit.verses + ' v.')
        : (unit.verses + ' v. • ' + unit.partIndex + '/' + unit.partCount);
      return (
        '<div class="chapter-check-item' + (done ? ' done' : '') + '">' +
          '<div class="chapter-check-left" data-toggle-unit="' + esc(unit.id) + '" role="checkbox" aria-checked="' + done + '" tabindex="0">' +
            '<span class="custom-check">' + (done ? '✓' : '') + '</span>' +
            '<div>' +
              '<div class="chapter-check-label">' + esc(label) + '</div>' +
              '<div class="chapter-check-sub">' + esc(sub) + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-read-unit="' + esc(unit.id) + '">' + esc(tr('readBtn')) + '</button>' +
        '</div>'
      );
    }

    let otSectionHtml = '';
    if (day.hasOt && otBook && otEra) {
      const otBadgeLabel = planMeta.otOrder === 'tanakh'
        ? (tr('oldTestament') + ' • ' + tr('pickerTanakh'))
        : (planMeta.otOrder === 'canonical'
            ? (tr('oldTestament') + ' • ' + tr('pickerStandard'))
            : (tr('oldTestament') + ' • ' + tr('pickerChrono')));
      const otHeadingText = formatUnitsSummary(day.otChapters) || day.otReference;
      otSectionHtml =
        '<div class="stream-section">' +
          '<div class="stream-section-head">' +
            '<div class="stream-section-title">' +
              '<span class="stream-tag stream-tag-ot">' + esc(otBadgeLabel) + '</span>' +
              (getUiLang() === 'en' ? '<span class="pill pill-era" style="background:' + safeHex(otEra.color) + '">' + esc(otEra.name) + '</span>' : '') +
            '</div>' +
            '<span style="font-size:12.5px;color:var(--ink-muted);font-weight:600;">' + esc(otBook.dateLabel) + '</span>' +
          '</div>' +
          '<h2 class="stream-passage-heading">' + esc(otHeadingText) + '</h2>' +
          (getUiLang() === 'en' ? '<p class="stream-note"><strong>' + esc(otBook.name) + ':</strong> ' + esc(otBook.note) + '</p>' : '') +
          '<div class="chapter-checklist">' + day.otChapters.map(renderUnitItem).join('') + '</div>' +
        '</div>';
    }

    let ntSectionHtml = '';
    if (day.hasNt && ntBook && ntEra && (Plan.includesNt || day.isLeapDay)) {
      const ntHeadingText = formatUnitsSummary(day.ntChapters) || day.ntReference;
      ntSectionHtml =
        '<div class="stream-section">' +
          '<div class="stream-section-head">' +
            '<div class="stream-section-title">' +
              '<span class="stream-tag stream-tag-nt">' + esc(tr('newTestament')) + '</span>' +
              (getUiLang() === 'en' ? '<span class="pill pill-soft">' + esc(ntEra.name) + '</span>' : '') +
            '</div>' +
            '<span style="font-size:12.5px;color:var(--ink-muted);font-weight:600;">' + esc(ntBook.dateLabel) + '</span>' +
          '</div>' +
          '<h2 class="stream-passage-heading">' + esc(ntHeadingText) + '</h2>' +
          (getUiLang() === 'en' ? '<p class="stream-note"><strong>' + esc(ntBook.name) + ':</strong> ' + esc(ntBook.note) + '</p>' : '') +
          '<div class="chapter-checklist">' + day.ntChapters.map(renderUnitItem).join('') + '</div>' +
        '</div>';
    }

    const combinedQuery = day.hasOt && day.hasNt
      ? (day.otReference + '; ' + day.ntReference)
      : (day.otReference || day.ntReference);
    const firstCh = day.chapters[0];

    const transPills = API.EXTERNAL_VERSIONS.map(function (v) {
      const url = API.getBibleGatewayUrl(combinedQuery, v.code);
      return '<a class="ext-link-pill" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(v.code) + '</a>';
    }).join('') +
      '<a class="ext-link-pill" href="' + esc(API.getYouVersionUrl(firstCh.bookId, firstCh.chapter)) + '" target="_blank" rel="noopener noreferrer">YouVersion</a>';

    let paceTitle = tr('paceReady');
    let paceSub = tr('paceStartSub');
    if (stats.completedDays === 365) {
      paceTitle = 'Finished!';
      paceSub = 'Full year complete';
    } else if (stats.completedDays > 0) {
      const expectedSinceStart = Math.max(1, todayNum - (stats.firstCompletedDay || todayNum) + (Store.isDayComplete(Plan.getDayByNumber(todayNum)) ? 1 : 0));
      if (stats.unreadBeforeToday > 0) {
        paceTitle = stats.unreadBeforeToday + ' unread';
        paceSub = 'Since ' + Plan.getDayByNumber(stats.firstCompletedDay).shortDate;
      } else if (stats.completedDays > expectedSinceStart) {
        const ahead = stats.completedDays - expectedSinceStart;
        paceTitle = '+' + ahead + ' day' + (ahead === 1 ? '' : 's');
        paceSub = 'Ahead of schedule';
      } else {
        paceTitle = tr('paceOnTrack');
        paceSub = tr('paceOnTrackSub');
      }
    }

    let topSetupOrSwitcherHtml = '';
    const showFirstRunSetup = !settings.defaultsConfirmed && !settings.welcomeDismissed && stats.completedChapters === 0;
    if (showFirstRunSetup) {
      const planOpts = Plan.PLAN_DEFINITIONS.map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === planMeta.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      }).join('');
      const trOpts = buildTranslationOptionsHtml(settings.translation);

      topSetupOrSwitcherHtml =
        '<div class="setup-defaults-card">' +
          '<div class="setup-defaults-head">' +
            '<h2 class="setup-defaults-title">' + esc(tr('welcomeTitle')) + '</h2>' +
            '<p class="setup-defaults-sub">' + esc(tr('welcomeSub')) + '</p>' +
          '</div>' +
          buildLanguagePickerHtml('setup', settings.translation) +
          (ui.planOptionsOpen
            ? '<div class="setup-defaults-grid" style="margin-top:12px;">' +
                '<div class="switcher-field">' +
                  '<label class="switcher-label" for="setup-tr-select">' + esc(tr('bibleVersionLabel')) + '</label>' +
                  '<select class="select-input select-compact" id="setup-tr-select" style="width:100%;">' + trOpts + '</select>' +
                '</div>' +
                '<div class="switcher-field">' +
                  '<label class="switcher-label" for="setup-plan-select">' + esc(tr('readingPlanLabel')) + '</label>' +
                  '<select class="select-input select-compact" id="setup-plan-select" style="width:100%;">' + planOpts + '</select>' +
                '</div>' +
              '</div>'
            : '') +
          '<div class="setup-defaults-footer">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-setup-toggle-opts">' + esc(ui.planOptionsOpen ? tr('doneBtn') : tr('changeVersionPlan')) + '</button>' +
            '<div class="welcome-card-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-save-defaults">' + esc(tr('saveDefaultsBtn')) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      topSetupOrSwitcherHtml = buildPlanAndTranslationBarHtml('today', true);
    }

    let catchupHtml = '';
    if (stats.completedDays > 0 && stats.unreadBeforeToday > 0 && stats.firstUnreadDay && stats.firstUnreadDay < todayNum) {
      const uDay = Plan.getDayByNumber(stats.firstUnreadDay);
      catchupHtml =
        '<div class="catchup-banner">' +
          '<div>' +
            '<strong>' + stats.unreadBeforeToday + ' unread day' + (stats.unreadBeforeToday === 1 ? '' : 's') + ' since you started</strong> — ' +
            'Next unread: <span>' + esc(uDay.shortDate) + ' (' + esc(uDay.shortReference) + ')</span>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-goto-day="' + uDay.dayNumber + '">Jump to ' + esc(uDay.shortDate) + '</button>' +
        '</div>';
    }

    const upcomingCards = [];
    const baseNum = day.isLeapDay ? 59 : day.dayNumber;
    for (let offset = 1; offset <= 3; offset++) {
      const nextNum = baseNum + offset;
      if (nextNum <= 365) {
        const nd = Plan.getDayByNumber(nextNum);
        const ndEra = Data.ERA_MAP[nd.eraId];
        const ndDone = Store.isDayComplete(nd);
        upcomingCards.push(
          '<div class="upcoming-card" data-goto-day="' + nd.dayNumber + '">' +
            '<div class="upcoming-date">' + esc(nd.shortDate) + ' • Day ' + nd.dayNumber + (ndDone ? ' ✓' : '') + '</div>' +
            (nd.hasOt ? '<div class="upcoming-ref">' + esc(nd.otShortReference) + '</div>' : '') +
            (nd.hasNt ? '<div style="font-family:var(--font-serif);font-size:' + (nd.hasOt ? '14.5px;color:var(--success)' : '16px') + ';font-weight:700;">' + (nd.hasOt ? '+ ' : '') + esc(nd.ntShortReference) + '</div>' : '') +
            '<div class="plan-passage-meta"><span class="era-dot" style="background:' + safeHex(ndEra.color) + '"></span>' + esc(ndEra.name) + ' • ~' + nd.estimatedMinutes + ' min</div>' +
          '</div>'
        );
      }
    }

    const progressSub = Plan.mode === 'curated'
      ? (stats.completedChapters + ' of ' + stats.totalChapters + ' starter chapters (1/day)')
      : (Plan.includesNt
          ? ('Old Testament ' + stats.completedOtChapters + '/' + stats.otTotalChapters + ' • New Testament ' + stats.completedNtChapters + '/' + stats.ntTotalChapters)
          : (stats.completedOtChapters + ' of ' + stats.otTotalChapters + ' Hebrew Bible chapters'));

    const kidsReadCount = Stories
      ? Stories.STORIES.filter(function (s) { return Store.isKidsStoryDone(s.id); }).length
      : 0;

    const isStandaloneApp = Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
    const familyStripHtml =
      '<div class="today-family-strip">' +
        '<div class="today-family-strip-label">' +
          '<strong>' + esc(tr('familyStripTitle')) + '</strong> ' + esc(tr('familyStripBody')) +
        '</div>' +
        '<div class="today-family-strip-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-beginner-guide">' + esc(ui.beginnerGuideOpen ? tr('hideBibleGuideBtn') : tr('newToBibleBtn')) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-open-kids-from-today">' + esc(tr('kidsStoriesCountBtn', { done: kidsReadCount })) + '</button>' +
          (!isStandaloneApp ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-open-install-from-today">' + esc(tr('installOnPhoneBtn')) + '</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-share-from-today">' + esc(tr('shareAppBtn')) + '</button>' +
        '</div>' +
      '</div>';

    const beginnerGuideHtml = ui.beginnerGuideOpen
      ? '<div class="beginner-guide-card">' +
          '<div class="beginner-guide-head">' +
            '<div>' +
              '<h2 class="beginner-guide-title">' + esc(tr('guideTitle')) + '</h2>' +
              '<p style="margin:4px 0 0;font-size:13.5px;color:var(--ink-secondary);">' + esc(tr('guideSub')) + '</p>' +
            '</div>' +
            '<button type="button" class="icon-btn" id="btn-close-beginner-guide" aria-label="Close guide">✕</button>' +
          '</div>' +
          '<div class="beginner-tips-grid">' +
            '<div class="beginner-tip-box">' +
              '<strong>' + esc(tr('guideTip1Title')) + '</strong>' +
              '<p>' + esc(tr('guideTip1Body')) + '</p>' +
            '</div>' +
            '<div class="beginner-tip-box">' +
              '<strong>' + esc(tr('guideTip2Title')) + '</strong>' +
              '<p>' + esc(tr('guideTip2Body')) + '</p>' +
            '</div>' +
            '<div class="beginner-tip-box">' +
              '<strong>' + esc(tr('guideTip3Title')) + '</strong>' +
              '<p>' + esc(tr('guideTip3Body')) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="beginner-guide-actions">' +
            (planMeta.id !== 'starter-365'
              ? '<button type="button" class="btn btn-primary btn-sm" id="btn-guide-use-starter">' + esc(tr('guideUseStarterBtn')) + '</button>'
              : '<span class="pill pill-done">' + esc(tr('guideStarterActive')) + '</span>') +
            (getUiLang() === 'en'
              ? (settings.translation !== 'BBE'
                  ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-guide-use-bbe">Try Easy-Read Bible (BBE)</button>'
                  : '<span class="pill pill-done">✓ Easy-Read BBE active</span>')
              : '') +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-guide-open-kids">' + esc(tr('guideOpenKidsBtn')) + '</button>' +
          '</div>' +
        '</div>'
      : '';

    const headerSubtitle = isActuallyToday
      ? (realTodayLabel + ' • ' + tr('dayOfYear', { n: day.dayNumber }))
      : (day.isLeapDay
          ? ('February 29 • ' + tr('todayIsNote', { today: realTodayLabel }))
          : (tr('dayOfYear', { n: day.dayNumber }) + ' • ' + tr('todayIsNote', { today: realTodayLabel })));

    const primaryReadLabel = counts.done > 0 && !dayComplete
      ? tr('continueReading')
      : (isActuallyToday
          ? tr('readTodaysPassages')
          : tr('readDayPassages', { date: day.isLeapDay ? 'February 29' : day.longDate }));

    const html =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + (isActuallyToday ? esc(tr('todayHeading')) : (day.isLeapDay ? 'Leap Day Reflection' : esc(day.longDate) + ' ' + esc(tr('dayReadingSuffix')))) + '</h1>' +
          '<p class="page-subtitle">' + esc(headerSubtitle) + '</p>' +
        '</div>' +
        '<div class="day-stepper">' +
          (!isActuallyToday
            ? '<button type="button" class="btn btn-primary btn-sm" id="btn-jump-today">' + esc(tr('backToToday')) + '</button>'
            : (day.dayNumber !== 1 ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-jump-jan1">' + esc(tr('goToDay1')) + '</button>' : '')) +
          '<div class="day-stepper-arrows">' +
            '<button type="button" class="icon-btn" id="btn-prev-day" title="Previous Day" aria-label="Previous Day" ' + (!day.isLeapDay && day.dayNumber <= 1 ? 'disabled' : '') + '>‹</button>' +
            '<button type="button" class="icon-btn" id="btn-next-day" title="Next Day" aria-label="Next Day" ' + (!day.isLeapDay && day.dayNumber >= 365 ? 'disabled' : '') + '>›</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      buildKidsSafeBannerHtml() +
      buildQuickJumpBarHtml('today') +
      topSetupOrSwitcherHtml +

      '<div class="today-shortcuts-row">' +
        '<button type="button" class="today-kids-shortcut" id="btn-top-kids-shortcut">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
          '<span>' + esc(tr('kidsTopShortcutBtn', { done: kidsReadCount })) + '</span>' +
        '</button>' +
        '<button type="button" class="today-easy-shortcut" id="btn-top-easy-mode" data-toggle-simple-mode="1">' +
          '<span>' + esc(tr('easyModeLabel')) + '</span>' +
        '</button>' +
      '</div>' +

      '<div class="today-hero">' +
        '<div class="today-hero-accent" style="background:' + esc(accentColor) + '"></div>' +
        '<div class="today-top-bar">' +
          '<div class="today-date-eyebrow">' +
            (day.isLeapDay
              ? 'February 29 • Bonus Leap Day'
              : esc(day.longDate) + ' • ' + esc(tr('dayOfYear', { n: day.dayNumber })) + ' • ' + esc(planMeta.shortName)) +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
            '<span class="pill pill-soft">' + esc(tr('minTotal', { m: day.estimatedMinutes })) + '</span>' +
            (dayComplete ? '<span class="pill pill-done">' + esc(tr('completedPill')) + '</span>' : '') +
          '</div>' +
        '</div>' +

        '<div class="today-quick-cta-row">' +
          '<button type="button" class="btn btn-primary" id="btn-start-today-reading">' +
            esc(primaryReadLabel) +
          '</button>' +
          (Audio && Audio.isSupported()
            ? '<button type="button" class="btn btn-secondary" id="btn-listen-today">' + esc(tr('listenToday')) + '</button>'
            : '') +
          (!day.isLeapDay
            ? '<button type="button" class="btn ' + (dayComplete ? 'btn-success' : 'btn-secondary') + '" id="btn-toggle-day-complete">' +
                esc(dayComplete ? tr('dayMarkedComplete') : tr('markDayComplete')) +
              '</button>'
            : '') +
        '</div>' +

        otSectionHtml +
        ntSectionHtml +

        (!settings.kidsSafeMode
          ? '<div class="external-links-bar">' +
              '<div class="ext-links-row">' +
                '<span class="ext-links-label">' + esc(tr('otherTranslations')) + '</span>' +
                transPills +
              '</div>' +
            '</div>'
          : '') +
      '</div>' +

      familyStripHtml +
      beginnerGuideHtml +
      catchupHtml +

      '<div class="stats-grid">' +
        '<div class="stat-card">' +
          '<div class="stat-label">' + esc(tr('statPlanProgress')) + '</div>' +
          '<div class="stat-value">' + stats.percent.toFixed(1) + '%</div>' +
          '<div class="stat-sub">' + esc(progressSub) + '</div>' +
        '</div>' +
        '<div class="stat-card">' +
          '<div class="stat-label">' + esc(tr('statDaysFinished')) + '</div>' +
          '<div class="stat-value">' + stats.completedDays + ' / 365</div>' +
          '<div class="stat-sub">' + esc(planMeta.shortName) + '</div>' +
        '</div>' +
        '<div class="stat-card">' +
          '<div class="stat-label">' + esc(tr('statCurrentStreak')) + '</div>' +
          '<div class="stat-value">' + stats.streak + '</div>' +
          '<div class="stat-sub">' + esc(stats.streak > 0 ? tr('dayStreak', { n: stats.streak }) : tr('startYourStreak')) + '</div>' +
        '</div>' +
        '<div class="stat-card">' +
          '<div class="stat-label">' + esc(tr('statReadingPace')) + '</div>' +
          '<div class="stat-value">' + esc(paceTitle) + '</div>' +
          '<div class="stat-sub">' + esc(paceSub) + '</div>' +
        '</div>' +
      '</div>' +

      (upcomingCards.length > 0
        ? '<h3 style="margin:24px 0 10px;font-family:var(--font-serif);font-size:18px;">' + esc(tr('comingUpNext')) + '</h3>' +
          '<div class="upcoming-list">' + upcomingCards.join('') + '</div>'
        : '');

    container.innerHTML = html;
    bindQuickJumpBar('today');
    if (showFirstRunSetup) {
      bindLanguagePicker('setup', function (targetTr, opt) {
        Store.updateSettings({ translation: targetTr, uiLang: 'auto' });
        showToast(opt.label + ' ✓');
        refreshCacheCount();
      });
      const setupToggleOpts = document.getElementById('btn-setup-toggle-opts');
      if (setupToggleOpts) {
        setupToggleOpts.addEventListener('click', function () {
          ui.planOptionsOpen = !ui.planOptionsOpen;
          renderTodayView();
        });
      }
      const setupPlanSel = document.getElementById('setup-plan-select');
      const setupTrSel = document.getElementById('setup-tr-select');
      if (setupPlanSel) {
        setupPlanSel.addEventListener('change', function (e) {
          Plan.setActivePlan(e.target.value);
          Store.updateSettings({ planId: e.target.value });
          syncReaderToSelectedDay();
        });
      }
      if (setupTrSel) {
        setupTrSel.addEventListener('change', function (e) {
          Store.updateSettings({ translation: e.target.value });
          refreshCacheCount();
        });
      }
      const saveDefBtn = document.getElementById('btn-save-defaults');
      if (saveDefBtn) {
        saveDefBtn.addEventListener('click', function () {
          const chosenPlan = setupPlanSel ? setupPlanSel.value : planMeta.id;
          const chosenTr = setupTrSel ? setupTrSel.value : settings.translation;
          Plan.setActivePlan(chosenPlan);
          Store.updateSettings({ planId: chosenPlan, translation: chosenTr, defaultsConfirmed: true, welcomeDismissed: true });
          syncReaderToSelectedDay();
          showToast('Saved! ' + Plan.activePlanMeta.shortName + ' • ' + (API.TRANSLATION_MAP[chosenTr] ? API.TRANSLATION_MAP[chosenTr].shortName : chosenTr));
        });
      }
    } else {
      bindPlanAndTranslationBar('today');
    }

    const toggleGuideBtn = document.getElementById('btn-toggle-beginner-guide');
    if (toggleGuideBtn) {
      toggleGuideBtn.addEventListener('click', function () {
        ui.beginnerGuideOpen = !ui.beginnerGuideOpen;
        renderTodayView();
      });
    }
    const closeGuideBtn = document.getElementById('btn-close-beginner-guide');
    if (closeGuideBtn) {
      closeGuideBtn.addEventListener('click', function () {
        ui.beginnerGuideOpen = false;
        renderTodayView();
      });
    }
    const topKidsShortcut = document.getElementById('btn-top-kids-shortcut');
    if (topKidsShortcut) {
      topKidsShortcut.addEventListener('click', function () {
        ui.kidsSelectedId = null;
        switchView('kids');
      });
    }
    const openKidsFromToday = document.getElementById('btn-open-kids-from-today');
    if (openKidsFromToday) {
      openKidsFromToday.addEventListener('click', function () {
        ui.kidsSelectedId = null;
        switchView('kids');
      });
    }
    const openInstallFromToday = document.getElementById('btn-open-install-from-today');
    if (openInstallFromToday) {
      openInstallFromToday.addEventListener('click', function () {
        switchView('sync');
        refreshCacheCount();
        Store.fetchServerInfo().then(function () { renderSyncView(); });
      });
    }
    const shareFromToday = document.getElementById('btn-share-from-today');
    if (shareFromToday) {
      shareFromToday.addEventListener('click', shareAppLink);
    }
    const guideStarterBtn = document.getElementById('btn-guide-use-starter');
    if (guideStarterBtn) {
      guideStarterBtn.addEventListener('click', function () {
        Plan.setActivePlan('starter-365');
        Store.updateSettings({ planId: 'starter-365', defaultsConfirmed: true });
        syncReaderToSelectedDay();
        showToast('Switched to Gentle Starter Plan (1 chapter/day)!');
      });
    }
    const guideBbeBtn = document.getElementById('btn-guide-use-bbe');
    if (guideBbeBtn) {
      guideBbeBtn.addEventListener('click', function () {
        Store.updateSettings({ translation: 'BBE', defaultsConfirmed: true });
        showToast('Default translation set to Bible in Basic English (BBE)');
        refreshCacheCount();
      });
    }
    const guideKidsBtn = document.getElementById('btn-guide-open-kids');
    if (guideKidsBtn) {
      guideKidsBtn.addEventListener('click', function () {
        ui.kidsSelectedId = null;
        switchView('kids');
      });
    }

    const prevBtn = document.getElementById('btn-prev-day');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (ui.isShowingLeapDay) {
          ui.isShowingLeapDay = false;
          ui.selectedDayNumber = 59;
        } else if (ui.selectedDayNumber > 1) {
          ui.selectedDayNumber--;
        }
        renderTodayView();
      });
    }

    const nextBtn = document.getElementById('btn-next-day');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (ui.isShowingLeapDay) {
          ui.isShowingLeapDay = false;
          ui.selectedDayNumber = 60;
        } else if (ui.selectedDayNumber < 365) {
          ui.selectedDayNumber++;
        }
        renderTodayView();
      });
    }

    const jumpJan1 = document.getElementById('btn-jump-jan1');
    if (jumpJan1) {
      jumpJan1.addEventListener('click', function () {
        ui.isShowingLeapDay = false;
        ui.selectedDayNumber = 1;
        renderTodayView();
      });
    }

    const jumpToday = document.getElementById('btn-jump-today');
    if (jumpToday) {
      jumpToday.addEventListener('click', function () {
        const now = new Date();
        ui.isShowingLeapDay = (now.getMonth() === 1 && now.getDate() === 29);
        ui.selectedDayNumber = Plan.getTodayDayNumber(now);
        renderTodayView();
      });
    }

    const startBtn = document.getElementById('btn-start-today-reading');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        if (day.isLeapDay) {
          openReaderUnit(day.chapters[0]);
        } else {
          openDayInReader(day.dayNumber);
        }
      });
    }

    const listenTodayBtn = document.getElementById('btn-listen-today');
    if (listenTodayBtn) {
      listenTodayBtn.addEventListener('click', function () {
        ui.autoStartAudio = true;
        if (day.isLeapDay) {
          openReaderUnit(day.chapters[0]);
        } else {
          openDayInReader(day.dayNumber);
        }
      });
    }

    const toggleDayBtn = document.getElementById('btn-toggle-day-complete');
    if (toggleDayBtn && !day.isLeapDay) {
      toggleDayBtn.addEventListener('click', function () {
        const nextVal = !Store.isDayComplete(day);
        Store.setChaptersDone(day.chapters.map(function (c) { return c.id; }), nextVal);
        showToast(nextVal ? ('Day ' + day.dayNumber + ' (' + day.shortDate + ') completed!') : 'Marked Day ' + day.dayNumber + ' unread');
      });
    }

    container.querySelectorAll('[data-toggle-unit]').forEach(function (el) {
      const handler = function () {
        const unitId = el.getAttribute('data-toggle-unit');
        Store.setChapterDone(unitId, !Store.isChapterDone(unitId));
      };
      el.addEventListener('click', handler);
      el.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handler();
        }
      });
    });

    container.querySelectorAll('[data-read-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const unitId = btn.getAttribute('data-read-unit');
        const u = Plan.unitById[unitId] || day.chapters.find(function (c) { return c.id === unitId; });
        if (u) openReaderUnit(u);
      });
    });

    container.querySelectorAll('[data-goto-day]').forEach(function (el) {
      el.addEventListener('click', function () {
        ui.isShowingLeapDay = false;
        ui.selectedDayNumber = Number(el.getAttribute('data-goto-day'));
        renderTodayView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ==========================================================================
  // VIEW 2: BUILT-IN BIBLE READER
  // ==========================================================================
  function getActiveUnit() {
    if (ui.readerUnitId && Plan.unitById[ui.readerUnitId]) {
      const u = Plan.unitById[ui.readerUnitId];
      if (u.bookId === ui.readerBookId && u.chapter === ui.readerChapter) {
        return u;
      }
    }
    return null;
  }

  function getActiveDayContext() {
    const unit = getActiveUnit();
    if (unit && Plan.unitToDay[unit.id]) {
      return Plan.getDayByNumber(Plan.unitToDay[unit.id]);
    }
    const chDay = Plan.chapterToDay[ui.readerBookId + ':' + ui.readerChapter];
    return chDay ? Plan.getDayByNumber(chDay) : null;
  }

  async function loadReaderChapter(forceRefresh) {
    if (ui.readerAbort) {
      ui.readerAbort.abort();
    }
    const abort = new AbortController();
    ui.readerAbort = abort;

    const settings = Store.getSettings();
    ui.readerLoading = true;
    ui.readerError = null;
    ui.readerChapterData = null;
    ui.readerFallbackNotice = null;
    ui.readerEffectiveTranslation = settings.translation;
    renderReaderView();

    try {
      const res = await API.getChapter(settings.translation, ui.readerBookId, ui.readerChapter, {
        forceRefresh: Boolean(forceRefresh),
        signal: abort.signal
      });
      if (abort.signal.aborted) return;
      ui.readerChapterData = res.data;
      ui.readerFromCache = res.fromCache;
      ui.readerFallbackNotice = res.fallbackNotice || null;
      ui.readerEffectiveTranslation = res.effectiveTranslation || settings.translation;
      ui.readerLoading = false;
      ui.readerError = null;
      renderReaderView();

      if (ui.autoStartAudio) {
        ui.autoStartAudio = false;
        startAudioNarration(null);
      }

      if (ui.readerFocusVerse) {
        const targetVerse = ui.readerFocusVerse;
        ui.readerFocusVerse = null;
        setTimeout(function () {
          const vEl = document.querySelector('[data-verse-num="' + targetVerse + '"]');
          if (vEl) {
            vEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            vEl.classList.add('verse-flash');
            setTimeout(function () { vEl.classList.remove('verse-flash'); }, 2200);
          }
        }, 80);
      }

      const dayCtx = getActiveDayContext();
      const activeUnit = getActiveUnit();
      if (dayCtx && activeUnit) {
        const idx = dayCtx.chapters.findIndex(function (c) { return c.id === activeUnit.id; });
        if (idx >= 0 && idx + 1 < dayCtx.chapters.length) {
          const nxt = dayCtx.chapters[idx + 1];
          API.getChapter(settings.translation, nxt.bookId, nxt.chapter).catch(function () {});
        }
      }
    } catch (err) {
      if (abort.signal.aborted) return;
      ui.readerLoading = false;
      ui.readerError = err && err.message ? err.message : 'Unable to load chapter.';
      renderReaderView();
    }
  }

  function renderScriptureBlocks(chapterData, activeUnit) {
    const bookId = chapterData.bookId;
    const chNum = chapterData.chapter;
    const filterActive = Boolean(activeUnit && !activeUnit.isWholeChapter && !ui.readerShowFullChapter);

    function verseIncluded(vNum) {
      if (!filterActive) return true;
      if (vNum < activeUnit.startVerse) return false;
      if (!activeUnit.isEndOfChapter && vNum > activeUnit.endVerse) return false;
      return true;
    }

    const parts = [];
    let pendingHeading = null;

    for (let i = 0; i < chapterData.blocks.length; i++) {
      const blk = chapterData.blocks[i];
      if (blk.type === 'heading') {
        if (filterActive) pendingHeading = blk.text;
        else parts.push('<h3 class="scripture-heading">' + esc(blk.text) + '</h3>');
      } else if (blk.type === 'subtitle') {
        if (!filterActive || activeUnit.startVerse === 1) {
          parts.push('<p class="scripture-subtitle">' + esc(blk.text) + '</p>');
        }
      } else if (blk.type === 'paragraph') {
        const visibleVerses = blk.items.filter(function (v) { return verseIncluded(v.number); });
        if (visibleVerses.length === 0) continue;

        if (pendingHeading) {
          parts.push('<h3 class="scripture-heading">' + esc(pendingHeading) + '</h3>');
          pendingHeading = null;
        }

        const vHtml = visibleVerses.map(function (v) {
          const vKey = bookId + ':' + chNum + ':' + v.number;
          const hl = Store.getHighlight(vKey);
          const bm = Store.isBookmarked(vKey);
          const note = Store.getNote(vKey);

          let cls = 'verse-span';
          if (hl === 'gold' || hl === 'sage' || hl === 'sky' || hl === 'rose') {
            cls += ' hl-' + hl;
          }

          const segHtml = v.segments.map(function (seg) {
            if (seg.lineBreak) return '<br>';
            let textHtml = esc(seg.text);
            if (seg.wordsOfJesus) {
              textHtml = '<span class="words-of-jesus">' + textHtml + '</span>';
            }
            if (seg.poem && seg.poem >= 2) {
              textHtml = '<br><span class="poem-indent-2">' + textHtml + '</span>';
            } else if (seg.poem === 1) {
              textHtml = '<br>' + textHtml;
            }
            return textHtml;
          }).join(' ');

          const badges = (bm ? '<span class="verse-badge-icon" title="Bookmarked">★</span>' : '') +
            (note ? '<span class="verse-badge-icon" title="Has Study Note">✎</span>' : '');

          return (
            '<span class="' + cls + '" data-verse-num="' + v.number + '" data-verse-key="' + esc(vKey) + '">' +
              '<sup class="verse-num">' + v.number + '</sup>' +
              segHtml + badges +
            '</span> '
          );
        }).join('');

        parts.push('<p class="scripture-para' + (blk.isPoem ? ' is-poem' : '') + '">' + vHtml + '</p>');
      }
    }

    return parts.join('');
  }

  function getCurrentReaderHeading() {
    const book = Data.BOOK_MAP[ui.readerBookId] || Data.BOOKS[0];
    const activeUnit = getActiveUnit();
    return activeUnit && !activeUnit.isWholeChapter && !ui.readerShowFullChapter
      ? unitLabel(activeUnit)
      : (bookLabel(book.id) + ' ' + ui.readerChapter);
  }

  function startAudioNarration(startVerseNum) {
    if (!Audio || !Audio.isSupported()) {
      showToast('Audio narration is not supported in this browser.');
      return;
    }
    if (!ui.readerChapterData) {
      showToast('Wait a moment for the chapter to finish loading.');
      return;
    }
    const ok = Audio.startChapter(ui.readerChapterData, {
      activeUnit: getActiveUnit(),
      showFullChapter: ui.readerShowFullChapter,
      headingTitle: getCurrentReaderHeading(),
      startVerse: startVerseNum || null
    });
    if (!ok) {
      showToast('Could not start narration for this passage.');
    } else {
      renderReaderView();
    }
  }

  function updateMiniAudioBar(snap) {
    const bar = document.getElementById('mini-audio-bar');
    if (!bar) return;
    const isPlayingStory = Boolean(snap && snap.isStory);
    const activeElsewhere = Boolean(
      snap && (snap.playing || snap.paused) &&
      (isPlayingStory ? ui.currentView !== 'kids' : ui.currentView !== 'reader')
    );
    bar.classList.toggle('hidden', !activeElsewhere);
    if (!activeElsewhere) return;

    const lbl = document.getElementById('mini-audio-label');
    const openBtn = document.getElementById('btn-mini-audio-open');
    if (isPlayingStory) {
      if (lbl) lbl.textContent = (snap.playing ? '▶ ' : '⏸ ') + (snap.storyTitle || tr('kidsTitle'));
      if (openBtn) openBtn.textContent = tr('navKidsShort');
    } else {
      const ref = (snap.bookId ? bookLabel(snap.bookId) : '') + (snap.chapter ? (' ' + snap.chapter) : '') + (snap.currentVerseNum ? (':' + snap.currentVerseNum) : '');
      if (lbl) lbl.textContent = (snap.playing ? '▶ ' : '⏸ ') + (ref || tr('navReader'));
      if (openBtn) openBtn.textContent = tr('audioOpenReader');
    }
    const tog = document.getElementById('btn-mini-audio-toggle');
    if (tog) tog.textContent = snap.playing ? tr('audioPause') : tr('audioResume');
  }

  function syncAudioDomInPlace(snap) {
    updateMiniAudioBar(snap);
    document.querySelectorAll('.verse-span.verse-speaking').forEach(function (el) {
      el.classList.remove('verse-speaking');
    });
    if ((snap.playing || snap.paused) && snap.bookId === ui.readerBookId && snap.chapter === ui.readerChapter && snap.currentVerseNum !== null) {
      const sp = document.querySelector('#scripture-body [data-verse-num="' + snap.currentVerseNum + '"]');
      if (sp) {
        sp.classList.add('verse-speaking');
        if (snap.playing) {
          sp.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }

    const statusEl = document.getElementById('audio-status-text');
    if (statusEl && snap.mode !== 'external') {
      if (snap.lastError) {
        statusEl.textContent = snap.lastError;
      } else if (snap.mode === 'mp3') {
        statusEl.textContent = (snap.playing ? tr('audioStudioPlaying') : (snap.paused ? tr('audioStudioPaused') : tr('audioStudioReady'))) + snap.mp3TimeLabel + ' / ' + snap.mp3DurationLabel;
      } else if (snap.playing) {
        statusEl.textContent = snap.currentVerseNum
          ? tr('audioReadingVerse', { v: snap.currentVerseNum, pos: snap.versePos, total: snap.verseTotal })
          : tr('audioReadingTitle');
      } else if (snap.paused) {
        statusEl.textContent = snap.currentVerseNum
          ? tr('audioPausedAt', { v: snap.currentVerseNum })
          : tr('audioPaused');
      } else {
        statusEl.textContent = tr('audioReady', { ref: getCurrentReaderHeading() });
      }
    }

    const fillEl = document.getElementById('audio-progress-fill');
    if (fillEl) {
      fillEl.style.width = ((snap.playing || snap.paused) ? snap.percent : 0) + '%';
    }

    const playBtn = document.getElementById('btn-audio-playpause');
    if (playBtn) {
      playBtn.textContent = snap.playing ? tr('audioPause') : (snap.paused ? tr('audioResume') : tr('audioPlay'));
    }

    const topBtn = document.getElementById('btn-toggle-audio');
    if (topBtn) {
      topBtn.textContent = snap.playing ? tr('readerPause') : tr('readerListen');
      topBtn.classList.toggle('btn-primary', snap.playing);
      topBtn.classList.toggle('btn-secondary', !snap.playing);
    }
  }

  function renderAudioPlayerBarHtml(snap) {
    if (!Audio || !Audio.isSupported() || !snap.panelOpen) return '';
    const s = Store.getSettings();
    const blockExternal = Boolean(s.kidsSafeMode || s.simpleMode);

    // Ghanaian languages (Twi / Éwé) without native browser TTS:
    // In Easy Mode / Kids Safe Mode, never expose external exit links — show calm localized guidance.
    if (snap.mode === 'external') {
      const noticeText = s.simpleMode
        ? tr('audioGhanaEasyNotice', { tr: snap.translationName })
        : tr('audioGhanaExternalNotice', { tr: snap.translationName, ref: getCurrentReaderHeading() });
      return (
        '<div class="audio-player-bar" id="audio-player-bar">' +
          '<div class="audio-player-top">' +
            '<span class="audio-status" id="audio-status-text">' + esc(noticeText) + '</span>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-audio-stop" aria-label="Close audio bar">✕</button>' +
          '</div>' +
          (!blockExternal
            ? '<div class="audio-options-row">' +
                (snap.externalAudioUrl
                  ? '<a class="btn btn-primary btn-sm" href="' + esc(snap.externalAudioUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('audioListenYouVersion', { tr: snap.translationName })) + '</a>'
                  : '') +
                '<a class="btn btn-secondary btn-sm" href="https://www.open.bible" target="_blank" rel="noopener noreferrer">Open.Bible ↗</a>' +
              '</div>'
            : (s.kidsSafeMode
                ? '<div class="audio-options-row"><span style="font-size:13px;color:var(--ink-secondary);">' + esc(tr('kidsSafeBanner')) + '</span></div>'
                : '')) +
        '</div>'
      );
    }

    const speeds = [0.75, 0.9, 1.0, 1.15, 1.3, 1.5];
    const speedOpts = speeds.map(function (r) {
      return '<option value="' + r + '"' + (Math.abs(snap.rate - r) < 0.02 ? ' selected' : '') + '>' + r + esc(tr('audioSpeedSuffix')) + '</option>';
    }).join('');

    const isMp3 = snap.mode === 'mp3';
    const langLabelMap = {
      ro: 'Română',
      fr: 'Français',
      zh_hk: '廣東話',
      zh_cn: '普通话',
      en: 'English'
    };
    const langLabel = langLabelMap[snap.lang] || 'English';
    const voiceOpts = '<option value="">' + esc(tr('audioAutoVoice', { lang: langLabel })) + '</option>' +
      snap.voices.map(function (v) {
        const cleanName = String(v.name || 'Voice').replace(/^Microsoft\s+/i, '').replace(/\s+-\s+(English|Romanian|French|Français|Chinese).*$/i, '');
        return '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === snap.voiceURI ? ' selected' : '') + '>' + esc(cleanName) + '</option>';
      }).join('');

    const statusLabel = snap.lastError
      ? snap.lastError
      : (isMp3
          ? ((snap.playing ? tr('audioStudioPlaying') : (snap.paused ? tr('audioStudioPaused') : tr('audioStudioReady'))) + snap.mp3TimeLabel + ' / ' + snap.mp3DurationLabel)
          : (snap.playing
              ? (snap.currentVerseNum ? tr('audioReadingVerse', { v: snap.currentVerseNum, pos: snap.versePos, total: snap.verseTotal }) : tr('audioReadingTitle'))
              : (snap.paused
                  ? (snap.currentVerseNum ? tr('audioPausedAt', { v: snap.currentVerseNum }) : tr('audioPaused'))
                  : tr('audioReady', { ref: getCurrentReaderHeading() }))));

    return (
      '<div class="audio-player-bar" id="audio-player-bar">' +
        '<div class="audio-player-top">' +
          '<div class="audio-controls">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-audio-prev" title="' + (isMp3 ? 'Rewind 15 seconds' : 'Previous Verse') + '" aria-label="' + (isMp3 ? 'Rewind 15 seconds' : 'Previous Verse') + '">' + (isMp3 ? '↺ 15s' : '⏮') + '</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-audio-playpause">' + esc(snap.playing ? tr('audioPause') : (snap.paused ? tr('audioResume') : tr('audioPlay'))) + '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-audio-next" title="' + (isMp3 ? 'Forward 15 seconds' : 'Next Verse') + '" aria-label="' + (isMp3 ? 'Forward 15 seconds' : 'Next Verse') + '">' + (isMp3 ? '↻ 15s' : '⏭') + '</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-audio-stop" title="Stop and close player" aria-label="Stop and close audio player">✕</button>' +
          '</div>' +
          '<span class="audio-status" id="audio-status-text">' + esc(statusLabel) + '</span>' +
        '</div>' +
        '<div class="audio-progress-track"><div class="audio-progress-fill" id="audio-progress-fill" style="width:' + ((snap.playing || snap.paused) ? snap.percent : 0) + '%"></div></div>' +
        '<div class="audio-options-row">' +
          '<select class="select-input select-compact" id="sel-audio-rate" aria-label="Narration Speed">' + speedOpts + '</select>' +
          (!isMp3 ? '<select class="select-input select-compact audio-voice-select" id="sel-audio-voice" aria-label="Narration Voice">' + voiceOpts + '</select>' : '<span class="pill pill-done">' + esc(tr('audioStudioBadge')) + '</span>') +
          (snap.hasStudioMp3 && snap.ttsLang
            ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-audio-switch-mode">' + esc(isMp3 ? tr('audioUseDeviceVoice') : tr('audioUseStudioMp3')) + '</button>'
            : '') +
          (!isMp3 && snap.externalAudioUrl && !blockExternal
            ? '<a class="btn btn-secondary btn-sm" href="' + esc(snap.externalAudioUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('audioListenYouVersion', { tr: snap.translationName })) + '</a>'
            : '') +
          '<label class="setting-inline" style="cursor:pointer;">' +
            '<input type="checkbox" id="chk-audio-autonext"' + (snap.autoNext ? ' checked' : '') + '> ' + esc(tr('audioAutoNext')) +
          '</label>' +
        '</div>' +
      '</div>'
    );
  }

  function renderReaderView() {
    const container = document.getElementById('view-reader');
    if (!container) return;

    const book = Data.BOOK_MAP[ui.readerBookId] || Data.BOOKS[0];
    const era = Data.ERA_MAP[book.era];
    const settings = Store.getSettings();
    const selectedTr = API.TRANSLATION_MAP[settings.translation] || API.TRANSLATIONS[0];
    const shownTr = API.TRANSLATION_MAP[ui.readerEffectiveTranslation] || selectedTr;
    const activeUnit = getActiveUnit();
    const mappedDay = getActiveDayContext();
    const isFocus = document.body.classList.contains('focus-mode');

    const isRead = activeUnit
      ? Store.isChapterDone(activeUnit.id)
      : Store.isWholeChapterDone(book.id, ui.readerChapter);

    const headingTitle = activeUnit && !activeUnit.isWholeChapter && !ui.readerShowFullChapter
      ? unitLabel(activeUnit)
      : (bookLabel(book.id) + ' ' + ui.readerChapter);

    let prevAction = null;
    let nextAction = null;
    if (mappedDay && activeUnit) {
      const idx = mappedDay.chapters.findIndex(function (c) { return c.id === activeUnit.id; });
      if (idx > 0) {
        const pu = mappedDay.chapters[idx - 1];
        prevAction = { type: 'unit', unit: pu, label: '← ' + Plan.formatUnitLabel(pu, true) };
      } else if (mappedDay.dayNumber > 1) {
        const prevDay = Plan.getDayByNumber(mappedDay.dayNumber - 1);
        const lastPrevUnit = prevDay.chapters[prevDay.chapters.length - 1];
        prevAction = { type: 'unit', unit: lastPrevUnit, label: '← ' + prevDay.shortDate + ' (' + Plan.formatUnitLabel(lastPrevUnit, true) + ')' };
      }

      if (idx >= 0 && idx + 1 < mappedDay.chapters.length) {
        const nu = mappedDay.chapters[idx + 1];
        const prefix = nu.testament === 'NT' && activeUnit.testament === 'OT' ? 'Next (New Testament): ' : 'Next: ';
        nextAction = { type: 'unit', unit: nu, label: prefix + Plan.formatUnitLabel(nu, true) + ' →' };
      } else if (mappedDay.dayNumber < 365) {
        const nextDay = Plan.getDayByNumber(mappedDay.dayNumber + 1);
        nextAction = { type: 'nextDay', day: nextDay, label: 'Next Day: ' + nextDay.shortDate + ' →' };
      } else {
        nextAction = { type: 'finishBible', label: 'Complete Dec 31 🎉' };
      }
    } else {
      const prevAdj = getAdjacentChapter(book.id, ui.readerChapter, -1);
      const nextAdj = getAdjacentChapter(book.id, ui.readerChapter, 1);
      if (prevAdj) prevAction = { type: 'chapter', target: prevAdj, label: '← ' + Data.BOOK_MAP[prevAdj.bookId].abbr + ' ' + prevAdj.chapter };
      if (nextAdj) nextAction = { type: 'chapter', target: nextAdj, label: 'Next: ' + Data.BOOK_MAP[nextAdj.bookId].abbr + ' ' + nextAdj.chapter + ' →' };
    }

    const trOptions = buildTranslationOptionsHtml(settings.translation);

    let dayTabsHtml = '';
    if (mappedDay) {
      function renderTabs(list) {
        return list.map(function (u) {
          const active = activeUnit ? (activeUnit.id === u.id) : (u.bookId === book.id && u.chapter === ui.readerChapter);
          const done = Store.isChapterDone(u.id);
          return (
            '<button type="button" class="chapter-tab' + (active ? ' active' : '') + (done ? ' done' : '') + '" data-tab-unit="' + esc(u.id) + '">' +
              esc(Plan.formatUnitLabel(u, true)) + (done ? ' ✓' : '') +
            '</button>'
          );
        }).join('');
      }
      dayTabsHtml =
        '<div class="day-chapter-tabs">' +
          '<span class="pill pill-soft">' + esc(mappedDay.shortDate) + ' • Day ' + mappedDay.dayNumber + '</span>' +
          (mappedDay.hasOt ? '<span class="stream-tag stream-tag-ot">OT</span>' + renderTabs(mappedDay.otChapters) : '') +
          (mappedDay.hasOt && mappedDay.hasNt ? '<span class="tab-divider">|</span>' : '') +
          (mappedDay.hasNt ? '<span class="stream-tag stream-tag-nt">NT</span>' + renderTabs(mappedDay.ntChapters) : '') +
        '</div>';
    }

    const settingsPanelHtml = ui.readerSettingsOpen ? (
      '<div class="reader-settings-panel">' +
        buildLanguagePickerHtml('reader', settings.translation) +
        '<div class="setting-inline">' +
          '<span>' + esc(tr('readerTextBtn')) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-font-dec" aria-label="Decrease text size">A−</button>' +
          '<span>' + settings.fontSize + 'px</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-font-inc" aria-label="Increase text size">A+</button>' +
        '</div>' +
        '<label class="setting-inline" style="cursor:pointer">' +
          '<input type="checkbox" id="chk-large-ui"' + (settings.largeUi ? ' checked' : '') + '> ' + esc(tr('largePrintFull')) +
        '</label>' +
        '<label class="setting-inline" style="cursor:pointer">' +
          '<input type="checkbox" id="chk-verse-nums"' + (settings.showVerseNumbers ? ' checked' : '') + '> ' + esc(tr('verseNumsLabel')) +
        '</label>' +
        '<label class="setting-inline" style="cursor:pointer">' +
          '<input type="checkbox" id="chk-red-letter"' + (settings.redLetter ? ' checked' : '') + '> ' + esc(tr('redLetterLabel')) +
        '</label>' +
        '<div class="setting-inline">' +
          '<span>' + esc(tr('themeLabel')) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-reader-theme="parchment">' + esc(tr('themeLight')) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-reader-theme="sepia">' + esc(tr('themeSepia')) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-reader-theme="night">' + esc(tr('themeNight')) + '</button>' +
        '</div>' +
      '</div>'
    ) : '';

    let portionBannerHtml = '';
    if (activeUnit && !activeUnit.isWholeChapter) {
      portionBannerHtml =
        '<div class="portion-banner">' +
          '<span>' +
            (ui.readerShowFullChapter
              ? 'Showing full chapter (' + esc(book.name) + ' ' + ui.readerChapter + '). Today’s portion is vv. ' + activeUnit.startVerse + '–' + activeUnit.endVerse + '.'
              : 'Today’s New Testament portion: <strong>' + esc(Plan.formatUnitLabel(activeUnit, false)) + '</strong> (Part ' + activeUnit.partIndex + ' of ' + activeUnit.partCount + ')') +
          '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-full-chapter">' +
            (ui.readerShowFullChapter ? 'Focus on vv. ' + activeUnit.startVerse + '–' + activeUnit.endVerse : 'Show Full Chapter') +
          '</button>' +
        '</div>';
    }

    const fallbackHtml = ui.readerFallbackNotice
      ? '<div class="fallback-notice-banner">' + esc(ui.readerFallbackNotice) + '</div>'
      : '';

    let bodyContentHtml = '';
    if (ui.readerLoading) {
      bodyContentHtml =
        '<div class="reader-loading">' +
          '<div class="spinner"></div>' +
          '<div>Loading ' + esc(headingTitle) + ' (' + esc(selectedTr.shortName) + ')...</div>' +
        '</div>';
    } else if (ui.readerError) {
      const bgUrl = API.getBibleGatewayUrl(headingTitle, settings.externalVersion || 'NIV');
      bodyContentHtml =
        '<div class="reader-error">' +
          '<p style="font-weight:650;color:var(--ink);">' + esc(tr('readerErrorTitle')) + '</p>' +
          '<p>' + esc(ui.readerError) + '</p>' +
          '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">' +
            '<button type="button" class="btn btn-primary" id="btn-retry-chapter">' + esc(tr('tryAgainBtn')) + '</button>' +
            (!settings.kidsSafeMode && !settings.simpleMode ? '<a class="btn btn-secondary" href="' + esc(bgUrl) + '" target="_blank" rel="noopener noreferrer">BibleGateway ↗</a>' : '') +
          '</div>' +
        '</div>';
    } else if (ui.readerChapterData) {
      bodyContentHtml =
        fallbackHtml +
        portionBannerHtml +
        '<div class="scripture-body" id="scripture-body">' +
          renderScriptureBlocks(ui.readerChapterData, activeUnit) +
        '</div>' +
        '<p style="margin-top:20px;font-size:12px;color:var(--ink-muted);text-align:center;">' + esc(tr('tapVerseHint')) + '</p>' +
        '<div class="reflect-card">' +
          '<div class="reflect-card-head">' +
            '<h3 class="reflect-card-title">' + esc(tr('pauseReflectTitle')) + '</h3>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-reflect-note">' + esc(tr('writeReflectNoteBtn')) + '</button>' +
          '</div>' +
          '<ol class="reflect-list">' +
            '<li>' + esc(tr('reflectQ1')) + '</li>' +
            '<li>' + esc(tr('reflectQ2')) + '</li>' +
            '<li>' + esc(tr('reflectQ3')) + '</li>' +
          '</ol>' +
        '</div>';
    }

    const bgChapUrl = API.getBibleGatewayUrl(headingTitle, 'NKJV');
    const audioSnap = Audio && Audio.isSupported() ? Audio.getSnapshot() : { supported: false, panelOpen: false, playing: false, paused: false };

    // ---- CALM EASY MODE BIBLE READER ----
    if (settings.simpleMode) {
      const easyBodyHtml = ui.readerLoading
        ? '<div class="reader-loading"><div class="spinner"></div><div>' + esc(headingTitle) + '...</div></div>'
        : (ui.readerError
            ? '<div class="reader-error"><p style="font-weight:700;color:var(--ink);">' + esc(ui.readerError) + '</p><button type="button" class="btn btn-primary easy-big-btn" id="btn-retry-chapter">' + esc(tr('tryAgainBtn')) + '</button></div>'
            : (ui.readerChapterData
                ? '<div class="scripture-body" id="scripture-body">' + renderScriptureBlocks(ui.readerChapterData, activeUnit) + '</div>'
                : ''));

      container.innerHTML =
        buildKidsSafeBannerHtml() +
        '<div class="easy-reader-bar">' +
          '<button type="button" class="btn btn-primary" id="btn-easy-back-today">' + esc(tr('easyBackToToday')) + '</button>' +
          (audioSnap.supported
            ? '<button type="button" class="btn ' + (audioSnap.playing ? 'btn-primary' : 'btn-secondary') + '" id="btn-toggle-audio">' + esc(audioSnap.playing ? tr('readerPause') : tr('readerListen')) + '</button>'
            : '') +
          '<button type="button" class="btn btn-secondary" id="btn-easy-font-dec">' + esc(tr('easySmallerText')) + '</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-easy-font-inc">' + esc(tr('easyBiggerText')) + '</button>' +
        '</div>' +
        renderAudioPlayerBarHtml(audioSnap) +
        '<article class="scripture-sheet">' +
          '<header class="scripture-header">' +
            '<h1 class="scripture-title">' + esc(headingTitle) + '</h1>' +
          '</header>' +
          easyBodyHtml +
          '<div class="reader-footer-bar">' +
            (prevAction ? '<button type="button" class="btn btn-secondary" id="btn-prev-chapter">' + esc(tr('easyPrevChapter')) + '</button>' : '<span></span>') +
            '<button type="button" class="btn ' + (isRead ? 'btn-success' : 'btn-primary') + '" id="btn-mark-chapter-read">' +
              esc(isRead ? tr('passageReadDone') : tr('markPassageRead')) +
            '</button>' +
            (nextAction ? '<button type="button" class="btn btn-secondary" id="btn-next-chapter">' + esc(tr('easyNextChapter')) + '</button>' : '<span></span>') +
          '</div>' +
        '</article>';

      document.getElementById('btn-easy-back-today').addEventListener('click', function () {
        if (Audio && Audio.isSupported()) Audio.stop(true);
        switchView('today');
      });
      document.getElementById('btn-easy-font-dec').addEventListener('click', function () {
        const cur = Math.max(20, (Store.getSettings().fontSize || 23) - 2);
        Store.updateSettings({ fontSize: cur });
        showToast(tr('readerTextBtn') + ': ' + cur + 'px');
      });
      document.getElementById('btn-easy-font-inc').addEventListener('click', function () {
        const cur = Math.min(28, (Store.getSettings().fontSize || 23) + 2);
        Store.updateSettings({ fontSize: cur });
        showToast(tr('readerTextBtn') + ': ' + cur + 'px');
      });
      const easyAudioBtn = document.getElementById('btn-toggle-audio');
      if (easyAudioBtn && Audio && Audio.isSupported()) {
        easyAudioBtn.addEventListener('click', function () {
          const snap = Audio.getSnapshot();
          if (snap.playing) Audio.pause();
          else if (snap.paused && snap.bookId === book.id && snap.chapter === ui.readerChapter) Audio.resume();
          else startAudioNarration(null);
        });
      }
      if (audioSnap.panelOpen && Audio && Audio.isSupported()) {
        const playPauseBtn = document.getElementById('btn-audio-playpause');
        if (playPauseBtn) playPauseBtn.addEventListener('click', function () {
          const snap = Audio.getSnapshot();
          if (snap.playing) Audio.pause();
          else if (snap.paused && snap.bookId === book.id && snap.chapter === ui.readerChapter) Audio.resume();
          else startAudioNarration(null);
        });
        const prevVBtn = document.getElementById('btn-audio-prev');
        if (prevVBtn) prevVBtn.addEventListener('click', function () { Audio.stepVerse(-1); });
        const nextVBtn = document.getElementById('btn-audio-next');
        if (nextVBtn) nextVBtn.addEventListener('click', function () { Audio.stepVerse(1); });
        const stopBtn = document.getElementById('btn-audio-stop');
        if (stopBtn) stopBtn.addEventListener('click', function () { Audio.stop(true); renderReaderView(); });
        const rateSel = document.getElementById('sel-audio-rate');
        if (rateSel) rateSel.addEventListener('change', function (e) {
          const val = Number(e.target.value) || 1.0;
          Store.updateSettings({ speechRate: val });
          Audio.configure({ rate: val });
        });
        const voiceSel = document.getElementById('sel-audio-voice');
        if (voiceSel) voiceSel.addEventListener('change', function (e) {
          const uri = e.target.value;
          Store.updateSettings({ speechVoiceURI: uri });
          Audio.configure({ voiceURI: uri });
        });
        const autoNextChk = document.getElementById('chk-audio-autonext');
        if (autoNextChk) autoNextChk.addEventListener('change', function (e) {
          Store.updateSettings({ autoPlayNext: e.target.checked });
          Audio.configure({ autoNext: e.target.checked });
        });
        const switchModeBtn = document.getElementById('btn-audio-switch-mode');
        if (switchModeBtn) switchModeBtn.addEventListener('click', function () {
          const nextMode = audioSnap.mode === 'mp3' ? 'tts' : 'mp3';
          Audio.switchAudioMode(nextMode);
          renderReaderView();
        });
        syncAudioDomInPlace(audioSnap);
      }
      const easyRetry = document.getElementById('btn-retry-chapter');
      if (easyRetry) easyRetry.addEventListener('click', function () { loadReaderChapter(true); });
      const easyMarkBtn = document.getElementById('btn-mark-chapter-read');
      if (easyMarkBtn) {
        easyMarkBtn.addEventListener('click', function () {
          const nextVal = !isRead;
          if (activeUnit) Store.setChapterDone(activeUnit.id, nextVal);
          else Store.setWholeChapterDone(book.id, ui.readerChapter, nextVal);
          showToast(nextVal ? tr('passageReadDone') : tr('markPassageRead'));
        });
      }
      const easyPrevBtn = document.getElementById('btn-prev-chapter');
      if (easyPrevBtn && prevAction) {
        easyPrevBtn.addEventListener('click', function () {
          if (prevAction.type === 'unit') openReaderUnit(prevAction.unit);
          else if (prevAction.type === 'chapter') openReader(prevAction.target.bookId, prevAction.target.chapter, null, null);
        });
      }
      const easyNextBtn = document.getElementById('btn-next-chapter');
      if (easyNextBtn && nextAction) {
        easyNextBtn.addEventListener('click', function () {
          if (!isRead) {
            if (activeUnit) Store.setChapterDone(activeUnit.id, true);
            else Store.setWholeChapterDone(book.id, ui.readerChapter, true);
          }
          if (nextAction.type === 'unit') openReaderUnit(nextAction.unit);
          else if (nextAction.type === 'nextDay') openDayInReader(nextAction.day.dayNumber);
          else if (nextAction.type === 'chapter') openReader(nextAction.target.bookId, nextAction.target.chapter, null, null);
          else switchView('today');
        });
      }
      return;
    }

    container.innerHTML =
      '<div class="reader-toolbar' + ((audioSnap.panelOpen || ui.readerSettingsOpen) ? ' is-expanded' : '') + '">' +
        '<div class="reader-toolbar-top">' +
          '<button type="button" class="reader-location-btn" id="btn-open-picker">' +
            '<span>' + esc(headingTitle) + '</span>' +
            '<span style="font-size:12px;color:var(--ink-muted)">▾</span>' +
          '</button>' +
          '<div class="reader-controls-group">' +
            '<select class="select-input select-compact" id="sel-translation" aria-label="Language and Bible Version">' + trOptions + '</select>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-open-voice="1" title="' + esc(tr('voiceModalTitle')) + '">' + esc(tr('voiceSpeakBtn')) + '</button>' +
            (audioSnap.supported
              ? '<button type="button" class="btn ' + (audioSnap.playing ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="btn-toggle-audio" title="Listen to Audio Narration">' + esc(audioSnap.playing ? tr('readerPause') : tr('readerListen')) + '</button>'
              : '') +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-aa" title="Language, Text Size &amp; Reading Colors">' + esc(tr('readerTextBtn')) + '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-focus" title="Distraction-Free Focus Mode">' + esc(isFocus ? tr('readerExitFocus') : tr('readerFocus')) + '</button>' +
          '</div>' +
        '</div>' +
        dayTabsHtml +
        renderAudioPlayerBarHtml(audioSnap) +
        settingsPanelHtml +
      '</div>' +

      '<article class="scripture-sheet">' +
        '<header class="scripture-header">' +
          '<div class="scripture-era-tag">' + (book.testament === 'OT' ? 'Hebrew Bible / Old Testament' : 'New Testament') + ' • ' + esc(era.name) + ' (' + esc(book.dateLabel) + ')</div>' +
          '<h1 class="scripture-title">' + esc(headingTitle) + '</h1>' +
          '<div class="scripture-meta-row">' +
            '<span class="meta-chip">' + esc(shownTr.name) + '</span>' +
            (ui.readerFromCache ? '<span class="meta-chip">' + esc(tr('savedOfflineChip')) + '</span>' : '') +
            (!settings.kidsSafeMode ? '<a class="meta-chip" href="' + esc(bgChapUrl) + '" target="_blank" rel="noopener noreferrer">Read in NKJV ↗</a>' : '') +
          '</div>' +
        '</header>' +

        bodyContentHtml +

        '<div class="reader-footer-bar">' +
          (prevAction
            ? '<button type="button" class="btn btn-secondary" id="btn-prev-chapter">' + esc(prevAction.label) + '</button>'
            : '<span></span>') +
          '<button type="button" class="btn ' + (isRead ? 'btn-success' : 'btn-primary') + '" id="btn-mark-chapter-read">' +
            esc(isRead ? tr('passageReadDone') : tr('markPassageRead')) +
          '</button>' +
          (nextAction
            ? '<button type="button" class="btn ' + (nextAction.type === 'finishBible' ? 'btn-success' : 'btn-secondary') + '" id="btn-next-chapter">' + esc(nextAction.label) + '</button>'
            : '<span></span>') +
        '</div>' +
      '</article>';

    document.getElementById('btn-open-picker').addEventListener('click', function () {
      openBookPicker(book.id);
    });

    document.getElementById('sel-translation').addEventListener('change', function (e) {
      if (Audio && Audio.isSupported()) Audio.stop(true);
      Store.updateSettings({ translation: e.target.value });
      loadReaderChapter();
    });

    const audioTopBtn = document.getElementById('btn-toggle-audio');
    if (audioTopBtn && Audio && Audio.isSupported()) {
      audioTopBtn.addEventListener('click', function () {
        const snap = Audio.getSnapshot();
        if (snap.playing) {
          Audio.pause();
        } else if (snap.paused && snap.bookId === book.id && snap.chapter === ui.readerChapter) {
          Audio.resume();
        } else {
          startAudioNarration(null);
        }
      });
    }

    if (audioSnap.panelOpen && Audio && Audio.isSupported()) {
      const playPauseBtn = document.getElementById('btn-audio-playpause');
      if (playPauseBtn) {
        playPauseBtn.addEventListener('click', function () {
          const snap = Audio.getSnapshot();
          if (snap.playing) Audio.pause();
          else if (snap.paused && snap.bookId === book.id && snap.chapter === ui.readerChapter) Audio.resume();
          else startAudioNarration(null);
        });
      }
      const prevVBtn = document.getElementById('btn-audio-prev');
      if (prevVBtn) prevVBtn.addEventListener('click', function () { Audio.stepVerse(-1); });

      const nextVBtn = document.getElementById('btn-audio-next');
      if (nextVBtn) nextVBtn.addEventListener('click', function () { Audio.stepVerse(1); });

      const stopBtn = document.getElementById('btn-audio-stop');
      if (stopBtn) {
        stopBtn.addEventListener('click', function () {
          Audio.stop(true);
          renderReaderView();
        });
      }

      const rateSel = document.getElementById('sel-audio-rate');
      if (rateSel) {
        rateSel.addEventListener('change', function (e) {
          const val = Number(e.target.value) || 1.0;
          Store.updateSettings({ speechRate: val });
          Audio.configure({ rate: val });
        });
      }

      const voiceSel = document.getElementById('sel-audio-voice');
      if (voiceSel) {
        voiceSel.addEventListener('change', function (e) {
          const uri = e.target.value;
          Store.updateSettings({ speechVoiceURI: uri });
          Audio.configure({ voiceURI: uri });
        });
      }

      const autoNextChk = document.getElementById('chk-audio-autonext');
      if (autoNextChk) {
        autoNextChk.addEventListener('change', function (e) {
          Store.updateSettings({ autoPlayNext: e.target.checked });
          Audio.configure({ autoNext: e.target.checked });
        });
      }

      const switchModeBtn = document.getElementById('btn-audio-switch-mode');
      if (switchModeBtn) {
        switchModeBtn.addEventListener('click', function () {
          const nextMode = audioSnap.mode === 'mp3' ? 'tts' : 'mp3';
          Audio.switchAudioMode(nextMode);
          renderReaderView();
        });
      }

      syncAudioDomInPlace(audioSnap);
    }

    document.getElementById('btn-toggle-aa').addEventListener('click', function () {
      ui.readerSettingsOpen = !ui.readerSettingsOpen;
      renderReaderView();
    });

    document.getElementById('btn-toggle-focus').addEventListener('click', function () {
      document.body.classList.toggle('focus-mode');
      renderReaderView();
    });

    const fullToggleBtn = document.getElementById('btn-toggle-full-chapter');
    if (fullToggleBtn) {
      fullToggleBtn.addEventListener('click', function () {
        ui.readerShowFullChapter = !ui.readerShowFullChapter;
        renderReaderView();
      });
    }

    if (ui.readerSettingsOpen) {
      bindLanguagePicker('reader', function (targetTr, opt) {
        if (Audio && Audio.isSupported()) Audio.stop(true);
        Store.updateSettings({ translation: targetTr, uiLang: 'auto', defaultsConfirmed: true });
        showToast(opt.label + ' ✓');
        loadReaderChapter();
      });
      document.getElementById('btn-font-dec').addEventListener('click', function () {
        Store.updateSettings({ fontSize: Math.max(15, settings.fontSize - 1) });
      });
      document.getElementById('btn-font-inc').addEventListener('click', function () {
        Store.updateSettings({ fontSize: Math.min(27, settings.fontSize + 1) });
      });
      const largeUiChk = document.getElementById('chk-large-ui');
      if (largeUiChk) {
        largeUiChk.addEventListener('change', function (e) {
          const on = e.target.checked;
          const curFs = Store.getSettings().fontSize || 19;
          Store.updateSettings({ largeUi: on, fontSize: on && curFs < 22 ? 22 : curFs });
        });
      }
      document.getElementById('chk-verse-nums').addEventListener('change', function (e) {
        Store.updateSettings({ showVerseNumbers: e.target.checked });
      });
      document.getElementById('chk-red-letter').addEventListener('change', function (e) {
        Store.updateSettings({ redLetter: e.target.checked });
      });
      container.querySelectorAll('[data-reader-theme]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Store.updateSettings({ theme: btn.getAttribute('data-reader-theme') });
        });
      });
    }

    container.querySelectorAll('[data-tab-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const u = Plan.unitById[btn.getAttribute('data-tab-unit')];
        if (u) openReaderUnit(u);
      });
    });

    const retryBtn = document.getElementById('btn-retry-chapter');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () { loadReaderChapter(true); });
    }

    function markCurrentDone(val) {
      if (activeUnit) {
        Store.setChapterDone(activeUnit.id, val);
      } else {
        Store.setWholeChapterDone(book.id, ui.readerChapter, val);
      }
    }

    const markBtn = document.getElementById('btn-mark-chapter-read');
    if (markBtn) {
      markBtn.addEventListener('click', function () {
        const nextVal = !isRead;
        markCurrentDone(nextVal);
        if (nextVal && mappedDay && Store.isDayComplete(mappedDay)) {
          showToast('Day ' + mappedDay.dayNumber + ' (' + mappedDay.shortDate + ') complete!');
        } else {
          showToast(nextVal ? (headingTitle + ' marked read') : 'Marked unread');
        }
      });
    }

    const prevChBtn = document.getElementById('btn-prev-chapter');
    if (prevChBtn && prevAction) {
      prevChBtn.addEventListener('click', function () {
        if (prevAction.type === 'unit') {
          openReaderUnit(prevAction.unit);
        } else if (prevAction.type === 'chapter') {
          openReader(prevAction.target.bookId, prevAction.target.chapter, null, null);
        }
      });
    }

    const nextChBtn = document.getElementById('btn-next-chapter');
    if (nextChBtn && nextAction) {
      nextChBtn.addEventListener('click', function () {
        if (!isRead) {
          markCurrentDone(true);
        }
        if (nextAction.type === 'unit') {
          if (mappedDay && Store.isDayComplete(mappedDay)) {
            showToast('Day ' + mappedDay.dayNumber + ' complete!');
          }
          openReaderUnit(nextAction.unit);
        } else if (nextAction.type === 'nextDay') {
          showToast('Day ' + mappedDay.dayNumber + ' (' + mappedDay.shortDate + ') complete! Opening ' + nextAction.day.shortDate + '.');
          openDayInReader(nextAction.day.dayNumber);
        } else if (nextAction.type === 'finishBible') {
          showToast('Congratulations! You completed the full reading plan!');
          switchView('today');
        } else if (nextAction.type === 'chapter') {
          openReader(nextAction.target.bookId, nextAction.target.chapter, null, null);
        }
      });
    }

    const reflectNoteBtn = document.getElementById('btn-reflect-note');
    if (reflectNoteBtn && ui.readerChapterData) {
      reflectNoteBtn.addEventListener('click', function () {
        const startV = (activeUnit && !activeUnit.isWholeChapter && !ui.readerShowFullChapter) ? activeUnit.startVerse : 1;
        const vText = (ui.readerChapterData.versesPlain && ui.readerChapterData.versesPlain[startV]) || '';
        openVerseDrawer({
          bookId: book.id,
          bookName: book.name,
          chapter: ui.readerChapter,
          verse: startV,
          key: book.id + ':' + ui.readerChapter + ':' + startV,
          text: vText
        });
        setTimeout(function () {
          const inp = document.getElementById('verse-note-input');
          if (inp) inp.focus();
        }, 60);
      });
    }

    const bodyEl = document.getElementById('scripture-body');
    if (bodyEl && ui.readerChapterData) {
      bodyEl.addEventListener('click', function (e) {
        const span = e.target.closest('.verse-span');
        if (!span) return;
        const vNum = Number(span.getAttribute('data-verse-num'));
        const vKey = span.getAttribute('data-verse-key');
        const vText = (ui.readerChapterData.versesPlain && ui.readerChapterData.versesPlain[vNum]) || '';
        openVerseDrawer({
          bookId: book.id,
          bookName: book.name,
          chapter: ui.readerChapter,
          verse: vNum,
          key: vKey,
          text: vText
        });
      });
    }
  }

  // ==========================================================================
  // VIEW 3: 365-DAY READING PLAN (Adapts across all 5 plans!)
  // ==========================================================================
  function renderPlanView() {
    const container = document.getElementById('view-plan');
    if (!container) return;

    const todayNum = Plan.getTodayDayNumber(new Date());
    const planMeta = Plan.activePlanMeta;

    const monthPills = [];
    for (let m = 1; m <= 12; m++) {
      const mDays = Plan.getDaysInMonth(m);
      let mDone = 0;
      for (let i = 0; i < mDays.length; i++) {
        if (Store.isDayComplete(mDays[i])) mDone++;
      }
      const pct = Math.round((mDone / mDays.length) * 100);
      monthPills.push(
        '<button type="button" class="month-pill' + (ui.planMonth === m ? ' active' : '') + '" data-month="' + m + '">' +
          '<span>' + esc(I18n && I18n.getMonthShort ? I18n.getMonthShort(m, getUiLang()) : Plan.MONTH_SHORT[m - 1]) + '</span>' +
          '<span class="month-pill-pct">' + pct + '%</span>' +
        '</button>'
      );
    }

    const q = ui.planQuery.trim().toLowerCase();
    const filtered = Plan.days.filter(function (d) {
      if (ui.planMonth > 0 && !q && d.month !== ui.planMonth) return false;
      const done = Store.isDayComplete(d);
      if (ui.planFilter === 'unread' && done) return false;
      if (ui.planFilter === 'done' && !done) return false;
      if (q) {
        const otEra = d.otEraId ? Data.ERA_MAP[d.otEraId].name : '';
        const ntEra = d.ntEraId ? Data.ERA_MAP[d.ntEraId].name : '';
        const hay = (d.longDate + ' ' + d.shortDate + ' ' + d.otReference + ' ' + d.ntReference + ' day ' + d.dayNumber + ' ' + otEra + ' ' + ntEra).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    const rowsHtml = filtered.length === 0
      ? '<div class="empty-state">No reading days match your current filter.</div>'
      : filtered.map(function (d) {
          const done = Store.isDayComplete(d);
          const counts = Store.getDayCompletionCount(d);
          const era = Data.ERA_MAP[d.eraId];
          const isToday = d.dayNumber === todayNum;
          return (
            '<div class="plan-day-row' + (done ? ' is-done' : '') + (isToday ? ' is-today' : '') + '">' +
              '<button type="button" class="plan-check-btn" data-plan-toggle="' + d.dayNumber + '" aria-label="Toggle Day ' + d.dayNumber + ' complete">' + (done ? '✓' : '') + '</button>' +
              '<div class="plan-date-col">' +
                '<div class="plan-date-main">' + esc(d.shortDate) + (isToday ? ' ★' : '') + '</div>' +
                '<div class="plan-day-num">Day ' + d.dayNumber + '</div>' +
              '</div>' +
              '<div class="plan-dual-passages">' +
                (d.hasOt
                  ? '<div class="plan-stream-line">' +
                      '<span class="stream-tag stream-tag-ot">' + esc(tr('otShort')) + '</span>' +
                      '<span class="plan-passage-main">' + esc(formatUnitsSummary(d.otChapters) || d.otReference) + '</span>' +
                    '</div>'
                  : '') +
                (d.hasNt
                  ? '<div class="plan-stream-line">' +
                      '<span class="stream-tag stream-tag-nt">' + esc(tr('ntShort')) + '</span>' +
                      '<span class="plan-passage-main" style="' + (d.hasOt ? 'font-size:15px;' : '') + '">' + esc(formatUnitsSummary(d.ntChapters) || d.ntReference) + '</span>' +
                    '</div>'
                  : '') +
                '<div class="plan-passage-meta">' +
                  '<span class="era-dot" style="background:' + esc(era.color) + '"></span>' +
                  '<span>' + esc(era.name) + '</span>' +
                  '<span>•</span>' +
                  '<span>~' + d.estimatedMinutes + ' min</span>' +
                  (counts.done > 0 && !done ? '<span>• ' + counts.done + '/' + counts.total + ' read</span>' : '') +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-secondary btn-sm plan-read-btn" data-plan-read="' + d.dayNumber + '">' + esc(tr('readBtn')) + '</button>' +
            '</div>'
          );
        }).join('');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(tr('planTitle')) + '</h1>' +
          '<p class="page-subtitle">' + esc(planMeta.name) + ' • ' + esc(tr('planSub')) + '</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-plan-jump-today">' + esc(tr('jumpToToday')) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-plan-print">' + esc(tr('printPlan')) + '</button>' +
        '</div>' +
      '</div>' +

      buildPlanAndTranslationBarHtml('plan', true) +

      '<div class="month-pills">' + monthPills.join('') + '</div>' +

      '<div class="plan-filters-bar">' +
        '<input type="search" id="plan-search-input" class="text-input" value="' + esc(ui.planQuery) + '" placeholder="' + esc(tr('quickFindPlaceholder')) + '">' +
        '<button type="button" class="btn ' + (ui.planMonth === 0 ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-month="0">' + esc(tr('all365Days')) + '</button>' +
        '<select id="plan-filter-select" class="select-input select-compact" aria-label="Filter Plan Days">' +
          '<option value="all"' + (ui.planFilter === 'all' ? ' selected' : '') + '>' + esc(tr('allDaysOpt')) + '</option>' +
          '<option value="unread"' + (ui.planFilter === 'unread' ? ' selected' : '') + '>' + esc(tr('unreadOnlyOpt')) + '</option>' +
          '<option value="done"' + (ui.planFilter === 'done' ? ' selected' : '') + '>' + esc(tr('completedOnlyOpt')) + '</option>' +
        '</select>' +
      '</div>' +

      '<div class="plan-day-list">' + rowsHtml + '</div>';

    bindPlanAndTranslationBar('plan');

    container.querySelectorAll('[data-month]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.planMonth = Number(btn.getAttribute('data-month'));
        renderPlanView();
      });
    });

    const searchInput = document.getElementById('plan-search-input');
    searchInput.addEventListener('input', function (e) {
      ui.planQuery = e.target.value;
      renderPlanView();
      const nextEl = document.getElementById('plan-search-input');
      if (nextEl) {
        nextEl.focus();
        nextEl.setSelectionRange(ui.planQuery.length, ui.planQuery.length);
      }
    });

    document.getElementById('plan-filter-select').addEventListener('change', function (e) {
      ui.planFilter = e.target.value;
      renderPlanView();
    });

    document.getElementById('btn-plan-jump-today').addEventListener('click', function () {
      ui.planMonth = Plan.getDayByNumber(todayNum).month;
      ui.planFilter = 'all';
      ui.planQuery = '';
      renderPlanView();
      const todayEl = container.querySelector('.plan-day-row.is-today');
      if (todayEl) todayEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    document.getElementById('btn-plan-print').addEventListener('click', function () {
      window.print();
    });

    container.querySelectorAll('[data-plan-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const dNum = Number(btn.getAttribute('data-plan-toggle'));
        const day = Plan.getDayByNumber(dNum);
        const nextVal = !Store.isDayComplete(day);
        Store.setChaptersDone(day.chapters.map(function (c) { return c.id; }), nextVal);
      });
    });

    container.querySelectorAll('[data-plan-read]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDayInReader(Number(btn.getAttribute('data-plan-read')));
      });
    });
  }

  // ==========================================================================
  // VIEW 4: BOOKS & TIMELINE (Adapts to Chronological, Standard, or Tanakh!)
  // ==========================================================================
  function renderTimelineView() {
    const container = document.getElementById('view-timeline');
    if (!container) return;

    const meta = Plan.activePlanMeta;
    let sections = Data.ERAS;
    let getBooksForSection = function (sec) {
      return Data.BOOKS.filter(function (b) { return b.era === sec.id; });
    };
    let pageTitle = 'Chronological Bible Timeline';
    let pageSub = meta.description;

    if (meta.mode === 'curated') {
      sections = Data.CANONICAL_SECTIONS;
      getBooksForSection = function (sec) {
        return Data.getBooksCanonical().filter(function (b) {
          return b.canonSection === sec.id && Boolean(Plan.bookSchedule[b.id]);
        });
      };
      pageTitle = 'New Believer Starter Books (365 Chapters)';
    } else if (meta.timelineKind === 'tanakh') {
      sections = Data.TANAKH_SECTIONS;
      getBooksForSection = function (sec) {
        return Data.getBooksTanakh().filter(function (b) { return b.tanakhSection === sec.id; });
      };
      pageTitle = 'Hebrew Bible (Tanakh) Book Order';
    } else if (meta.timelineKind === 'canonical') {
      sections = Data.CANONICAL_SECTIONS;
      getBooksForSection = function (sec) {
        return Data.getBooksCanonical().filter(function (b) { return b.canonSection === sec.id; });
      };
      pageTitle = 'Bible Books (Standard Order)';
    }

    let orderCounter = 0;
    const sectionsHtml = sections.map(function (sec) {
      const books = getBooksForSection(sec);
      if (books.length === 0) return '';
      const cardsHtml = books.map(function (b) {
        orderCounter++;
        const sched = Plan.bookSchedule[b.id];
        const scheduledChs = (meta.mode === 'curated' && sched && Array.isArray(sched.chapters))
          ? sched.chapters
          : null;
        let doneCount = 0;
        const totalForCard = scheduledChs ? scheduledChs.length : b.chapters;
        if (scheduledChs) {
          for (let i = 0; i < scheduledChs.length; i++) {
            if (Store.isWholeChapterDone(b.id, scheduledChs[i])) doneCount++;
          }
        } else {
          for (let c = 1; c <= b.chapters; c++) {
            if (Store.isWholeChapterDone(b.id, c)) doneCount++;
          }
        }
        const pct = totalForCard > 0 ? Math.round((doneCount / totalForCard) * 100) : 0;
        const dateSpan = sched
          ? (sched.startDate === sched.endDate ? sched.startDate : (sched.startDate + ' – ' + sched.endDate))
          : '';
        const chWord = totalForCard === 1 ? ' chapter' : ' chapters';
        const chCountLabel = (scheduledChs && scheduledChs.length < b.chapters)
          ? (doneCount + ' / ' + totalForCard + ' selected' + chWord)
          : (doneCount + ' / ' + totalForCard + chWord);

        return (
          '<div class="book-timeline-card" data-tl-book="' + esc(b.id) + '">' +
            '<div class="book-tl-top">' +
              '<div class="book-tl-name">' + esc(bookLabel(b.id)) + '</div>' +
              '<span class="book-tl-order">#' + orderCounter + '</span>' +
            '</div>' +
            '<div class="book-tl-dates">' + esc(dateSpan) + ' • ' + esc(b.dateLabel) + '</div>' +
            (getUiLang() === 'en' ? '<div class="book-tl-note">' + esc(b.note) + '</div>' : '') +
            '<div class="mini-progress-track"><div class="mini-progress-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="book-tl-footer">' +
              '<span>' + esc(chCountLabel) + '</span>' +
              '<span>' + esc(pct === 100 ? tr('timelineComplete') : tr('readArrow')) + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<section class="era-section">' +
          '<div class="era-node" style="background:' + safeHex(sec.color) + '"></div>' +
          '<div class="era-header">' +
            '<div class="era-title-row">' +
              '<h2 class="era-name">' + (meta.timelineKind === 'chronological' ? ('Era ' + sec.number + ': ') : '') + esc(sec.name) + '</h2>' +
              '<span class="era-dates">' + esc(sec.dates) + '</span>' +
              '<span class="pill pill-soft">' + esc(sec.testament === 'OT' ? tr('oldTestament') : tr('newTestament')) + '</span>' +
            '</div>' +
            (getUiLang() === 'en' ? '<p class="era-summary">' + esc(sec.summary) + '</p>' : '') +
          '</div>' +
          '<div class="timeline-books-grid">' + cardsHtml + '</div>' +
        '</section>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(pageTitle) + '</h1>' +
          '<p class="page-subtitle">' + esc(pageSub) + '</p>' +
        '</div>' +
      '</div>' +
      buildQuickJumpBarHtml('timeline') +
      buildPlanAndTranslationBarHtml('timeline', true) +
      sectionsHtml;

    bindQuickJumpBar('timeline');
    bindPlanAndTranslationBar('timeline');

    container.querySelectorAll('[data-tl-book]').forEach(function (card) {
      card.addEventListener('click', function () {
        const bookId = card.getAttribute('data-tl-book');
        const book = Data.BOOK_MAP[bookId];
        const sched = Plan.bookSchedule[bookId];
        const chList = (Plan.mode === 'curated' && sched && Array.isArray(sched.chapters) && sched.chapters.length > 0)
          ? sched.chapters
          : null;
        const count = chList ? chList.length : book.chapters;
        for (let idx = 0; idx < count; idx++) {
          const c = chList ? chList[idx] : (idx + 1);
          const units = Plan.getUnitsForChapter(bookId, c);
          for (let uIdx = 0; uIdx < units.length; uIdx++) {
            if (!Store.isChapterDone(units[uIdx])) {
              if (Plan.unitById[units[uIdx]]) openReaderUnit(Plan.unitById[units[uIdx]]);
              else openReader(bookId, c);
              return;
            }
          }
        }
        const firstCh = chList ? chList[0] : 1;
        const firstUnitId = Plan.getUnitsForChapter(bookId, firstCh)[0];
        if (Plan.unitById[firstUnitId]) openReaderUnit(Plan.unitById[firstUnitId]);
        else openReader(bookId, firstCh);
      });
    });
  }

  // ==========================================================================
  // VIEW 4B: BIBLE CONCORDANCE (Whole-Bible Word, Phrase & Topic Search)
  // ==========================================================================
  const CONCORDANCE_TOPICS_BY_LANG = {
    en: [
      'Grace', 'Faith', 'Peace', 'Shepherd', 'Covenant', 'Forgiveness',
      'Wisdom', 'Prayer', 'Hope', 'Strength', 'Love', 'Salvation',
      'Joy', 'Comfort', 'Holy Spirit', 'Messiah', 'Righteousness', 'Mercy'
    ],
    fr: [
      'Grâce', 'Foi', 'Paix', 'Berger', 'Alliance', 'Pardon',
      'Sagesse', 'Prière', 'Espérance', 'Force', 'Amour', 'Salut',
      'Joie', 'Consolation', 'Saint-Esprit', 'Messie', 'Justice', 'Miséricorde'
    ],
    ro: [
      'Har', 'Credință', 'Pace', 'Păstor', 'Legământ', 'Iertare',
      'Înțelepciune', 'Rugăciune', 'Nădejde', 'Putere', 'Dragoste', 'Mântuire',
      'Bucurie', 'Mângâiere', 'Duhul Sfânt', 'Mesia', 'Neprihănire', 'Milă'
    ],
    zh_hk: [
      '耶和華', '主耶穌', '好牧人', '十字架', '不要怕', '神的國',
      '基督耶穌', '永生神', '耶路撒冷', '以色列', '彌賽亞', '萬軍之'
    ],
    zh_cn: [
      '耶和华', '主耶稣', '好牧人', '十字架', '不要怕', '神的国',
      '基督耶稣', '永生神', '耶路撒冷', '以色列', '弥赛亚', '万军之'
    ]
  };

  function getConcordanceLang(translationId) {
    const tr = API.TRANSLATION_MAP[translationId];
    const lang = tr && tr.lang ? tr.lang : 'en';
    return (lang === 'fr' || lang === 'ro' || lang === 'zh_hk' || lang === 'zh_cn') ? lang : 'en';
  }

  function saveRecentSearch(q) {
    const clean = String(q || '').trim();
    const hasCjk = /[\u4E00-\u9FFF]/.test(clean);
    if ((!hasCjk && clean.length < 2) || clean.length < 1) return;
    ui.concRecent = [clean].concat(ui.concRecent.filter(function (x) {
      return x.toLowerCase() !== clean.toLowerCase();
    })).slice(0, 8);
    try { localStorage.setItem('chrono_bible_conc_recent', JSON.stringify(ui.concRecent)); } catch (_e) {}
  }

  // Match on raw plain text BEFORE escaping HTML so entities like &amp; or &#39; are never corrupted
  function highlightMatchHtml(plainText, query, matchWhole) {
    const raw = String(plainText == null ? '' : plainText);
    const q = String(query || '').trim();
    const hasCjk = /[\u4E00-\u9FFF]/.test(q);
    if ((!hasCjk && q.length < 2) || q.length < 1) return esc(raw);
    const escapedRx = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      let rx;
      if (matchWhole && !hasCjk) {
        try {
          rx = new RegExp('(^|[^\\p{L}\\p{N}])(' + escapedRx + ')(?=$|[^\\p{L}\\p{N}])', 'giu');
        } catch (_uErr) {
          rx = new RegExp('(^|[^A-Za-z0-9\\u00C0-\\u024F])(' + escapedRx + ')(?=$|[^A-Za-z0-9\\u00C0-\\u024F])', 'gi');
        }
        let out = '';
        let lastIdx = 0;
        let match;
        while ((match = rx.exec(raw)) !== null) {
          if (match[0].length === 0) break;
          const prefix = match[1] || '';
          const hit = match[2] || '';
          out += esc(raw.slice(lastIdx, match.index)) + esc(prefix);
          out += '<mark class="conc-hit">' + esc(hit) + '</mark>';
          lastIdx = match.index + prefix.length + hit.length;
        }
        out += esc(raw.slice(lastIdx));
        return out;
      }
      rx = new RegExp(escapedRx, 'gi');
      let out = '';
      let lastIdx = 0;
      let match;
      while ((match = rx.exec(raw)) !== null) {
        if (match[0].length === 0) break;
        out += esc(raw.slice(lastIdx, match.index));
        out += '<mark class="conc-hit">' + esc(match[0]) + '</mark>';
        lastIdx = match.index + match[0].length;
      }
      out += esc(raw.slice(lastIdx));
      return out;
    } catch (_e) {
      return esc(raw);
    }
  }

  async function runConcordanceSearch(queryStr, loadNextPage) {
    const q = String(queryStr != null ? queryStr : ui.concQuery).trim();
    const hasCjk = /[\u4E00-\u9FFF]/.test(q);
    ui.concQuery = q;
    if ((!hasCjk && q.length < 2) || q.length < 1) {
      ui.concSubmittedQuery = '';
      ui.concResults = [];
      ui.concMeta = null;
      ui.concError = null;
      renderConcordanceView();
      return;
    }

    if (ui.concAbort) ui.concAbort.abort();
    const abort = new AbortController();
    ui.concAbort = abort;

    const nextPage = loadNextPage ? (ui.concPage + 1) : 1;
    ui.concSubmittedQuery = q;
    ui.concError = null;
    if (loadNextPage) {
      ui.concLoadingMore = true;
    } else {
      ui.concPage = 1;
      ui.concResults = [];
      ui.concMeta = null;
      ui.concLoading = true;
      saveRecentSearch(q);
    }
    renderConcordanceView();

    try {
      const res = await API.searchConcordance(q, {
        translation: Store.getSettings().translation,
        scope: ui.concScope,
        matchWhole: ui.concMatchWhole,
        page: nextPage,
        limit: 50,
        signal: abort.signal
      });
      if (abort.signal.aborted) return;

      ui.concPage = nextPage;
      ui.concMeta = res;
      ui.concResults = loadNextPage ? ui.concResults.concat(res.results) : res.results;
      ui.concLoading = false;
      ui.concLoadingMore = false;
      renderConcordanceView();
    } catch (err) {
      if (abort.signal.aborted) return;
      ui.concLoading = false;
      ui.concLoadingMore = false;
      ui.concError = err && err.message ? err.message : 'Unable to search right now.';
      renderConcordanceView();
    }
  }

  function renderConcordanceView() {
    const container = document.getElementById('view-concordance');
    if (!container) return;

    const settings = Store.getSettings();
    const allCanon = Data.getBooksCanonical();
    const otOpts = allCanon.filter(function (b) { return b.testament === 'OT'; }).map(function (b) {
      return '<option value="' + esc(b.id) + '"' + (ui.concScope === b.id ? ' selected' : '') + '>' + esc(bookLabel(b.id)) + '</option>';
    }).join('');
    const ntOpts = allCanon.filter(function (b) { return b.testament === 'NT'; }).map(function (b) {
      return '<option value="' + esc(b.id) + '"' + (ui.concScope === b.id ? ' selected' : '') + '>' + esc(bookLabel(b.id)) + '</option>';
    }).join('');

    const trOpts = buildTranslationOptionsHtml(settings.translation);

    // Check if user entered a direct verse reference (e.g., "John 3:16") OR a genuine Bible book name
    const rawConcQ = ui.concQuery || ui.concSubmittedQuery;
    const parsedRef = API.parseScriptureReference(rawConcQ);
    const exactBookMatch = !parsedRef && rawConcQ && API.findExactOrStrongBookMatch
      ? API.findExactOrStrongBookMatch(rawConcQ)
      : null;
    const parsedRefLabel = parsedRef ? (bookLabel(parsedRef.bookId) + ' ' + parsedRef.chapter + (parsedRef.verse ? ':' + parsedRef.verse : '')) : '';
    const refBannerHtml = parsedRef
      ? '<div class="conc-ref-jump-banner">' +
          '<div><strong>' + esc(tr('concDirectMatch')) + '</strong> ' + esc(parsedRefLabel) + '</div>' +
          '<button type="button" class="btn btn-success btn-sm" id="btn-conc-jump-ref">' + esc(tr('readBtn')) + ' ' + esc(parsedRefLabel) + ' →</button>' +
        '</div>'
      : (exactBookMatch
          ? '<div class="conc-ref-jump-banner">' +
              '<div><strong>' + esc(tr('concBookMatch')) + '</strong> ' + esc(bookLabel(exactBookMatch.id)) + ' (' + exactBookMatch.chapters + ')</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                (exactBookMatch.chapters > 1 ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-conc-pick-book">' + esc(tr('pickChapter')) + '</button>' : '') +
                '<button type="button" class="btn btn-success btn-sm" id="btn-conc-open-book1">' + esc(tr('readBtn')) + ' ' + esc(bookLabel(exactBookMatch.id)) + (exactBookMatch.chapters > 1 ? ' 1' : '') + ' →</button>' +
              '</div>' +
            '</div>'
          : '');

    let bodyHtml = '';
    if (ui.concLoading) {
      bodyHtml =
        '<div class="card reader-loading">' +
          '<div class="spinner"></div>' +
          '<div>Searching all 66 books for “' + esc(ui.concSubmittedQuery) + '”...</div>' +
        '</div>';
    } else if (ui.concError) {
      bodyHtml =
        '<div class="card reader-error">' +
          '<p style="font-weight:650;color:var(--ink);">Concordance search unavailable</p>' +
          '<p>' + esc(ui.concError) + '</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-conc-retry">Try Again</button>' +
        '</div>';
    } else if (ui.concSubmittedQuery && ui.concMeta) {
      const total = ui.concMeta.total || ui.concResults.length;
      const blbUrl = API.getBlueLetterBibleSearchUrl(ui.concSubmittedQuery, settings.translation);

      // Compute book-by-book breakdown chips from loaded results
      const bookCounts = Object.create(null);
      const bookOrder = [];
      for (let i = 0; i < ui.concResults.length; i++) {
        const r = ui.concResults[i];
        if (!bookCounts[r.bookId]) {
          bookCounts[r.bookId] = { bookId: r.bookId, name: r.bookName, count: 0 };
          bookOrder.push(r.bookId);
        }
        bookCounts[r.bookId].count++;
      }
      const topBooks = bookOrder
        .map(function (id) { return bookCounts[id]; })
        .sort(function (a, b) { return b.count - a.count; })
        .slice(0, 10);

      let bookChipsHtml = '';
      if (topBooks.length > 1 || (ui.concScope !== 'all' && ui.concScope !== 'ot' && ui.concScope !== 'nt')) {
        bookChipsHtml =
          '<div class="conc-book-chips">' +
            '<button type="button" class="conc-book-chip' + (ui.concScope === 'all' ? ' active' : '') + '" data-conc-book="all">' + esc(tr('concAllBooks')) + '</button>' +
            topBooks.map(function (bk) {
              return '<button type="button" class="conc-book-chip' + (ui.concScope === bk.bookId ? ' active' : '') + '" data-conc-book="' + esc(bk.bookId) + '">' + esc(bookLabel(bk.bookId)) + ' (' + bk.count + ')</button>';
            }).join('') +
          '</div>';
      }

      const noteBanner = ui.concMeta.note
        ? '<div class="fallback-notice-banner">' + esc(ui.concMeta.note) + '</div>'
        : '';

      const resultsHtml = ui.concResults.length === 0
        ? '<div class="empty-state">' +
            '<p style="margin:0 0 8px;font-weight:650;">' + esc(tr('concNoExact', { q: ui.concSubmittedQuery })) + '</p>' +
            '<p style="margin:0 0 14px;font-size:13.5px;">' + esc(tr('concNoExactHint')) + '</p>' +
            (ui.concMatchWhole ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-conc-try-topic">' + esc(tr('concTryTopicBtn')) + '</button>' : '') +
          '</div>'
        : ui.concResults.map(function (item) {
            const ref = bookLabel(item.bookId) + ' ' + item.chapter + ':' + item.verse;
            const hlText = highlightMatchHtml(item.text, ui.concSubmittedQuery, ui.concMatchWhole);
            return (
              '<div class="conc-result-card">' +
                '<div class="conc-result-head">' +
                  '<span class="conc-result-ref" data-conc-open="' + esc(item.bookId) + ':' + item.chapter + ':' + item.verse + '">' +
                    '<span>' + esc(ref) + '</span>' +
                    '<span class="stream-tag ' + (item.testament === 'OT' ? 'stream-tag-ot' : 'stream-tag-nt') + '">' + esc(item.testament === 'OT' ? tr('otShort') : tr('ntShort')) + '</span>' +
                  '</span>' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-conc-open="' + esc(item.bookId) + ':' + item.chapter + ':' + item.verse + '">' + esc(tr('readInContext')) + '</button>' +
                '</div>' +
                '<p class="conc-result-text">' + hlText + '</p>' +
              '</div>'
            );
          }).join('');

      const loadMoreHtml = ui.concMeta.hasMore
        ? '<div style="text-align:center;margin-top:16px;">' +
            '<button type="button" class="btn btn-secondary" id="btn-conc-load-more"' + (ui.concLoadingMore ? ' disabled' : '') + '>' +
              (ui.concLoadingMore ? '...' : ('+ (' + ui.concResults.length + ' / ' + total.toLocaleString() + ')')) +
            '</button>' +
          '</div>'
        : '';

      bodyHtml =
        noteBanner +
        '<div class="conc-summary-bar">' +
          '<div><strong>' + esc(tr('concVersesFound', { n: total.toLocaleString(), q: ui.concSubmittedQuery })) + '</strong> (' + esc(ui.concMeta.translation) + ')</div>' +
          (!settings.kidsSafeMode ? '<a class="ext-link-pill ext-link-pill-featured" href="' + esc(blbUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('wordStudyBtn')) + '</a>' : '') +
        '</div>' +
        bookChipsHtml +
        resultsHtml +
        loadMoreHtml;
    } else {
      // Initial welcoming Concordance view: Recent Searches + Popular Bible Topics
      const recentHtml = ui.concRecent.length > 0
        ? '<div class="card">' +
            '<h2 class="card-title">' + esc(tr('recentSearches')) + '</h2>' +
            '<div class="conc-topic-grid">' +
              ui.concRecent.map(function (r) {
                return '<button type="button" class="conc-topic-chip" data-conc-topic="' + esc(r) + '">' + esc(r) + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        : '';

      const concLang = getConcordanceLang(settings.translation);
      const topics = CONCORDANCE_TOPICS_BY_LANG[concLang] || CONCORDANCE_TOPICS_BY_LANG.en;
      const sampleHint = concLang === 'fr'
        ? '<em>berger</em>, <em>grâce</em>, ou <em>Jean 3:16</em>'
        : (concLang === 'ro'
            ? '<em>păstor</em>, <em>har</em>, sau <em>Ioan 3:16</em>'
            : (concLang === 'zh_hk'
                ? '<em>主耶穌</em>、<em>好牧人</em> 或 <em>約翰福音 3:16</em>'
                : (concLang === 'zh_cn'
                    ? '<em>主耶稣</em>、<em>好牧人</em> 或 <em>约翰福音 3:16</em>'
                    : '<em>shepherd</em>, <em>fear not</em>, or <em>John 3:16</em>')));

      bodyHtml =
        recentHtml +
        '<div class="card">' +
          '<h2 class="card-title">' + esc(tr('popularTopicsTitle')) + '</h2>' +
          '<p style="margin:0 0 8px;font-size:13.5px;color:var(--ink-secondary);">Tap any word below—or type any word, phrase, or verse reference above (like ' + sampleHint + ') to search all 66 books.</p>' +
          '<div class="conc-topic-grid">' +
            topics.map(function (t) {
              return '<button type="button" class="conc-topic-chip" data-conc-topic="' + esc(t) + '">' + esc(t) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    const searchPlaceholder = tr('concSearchPh');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(tr('concordanceTitle')) + '</h1>' +
          '<p class="page-subtitle">' + esc(tr('concordanceSub')) + '</p>' +
        '</div>' +
      '</div>' +

      '<form class="conc-search-card" id="conc-search-form">' +
        '<div class="conc-search-row">' +
          '<input type="search" id="conc-search-input" class="text-input" value="' + esc(ui.concQuery) + '" placeholder="' + esc(searchPlaceholder) + '">' +
          '<button type="submit" class="btn btn-primary" id="btn-conc-submit">' + esc(tr('searchBibleBtn')) + '</button>' +
        '</div>' +
        '<div class="conc-filters-row">' +
          '<select id="conc-scope-select" class="select-input select-compact" aria-label="Search Scope">' +
            '<option value="all"' + (ui.concScope === 'all' ? ' selected' : '') + '>' + esc(tr('all66Books')) + '</option>' +
            '<option value="ot"' + (ui.concScope === 'ot' ? ' selected' : '') + '>' + esc(tr('otOnlyOpt')) + '</option>' +
            '<option value="nt"' + (ui.concScope === 'nt' ? ' selected' : '') + '>' + esc(tr('ntOnlyOpt')) + '</option>' +
            '<optgroup label="' + esc(tr('oldTestament')) + '">' + otOpts + '</optgroup>' +
            '<optgroup label="' + esc(tr('newTestament')) + '">' + ntOpts + '</optgroup>' +
          '</select>' +
          '<div class="segmented" style="grid-template-columns:repeat(2,1fr);">' +
            '<button type="button" class="seg-btn' + (ui.concMatchWhole ? ' active' : '') + '" data-conc-mode="exact">' + esc(tr('exactWordBtn')) + '</button>' +
            '<button type="button" class="seg-btn' + (!ui.concMatchWhole ? ' active' : '') + '" data-conc-mode="topic">' + esc(tr('relatedTopicBtn')) + '</button>' +
          '</div>' +
          '<select id="conc-tr-select" class="select-input select-compact" aria-label="Translation">' + trOpts + '</select>' +
        '</div>' +
      '</form>' +

      refBannerHtml +
      bodyHtml;

    // Bind Concordance Events
    const form = document.getElementById('conc-search-form');
    const input = document.getElementById('conc-search-input');
    input.addEventListener('input', function (e) {
      ui.concQuery = e.target.value;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runConcordanceSearch(input.value, false);
    });

    document.getElementById('conc-scope-select').addEventListener('change', function (e) {
      ui.concScope = e.target.value;
      if (ui.concSubmittedQuery) runConcordanceSearch(ui.concSubmittedQuery, false);
      else renderConcordanceView();
    });

    document.getElementById('conc-tr-select').addEventListener('change', function (e) {
      const prevLang = getConcordanceLang(Store.getSettings().translation);
      const nextTr = e.target.value;
      const nextLang = getConcordanceLang(nextTr);
      Store.updateSettings({ translation: nextTr });
      if (ui.concSubmittedQuery) {
        if (prevLang !== nextLang) {
          ui.concSubmittedQuery = '';
          ui.concQuery = '';
          ui.concResults = [];
          ui.concMeta = null;
          renderConcordanceView();
        } else {
          runConcordanceSearch(ui.concSubmittedQuery, false);
        }
      }
    });

    container.querySelectorAll('[data-conc-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.concMatchWhole = btn.getAttribute('data-conc-mode') === 'exact';
        if (ui.concSubmittedQuery) runConcordanceSearch(ui.concSubmittedQuery, false);
        else renderConcordanceView();
      });
    });

    const jumpRefBtn = document.getElementById('btn-conc-jump-ref');
    if (jumpRefBtn && parsedRef) {
      jumpRefBtn.addEventListener('click', function () {
        openReader(parsedRef.bookId, parsedRef.chapter, parsedRef.verse, null);
      });
    }
    const pickBookBtn = document.getElementById('btn-conc-pick-book');
    if (pickBookBtn && exactBookMatch) {
      pickBookBtn.addEventListener('click', function () {
        openBookPicker(exactBookMatch.id);
      });
    }
    const openBook1Btn = document.getElementById('btn-conc-open-book1');
    if (openBook1Btn && exactBookMatch) {
      openBook1Btn.addEventListener('click', function () {
        openReader(exactBookMatch.id, 1, null, null);
      });
    }

    const retryBtn = document.getElementById('btn-conc-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () { runConcordanceSearch(ui.concSubmittedQuery, false); });
    }

    const tryTopicBtn = document.getElementById('btn-conc-try-topic');
    if (tryTopicBtn) {
      tryTopicBtn.addEventListener('click', function () {
        ui.concMatchWhole = false;
        runConcordanceSearch(ui.concSubmittedQuery, false);
      });
    }

    const loadMoreBtn = document.getElementById('btn-conc-load-more');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () { runConcordanceSearch(ui.concSubmittedQuery, true); });
    }

    container.querySelectorAll('[data-conc-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const term = btn.getAttribute('data-conc-topic');
        ui.concScope = 'all';
        runConcordanceSearch(term, false);
      });
    });

    container.querySelectorAll('[data-conc-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.concScope = btn.getAttribute('data-conc-book');
        runConcordanceSearch(ui.concSubmittedQuery, false);
      });
    });

    container.querySelectorAll('[data-conc-open]').forEach(function (el) {
      el.addEventListener('click', function () {
        const parts = el.getAttribute('data-conc-open').split(':');
        openReader(parts[0], Number(parts[1]), Number(parts[2]), null);
      });
    });
  }

  // ==========================================================================
  // VIEW 4C: KIDS BIBLE STORIES (AGES 1–10 FOR PARENTS & CHILDREN)
  // ==========================================================================
  function syncKidsAudioDomInPlace(snap) {
    document.querySelectorAll('.kids-story-para.is-speaking').forEach(function (el) {
      el.classList.remove('is-speaking');
    });
    const isThisStory = Boolean(snap && snap.isStory && snap.storyId === ui.kidsSelectedId);
    if (isThisStory && (snap.playing || snap.paused) && snap.storyParaIdx >= 0) {
      const pEl = document.querySelector('.kids-story-para[data-para-idx="' + snap.storyParaIdx + '"]');
      if (pEl) {
        pEl.classList.add('is-speaking');
        if (snap.playing) pEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    const listenBtn = document.getElementById('btn-kids-listen');
    if (listenBtn) {
      if (isThisStory && snap.playing) {
        listenBtn.textContent = tr('kidsPauseStory');
        listenBtn.classList.remove('btn-secondary');
        listenBtn.classList.add('btn-primary');
      } else if (isThisStory && snap.paused) {
        listenBtn.textContent = tr('kidsResumeStory');
        listenBtn.classList.remove('btn-secondary');
        listenBtn.classList.add('btn-primary');
      } else {
        listenBtn.textContent = tr('kidsReadAloud');
        listenBtn.classList.remove('btn-primary');
        listenBtn.classList.add('btn-secondary');
      }
    }
    const stopBtn = document.getElementById('btn-kids-stop-audio');
    if (stopBtn) {
      stopBtn.classList.toggle('hidden', !(isThisStory && (snap.playing || snap.paused)));
    }
    const stEl = document.getElementById('kids-audio-status');
    if (stEl) {
      if (isThisStory && snap.lastError) {
        stEl.textContent = snap.lastError;
        stEl.classList.remove('hidden');
      } else if (isThisStory && snap.playing) {
        stEl.textContent = snap.storyParaIdx >= 0
          ? tr('kidsReadingPart', { p: snap.storyParaIdx + 1, total: snap.storyParaTotal || 5 })
          : (snap.storyParaIdx === -2 ? tr('kidsReadingVerse') : (snap.storyParaIdx === -3 ? tr('kidsReadingPrayer') : tr('kidsStartingStory')));
        stEl.classList.remove('hidden');
      } else if (isThisStory && snap.paused) {
        stEl.textContent = tr('kidsStoryPaused');
        stEl.classList.remove('hidden');
      } else {
        stEl.textContent = '';
        stEl.classList.add('hidden');
      }
    }
  }

  function renderKidsView() {
    const container = document.getElementById('view-kids');
    if (!container || !Stories) return;

    const settings = Store.getSettings();
    const uiLang = getUiLang();
    const ageGroup = settings.kidsAgeGroup === 'little' ? 'little' : 'growing';
    const allStories = Stories.getAllLocalized ? Stories.getAllLocalized(uiLang) : Stories.STORIES;
    const totalStories = allStories.length;
    const doneStories = allStories.filter(function (s) { return Store.isKidsStoryDone(s.id); }).length;
    const pct = Math.round((doneStories / totalStories) * 100);

    // ---- STORY READING MODE ----
    if (ui.kidsSelectedId) {
      const story = Stories.getLocalized ? Stories.getLocalized(ui.kidsSelectedId, uiLang) : Stories.getById(ui.kidsSelectedId);
      const storyIdx = allStories.findIndex(function (s) { return s.id === story.id; });
      const prevStory = storyIdx > 0 ? allStories[storyIdx - 1] : null;
      const nextStory = storyIdx >= 0 && storyIdx + 1 < allStories.length ? allStories[storyIdx + 1] : null;
      const variant = ageGroup === 'little' ? story.littleOnes : story.growingKids;
      const isDone = Store.isKidsStoryDone(story.id);
      const snap = Audio && Audio.isSupported() ? Audio.getSnapshot() : null;
      const isThisStoryAudio = Boolean(snap && snap.isStory && snap.storyId === story.id && (snap.playing || snap.paused));

      const parasHtml = variant.paragraphs.map(function (p, idx) {
        const speaking = isThisStoryAudio && snap.storyParaIdx === idx;
        return '<p class="kids-story-para' + (speaking ? ' is-speaking' : '') + '" data-para-idx="' + idx + '">' + esc(p) + '</p>';
      }).join('');

      const qHtml = story.talkQuestions.map(function (q) {
        return '<li>' + esc(q) + '</li>';
      }).join('');

      container.innerHTML =
        '<div class="kids-story-topbar">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-kids-back">' + esc(tr('kidsBackAll')) + '</button>' +
          '<div class="kids-age-toggle" role="group" aria-label="Story Age Level">' +
            '<button type="button" class="kids-age-btn' + (ageGroup === 'little' ? ' active' : '') + '" data-kids-age="little">' + esc(tr('kidsAgeLittle')) + '</button>' +
            '<button type="button" class="kids-age-btn' + (ageGroup === 'growing' ? ' active' : '') + '" data-kids-age="growing">' + esc(tr('kidsAgeGrowing')) + '</button>' +
          '</div>' +
        '</div>' +

        '<article class="kids-story-sheet">' +
          '<div class="kids-story-banner" style="background:' + safeHex(story.color) + '"></div>' +
          '<div class="kids-story-inner">' +
            '<header class="kids-story-header">' +
              '<div class="kids-story-eyebrow">' +
                '<span>' + esc(tr('kidsStoryNumOf', { n: story.number, total: totalStories })) + '</span>' +
                '<span aria-hidden="true">•</span>' +
                '<span>' + esc(story.testament === 'OT' ? tr('oldTestament') : tr('newTestament')) + '</span>' +
                '<span aria-hidden="true">•</span>' +
                '<span>' + esc(story.refLabel) + '</span>' +
              '</div>' +
              '<h1 class="kids-story-title">' + esc(story.title) + '</h1>' +
              '<p class="kids-story-subtitle">' + esc(story.subtitle) + ' (' + esc(ageGroup === 'little' ? tr('kidsBedtimeEd') : tr('kidsFamilyEd')) + ')</p>' +
              '<div class="kids-story-actions">' +
                (Audio && Audio.isSupported()
                  ? '<button type="button" class="btn ' + (isThisStoryAudio ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="btn-kids-listen">' +
                      esc(isThisStoryAudio && snap.playing ? tr('kidsPauseStory') : (isThisStoryAudio && snap.paused ? tr('kidsResumeStory') : tr('kidsReadAloud'))) +
                    '</button>' +
                    '<select class="select-input select-compact" id="sel-kids-rate" aria-label="Story Read-Aloud Speed">' +
                      '<option value="0.85"' + (Math.abs((settings.speechRate || 1.0) - 0.85) < 0.06 ? ' selected' : '') + '>' + esc(tr('kidsSpeedSlow')) + '</option>' +
                      '<option value="1.0"' + (Math.abs((settings.speechRate || 1.0) - 1.0) <= 0.08 ? ' selected' : '') + '>' + esc(tr('kidsSpeedNormal')) + '</option>' +
                      '<option value="1.15"' + ((settings.speechRate || 1.0) > 1.08 ? ' selected' : '') + '>' + esc(tr('kidsSpeedFast')) + '</option>' +
                    '</select>' +
                    '<button type="button" class="btn btn-ghost btn-sm' + (isThisStoryAudio ? '' : ' hidden') + '" id="btn-kids-stop-audio">' + esc(tr('kidsStop')) + '</button>'
                  : '') +
                '<button type="button" class="btn ' + (isDone ? 'btn-success' : 'btn-secondary') + ' btn-sm" id="btn-kids-done-top">' +
                  esc(isDone ? tr('kidsReadTogether') : tr('kidsMarkRead')) +
                '</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="btn-kids-open-bible">' + esc(tr('readBtn')) + ' ' + esc(story.refLabel) + ' →</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="btn-kids-share-story">' + esc(tr('shareBtn')) + '</button>' +
              '</div>' +
              '<div class="kids-audio-status' + (isThisStoryAudio ? '' : ' hidden') + '" id="kids-audio-status" role="status" aria-live="polite"></div>' +
            '</header>' +

            '<div class="kids-story-body' + (ageGroup === 'little' ? ' age-little' : '') + '">' +
              parasHtml +
            '</div>' +

            '<div class="kids-memory-box">' +
              '<div class="kids-box-label">' + esc(tr('kidsMemoryLabel')) + '</div>' +
              '<p class="kids-memory-quote">“' + esc(story.memoryVerse.text) + '”</p>' +
              '<div class="kids-memory-ref">— ' + esc(story.memoryVerse.ref) + '</div>' +
            '</div>' +

            '<div class="kids-questions-box">' +
              '<div class="kids-box-label">' + esc(tr('kidsTalkLabel')) + '</div>' +
              '<ol class="kids-questions-list">' + qHtml + '</ol>' +
            '</div>' +

            '<div class="kids-prayer-box">' +
              '<div class="kids-box-label">' + esc(ageGroup === 'little' ? tr('kidsBedtimePrayer') : tr('kidsFamilyPrayer')) + '</div>' +
              '<p class="kids-prayer-text">' + esc(variant.prayer) + '</p>' +
            '</div>' +

            '<div class="kids-story-footer">' +
              (prevStory
                ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-kids-prev">← #' + prevStory.number + ' ' + esc(prevStory.title) + '</button>'
                : '<span></span>') +
              '<button type="button" class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + '" id="btn-kids-done-bottom">' +
                esc(isDone ? tr('kidsDoneBottom') : tr('kidsMarkBottom')) +
              '</button>' +
              (nextStory
                ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-kids-next">#' + nextStory.number + ' ' + esc(nextStory.title) + ' →</button>'
                : '<span></span>') +
            '</div>' +
          '</div>' +
        '</article>';

      document.getElementById('btn-kids-back').addEventListener('click', function () {
        if (Audio && Audio.isSupported() && Audio.getSnapshot().isStory) Audio.stop(false);
        ui.kidsSelectedId = null;
        renderKidsView();
        try { window.scrollTo(0, 0); } catch (_e) {}
      });

      container.querySelectorAll('[data-kids-age]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextAge = btn.getAttribute('data-kids-age');
          if (Audio && Audio.isSupported() && Audio.getSnapshot().isStory) Audio.stop(false);
          Store.updateSettings({ kidsAgeGroup: nextAge });
          showToast(nextAge === 'little' ? tr('kidsAgeLittle') : tr('kidsAgeGrowing'));
        });
      });

      const listenBtn = document.getElementById('btn-kids-listen');
      if (listenBtn && Audio && Audio.isSupported()) {
        listenBtn.addEventListener('click', function () {
          const s = Audio.getSnapshot();
          if (s.isStory && s.storyId === story.id && s.playing) {
            Audio.pause();
          } else if (s.isStory && s.storyId === story.id && s.paused) {
            Audio.resume();
          } else {
            const ok = Audio.startStory(story, ageGroup, uiLang);
            if (!ok) showToast(tr('voiceUnsupportedNote'));
            else syncKidsAudioDomInPlace(Audio.getSnapshot());
          }
        });
      }

      const stopAudioBtn = document.getElementById('btn-kids-stop-audio');
      if (stopAudioBtn && Audio && Audio.isSupported()) {
        stopAudioBtn.addEventListener('click', function () {
          Audio.stop(false);
          syncKidsAudioDomInPlace(Audio.getSnapshot());
        });
      }

      const kidsRateSel = document.getElementById('sel-kids-rate');
      if (kidsRateSel && Audio && Audio.isSupported()) {
        kidsRateSel.addEventListener('change', function (e) {
          const val = Number(e.target.value) || 1.0;
          Store.updateSettings({ speechRate: val });
          Audio.configure({ rate: val });
        });
      }

      function toggleStoryDone() {
        const nextVal = !Store.isKidsStoryDone(story.id);
        Store.setKidsStoryDone(story.id, nextVal);
        showToast(nextVal ? tr('kidsMarkedReadToast', { n: story.number }) : tr('kidsMarkedUnreadToast'));
      }
      document.getElementById('btn-kids-done-top').addEventListener('click', toggleStoryDone);
      document.getElementById('btn-kids-done-bottom').addEventListener('click', toggleStoryDone);

      document.getElementById('btn-kids-open-bible').addEventListener('click', function () {
        if (Audio && Audio.isSupported() && Audio.getSnapshot().isStory) Audio.stop(false);
        openReader(story.bookId, story.chapter, null, null);
      });

      const shareStoryBtn = document.getElementById('btn-kids-share-story');
      if (shareStoryBtn) {
        shareStoryBtn.addEventListener('click', function () {
          shareKidsStoriesLink(story.id);
        });
      }

      const prevBtn = document.getElementById('btn-kids-prev');
      if (prevBtn && prevStory) {
        prevBtn.addEventListener('click', function () {
          if (Audio && Audio.isSupported() && Audio.getSnapshot().isStory) Audio.stop(false);
          ui.kidsSelectedId = prevStory.id;
          renderKidsView();
          try { window.scrollTo(0, 0); } catch (_e) {}
        });
      }

      const nextBtn = document.getElementById('btn-kids-next');
      if (nextBtn && nextStory) {
        nextBtn.addEventListener('click', function () {
          if (Audio && Audio.isSupported() && Audio.getSnapshot().isStory) Audio.stop(false);
          if (!Store.isKidsStoryDone(story.id)) Store.setKidsStoryDone(story.id, true);
          ui.kidsSelectedId = nextStory.id;
          renderKidsView();
          try { window.scrollTo(0, 0); } catch (_e) {}
        });
      }
      return;
    }

    // ---- STORY LIBRARY GRID MODE ----
    const filtered = allStories.filter(function (s) {
      if (ui.kidsFilter === 'OT') return s.testament === 'OT';
      if (ui.kidsFilter === 'NT') return s.testament === 'NT';
      return true;
    });

    const cardsHtml = filtered.map(function (s) {
      const done = Store.isKidsStoryDone(s.id);
      return (
        '<div class="kids-card' + (done ? ' is-done' : '') + '" data-open-story="' + esc(s.id) + '" role="button" tabindex="0">' +
          '<div class="kids-card-stripe" style="background:' + safeHex(s.color) + '"></div>' +
          '<div class="kids-card-body">' +
            '<div class="kids-card-meta">' +
              '<span>' + esc(tr('kidsStoryCardNum', { n: s.number })) + ' • ' + esc(s.refLabel) + '</span>' +
              '<span class="stream-tag ' + (s.testament === 'OT' ? 'stream-tag-ot' : 'stream-tag-nt') + '">' + esc(s.testament === 'OT' ? tr('otShort') : tr('ntShort')) + '</span>' +
            '</div>' +
            '<h2 class="kids-card-title">' + esc(s.title) + '</h2>' +
            '<p class="kids-card-sub">' + esc(s.subtitle) + '</p>' +
            '<div class="kids-card-footer">' +
              '<span>' + esc(done ? tr('kidsReadTogether') : tr('readArrow')) + '</span>' +
              '<span style="color:var(--ink-muted);font-weight:600;">' + (ageGroup === 'little' ? '~2 min' : '~5 min') + '</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(tr('kidsTitle')) + ' <span class="nowrap">(1–10)</span></h1>' +
          '<p class="page-subtitle">' + esc(tr('kidsSub')) + '</p>' +
        '</div>' +
        '<div class="kids-header-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-share-kids-link">' + esc(tr('shareKidsLinkBtn')) + '</button>' +
          '<button type="button" class="btn ' + (settings.kidsSafeMode ? 'btn-success' : 'btn-secondary') + ' btn-sm" data-toggle-kids-safe="1">' +
            esc(settings.kidsSafeMode ? tr('kidsSafeOffBtn') : tr('kidsSafeOnBtn')) +
          '</button>' +
        '</div>' +
      '</div>' +

      buildKidsSafeBannerHtml() +
      (tr('kidsEnglishNote') ? '<div class="fallback-notice-banner" style="margin-bottom:14px;">' + esc(tr('kidsEnglishNote')) + '</div>' : '') +

      '<div class="kids-controls-card">' +
        '<div class="kids-progress-row">' +
          '<strong>' + esc(tr('kidsProgressLabel', { done: doneStories, total: totalStories })) + '</strong>' +
          '<span style="color:var(--ink-muted);font-weight:650;">' + pct + '%</span>' +
        '</div>' +
        '<div class="progress-bar-lg"><div class="progress-bar-lg-fill" style="width:' + pct + '%;background:var(--success);"></div></div>' +
        '<div class="kids-age-row">' +
          '<div class="kids-age-toggle" role="group" aria-label="Choose Child Age Level">' +
            '<button type="button" class="kids-age-btn' + (ageGroup === 'little' ? ' active' : '') + '" data-kids-age="little">' + esc(tr('kidsAgeLittle')) + '</button>' +
            '<button type="button" class="kids-age-btn' + (ageGroup === 'growing' ? ' active' : '') + '" data-kids-age="growing">' + esc(tr('kidsAgeGrowing')) + '</button>' +
          '</div>' +
          '<div class="kids-filter-pills">' +
            '<button type="button" class="conc-book-chip' + (ui.kidsFilter === 'all' ? ' active' : '') + '" data-kids-filter="all">' + esc(tr('kidsAll26')) + '</button>' +
            '<button type="button" class="conc-book-chip' + (ui.kidsFilter === 'OT' ? ' active' : '') + '" data-kids-filter="OT">' + esc(tr('kidsOT13')) + '</button>' +
            '<button type="button" class="conc-book-chip' + (ui.kidsFilter === 'NT' ? ' active' : '') + '" data-kids-filter="NT">' + esc(tr('kidsNT13')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="kids-grid">' + cardsHtml + '</div>';

    const shareKidsBtn = document.getElementById('btn-share-kids-link');
    if (shareKidsBtn) {
      shareKidsBtn.addEventListener('click', function () {
        shareKidsStoriesLink(null);
      });
    }

    container.querySelectorAll('[data-kids-age]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextAge = btn.getAttribute('data-kids-age');
        Store.updateSettings({ kidsAgeGroup: nextAge });
      });
    });

    container.querySelectorAll('[data-kids-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.kidsFilter = btn.getAttribute('data-kids-filter');
        renderKidsView();
      });
    });

    container.querySelectorAll('[data-open-story]').forEach(function (card) {
      const openHandler = function () {
        ui.kidsSelectedId = card.getAttribute('data-open-story');
        renderKidsView();
        try { window.scrollTo(0, 0); } catch (_e) {}
      };
      card.addEventListener('click', openHandler);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });
    });
  }

  // ==========================================================================
  // VIEW 5: NOTES, BOOKMARKS & HIGHLIGHTS
  // ==========================================================================
  function renderNotesView() {
    const container = document.getElementById('view-notes');
    if (!container) return;

    const st = Store.getState();
    const notes = Object.keys(st.notes)
      .map(function (k) { return Object.assign({ key: k }, st.notes[k]); })
      .filter(function (n) { return n.text && n.text.length > 0; })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    const bookmarks = Object.keys(st.bookmarks)
      .map(function (k) { return Object.assign({ key: k }, st.bookmarks[k]); })
      .filter(function (b) { return b.active; })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    const highlights = Object.keys(st.highlights)
      .map(function (k) {
        const parts = k.split(':');
        return {
          key: k,
          bookId: parts[0],
          chapter: Number(parts[1]),
          verse: Number(parts[2]),
          color: st.highlights[k].color,
          ts: st.highlights[k].ts
        };
      })
      .filter(function (h) { return Boolean(h.color); })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    const q = ui.notesQuery.trim().toLowerCase();
    let listHtml = '';

    if (ui.notesTab === 'notes') {
      const items = notes.filter(function (n) {
        if (!q) return true;
        const b = Data.BOOK_MAP[n.bookId];
        return ((b ? b.name : n.bookId) + ' ' + n.chapter + ':' + n.verse + ' ' + n.text).toLowerCase().indexOf(q) !== -1;
      });
      listHtml = items.length === 0
        ? '<div class="empty-state">' + esc(tr('emptyNotes')) + '</div>'
        : items.map(function (n) {
            const ref = bookLabel(n.bookId) + ' ' + n.chapter + ':' + n.verse;
            return (
              '<div class="saved-item-card">' +
                '<div class="saved-item-head">' +
                  '<span class="saved-item-ref" data-jump-verse="' + esc(n.bookId) + ':' + n.chapter + ':' + n.verse + '">' + esc(ref) + ' →</span>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-del-note="' + esc(n.key) + '">' + esc(tr('deleteBtn')) + '</button>' +
                '</div>' +
                '<div class="saved-item-body">' + esc(n.text) + '</div>' +
              '</div>'
            );
          }).join('');
    } else if (ui.notesTab === 'bookmarks') {
      const items = bookmarks.filter(function (bm) {
        if (!q) return true;
        const b = Data.BOOK_MAP[bm.bookId];
        return ((b ? b.name : bm.bookId) + ' ' + bookLabel(bm.bookId) + ' ' + bm.chapter + ':' + bm.verse + ' ' + bm.snippet).toLowerCase().indexOf(q) !== -1;
      });
      listHtml = items.length === 0
        ? '<div class="empty-state">' + esc(tr('emptyBookmarks')) + '</div>'
        : items.map(function (bm) {
            const ref = bookLabel(bm.bookId) + ' ' + bm.chapter + ':' + bm.verse;
            return (
              '<div class="saved-item-card">' +
                '<div class="saved-item-head">' +
                  '<span class="saved-item-ref" data-jump-verse="' + esc(bm.bookId) + ':' + bm.chapter + ':' + bm.verse + '">★ ' + esc(ref) + ' →</span>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-del-bm="' + esc(bm.key) + '">' + esc(tr('removeBtn')) + '</button>' +
                '</div>' +
                (bm.snippet ? '<div class="saved-item-body" style="font-family:var(--font-serif);">“' + esc(bm.snippet) + '”</div>' : '') +
              '</div>'
            );
          }).join('');
    } else {
      const items = highlights.filter(function (h) {
        if (!q) return true;
        const b = Data.BOOK_MAP[h.bookId];
        return ((b ? b.name : h.bookId) + ' ' + bookLabel(h.bookId) + ' ' + h.chapter + ':' + h.verse + ' ' + h.color + ' ' + colorLabel(h.color)).toLowerCase().indexOf(q) !== -1;
      });
      listHtml = items.length === 0
        ? '<div class="empty-state">' + esc(tr('emptyHighlights')) + '</div>'
        : items.map(function (h) {
            const ref = bookLabel(h.bookId) + ' ' + h.chapter + ':' + h.verse;
            return (
              '<div class="saved-item-card">' +
                '<div class="saved-item-head">' +
                  '<span class="saved-item-ref" data-jump-verse="' + esc(h.bookId) + ':' + h.chapter + ':' + h.verse + '">' + esc(ref) + ' →</span>' +
                  '<div style="display:flex;align-items:center;gap:8px;">' +
                    '<span class="swatch swatch-' + esc(h.color) + '" style="padding:3px 10px;font-size:11.5px;pointer-events:none;">' + esc(colorLabel(h.color)) + '</span>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-del-hl="' + esc(h.key) + '">' + esc(tr('colorClear')) + '</button>' +
                  '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('');
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(tr('notesTitle')) + '</h1>' +
          '<p class="page-subtitle">' + esc(tr('notesSub')) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="plan-filters-bar">' +
        '<div class="segmented">' +
          '<button type="button" class="seg-btn' + (ui.notesTab === 'notes' ? ' active' : '') + '" data-ntab="notes">' + esc(tr('notesTabNotes', { n: notes.length })) + '</button>' +
          '<button type="button" class="seg-btn' + (ui.notesTab === 'bookmarks' ? ' active' : '') + '" data-ntab="bookmarks">' + esc(tr('notesTabBookmarks', { n: bookmarks.length })) + '</button>' +
          '<button type="button" class="seg-btn' + (ui.notesTab === 'highlights' ? ' active' : '') + '" data-ntab="highlights">' + esc(tr('notesTabHighlights', { n: highlights.length })) + '</button>' +
        '</div>' +
        '<input type="search" id="notes-search-input" class="text-input" value="' + esc(ui.notesQuery) + '" placeholder="' + esc(tr('notesSearchPh')) + '">' +
      '</div>' +

      listHtml;

    container.querySelectorAll('[data-ntab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.notesTab = btn.getAttribute('data-ntab');
        renderNotesView();
      });
    });

    document.getElementById('notes-search-input').addEventListener('input', function (e) {
      ui.notesQuery = e.target.value;
      renderNotesView();
      const next = document.getElementById('notes-search-input');
      if (next) {
        next.focus();
        next.setSelectionRange(ui.notesQuery.length, ui.notesQuery.length);
      }
    });

    container.querySelectorAll('[data-jump-verse]').forEach(function (el) {
      el.addEventListener('click', function () {
        const parts = el.getAttribute('data-jump-verse').split(':');
        openReader(parts[0], Number(parts[1]), Number(parts[2]), null);
      });
    });

    container.querySelectorAll('[data-del-note]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-del-note');
        const p = k.split(':');
        Store.saveNote(k, '', { bookId: p[0], chapter: Number(p[1]), verse: Number(p[2]) });
        showToast('Note deleted');
      });
    });

    container.querySelectorAll('[data-del-bm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-del-bm');
        const p = k.split(':');
        Store.toggleBookmark(k, { bookId: p[0], chapter: Number(p[1]), verse: Number(p[2]), snippet: '' });
        showToast('Bookmark removed');
      });
    });

    container.querySelectorAll('[data-del-hl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setHighlight(btn.getAttribute('data-del-hl'), null);
        showToast('Highlight cleared');
      });
    });
  }

  // ==========================================================================
  // VIEW 6: PHONE ACCESS, OFFLINE DOWNLOAD & CROSS-DEVICE SYNC
  // ==========================================================================
  async function refreshCacheCount() {
    const tr = Store.getSettings().translation;
    const keys = await API.getCachedKeys(tr);
    ui.cachedCountByTr[tr] = keys.length;
    if (ui.currentView === 'sync') {
      renderSyncView();
    }
  }

  function startOfflineDownload(chapterSpecs, label) {
    if (ui.offlineDownloading) return;
    const tr = Store.getSettings().translation;
    const abort = new AbortController();
    ui.offlineDownloading = true;
    ui.offlineAbort = abort;
    ui.offlineProgress = { completed: 0, total: chapterSpecs.length, downloaded: 0, failed: 0 };
    renderSyncView();

    API.prefetchChapters(tr, chapterSpecs, function (prog) {
      ui.offlineProgress = prog;
      if (ui.currentView === 'sync') {
        const bar = document.getElementById('offline-progress-fill');
        const txt = document.getElementById('offline-progress-text');
        const pct = prog.total > 0 ? Math.round((prog.completed / prog.total) * 100) : 0;
        if (bar) bar.style.width = pct + '%';
        if (txt) txt.textContent = prog.completed + ' / ' + prog.total + ' chapters ready (' + prog.downloaded + ' newly downloaded' + (prog.failed ? ', ' + prog.failed + ' skipped' : '') + ')';
      }
    }, abort.signal).then(function (res) {
      ui.offlineDownloading = false;
      ui.offlineAbort = null;
      refreshCacheCount();
      if (res.aborted) {
        showToast('Offline download paused (' + res.downloaded + ' chapters saved).');
      } else {
        showToast(label + ' cached offline (' + res.completed + ' / ' + res.total + ' ready)!');
      }
    });
  }

  function renderSyncView() {
    const container = document.getElementById('view-sync');
    if (!container) return;

    const settings = Store.getSettings();
    const activeTr = API.TRANSLATION_MAP[settings.translation] || API.TRANSLATIONS[0];
    const maxCacheChapters = activeTr.otOnly ? 929 : 1189;
    const cachedCount = ui.cachedCountByTr[activeTr.id] || 0;
    const info = Store.getServerInfo();
    const isFile = location.protocol === 'file:';
    const isPublicHttps = location.protocol === 'https:';

    let phoneUrls = [];
    if (info && Array.isArray(info.lanUrls) && info.lanUrls.length > 0) {
      phoneUrls = info.lanUrls;
    } else if (!isFile && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      phoneUrls = [location.origin + location.pathname];
    }

    if (!ui.selectedLanUrl || phoneUrls.indexOf(ui.selectedLanUrl) === -1) {
      ui.selectedLanUrl = phoneUrls[0] || null;
    }

    let qrBlockHtml = '';
    if (ui.selectedLanUrl) {
      let svgHtml = '';
      try {
        svgHtml = QR.toSVG(ui.selectedLanUrl, 196);
      } catch (_e) {
        svgHtml = '<div style="padding:20px;font-size:13px;">URL ready below</div>';
      }
      const selectorHtml = phoneUrls.length > 1
        ? '<select id="sel-lan-url" class="select-input select-compact" style="margin-bottom:4px;">' +
            phoneUrls.map(function (u) {
              return '<option value="' + esc(u) + '"' + (u === ui.selectedLanUrl ? ' selected' : '') + '>' + esc(u) + '</option>';
            }).join('') +
          '</select>'
        : '';

      const phoneStepsHtml = isPublicHttps
        ? '<ol class="steps-list">' +
            '<li>Scan this QR code with any phone camera—or share the link above with your family or church congregation.</li>' +
            '<li><strong>iPhone (Safari):</strong> Tap Share → <em>Add to Home Screen</em>.</li>' +
            '<li><strong>Android (Chrome):</strong> Tap Menu (⋮) → <em>Install app</em> / <em>Add to Home screen</em>.</li>' +
            '<li><strong>Desktop (Edge/Chrome):</strong> Click the install icon in the address bar to install like a native app.</li>' +
            '<li>Each person’s progress, highlights, and notes stay privately saved on their own device—and can be moved between devices anytime using a <em>Sync Code</em> below.</li>' +
          '</ol>'
        : '<ol class="steps-list">' +
            '<li>Connect your phone to the <strong>same Wi-Fi</strong> as this PC.</li>' +
            '<li>Scan the QR code with your phone camera (or type the address above in Safari/Chrome).</li>' +
            '<li><strong>iPhone (Safari):</strong> Tap Share → <em>Add to Home Screen</em>.</li>' +
            '<li><strong>Android (Chrome):</strong> Tap Menu (⋮) → <em>Install app</em> / <em>Add to Home screen</em>.</li>' +
            '<li>Reading progress syncs automatically whenever your phone is on home Wi-Fi—and works offline away from home!</li>' +
          '</ol>';

      qrBlockHtml =
        '<div class="qr-panel">' +
          selectorHtml +
          '<div class="qr-box">' + svgHtml + '</div>' +
          '<div class="url-copy-box">' +
            '<span>' + esc(ui.selectedLanUrl) + '</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-copy-phone-url">' + esc(tr('copyBtn')) + '</button>' +
          '</div>' +
          phoneStepsHtml +
        '</div>';
    } else {
      qrBlockHtml =
        '<div style="font-size:14px;color:var(--ink-secondary);line-height:1.55;">' +
          (isFile
            ? '<p>You opened <code>index.html</code> directly as a local file. To access Selah - Bible App from your phone over Wi-Fi with automatic sync, double-click <strong>Launch Bible Reader.cmd</strong> in the app folder.</p>'
            : '<p>No active Wi-Fi LAN IP was reported by the local server yet. Make sure this PC is connected to Wi-Fi and launched via <strong>Launch Bible Reader.cmd</strong>.</p>') +
          '<p><strong>Sharing with your church or using away from home?</strong> Publish the <code>app/</code> folder on GitHub Pages, Netlify Drop, or Cloudflare Pages—every person gets an installable HTTPS link with their own private progress!</p>' +
        '</div>';
    }

    const syncOnline = Store.isServerAvailable();
    const lastSyncStr = Store.getLastSyncedAt()
      ? 'Last synced at ' + new Date(Store.getLastSyncedAt()).toLocaleTimeString()
      : 'Not synced yet this session';

    const offPct = ui.offlineProgress.total > 0
      ? Math.round((ui.offlineProgress.completed / ui.offlineProgress.total) * 100)
      : 0;
    const cachedPct = Math.min(100, Math.round((cachedCount / maxCacheChapters) * 100));

    const publicShareUrl = getShareableAppUrl();

    function renderInstallGuideBody(tab) {
      if (tab === 'android') {
        return (
          '<div class="install-callout">' + esc(tr('andCallout')) + '</div>' +
          (ui.deferredInstallPrompt
            ? '<div style="margin-bottom:12px;"><button type="button" class="btn btn-primary" id="btn-guide-install-now">' + esc(tr('installOnPhoneBtn')) + '</button></div>'
            : '') +
          '<ol class="install-steps">' +
            '<li>' + esc(tr('andStep1')) + '</li>' +
            '<li>' + esc(tr('andStep2')) + '</li>' +
            '<li>' + esc(tr('andStep3')) + '</li>' +
            '<li>' + esc(tr('andStep4')) + '</li>' +
          '</ol>' +
          '<div class="install-troubleshoot">' + esc(tr('andTroubleshoot')) + '</div>'
        );
      }
      if (tab === 'desktop') {
        return (
          '<ol class="install-steps">' +
            '<li>' + esc(tr('deskStep1')) + '</li>' +
            '<li>' + esc(tr('deskStep2')) + '</li>' +
            '<li>' + esc(tr('deskStep3')) + '</li>' +
          '</ol>' +
          '<div class="install-troubleshoot">' + esc(tr('deskTip')) + '</div>'
        );
      }
      return (
        '<div class="install-callout">' + esc(tr('iosCallout')) + '</div>' +
        '<ol class="install-steps">' +
          '<li>' + esc(tr('iosStep1')) + '</li>' +
          '<li>' + esc(tr('iosStep2')) + '</li>' +
          '<li>' + esc(tr('iosStep3')) + '</li>' +
          '<li>' + esc(tr('iosStep4')) + '</li>' +
        '</ol>' +
        '<div class="install-troubleshoot">' + esc(tr('iosTroubleshoot')) + '</div>'
      );
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + esc(tr('syncTitle')) + '</h1>' +
          '<p class="page-subtitle">' + esc(tr('syncSub')) + '</p>' +
        '</div>' +
        (ui.deferredInstallPrompt
          ? '<button type="button" class="btn btn-primary" id="btn-sync-install">' + esc(tr('installOnPhoneBtn')) + '</button>'
          : '') +
      '</div>' +

      buildKidsSafeBannerHtml() +

      '<div class="card sync-church-card">' +
        '<div class="church-banner-left">' +
          '<div class="church-logo-frame">' +
            '<img src="./icons/hope-baptist-logo.jpg" alt="' + esc(CHURCH_NAME) + ' — Christ’s Love In Action" class="sync-church-logo" width="220" height="118">' +
          '</div>' +
          '<div class="church-banner-text">' +
            '<h2 class="card-title" style="margin:0 0 3px;">' + esc(CHURCH_NAME) + '</h2>' +
            '<span style="font-size:13.5px;color:var(--ink-secondary);">' + esc(tr('churchTagline')) + '</span>' +
          '</div>' +
        '</div>' +
        (!settings.kidsSafeMode
          ? '<div class="sync-church-actions">' +
              '<a class="btn btn-primary btn-sm church-banner-link" href="' + esc(CHURCH_WEBSITE_URL) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('visitChurchSite')) + '</a>' +
              '<a class="btn btn-secondary btn-sm church-banner-link" href="' + esc(CHURCH_SERMONS_URL) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('churchSermonsLatestBtn')) + '</a>' +
            '</div>'
          : '') +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<h2 class="card-title">' + esc(tr('kidsSafeModeTitle')) + ' &amp; ' + esc(tr('largePrintLabel')) + '</h2>' +
        '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);line-height:1.5;">' + esc(tr('kidsSafeModeDesc')) + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<button type="button" class="btn ' + (settings.simpleMode ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-toggle-simple-mode="1">' +
            esc(tr('easyModeFull')) + (settings.simpleMode ? ' ✓' : '') +
          '</button>' +
          '<button type="button" class="btn ' + (settings.kidsSafeMode ? 'btn-success' : 'btn-secondary') + ' btn-sm" data-toggle-kids-safe="1">' +
            esc(settings.kidsSafeMode ? tr('kidsSafeOffBtn') : tr('kidsSafeOnBtn')) +
          '</button>' +
          '<button type="button" class="btn ' + (settings.largeUi ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="btn-sync-large-ui">' +
            esc(tr('largePrintFull')) + (settings.largeUi ? ' ✓' : '') +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card share-card">' +
        '<h2 class="card-title">' + esc(tr('shareAppTitle')) + '</h2>' +
        '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);line-height:1.5;">' + esc(tr('shareAppDesc')) + '</p>' +
        '<div class="share-link-box">' +
          '<span>' + esc(publicShareUrl) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-copy-public-link">' + esc(tr('copyShareLink')) + '</button>' +
        '</div>' +
        '<div class="share-actions-row">' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-share-app-now">' + esc(tr('shareNowBtn')) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-copy-church-invite">' + esc(tr('copyChurchInvite')) + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card install-guide-card">' +
        '<h2 class="card-title">' + esc(tr('installCardTitle')) + '</h2>' +
        '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);">' + esc(tr('installCardSub')) + '</p>' +
        '<div class="install-guide-tabs" role="group" aria-label="Choose device for install instructions">' +
          '<button type="button" class="install-tab-btn' + (ui.installGuideTab === 'ios' ? ' active' : '') + '" data-install-tab="ios">' + esc(tr('tabIphone')) + '</button>' +
          '<button type="button" class="install-tab-btn' + (ui.installGuideTab === 'android' ? ' active' : '') + '" data-install-tab="android">' + esc(tr('tabAndroid')) + '</button>' +
          '<button type="button" class="install-tab-btn' + (ui.installGuideTab === 'desktop' ? ' active' : '') + '" data-install-tab="desktop">' + esc(tr('tabComputer')) + '</button>' +
        '</div>' +
        renderInstallGuideBody(ui.installGuideTab) +
        '<div class="install-guide-footer">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-check-app-updates">' + esc(tr('checkUpdatesBtn')) + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="sync-grid">' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isPublicHttps ? esc(tr('shareAppTitle')) : esc(tr('syncOpenPhoneTitle'))) + '</h2>' +
          qrBlockHtml +
        '</div>' +

        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div class="card">' +
            '<h2 class="card-title">' + esc(tr('saveOfflineTitle', { tr: activeTr.shortName })) + '</h2>' +
            '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);">' +
              esc(tr('offlineDesc')) +
            '</p>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:13.5px;">' +
              '<strong>' + esc(tr('chaptersSavedLabel', { done: cachedCount.toLocaleString(), total: maxCacheChapters.toLocaleString() })) + '</strong>' +
              '<span style="color:var(--ink-muted)">' + cachedPct + '%</span>' +
            '</div>' +
            '<div class="progress-bar-lg" style="margin-bottom:14px;"><div class="progress-bar-lg-fill" style="width:' + cachedPct + '%;background:var(--success);"></div></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-cache-14"' + (ui.offlineDownloading ? ' disabled' : '') + '>' + esc(tr('saveNext14')) + '</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-cache-month"' + (ui.offlineDownloading ? ' disabled' : '') + '>' + esc(tr('saveThisMonth')) + '</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-cache-all"' + (ui.offlineDownloading ? ' disabled' : '') + '>' + esc(tr('downloadFull', { tr: activeTr.shortName })) + '</button>' +
            '</div>' +
            (cachedCount > 0
              ? '<div class="offline-danger-row">' +
                  '<button type="button" class="btn btn-danger-ghost btn-sm" id="btn-clear-cache"' + (ui.offlineDownloading ? ' disabled' : '') + '>' + esc(tr('clearSaved')) + '</button>' +
                '</div>'
              : '') +
            (ui.offlineDownloading
              ? '<div class="offline-progress-wrap">' +
                  '<div class="progress-bar-lg"><div class="progress-bar-lg-fill" id="offline-progress-fill" style="width:' + offPct + '%"></div></div>' +
                  '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:12.5px;color:var(--ink-secondary);">' +
                    '<span id="offline-progress-text">' + ui.offlineProgress.completed + ' / ' + ui.offlineProgress.total + ' chapters ready</span>' +
                    '<button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-cache">Pause</button>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +

          '<div class="card">' +
            '<h2 class="card-title">' + esc(tr('syncCardTitle')) + '</h2>' +
            (!isPublicHttps
              ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">' +
                  '<div>' +
                    '<div style="font-weight:650;font-size:14px;">' + (syncOnline ? '● ' + esc(tr('syncWifi')) : '● ' + esc(tr('syncLocal'))) + '</div>' +
                    '<div style="font-size:12.5px;color:var(--ink-muted);">' + esc(lastSyncStr) + '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="btn-sync-now">' + esc(tr('syncNowBtn')) + '</button>' +
                '</div>'
              : '<p style="margin:0 0 10px;font-size:13.5px;color:var(--ink-secondary);">' + esc(tr('syncCardDesc')) + '</p>') +

            '<div style="border-top:1px solid var(--border);padding-top:12px;margin-top:12px;">' +
              '<label class="drawer-label">' + esc(tr('syncCardTitle')) + '</label>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<button type="button" class="btn btn-secondary btn-sm" id="btn-copy-sync-code">' + esc(tr('copySyncCode')) + '</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="btn-export-json">' + esc(tr('saveBackupBtn')) + '</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="btn-import-json-trigger">' + esc(tr('restoreBackupBtn')) + '</button>' +
                '<input type="file" id="input-import-json" accept=".json" class="hidden" aria-label="Choose backup file">' +
              '</div>' +
              '<div style="display:flex;gap:8px;margin-top:8px;">' +
                '<input type="text" id="input-sync-code" class="text-input" placeholder="' + esc(tr('syncCodePh')) + '">' +
                '<button type="button" class="btn btn-primary btn-sm" id="btn-apply-sync-code">' + esc(tr('mergeBtn')) + '</button>' +
              '</div>' +
            '</div>' +

            '<div style="border-top:1px solid var(--border);padding-top:12px;margin-top:14px;display:flex;justify-content:flex-end;">' +
              '<button type="button" class="btn btn-danger-ghost btn-sm" id="btn-reset-progress">' + esc(tr('resetCheckmarks')) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const installBtn = document.getElementById('btn-sync-install');
    if (installBtn) installBtn.addEventListener('click', triggerPwaInstall);
    const guideInstallBtn = document.getElementById('btn-guide-install-now');
    if (guideInstallBtn) guideInstallBtn.addEventListener('click', triggerPwaInstall);

    const copyPublicBtn = document.getElementById('btn-copy-public-link');
    if (copyPublicBtn) {
      copyPublicBtn.addEventListener('click', function () {
        copyText(publicShareUrl, tr('linkCopiedToast'));
      });
    }

    const shareNowBtn = document.getElementById('btn-share-app-now');
    if (shareNowBtn) {
      shareNowBtn.addEventListener('click', shareAppLink);
    }

    container.querySelectorAll('[data-install-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.installGuideTab = btn.getAttribute('data-install-tab');
        renderSyncView();
      });
    });

    const copyInviteBtn = document.getElementById('btn-copy-church-invite');
    if (copyInviteBtn) {
      copyInviteBtn.addEventListener('click', function () {
        const msg = tr('shareMessageTemplate', { url: publicShareUrl });
        copyText(msg, tr('inviteCopiedToast'));
      });
    }

    const checkUpdBtn = document.getElementById('btn-check-app-updates');
    if (checkUpdBtn) {
      checkUpdBtn.addEventListener('click', function () {
        if (ui.updateReady) {
          window.location.reload();
          return;
        }
        if (ui.swRegistration && typeof ui.swRegistration.update === 'function') {
          showToast('Checking for Selah updates...');
          ui.swRegistration.update().then(function () {
            setTimeout(function () {
              if (!ui.updateReady) {
                showToast('You already have the latest version of Selah - Bible App!');
              }
            }, 900);
          }).catch(function () {
            showToast('Could not check right now — make sure you are connected to the internet.');
          });
        } else {
          showToast('Refreshing Selah - Bible App...');
          window.location.reload();
        }
      });
    }

    const lanSel = document.getElementById('sel-lan-url');
    if (lanSel) {
      lanSel.addEventListener('change', function (e) {
        ui.selectedLanUrl = e.target.value;
        renderSyncView();
      });
    }

    const copyUrlBtn = document.getElementById('btn-copy-phone-url');
    if (copyUrlBtn && ui.selectedLanUrl) {
      copyUrlBtn.addEventListener('click', function () {
        copyText(ui.selectedLanUrl, 'App URL copied!');
      });
    }

    document.getElementById('btn-cache-14').addEventListener('click', function () {
      const start = Plan.getTodayDayNumber(new Date());
      const units = [];
      for (let d = start; d < Math.min(366, start + 14); d++) {
        Plan.getDayByNumber(d).chapters.forEach(function (c) { units.push(c); });
      }
      startOfflineDownload(dedupeChaptersForPrefetch(units), 'Next 14 days');
    });

    document.getElementById('btn-cache-month').addEventListener('click', function () {
      const m = new Date().getMonth() + 1;
      const units = [];
      Plan.getDaysInMonth(m).forEach(function (day) {
        day.chapters.forEach(function (c) { units.push(c); });
      });
      startOfflineDownload(dedupeChaptersForPrefetch(units), Plan.MONTH_NAMES[m - 1]);
    });

    document.getElementById('btn-cache-all').addEventListener('click', function () {
      const specs = [];
      Data.BOOKS.forEach(function (b) {
        if (activeTr.otOnly && b.testament !== 'OT') return;
        for (let c = 1; c <= b.chapters; c++) specs.push({ bookId: b.id, chapter: c });
      });
      startOfflineDownload(specs, 'Full ' + activeTr.shortName);
    });

    const cancelBtn = document.getElementById('btn-cancel-cache');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        if (ui.offlineAbort) ui.offlineAbort.abort();
      });
    }

    const syncLargeBtn = document.getElementById('btn-sync-large-ui');
    if (syncLargeBtn) {
      syncLargeBtn.addEventListener('click', function () {
        const cur = Store.getSettings();
        const next = !cur.largeUi;
        Store.updateSettings({ largeUi: next, fontSize: next && (cur.fontSize || 19) < 22 ? 22 : (cur.fontSize || 19) });
      });
    }

    const clearBtn = document.getElementById('btn-clear-cache');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (Store.getSettings().kidsSafeMode) {
          showToast(tr('kidsSafeLockedToast'));
          return;
        }
        openConfirmModal(tr('clearCacheConfirm', { tr: activeTr.shortName }), function () {
          API.clearCache(activeTr.id).then(function () {
            showToast('Cleared offline cache for ' + activeTr.shortName);
            refreshCacheCount();
          });
        });
      });
    }

    const syncNowBtn = document.getElementById('btn-sync-now');
    if (syncNowBtn) {
      syncNowBtn.addEventListener('click', function () {
        Store.syncWithServer().then(function (res) {
          if (res.synced) showToast('Synced cleanly with PC server!');
          else showToast('PC Wi-Fi server not reachable — progress stays safely saved on this device.');
          renderSyncView();
        });
      });
    }

    document.getElementById('btn-copy-sync-code').addEventListener('click', function () {
      copyText(Store.encodeSyncCode(), 'Sync code copied! Paste it on your other device.');
    });

    document.getElementById('btn-apply-sync-code').addEventListener('click', function () {
      const input = document.getElementById('input-sync-code');
      try {
        const res = Store.importSyncCode(input.value);
        input.value = '';
        const parts = [];
        if (res.mergedChapters > 0) parts.push(res.mergedChapters + ' completed passage' + (res.mergedChapters === 1 ? '' : 's'));
        if (res.mergedStories > 0) parts.push(res.mergedStories + ' kids stor' + (res.mergedStories === 1 ? 'y' : 'ies'));
        showToast(parts.length > 0 ? ('Merged ' + parts.join(' & ') + ' cleanly!') : 'Sync code merged cleanly!');
      } catch (err) {
        showToast(err.message || 'Invalid sync code.');
      }
    });

    document.getElementById('btn-export-json').addEventListener('click', function () {
      const blob = new Blob([Store.exportJsonBackup()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'selah-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Backup file downloaded.');
    });

    const importTriggerBtn = document.getElementById('btn-import-json-trigger');
    if (importTriggerBtn) {
      importTriggerBtn.addEventListener('click', function () {
        if (Store.getSettings().kidsSafeMode) {
          showToast(tr('kidsSafeLockedToast'));
          return;
        }
        const fileInp = document.getElementById('input-import-json');
        if (fileInp) fileInp.click();
      });
    }

    document.getElementById('input-import-json').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast('Backup file is too large (max 2 MB).');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const st = Store.importJsonBackup(String(reader.result || ''));
          showToast('Imported backup (' + st.completedChapters + ' chapters read).');
        } catch (_err) {
          showToast('Could not read that JSON backup file.');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reset-progress').addEventListener('click', function () {
      if (Store.getSettings().kidsSafeMode) {
        showToast(tr('kidsSafeLockedToast'));
        return;
      }
      openConfirmModal(tr('resetConfirmBody'), function () {
        Store.resetProgress();
        showToast('Reading checkmarks reset.');
      });
    });
  }

  // ==========================================================================
  // MODALS: BOOK PICKER & VERSE DRAWER
  // ==========================================================================
  function openBookPicker(preselectBookId) {
    ui.lastFocusedEl = document.activeElement;
    ui.pickerSelectedBookId = preselectBookId || null;
    ui.pickerQuery = '';
    const modal = document.getElementById('book-picker-modal');
    const search = document.getElementById('picker-search');
    if (search) search.value = '';
    modal.classList.remove('hidden');
    renderBookPickerBody();
    if (search) setTimeout(function () { search.focus(); }, 30);
  }

  function closeBookPicker() {
    const modal = document.getElementById('book-picker-modal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (ui.lastFocusedEl && typeof ui.lastFocusedEl.focus === 'function') {
      try { ui.lastFocusedEl.focus(); } catch (_e) {}
    }
    ui.lastFocusedEl = null;
  }

  function renderBookPickerBody() {
    const body = document.getElementById('picker-body');
    if (!body) return;

    document.querySelectorAll('#picker-order-toggle .seg-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-order') === ui.pickerOrder);
    });

    if (ui.pickerSelectedBookId && !ui.pickerQuery.trim()) {
      const book = Data.BOOK_MAP[ui.pickerSelectedBookId];
      if (book) {
        const btns = [];
        for (let c = 1; c <= book.chapters; c++) {
          const done = Store.isWholeChapterDone(book.id, c);
          btns.push('<button type="button" class="picker-ch-btn' + (done ? ' done' : '') + '" data-pick-ch="' + c + '">' + c + '</button>');
        }
        body.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-picker-back">' + esc(tr('pickerAllBooks')) + '</button>' +
            '<strong style="font-family:var(--font-serif);font-size:18px;">' + esc(book.name) + '</strong>' +
            '<span style="font-size:12px;color:var(--ink-muted);">' + esc(book.dateLabel) + '</span>' +
          '</div>' +
          '<p style="margin:0 0 10px;font-size:13px;color:var(--ink-secondary);">' + esc(book.note) + '</p>' +
          '<div class="picker-chapters-grid">' + btns.join('') + '</div>';

        document.getElementById('btn-picker-back').addEventListener('click', function () {
          ui.pickerSelectedBookId = null;
          renderBookPickerBody();
        });
        body.querySelectorAll('[data-pick-ch]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const ch = Number(btn.getAttribute('data-pick-ch'));
            closeBookPicker();
            openReader(book.id, ch, null, null);
          });
        });
        return;
      }
    }

    let books = Data.BOOKS;
    if (ui.pickerOrder === 'canonical') books = Data.getBooksCanonical();
    else if (ui.pickerOrder === 'tanakh') books = Data.getBooksTanakh();

    const rawQ = ui.pickerQuery.trim();
    const parsedRef = rawQ ? API.parseScriptureReference(rawQ) : null;
    let filtered = books;
    if (rawQ) {
      const matchedList = API.searchBooks(rawQ, 66);
      const matchSet = new Set(matchedList.map(function (b) { return b.id; }));
      filtered = books.filter(function (b) { return matchSet.has(b.id); });
    }

    const ot = filtered.filter(function (b) { return b.testament === 'OT'; });
    const nt = filtered.filter(function (b) { return b.testament === 'NT'; });

    function makeGrid(list) {
      return '<div class="picker-book-grid">' + list.map(function (b) {
        let subTag = b.dateLabel;
        if (b.testament === 'OT' && ui.pickerOrder === 'chronological') subTag = 'OT #' + b.planOrder;
        else if (b.testament === 'OT' && ui.pickerOrder === 'tanakh') subTag = 'Tanakh #' + b.tanakhOrder;
        return (
          '<button type="button" class="picker-book-btn" data-pick-book="' + esc(b.id) + '">' +
            '<strong>' + esc(bookLabel(b.id)) + '</strong>' +
            '<small>' + b.chapters + ' ch. • ' + esc(subTag) + '</small>' +
          '</button>'
        );
      }).join('') + '</div>';
    }

    let html = '';
    if (parsedRef) {
      html +=
        '<div class="conc-ref-jump-banner" style="margin-bottom:12px;">' +
          '<div><strong>Direct Jump:</strong> ' + esc(parsedRef.label) + '</div>' +
          '<button type="button" class="btn btn-success btn-sm" id="btn-picker-jump-ref">Open ' + esc(parsedRef.label) + ' →</button>' +
        '</div>';
    }
    if (ot.length > 0) {
      const otTitle = ui.pickerOrder === 'tanakh'
        ? (tr('oldTestament') + ' — Tanakh')
        : (ui.pickerOrder === 'chronological' ? (tr('oldTestament') + ' (' + tr('pickerChrono') + ')') : (tr('oldTestament') + ' (' + tr('pickerStandard') + ')'));
      html += '<div class="drawer-label" style="margin-top:4px;">' + esc(otTitle) + '</div>' + makeGrid(ot);
    }
    if (nt.length > 0) {
      html += '<div class="drawer-label" style="margin-top:16px;">' + esc(tr('newTestament')) + '</div>' + makeGrid(nt);
    }
    if (!html) {
      html = '<div class="empty-state">No books match “' + esc(ui.pickerQuery) + '”. Try a book name like <em>Psalms</em>, <em>Romans 8</em>, or <em>John 3:16</em>.</div>';
    }

    body.innerHTML = html;
    const pickerJumpBtn = document.getElementById('btn-picker-jump-ref');
    if (pickerJumpBtn && parsedRef) {
      pickerJumpBtn.addEventListener('click', function () {
        closeBookPicker();
        openReader(parsedRef.bookId, parsedRef.chapter, parsedRef.verse, null);
      });
    }
    body.querySelectorAll('[data-pick-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const bId = btn.getAttribute('data-pick-book');
        const bk = Data.BOOK_MAP[bId];
        if (bk && bk.chapters === 1) {
          closeBookPicker();
          openReader(bId, 1, null, null);
        } else {
          ui.pickerSelectedBookId = bId;
          ui.pickerQuery = '';
          const search = document.getElementById('picker-search');
          if (search) search.value = '';
          renderBookPickerBody();
        }
      });
    });
  }

  function openVerseDrawer(ctx) {
    ui.activeVerseCtx = ctx;
    document.querySelectorAll('.verse-span.verse-active').forEach(function (el) { el.classList.remove('verse-active'); });
    let tappedEl = null;
    if (/^[A-Z0-9]{2,4}:\d+:\d+$/.test(ctx.key)) {
      tappedEl = document.querySelector('[data-verse-key="' + ctx.key + '"]');
      if (tappedEl) {
        tappedEl.classList.add('verse-active');
        if (!tappedEl.hasAttribute('tabindex')) tappedEl.setAttribute('tabindex', '-1');
      }
    }
    ui.lastFocusedEl = tappedEl || document.activeElement;

    const modal = document.getElementById('verse-drawer-modal');
    document.getElementById('verse-drawer-ref').textContent = bookLabel(ctx.bookId) + ' ' + ctx.chapter + ':' + ctx.verse;
    document.getElementById('verse-drawer-preview').textContent = ctx.text;

    const currentHl = Store.getHighlight(ctx.key) || '';
    document.querySelectorAll('#highlight-swatches .swatch').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-color') === currentHl);
    });

    const bmBtn = document.getElementById('btn-verse-bookmark');
    bmBtn.textContent = Store.isBookmarked(ctx.key) ? tr('bookmarkedBtn') : tr('bookmarkBtn');

    const listenBtn = document.getElementById('btn-verse-listen');
    if (listenBtn) {
      listenBtn.classList.toggle('hidden', !(Audio && Audio.isSupported()));
      listenBtn.textContent = tr('listenFromVerse', { v: ctx.verse });
    }

    const shareBtn = document.getElementById('btn-verse-share');
    if (shareBtn) {
      shareBtn.classList.toggle('hidden', typeof navigator.share !== 'function');
    }

    const strongsLink = document.getElementById('link-verse-strongs');
    if (strongsLink) {
      strongsLink.href = API.getBlueLetterBibleSearchUrl(ctx.bookName + ' ' + ctx.chapter + ':' + ctx.verse, Store.getSettings().translation);
      strongsLink.classList.toggle('hidden', Boolean(Store.getSettings().kidsSafeMode));
    }

    const existingNote = Store.getNote(ctx.key);
    document.getElementById('verse-note-input').value = existingNote ? existingNote.text : '';
    document.getElementById('btn-delete-note').classList.toggle('hidden', !existingNote);

    modal.classList.remove('hidden');
    const closeBtn = document.getElementById('btn-close-verse-drawer');
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 30);
  }

  function closeVerseDrawer() {
    const modal = document.getElementById('verse-drawer-modal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    document.querySelectorAll('.verse-span.verse-active').forEach(function (el) { el.classList.remove('verse-active'); });
    ui.activeVerseCtx = null;
    if (ui.lastFocusedEl && typeof ui.lastFocusedEl.focus === 'function') {
      try { ui.lastFocusedEl.focus(); } catch (_e) {}
    }
    ui.lastFocusedEl = null;
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(successMsg); } catch (_e) { showToast('Copy failed.'); }
    document.body.removeChild(ta);
  }

  function renderCurrentView() {
    updateSidebarStats();
    switch (ui.currentView) {
      case 'today': renderTodayView(); break;
      case 'reader': renderReaderView(); break;
      case 'plan': renderPlanView(); break;
      case 'timeline': renderTimelineView(); break;
      case 'concordance': renderConcordanceView(); break;
      case 'kids': renderKidsView(); break;
      case 'notes': renderNotesView(); break;
      case 'sync': renderSyncView(); break;
    }
  }

  function triggerPwaInstall() {
    if (!ui.deferredInstallPrompt) return;
    ui.deferredInstallPrompt.prompt();
    ui.deferredInstallPrompt.userChoice.then(function (choice) {
      if (choice && choice.outcome === 'accepted') {
        showToast('Selah - Bible App installed!');
      }
      ui.deferredInstallPrompt = null;
      const sideBtn = document.getElementById('btn-pwa-install');
      if (sideBtn) sideBtn.classList.add('hidden');
      if (ui.currentView === 'sync') renderSyncView();
    });
  }

  // ==========================================================================
  // BOOTSTRAP & GLOBAL EVENT WIRING
  // ==========================================================================
  function applyUrlDeepLink() {
    let initialView = null;
    try {
      const params = new URLSearchParams(location.search || '');
      const URL_LANG_TO_TR = {
        en: 'WEB',
        fr: 'FR_LSG',
        ro: 'RON_COR',
        zh_hk: 'ZH_HK_CUV',
        yue: 'ZH_HK_CUV',
        cantonese: 'ZH_HK_CUV',
        zh_cn: 'ZH_CN_CUV',
        zh: 'ZH_CN_CUV',
        mandarin: 'ZH_CN_CUV',
        tw: 'TWI_ASA',
        tw_asa: 'TWI_ASA',
        tw_aka: 'TWI_AKA',
        ee: 'EWE'
      };
      const ALLOWED_VIEWS = {
        today: true,
        reader: true,
        plan: true,
        timeline: true,
        concordance: true,
        kids: true,
        notes: true,
        sync: true
      };
      const rawLang = String(params.get('lang') || '').trim().toLowerCase();
      const rawAge = String(params.get('age') || '').trim().toLowerCase();
      const rawView = String(params.get('view') || '').trim().toLowerCase();
      const rawStory = String(params.get('story') || '').trim();
      const rawMode = String(params.get('mode') || '').trim().toLowerCase();
      const rawSimple = String(params.get('simple') || '').trim().toLowerCase();

      const patch = {};
      if (rawLang && Object.prototype.hasOwnProperty.call(URL_LANG_TO_TR, rawLang)) {
        patch.translation = URL_LANG_TO_TR[rawLang];
        patch.uiLang = 'auto';
        patch.defaultsConfirmed = true;
      }
      if (rawAge === 'little' || rawAge === 'growing') {
        patch.kidsAgeGroup = rawAge;
      }
      if (rawMode === 'simple' || rawMode === 'easy' || rawSimple === '1' || rawSimple === 'true') {
        patch.simpleMode = true;
        patch.fontSize = Math.max(23, Store.getSettings().fontSize || 23);
        patch.defaultsConfirmed = true;
        patch.welcomeDismissed = true;
      } else if (rawMode === 'full' || rawSimple === '0') {
        patch.simpleMode = false;
      }
      if (Object.keys(patch).length > 0) {
        Store.updateSettings(patch);
      }
      if (rawStory && Stories && Stories.STORY_MAP[rawStory]) {
        ui.kidsSelectedId = rawStory;
        initialView = 'kids';
      } else if (rawView && Object.prototype.hasOwnProperty.call(ALLOWED_VIEWS, rawView)) {
        initialView = rawView;
      }
    } catch (_e) {}
    return initialView;
  }

  function init() {
    const deepLinkView = applyUrlDeepLink();
    applySettingsToDOM();

    document.querySelectorAll('.nav-btn, .mnav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const view = btn.getAttribute('data-view');
        if (view === 'kids') ui.kidsSelectedId = null;
        switchView(view);
        if (view === 'reader' && !ui.readerChapterData && !ui.readerLoading) {
          loadReaderChapter();
        }
        if (view === 'sync') {
          refreshCacheCount();
          Store.fetchServerInfo().then(function () { renderSyncView(); });
        }
      });
    });

    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.updateSettings({ theme: btn.getAttribute('data-theme-set') });
      });
    });

    const mobileKidsBtn = document.getElementById('btn-mobile-kids');
    if (mobileKidsBtn) {
      mobileKidsBtn.addEventListener('click', function () {
        ui.kidsSelectedId = null;
        switchView('kids');
      });
    }
    document.getElementById('btn-mobile-concordance').addEventListener('click', function () {
      switchView('concordance');
      setTimeout(function () {
        const inp = document.getElementById('conc-search-input');
        if (inp) inp.focus();
      }, 60);
    });
    document.getElementById('btn-mobile-theme').addEventListener('click', function () {
      const order = ['parchment', 'sepia', 'night'];
      const cur = Store.getSettings().theme || 'parchment';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      Store.updateSettings({ theme: next });
      showToast('Theme: ' + (next === 'parchment' ? 'Parchment Light' : next === 'sepia' ? 'Warm Sepia' : 'Evening Dark'));
    });

    document.getElementById('btn-close-picker').addEventListener('click', closeBookPicker);
    document.getElementById('book-picker-modal').addEventListener('click', function (e) {
      if (e.target.id === 'book-picker-modal') closeBookPicker();
    });
    document.querySelectorAll('#picker-order-toggle .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.pickerOrder = btn.getAttribute('data-order');
        ui.pickerSelectedBookId = null;
        renderBookPickerBody();
      });
    });
    const pickerSearchEl = document.getElementById('picker-search');
    pickerSearchEl.addEventListener('input', function (e) {
      ui.pickerQuery = e.target.value;
      renderBookPickerBody();
    });
    pickerSearchEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      const q = ui.pickerQuery.trim();
      if (!q) return;
      e.preventDefault();
      const parsed = API.parseScriptureReference(q);
      if (parsed) {
        closeBookPicker();
        openReader(parsed.bookId, parsed.chapter, parsed.verse, null);
        return;
      }
      const matches = API.searchBooks(q, 1);
      if (matches.length > 0) {
        const bk = matches[0];
        if (bk.chapters === 1) {
          closeBookPicker();
          openReader(bk.id, 1, null, null);
        } else {
          ui.pickerSelectedBookId = bk.id;
          ui.pickerQuery = '';
          pickerSearchEl.value = '';
          renderBookPickerBody();
        }
      }
    });

    document.getElementById('btn-close-verse-drawer').addEventListener('click', closeVerseDrawer);
    document.getElementById('verse-drawer-modal').addEventListener('click', function (e) {
      if (e.target.id === 'verse-drawer-modal') {
        const noteEl = document.getElementById('verse-note-input');
        const existing = ui.activeVerseCtx ? Store.getNote(ui.activeVerseCtx.key) : null;
        const savedText = existing ? String(existing.text || '') : '';
        const typedText = noteEl ? String(noteEl.value || '') : '';
        // Prevent losing a half-typed note if a shaky finger accidentally taps outside the card
        if (typedText.trim() !== savedText.trim()) return;
        closeVerseDrawer();
      }
    });
    document.querySelectorAll('#highlight-swatches .swatch').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!ui.activeVerseCtx) return;
        const color = btn.getAttribute('data-color') || null;
        Store.setHighlight(ui.activeVerseCtx.key, color);
        document.querySelectorAll('#highlight-swatches .swatch').forEach(function (s) {
          s.classList.toggle('active', s.getAttribute('data-color') === (color || ''));
        });
        showToast(color ? ('Highlighted in ' + color) : 'Highlight removed');
      });
    });
    const verseListenBtn = document.getElementById('btn-verse-listen');
    if (verseListenBtn) {
      verseListenBtn.addEventListener('click', function () {
        if (!ui.activeVerseCtx) return;
        const vNum = ui.activeVerseCtx.verse;
        closeVerseDrawer();
        startAudioNarration(vNum);
      });
    }
    document.getElementById('btn-verse-bookmark').addEventListener('click', function () {
      if (!ui.activeVerseCtx) return;
      const active = Store.toggleBookmark(ui.activeVerseCtx.key, {
        bookId: ui.activeVerseCtx.bookId,
        chapter: ui.activeVerseCtx.chapter,
        verse: ui.activeVerseCtx.verse,
        snippet: ui.activeVerseCtx.text
      });
      this.textContent = active ? tr('bookmarkedBtn') : tr('bookmarkBtn');
      showToast(active ? 'Verse bookmarked' : 'Bookmark removed');
    });
    document.getElementById('btn-verse-copy').addEventListener('click', function () {
      if (!ui.activeVerseCtx) return;
      const tr = API.TRANSLATION_MAP[ui.readerEffectiveTranslation || Store.getSettings().translation];
      const trTag = tr ? tr.shortName : 'WEB';
      const formatted = '“' + ui.activeVerseCtx.text + '” — ' + ui.activeVerseCtx.bookName + ' ' + ui.activeVerseCtx.chapter + ':' + ui.activeVerseCtx.verse + ' (' + trTag + ')';
      copyText(formatted, 'Verse copied to clipboard');
    });
    const shareVerseBtn = document.getElementById('btn-verse-share');
    if (shareVerseBtn) {
      shareVerseBtn.addEventListener('click', function () {
        if (!ui.activeVerseCtx || typeof navigator.share !== 'function') return;
        const tr = API.TRANSLATION_MAP[ui.readerEffectiveTranslation || Store.getSettings().translation];
        const trTag = tr ? tr.shortName : 'WEB';
        const ref = ui.activeVerseCtx.bookName + ' ' + ui.activeVerseCtx.chapter + ':' + ui.activeVerseCtx.verse + ' (' + trTag + ')';
        navigator.share({
          title: ref,
          text: '“' + ui.activeVerseCtx.text + '” — ' + ref
        }).catch(function () {});
      });
    }
    const openConcBtn = document.getElementById('btn-verse-open-conc');
    if (openConcBtn) {
      openConcBtn.addEventListener('click', function () {
        closeVerseDrawer();
        switchView('concordance');
        setTimeout(function () {
          const inp = document.getElementById('conc-search-input');
          if (inp) inp.focus();
        }, 60);
      });
    }
    document.getElementById('btn-save-note').addEventListener('click', function () {
      if (!ui.activeVerseCtx) return;
      const text = document.getElementById('verse-note-input').value;
      Store.saveNote(ui.activeVerseCtx.key, text, {
        bookId: ui.activeVerseCtx.bookId,
        chapter: ui.activeVerseCtx.chapter,
        verse: ui.activeVerseCtx.verse
      });
      closeVerseDrawer();
      showToast(text.trim() ? 'Study note saved' : 'Study note cleared');
    });
    document.getElementById('btn-delete-note').addEventListener('click', function () {
      if (!ui.activeVerseCtx) return;
      Store.saveNote(ui.activeVerseCtx.key, '', {
        bookId: ui.activeVerseCtx.bookId,
        chapter: ui.activeVerseCtx.chapter,
        verse: ui.activeVerseCtx.verse
      });
      closeVerseDrawer();
      showToast('Study note deleted');
    });

    const closeConfirmBtn = document.getElementById('btn-close-confirm');
    if (closeConfirmBtn) closeConfirmBtn.addEventListener('click', closeConfirmModal);
    const cancelConfirmBtn = document.getElementById('btn-cancel-confirm');
    if (cancelConfirmBtn) cancelConfirmBtn.addEventListener('click', closeConfirmModal);
    const okConfirmBtn = document.getElementById('btn-ok-confirm');
    if (okConfirmBtn) {
      okConfirmBtn.addEventListener('click', function () {
        const fn = ui.confirmActionFn;
        closeConfirmModal();
        if (typeof fn === 'function') fn();
      });
    }

    const closeVoiceBtn = document.getElementById('btn-close-voice');
    if (closeVoiceBtn) closeVoiceBtn.addEventListener('click', closeVoiceModal);
    const voiceModalEl = document.getElementById('voice-nav-modal');
    if (voiceModalEl) {
      voiceModalEl.addEventListener('click', function (e) {
        if (e.target.id === 'voice-nav-modal') closeVoiceModal();
      });
    }
    const voiceMicBtn = document.getElementById('btn-voice-mic-toggle');
    if (voiceMicBtn) {
      voiceMicBtn.addEventListener('click', function () {
        if (Voice && Voice.isListening()) {
          Voice.stop();
          setVoiceUiState(false, tr('voiceTapToSpeak'), '');
        } else {
          startVoiceListening();
        }
      });
    }
    document.querySelectorAll('[data-voice-sample]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sample = btn.getAttribute('data-voice-sample') || '';
        if (sample && Voice) {
          executeVoiceCommand(Voice.parseCommand(sample), sample);
        }
      });
    });
    const voiceFallbackForm = document.getElementById('voice-fallback-form');
    if (voiceFallbackForm) {
      voiceFallbackForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const inp = document.getElementById('voice-fallback-input');
        const txt = inp ? String(inp.value || '').trim() : '';
        if (!txt || !Voice) return;
        executeVoiceCommand(Voice.parseCommand(txt), txt);
      });
    }

    const sidebarVoiceBtn = document.getElementById('btn-sidebar-voice');
    if (sidebarVoiceBtn) sidebarVoiceBtn.addEventListener('click', function () { openVoiceModal(true); });
    const mobileVoiceBtn = document.getElementById('btn-mobile-voice');
    if (mobileVoiceBtn) mobileVoiceBtn.addEventListener('click', function () { openVoiceModal(true); });

    document.addEventListener('click', function (e) {
      const voiceBtn = e.target && e.target.closest ? e.target.closest('[data-open-voice]') : null;
      if (voiceBtn) {
        openVoiceModal(true);
        return;
      }
      const safeToggle = e.target && e.target.closest ? e.target.closest('[data-toggle-kids-safe]') : null;
      if (safeToggle) {
        toggleKidsSafeMode();
        return;
      }
      const simpleToggle = e.target && e.target.closest ? e.target.closest('[data-toggle-simple-mode]') : null;
      if (simpleToggle) {
        toggleSimpleMode();
        return;
      }
      document.querySelectorAll('.quick-jump-wrap').forEach(function (w) {
        if (!w.contains(e.target)) {
          const dd = w.querySelector('.quick-jump-dropdown');
          if (dd) dd.classList.add('hidden');
        }
      });
    });

    const closePgBtn = document.getElementById('btn-close-parent-gate');
    if (closePgBtn) closePgBtn.addEventListener('click', closeParentGate);
    const cancelPgBtn = document.getElementById('btn-cancel-parent-gate');
    if (cancelPgBtn) cancelPgBtn.addEventListener('click', closeParentGate);
    const pgModal = document.getElementById('parent-gate-modal');
    if (pgModal) {
      pgModal.addEventListener('click', function (e) {
        if (e.target.id === 'parent-gate-modal') closeParentGate();
      });
    }
    const pgForm = document.getElementById('parent-gate-form');
    if (pgForm) {
      pgForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const inp = document.getElementById('parent-gate-input');
        const errEl = document.getElementById('parent-gate-error');
        const rawVal = inp ? String(inp.value || '').trim() : '';
        if (rawVal !== '' && Number(rawVal) === ui.parentGateAnswer) {
          closeParentGate();
          Store.updateSettings({ kidsSafeMode: false });
          showToast('Kids Safe Mode unlocked.');
        } else if (errEl) {
          errEl.textContent = tr('parentGateWrong');
          errEl.classList.remove('hidden');
          if (inp) { inp.value = ''; inp.focus(); }
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeBookPicker();
        closeVerseDrawer();
        closeParentGate();
        closeVoiceModal();
        closeConfirmModal();
        if (document.body.classList.contains('focus-mode')) {
          document.body.classList.remove('focus-mode');
          renderReaderView();
        }
        return;
      }

      // Desktop keyboard shortcuts in Bible Reader (Left/Right arrow to step chapters)
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const inInput = tag === 'input' || tag === 'textarea' || tag === 'select';
      const modalOpen = !document.getElementById('book-picker-modal').classList.contains('hidden') ||
                        !document.getElementById('verse-drawer-modal').classList.contains('hidden');
      if (!inInput && !modalOpen && ui.currentView === 'reader') {
        if (e.key === 'ArrowLeft') {
          const prevBtn = document.getElementById('btn-prev-chapter');
          if (prevBtn) prevBtn.click();
        } else if (e.key === 'ArrowRight') {
          const nextBtn = document.getElementById('btn-next-chapter');
          if (nextBtn) nextBtn.click();
        }
      }
    });

    Store.subscribe(function (state, reason) {
      if (reason === 'settings') {
        applySettingsToDOM();
        // Clear stale Concordance results if user switched translation to another language outside Concordance
        if (ui.currentView !== 'concordance' && ui.concMeta) {
          const curLang = getConcordanceLang(state.settings.translation);
          const metaTr = String(ui.concMeta.translation || '');
          const metaLang = metaTr.indexOf('Français') !== -1 ? 'fr'
            : (metaTr.indexOf('Română') !== -1 ? 'ro'
                : (metaTr.indexOf('繁體') !== -1 ? 'zh_hk'
                    : (metaTr.indexOf('简体') !== -1 ? 'zh_cn' : 'en')));
          if (curLang !== metaLang) {
            ui.concSubmittedQuery = '';
            ui.concQuery = '';
            ui.concResults = [];
            ui.concMeta = null;
          }
        }
      }
      renderCurrentView();
    });

    if (Audio && Audio.isSupported()) {
      const miniToggle = document.getElementById('btn-mini-audio-toggle');
      if (miniToggle) {
        miniToggle.addEventListener('click', function () {
          const s = Audio.getSnapshot();
          if (s.playing) Audio.pause();
          else if (s.paused) Audio.resume();
        });
      }
      const miniOpen = document.getElementById('btn-mini-audio-open');
      if (miniOpen) {
        miniOpen.addEventListener('click', function () {
          const s = Audio.getSnapshot();
          if (s && s.isStory) {
            if (s.storyId) ui.kidsSelectedId = s.storyId;
            switchView('kids');
          } else {
            switchView('reader');
          }
        });
      }
      const miniStop = document.getElementById('btn-mini-audio-stop');
      if (miniStop) {
        miniStop.addEventListener('click', function () { Audio.stop(true); });
      }

      Audio.subscribe(function (snap, reason) {
        updateMiniAudioBar(snap);
        if (ui.currentView === 'kids') {
          if (reason === 'error' && snap.lastError) showToast(snap.lastError);
          syncKidsAudioDomInPlace(snap);
          return;
        }
        if (ui.currentView !== 'reader') return;
        if (reason === 'voices' || reason === 'mode') {
          if (snap.panelOpen) renderReaderView();
          return;
        }
        if (reason === 'error' && snap.lastError) {
          showToast(snap.lastError);
        }
        syncAudioDomInPlace(snap);
      });

      Audio.setOnChapterFinished(function (ctx) {
        if (!ctx || ui.currentView !== 'reader') return;
        const activeUnit = getActiveUnit();
        const mappedDay = getActiveDayContext();
        if (activeUnit) Store.setChapterDone(activeUnit.id, true);
        else Store.setWholeChapterDone(ctx.bookId, ctx.chapter, true);

        if (ctx.autoNext && mappedDay && activeUnit) {
          const idx = mappedDay.chapters.findIndex(function (c) { return c.id === activeUnit.id; });
          if (idx >= 0 && idx + 1 < mappedDay.chapters.length) {
            const nextUnit = mappedDay.chapters[idx + 1];
            ui.autoStartAudio = true;
            showToast('Continuing narration: ' + Plan.formatUnitLabel(nextUnit, true));
            openReaderUnit(nextUnit);
            return;
          }
          if (Store.isDayComplete(mappedDay)) {
            showToast('Day ' + mappedDay.dayNumber + ' (' + mappedDay.shortDate + ') complete!');
          }
        }
      });
    }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      const sideBtn = document.getElementById('btn-pwa-install');
      if (sideBtn) sideBtn.classList.remove('hidden');
      if (ui.currentView === 'sync') renderSyncView();
    });
    const pwaBtn = document.getElementById('btn-pwa-install');
    if (pwaBtn) pwaBtn.addEventListener('click', triggerPwaInstall);

    const sidebarShareBtn = document.getElementById('btn-sidebar-share');
    if (sidebarShareBtn) sidebarShareBtn.addEventListener('click', shareAppLink);

    const sidebarLargeBtn = document.getElementById('btn-sidebar-large-ui');
    if (sidebarLargeBtn) {
      sidebarLargeBtn.addEventListener('click', function () {
        const cur = Store.getSettings();
        const next = !cur.largeUi;
        Store.updateSettings({ largeUi: next, fontSize: next && (cur.fontSize || 19) < 22 ? 22 : (cur.fontSize || 19) });
        showToast(next ? tr('largePrintFull') + ' ✓' : tr('largePrintLabel') + ' off');
      });
    }

    const sidebarSimpleBtn = document.getElementById('btn-sidebar-simple-mode');
    if (sidebarSimpleBtn) {
      sidebarSimpleBtn.addEventListener('click', toggleSimpleMode);
    }

    const mobileEasyHomeBtn = document.getElementById('btn-mobile-easy-home');
    if (mobileEasyHomeBtn) {
      mobileEasyHomeBtn.addEventListener('click', function () {
        if (Audio && Audio.isSupported()) Audio.stop(true);
        switchView('today');
      });
    }

    const floatingExitFocusBtn = document.getElementById('btn-floating-exit-focus');
    if (floatingExitFocusBtn) {
      floatingExitFocusBtn.addEventListener('click', function () {
        document.body.classList.remove('focus-mode');
        renderReaderView();
      });
    }

    if (deepLinkView) {
      switchView(deepLinkView);
      if (deepLinkView === 'reader' && !ui.readerChapterData && !ui.readerLoading) {
        loadReaderChapter();
      }
      if (deepLinkView === 'sync') {
        refreshCacheCount();
        Store.fetchServerInfo().then(function () { renderSyncView(); });
      }
    } else {
      renderCurrentView();
    }

    const updateReloadBtn = document.getElementById('btn-app-update-reload');
    if (updateReloadBtn) {
      updateReloadBtn.addEventListener('click', function () { window.location.reload(); });
    }
    const updateDismissBtn = document.getElementById('btn-app-update-dismiss');
    if (updateDismissBtn) {
      updateDismissBtn.addEventListener('click', function () {
        const bar = document.getElementById('app-update-bar');
        if (bar) bar.classList.add('hidden');
      });
    }

    function showUpdateReadyBanner() {
      ui.updateReady = true;
      const bar = document.getElementById('app-update-bar');
      if (bar) bar.classList.remove('hidden');
    }

    if (window.isSecureContext && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
      try {
        const hadController = Boolean(navigator.serviceWorker.controller);
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          ui.swRegistration = reg;
          if (reg.waiting && hadController) {
            showUpdateReadyBanner();
          }
          reg.addEventListener('updatefound', function () {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', function () {
              if (newWorker.state === 'installed' && hadController) {
                showUpdateReadyBanner();
              }
            });
          });
        }).catch(function () {});

        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (hadController) showUpdateReadyBanner();
        });
      } catch (_swErr) {}
    }

    refreshCacheCount();

    Store.syncWithServer();
    Store.fetchServerInfo().then(function () {
      if (ui.currentView === 'sync') renderSyncView();
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        Store.syncWithServer();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
