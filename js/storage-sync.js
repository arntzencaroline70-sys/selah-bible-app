/* ============================================================================
   storage-sync.js
   LocalStorage persistence + LWW-Map CRDT merge + automatic local Wi-Fi PC
   server sync (/api/progress) + Portable Sync Code & JSON export/import.
   ============================================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'chrono_bible_state_v1';

  function defaultSettings() {
    return {
      planId: 'daily-chrono',
      translation: 'WEB',
      theme: 'parchment',
      fontSize: 19,
      lineHeight: 1.82,
      showVerseNumbers: true,
      redLetter: true,
      externalVersion: 'NKJV',
      welcomeDismissed: false,
      defaultsConfirmed: false,
      speechRate: 1.0,
      speechVoiceURI: '',
      autoPlayNext: true,
      kidsAgeGroup: 'growing',
      uiLang: 'auto',
      largeUi: false,
      simpleMode: false,
      kidsSafeMode: false,
      updatedAt: 0
    };
  }

  function createEmptyState() {
    return {
      version: 1,
      updatedAt: 0,
      planYear: new Date().getFullYear(),
      chapterChanges: Object.create(null), // { "GEN:1": { done: true, ts: 12345 } }
      kidsStories: Object.create(null),    // { "story-creation": { done: true, ts: 12345 } }
      highlights: Object.create(null),     // { "GEN:1:1": { color: "gold" | null, ts: 12345 } }
      bookmarks: Object.create(null),      // { "GEN:1:1": { active: true, bookId, chapter, verse, snippet, ts } }
      notes: Object.create(null),          // { "GEN:1:1": { text: "...", bookId, chapter, verse, ts } }
      settings: defaultSettings()
    };
  }

  const ALLOWED_HIGHLIGHTS = { gold: true, sage: true, sky: true, rose: true };
  const ALLOWED_THEMES = { parchment: true, sepia: true, night: true };
  const VALID_UNIT_KEY_RX = /^[A-Z0-9]{2,4}:\d+(?::\d+-\d+)?$/;
  const VALID_STORY_KEY_RX = /^[a-z0-9-]{3,48}$/;
  const VALID_VERSE_KEY_RX = /^[A-Z0-9]{2,4}:\d+:\d+$/;
  const VALID_BOOK_ID_RX = /^[A-Z0-9]{2,4}$/;
  const FORBIDDEN_KEYS = { __proto__: true, constructor: true, prototype: true };

  function isSafeKey(k, rx) {
    return typeof k === 'string' && !FORBIDDEN_KEYS[k] && rx.test(k);
  }

  function sanitizeHighlightColor(color) {
    return (typeof color === 'string' && ALLOWED_HIGHLIGHTS[color]) ? color : null;
  }

  function sanitizeSettings(rawSettings) {
    const def = defaultSettings();
    if (!rawSettings || typeof rawSettings !== 'object') return def;

    const out = Object.assign({}, def);
    if (typeof rawSettings.planId === 'string' && (!global.ReadingPlan || global.ReadingPlan.PLAN_MAP[rawSettings.planId])) {
      out.planId = rawSettings.planId;
    }
    if (typeof rawSettings.translation === 'string' && (!global.BibleAPI || global.BibleAPI.TRANSLATION_MAP[rawSettings.translation])) {
      out.translation = rawSettings.translation;
    }
    if (typeof rawSettings.theme === 'string' && ALLOWED_THEMES[rawSettings.theme]) {
      out.theme = rawSettings.theme;
    }
    if (rawSettings.fontSize !== undefined) {
      const fs = Number(rawSettings.fontSize);
      if (Number.isFinite(fs)) out.fontSize = Math.max(14, Math.min(28, Math.round(fs)));
    }
    if (rawSettings.lineHeight !== undefined) {
      const lh = Number(rawSettings.lineHeight);
      if (Number.isFinite(lh)) out.lineHeight = Math.max(1.4, Math.min(2.2, lh));
    }
    if (rawSettings.showVerseNumbers !== undefined) out.showVerseNumbers = Boolean(rawSettings.showVerseNumbers);
    if (rawSettings.redLetter !== undefined) out.redLetter = Boolean(rawSettings.redLetter);
    if (typeof rawSettings.externalVersion === 'string' && /^[A-Z0-9]{2,8}$/.test(rawSettings.externalVersion)) {
      out.externalVersion = rawSettings.externalVersion;
    }
    if (rawSettings.welcomeDismissed !== undefined) out.welcomeDismissed = Boolean(rawSettings.welcomeDismissed);
    if (rawSettings.defaultsConfirmed !== undefined) out.defaultsConfirmed = Boolean(rawSettings.defaultsConfirmed);
    if (rawSettings.speechRate !== undefined) {
      const sr = Number(rawSettings.speechRate);
      if (Number.isFinite(sr)) out.speechRate = Math.max(0.6, Math.min(2.0, sr));
    }
    if (typeof rawSettings.speechVoiceURI === 'string') {
      out.speechVoiceURI = rawSettings.speechVoiceURI.slice(0, 200);
    }
    if (rawSettings.autoPlayNext !== undefined) out.autoPlayNext = Boolean(rawSettings.autoPlayNext);
    if (rawSettings.kidsAgeGroup === 'little' || rawSettings.kidsAgeGroup === 'growing') {
      out.kidsAgeGroup = rawSettings.kidsAgeGroup;
    }
    if (rawSettings.uiLang === 'auto' || rawSettings.uiLang === 'en' || rawSettings.uiLang === 'fr' || rawSettings.uiLang === 'ro' || rawSettings.uiLang === 'zh_hk' || rawSettings.uiLang === 'zh_cn' || rawSettings.uiLang === 'tw' || rawSettings.uiLang === 'ee') {
      out.uiLang = rawSettings.uiLang;
    }
    if (rawSettings.largeUi !== undefined) out.largeUi = Boolean(rawSettings.largeUi);
    if (rawSettings.simpleMode !== undefined) out.simpleMode = Boolean(rawSettings.simpleMode);
    if (rawSettings.kidsSafeMode !== undefined) out.kidsSafeMode = Boolean(rawSettings.kidsSafeMode);
    if (rawSettings.updatedAt !== undefined) out.updatedAt = Number(rawSettings.updatedAt) || 0;
    return out;
  }

  function sanitizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    base.updatedAt = Number(raw.updatedAt) || 0;
    base.planYear = Math.max(2000, Math.min(2100, Number(raw.planYear) || new Date().getFullYear()));

    if (raw.chapterChanges && typeof raw.chapterChanges === 'object') {
      let count = 0;
      Object.keys(raw.chapterChanges).forEach(function (k) {
        if (count >= 5000 || !isSafeKey(k, VALID_UNIT_KEY_RX)) return;
        const entry = raw.chapterChanges[k];
        if (entry && typeof entry === 'object') {
          base.chapterChanges[k] = { done: Boolean(entry.done), ts: Number(entry.ts) || 1 };
          count++;
        }
      });
    }
    if (raw.kidsStories && typeof raw.kidsStories === 'object') {
      let count = 0;
      Object.keys(raw.kidsStories).forEach(function (k) {
        if (count >= 100 || !isSafeKey(k, VALID_STORY_KEY_RX)) return;
        const entry = raw.kidsStories[k];
        if (entry && typeof entry === 'object') {
          base.kidsStories[k] = { done: Boolean(entry.done), ts: Number(entry.ts) || 1 };
          count++;
        }
      });
    }
    if (raw.highlights && typeof raw.highlights === 'object') {
      let count = 0;
      Object.keys(raw.highlights).forEach(function (k) {
        if (count >= 5000 || !isSafeKey(k, VALID_VERSE_KEY_RX)) return;
        const entry = raw.highlights[k];
        if (entry && typeof entry === 'object') {
          base.highlights[k] = { color: sanitizeHighlightColor(entry.color), ts: Number(entry.ts) || 1 };
          count++;
        }
      });
    }
    if (raw.bookmarks && typeof raw.bookmarks === 'object') {
      let count = 0;
      Object.keys(raw.bookmarks).forEach(function (k) {
        if (count >= 2000 || !isSafeKey(k, VALID_VERSE_KEY_RX)) return;
        const entry = raw.bookmarks[k];
        if (entry && typeof entry === 'object') {
          const bId = String(entry.bookId || '');
          if (!VALID_BOOK_ID_RX.test(bId)) return;
          base.bookmarks[k] = {
            active: Boolean(entry.active),
            bookId: bId,
            chapter: Math.max(1, Math.min(150, Number(entry.chapter) || 1)),
            verse: Math.max(1, Math.min(200, Number(entry.verse) || 1)),
            snippet: String(entry.snippet || '').slice(0, 200),
            ts: Number(entry.ts) || 1
          };
          count++;
        }
      });
    }
    if (raw.notes && typeof raw.notes === 'object') {
      let count = 0;
      Object.keys(raw.notes).forEach(function (k) {
        if (count >= 2000 || !isSafeKey(k, VALID_VERSE_KEY_RX)) return;
        const entry = raw.notes[k];
        if (entry && typeof entry === 'object') {
          const bId = String(entry.bookId || '');
          if (!VALID_BOOK_ID_RX.test(bId)) return;
          base.notes[k] = {
            text: String(entry.text || '').slice(0, 5000),
            bookId: bId,
            chapter: Math.max(1, Math.min(150, Number(entry.chapter) || 1)),
            verse: Math.max(1, Math.min(200, Number(entry.verse) || 1)),
            ts: Number(entry.ts) || 1
          };
          count++;
        }
      });
    }
    if (raw.settings && typeof raw.settings === 'object') {
      base.settings = sanitizeSettings(raw.settings);
    }
    return base;
  }

  function mergeLwwMap(localMap, remoteMap) {
    const merged = Object.create(null);
    let localChanged = false;
    let remoteNeedsUpdate = false;

    const allKeys = new Set(Object.keys(localMap).concat(Object.keys(remoteMap)));
    allKeys.forEach(function (k) {
      const l = localMap[k];
      const r = remoteMap[k];
      if (l && !r) {
        merged[k] = l;
        remoteNeedsUpdate = true;
      } else if (!l && r) {
        merged[k] = r;
        localChanged = true;
      } else if (l && r) {
        if ((r.ts || 0) > (l.ts || 0)) {
          merged[k] = r;
          localChanged = true;
        } else if ((l.ts || 0) > (r.ts || 0)) {
          merged[k] = l;
          remoteNeedsUpdate = true;
        } else {
          merged[k] = l;
        }
      }
    });

    return { merged: merged, localChanged: localChanged, remoteNeedsUpdate: remoteNeedsUpdate };
  }

  function mergeStates(localRaw, remoteRaw) {
    const local = sanitizeState(localRaw);
    const remote = sanitizeState(remoteRaw);

    const ch = mergeLwwMap(local.chapterChanges, remote.chapterChanges);
    const ks = mergeLwwMap(local.kidsStories, remote.kidsStories);
    const hl = mergeLwwMap(local.highlights, remote.highlights);
    const bm = mergeLwwMap(local.bookmarks, remote.bookmarks);
    const nt = mergeLwwMap(local.notes, remote.notes);

    let settings = local.settings;
    let settingsLocalChanged = false;
    let settingsRemoteNeeds = false;
    if ((remote.settings.updatedAt || 0) > (local.settings.updatedAt || 0)) {
      settings = Object.assign(defaultSettings(), remote.settings);
      settingsLocalChanged = true;
    } else if ((local.settings.updatedAt || 0) > (remote.settings.updatedAt || 0)) {
      settingsRemoteNeeds = true;
    }

    const merged = {
      version: 1,
      updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0),
      planYear: Math.max(local.planYear || 2026, remote.planYear || 2026),
      chapterChanges: ch.merged,
      kidsStories: ks.merged,
      highlights: hl.merged,
      bookmarks: bm.merged,
      notes: nt.merged,
      settings: settings
    };

    return {
      state: merged,
      localChanged: ch.localChanged || ks.localChanged || hl.localChanged || bm.localChanged || nt.localChanged || settingsLocalChanged,
      remoteNeedsUpdate: ch.remoteNeedsUpdate || ks.remoteNeedsUpdate || hl.remoteNeedsUpdate || bm.remoteNeedsUpdate || nt.remoteNeedsUpdate || settingsRemoteNeeds
    };
  }

  let state = loadLocalState();
  let serverAvailable = false;
  let serverInfo = null;
  let lastSyncedAt = 0;
  let pushTimer = null;
  const listeners = [];

  function detectBrowserDefaultTranslation() {
    try {
      const langs = (global.navigator && Array.isArray(global.navigator.languages) && global.navigator.languages.length)
        ? global.navigator.languages
        : [global.navigator && global.navigator.language];
        for (let i = 0; i < langs.length; i++) {
        const code = String(langs[i] || '').toLowerCase();
        if (code.startsWith('fr')) return 'FR_LSG';
        if (code.startsWith('ro')) return 'RON_COR';
        if (code.startsWith('yue') || code.indexOf('zh-hk') === 0 || code.indexOf('zh-mo') === 0 || code.indexOf('zh-tw') === 0 || code.indexOf('zh-hant') === 0) return 'ZH_HK_CUV';
        if (code.startsWith('zh')) return 'ZH_CN_CUV';
        if (code.startsWith('en')) return 'WEB';
      }
    } catch (_e) {}
    return 'WEB';
  }

  function loadLocalState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeState(JSON.parse(raw));
    } catch (_e) {}
    const fresh = createEmptyState();
    fresh.settings.translation = detectBrowserDefaultTranslation();
    return fresh;
  }

  function saveLocalState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {}
  }

  function emit(reason) {
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](state, reason); } catch (_e) {}
    }
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  }

  function canUseHttpApi() {
    if (!global.location) return false;
    // Local PC Wi-Fi sync API runs on http:// (localhost or private LAN IP).
    // Static HTTPS hosts (GitHub Pages, Netlify, Cloudflare Pages) store progress privately per device.
    return global.location.protocol === 'http:';
  }

  function schedulePush() {
    if (!serverAvailable || !canUseHttpApi()) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
      pushToServer();
    }, 350);
  }

  async function pushToServer() {
    if (!canUseHttpApi()) return false;
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
        cache: 'no-store'
      });
      if (res.ok) {
        serverAvailable = true;
        lastSyncedAt = Date.now();
        emit('sync');
        return true;
      }
    } catch (_e) {
      serverAvailable = false;
      emit('sync');
    }
    return false;
  }

  async function syncWithServer() {
    if (!canUseHttpApi()) {
      serverAvailable = false;
      return { synced: false, offline: true };
    }
    try {
      const res = await fetch('/api/progress', { cache: 'no-store' });
      if (!res.ok) {
        serverAvailable = false;
        emit('sync');
        return { synced: false, offline: false };
      }
      serverAvailable = true;
      const remoteData = await res.json();
      const result = mergeStates(state, remoteData);
      if (result.localChanged) {
        state = result.state;
        saveLocalState();
      }
      if (result.remoteNeedsUpdate) {
        await pushToServer();
      } else {
        lastSyncedAt = Date.now();
      }
      emit('sync');
      return { synced: true, localChanged: result.localChanged, remoteUpdated: result.remoteNeedsUpdate };
    } catch (_e) {
      serverAvailable = false;
      emit('sync');
      return { synced: false, offline: true };
    }
  }

  async function fetchServerInfo() {
    if (!canUseHttpApi()) return null;
    try {
      const res = await fetch('/api/server-info', { cache: 'no-store' });
      if (res.ok) {
        serverInfo = await res.json();
        serverAvailable = true;
        return serverInfo;
      }
    } catch (_e) {}
    return null;
  }

  // ---- Domain Mutations ----

  function isChapterDone(unitId) {
    const entry = state.chapterChanges[unitId];
    if (entry) return Boolean(entry.done);
    // Cross-plan bridge: if checking a split NT unit like "MAT:5:1-24", honor whole-chapter completion "MAT:5"
    const parts = String(unitId || '').split(':');
    if (parts.length === 3) {
      const whole = state.chapterChanges[parts[0] + ':' + parts[1]];
      if (whole && whole.done) return true;
    } else if (parts.length === 2) {
      // If checking a whole chapter like "MAT:5" in a straight-through plan, honor completed split units from dual plans
      const dualPlan = global.ReadingPlan.getPlan('daily-chrono');
      const splitUnits = dualPlan.chapterUnitIds[unitId];
      if (splitUnits && splitUnits.length > 1) {
        let allSplitDone = true;
        for (let i = 0; i < splitUnits.length; i++) {
          const sEntry = state.chapterChanges[splitUnits[i]];
          if (!sEntry || !sEntry.done) { allSplitDone = false; break; }
        }
        if (allSplitDone) return true;
      }
    }
    return false;
  }

  function isWholeChapterDone(bookId, chapter) {
    const chKey = bookId + ':' + chapter;
    const units = global.ReadingPlan.getUnitsForChapter(bookId, chapter);
    if (!units || units.length === 0) return isChapterDone(chKey);
    for (let i = 0; i < units.length; i++) {
      if (!isChapterDone(units[i])) return false;
    }
    return true;
  }

  function setWholeChapterDone(bookId, chapter, done) {
    const chKey = bookId + ':' + chapter;
    const units = global.ReadingPlan.getUnitsForChapter(bookId, chapter).slice();
    if (units.indexOf(chKey) === -1) units.push(chKey);
    const dualUnits = global.ReadingPlan.getPlan('daily-chrono').chapterUnitIds[chKey] || [];
    for (let i = 0; i < dualUnits.length; i++) {
      if (units.indexOf(dualUnits[i]) === -1) units.push(dualUnits[i]);
    }
    setChaptersDone(units, done);
  }

  function setChapterDone(chapterId, done) {
    if (!isSafeKey(chapterId, VALID_UNIT_KEY_RX)) return;
    const now = Date.now();
    state.chapterChanges[chapterId] = { done: Boolean(done), ts: now };
    state.updatedAt = now;
    saveLocalState();
    emit('progress');
    schedulePush();
  }

  function setChaptersDone(chapterIds, done) {
    const now = Date.now();
    let changed = false;
    for (let i = 0; i < chapterIds.length; i++) {
      if (!isSafeKey(chapterIds[i], VALID_UNIT_KEY_RX)) continue;
      state.chapterChanges[chapterIds[i]] = { done: Boolean(done), ts: now };
      changed = true;
    }
    if (!changed) return;
    state.updatedAt = now;
    saveLocalState();
    emit('progress');
    schedulePush();
  }

  function isDayComplete(dayObj) {
    if (!dayObj || !dayObj.chapters || dayObj.chapters.length === 0) return false;
    for (let i = 0; i < dayObj.chapters.length; i++) {
      if (!isChapterDone(dayObj.chapters[i].id)) return false;
    }
    return true;
  }

  function getDayCompletionCount(dayObj) {
    if (!dayObj || !dayObj.chapters) return { done: 0, total: 0 };
    let done = 0;
    for (let i = 0; i < dayObj.chapters.length; i++) {
      if (isChapterDone(dayObj.chapters[i].id)) done++;
    }
    return { done: done, total: dayObj.chapters.length };
  }

  function getStats() {
    const plan = global.ReadingPlan;
    const books = plan.planBooks || global.BibleData.BOOKS;
    let completedUnits = 0;
    let completedDays = 0;
    const completedDaySet = new Set();

    for (let i = 0; i < plan.days.length; i++) {
      const day = plan.days[i];
      let dayDone = true;
      for (let c = 0; c < day.chapters.length; c++) {
        if (isChapterDone(day.chapters[c].id)) {
          completedUnits++;
        } else {
          dayDone = false;
        }
      }
      if (dayDone) {
        completedDays++;
        completedDaySet.add(day.dayNumber);
      }
    }

    let completedChapters = 0;
    let completedOtChapters = 0;
    let completedNtChapters = 0;
    if (plan.mode === 'curated') {
      for (let i = 0; i < plan.days.length; i++) {
        const day = plan.days[i];
        for (let c = 0; c < day.chapters.length; c++) {
          const u = day.chapters[c];
          if (isChapterDone(u.id)) {
            completedChapters++;
            if (u.testament === 'OT') completedOtChapters++;
            else completedNtChapters++;
          }
        }
      }
    } else {
      for (let b = 0; b < books.length; b++) {
        const bk = books[b];
        for (let ch = 1; ch <= bk.chapters; ch++) {
          if (isWholeChapterDone(bk.id, ch)) {
            completedChapters++;
            if (bk.testament === 'OT') completedOtChapters++;
            else completedNtChapters++;
          }
        }
      }
    }

    const todayNum = plan.getTodayDayNumber(new Date());
    let streak = 0;
    let cursor = completedDaySet.has(todayNum) ? todayNum : todayNum - 1;
    while (cursor >= 1 && completedDaySet.has(cursor)) {
      streak++;
      cursor--;
    }

    let firstUnreadDay = null;
    for (let d = 1; d <= 365; d++) {
      if (!completedDaySet.has(d)) {
        firstUnreadDay = d;
        break;
      }
    }

    let firstCompletedDay = null;
    for (let d = 1; d <= 365; d++) {
      if (completedDaySet.has(d)) {
        firstCompletedDay = d;
        break;
      }
    }

    // Only count unread catch-up days AFTER the reader's own starting point (never guilt-trip a mid-year starter!)
    let unreadSinceStart = 0;
    let firstUnreadSinceStart = null;
    if (firstCompletedDay !== null && firstCompletedDay < todayNum) {
      for (let d = firstCompletedDay; d < todayNum; d++) {
        if (!completedDaySet.has(d)) {
          unreadSinceStart++;
          if (firstUnreadSinceStart === null) firstUnreadSinceStart = d;
        }
      }
    }

    return {
      completedUnits: completedUnits,
      totalUnits: plan.totalUnits,
      completedChapters: completedChapters,
      completedOtChapters: completedOtChapters,
      completedNtChapters: completedNtChapters,
      otTotalChapters: plan.otChapterCount,
      ntTotalChapters: plan.ntChapterCount,
      totalChapters: plan.totalChapters,
      completedDays: completedDays,
      totalDays: 365,
      percent: Math.round((completedUnits / plan.totalUnits) * 1000) / 10,
      streak: streak,
      todayDayNumber: todayNum,
      firstCompletedDay: firstCompletedDay,
      firstUnreadDay: firstUnreadSinceStart || firstUnreadDay,
      unreadBeforeToday: unreadSinceStart,
      completedDaySet: completedDaySet
    };
  }

  function isKidsStoryDone(storyId) {
    const entry = state.kidsStories && state.kidsStories[storyId];
    return Boolean(entry && entry.done);
  }

  function setKidsStoryDone(storyId, done) {
    if (!isSafeKey(storyId, VALID_STORY_KEY_RX)) return;
    const now = Date.now();
    state.kidsStories[storyId] = { done: Boolean(done), ts: now };
    state.updatedAt = now;
    saveLocalState();
    emit('kids');
    schedulePush();
  }

  function setHighlight(verseKey, color) {
    if (!isSafeKey(verseKey, VALID_VERSE_KEY_RX)) return;
    const now = Date.now();
    state.highlights[verseKey] = { color: sanitizeHighlightColor(color), ts: now };
    state.updatedAt = now;
    saveLocalState();
    emit('annotation');
    schedulePush();
  }

  function getHighlight(verseKey) {
    const h = state.highlights[verseKey];
    return h ? sanitizeHighlightColor(h.color) : null;
  }

  function toggleBookmark(verseKey, meta) {
    if (!isSafeKey(verseKey, VALID_VERSE_KEY_RX)) return false;
    const bId = String((meta && meta.bookId) || '');
    if (!VALID_BOOK_ID_RX.test(bId)) return false;
    const now = Date.now();
    const existing = state.bookmarks[verseKey];
    const nextActive = !(existing && existing.active);
    state.bookmarks[verseKey] = {
      active: nextActive,
      bookId: bId,
      chapter: Math.max(1, Math.min(150, Number(meta.chapter) || 1)),
      verse: Math.max(1, Math.min(200, Number(meta.verse) || 1)),
      snippet: String(meta.snippet || '').slice(0, 180),
      ts: now
    };
    state.updatedAt = now;
    saveLocalState();
    emit('annotation');
    schedulePush();
    return nextActive;
  }

  function isBookmarked(verseKey) {
    const b = state.bookmarks[verseKey];
    return Boolean(b && b.active);
  }

  function saveNote(verseKey, text, meta) {
    if (!isSafeKey(verseKey, VALID_VERSE_KEY_RX)) return;
    const bId = String((meta && meta.bookId) || '');
    if (!VALID_BOOK_ID_RX.test(bId)) return;
    const now = Date.now();
    state.notes[verseKey] = {
      text: String(text || '').trim().slice(0, 5000),
      bookId: bId,
      chapter: Math.max(1, Math.min(150, Number(meta.chapter) || 1)),
      verse: Math.max(1, Math.min(200, Number(meta.verse) || 1)),
      ts: now
    };
    state.updatedAt = now;
    saveLocalState();
    emit('annotation');
    schedulePush();
  }

  function getNote(verseKey) {
    const n = state.notes[verseKey];
    return n && n.text ? n : null;
  }

  function updateSettings(partial) {
    const now = Date.now();
    state.settings = sanitizeSettings(Object.assign({}, state.settings, partial, { updatedAt: now }));
    state.updatedAt = now;
    saveLocalState();
    emit('settings');
    schedulePush();
  }

  function resetProgress() {
    const now = Date.now();
    Object.keys(state.chapterChanges).forEach(function (k) {
      state.chapterChanges[k] = { done: false, ts: now };
    });
    state.updatedAt = now;
    saveLocalState();
    emit('progress');
    schedulePush();
  }

  // ---- Portable Sync Code & JSON Export / Import ----

  function encodeSyncCode() {
    const compact = {
      v: 1,
      u: state.updatedAt,
      c: Object.keys(state.chapterChanges).filter(function (k) { return state.chapterChanges[k].done; }),
      k: Object.keys(state.kidsStories).filter(function (id) { return state.kidsStories[id].done; }),
      h: {},
      b: {},
      n: {}
    };
    Object.keys(state.highlights).forEach(function (k) {
      if (state.highlights[k].color) compact.h[k] = state.highlights[k].color;
    });
    Object.keys(state.bookmarks).forEach(function (k) {
      if (state.bookmarks[k].active) compact.b[k] = state.bookmarks[k];
    });
    Object.keys(state.notes).forEach(function (k) {
      if (state.notes[k].text) compact.n[k] = state.notes[k];
    });
    const jsonStr = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'SELAH1-' + btoa(bin);
  }

  function importSyncCode(code) {
    const trimmed = String(code || '').trim();
    if (trimmed.length > 512000) {
      throw new Error('Sync code is too large.');
    }
    let payloadB64 = '';
    if (trimmed.startsWith('SELAH1-')) {
      payloadB64 = trimmed.slice(7);
    } else if (trimmed.startsWith('CB1-')) {
      payloadB64 = trimmed.slice(4);
    } else {
      throw new Error('Invalid sync code format. It should begin with SELAH1-.');
    }
    let compact;
    try {
      const bin = atob(payloadB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const jsonStr = new TextDecoder().decode(bytes);
      compact = JSON.parse(jsonStr);
    } catch (_decodeErr) {
      throw new Error('Invalid or corrupted sync code. Please copy the full code and try again.');
    }
    if (!compact || typeof compact !== 'object' || Array.isArray(compact)) {
      throw new Error('Invalid or corrupted sync code. Please copy the full code and try again.');
    }

    const now = Date.now();
    const incoming = createEmptyState();
    incoming.updatedAt = Math.max(now, Number(compact.u) || now);

    let validChapterCount = 0;
    if (Array.isArray(compact.c)) {
      compact.c.forEach(function (chId) {
        if (isSafeKey(chId, VALID_UNIT_KEY_RX)) {
          incoming.chapterChanges[chId] = { done: true, ts: now };
          validChapterCount++;
        }
      });
    }
    let validStoryCount = 0;
    if (Array.isArray(compact.k)) {
      compact.k.forEach(function (storyId) {
        if (isSafeKey(storyId, VALID_STORY_KEY_RX)) {
          incoming.kidsStories[storyId] = { done: true, ts: now };
          validStoryCount++;
        }
      });
    }
    if (compact.h && typeof compact.h === 'object') {
      Object.keys(compact.h).forEach(function (k) {
        const cleanColor = sanitizeHighlightColor(compact.h[k]);
        if (isSafeKey(k, VALID_VERSE_KEY_RX) && cleanColor) {
          incoming.highlights[k] = { color: cleanColor, ts: now };
        }
      });
    }
    if (compact.b && typeof compact.b === 'object') {
      Object.keys(compact.b).forEach(function (k) {
        if (isSafeKey(k, VALID_VERSE_KEY_RX) && compact.b[k] && typeof compact.b[k] === 'object') {
          incoming.bookmarks[k] = Object.assign({}, compact.b[k], { active: true, ts: now });
        }
      });
    }
    if (compact.n && typeof compact.n === 'object') {
      Object.keys(compact.n).forEach(function (k) {
        if (isSafeKey(k, VALID_VERSE_KEY_RX) && compact.n[k] && typeof compact.n[k] === 'object') {
          incoming.notes[k] = Object.assign({}, compact.n[k], { ts: now });
        }
      });
    }

    const res = mergeStates(state, incoming);
    state = res.state;
    saveLocalState();
    emit('import');
    schedulePush();
    return { mergedChapters: validChapterCount, mergedStories: validStoryCount };
  }

  function exportJsonBackup() {
    return JSON.stringify(state, null, 2);
  }

  function importJsonBackup(jsonText) {
    if (typeof jsonText !== 'string' || jsonText.length > 2 * 1024 * 1024) {
      throw new Error('Backup file is too large (max 2 MB).');
    }
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid Selah backup file.');
    }
    const res = mergeStates(state, parsed);
    state = res.state;
    saveLocalState();
    emit('import');
    schedulePush();
    return getStats();
  }

  global.StorageSync = {
    getState: function () { return state; },
    getSettings: function () { return state.settings; },
    isServerAvailable: function () { return serverAvailable; },
    getServerInfo: function () { return serverInfo; },
    getLastSyncedAt: function () { return lastSyncedAt; },
    subscribe: subscribe,
    syncWithServer: syncWithServer,
    fetchServerInfo: fetchServerInfo,
    isChapterDone: isChapterDone,
    isWholeChapterDone: isWholeChapterDone,
    setWholeChapterDone: setWholeChapterDone,
    setChapterDone: setChapterDone,
    setChaptersDone: setChaptersDone,
    isDayComplete: isDayComplete,
    getDayCompletionCount: getDayCompletionCount,
    getStats: getStats,
    isKidsStoryDone: isKidsStoryDone,
    setKidsStoryDone: setKidsStoryDone,
    setHighlight: setHighlight,
    getHighlight: getHighlight,
    toggleBookmark: toggleBookmark,
    isBookmarked: isBookmarked,
    saveNote: saveNote,
    getNote: getNote,
    updateSettings: updateSettings,
    resetProgress: resetProgress,
    encodeSyncCode: encodeSyncCode,
    importSyncCode: importSyncCode,
    exportJsonBackup: exportJsonBackup,
    importJsonBackup: importJsonBackup
  };
})(window);
