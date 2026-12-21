/* ============================================================================
   voice-nav.js — Hands-Free Voice Navigation for Selah - Bible App
   Uses the browser's built-in Web Speech Recognition API (zero external
   scripts, zero audio recording/storage, 100% CSP-safe).
   Understands natural spoken requests in English, French, and Romanian, e.g.:
     • "Please take me to Psalm 23" / "The 23rd Psalm"
     • "Take me to First Corinthians chapter 13 verse 4"
     • "Read John chapter 3 to me" (opens chapter & starts narration)
     • "Jean chapitre 3 verset 16" / "Ioan capitolul 3 versetul 16"
     • "Read today", "Next chapter", "Previous chapter", "Kids stories",
       "Listen", "Stop", "Bigger text", "Night mode"
   ============================================================================ */
(function (global) {
  'use strict';

  const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition || null;

  const ONES = {
    zero: 0, one: 1, first: 1, two: 2, second: 2, three: 3, third: 3,
    four: 4, fourth: 4, five: 5, fifth: 5, six: 6, sixth: 6,
    seven: 7, seventh: 7, eight: 8, eighth: 8, nine: 9, ninth: 9,
    ten: 10, tenth: 10, eleven: 11, eleventh: 11, twelve: 12, twelfth: 12,
    thirteen: 13, thirteenth: 13, fourteen: 14, fourteenth: 14,
    fifteen: 15, fifteenth: 15, sixteen: 16, sixteenth: 16,
    seventeen: 17, seventeenth: 17, eighteen: 18, eighteenth: 18,
    nineteen: 19, nineteenth: 19
  };

  const TENS = {
    twenty: 20, twentieth: 20, thirty: 30, thirtieth: 30,
    forty: 40, fortieth: 40, fifty: 50, fiftieth: 50,
    sixty: 60, sixtieth: 60, seventy: 70, seventieth: 70,
    eighty: 80, eightieth: 80, ninety: 90, ninetieth: 90
  };

  function foldText(str) {
    try {
      return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    } catch (_e) {
      return String(str || '').toLowerCase();
    }
  }

  // Convert English spoken numbers (e.g. "one hundred nineteen", "twenty third", "23rd") into digits
  function normalizeSpokenNumbers(input) {
    let s = ' ' + String(input || '').replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';

    // Ordinal suffixes like 1st, 2nd, 3rd, 23rd, 119th -> 1, 2, 3, 23, 119
    s = s.replace(/\b(\d+)(?:st|nd|rd|th|er|ere|eme|e)\b/gi, '$1');

    // French & Romanian leading book ordinals ("premier", "deuxieme", "intai", "al doilea")
    s = s.replace(/\b(?:premier|premiere|un|intai|intii|primul)\s+(?=samuel|rois|chroniques|corinthiens|thessaloniciens|timothee|pierre|jean|imparati|cronici|corinteni|tesaloniceni|timotei|petru|ioan)/gi, '1 ');
    s = s.replace(/\b(?:deuxieme|second|seconde|deux|al\s+doilea|a\s+doua|doi)\s+(?=samuel|rois|chroniques|corinthiens|thessaloniciens|timothee|pierre|jean|imparati|cronici|corinteni|tesaloniceni|timotei|petru|ioan)/gi, '2 ');
    s = s.replace(/\b(?:troisieme|trois|al\s+treilea|a\s+treia|trei)\s+(?=jean|ioan)/gi, '3 ');

    // "one hundred [and] twenty three" / "hundred and nineteen" -> "123" / "119"
    const tokens = s.trim().split(/\s+/);
    const out = [];
    let i = 0;

    function isNumWord(w) {
      return ONES[w] !== undefined || TENS[w] !== undefined || w === 'hundred';
    }

    while (i < tokens.length) {
      const w = tokens[i];
      if (!isNumWord(w)) {
        out.push(w);
        i++;
        continue;
      }

      // Preserve leading 1/2/3 before numbered Bible books without merging into chapter numbers
      if ((w === 'first' || w === 'second' || w === 'third' || w === 'one' || w === 'two' || w === 'three') &&
          i + 1 < tokens.length && !isNumWord(tokens[i + 1]) && tokens[i + 1] !== 'and') {
        const nextWord = tokens[i + 1];
        if (/^(sam|kin|chr|cor|the|tim|pet|joh|jn|roi|imp|cro|tes|pie|jea|ioa)/.test(nextWord)) {
          out.push(String(ONES[w]));
          i++;
          continue;
        }
      }

      let total = 0;
      let consumed = false;
      let j = i;

      // Optional hundreds: "[one] hundred [and] ..."
      if (tokens[j] === 'hundred') {
        total = 100;
        j++;
        consumed = true;
        if (tokens[j] === 'and') j++;
      } else if (ONES[tokens[j]] !== undefined && ONES[tokens[j]] >= 1 && ONES[tokens[j]] <= 9 && tokens[j + 1] === 'hundred') {
        total = ONES[tokens[j]] * 100;
        j += 2;
        consumed = true;
        if (tokens[j] === 'and') j++;
      }

      if (j < tokens.length && TENS[tokens[j]] !== undefined) {
        total += TENS[tokens[j]];
        j++;
        consumed = true;
        if (j < tokens.length && ONES[tokens[j]] !== undefined && ONES[tokens[j]] < 10) {
          total += ONES[tokens[j]];
          j++;
        }
      } else if (j < tokens.length && ONES[tokens[j]] !== undefined) {
        total += ONES[tokens[j]];
        j++;
        consumed = true;
      }

      if (consumed) {
        out.push(String(total));
        i = j;
      } else {
        out.push(w);
        i++;
      }
    }

    return out.join(' ');
  }

  function parseCommand(rawTranscript) {
    const raw = String(rawTranscript || '').trim();
    if (!raw) return { type: 'empty', raw: '' };

    const folded = foldText(raw)
      .replace(/[?!.,;"'’‘«»()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!folded) return { type: 'empty', raw: raw };

    // Detect if user asked for Selah to read the passage aloud automatically
    const autoListen = /\b(read .+ to me|read me |listen to |play |lis moi |ecouter |citeste mi |asculta )\b/.test(folded) ||
      /^(read|listen|play|ecoute|ecouter|asculta)\b/.test(folded) && /\b(to me|aloud|out loud)\b/.test(folded);

    // 1. Direct App Actions (check before book parsing)
    if (/^(stop|stop reading|stop audio|quiet|be quiet|silence|arrete|arreter|stoppe|opreste|oprire)$/.test(folded)) {
      return { type: 'audio', action: 'stop', raw: raw };
    }
    if (/^(pause|pause reading|pause audio|pauza)$/.test(folded)) {
      return { type: 'audio', action: 'pause', raw: raw };
    }
    if (/^(listen|read aloud|read to me|play|play audio|resume|ecoute|ecouter|lis|asculta|citeste cu voce)$/.test(folded)) {
      return { type: 'audio', action: 'play', raw: raw };
    }
    if (/\b(next chapter|next passage|next page|turn page|chapitre suivant|suivant|capitolul urmator|urmatorul capitol)\b/.test(folded)) {
      return { type: 'step', delta: 1, raw: raw };
    }
    if (/\b(previous chapter|last chapter|prior chapter|chapter before|go back|chapitre precedent|precedent|capitolul anterior)\b/.test(folded)) {
      return { type: 'step', delta: -1, raw: raw };
    }
    if (/\b(bigger text|larger text|large print|increase text|make text bigger|texte plus grand|grands caracteres|text mai mare)\b/.test(folded)) {
      return { type: 'font', delta: 2, largeUi: true, raw: raw };
    }
    if (/\b(smaller text|decrease text|normal print|texte plus petit|text mai mic)\b/.test(folded)) {
      return { type: 'font', delta: -2, largeUi: false, raw: raw };
    }
    if (/\b(night mode|dark mode|mode nuit|mod noapte)\b/.test(folded)) {
      return { type: 'theme', theme: 'night', raw: raw };
    }
    if (/\b(sepia|sepia mode|warm mode)\b/.test(folded)) {
      return { type: 'theme', theme: 'sepia', raw: raw };
    }
    if (/\b(light mode|day mode|parchment|mode clair|mod luminos)\b/.test(folded)) {
      return { type: 'theme', theme: 'parchment', raw: raw };
    }

    // Navigation views
    if (/\b(kids stories|kids story|children stories|children s bible|bible stories|histoires enfants|povesti copii)\b/.test(folded)) {
      return { type: 'view', view: 'kids', raw: raw };
    }
    if (/\b(reading plan|365 day plan|365 plan|plan de lecture|planul de citire)\b/.test(folded)) {
      return { type: 'view', view: 'plan', raw: raw };
    }
    if (/\b(books and order|all books|bible timeline|livres et ordre|carti si ordine)\b/.test(folded)) {
      return { type: 'view', view: 'timeline', raw: raw };
    }
    if (/\b(my notes|notes and saved|bookmarks|highlights|mes notes|notite)\b/.test(folded)) {
      return { type: 'view', view: 'notes', raw: raw };
    }
    if (/\b(phone and offline|install guide|share app|share selah|telephone et hors ligne|telefon si offline)\b/.test(folded)) {
      return { type: 'view', view: 'sync', raw: raw };
    }
    if (/\b(today s reading|todays reading|read today|listen today|go to today|back to today|today|home|aujourd hui|lecture du jour|astazi|citirea de azi)\b/.test(folded) &&
        !/\b(chapter|verse|psalm|genesis|john|matthew|romans|proverbs)\b/.test(folded)) {
      return { type: 'view', view: 'today', autoListen: /\b(read|listen|ecoute|asculta)\b/.test(folded), raw: raw };
    }

    // Explicit search intent ("search for shepherd", "verses about peace", "find verses about grace")
    const explicitSearch = folded.match(/^(?:please\s+)?(?:search(?:\s+the\s+bible)?\s+for|find\s+verses?\s+(?:about|with|for)|verses?\s+about|look\s+up\s+word|chercher|rechercher|cauta)\s+(.+)$/);
    if (explicitSearch && explicitSearch[1]) {
      const q = explicitSearch[1].replace(/\s+in\s+the\s+bible$/, '').trim();
      if (q.length >= 2) {
        return { type: 'search', query: q, raw: raw };
      }
    }

    // 2. Clean polite conversational filler & normalize spoken numbers
    let cleaned = folded
      .replace(/^(?:hey\s+selah|selah|ok\s+selah)\s+/, '')
      .replace(/^(?:please|can\s+you|could\s+you|would\s+you|i\s+would\s+like\s+to|i\s+want\s+to|s\s+il\s+vous\s+plait|s\s+il\s+te\s+plait|te\s+rog|va\s+rog)\s+/g, '')
      .replace(/^(?:please|can\s+you|could\s+you|would\s+you)\s+/g, '')
      .replace(/^(?:take\s+me\s+to|go\s+to|open\s+up|open|show\s+me|jump\s+to|navigate\s+to|turn\s+to|find\s+me|find|read\s+me|read|listen\s+to|play|emmene\s+moi\s+a|emmene\s+moi\s+au|va\s+a|va\s+au|ouvre|lis\s+moi|lis|du\s+ma\s+la|mergi\s+la|deschide|citeste\s+mi|citeste)\s+/g, '')
      .replace(/\s+(?:to\s+me|for\s+me|please|aloud|out\s+loud|in\s+the\s+bible|dans\s+la\s+bible|in\s+biblie|s\s+il\s+vous\s+plait|te\s+rog)$/g, '')
      .replace(/^(?:the\s+)?(?:book\s+of|le\s+livre\s+de|le\s+livre\s+d|livre\s+de|cartea)\s+/g, '')
      .replace(/^the\s+/, '')
      .trim();

    cleaned = normalizeSpokenNumbers(cleaned);

    // Handle reversed natural forms:
    //   "23 psalm" / "23 psalms" -> "psalms 23"
    //   "chapter 3 of john" / "3 chapter of john" -> "john 3"
    //   "chapter 3 verse 16 of john" -> "john 3:16"
    const revPsalm = cleaned.match(/^(\d+)\s+(psalms?|psaumes?|psalmi|psalmul)(?:\s+(?:verse|verset|versetul|v)\s+(\d+))?$/);
    if (revPsalm) {
      cleaned = revPsalm[2] + ' ' + revPsalm[1] + (revPsalm[3] ? (':' + revPsalm[3]) : '');
    }

    const chOfBook = cleaned.match(/^(?:chapter|chapitre|capitolul|ch)?\s*(\d+)(?:\s+(?:chapter|chapitre|capitolul|ch))?(?:\s+(?:verse|verset|versetul|v)\s+(\d+))?\s+(?:of|in|de|d|din)\s+(.+)$/);
    if (chOfBook) {
      cleaned = chOfBook[3].trim() + ' ' + chOfBook[1] + (chOfBook[2] ? (':' + chOfBook[2]) : '');
    }

    // Standardize "chapter X verse Y" -> "X:Y" and "chapter X" -> "X"
    cleaned = cleaned
      .replace(/\s+(?:chapter|chapitre|capitolul|ch)\s+(\d+)\s+(?:verse|verset|versetul|v)\s+(\d+)\b/g, ' $1:$2')
      .replace(/\s+(?:chapter|chapitre|capitolul|ch)\s+(\d+)\b/g, ' $1')
      .replace(/\s+(\d+)\s+(?:verse|verset|versetul|v)\s+(\d+)\b/g, ' $1:$2')
      .replace(/\s+/g, ' ')
      .trim();

    // Handle common spoken book plurals/variants ("revelations" -> "revelation", "proverb" -> "proverbs", "song of songs")
    cleaned = cleaned
      .replace(/^revelations\b/, 'revelation')
      .replace(/^proverb\b/, 'proverbs')
      .replace(/^acts of the apostles\b/, 'acts')
      .replace(/^gospel of\s+/, '')
      .replace(/^book of\s+/, '');

    // 3. Try exact scripture reference (Book + Chapter [+ optional Verse]) via BibleAPI
    const API = global.BibleAPI;
    if (API && typeof API.parseScriptureReference === 'function') {
      const ref = API.parseScriptureReference(cleaned);
      if (ref) {
        return {
          type: 'scripture',
          bookId: ref.bookId,
          bookName: ref.bookName,
          chapter: ref.chapter,
          verse: ref.verse || null,
          label: ref.label,
          autoListen: autoListen,
          raw: raw
        };
      }

      // Also check if user spoke just a book name (e.g. "Genesis", "Proverbs", "1 Corinthians")
      if (typeof API.searchBooks === 'function') {
        const books = API.searchBooks(cleaned, 1);
        if (books && books.length > 0) {
          const bk = books[0];
          // Only jump directly to a book if the spoken cleaned text is closely matching a book name (not a full sentence)
          if (cleaned.split(/\s+/).length <= 3) {
            return {
              type: 'scripture',
              bookId: bk.id,
              bookName: bk.name,
              chapter: 1,
              verse: null,
              label: bk.chapters === 1 ? bk.name : (bk.name + ' 1'),
              autoListen: autoListen,
              raw: raw
            };
          }
        }
      }
    }

    // 4. Fallback: search Bible Concordance for genuine words (reject obvious gibberish)
    const looksLikeGibberish = /[a-z]\d+[a-z]/i.test(cleaned) ||
      (/^[a-z0-9]+$/i.test(cleaned) && cleaned.length >= 5 && !/[aeiouy]/i.test(cleaned));
    if (cleaned.length >= 2 && !looksLikeGibberish) {
      return { type: 'search', query: cleaned, raw: raw };
    }
    return { type: 'unknown', raw: raw };
  }

  let activeRec = null;
  let listening = false;

  function getSpeechLang(uiLang) {
    if (uiLang === 'fr') return 'fr-FR';
    if (uiLang === 'ro') return 'ro-RO';
    return 'en-GB';
  }

  function stop() {
    listening = false;
    if (activeRec) {
      try { activeRec.onresult = null; activeRec.onerror = null; activeRec.onend = null; activeRec.abort(); } catch (_e) {}
      activeRec = null;
    }
  }

  function start(opts) {
    const o = opts || {};
    if (!SpeechRec) {
      if (typeof o.onError === 'function') o.onError('unsupported');
      return false;
    }
    stop();

    try {
      const rec = new SpeechRec();
      rec.lang = getSpeechLang(o.lang || 'en');
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      activeRec = rec;
      listening = true;

      let finalTranscript = '';

      rec.onstart = function () {
        if (typeof o.onStart === 'function') o.onStart();
      };

      rec.onresult = function (ev) {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const t = (ev.results[i][0] && ev.results[i][0].transcript) || '';
          if (ev.results[i].isFinal) finalTranscript += t + ' ';
          else interim += t;
        }
        const shown = (finalTranscript + interim).trim();
        if (typeof o.onInterim === 'function') o.onInterim(shown);
        if (finalTranscript.trim()) {
          const transcript = finalTranscript.trim();
          stop();
          if (typeof o.onResult === 'function') o.onResult(transcript, parseCommand(transcript));
        }
      };

      rec.onerror = function (ev) {
        const code = (ev && ev.error) || 'error';
        stop();
        if (typeof o.onError === 'function') o.onError(code);
      };

      rec.onend = function () {
        const wasListening = listening;
        listening = false;
        activeRec = null;
        if (wasListening && !finalTranscript.trim() && typeof o.onEndNoMatch === 'function') {
          o.onEndNoMatch();
        }
      };

      rec.start();
      return true;
    } catch (_err) {
      stop();
      if (typeof o.onError === 'function') o.onError('start-failed');
      return false;
    }
  }

  global.VoiceNav = {
    isSupported: function () { return Boolean(SpeechRec); },
    isListening: function () { return listening; },
    getSpeechLang: getSpeechLang,
    parseCommand: parseCommand,
    start: start,
    stop: stop
  };
})(window);
