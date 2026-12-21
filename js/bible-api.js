/* ============================================================================
   bible-api.js
   Multi-translation built-in Bible text fetcher (100% public domain / open):
     - WEB   (World English Bible — Modern Easy-to-Read English, OT + NT — Default)
     - BBE   (Bible in Basic English — Simple Everyday English, OT + NT)
     - KJV   (King James Version — Classic 1769, OT + NT)
     - ASV   (American Standard Version — Literal 1901, OT + NT)
     - JPS   (Hebrew Bible / Tanakh — JPS 1917 English, OT; WEB fallback for NT)
     - JPS85 (Hebrew Bible / Tanakh — Modern JPS 1985 via Sefaria, OT; WEB fallback for NT)
   Uses Free Use Bible API (bible.helloao.org), Sefaria v3 API (sefaria.org),
   and bible-api.com fallback, with full IndexedDB offline caching.
   ============================================================================ */
(function (global) {
  'use strict';

  const TRANSLATIONS = [
    {
      id: 'WEB',
      group: 'English',
      lang: 'en',
      ttsLang: 'en-US',
      name: 'World English Bible (WEB — Modern)',
      shortName: 'WEB',
      description: 'Clear, modern English—no archaic phrasing (Public Domain • OT & NT)',
      otOnly: false,
      helloaoIds: ['ENGWEBP', 'eng_web', 'WEB'],
      bibleApiId: 'web',
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'BBE',
      group: 'English',
      lang: 'en',
      ttsLang: 'en-US',
      name: 'Bible in Basic English (BBE — Easy Read)',
      shortName: 'BBE',
      description: 'Simple, easy-to-understand everyday English (Public Domain • OT & NT)',
      otOnly: false,
      helloaoIds: ['eng_bbe', 'BBE'],
      bibleApiId: 'bbe',
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'KJV',
      group: 'English',
      lang: 'en',
      ttsLang: 'en-GB',
      name: 'King James Version (KJV — Classic + Audio)',
      shortName: 'KJV',
      description: 'Classic 1769 edition with studio MP3 narration (Public Domain • OT & NT)',
      otOnly: false,
      hasStudioAudio: true,
      helloaoIds: ['eng_kjv', 'KJV'],
      bibleApiId: 'kjv',
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'ASV',
      group: 'English',
      lang: 'en',
      ttsLang: 'en-US',
      name: 'American Standard Version (ASV)',
      shortName: 'ASV',
      description: 'Literal 1901 translation (Public Domain • OT & NT)',
      otOnly: false,
      helloaoIds: ['eng_asv', 'ASV'],
      bibleApiId: 'asv',
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'JPS',
      group: 'Hebrew Bible (English)',
      lang: 'en',
      ttsLang: 'en-US',
      name: 'Hebrew Bible — JPS 1917 (English)',
      shortName: 'JPS 1917',
      description: 'Hebrew Bible / Tanakh translated into English (Public Domain • OT)',
      otOnly: true,
      helloaoIds: ['eng_jps', 'eng_jps1917'],
      bibleApiId: null,
      sefariaVersion: 'english|The Holy Scriptures: A New Translation (JPS 1917)',
      audioFallbackUrlFn: null
    },
    {
      id: 'JPS85',
      group: 'Hebrew Bible (English)',
      lang: 'en',
      ttsLang: 'en-US',
      name: 'Hebrew Bible — Modern JPS (Sefaria)',
      shortName: 'JPS Modern',
      description: 'Contemporary English translation of the Hebrew Tanakh (Sefaria • OT)',
      otOnly: true,
      helloaoIds: [],
      bibleApiId: null,
      sefariaVersion: 'english|JPS, 1985',
      sefariaFallbackAnyEnglish: true,
      audioFallbackUrlFn: null
    },
    {
      id: 'FR_LSG',
      group: 'Français (French)',
      lang: 'fr',
      ttsLang: 'fr-FR',
      name: 'Français — Louis Segond 1910 (LSG)',
      shortName: 'Louis Segond',
      description: 'La Bible Louis Segond 1910 en français — 66 livres (Domaine public • audio intégré)',
      otOnly: false,
      helloaoIds: ['fra_lsg'],
      bibleApiId: null,
      sefariaVersion: null,
      youVersionSlug: '93'
    },
    {
      id: 'FR_DARBY',
      group: 'Français (French)',
      lang: 'fr',
      ttsLang: 'fr-FR',
      name: 'Français — Bible Darby',
      shortName: 'Bible Darby',
      description: 'Traduction littérale J.N. Darby en français — 66 livres (Domaine public • audio intégré)',
      otOnly: false,
      helloaoIds: ['fra_jnd'],
      bibleApiId: null,
      sefariaVersion: null,
      youVersionSlug: '93'
    },
    {
      id: 'RON_COR',
      group: 'Română (Romanian)',
      lang: 'ro',
      ttsLang: 'ro-RO',
      name: 'Română — Biblia Cornilescu (+ Studio Audio)',
      shortName: 'Cornilescu',
      description: 'Biblia Dumitru Cornilescu în limba română cu înregistrare audio completă (66 cărți)',
      otOnly: false,
      hasStudioAudio: true,
      helloaoIds: ['ron_wp'],
      bibleApiId: null,
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'RON_BTF',
      group: 'Română (Romanian)',
      lang: 'ro',
      ttsLang: 'ro-RO',
      name: 'Română — Biblia Traducerea Fidelă (BTF)',
      shortName: 'Română BTF',
      description: 'Traducerea Fidelă în limba română (66 cărți • citire audio pe dispozitiv)',
      otOnly: false,
      helloaoIds: ['ron_btf'],
      bibleApiId: null,
      sefariaVersion: null,
      audioFallbackUrlFn: null
    },
    {
      id: 'TWI_ASA',
      group: 'Ghana (Twi & Éwé)',
      lang: 'tw',
      ttsLang: null,
      name: 'Ghana — Asante Twi (Nkwa Asɛm)',
      shortName: 'Asante Twi',
      description: 'Biblica® Open Asante Twi Contemporary Bible — all 66 books (OT & NT)',
      otOnly: false,
      helloaoIds: ['twi_asa'],
      bibleApiId: null,
      sefariaVersion: null,
      youVersionSlug: 'ASNA'
    },
    {
      id: 'TWI_AKA',
      group: 'Ghana (Twi & Éwé)',
      lang: 'tw',
      ttsLang: null,
      name: 'Ghana — Akuapem Twi (Nkwa Asɛm)',
      shortName: 'Akuapem Twi',
      description: 'Biblica® Open Akuapem Twi Contemporary Bible — all 66 books (OT & NT)',
      otOnly: false,
      helloaoIds: ['twi_aka'],
      bibleApiId: null,
      sefariaVersion: null,
      youVersionSlug: 'AKNA'
    },
    {
      id: 'EWE',
      group: 'Ghana (Twi & Éwé)',
      lang: 'ee',
      ttsLang: null,
      name: 'Ghana — Éwé Bible (Biblica)',
      shortName: 'Éwé',
      description: 'Biblica® Open Éwé Contemporary Bible — all 66 books (OT & NT)',
      otOnly: false,
      helloaoIds: ['ewe_bib'],
      bibleApiId: null,
      sefariaVersion: null,
      youVersionSlug: 'EWERV'
    }
  ];

  const TRANSLATION_MAP = Object.create(null);
  TRANSLATIONS.forEach(function (t) { TRANSLATION_MAP[t.id] = t; });

  const LANGUAGE_OPTIONS = [
    { id: 'en', label: 'English', defaultTr: 'WEB', trIds: ['WEB', 'BBE', 'KJV', 'ASV', 'JPS', 'JPS85'] },
    { id: 'fr', label: 'Français', defaultTr: 'FR_LSG', trIds: ['FR_LSG', 'FR_DARBY'] },
    { id: 'ro', label: 'Română', defaultTr: 'RON_COR', trIds: ['RON_COR', 'RON_BTF'] },
    { id: 'tw_asa', label: 'Asante Twi', defaultTr: 'TWI_ASA', trIds: ['TWI_ASA'] },
    { id: 'tw_aka', label: 'Akuapem Twi', defaultTr: 'TWI_AKA', trIds: ['TWI_AKA'] },
    { id: 'ee', label: 'Éwé', defaultTr: 'EWE', trIds: ['EWE'] }
  ];

  function getLanguageOptionForTranslation(translationId) {
    for (let i = 0; i < LANGUAGE_OPTIONS.length; i++) {
      if (LANGUAGE_OPTIONS[i].trIds.indexOf(translationId) !== -1) {
        return LANGUAGE_OPTIONS[i];
      }
    }
    return LANGUAGE_OPTIONS[0];
  }

  const EXTERNAL_VERSIONS = [
    { code: 'NKJV', name: 'NKJV (BibleGateway)' },
    { code: 'NASB', name: 'NASB (BibleGateway)' },
    { code: 'ESV', name: 'ESV (BibleGateway)' },
    { code: 'NIV', name: 'NIV (BibleGateway)' },
    { code: 'NLT', name: 'NLT (BibleGateway)' }
  ];

  const DB_NAME = 'ChronoBibleCacheDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'chapters';

  let dbPromise = null;
  const memoryCache = new Map();
  const workingHelloaoId = Object.create(null);

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      if (!('indexedDB' in global)) {
        resolve(null);
        return;
      }
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (e) {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
            store.createIndex('translation', 'translation', { unique: false });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (_err) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function makeKey(translationId, bookId, chapter) {
    return translationId + ':' + bookId + ':' + chapter;
  }

  function readFromDB(key) {
    if (memoryCache.has(key)) {
      return Promise.resolve(memoryCache.get(key));
    }
    return openDB().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = function () {
            const val = req.result || null;
            if (val) memoryCache.set(key, val);
            resolve(val);
          };
          req.onerror = function () { resolve(null); };
        } catch (_e) {
          resolve(null);
        }
      });
    });
  }

  function writeToDB(record) {
    memoryCache.set(record.key, record);
    return openDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function getCachedKeys(translationId) {
    return openDB().then(function (db) {
      if (!db) {
        const keys = [];
        memoryCache.forEach(function (val, k) {
          if (!translationId || val.translation === translationId) keys.push(k);
        });
        return keys;
      }
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = translationId
            ? store.index('translation').getAllKeys(translationId)
            : store.getAllKeys();
          req.onsuccess = function () { resolve(req.result || []); };
          req.onerror = function () { resolve([]); };
        } catch (_e) {
          resolve([]);
        }
      });
    });
  }

  function clearCache(translationId) {
    if (translationId) {
      memoryCache.forEach(function (val, k) {
        if (val.translation === translationId) memoryCache.delete(k);
      });
    } else {
      memoryCache.clear();
    }
    return openDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          if (!translationId) {
            store.clear();
          } else {
            const idx = store.index('translation');
            const cursorReq = idx.openKeyCursor(IDBKeyRange.only(translationId));
            cursorReq.onsuccess = function (e) {
              const cursor = e.target.result;
              if (cursor) {
                store.delete(cursor.primaryKey);
                cursor.continue();
              }
            };
          }
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function extractPlainText(contentArr) {
    if (!Array.isArray(contentArr)) return String(contentArr || '').trim();
    const parts = [];
    for (let i = 0; i < contentArr.length; i++) {
      const item = contentArr[i];
      if (typeof item === 'string') {
        parts.push(item);
      } else if (item && typeof item === 'object' && typeof item.text === 'string') {
        parts.push(item.text);
      }
    }
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  // Safely strip Sefaria HTML footnotes/markers & decode entities using inert DOMParser
  // (DOMParser parses in an inert document and NEVER executes scripts or <img onerror> handlers)
  function cleanSefariaVerseHtml(rawHtml) {
    if (typeof rawHtml !== 'string') return '';
    try {
      if (typeof global.DOMParser === 'function') {
        const doc = new global.DOMParser().parseFromString(rawHtml, 'text/html');
        doc.querySelectorAll('script, style, sup.footnote-marker, i.footnote, span.footnote, .footnote').forEach(function (el) {
          el.remove();
        });
        return (doc.body && doc.body.textContent ? doc.body.textContent : '')
          .replace(/\u00A0/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      }
    } catch (_e) {}
    return rawHtml
      .replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/gi, '')
      .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeHelloaoChapter(data, translationId, bookId, chapter) {
    const content = (data && data.chapter && Array.isArray(data.chapter.content))
      ? data.chapter.content
      : [];

    const blocks = [];
    const versesPlain = Object.create(null);
    let currentParagraph = null;

    function flushParagraph() {
      if (currentParagraph && currentParagraph.items.length > 0) {
        blocks.push(currentParagraph);
      }
      currentParagraph = null;
    }

    function ensureParagraph(isPoem) {
      if (!currentParagraph || currentParagraph.isPoem !== Boolean(isPoem)) {
        flushParagraph();
        currentParagraph = { type: 'paragraph', isPoem: Boolean(isPoem), items: [] };
      }
    }

    function cleanSourceText(str) {
      let s = String(str || '');
      if (translationId === 'RON_COR') {
        s = s
          .replace(/,,/g, '„')
          .replace(/``/g, '”')
          .replace(/\s+-([a-zA-ZăâîșțşţĂÂÎȘȚŞŢ])/g, '-$1');
      }
      return s;
    }

    for (let i = 0; i < content.length; i++) {
      const node = content[i];
      if (!node || typeof node !== 'object') continue;

      if (node.type === 'heading') {
        const headingText = cleanSourceText(extractPlainText(node.content));
        if (headingText) {
          flushParagraph();
          blocks.push({ type: 'heading', text: headingText });
        }
      } else if (node.type === 'hebrew_subtitle') {
        const subText = cleanSourceText(extractPlainText(node.content));
        if (subText) {
          flushParagraph();
          blocks.push({ type: 'subtitle', text: subText });
        }
      } else if (node.type === 'line_break') {
        flushParagraph();
      } else if (node.type === 'verse') {
        const vNum = Number(node.number);
        const segs = [];
        const plainChunks = [];
        let hasPoem = false;

        const rawParts = Array.isArray(node.content) ? node.content : [];
        for (let p = 0; p < rawParts.length; p++) {
          const part = rawParts[p];
          if (typeof part === 'string') {
            const cleanPart = cleanSourceText(part);
            if (cleanPart.length > 0) {
              segs.push({ text: cleanPart, wordsOfJesus: false, poem: 0 });
              plainChunks.push(cleanPart);
            }
          } else if (part && typeof part === 'object') {
            if (part.lineBreak) {
              segs.push({ lineBreak: true });
            } else if (typeof part.text === 'string' && part.text.length > 0) {
              const cleanPart = cleanSourceText(part.text);
              const poemLevel = Number(part.poem) || 0;
              if (poemLevel > 0) hasPoem = true;
              segs.push({
                text: cleanPart,
                wordsOfJesus: Boolean(part.wordsOfJesus),
                poem: poemLevel
              });
              plainChunks.push(cleanPart);
            }
          }
        }

        const plain = plainChunks.join(' ').replace(/\s+([,.;:!?’”])/g, '$1').replace(/\s+/g, ' ').trim();
        if (plain) {
          versesPlain[vNum] = plain;
          ensureParagraph(hasPoem);
          currentParagraph.items.push({
            number: vNum,
            segments: segs,
            plain: plain
          });
        }
      }
    }

    flushParagraph();

    // Extract official studio MP3 URL if provided by Free Use Bible API (e.g., Romanian Cornilescu & KJV)
    let audioUrl = null;
    if (data && data.thisChapterAudioLinks && typeof data.thisChapterAudioLinks === 'object') {
      const linkKeys = Object.keys(data.thisChapterAudioLinks);
      for (let k = 0; k < linkKeys.length; k++) {
        const candidateUrl = data.thisChapterAudioLinks[linkKeys[k]];
        if (typeof candidateUrl === 'string' && candidateUrl.startsWith('https://audio.bible.helloao.org/')) {
          audioUrl = candidateUrl;
          break;
        }
      }
    }

    return {
      key: makeKey(translationId, bookId, chapter),
      translation: translationId,
      bookId: bookId,
      chapter: chapter,
      blocks: blocks,
      versesPlain: versesPlain,
      audioUrl: audioUrl,
      schemaVer: 2,
      source: 'Free Use Bible API',
      cachedAt: Date.now()
    };
  }

  function normalizeSefariaChapter(data, translationId, bookId, chapter) {
    let rawVerses = [];
    let versionTitle = 'Sefaria Hebrew Bible';
    if (data && Array.isArray(data.versions) && data.versions.length > 0) {
      const ver = data.versions[0];
      if (ver.versionTitle) versionTitle = ver.versionTitle;
      if (Array.isArray(ver.text)) rawVerses = ver.text;
    } else if (data && Array.isArray(data.text)) {
      rawVerses = data.text;
    }

    const versesPlain = Object.create(null);
    const items = [];
    for (let i = 0; i < rawVerses.length; i++) {
      const raw = rawVerses[i];
      const text = Array.isArray(raw)
        ? raw.map(cleanSefariaVerseHtml).join(' ').trim()
        : cleanSefariaVerseHtml(raw);
      if (!text) continue;
      const vNum = i + 1;
      versesPlain[vNum] = text;
      items.push({
        number: vNum,
        segments: [{ text: text, wordsOfJesus: false, poem: 0 }],
        plain: text
      });
    }

    return {
      key: makeKey(translationId, bookId, chapter),
      translation: translationId,
      bookId: bookId,
      chapter: chapter,
      blocks: items.length > 0 ? [{ type: 'paragraph', isPoem: false, items: items }] : [],
      versesPlain: versesPlain,
      source: versionTitle,
      cachedAt: Date.now()
    };
  }

  function normalizeBibleApiChapter(data, translationId, bookId, chapter) {
    const rawVerses = Array.isArray(data && data.verses) ? data.verses : [];
    const versesPlain = Object.create(null);
    const items = [];

    for (let i = 0; i < rawVerses.length; i++) {
      const v = rawVerses[i];
      const vNum = Number(v.verse);
      const cleanText = String(v.text || '').replace(/\s+/g, ' ').trim();
      if (!cleanText) continue;
      versesPlain[vNum] = cleanText;
      items.push({
        number: vNum,
        segments: [{ text: cleanText, wordsOfJesus: false, poem: 0 }],
        plain: cleanText
      });
    }

    return {
      key: makeKey(translationId, bookId, chapter),
      translation: translationId,
      bookId: bookId,
      chapter: chapter,
      blocks: items.length > 0 ? [{ type: 'paragraph', isPoem: false, items: items }] : [],
      versesPlain: versesPlain,
      source: 'bible-api.com',
      cachedAt: Date.now()
    };
  }

  function fetchWithTimeout(url, timeoutMs, signal) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, timeoutMs || 12000);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        controller.abort();
      } else {
        signal.addEventListener('abort', function () { controller.abort(); }, { once: true });
      }
    }
    return fetch(url, { signal: controller.signal })
      .finally(function () { clearTimeout(timer); });
  }

  async function fetchFromSefaria(tr, bookId, chapter, signal) {
    const sefBook = global.BibleData.SEFARIA_BOOK_MAP && global.BibleData.SEFARIA_BOOK_MAP[bookId];
    if (!sefBook) return null;

    const urls = [];
    if (tr.sefariaVersion) {
      urls.push('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(sefBook) + '.' + chapter + '?version=' + encodeURIComponent(tr.sefariaVersion));
    }
    if (tr.sefariaFallbackAnyEnglish || tr.id === 'JPS') {
      urls.push('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(sefBook) + '.' + chapter + '?version=english');
    }

    for (let i = 0; i < urls.length; i++) {
      try {
        const res = await fetchWithTimeout(urls[i], 12000, signal);
        if (res.ok) {
          const json = await res.json();
          const parsed = normalizeSefariaChapter(json, tr.id, bookId, chapter);
          if (parsed.blocks.length > 0) return parsed;
        }
      } catch (err) {
        if (signal && signal.aborted) throw err;
      }
    }
    return null;
  }

  async function fetchFromNetwork(translationId, bookId, chapter, signal) {
    const tr = TRANSLATION_MAP[translationId] || TRANSLATION_MAP.WEB;
    const book = global.BibleData.BOOK_MAP[bookId];

    // 1. Try Free Use Bible API (helloao.org)
    if (tr.helloaoIds && tr.helloaoIds.length > 0) {
      const candidates = tr.helloaoIds.slice();
      if (workingHelloaoId[tr.id]) {
        const idx = candidates.indexOf(workingHelloaoId[tr.id]);
        if (idx > 0) {
          candidates.splice(idx, 1);
          candidates.unshift(workingHelloaoId[tr.id]);
        }
      }

      for (let i = 0; i < candidates.length; i++) {
        const apiId = candidates[i];
        const url = 'https://bible.helloao.org/api/' + encodeURIComponent(apiId) + '/' + encodeURIComponent(bookId) + '/' + chapter + '.json';
        try {
          const res = await fetchWithTimeout(url, 12000, signal);
          if (res.ok) {
            const json = await res.json();
            const parsed = normalizeHelloaoChapter(json, tr.id, bookId, chapter);
            if (parsed.blocks.length > 0) {
              workingHelloaoId[tr.id] = apiId;
              return parsed;
            }
          }
        } catch (err) {
          if (signal && signal.aborted) throw err;
        }
      }
    }

    // 2. Try Sefaria API for Hebrew Bible (Tanakh) translations
    if (tr.sefariaVersion && book && book.testament === 'OT') {
      const sefParsed = await fetchFromSefaria(tr, bookId, chapter, signal);
      if (sefParsed) return sefParsed;
    }

    // 3. Fallback to bible-api.com if available for this translation
    if (tr.bibleApiId && book) {
      const refQuery = encodeURIComponent(book.name + ' ' + chapter);
      const fallbackUrl = 'https://bible-api.com/' + refQuery + '?translation=' + encodeURIComponent(tr.bibleApiId);
      const res = await fetchWithTimeout(fallbackUrl, 12000, signal);
      if (res.ok) {
        const json = await res.json();
        const parsed = normalizeBibleApiChapter(json, tr.id, bookId, chapter);
        if (parsed.blocks.length > 0) {
          return parsed;
        }
      }
    }

    // 4. Last-resort fallback for JPS85 -> JPS 1917 via helloao
    if (tr.id === 'JPS85' && book && book.testament === 'OT') {
      const jpsFallback = await fetchFromNetwork('JPS', bookId, chapter, signal);
      if (jpsFallback) {
        jpsFallback.key = makeKey(tr.id, bookId, chapter);
        jpsFallback.translation = tr.id;
        return jpsFallback;
      }
    }

    throw new Error('Could not load ' + (book ? book.name : bookId) + ' ' + chapter + ' (' + tr.shortName + '). Check your internet connection or try another translation.');
  }

  async function getChapter(translationId, bookId, chapter, options) {
    const opts = options || {};
    let trId = TRANSLATION_MAP[translationId] ? translationId : 'WEB';
    const trObj = TRANSLATION_MAP[trId];
    const book = global.BibleData.BOOK_MAP[bookId];
    let fallbackNotice = null;

    // Hebrew Bible translations (JPS 1917 / JPS Modern) cover the Old Testament only.
    // For New Testament passages, seamlessly fall back to WEB (modern English) with a clear notice.
    if (trObj && trObj.otOnly && book && book.testament === 'NT') {
      fallbackNotice = trObj.name + ' covers the Hebrew Bible (Old Testament). Displaying World English Bible (WEB) for this New Testament passage.';
      trId = 'WEB';
    }

    const key = makeKey(trId, bookId, chapter);
    const effectiveTrObj = TRANSLATION_MAP[trId];
    let cached = null;

    if (!opts.forceRefresh) {
      cached = await readFromDB(key);
      const needsAudioUpgrade = Boolean(effectiveTrObj && effectiveTrObj.hasStudioAudio && cached && !cached.audioUrl);
      const needsPunctUpgrade = Boolean(trId === 'RON_COR' && cached && cached.schemaVer !== 2);
      if (cached && cached.blocks && cached.blocks.length > 0 && !needsAudioUpgrade && !needsPunctUpgrade) {
        return { data: cached, fromCache: true, effectiveTranslation: trId, fallbackNotice: fallbackNotice };
      }
    }

    try {
      const fresh = await fetchFromNetwork(trId, bookId, chapter, opts.signal);
      await writeToDB(fresh);
      return { data: fresh, fromCache: false, effectiveTranslation: trId, fallbackNotice: fallbackNotice };
    } catch (err) {
      if (opts.signal && opts.signal.aborted) throw err;
      if (cached && cached.blocks && cached.blocks.length > 0) {
        return { data: cached, fromCache: true, effectiveTranslation: trId, fallbackNotice: fallbackNotice };
      }
      throw err;
    }
  }

  async function isChapterCached(translationId, bookId, chapter) {
    const cached = await readFromDB(makeKey(translationId, bookId, chapter));
    return Boolean(cached);
  }

  async function prefetchChapters(translationId, chapterSpecs, onProgress, signal) {
    const trId = TRANSLATION_MAP[translationId] ? translationId : 'WEB';
    const trObj = TRANSLATION_MAP[trId];

    // If an OT-only Hebrew Bible translation is selected, filter out NT chapters when caching that translation
    const specs = trObj && trObj.otOnly
      ? chapterSpecs.filter(function (s) {
          const b = global.BibleData.BOOK_MAP[s.bookId];
          return b && b.testament === 'OT';
        })
      : chapterSpecs;

    const existingKeys = new Set(await getCachedKeys(trId));
    const total = specs.length;
    let completed = 0;
    let downloaded = 0;
    let failed = 0;

    const queue = [];
    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      const key = makeKey(trId, spec.bookId, spec.chapter);
      if (existingKeys.has(key)) {
        completed++;
      } else {
        queue.push(spec);
      }
    }

    if (onProgress) {
      onProgress({ completed: completed, total: total, downloaded: downloaded, failed: failed });
    }

    const concurrency = 4;
    let cursor = 0;

    async function worker() {
      while (cursor < queue.length) {
        if (signal && signal.aborted) return;
        const item = queue[cursor++];
        try {
          await getChapter(trId, item.bookId, item.chapter, { signal: signal });
          downloaded++;
        } catch (err) {
          if (signal && signal.aborted) return;
          failed++;
        }
        completed++;
        if (onProgress) {
          onProgress({ completed: completed, total: total, downloaded: downloaded, failed: failed });
        }
      }
    }

    const workers = [];
    for (let w = 0; w < Math.min(concurrency, queue.length); w++) {
      workers.push(worker());
    }
    await Promise.all(workers);

    return { completed: completed, total: total, downloaded: downloaded, failed: failed, aborted: Boolean(signal && signal.aborted) };
  }

  function getBibleGatewayUrl(referenceText, versionCode) {
    return 'https://www.biblegateway.com/passage/?search=' +
      encodeURIComponent(referenceText) +
      '&version=' + encodeURIComponent(versionCode || 'NKJV');
  }

  function getYouVersionUrl(bookId, chapter, slug) {
    if (slug) {
      return 'https://www.bible.com/bible/' + encodeURIComponent(slug) + '/' + encodeURIComponent(bookId) + '.' + chapter;
    }
    return 'https://www.bible.com/bible/114/' + encodeURIComponent(bookId) + '.' + chapter + '.NKJV';
  }

  function getBlueLetterBibleSearchUrl(query, translationId) {
    const tr = (translationId === 'ASV') ? 'ASV' : 'KJV';
    return 'https://www.blueletterbible.org/search/search.cfm?Criteria=' +
      encodeURIComponent(query || '') + '&t=' + encodeURIComponent(tr);
  }

  // ---- Bible Concordance Engine (Whole-Bible Online Search + Offline Cache Fallback) ----
  const BOLLS_SLUG_MAP = {
    WEB: 'WEB',
    BBE: 'WEB',
    KJV: 'KJV',
    ASV: 'ASV',
    JPS: 'WEB',
    JPS85: 'WEB',
    FR_LSG: 'FRLSG',
    FR_DARBY: 'FRDBY',
    RON_COR: 'VDCL',
    RON_BTF: 'VDCL',
    TWI_ASA: null,
    TWI_AKA: null,
    EWE: null
  };

  function cleanBollsHtml(raw) {
    if (typeof raw !== 'string') return '';
    const stripped = raw
      .replace(/<S>\s*\d+\s*<\/S>/gi, '')
      .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '');
    let text = '';
    try {
      if (typeof global.DOMParser === 'function') {
        const doc = new global.DOMParser().parseFromString(stripped, 'text/html');
        doc.querySelectorAll('script, style').forEach(function (el) { el.remove(); });
        text = (doc.body && doc.body.textContent) ? doc.body.textContent : '';
      } else {
        text = stripped.replace(/<[^>]+>/g, '');
      }
    } catch (_e) {
      text = stripped.replace(/<[^>]+>/g, '');
    }
    return text
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.;:!?’”')\]])/g, '$1')
      .replace(/([(\[‘“])\s+/g, '$1')
      .trim();
  }

  function getBookByCanonNumber(num) {
    const books = global.BibleData.BOOKS;
    for (let i = 0; i < books.length; i++) {
      if (books[i].canonOrder === num) return books[i];
    }
    return null;
  }

  // Multilingual book aliases (French & Romanian -> 3-letter USFM bookId)
  const MULTILINGUAL_BOOK_ALIASES = {
    'genese': 'GEN', 'geneza': 'GEN', 'facerea': 'GEN',
    'exode': 'EXO', 'exodul': 'EXO', 'iesirea': 'EXO',
    'levitique': 'LEV', 'leviticul': 'LEV',
    'nombres': 'NUM', 'numeri': 'NUM',
    'deuteronome': 'DEU', 'deuteronomul': 'DEU',
    'josue': 'JOS', 'iosua': 'JOS',
    'juges': 'JDG', 'judecatori': 'JDG', 'judecatorii': 'JDG',
    'rut': 'RUT',
    '1 rois': '1KI', '2 rois': '2KI', '1 imparati': '1KI', '2 imparati': '2KI',
    '1 chroniques': '1CH', '2 chroniques': '2CH', '1 cronici': '1CH', '2 cronici': '2CH',
    'esdras': 'EZR', 'nehemie': 'NEH', 'neemia': 'NEH', 'estera': 'EST', 'iov': 'JOB',
    'psaume': 'PSA', 'psaumes': 'PSA', 'psalmul': 'PSA', 'psalmii': 'PSA', 'ps': 'PSA',
    'proverbes': 'PRO', 'proverbele': 'PRO', 'pildele': 'PRO', 'pilde': 'PRO',
    'ecclesiaste': 'ECC', 'eclesiastul': 'ECC',
    'cantique': 'SNG', 'cantique des cantiques': 'SNG', 'cantarea': 'SNG', 'cantarea cantarilor': 'SNG',
    'esaie': 'ISA', 'isaia': 'ISA', 'jeremie': 'JER', 'ieremia': 'JER',
    'lamentations': 'LAM', 'plangerile': 'LAM', 'ezechiel': 'EZK',
    'osee': 'HOS', 'osea': 'HOS', 'joel': 'JOL', 'ioel': 'JOL',
    'abdias': 'OBA', 'obadia': 'OBA', 'jonas': 'JON', 'iona': 'JON',
    'michee': 'MIC', 'mica': 'MIC', 'naum': 'NAM', 'habacuc': 'HAB', 'habakuk': 'HAB',
    'sophonie': 'ZEP', 'tefania': 'ZEP', 'aggee': 'HAG', 'hagai': 'HAG',
    'zacharie': 'ZEC', 'zaharia': 'ZEC', 'malachie': 'MAL', 'maleahi': 'MAL',
    'matthieu': 'MAT', 'matei': 'MAT', 'marc': 'MRK', 'marcu': 'MRK',
    'luc': 'LUK', 'luca': 'LUK', 'jean': 'JHN', 'ioan': 'JHN', 'jn': 'JHN',
    'actes': 'ACT', 'fapte': 'ACT', 'faptele': 'ACT', 'faptele apostolilor': 'ACT',
    'romains': 'ROM', 'romani': 'ROM',
    '1 corinthiens': '1CO', '2 corinthiens': '2CO', '1 corinteni': '1CO', '2 corinteni': '2CO',
    'galates': 'GAL', 'galateni': 'GAL', 'ephesiens': 'EPH', 'efeseni': 'EPH',
    'philippiens': 'PHP', 'filipeni': 'PHP', 'colossiens': 'COL', 'coloseni': 'COL',
    '1 thessaloniciens': '1TH', '2 thessaloniciens': '2TH', '1 tesaloniceni': '1TH', '2 tesaloniceni': '2TH',
    '1 timothee': '1TI', '2 timothee': '2TI', '1 timotei': '1TI', '2 timotei': '2TI',
    'tite': 'TIT', 'tit': 'TIT', 'philemon': 'PHM', 'filimon': 'PHM',
    'hebreux': 'HEB', 'evrei': 'HEB', 'jacques': 'JAS', 'iacov': 'JAS',
    '1 pierre': '1PE', '2 pierre': '2PE', '1 petru': '1PE', '2 petru': '2PE',
    '1 jean': '1JN', '2 jean': '2JN', '3 jean': '3JN', '1 ioan': '1JN', '2 ioan': '2JN', '3 ioan': '3JN',
    'iuda': 'JUD', 'apocalypse': 'REV', 'apocalipsa': 'REV'
  };

  function foldDiacritics(str) {
    try {
      return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    } catch (_e) {
      return String(str || '').toLowerCase();
    }
  }

  // Parse direct references in English, French, or Romanian (e.g., "John 3:16", "1Cor 13", "Jean 3:16", "Ioan 3:16", "Psalmul 23")
  function parseScriptureReference(rawInput) {
    const s = String(rawInput || '').trim().replace(/^([1-3])([A-Za-z\u00C0-\u024F])/, '$1 $2');
    const m = s.match(/^([1-3]?\s*[^\d:]+?)\s+(\d+)(?::(\d+))?$/);
    if (!m) return null;
    const rawBook = foldDiacritics(m[1]).replace(/\./g, '').replace(/\s+/g, ' ').trim();
    const ch = Number(m[2]);
    const vs = m[3] ? Number(m[3]) : null;
    if (!rawBook || !ch || ch < 1) return null;

    const books = global.BibleData.BOOKS;
    let matched = null;
    if (MULTILINGUAL_BOOK_ALIASES[rawBook]) {
      matched = global.BibleData.BOOK_MAP[MULTILINGUAL_BOOK_ALIASES[rawBook]] || null;
    }
    if (!matched) {
      for (let i = 0; i < books.length; i++) {
        const b = books[i];
        const n = b.name.toLowerCase();
        const ab = b.abbr.toLowerCase();
        if (n === rawBook || ab === rawBook || n.replace(/^psalms$/, 'psalm') === rawBook || n.replace(/^song of solomon$/, 'song of songs') === rawBook) {
          matched = b;
          break;
        }
      }
    }
    if (!matched && rawBook.length >= 2) {
      const aliasKeys = Object.keys(MULTILINGUAL_BOOK_ALIASES);
      for (let a = 0; a < aliasKeys.length; a++) {
        if (aliasKeys[a].startsWith(rawBook)) {
          matched = global.BibleData.BOOK_MAP[MULTILINGUAL_BOOK_ALIASES[aliasKeys[a]]] || null;
          if (matched) break;
        }
      }
    }
    if (!matched && rawBook.length >= 2) {
      for (let i = 0; i < books.length; i++) {
        const b = books[i];
        if (b.name.toLowerCase().startsWith(rawBook) || b.abbr.toLowerCase().startsWith(rawBook)) {
          matched = b;
          break;
        }
      }
    }
    if (!matched || ch > matched.chapters) return null;
    return {
      bookId: matched.id,
      bookName: matched.name,
      chapter: ch,
      verse: vs,
      label: matched.name + ' ' + ch + (vs ? ':' + vs : '')
    };
  }

  // Search books by English name, abbreviation, or French/Romanian alias
  function searchBooks(rawInput, limit) {
    const raw = String(rawInput || '').trim().replace(/^([1-3])([A-Za-z\u00C0-\u024F])/, '$1 $2');
    const q = foldDiacritics(raw).replace(/\./g, '').replace(/\s+/g, ' ').trim();
    if (!q) return [];

    // Strip any trailing chapter[:verse] digits when matching book names
    const bookOnly = q.replace(/\s+\d+(?::\d+)?$/, '').trim();
    if (!bookOnly) return [];

    const scoreById = Object.create(null);
    function bump(bookId, score) {
      if (!scoreById[bookId] || score > scoreById[bookId]) {
        scoreById[bookId] = score;
      }
    }

    function hasWordPrefix(text, prefix) {
      const words = text.split(/\s+/);
      for (let w = 0; w < words.length; w++) {
        if (words[w].startsWith(prefix)) return true;
      }
      return false;
    }

    const canon = global.BibleData.getBooksCanonical();
    for (let i = 0; i < canon.length; i++) {
      const b = canon[i];
      const name = b.name.toLowerCase();
      const abbr = b.abbr.toLowerCase();
      const singular = name.replace(/^psalms$/, 'psalm');
      if (name === bookOnly || abbr === bookOnly || singular === bookOnly) {
        bump(b.id, 100);
      } else if (name.startsWith(bookOnly) || abbr.startsWith(bookOnly) || singular.startsWith(bookOnly)) {
        bump(b.id, 85);
      } else if (bookOnly.length >= 2 && (hasWordPrefix(name, bookOnly) || hasWordPrefix(abbr, bookOnly))) {
        bump(b.id, 65);
      }
    }

    const aliasKeys = Object.keys(MULTILINGUAL_BOOK_ALIASES);
    for (let i = 0; i < aliasKeys.length; i++) {
      const ak = aliasKeys[i];
      const bId = MULTILINGUAL_BOOK_ALIASES[ak];
      if (ak === bookOnly) bump(bId, 98);
      else if (ak.startsWith(bookOnly)) bump(bId, 82);
      else if (bookOnly.length >= 3 && hasWordPrefix(ak, bookOnly)) bump(bId, 60);
    }

    const results = Object.keys(scoreById)
      .map(function (id) { return { book: global.BibleData.BOOK_MAP[id], score: scoreById[id] }; })
      .filter(function (x) { return Boolean(x.book); })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.book.canonOrder - b.book.canonOrder;
      })
      .map(function (x) { return x.book; });

    return results.slice(0, limit || 8);
  }

  async function searchLocalCache(query, options) {
    const opts = options || {};
    const q = String(query || '').trim();
    const trId = TRANSLATION_MAP[opts.translation] ? opts.translation : 'WEB';
    const scope = opts.scope || 'all';
    const matchWhole = opts.matchWhole !== false;

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let rx;
    if (matchWhole) {
      try {
        rx = new RegExp('(?:^|[^\\p{L}\\p{N}_])' + escaped + '(?:$|[^\\p{L}\\p{N}_])', 'iu');
      } catch (_rxErr) {
        rx = new RegExp('\\b' + escaped + '\\b', 'i');
      }
    } else {
      rx = new RegExp(escaped, 'i');
    }

    const records = await openDB().then(function (db) {
      if (!db) {
        const arr = [];
        memoryCache.forEach(function (v) { if (v.translation === trId) arr.push(v); });
        return arr;
      }
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).index('translation').getAll(trId);
          req.onsuccess = function () { resolve(req.result || []); };
          req.onerror = function () { resolve([]); };
        } catch (_e) { resolve([]); }
      });
    });

    const matches = [];
    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const book = global.BibleData.BOOK_MAP[rec.bookId];
      if (!book) continue;
      if (scope === 'ot' && book.testament !== 'OT') continue;
      if (scope === 'nt' && book.testament !== 'NT') continue;
      if (scope !== 'all' && scope !== 'ot' && scope !== 'nt' && book.id !== scope) continue;

      const vp = rec.versesPlain || {};
      const vNums = Object.keys(vp).map(Number).sort(function (a, b) { return a - b; });
      for (let k = 0; k < vNums.length; k++) {
        const vn = vNums[k];
        const txt = vp[vn];
        if (txt && rx.test(txt)) {
          matches.push({
            bookId: book.id,
            bookName: book.name,
            canonOrder: book.canonOrder,
            testament: book.testament,
            chapter: rec.chapter,
            verse: vn,
            text: txt
          });
        }
      }
    }

    matches.sort(function (a, b) {
      return (a.canonOrder - b.canonOrder) || (a.chapter - b.chapter) || (a.verse - b.verse);
    });

    return {
      query: q,
      translation: trId,
      total: matches.length,
      exactMatches: matches.length,
      results: matches.slice(0, opts.limit || 60),
      hasMore: matches.length > (opts.limit || 60),
      fromOfflineCache: true,
      searchedChapters: records.length,
      note: 'Offline concordance search across ' + records.length + ' cached chapter' + (records.length === 1 ? '' : 's') + ' (' + trId + ').'
    };
  }

  async function searchConcordance(query, options) {
    const opts = options || {};
    const q = String(query || '').trim();
    if (q.length < 2) {
      return { query: q, total: 0, exactMatches: 0, results: [], hasMore: false, fromOfflineCache: false };
    }

    const reqTr = TRANSLATION_MAP[opts.translation] ? opts.translation : 'WEB';
    const isJps = reqTr === 'JPS' || reqTr === 'JPS85';
    const isBbe = reqTr === 'BBE';
    const isGhana = reqTr === 'TWI_ASA' || reqTr === 'TWI_AKA' || reqTr === 'EWE';
    const bollsSlug = BOLLS_SLUG_MAP[reqTr];
    const matchWhole = opts.matchWhole !== false;
    const page = Number(opts.page) || 1;
    const limit = Number(opts.limit) || 50;

    // For Ghanaian translations (Twi/Ewe), search cached local chapters first if available;
    // if none cached yet, search English WEB concordance with a helpful note explaining how to enable native offline search.
    if (isGhana) {
      const localRes = await searchLocalCache(q, {
        translation: reqTr,
        scope: opts.scope || 'all',
        matchWhole: matchWhole,
        limit: limit
      });
      if (localRes.searchedChapters > 0 && localRes.results.length > 0) {
        localRes.note = 'Searched ' + localRes.searchedChapters + ' cached ' + TRANSLATION_MAP[reqTr].shortName + ' chapter(s) on your device. Download full ' + TRANSLATION_MAP[reqTr].shortName + ' under Phone & Offline to search all 1,189 chapters in this language!';
        return localRes;
      }
    }

    const effectiveBollsSlug = bollsSlug || 'WEB';
    const scope = isJps && opts.scope === 'all' ? 'ot' : (opts.scope || 'all');

    let url = 'https://bolls.life/v2/find/' + encodeURIComponent(effectiveBollsSlug) +
      '?search=' + encodeURIComponent(q) +
      '&match_case=false' +
      '&match_whole=' + (matchWhole ? 'true' : 'false') +
      '&page=' + page +
      '&limit=' + limit;

    if (scope === 'ot') {
      url += '&book=ot';
    } else if (scope === 'nt') {
      url += '&book=nt';
    } else if (scope !== 'all') {
      const bObj = global.BibleData.BOOK_MAP[scope];
      if (bObj && bObj.canonOrder) {
        url += '&book=' + bObj.canonOrder;
      }
    }

    try {
      const res = await fetchWithTimeout(url, 12000, opts.signal);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const rawResults = Array.isArray(data && data.results) ? data.results : [];

      let wholeRx = null;
      if (matchWhole) {
        const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        try {
          wholeRx = new RegExp('(^|[^\\p{L}\\p{N}])' + escQ + '($|[^\\p{L}\\p{N}])', 'iu');
        } catch (_rxErr) {
          wholeRx = new RegExp('(^|[^A-Za-z0-9\\u00C0-\\u024F])' + escQ + '($|[^A-Za-z0-9\\u00C0-\\u024F])', 'i');
        }
      }

      const results = [];
      let filteredOut = 0;
      for (let i = 0; i < rawResults.length; i++) {
        const item = rawResults[i];
        const book = getBookByCanonNumber(Number(item.book));
        if (!book) continue;
        const cleanText = cleanBollsHtml(item.text);
        if (wholeRx && !wholeRx.test(cleanText)) {
          filteredOut++;
          continue;
        }
        results.push({
          bookId: book.id,
          bookName: book.name,
          canonOrder: book.canonOrder,
          testament: book.testament,
          chapter: Number(item.chapter),
          verse: Number(item.verse),
          text: cleanText
        });
      }

      const rawTotal = Number(data && data.total) || results.length;
      const isFinalServerPage = rawResults.length < limit;
      const total = (filteredOut > 0 && isFinalServerPage && page === 1) ? results.length : rawTotal;
      const exactMatches = Number(data && data.exact_matches) || total;

      const concLabelMap = {
        VDCL: 'Română Cornilescu',
        FRLSG: 'Français Louis Segond',
        FRDBY: 'Français Darby'
      };
      return {
        query: q,
        translation: concLabelMap[effectiveBollsSlug] || effectiveBollsSlug,
        total: total,
        exactMatches: exactMatches,
        page: page,
        limit: limit,
        results: results,
        hasMore: !isFinalServerPage && (page * limit) < rawTotal,
        fromOfflineCache: false,
        note: isJps
          ? 'Searching Old Testament concordance via World English Bible (tap any verse to read it in your selected Hebrew Bible translation).'
          : (isBbe
              ? 'Searching concordance via World English Bible (tap any verse to open it in BBE).'
              : (isGhana
                  ? 'Online search uses English keywords (tap any verse to read it in ' + TRANSLATION_MAP[reqTr].shortName + '). Tip: Download ' + TRANSLATION_MAP[reqTr].shortName + ' in Phone & Offline to search native ' + TRANSLATION_MAP[reqTr].shortName + ' words offline!'
                  : null))
      };
    } catch (err) {
      if (opts.signal && opts.signal.aborted) throw err;
      // Offline / network fallback: search all locally cached chapters in IndexedDB
      const localRes = await searchLocalCache(q, {
        translation: reqTr,
        scope: opts.scope || 'all',
        matchWhole: matchWhole,
        limit: limit
      });
      if (localRes.searchedChapters > 0) {
        return localRes;
      }
      throw new Error('Could not reach the online concordance search. Connect to the internet (or cache chapters offline in Phone & Offline to enable offline concordance search).');
    }
  }

  global.BibleAPI = {
    TRANSLATIONS: TRANSLATIONS,
    TRANSLATION_MAP: TRANSLATION_MAP,
    LANGUAGE_OPTIONS: LANGUAGE_OPTIONS,
    getLanguageOptionForTranslation: getLanguageOptionForTranslation,
    EXTERNAL_VERSIONS: EXTERNAL_VERSIONS,
    getChapter: getChapter,
    isChapterCached: isChapterCached,
    getCachedKeys: getCachedKeys,
    clearCache: clearCache,
    prefetchChapters: prefetchChapters,
    searchConcordance: searchConcordance,
    searchLocalCache: searchLocalCache,
    parseScriptureReference: parseScriptureReference,
    searchBooks: searchBooks,
    getBibleGatewayUrl: getBibleGatewayUrl,
    getYouVersionUrl: getYouVersionUrl,
    getBlueLetterBibleSearchUrl: getBlueLetterBibleSearchUrl
  };
})(window);
