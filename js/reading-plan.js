/* ============================================================================
   reading-plan.js
   Multi-Plan Jan 1 – Dec 31 (365-day) Bible Reading Engine supporting 5 plans:
     1. daily-chrono       — Daily Chronological OT + Daily NT (Default)
     2. daily-canonical    — Daily Standard OT (Genesis–Malachi) + Daily NT
     3. straight-chrono    — Straight Through: Chronological OT (Jan–Sep) → NT (Oct–Dec)
     4. straight-canonical — Straight Through: Genesis → Revelation (Jan–Dec)
     5. tanakh             — Hebrew Bible / Tanakh (Torah → Nevi'im → Ketuvim)
   ============================================================================ */
(function (global) {
  'use strict';

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTH_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const PLAN_DEFINITIONS = [
    {
      id: 'daily-chrono',
      name: 'Daily OT (Chronological) + NT',
      shortName: 'Daily Chrono OT + NT',
      mode: 'dual',
      otOrder: 'chronological',
      includesNt: true,
      timelineKind: 'chronological',
      description: 'Read both the Old Testament (in historical/chronological book order) and the New Testament every day from Jan 1 to Dec 31.'
    },
    {
      id: 'daily-canonical',
      name: 'Daily OT (Standard Order) + NT',
      shortName: 'Daily Standard OT + NT',
      mode: 'dual',
      otOrder: 'canonical',
      includesNt: true,
      timelineKind: 'canonical',
      description: 'Read both the Old Testament (Genesis → Malachi) and New Testament (Matthew → Revelation) in balanced daily parts every day, without chronological reordering.'
    },
    {
      id: 'straight-chrono',
      name: 'Straight Through: Chronological OT → NT',
      shortName: 'Straight Chrono OT → NT',
      mode: 'sequential',
      otOrder: 'chronological',
      includesNt: true,
      timelineKind: 'chronological',
      description: 'Read straight through all 39 Old Testament books in chronological order (Jan 1 – Sep 30), then all 27 New Testament books (Oct 1 – Dec 31).'
    },
    {
      id: 'straight-canonical',
      name: 'Straight Through: Genesis → Revelation',
      shortName: 'Cover-to-Cover (Gen → Rev)',
      mode: 'sequential',
      otOrder: 'canonical',
      includesNt: true,
      timelineKind: 'canonical',
      description: 'Classic cover-to-cover reading from Genesis 1 on Jan 1 straight through Revelation 22 on Dec 31 in standard Bible order.'
    },
    {
      id: 'tanakh',
      name: 'Hebrew Bible (Tanakh — Old Testament)',
      shortName: 'Hebrew Bible (Tanakh)',
      mode: 'ot-only',
      otOrder: 'tanakh',
      includesNt: false,
      timelineKind: 'tanakh',
      description: 'Read all 39 books of the Hebrew Bible (Old Testament) from Jan 1 to Dec 31 in traditional Tanakh order: Torah → Nevi’im (Prophets) → Ketuvim (Writings).'
    },
    {
      id: 'starter-365',
      name: 'New Believer / Gentle Starter (1 Chapter a Day)',
      shortName: 'Starter (1 Ch/Day)',
      mode: 'curated',
      otOrder: 'canonical',
      includesNt: true,
      timelineKind: 'canonical',
      description: 'Designed for young or new Christians (~4–5 min/day): 1 clear chapter daily through the Gospels, Acts, Genesis, Psalms, Proverbs, inspiring OT stories, key letters, and Revelation 21–22.'
    }
  ];

  const PLAN_MAP = Object.create(null);
  PLAN_DEFINITIONS.forEach(function (p) { PLAN_MAP[p.id] = p; });

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  const CALENDAR_DATES = (function buildCalendarDates() {
    const dates = [];
    let dayNum = 1;
    for (let m = 0; m < 12; m++) {
      for (let d = 1; d <= MONTH_DAYS[m]; d++) {
        dates.push({
          dayNumber: dayNum,
          month: m + 1,
          dayOfMonth: d,
          monthName: MONTH_NAMES[m],
          monthShort: MONTH_SHORT[m],
          shortDate: MONTH_SHORT[m] + ' ' + d,
          longDate: MONTH_NAMES[m] + ' ' + d,
          dateKey: pad2(m + 1) + '-' + pad2(d)
        });
        dayNum++;
      }
    }
    return dates;
  })();

  function buildWholeChapterList(books) {
    const list = [];
    for (let i = 0; i < books.length; i++) {
      const b = books[i];
      for (let c = 1; c <= b.chapters; c++) {
        const v = global.BibleData.getChapterVerseEstimate(b.id, c);
        list.push({
          id: b.id + ':' + c,
          chapterKey: b.id + ':' + c,
          testament: b.testament,
          bookId: b.id,
          chapter: c,
          startVerse: 1,
          endVerse: null,
          totalChapterVerses: v,
          isWholeChapter: true,
          isEndOfChapter: true,
          isLastInBook: c === b.chapters,
          verses: v
        });
      }
    }
    return list;
  }

  function partitionChapters(chapters, numDays, maxK) {
    const n = chapters.length;
    const prefix = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) {
      prefix[i + 1] = prefix[i] + chapters[i].verses;
    }
    const target = prefix[n] / numDays;
    const kLim = maxK || 12;
    const INF = 1e18;

    const stride = n + 1;
    const dp = new Float64Array((numDays + 1) * stride);
    const parent = new Int32Array((numDays + 1) * stride);
    dp.fill(INF);
    dp[0] = 0;

    for (let d = 1; d <= numDays; d++) {
      const prevRow = (d - 1) * stride;
      const currRow = d * stride;
      const minI = d;
      const maxI = Math.min(n - (numDays - d), d * kLim);

      for (let i = minI; i <= maxI; i++) {
        let bestCost = INF;
        let bestPrev = -1;
        const startJ = Math.max(d - 1, i - kLim);

        for (let j = i - 1; j >= startJ; j--) {
          const prevCost = dp[prevRow + j];
          if (prevCost >= INF) continue;

          const sliceVerses = prefix[i] - prefix[j];
          const diff = sliceVerses - target;
          let stepCost = diff * diff;

          if (chapters[i - 1].isLastInBook && sliceVerses >= target * 0.55 && sliceVerses <= target * 1.45) {
            stepCost -= 130;
          }

          let transitions = 0;
          for (let k = j + 1; k < i; k++) {
            if (chapters[k].bookId !== chapters[k - 1].bookId) {
              transitions++;
            }
          }
          if (transitions >= 2) {
            stepCost += transitions * 110;
          }

          const total = prevCost + stepCost;
          if (total < bestCost) {
            bestCost = total;
            bestPrev = j;
          }
        }

        dp[currRow + i] = bestCost;
        parent[currRow + i] = bestPrev;
      }
    }

    const groups = new Array(numDays);
    let idx = n;
    for (let d = numDays; d >= 1; d--) {
      const prev = parent[d * stride + idx];
      groups[d - 1] = chapters.slice(prev, idx);
      idx = prev;
    }
    return groups;
  }

  function buildNtDailyUnits(ntBooks, numDays) {
    const entries = [];
    for (let i = 0; i < ntBooks.length; i++) {
      const b = ntBooks[i];
      const chVerses = global.BibleData.NT_CHAPTER_VERSES[b.id];
      for (let c = 1; c <= b.chapters; c++) {
        entries.push({
          bookId: b.id,
          chapter: c,
          totalVerses: chVerses[c - 1],
          parts: 1
        });
      }
    }

    const splitsNeeded = numDays - entries.length;
    for (let s = 0; s < splitsNeeded; s++) {
      let bestIdx = 0;
      let bestScore = -1;
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        const score = e.totalVerses / e.parts;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      entries[bestIdx].parts++;
    }

    const units = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const chKey = e.bookId + ':' + e.chapter;
      if (e.parts === 1) {
        units.push({
          id: chKey,
          chapterKey: chKey,
          testament: 'NT',
          bookId: e.bookId,
          chapter: e.chapter,
          startVerse: 1,
          endVerse: e.totalVerses,
          totalChapterVerses: e.totalVerses,
          isWholeChapter: true,
          isEndOfChapter: true,
          verses: e.totalVerses
        });
      } else {
        let curStart = 1;
        for (let p = 0; p < e.parts; p++) {
          const remainingVerses = e.totalVerses - curStart + 1;
          const remainingParts = e.parts - p;
          const count = Math.ceil(remainingVerses / remainingParts);
          const curEnd = curStart + count - 1;
          const isLastPart = p === e.parts - 1;
          units.push({
            id: chKey + ':' + curStart + '-' + curEnd,
            chapterKey: chKey,
            testament: 'NT',
            bookId: e.bookId,
            chapter: e.chapter,
            startVerse: curStart,
            endVerse: curEnd,
            totalChapterVerses: e.totalVerses,
            isWholeChapter: false,
            isEndOfChapter: isLastPart,
            partIndex: p + 1,
            partCount: e.parts,
            verses: count
          });
          curStart = curEnd + 1;
        }
      }
    }
    return units;
  }

  function formatUnitLabel(unit, useShortName) {
    const book = global.BibleData.BOOK_MAP[unit.bookId];
    const name = useShortName ? book.abbr : book.name;
    if (unit.isWholeChapter) {
      if (book.chapters === 1 && unit.chapter === 1) return name;
      return name + ' ' + unit.chapter;
    }
    if (book.chapters === 1) {
      return name + ' 1:' + unit.startVerse + '–' + unit.endVerse;
    }
    return name + ' ' + unit.chapter + ':' + unit.startVerse + '–' + unit.endVerse;
  }

  function formatPassages(units, useShortName) {
    if (!units || units.length === 0) return '';
    const segments = [];
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      const last = segments[segments.length - 1];
      if (u.isWholeChapter && last && last.isWholeChapter && last.bookId === u.bookId && last.end === u.chapter - 1) {
        last.end = u.chapter;
      } else {
        segments.push({
          bookId: u.bookId,
          start: u.chapter,
          end: u.chapter,
          isWholeChapter: u.isWholeChapter,
          startVerse: u.startVerse,
          endVerse: u.endVerse
        });
      }
    }

    return segments.map(function (seg) {
      const book = global.BibleData.BOOK_MAP[seg.bookId];
      const label = useShortName ? book.abbr : book.name;
      if (!seg.isWholeChapter) {
        return label + ' ' + seg.start + ':' + seg.startVerse + '–' + seg.endVerse;
      }
      if (book.chapters === 1 && seg.start === 1 && seg.end === 1) {
        return label;
      }
      if (seg.start === seg.end) {
        return label + ' ' + seg.start;
      }
      return label + ' ' + seg.start + '–' + seg.end;
    }).join('; ');
  }

  function getOtBooksForOrder(otOrder) {
    if (otOrder === 'canonical') {
      return global.BibleData.getBooksCanonical().filter(function (b) { return b.testament === 'OT'; });
    }
    if (otOrder === 'tanakh') {
      return global.BibleData.getBooksTanakh();
    }
    return global.BibleData.BOOKS.filter(function (b) { return b.testament === 'OT'; });
  }

  function cloneCleanUnit(u) {
    return {
      id: u.id,
      chapterKey: u.chapterKey,
      testament: u.testament,
      bookId: u.bookId,
      chapter: u.chapter,
      startVerse: u.startVerse,
      endVerse: u.endVerse,
      totalChapterVerses: u.totalChapterVerses,
      isWholeChapter: u.isWholeChapter,
      isEndOfChapter: u.isEndOfChapter,
      partIndex: u.partIndex || 1,
      partCount: u.partCount || 1,
      verses: u.verses
    };
  }

  const planCache = Object.create(null);

  function buildStarterChapterSequence() {
    const seq = [];
    function pushBook(bookId, startCh, endCh) {
      const b = global.BibleData.BOOK_MAP[bookId];
      if (!b) return;
      const from = startCh || 1;
      const to = endCh || b.chapters;
      for (let c = from; c <= to; c++) {
        const v = global.BibleData.getChapterVerseEstimate(b.id, c);
        seq.push({
          id: b.id + ':' + c,
          chapterKey: b.id + ':' + c,
          testament: b.testament,
          bookId: b.id,
          chapter: c,
          startVerse: 1,
          endVerse: null,
          totalChapterVerses: v,
          isWholeChapter: true,
          isEndOfChapter: true,
          isLastInBook: c === b.chapters,
          verses: v
        });
      }
    }
    function pushChapters(bookId, chList) {
      for (let i = 0; i < chList.length; i++) pushBook(bookId, chList[i], chList[i]);
    }

    // 365 curated 1-chapter/day readings for new & young Christians:
    pushBook('MRK');                    // 16  (16)  - Fast-paced life of Jesus
    pushBook('JHN');                    // 21  (37)  - Who Jesus is & His love
    pushBook('GEN');                    // 50  (87)  - Creation, Noah, Abraham, Joseph
    pushBook('PRO');                    // 31  (118) - Everyday wisdom
    pushBook('LUK');                    // 24  (142) - Parables & compassion of Jesus
    pushBook('ACT');                    // 28  (170) - The early church & Holy Spirit
    pushBook('PSA', 1, 50);             // 50  (220) - Prayers, praise & honesty with God
    pushBook('ROM');                    // 16  (236) - Grace, faith & salvation
    pushBook('EPH');                    // 6   (242)
    pushBook('PHP');                    // 4   (246)
    pushBook('COL');                    // 4   (250)
    pushBook('1TH');                    // 5   (255)
    pushBook('2TH');                    // 3   (258)
    pushBook('RUT');                    // 4   (262) - Faithful OT stories
    pushBook('JON');                    // 4   (266)
    pushBook('DAN');                    // 12  (278)
    pushBook('EST');                    // 10  (288)
    pushBook('JAS');                    // 5   (293) - Practical Christian living
    pushBook('1PE');                    // 5   (298)
    pushBook('2PE');                    // 3   (301)
    pushBook('1JN');                    // 5   (306)
    pushBook('2JN');                    // 1   (307)
    pushBook('3JN');                    // 1   (308)
    pushBook('JUD');                    // 1   (309)
    pushBook('MAT');                    // 28  (337) - Sermon on the Mount & Jesus the King
    pushBook('1TI');                    // 6   (343) - Growing as a young believer
    pushBook('2TI');                    // 4   (347)
    pushBook('TIT');                    // 3   (350)
    pushBook('PHM');                    // 1   (351)
    pushChapters('ISA', [40, 41, 43, 53, 55, 61]);        // 6  (357) - God's comfort & promised Messiah
    pushChapters('PSA', [91, 100, 103, 121, 139, 150]);   // 6  (363) - Beloved Psalms
    pushChapters('REV', [21, 22]);                        // 2  (365) - God's forever home
    return seq;
  }

  function buildPlanById(planId) {
    const meta = PLAN_MAP[planId] || PLAN_MAP['daily-chrono'];
    if (planCache[meta.id]) return planCache[meta.id];

    const otBooks = getOtBooksForOrder(meta.otOrder);
    const ntBooks = meta.includesNt
      ? global.BibleData.BOOKS.filter(function (b) { return b.testament === 'NT'; })
      : [];
    let planBooks = otBooks.concat(ntBooks);

    let otAllChs = buildWholeChapterList(otBooks);
    let ntAllChs = meta.includesNt ? buildWholeChapterList(ntBooks) : [];

    let dailyOtGroups = null;
    let dailyNtGroups = null;

    if (meta.mode === 'curated') {
      const seq = buildStarterChapterSequence();
      dailyOtGroups = new Array(365);
      dailyNtGroups = new Array(365);
      const seenBookIds = Object.create(null);
      planBooks = [];
      let otC = 0;
      let ntC = 0;
      for (let i = 0; i < 365; i++) {
        const ch = seq[i];
        if (ch.testament === 'OT') {
          dailyOtGroups[i] = [ch];
          dailyNtGroups[i] = [];
          otC++;
        } else {
          dailyOtGroups[i] = [];
          dailyNtGroups[i] = [ch];
          ntC++;
        }
        if (!seenBookIds[ch.bookId]) {
          seenBookIds[ch.bookId] = true;
          planBooks.push(global.BibleData.BOOK_MAP[ch.bookId]);
        }
      }
      otAllChs = new Array(otC);
      ntAllChs = new Array(ntC);
    } else if (meta.mode === 'dual') {
      dailyOtGroups = partitionChapters(otAllChs, 365, 10);
      const ntUnits = buildNtDailyUnits(ntBooks, 365);
      dailyNtGroups = ntUnits.map(function (u) { return [u]; });
    } else if (meta.mode === 'sequential') {
      const otSeq = partitionChapters(otAllChs, 273, 14);
      const ntSeq = partitionChapters(ntAllChs, 92, 12);
      dailyOtGroups = new Array(365);
      dailyNtGroups = new Array(365);
      for (let i = 0; i < 273; i++) {
        dailyOtGroups[i] = otSeq[i];
        dailyNtGroups[i] = [];
      }
      for (let i = 0; i < 92; i++) {
        dailyOtGroups[273 + i] = [];
        dailyNtGroups[273 + i] = ntSeq[i];
      }
    } else {
      // ot-only (Tanakh)
      dailyOtGroups = partitionChapters(otAllChs, 365, 10);
      dailyNtGroups = new Array(365);
      for (let i = 0; i < 365; i++) dailyNtGroups[i] = [];
    }

    const days = [];
    const daysByDateKey = Object.create(null);
    const unitById = Object.create(null);
    const unitToDay = Object.create(null);
    const chapterToDay = Object.create(null);
    const chapterUnitIds = Object.create(null);
    const bookSchedule = Object.create(null);
    let totalUnits = 0;

    function registerBookDate(bookId, cal, chapterNum) {
      if (!bookSchedule[bookId]) {
        bookSchedule[bookId] = {
          bookId: bookId,
          startDay: cal.dayNumber,
          endDay: cal.dayNumber,
          startDate: cal.shortDate,
          endDate: cal.shortDate,
          dayNumbers: [cal.dayNumber],
          chapters: [chapterNum]
        };
      } else {
        const bs = bookSchedule[bookId];
        bs.endDay = cal.dayNumber;
        bs.endDate = cal.shortDate;
        if (bs.dayNumbers[bs.dayNumbers.length - 1] !== cal.dayNumber) {
          bs.dayNumbers.push(cal.dayNumber);
        }
        if (bs.chapters.indexOf(chapterNum) === -1) {
          bs.chapters.push(chapterNum);
        }
      }
    }

    function registerUnit(u, cal) {
      totalUnits++;
      unitById[u.id] = u;
      unitToDay[u.id] = cal.dayNumber;
      if (!chapterToDay[u.chapterKey]) {
        chapterToDay[u.chapterKey] = cal.dayNumber;
      }
      if (!chapterUnitIds[u.chapterKey]) {
        chapterUnitIds[u.chapterKey] = [];
      }
      chapterUnitIds[u.chapterKey].push(u.id);
      registerBookDate(u.bookId, cal, u.chapter);
    }

    for (let i = 0; i < 365; i++) {
      const cal = CALENDAR_DATES[i];
      const otChs = (dailyOtGroups[i] || []).map(cloneCleanUnit);
      const ntChs = (dailyNtGroups[i] || []).map(cloneCleanUnit);
      const combined = otChs.concat(ntChs);

      const bookIds = [];
      let otVerses = 0;
      let ntVerses = 0;

      for (let k = 0; k < otChs.length; k++) {
        otVerses += otChs[k].verses;
        registerUnit(otChs[k], cal);
        if (bookIds.indexOf(otChs[k].bookId) === -1) bookIds.push(otChs[k].bookId);
      }
      for (let k = 0; k < ntChs.length; k++) {
        ntVerses += ntChs[k].verses;
        registerUnit(ntChs[k], cal);
        if (bookIds.indexOf(ntChs[k].bookId) === -1) bookIds.push(ntChs[k].bookId);
      }

      const hasOt = otChs.length > 0;
      const hasNt = ntChs.length > 0;
      const otBook = hasOt ? global.BibleData.BOOK_MAP[otChs[0].bookId] : null;
      const ntBook = hasNt ? global.BibleData.BOOK_MAP[ntChs[0].bookId] : null;
      const primaryBook = otBook || ntBook;

      const otRef = formatPassages(otChs, false);
      const ntRef = formatPassages(ntChs, false);
      const otShort = formatPassages(otChs, true);
      const ntShort = formatPassages(ntChs, true);

      const reference = hasOt && hasNt ? (otRef + ' • ' + ntRef) : (otRef || ntRef);
      const shortReference = hasOt && hasNt ? (otShort + ' • ' + ntShort) : (otShort || ntShort);
      const totalVerses = otVerses + ntVerses;

      const dayObj = {
        dayNumber: cal.dayNumber,
        month: cal.month,
        dayOfMonth: cal.dayOfMonth,
        monthName: cal.monthName,
        monthShort: cal.monthShort,
        shortDate: cal.shortDate,
        longDate: cal.longDate,
        dateKey: cal.dateKey,
        hasOt: hasOt,
        hasNt: hasNt,
        testament: hasOt && hasNt ? 'BOTH' : (hasOt ? 'OT' : 'NT'),
        eraId: primaryBook.era,
        otEraId: otBook ? otBook.era : null,
        ntEraId: ntBook ? ntBook.era : null,
        primaryBookId: primaryBook.id,
        otBookId: otBook ? otBook.id : null,
        ntBookId: ntBook ? ntBook.id : null,
        bookIds: bookIds,
        otChapters: otChs,
        ntChapters: ntChs,
        chapters: combined,
        otReference: otRef,
        ntReference: ntRef,
        otShortReference: otShort,
        ntShortReference: ntShort,
        reference: reference,
        shortReference: shortReference,
        otVerses: otVerses,
        ntVerses: ntVerses,
        verses: totalVerses,
        estimatedMinutes: Math.max(meta.mode === 'curated' ? 3 : 5, Math.round(totalVerses / 7))
      };

      days.push(dayObj);
      daysByDateKey[cal.dateKey] = dayObj;
    }

    const built = {
      id: meta.id,
      meta: meta,
      mode: meta.mode,
      includesNt: meta.includesNt,
      planBooks: planBooks,
      days: days,
      daysByDateKey: daysByDateKey,
      unitById: unitById,
      unitToDay: unitToDay,
      chapterToDay: chapterToDay,
      chapterUnitIds: chapterUnitIds,
      bookSchedule: bookSchedule,
      totalUnits: totalUnits,
      totalChapters: otAllChs.length + ntAllChs.length,
      otChapterCount: otAllChs.length,
      ntChapterCount: ntAllChs.length
    };

    planCache[meta.id] = built;
    return built;
  }

  const LEAP_DAY_INFO = {
    isLeapDay: true,
    dayNumber: 0,
    month: 2,
    dayOfMonth: 29,
    monthName: 'February',
    monthShort: 'Feb',
    shortDate: 'Feb 29',
    longDate: 'February 29',
    dateKey: '02-29',
    hasOt: true,
    hasNt: true,
    testament: 'BOTH',
    eraId: 'united',
    otEraId: 'united',
    ntEraId: 'gospels',
    primaryBookId: 'PSA',
    otBookId: 'PSA',
    ntBookId: 'JHN',
    bookIds: ['PSA', 'JHN'],
    otChapters: [{ id: 'PSA:119', chapterKey: 'PSA:119', testament: 'OT', bookId: 'PSA', chapter: 119, startVerse: 1, endVerse: null, totalChapterVerses: 176, isWholeChapter: true, isEndOfChapter: true, verses: 176 }],
    ntChapters: [{ id: 'JHN:1', chapterKey: 'JHN:1', testament: 'NT', bookId: 'JHN', chapter: 1, startVerse: 1, endVerse: 18, totalChapterVerses: 51, isWholeChapter: false, isEndOfChapter: false, partIndex: 1, partCount: 1, verses: 18 }],
    chapters: [
      { id: 'PSA:119', chapterKey: 'PSA:119', testament: 'OT', bookId: 'PSA', chapter: 119, startVerse: 1, endVerse: null, totalChapterVerses: 176, isWholeChapter: true, isEndOfChapter: true, verses: 176 },
      { id: 'JHN:1', chapterKey: 'JHN:1', testament: 'NT', bookId: 'JHN', chapter: 1, startVerse: 1, endVerse: 18, totalChapterVerses: 51, isWholeChapter: false, isEndOfChapter: false, partIndex: 1, partCount: 1, verses: 18 }
    ],
    otReference: 'Psalm 119',
    ntReference: 'John 1:1–18',
    otShortReference: 'Ps 119',
    ntShortReference: 'John 1:1–18',
    reference: 'Leap Day Reflection: Psalm 119 • John 1:1–18',
    shortReference: 'Catch-Up / Ps 119 • John 1',
    otVerses: 176,
    ntVerses: 18,
    verses: 194,
    estimatedMinutes: 15
  };

  let activePlan = buildPlanById('daily-chrono');

  const api = {
    MONTH_NAMES: MONTH_NAMES,
    MONTH_SHORT: MONTH_SHORT,
    MONTH_DAYS: MONTH_DAYS,
    PLAN_DEFINITIONS: PLAN_DEFINITIONS,
    PLAN_MAP: PLAN_MAP,
    LEAP_DAY_INFO: LEAP_DAY_INFO,
    getPlan: buildPlanById,
    setActivePlan: function (planId) {
      activePlan = buildPlanById(planId);
      syncActiveProps();
      return activePlan;
    },
    getDayByNumber: function (dayNumber) {
      if (dayNumber < 1 || dayNumber > 365) return activePlan.days[0];
      return activePlan.days[dayNumber - 1];
    },
    getDayForDate: function (date) {
      const d = date instanceof Date ? date : new Date();
      const m = d.getMonth() + 1;
      const dom = d.getDate();
      if (m === 2 && dom === 29) {
        return LEAP_DAY_INFO;
      }
      const key = pad2(m) + '-' + pad2(dom);
      return activePlan.daysByDateKey[key] || activePlan.days[0];
    },
    getTodayDayNumber: function (date) {
      const d = date instanceof Date ? date : new Date();
      const m = d.getMonth() + 1;
      const dom = d.getDate();
      if (m === 2 && dom === 29) return 59;
      const entry = activePlan.daysByDateKey[pad2(m) + '-' + pad2(dom)];
      return entry ? entry.dayNumber : 1;
    },
    getDaysInMonth: function (monthNumber) {
      return activePlan.days.filter(function (d) { return d.month === monthNumber; });
    },
    getUnitsForChapter: function (bookId, chapter) {
      return activePlan.chapterUnitIds[bookId + ':' + chapter] || [bookId + ':' + chapter];
    },
    formatUnitLabel: formatUnitLabel,
    formatPassages: formatPassages
  };

  function syncActiveProps() {
    api.activePlanId = activePlan.id;
    api.activePlanMeta = activePlan.meta;
    api.mode = activePlan.mode;
    api.includesNt = activePlan.includesNt;
    api.planBooks = activePlan.planBooks;
    api.days = activePlan.days;
    api.daysByDateKey = activePlan.daysByDateKey;
    api.unitById = activePlan.unitById;
    api.unitToDay = activePlan.unitToDay;
    api.chapterToDay = activePlan.chapterToDay;
    api.chapterUnitIds = activePlan.chapterUnitIds;
    api.bookSchedule = activePlan.bookSchedule;
    api.totalUnits = activePlan.totalUnits;
    api.totalChapters = activePlan.totalChapters;
    api.otChapterCount = activePlan.otChapterCount;
    api.ntChapterCount = activePlan.ntChapterCount;
  }

  syncActiveProps();
  global.ReadingPlan = api;
})(window);
