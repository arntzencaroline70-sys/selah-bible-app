/* ============================================================================
   bible-data.js
   Complete 66-book Protestant Bible metadata with Chronological Old Testament
   ordering, historical eras, USFM codes, chapter counts, and verse weights.
   ============================================================================ */
(function (global) {
  'use strict';

  const ERAS = [
    {
      id: 'patriarchs',
      number: 1,
      testament: 'OT',
      name: 'Beginnings & Patriarchs',
      dates: 'Creation – ~1800 BC',
      color: '#8B5A2B',
      summary: 'Creation, the flood, God’s covenant with Abraham, Isaac, and Jacob, and the patriarchal trials of Job.'
    },
    {
      id: 'exodus',
      number: 2,
      testament: 'OT',
      name: 'Exodus & Wilderness',
      dates: '~1446 – 1406 BC',
      color: '#9C4221',
      summary: 'Deliverance from Egypt, covenant and worship established at Sinai, and forty years of journeying toward Canaan.'
    },
    {
      id: 'conquest',
      number: 3,
      testament: 'OT',
      name: 'Conquest & Judges',
      dates: '~1406 – 1050 BC',
      color: '#6B7034',
      summary: 'Entering the Promised Land under Joshua, the cycles of the judges, and Ruth’s faithful devotion.'
    },
    {
      id: 'united',
      number: 4,
      testament: 'OT',
      name: 'The United Kingdom',
      dates: '~1050 – 930 BC',
      color: '#8B3A2F',
      summary: 'Saul, David, and Solomon unite Israel, establishing Jerusalem, temple worship, Israel’s songbook, and wisdom literature.'
    },
    {
      id: 'divided',
      number: 5,
      testament: 'OT',
      name: 'Divided Kingdom & Prophets',
      dates: '~930 – 586 BC',
      color: '#6C3C5E',
      summary: 'The northern kingdom of Israel and southern kingdom of Judah rise and fall while prophets call the people back to covenant faithfulness.'
    },
    {
      id: 'exile',
      number: 6,
      testament: 'OT',
      name: 'Exile & Return',
      dates: '~605 – 430 BC',
      color: '#2F5D62',
      summary: 'Faithfulness in Babylonian captivity, Cyrus’s decree, rebuilding the temple and walls of Jerusalem, and waiting for the Messiah.'
    },
    {
      id: 'gospels',
      number: 7,
      testament: 'NT',
      name: 'The Gospels & Early Church',
      dates: '~4 BC – AD 62',
      color: '#2E6F4E',
      summary: 'The life, death, and resurrection of Jesus Christ and the Spirit-empowered spread of the Gospel from Jerusalem to Rome.'
    },
    {
      id: 'epistles',
      number: 8,
      testament: 'NT',
      name: 'Epistles & Revelation',
      dates: '~AD 48 – 96',
      color: '#3B4D7A',
      summary: 'Apostolic letters strengthening the churches in doctrine and love, culminating in John’s vision of the new creation.'
    }
  ];

  // Ordered in Chronological Old Testament book order (1-39) followed by New Testament (40-66).
  // `canonOrder` stores standard canonical index (1-66) so users can browse in either order.
  // `totalVerses` are exact Protestant canon verse counts (OT: 23,145 | NT: 7,957 | Total: 31,102).
  const BOOKS = [
    // --- ERA 1: BEGINNINGS & PATRIARCHS ---
    { id: 'GEN', name: 'Genesis', abbr: 'Gen', testament: 'OT', era: 'patriarchs', chapters: 50, totalVerses: 1533, canonOrder: 1, dateLabel: 'Creation – ~1800 BC', note: 'Origins of the world, humanity, and the covenant family of Abraham.' },
    { id: 'JOB', name: 'Job', abbr: 'Job', testament: 'OT', era: 'patriarchs', chapters: 42, totalVerses: 1070, canonOrder: 18, dateLabel: '~2000 – 1800 BC', note: 'Set in the patriarchal era—before the Mosaic law—exploring suffering and God’s sovereignty.' },

    // --- ERA 2: EXODUS & WILDERNESS ---
    { id: 'EXO', name: 'Exodus', abbr: 'Exod', testament: 'OT', era: 'exodus', chapters: 40, totalVerses: 1213, canonOrder: 2, dateLabel: '~1446 BC', note: 'God rescues Israel from slavery in Egypt and establishes His covenant at Mount Sinai.' },
    { id: 'LEV', name: 'Leviticus', abbr: 'Lev', testament: 'OT', era: 'exodus', chapters: 27, totalVerses: 859, canonOrder: 3, dateLabel: '~1445 BC', note: 'Holiness, sacrifice, and priestly worship given during Israel’s encampment at Sinai.' },
    { id: 'NUM', name: 'Numbers', abbr: 'Num', testament: 'OT', era: 'exodus', chapters: 36, totalVerses: 1288, canonOrder: 4, dateLabel: '~1445 – 1406 BC', note: 'Forty years of wilderness wandering from Mount Sinai to the borders of Canaan.' },
    { id: 'DEU', name: 'Deuteronomy', abbr: 'Deut', testament: 'OT', era: 'exodus', chapters: 34, totalVerses: 959, canonOrder: 5, dateLabel: '~1406 BC', note: 'Moses’ final covenant renewal addresses to the new generation on the plains of Moab.' },

    // --- ERA 3: CONQUEST & JUDGES ---
    { id: 'JOS', name: 'Joshua', abbr: 'Josh', testament: 'OT', era: 'conquest', chapters: 24, totalVerses: 658, canonOrder: 6, dateLabel: '~1406 – 1375 BC', note: 'Crossing the Jordan and settling the Promised Land under Joshua’s leadership.' },
    { id: 'JDG', name: 'Judges', abbr: 'Judg', testament: 'OT', era: 'conquest', chapters: 21, totalVerses: 618, canonOrder: 7, dateLabel: '~1375 – 1050 BC', note: 'Cycles of rebellion, oppression, repentance, and deliverance before Israel had a king.' },
    { id: 'RUT', name: 'Ruth', abbr: 'Ruth', testament: 'OT', era: 'conquest', chapters: 4, totalVerses: 85, canonOrder: 8, dateLabel: '~1150 – 1100 BC', note: 'Takes place “in the days when the judges ruled,” introducing King David’s great-grandmother.' },

    // --- ERA 4: THE UNITED KINGDOM ---
    { id: '1SA', name: '1 Samuel', abbr: '1 Sam', testament: 'OT', era: 'united', chapters: 31, totalVerses: 810, canonOrder: 9, dateLabel: '~1100 – 1010 BC', note: 'The prophet Samuel, the rise and fall of King Saul, and the anointing of David.' },
    { id: '2SA', name: '2 Samuel', abbr: '2 Sam', testament: 'OT', era: 'united', chapters: 24, totalVerses: 695, canonOrder: 10, dateLabel: '~1010 – 970 BC', note: 'King David’s reign over united Israel, God’s eternal covenant with David, and family trials.' },
    { id: '1CH', name: '1 Chronicles', abbr: '1 Chr', testament: 'OT', era: 'united', chapters: 29, totalVerses: 942, canonOrder: 13, dateLabel: '~1010 – 970 BC', note: 'Sacred history from Adam through David’s reign and temple preparations, closing with Solomon crowned.' },
    { id: 'PSA', name: 'Psalms', abbr: 'Ps', testament: 'OT', era: 'united', chapters: 150, totalVerses: 2461, canonOrder: 19, dateLabel: '~1000 – 500 BC', note: 'Israel’s inspired hymnal of lament, praise, and royal hope, anchored in David’s reign.' },
    { id: 'SNG', name: 'Song of Solomon', abbr: 'Song', testament: 'OT', era: 'united', chapters: 8, totalVerses: 117, canonOrder: 22, dateLabel: '~970 – 960 BC', note: 'Poetic celebration of faithful love attributed to Solomon’s early reign.' },
    { id: 'PRO', name: 'Proverbs', abbr: 'Prov', testament: 'OT', era: 'united', chapters: 31, totalVerses: 915, canonOrder: 20, dateLabel: '~970 – 930 BC', note: 'Practical wisdom for godly living collected primarily under King Solomon.' },
    { id: 'ECC', name: 'Ecclesiastes', abbr: 'Eccl', testament: 'OT', era: 'united', chapters: 12, totalVerses: 222, canonOrder: 21, dateLabel: '~935 BC', note: 'Mature reflections on meaning, mortality, and fearing God from the close of Solomon’s reign.' },

    // --- ERA 5: DIVIDED KINGDOM & PRE-EXILIC PROPHETS ---
    { id: '1KI', name: '1 Kings', abbr: '1 Kgs', testament: 'OT', era: 'divided', chapters: 22, totalVerses: 816, canonOrder: 11, dateLabel: '~970 – 852 BC', note: 'Solomon’s temple, the division into Israel and Judah, and the prophetic ministry of Elijah.' },
    { id: '2KI', name: '2 Kings', abbr: '2 Kgs', testament: 'OT', era: 'divided', chapters: 25, totalVerses: 719, canonOrder: 12, dateLabel: '~852 – 586 BC', note: 'Elisha and the monarchs of both kingdoms through the Assyrian and Babylonian exiles.' },
    { id: 'JOL', name: 'Joel', abbr: 'Joel', testament: 'OT', era: 'divided', chapters: 3, totalVerses: 73, canonOrder: 29, dateLabel: '~835 BC', note: 'A devastating locust plague becomes a call to repentance and a promise of the outpoured Spirit.' },
    { id: 'JON', name: 'Jonah', abbr: 'Jonah', testament: 'OT', era: 'divided', chapters: 4, totalVerses: 48, canonOrder: 32, dateLabel: '~780 – 760 BC', note: 'Sent to Nineveh during Jeroboam II’s era (2 Kings 14:25), revealing God’s mercy to the nations.' },
    { id: 'AMO', name: 'Amos', abbr: 'Amos', testament: 'OT', era: 'divided', chapters: 9, totalVerses: 146, canonOrder: 30, dateLabel: '~760 – 755 BC', note: 'A shepherd from Tekoa confronts northern Israel’s prosperity and injustice under Jeroboam II.' },
    { id: 'HOS', name: 'Hosea', abbr: 'Hos', testament: 'OT', era: 'divided', chapters: 14, totalVerses: 197, canonOrder: 28, dateLabel: '~755 – 715 BC', note: 'Prophesied during the final decades of the northern kingdom, picturing God’s relentless covenant love.' },
    { id: 'ISA', name: 'Isaiah', abbr: 'Isa', testament: 'OT', era: 'divided', chapters: 66, totalVerses: 1292, canonOrder: 23, dateLabel: '~740 – 680 BC', note: 'Ministered in Jerusalem under Uzziah through Hezekiah, proclaiming judgment, comfort, and the Suffering Servant.' },
    { id: 'MIC', name: 'Micah', abbr: 'Mic', testament: 'OT', era: 'divided', chapters: 7, totalVerses: 105, canonOrder: 33, dateLabel: '~735 – 700 BC', note: 'Contemporary of Isaiah, calling for justice and mercy while foretelling the ruler born in Bethlehem.' },
    { id: 'NAM', name: 'Nahum', abbr: 'Nah', testament: 'OT', era: 'divided', chapters: 3, totalVerses: 47, canonOrder: 34, dateLabel: '~660 – 612 BC', note: 'Comforts Judah by announcing the coming downfall of Nineveh, capital of Assyria.' },
    { id: 'ZEP', name: 'Zephaniah', abbr: 'Zeph', testament: 'OT', era: 'divided', chapters: 3, totalVerses: 53, canonOrder: 36, dateLabel: '~640 – 625 BC', note: 'Prophesied during King Josiah’s reforms, warning of the Day of the LORD and promising restoration.' },
    { id: 'HAB', name: 'Habakkuk', abbr: 'Hab', testament: 'OT', era: 'divided', chapters: 3, totalVerses: 56, canonOrder: 35, dateLabel: '~610 – 605 BC', note: 'Wrestles honestly with God on the eve of Babylon’s invasion: “the righteous shall live by faith.”' },
    { id: 'JER', name: 'Jeremiah', abbr: 'Jer', testament: 'OT', era: 'divided', chapters: 52, totalVerses: 1364, canonOrder: 24, dateLabel: '~627 – 586 BC', note: 'Called before Josiah’s reforms through Jerusalem’s destruction, promising a New Covenant.' },
    { id: 'LAM', name: 'Lamentations', abbr: 'Lam', testament: 'OT', era: 'divided', chapters: 5, totalVerses: 154, canonOrder: 25, dateLabel: '~586 BC', note: 'Five poetic laments grieving the fall of Jerusalem while clinging to God’s unfailing mercies.' },
    { id: 'OBA', name: 'Obadiah', abbr: 'Obad', testament: 'OT', era: 'divided', chapters: 1, totalVerses: 21, canonOrder: 31, dateLabel: '~586 BC', note: 'Shortest Old Testament book, pronouncing judgment on Edom for betraying Jerusalem in its fall.' },

    // --- ERA 6: EXILE & RETURN FROM CAPTIVITY ---
    { id: 'EZK', name: 'Ezekiel', abbr: 'Ezek', testament: 'OT', era: 'exile', chapters: 48, totalVerses: 1273, canonOrder: 26, dateLabel: '~593 – 571 BC', note: 'Priest and prophet among the exiles in Babylon, seeing visions of God’s glory, dry bones, and renewal.' },
    { id: 'DAN', name: 'Daniel', abbr: 'Dan', testament: 'OT', era: 'exile', chapters: 12, totalVerses: 357, canonOrder: 27, dateLabel: '~605 – 536 BC', note: 'Faithful witness in the courts of Babylon and Persia, with visions of God’s everlasting kingdom.' },
    { id: '2CH', name: '2 Chronicles', abbr: '2 Chr', testament: 'OT', era: 'exile', chapters: 36, totalVerses: 822, canonOrder: 14, dateLabel: '~970 – 538 BC', note: 'Recounts Judah’s kings and temple heritage, ending directly with King Cyrus’s 538 BC decree to return.' },
    { id: 'EZR', name: 'Ezra', abbr: 'Ezra', testament: 'OT', era: 'exile', chapters: 10, totalVerses: 280, canonOrder: 15, dateLabel: '~538 – 458 BC', note: 'Picks up seamlessly from 2 Chronicles 36: the exiles return, rebuild the temple, and renew covenant life.' },
    { id: 'HAG', name: 'Haggai', abbr: 'Hag', testament: 'OT', era: 'exile', chapters: 2, totalVerses: 38, canonOrder: 37, dateLabel: '520 BC', note: 'Prophesied alongside Ezra 5–6, urging the returned exiles to finish rebuilding the temple.' },
    { id: 'ZEC', name: 'Zechariah', abbr: 'Zech', testament: 'OT', era: 'exile', chapters: 14, totalVerses: 211, canonOrder: 38, dateLabel: '520 – 518 BC', note: 'Contemporary of Haggai, offering vivid night visions and rich prophecies of the coming Messianic King.' },
    { id: 'EST', name: 'Esther', abbr: 'Esth', testament: 'OT', era: 'exile', chapters: 10, totalVerses: 167, canonOrder: 17, dateLabel: '~483 – 473 BC', note: 'Set in Persia under King Xerxes (between Ezra 6 and 7), celebrating God’s unseen providence.' },
    { id: 'NEH', name: 'Nehemiah', abbr: 'Neh', testament: 'OT', era: 'exile', chapters: 13, totalVerses: 406, canonOrder: 16, dateLabel: '~445 – 432 BC', note: 'Cupbearer turned governor who rebuilds Jerusalem’s walls in 52 days and leads spiritual renewal.' },
    { id: 'MAL', name: 'Malachi', abbr: 'Mal', testament: 'OT', era: 'exile', chapters: 4, totalVerses: 55, canonOrder: 39, dateLabel: '~430 BC', note: 'The final Old Testament prophet—contemporary with Nehemiah—heralding the messenger who prepares the Lord’s way.' },

    // --- ERA 7: THE GOSPELS & EARLY CHURCH ---
    { id: 'MAT', name: 'Matthew', abbr: 'Matt', testament: 'NT', era: 'gospels', chapters: 28, totalVerses: 1071, canonOrder: 40, dateLabel: '~4 BC – AD 33', note: 'Presents Jesus as the promised Messiah and King who fulfills the Law and the Prophets.' },
    { id: 'MRK', name: 'Mark', abbr: 'Mark', testament: 'NT', era: 'gospels', chapters: 16, totalVerses: 678, canonOrder: 41, dateLabel: '~AD 27 – 33', note: 'Fast-paced Gospel portraying Jesus as the mighty Son of God who came to serve and give His life.' },
    { id: 'LUK', name: 'Luke', abbr: 'Luke', testament: 'NT', era: 'gospels', chapters: 24, totalVerses: 1151, canonOrder: 42, dateLabel: '~4 BC – AD 33', note: 'Carefully investigated account highlighting Jesus’ compassion for the outsider and salvation for all nations.' },
    { id: 'JHN', name: 'John', abbr: 'John', testament: 'NT', era: 'gospels', chapters: 21, totalVerses: 879, canonOrder: 43, dateLabel: '~AD 27 – 33', note: 'The Word made flesh—seven signs and “I AM” declarations written that readers may believe and have life.' },
    { id: 'ACT', name: 'Acts', abbr: 'Acts', testament: 'NT', era: 'gospels', chapters: 28, totalVerses: 1007, canonOrder: 44, dateLabel: '~AD 33 – 62', note: 'Luke’s sequel tracing the Holy Spirit’s work through Peter, Paul, and the expanding early church.' },

    // --- ERA 8: EPISTLES & REVELATION ---
    { id: 'ROM', name: 'Romans', abbr: 'Rom', testament: 'NT', era: 'epistles', chapters: 16, totalVerses: 433, canonOrder: 45, dateLabel: '~AD 57', note: 'Paul’s grand exposition of the Gospel: righteousness by faith, life in the Spirit, and transformed living.' },
    { id: '1CO', name: '1 Corinthians', abbr: '1 Cor', testament: 'NT', era: 'epistles', chapters: 16, totalVerses: 437, canonOrder: 46, dateLabel: '~AD 55', note: 'Pastoral wisdom on church unity, holiness, love (ch. 13), spiritual gifts, and the resurrection.' },
    { id: '2CO', name: '2 Corinthians', abbr: '2 Cor', testament: 'NT', era: 'epistles', chapters: 13, totalVerses: 257, canonOrder: 47, dateLabel: '~AD 55 – 56', note: 'Paul’s deeply personal letter on comfort in affliction, reconciliation, generosity, and strength in weakness.' },
    { id: 'GAL', name: 'Galatians', abbr: 'Gal', testament: 'NT', era: 'epistles', chapters: 6, totalVerses: 149, canonOrder: 48, dateLabel: '~AD 48 – 49', note: 'Passionate defense of justification by grace through faith and freedom in the Spirit.' },
    { id: 'EPH', name: 'Ephesians', abbr: 'Eph', testament: 'NT', era: 'epistles', chapters: 6, totalVerses: 155, canonOrder: 49, dateLabel: '~AD 60 – 62', note: 'Every spiritual blessing in Christ, the unity of the church, and standing firm in the armor of God.' },
    { id: 'PHP', name: 'Philippians', abbr: 'Phil', testament: 'NT', era: 'epistles', chapters: 4, totalVerses: 104, canonOrder: 50, dateLabel: '~AD 61 – 62', note: 'Written from imprisonment, overflowing with joy, humility, and single-minded devotion to Christ.' },
    { id: 'COL', name: 'Colossians', abbr: 'Col', testament: 'NT', era: 'epistles', chapters: 4, totalVerses: 95, canonOrder: 51, dateLabel: '~AD 60 – 62', note: 'Exalts the supremacy and sufficiency of Christ—the image of the invisible God—over all creation.' },
    { id: '1TH', name: '1 Thessalonians', abbr: '1 Thess', testament: 'NT', era: 'epistles', chapters: 5, totalVerses: 89, canonOrder: 52, dateLabel: '~AD 50 – 51', note: 'Encourages a young church in steadfast faith, holy living, and hope in the Lord’s return.' },
    { id: '2TH', name: '2 Thessalonians', abbr: '2 Thess', testament: 'NT', era: 'epistles', chapters: 3, totalVerses: 47, canonOrder: 53, dateLabel: '~AD 51', note: 'Clarifies endurance under persecution, the Day of the Lord, and faithful daily work.' },
    { id: '1TI', name: '1 Timothy', abbr: '1 Tim', testament: 'NT', era: 'epistles', chapters: 6, totalVerses: 113, canonOrder: 54, dateLabel: '~AD 62 – 64', note: 'Guidance for healthy church leadership, sound doctrine, prayer, and godliness.' },
    { id: '2TI', name: '2 Timothy', abbr: '2 Tim', testament: 'NT', era: 'epistles', chapters: 4, totalVerses: 83, canonOrder: 55, dateLabel: '~AD 66 – 67', note: 'Paul’s final letter, charging Timothy to guard the Gospel and preach the God-breathed Scriptures.' },
    { id: 'TIT', name: 'Titus', abbr: 'Titus', testament: 'NT', era: 'epistles', chapters: 3, totalVerses: 46, canonOrder: 56, dateLabel: '~AD 63 – 65', note: 'How saving grace trains believers to live self-controlled, upright, and good-work-filled lives.' },
    { id: 'PHM', name: 'Philemon', abbr: 'Phlm', testament: 'NT', era: 'epistles', chapters: 1, totalVerses: 25, canonOrder: 57, dateLabel: '~AD 60 – 62', note: 'A brief, moving appeal for forgiveness and Christian brotherhood between Philemon and Onesimus.' },
    { id: 'HEB', name: 'Hebrews', abbr: 'Heb', testament: 'NT', era: 'epistles', chapters: 13, totalVerses: 303, canonOrder: 58, dateLabel: '~AD 65 – 69', note: 'Shows how Jesus is the supreme High Priest and final fulfillment of the Old Testament sacrifices.' },
    { id: 'JAS', name: 'James', abbr: 'Jas', testament: 'NT', era: 'epistles', chapters: 5, totalVerses: 108, canonOrder: 59, dateLabel: '~AD 45 – 49', note: 'Practical New Testament wisdom calling believers to active faith, humble speech, and endurance.' },
    { id: '1PE', name: '1 Peter', abbr: '1 Pet', testament: 'NT', era: 'epistles', chapters: 5, totalVerses: 105, canonOrder: 60, dateLabel: '~AD 62 – 64', note: 'Living hope for believers scattered as exiles, following Christ’s footsteps through suffering.' },
    { id: '2PE', name: '2 Peter', abbr: '2 Pet', testament: 'NT', era: 'epistles', chapters: 3, totalVerses: 61, canonOrder: 61, dateLabel: '~AD 65 – 68', note: 'Calls Christians to grow in grace, trust prophetic Scripture, and wait eagerly for the new earth.' },
    { id: '1JN', name: '1 John', abbr: '1 John', testament: 'NT', era: 'epistles', chapters: 5, totalVerses: 105, canonOrder: 62, dateLabel: '~AD 85 – 95', note: 'Assurance of eternal life grounded in truth, obedience, and loving one another because God is love.' },
    { id: '2JN', name: '2 John', abbr: '2 John', testament: 'NT', era: 'epistles', chapters: 1, totalVerses: 13, canonOrder: 63, dateLabel: '~AD 85 – 95', note: 'Walking in truth and love while exercising discernment against false teachers.' },
    { id: '3JN', name: '3 John', abbr: '3 John', testament: 'NT', era: 'epistles', chapters: 1, totalVerses: 14, canonOrder: 64, dateLabel: '~AD 85 – 95', note: 'Commends faithful hospitality toward Gospel workers and warns against prideful leadership.' },
    { id: 'JUD', name: 'Jude', abbr: 'Jude', testament: 'NT', era: 'epistles', chapters: 1, totalVerses: 25, canonOrder: 65, dateLabel: '~AD 65 – 80', note: 'Urges believers to contend for the faith once delivered to the saints, closing with a soaring doxology.' },
    { id: 'REV', name: 'Revelation', abbr: 'Rev', testament: 'NT', era: 'epistles', chapters: 22, totalVerses: 404, canonOrder: 66, dateLabel: '~AD 95 – 96', note: 'John’s apocalyptic vision of the Lamb on the throne, Christ’s victory, and God dwelling with His people forever.' }
  ];

  // Notable chapter verse counts so daily reading lengths stay consistently ~12-15 minutes
  // (especially preventing Psalm 119's 176 verses or Numbers 7's 89 verses from bunching with other long chapters).
  const CHAPTER_WEIGHT_OVERRIDES = {
    'GEN:24': 67, 'GEN:31': 55, 'GEN:41': 57,
    'EXO:12': 51, 'EXO:25': 40, 'EXO:26': 37, 'EXO:39': 43,
    'LEV:13': 59, 'LEV:14': 57, 'LEV:26': 46,
    'NUM:1': 54, 'NUM:7': 89, 'NUM:11': 35, 'NUM:26': 65, 'NUM:31': 54, 'NUM:33': 56,
    'DEU:28': 68, 'DEU:32': 52,
    'JOS:15': 63, 'JDG:9': 57, 'JDG:20': 48,
    '1SA:14': 52, '1SA:17': 58, '1SA:25': 44,
    '2SA:22': 51, '1CH:6': 81, '1CH:11': 47, '1CH:16': 43,
    '1KI:8': 66, '1KI:18': 46, '1KI:22': 53,
    '2KI:4': 44, '2KI:10': 36, '2KI:17': 41, '2KI:18': 37, '2KI:19': 37, '2KI:23': 37,
    '2CH:6': 42, '2CH:29': 36, 'EZR:2': 70, 'NEH:7': 73,
    'JER:51': 64, 'EZK:16': 63, 'EZK:23': 49, 'EZK:40': 49, 'DAN:2': 49, 'DAN:11': 45,
    'MAT:13': 58, 'MAT:26': 75, 'MAT:27': 66,
    'MRK:6': 56, 'MRK:9': 50, 'MRK:14': 72,
    'LUK:1': 80, 'LUK:2': 52, 'LUK:8': 56, 'LUK:9': 62, 'LUK:11': 54, 'LUK:12': 59, 'LUK:22': 71, 'LUK:23': 56, 'LUK:24': 53,
    'JHN:6': 71, 'JHN:8': 59, 'JHN:11': 57, 'JHN:12': 50,
    'ACT:7': 60, 'ACT:13': 52, 'ACT:27': 44, '1CO:15': 58
  };

  // Accurate verse counts for all 150 Psalms so short Psalms group naturally and Psalm 119 gets its own day
  const PSALM_VERSES = [
    6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,
    13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,
    13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,
    8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,
    16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,
    8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,
    8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,
    10,7,12,15,21,10,20,14,9,6
  ];

  // Exact verse counts for all 260 New Testament chapters (sum = 7,957 verses)
  // Used to create 365 balanced daily New Testament readings paired with daily Old Testament readings.
  const NT_CHAPTER_VERSES = {
    MAT: [25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],
    MRK: [45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20],
    LUK: [80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],
    JHN: [51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],
    ACT: [26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],
    ROM: [32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27],
    '1CO': [31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],
    '2CO': [24,17,18,18,21,18,16,24,15,18,33,21,14],
    GAL: [24,21,29,31,26,18],
    EPH: [23,22,21,32,33,24],
    PHP: [30,30,21,23],
    COL: [29,23,25,18],
    '1TH': [10,20,13,18,28],
    '2TH': [12,17,18],
    '1TI': [20,15,16,16,25,21],
    '2TI': [18,26,17,22],
    TIT: [16,15,15],
    PHM: [25],
    HEB: [14,18,19,16,14,20,28,13,28,39,40,29,25],
    JAS: [27,26,18,17,20],
    '1PE': [25,25,22,19,14],
    '2PE': [21,22,18],
    '1JN': [10,29,24,21,21],
    '2JN': [13],
    '3JN': [14],
    JUD: [25],
    REV: [20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21]
  };

  const BOOK_MAP = Object.create(null);
  BOOKS.forEach(function (b, idx) {
    b.planOrder = idx + 1;
    BOOK_MAP[b.id] = b;
  });

  const ERA_MAP = Object.create(null);
  ERAS.forEach(function (e) {
    ERA_MAP[e.id] = e;
  });

  // Traditional Hebrew Bible (Tanakh) divisions & book sequence (39 Protestant-equivalent books)
  const TANAKH_SECTIONS = [
    {
      id: 'torah',
      number: 1,
      testament: 'OT',
      name: 'Torah (The Teaching / Law)',
      dates: 'Genesis – Deuteronomy',
      color: '#8B5A2B',
      summary: 'The Five Books of Moses: creation, the patriarchs, deliverance from Egypt, Sinai covenant, and entry toward the Promised Land.'
    },
    {
      id: 'neviim',
      number: 2,
      testament: 'OT',
      name: 'Nevi’im (The Prophets)',
      dates: 'Joshua – Malachi',
      color: '#6C3C5E',
      summary: 'The Former Prophets (Joshua, Judges, Samuel, Kings) and Latter Prophets (Isaiah, Jeremiah, Ezekiel, and the Twelve Minor Prophets).'
    },
    {
      id: 'ketuvim',
      number: 3,
      testament: 'OT',
      name: 'Ketuvim (The Writings)',
      dates: 'Psalms – 2 Chronicles',
      color: '#2F5D62',
      summary: 'Poetry, wisdom, the Five Megillot (scrolls), Daniel, Ezra–Nehemiah, and Chronicles concluding the Hebrew Bible with the return to Zion.'
    }
  ];

  const TANAKH_ORDER_IDS = [
    // Torah (5)
    'GEN', 'EXO', 'LEV', 'NUM', 'DEU',
    // Nevi'im - Former Prophets (6) + Latter Prophets (15)
    'JOS', 'JDG', '1SA', '2SA', '1KI', '2KI',
    'ISA', 'JER', 'EZK',
    'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL',
    // Ketuvim (13)
    'PSA', 'PRO', 'JOB', 'SNG', 'RUT', 'LAM', 'ECC', 'EST', 'DAN', 'EZR', 'NEH', '1CH', '2CH'
  ];

  TANAKH_ORDER_IDS.forEach(function (id, idx) {
    const b = BOOK_MAP[id];
    if (b) {
      b.tanakhOrder = idx + 1;
      b.tanakhSection = idx < 5 ? 'torah' : (idx < 26 ? 'neviim' : 'ketuvim');
    }
  });

  // Standard Canonical Bible sections (for non-chronological plans)
  const CANONICAL_SECTIONS = [
    { id: 'law', number: 1, testament: 'OT', name: 'The Law (Pentateuch)', dates: 'Genesis – Deuteronomy', color: '#8B5A2B', summary: 'The five foundational books of Moses.' },
    { id: 'history', number: 2, testament: 'OT', name: 'Historical Books', dates: 'Joshua – Esther', color: '#9C4221', summary: 'Israel’s history from entering Canaan through the monarchy, exile, and return.' },
    { id: 'poetry', number: 3, testament: 'OT', name: 'Poetry & Wisdom', dates: 'Job – Song of Solomon', color: '#8B3A2F', summary: 'Israel’s songs of worship, prayers, proverbs, and wisdom literature.' },
    { id: 'major-prophets', number: 4, testament: 'OT', name: 'Major Prophets', dates: 'Isaiah – Daniel', color: '#6C3C5E', summary: 'The longer prophetic books calling Judah and the nations back to God.' },
    { id: 'minor-prophets', number: 5, testament: 'OT', name: 'Minor Prophets (The Twelve)', dates: 'Hosea – Malachi', color: '#2F5D62', summary: 'Twelve concise prophetic books spanning the divided kingdom through post-exilic restoration.' },
    { id: 'gospels', number: 6, testament: 'NT', name: 'Gospels & Acts', dates: 'Matthew – Acts', color: '#2E6F4E', summary: 'The life, death, and resurrection of Jesus Christ and the growth of the early church.' },
    { id: 'epistles', number: 7, testament: 'NT', name: 'Epistles & Revelation', dates: 'Romans – Revelation', color: '#3B4D7A', summary: 'Apostolic letters to the churches and John’s vision of the new creation.' }
  ];

  BOOKS.forEach(function (b) {
    const c = b.canonOrder;
    if (c <= 5) b.canonSection = 'law';
    else if (c <= 17) b.canonSection = 'history';
    else if (c <= 22) b.canonSection = 'poetry';
    else if (c <= 27) b.canonSection = 'major-prophets';
    else if (c <= 39) b.canonSection = 'minor-prophets';
    else if (c <= 44) b.canonSection = 'gospels';
    else b.canonSection = 'epistles';
  });

  // Exact Sefaria API book titles for all 39 Hebrew Bible (OT) books
  const SEFARIA_BOOK_MAP = {
    GEN: 'Genesis', EXO: 'Exodus', LEV: 'Leviticus', NUM: 'Numbers', DEU: 'Deuteronomy',
    JOS: 'Joshua', JDG: 'Judges', RUT: 'Ruth',
    '1SA': 'I_Samuel', '2SA': 'II_Samuel', '1KI': 'I_Kings', '2KI': 'II_Kings',
    '1CH': 'I_Chronicles', '2CH': 'II_Chronicles',
    EZR: 'Ezra', NEH: 'Nehemiah', EST: 'Esther',
    JOB: 'Job', PSA: 'Psalms', PRO: 'Proverbs', ECC: 'Ecclesiastes', SNG: 'Song_of_Songs',
    ISA: 'Isaiah', JER: 'Jeremiah', LAM: 'Lamentations', EZK: 'Ezekiel', DAN: 'Daniel',
    HOS: 'Hosea', JOL: 'Joel', AMO: 'Amos', OBA: 'Obadiah', JON: 'Jonah', MIC: 'Micah',
    NAM: 'Nahum', HAB: 'Habakkuk', ZEP: 'Zephaniah', HAG: 'Haggai', ZEC: 'Zechariah', MAL: 'Malachi'
  };

  function getChapterVerseEstimate(bookId, chapterNum) {
    if (bookId === 'PSA') {
      return PSALM_VERSES[chapterNum - 1] || 16;
    }
    if (NT_CHAPTER_VERSES[bookId]) {
      return NT_CHAPTER_VERSES[bookId][chapterNum - 1] || 25;
    }
    const key = bookId + ':' + chapterNum;
    if (CHAPTER_WEIGHT_OVERRIDES[key]) {
      return CHAPTER_WEIGHT_OVERRIDES[key];
    }
    const book = BOOK_MAP[bookId];
    return book ? Math.round(book.totalVerses / book.chapters) : 25;
  }

  function getBooksCanonical() {
    return BOOKS.slice().sort(function (a, b) {
      return a.canonOrder - b.canonOrder;
    });
  }

  function getBooksTanakh() {
    return TANAKH_ORDER_IDS.map(function (id) { return BOOK_MAP[id]; });
  }

  global.BibleData = {
    ERAS: ERAS,
    ERA_MAP: ERA_MAP,
    TANAKH_SECTIONS: TANAKH_SECTIONS,
    CANONICAL_SECTIONS: CANONICAL_SECTIONS,
    BOOKS: BOOKS,
    BOOK_MAP: BOOK_MAP,
    PSALM_VERSES: PSALM_VERSES,
    NT_CHAPTER_VERSES: NT_CHAPTER_VERSES,
    SEFARIA_BOOK_MAP: SEFARIA_BOOK_MAP,
    getChapterVerseEstimate: getChapterVerseEstimate,
    getBooksCanonical: getBooksCanonical,
    getBooksTanakh: getBooksTanakh
  };
})(window);
