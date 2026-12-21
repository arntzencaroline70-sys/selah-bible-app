/* ============================================================================
   kids-stories.js
   26 Faithful Bible Stories for Families & Children (Ages 1–10)
   13 Old Testament + 13 New Testament — each crafted in two age modes:
     • littleOnes  (Ages 1–4): Gentle, rhythmic bedtime retelling
     • growingKids (Ages 5–10): Vivid 4–5 paragraph family story
   Includes Memory Verse, Family Talk Questions, Bedtime Prayer, and direct
   1-tap jump to the real Scripture chapter inside the built-in Bible Reader.
   ============================================================================ */
(function (global) {
  'use strict';

  const STORIES = [
    // ==================== OLD TESTAMENT (13 STORIES) ====================
    {
      id: 'ot-01-creation',
      number: 1,
      testament: 'OT',
      title: 'God Makes the Wonderful World',
      subtitle: 'Creation & How Special You Are',
      refLabel: 'Genesis 1–2',
      bookId: 'GEN',
      chapter: 1,
      color: '#4F772D',
      littleOnes: {
        paragraphs: [
          'Long, long ago, before there were any trees or puppies or stars, there was only God.',
          'God spoke and said, “Let there be light!” Whoosh! Bright light shone everywhere.',
          'God painted the blue sky and filled the deep blue seas with wiggly fish. He made tall green trees, sweet apples, roaring lions, and fluffy little lambs.',
          'Then God made the very best thing of all: people—Adam and Eve! God looked at everything He made and smiled. “It is very good!”',
          'God made the sun, the moon, the stars, and God made YOU—and He loves you so very much.'
        ],
        prayer: 'Thank You, God, for making the bright sun, the animals, and me! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Before anything existed—before mountains, oceans, birds, or even time itself—God was already there, full of love and creativity. The earth was dark and empty, until God began to speak.',
          'On the first day, God said, “Let there be light,” and light burst through the darkness, making day and night. On the second day, He stretched out the wide blue sky. On the third day, He gathered the waters into roaring oceans so dry land appeared, bursting with green grass, bright flowers, and fruit trees.',
          'On the fourth day, God placed the golden sun to warm the day and the glowing moon and twinkling stars to shine at night. On the fifth day, He filled the seas with whales and darting fish, and the skies with eagles, robins, and songbirds. On the sixth day, He made every land creature—from tiny ants to towering giraffes and playful puppies.',
          'Last of all, God created something extra special: Adam and Eve, made in God’s own image so they could know Him, love Him, and care for His beautiful garden. God looked at all He had made and declared it “very good.” On the seventh day, God rested and enjoyed His creation.',
          'Every time you spot a sunset, hear a bird sing, or laugh with your family, you are seeing reminders of the generous Creator who designed you on purpose and loves you deeply.'
        ],
        prayer: 'Dear Creator God, thank You for making such an amazing world and for making me in Your image. Help me take good care of the people and creation You have given us. Amen.'
      },
      memoryVerse: {
        ref: 'Genesis 1:1',
        text: 'In the beginning, God created the heavens and the earth.'
      },
      talkQuestions: [
        'What is your favourite animal or thing in nature that God made?',
        'Why do you think God said people were “very good” and made in His image?',
        'How can we say thank you to God for His world this week?'
      ]
    },
    {
      id: 'ot-02-noah',
      number: 2,
      testament: 'OT',
      title: 'Noah and the Big Floating Boat',
      subtitle: 'Obeying God & His Rainbow Promise',
      refLabel: 'Genesis 6–9',
      bookId: 'GEN',
      chapter: 6,
      color: '#2E6F95',
      littleOnes: {
        paragraphs: [
          'Noah loved God and listened carefully to Him. One day, God told Noah, “Build a giant wooden boat, because big rain is coming!”',
          'Hammer, hammer, tap, tap! Noah obeyed God and built a huge floating boat called an ark.',
          'Two by two, the animals marched inside—two big elephants, two bouncy kangaroos, two chirpy birds, and two sleepy bears! Then God gently shut the door.',
          'Pitter-patter, splash, splash! The rain fell for forty days, and the boat floated safely on the water. God kept Noah, his family, and every animal safe and dry.',
          'When the sun came out again, God painted a bright, colourful rainbow in the sky to show He always keeps His promises!'
        ],
        prayer: 'Thank You, God, for keeping us safe and for always keeping Your promises! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Years after Adam and Eve, most people on earth forgot God and filled the world with cruelty and selfishness. This broke God’s heart. Yet one man, Noah, walked faithfully with God and tried to do what was right.',
          'God gave Noah an unusual mission: build a gigantic wooden boat—an ark longer than a football pitch—even though there was no rain cloud in sight! Neighbours probably wondered what Noah was doing, but Noah trusted God and kept working faithfully with his sons.',
          'When the ark was ready, God guided pairs of animals and birds from every kind right to the door. Noah’s family stepped inside with food for everyone, and the Lord Himself shut the heavy door. Soon the skies poured and deep springs burst open. For forty days and nights rain fell until water covered the mountains, yet the ark floated safely in God’s care.',
          'Finally the rain stopped, a wind blew, and Noah sent out a little dove. The second time, the dove returned holding a fresh green olive leaf in its beak! Dry land had returned. Noah’s family and all the creatures stepped out onto fresh ground, and Noah built an altar to thank God.',
          'God stretched a shimmering rainbow across the clouds as a lasting sign of His promise never again to flood the whole earth. Whenever we see a rainbow, we remember that God is faithful and keeps every promise He makes.'
        ],
        prayer: 'Lord God, thank You for Noah’s example of trusting and obeying You even when it felt hard. Help us obey You cheerfully and remember Your faithfulness whenever we see a rainbow. Amen.'
      },
      memoryVerse: {
        ref: 'Genesis 9:13',
        text: 'I set my rainbow in the cloud, and it will be a sign of a covenant between me and the earth.'
      },
      talkQuestions: [
        'Which animal on Noah’s ark would have been the funniest to look after?',
        'Was it easy or hard for Noah to build a huge boat before it even started raining? Why did he do it?',
        'What does a rainbow remind us about God?'
      ]
    },
    {
      id: 'ot-03-abraham',
      number: 3,
      testament: 'OT',
      title: 'Abraham Counts the Stars',
      subtitle: 'Trusting God’s Big Promises',
      refLabel: 'Genesis 15 & 21',
      bookId: 'GEN',
      chapter: 15,
      color: '#5C4D7D',
      littleOnes: {
        paragraphs: [
          'Abraham and Sarah were very old, and they had no children. They felt a little sad and wished for a baby.',
          'One starry night, God called Abraham outside. “Look up at the dark sky!” God said. “Try to count the twinkling stars!”',
          'One, two, three, four… there were way too many stars to count! God promised, “Your family will be just as big as all the stars in the sky!”',
          'Abraham believed God. Sure enough, God gave Abraham and Sarah a sweet baby boy named Isaac—which means “laughter”!',
          'Sarah laughed with joy, because nothing is too big or too hard for God.'
        ],
        prayer: 'Dear God, thank You that You hear our wishes and nothing is too hard for You! Amen.'
      },
      growingKids: {
        paragraphs: [
          'God asked Abraham and his wife Sarah to pack up their home and move to a brand-new land He would show them. Abraham didn’t even have a map, yet he trusted God and set out on the journey.',
          'Year after year went by, and Abraham and Sarah grew very old without any children of their own. Abraham wondered how God’s promise to bless the whole world through his family could ever come true.',
          'One night, God brought Abraham outside his tent under the wide desert sky. “Look up at the heavens and count the stars—if you can!” God said. “That is how many descendants you will have.” Even though it looked impossible, Abraham believed God’s word, and God counted Abraham’s trust as righteousness.',
          'Later, when Abraham was one hundred years old and Sarah was ninety, God fulfilled His promise! They welcomed a healthy baby boy and named him Isaac, which means “he laughs,” because God had turned their long waiting into pure joy.',
          'From Abraham and Isaac’s family tree, many generations later, Jesus would be born—bringing God’s blessing to families from every nation on earth, including ours!'
        ],
        prayer: 'Faithful Father, thank You that You always keep Your promises in Your perfect time. Help us trust You even when we have to wait. Amen.'
      },
      memoryVerse: {
        ref: 'Genesis 15:6',
        text: 'He believed in the LORD; and he reckoned it to him for righteousness.'
      },
      talkQuestions: [
        'Have you ever had to wait a long time for something exciting? How did it feel?',
        'Why did Abraham and Sarah name their baby “Isaac” (Laughter)?',
        'How does looking at the night sky help us remember how big and faithful God is?'
      ]
    },
    {
      id: 'ot-04-joseph',
      number: 4,
      testament: 'OT',
      title: 'Joseph’s Colourful Coat & Forgiving Heart',
      subtitle: 'God Is With Us & Helps Us Forgive',
      refLabel: 'Genesis 37 & 45',
      bookId: 'GEN',
      chapter: 37,
      color: '#B5651D',
      littleOnes: {
        paragraphs: [
          'Joseph’s dad loved him very much and gave him a special bright, colourful coat—red, blue, yellow, and green!',
          'Joseph’s big brothers became jealous and were unkind to him. They sent Joseph far away to Egypt, and Joseph felt very lonely.',
          'But God never left Joseph! God helped Joseph become a wise helper to the king, storing up yummy grain so hungry people would have food to eat.',
          'Years later, Joseph’s brothers came needing food. Instead of being mean back, Joseph gave them giant hugs and said, “I forgive you!”',
          'God is always with us, and He helps us love and forgive others too.'
        ],
        prayer: 'Dear Jesus, thank You for always being with me. Please give me a kind and forgiving heart! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Joseph was one of twelve brothers, and his father Jacob gave him a richly decorated, colourful robe. Sadly, Joseph’s older brothers grew deeply jealous—especially when Joseph shared dreams showing that one day he would be a leader.',
          'One day, when Joseph came to check on his brothers in the fields, they grabbed his special coat, threw him into an empty well, and sold him to passing traders heading to Egypt. It was a terrible betrayal. In Egypt, Joseph worked hard as a servant and was even put in prison for something he didn’t do.',
          'Through every dark and unfair day, the Bible says, “The LORD was with Joseph.” God gave Joseph special wisdom to understand Pharaoh’s dreams—warning that seven years of plenty would be followed by seven years of severe famine. Pharaoh made Joseph governor over all Egypt to store food and save thousands of lives!',
          'When the famine reached Joseph’s own homeland, his ten older brothers travelled to Egypt to buy grain, never recognizing the mighty ruler in front of them. After testing their hearts, Joseph wept tears of love and revealed who he was: “I am your brother Joseph!”',
          'His brothers trembled in fear, expecting payback. Instead, Joseph hugged them and said, “Don’t be afraid. You meant to harm me, but God turned it into good to save many lives.” Joseph chose forgiveness, trusting that God’s loving plan is bigger than any hurt.'
        ],
        prayer: 'Loving God, thank You that You stay right beside us in both happy times and hard times. When someone hurts our feelings, help us choose kindness and forgiveness like Joseph did. Amen.'
      },
      memoryVerse: {
        ref: 'Genesis 50:20',
        text: 'As for you, you meant evil against me, but God meant it for good.'
      },
      talkQuestions: [
        'How did God stay with Joseph even when his brothers treated him unfairly?',
        'Why is forgiving someone so hard—and why does it make our hearts lighter?',
        'Is there anyone we need to show extra kindness or forgiveness to this week?'
      ]
    },
    {
      id: 'ot-05-baby-moses',
      number: 5,
      testament: 'OT',
      title: 'Baby Moses in the Basket',
      subtitle: 'God Watches Over Little Ones',
      refLabel: 'Exodus 2',
      bookId: 'EXO',
      chapter: 2,
      color: '#2A9D8F',
      littleOnes: {
        paragraphs: [
          'A sweet baby boy named Moses was born in Egypt, where an unkind king made a scary rule against Hebrew baby boys.',
          'Moses’ mummy loved him so much! She wove a cosy little basket, covered it so water couldn’t sneak in, and tucked baby Moses gently inside.',
          'She floated the basket among the tall green river reeds while big sister Miriam peeked quietly to watch over her baby brother.',
          'Soon, Pharaoh’s princess came to the river and heard a tiny cry! “Oh, what a sweet baby!” she said. Brave Miriam ran up and offered to find a nurse—and brought Moses’ very own mummy!',
          'God watched over little baby Moses, and God watches over you every day and every night.'
        ],
        prayer: 'Thank You, God, for watching over baby Moses and for watching over our family today! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Many years after Joseph, a new Pharaoh ruled Egypt who forgot all the good Joseph had done. He made God’s people, the Israelites, work as slaves and gave a cruel order that newborn Hebrew baby boys should not be allowed to live.',
          'When a faithful mother named Jochebed gave birth to a healthy baby boy, she hid him safely at home for three months. When his cries grew too loud to hide any longer, she prayed and made a clever plan.',
          'She wove a basket out of papyrus reeds, coated the outside with waterproof tar so it floated like a tiny boat, laid her baby inside, and placed it gently among the tall reeds along the edge of the River Nile. His brave big sister Miriam stood nearby to see what God would do.',
          'Just then, Pharaoh’s daughter came down to the river. Spotting the basket, she opened it and saw the little boy crying. Her heart melted with compassion! Quick-thinking Miriam stepped forward and asked, “Shall I go find one of the Hebrew women to nurse the baby for you?” The princess said yes—and Miriam ran straight home to bring Moses’ own mother!',
          'Not only was Moses’ life spared, he was cared for by his own mother and raised safely in the palace until God called him to lead Israel to freedom. Even when life looks scary, God is quietly working behind the scenes to protect and care for His people.'
        ],
        prayer: 'Dear Heavenly Father, thank You for caring for us with such tender love. Thank You for brave helpers like Moses’ mother and sister Miriam, and help us trust Your watchful care. Amen.'
      },
      memoryVerse: {
        ref: 'Psalm 121:7',
        text: 'The LORD will keep you from all evil. He will keep your soul.'
      },
      talkQuestions: [
        'How did Moses’ big sister Miriam help protect her baby brother?',
        'How can we look after younger children or friends who need help?',
        'What does this story show us about how carefully God watches over us?'
      ]
    },
    {
      id: 'ot-06-red-sea',
      number: 6,
      testament: 'OT',
      title: 'Walking Through the Red Sea',
      subtitle: 'God Makes a Way When We Feel Stuck',
      refLabel: 'Exodus 14',
      bookId: 'EXO',
      chapter: 14,
      color: '#1D6FA3',
      littleOnes: {
        paragraphs: [
          'Moses led God’s people out of Egypt toward a brand-new home. God guided them with a tall fluffy cloud by day and a glowing fire at night.',
          'Uh-oh! Suddenly they reached a huge blue sea in front of them, and Pharaoh’s noisy chariots were chasing behind them! Everyone felt scared.',
          'Moses said, “Don’t be afraid! Watch how God will save us!” Moses stretched his hand over the water.',
          'WHOOSH! God sent a mighty wind that pushed the sea wide open! Tall walls of sparkling water stood on the left and on the right, with a dry path right down the middle!',
          'God’s people walked safely across to the other side, singing and dancing to thank their mighty God.'
        ],
        prayer: 'Mighty God, thank You that when things feel scary, You always make a safe way for us! Amen.'
      },
      growingKids: {
        paragraphs: [
          'After Moses grew up, God sent him back to Egypt to free His people from slavery. At last Pharaoh let them leave, and God Himself led the huge crowd—a pillar of cloud guiding them by day and a pillar of fire lighting the night.',
          'Soon, however, Pharaoh changed his mind and raced after them with six hundred war chariots. Trapped between the wide Red Sea ahead and the charging army behind, the Israelites panicked and cried out to Moses.',
          'Moses stood tall and encouraged them: “Do not be afraid! Stand firm and watch the Lord rescue you today.” Then God told Moses to raise his staff and stretch out his hand over the sea.',
          'All night long, God drove the sea back with a powerful east wind. The deep waters split apart like towering glassy walls on both sides, revealing dry ground right across the seabed! Men, women, children, and flocks walked safely through to the far shore. When Pharaoh’s army rushed in after them, Moses stretched out his hand again and the waters flowed back, keeping Israel completely safe.',
          'On the other side, Moses and Miriam led the people in joyful songs of praise. Whenever we face a problem that looks impossible, we can remember the God who opens a path right through the middle of the sea.'
        ],
        prayer: 'Powerful Lord, thank You that no problem is too big for You. When we feel stuck or afraid, help us stand firm, pray, and trust You to make a way. Amen.'
      },
      memoryVerse: {
        ref: 'Exodus 14:14',
        text: 'The LORD will fight for you, and you shall be still.'
      },
      talkQuestions: [
        'What do you think it looked and sounded like walking between two giant walls of sea water?',
        'What did the people do as soon as they reached the other side safely?',
        'What is something hard or scary we can pray and ask God to help us with today?'
      ]
    },
    {
      id: 'ot-07-jericho',
      number: 7,
      testament: 'OT',
      title: 'The Walls of Jericho Fall Down',
      subtitle: 'Following God’s Surprising Instructions',
      refLabel: 'Joshua 6',
      bookId: 'JOS',
      chapter: 6,
      color: '#A0522D',
      littleOnes: {
        paragraphs: [
          'Joshua and God’s people reached a city named Jericho with giant, super-tall stone walls all around it.',
          'How could they ever get inside? God gave Joshua a surprising plan: “Don’t fight with swords! Just march quietly around the city once each day for six days.”',
          'March, march, march! Every day they walked quietly and obeyed God.',
          'On day seven, they marched around SEVEN times! Then the trumpets went TOOT-TOOT! Everyone gave a giant cheer—HOORAY!—and RUMBLE, CRASH! The huge walls fell flat down!',
          'Listening to God and trusting Him is always the very best plan.'
        ],
        prayer: 'Dear God, help me listen closely and obey You, even when Your plan surprises me! Amen.'
      },
      growingKids: {
        paragraphs: [
          'After forty years in the wilderness, Joshua led God’s people across the Jordan River into the Promised Land. Right in front of them stood Jericho, a fortress city locked tight behind massive, thick stone walls.',
          'Before any battle began, God gave Joshua a strategy nobody would ever have invented on their own. Instead of ladders or battering rams, the Israelites were to march silently around the city once a day for six days, carrying the Ark of God’s presence while seven priests blew ram’s-horn trumpets.',
          'Day one, day two, day three… the people marched in quiet faith while the guards on Jericho’s walls probably laughed down at them. Yet Joshua and the people kept obeying every single instruction.',
          'On the seventh day, they woke up at dawn and marched around Jericho seven whole times! On the seventh lap, the priests blew a long, loud blast on the trumpets, and Joshua cried, “Shout, for the Lord has given you the city!” A thunderous shout rose from the people—and instantly the mighty stone walls shook and collapsed flat to the ground! Only the house of faithful Rahab and her family was kept completely safe, just as promised.',
          'Jericho didn’t fall because Israel was the strongest army—it fell because they trusted and obeyed God. When we follow God’s ways in faith, He does wonders beyond our own strength.'
        ],
        prayer: 'Lord God, thank You that our strength comes from trusting You. Help us follow Your instructions with patience and courage, knowing You are always with us. Amen.'
      },
      memoryVerse: {
        ref: 'Joshua 1:9',
        text: 'Be strong and courageous. Don’t be afraid, neither be dismayed: for the LORD your God is with you wherever you go.'
      },
      talkQuestions: [
        'Why do you think God asked the people to march quietly for six days instead of shouting right away?',
        'How did God remember to keep Rahab and her family safe?',
        'What is one thing God asks us to obey even when it feels unusual or hard?'
      ]
    },
    {
      id: 'ot-08-ruth',
      number: 8,
      testament: 'OT',
      title: 'Ruth’s Kindness and Loyalty',
      subtitle: 'Being a True Friend & Loving Family',
      refLabel: 'Ruth 1–4',
      bookId: 'RUT',
      chapter: 1,
      color: '#C27D2E',
      littleOnes: {
        paragraphs: [
          'Naomi was very sad and had to walk a long way back to her hometown of Bethlehem all by herself.',
          'Her daughter-in-law Ruth gave Naomi a warm hug and said, “I love you, Naomi! Wherever you go, I will go too, and your God will be my God!”',
          'When they arrived, Ruth worked kindly in the golden barley fields gathering grain so Naomi would have yummy bread to eat.',
          'A generous man named Boaz noticed how kind and helpful Ruth was. He made sure she had plenty of food, and soon Ruth and Boaz got married and had a baby boy!',
          'God smiles when we stay loyal and kind to our family and friends.'
        ],
        prayer: 'Dear God, thank You for my family and friends. Help me be kind, gentle, and helpful like Ruth! Amen.'
      },
      growingKids: {
        paragraphs: [
          'After losing her husband and both of her sons in a foreign land, Naomi felt heartbroken and decided to return home to Bethlehem. She urged her two daughters-in-law to go back to their own mothers’ homes where life would be easier.',
          'Orpah kissed Naomi goodbye with tears, but Ruth clung lovingly to Naomi and made one of the most faithful promises in the Bible: “Wherever you go, I will go. Your people will be my people, and your God will be my God.” Ruth refused to let Naomi walk alone.',
          'Arriving in Bethlehem with very little, Ruth went out early each morning into the barley fields to gather leftover stalks of grain—a provision God’s law had made for people in need. God led her to the field of Boaz, a kind, honourable man who happened to be a relative of Naomi’s family.',
          'Boaz heard how lovingly Ruth had cared for Naomi. He told his workers to protect Ruth, share their lunch with her, and drop extra bundles of grain right in her path! Before long, Boaz lovingly married Ruth and cared for Naomi too, turning Naomi’s sorrow into joyful celebration when baby Obed was born.',
          'Best of all, God wove Ruth’s quiet faithfulness into His greatest story: baby Obed grew up to be the grandfather of King David—and an ancestor of Jesus Christ Himself!'
        ],
        prayer: 'Gracious Father, thank You for Ruth’s loyal love and Boaz’s generous heart. Show us ways we can encourage and help someone who feels lonely or sad this week. Amen.'
      },
      memoryVerse: {
        ref: 'Ruth 1:16',
        text: 'Where you go, I will go... Your people will be my people, and your God my God.'
      },
      talkQuestions: [
        'How did Ruth show real love to Naomi when Naomi was feeling sad?',
        'How did Boaz show kindness and generosity in his fields?',
        'What is one practical way we can care for someone in our family or church?'
      ]
    },
    {
      id: 'ot-09-david-goliath',
      number: 9,
      testament: 'OT',
      title: 'Young David and the Giant Goliath',
      subtitle: 'Brave Because God Is Bigger Than Any Giant',
      refLabel: '1 Samuel 17',
      bookId: '1SA',
      chapter: 17,
      color: '#8B3A2F',
      littleOnes: {
        paragraphs: [
          'A giant soldier named Goliath was SUPER tall, wearing shiny heavy armour and shouting loud scary words at God’s people. Every soldier hid in fear!',
          'Along came young shepherd boy David, bringing cheese and bread to his big brothers. David wasn’t afraid, because he knew God is much bigger than any giant!',
          'David didn’t wear heavy armour. He picked up five smooth little stones from a cool stream and held his shepherd’s sling.',
          'David stepped out bravely and said, “God is with me!” Swish, swish, ZIP! One little stone flew straight through the air—and THUMP! Down tumbled giant Goliath!',
          'Even when you are small, God is big and strong and right beside you!'
        ],
        prayer: 'Dear God, thank You that even when I am little, You make me brave because You are always with me! Amen.'
      },
      growingKids: {
        paragraphs: [
          'For forty days, a towering Philistine warrior named Goliath—over nine feet tall, clad in bronze armour and carrying a massive spear—marched into the valley and mocked Israel’s army and their God. Even Israel’s bravest soldiers shook in their boots.',
          'Meanwhile, young David was back home tending his father’s sheep. When his dad sent him to deliver bread and roasted grain to his older brothers at the camp, David heard Goliath insulting the living God. “Who is this giant to defy God’s army?” David asked. “I will go fight him!”',
          'King Saul tried putting his own heavy royal armour on David, but it was far too huge for him to walk in. David took it off. “The Lord rescued me from a lion and a bear while protecting my sheep,” David said confidently. “He will rescue me now too.”',
          'Walking down to the brook, David chose five smooth stones, tucked them in his shepherd’s pouch, and ran toward Goliath with just his sling. Goliath laughed at the boy, but David called back, “You come against me with sword and spear, but I come against you in the name of the Lord Almighty!”',
          'David loaded one smooth stone, swung his sling, and let it fly. God guided the stone right to Goliath’s forehead, and the giant crashed face-down to the ground! That day everyone learned that God doesn’t measure people by how big or tall they are—He looks for hearts that trust Him completely.'
        ],
        prayer: 'Almighty God, thank You that we don’t have to be the biggest or strongest to serve You. Give us David’s courage to trust You whenever we face big worries or challenges. Amen.'
      },
      memoryVerse: {
        ref: '1 Samuel 17:47',
        text: 'For the battle is the LORD’s.'
      },
      talkQuestions: [
        'Why did David take off King Saul’s heavy armour before facing Goliath?',
        'How did remembering how God helped him with the lion and the bear give David courage?',
        'What “giants” (like fears, tough schoolwork, or unkindness) can we ask God to help us face?'
      ]
    },
    {
      id: 'ot-10-good-shepherd',
      number: 10,
      testament: 'OT',
      title: 'The Lord Is My Shepherd',
      subtitle: 'Psalm 23 — Safe, Loved & Cared For',
      refLabel: 'Psalm 23',
      bookId: 'PSA',
      chapter: 23,
      color: '#3B7A57',
      littleOnes: {
        paragraphs: [
          'When David looked after fluffy little lambs on the sunny green hills, he knew just what a loving shepherd does.',
          'A good shepherd leads his lambs to soft green grass and cool, gentle streams so they are never hungry or thirsty.',
          'When night comes and the path gets dark, the shepherd stays right beside his sheep with his wooden staff to keep them cosy and safe.',
          'David wrote a beautiful song to God: “The Lord is MY Shepherd! I have everything I need!”',
          'Whenever you lie down to sleep or walk through your day, God is your Good Shepherd, loving you forever.'
        ],
        prayer: 'Thank You, Jesus, for being my Good Shepherd who loves me and keeps me safe tonight! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Long before David became king of Israel, he spent quiet days and starry nights on the hills around Bethlehem looking after his family’s flock of sheep. Sheep can easily wander off or get frightened, so they depend completely on a caring shepherd.',
          'David remembered how he searched out soft green pastures where his sheep could rest, and calm, still pools of water where they weren’t scared to drink. Thinking of God’s tender care for him, David picked up his harp and wrote Psalm 23—the most beloved song in the whole Bible.',
          '“The Lord is my shepherd,” David sang. “I shall lack nothing.” David wasn’t saying life is always easy—he even sang about walking through “the valley of the shadow of death,” those dark, scary moments when we feel worried or sad. Yet even there, David promised, “I will fear no evil, for You are with me.”',
          'A shepherd carried two tools: a sturdy rod to chase away wolves and a curved staff to gently hook a wandering lamb back onto the safe path. In the same way, God protects us and guides us gently toward what is good and true.',
          'Years later, Jesus said, “I am the Good Shepherd” (John 10:11). Knowing Jesus means we never have to walk alone—His goodness and lovingkindness follow us every single day of our lives!'
        ],
        prayer: 'Dear Good Shepherd, thank You for leading us, protecting us, and filling our hearts with peace. When shadows feel scary, remind us that You are right beside us. Amen.'
      },
      memoryVerse: {
        ref: 'Psalm 23:1',
        text: 'The LORD is my shepherd: I shall lack nothing.'
      },
      talkQuestions: [
        'What are some ways a shepherd takes care of his sheep?',
        'What helps you feel peaceful when it’s dark or when you feel worried?',
        'Can we try learning the first line of Psalm 23 together right now?'
      ]
    },
    {
      id: 'ot-11-jonah',
      number: 11,
      testament: 'OT',
      title: 'Jonah and the Big Fish',
      subtitle: 'God’s Second Chances & Love for Everyone',
      refLabel: 'Jonah 1–3',
      bookId: 'JON',
      chapter: 1,
      color: '#26619C',
      littleOnes: {
        paragraphs: [
          'God told Jonah, “Go to the big city of Nineveh and tell the people I love them and want them to do what is right!”',
          'Oh dear! Jonah didn’t want to go. He ran the opposite way and hopped onto a sailing ship far out on the sea.',
          'WHOOSH! A wild, wavy storm rocked the boat! Jonah knew he had disobeyed, so he ended up splashing right into the big waves—and GULP! God sent a giant fish to swallow Jonah safely inside its tummy!',
          'Inside the dark fish, Jonah prayed, “I’m sorry, God! Thank You for saving me!” Three days later—SPLASH!—the big fish burped Jonah right onto the sunny dry beach!',
          'God gave Jonah a second chance. Jonah went to Nineveh, told them about God, and the whole city said sorry and turned to God!'
        ],
        prayer: 'Dear God, thank You for hearing our prayers anywhere and for giving us second chances! Amen.'
      },
      growingKids: {
        paragraphs: [
          'God called His prophet Jonah to travel east to Nineveh, a giant and famously cruel city, to warn the people to turn away from their wrongdoing. Jonah knew how merciful God is—and honestly, Jonah didn’t want his enemies to be forgiven! So he headed west instead, buying a ticket on a ship sailing as far away as he could go.',
          'You cannot outrun God. Soon a fierce storm slammed the ship with towering waves. The terrified sailors threw cargo overboard and begged Jonah for answers. Jonah confessed he was running from the God who made the sea and dry land, and told them to throw him overboard so the storm would calm.',
          'As soon as Jonah hit the water, the sea grew completely still—and God provided an enormous fish to rescue him! For three days and three nights inside the fish’s belly, Jonah prayed from the bottom of his heart, thanking God for saving his life and promising to obey.',
          'At God’s command, the giant fish swam to shore and spat Jonah safely onto dry land. God graciously spoke a second time: “Go to Nineveh.” This time Jonah obeyed! He walked through the massive city proclaiming God’s message—and to Jonah’s amazement, everyone from the king on his throne to the humblest citizen repented and asked God for mercy.',
          'God happily forgave the whole city! Jonah’s adventure reminds us of two wonderful truths: God hears us wherever we pray, and God’s compassionate heart wants every person—even people we find hard to like—to know His forgiveness.'
        ],
        prayer: 'Merciful God, thank You that You never give up on us when we make mistakes. Give us joyful, obedient hearts that want everyone to experience Your love and forgiveness. Amen.'
      },
      memoryVerse: {
        ref: 'Jonah 2:2',
        text: 'I called because of my affliction to the LORD. He answered me.'
      },
      talkQuestions: [
        'Why did Jonah try to run away instead of going to Nineveh?',
        'What did Jonah do while he was inside the big fish?',
        'How does it feel to know God gives second chances when we say sorry?'
      ]
    },
    {
      id: 'ot-12-esther',
      number: 12,
      testament: 'OT',
      title: 'Queen Esther’s Brave Voice',
      subtitle: 'Speaking Up to Help Others',
      refLabel: 'Esther 4–7',
      bookId: 'EST',
      chapter: 4,
      color: '#9B4D6B',
      littleOnes: {
        paragraphs: [
          'Esther was a kind young woman who became queen in a big, sparkling palace.',
          'One day, a mean man named Haman tricked the king into making a terrible rule that would hurt Esther’s people. Everyone was very frightened!',
          'Esther’s uncle Mordecai asked her to speak to the king to save them. Esther felt nervous, so she asked all her friends to pray with her for three days.',
          'Then Queen Esther put on her royal dress, stepped bravely into the throne room, and told the king the truth! The king listened, stopped the mean plan, and kept God’s people safe!',
          'God can use YOUR brave, kind voice to stand up and help others too.'
        ],
        prayer: 'Dear God, please make me brave and kind so I can speak up and help people who need a friend! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Esther was an orphan girl raised with love by her older cousin Mordecai in the great empire of Persia. Because of her grace and beauty, she was chosen to become Queen—though nobody in the palace yet knew she belonged to God’s people, the Jews.',
          'Soon a proud, wicked official named Haman grew furious when Mordecai refused to bow down and worship him. Haman tricked King Xerxes into signing a dreadful law ordering all Jewish people in the empire to be destroyed on a single day.',
          'Mordecai sent urgent word to Esther: she was the only one who could plead with the king. Yet approaching the king without being invited could cost Esther her own life! Mordecai sent back unforgettable words: “Who knows whether you have come to the kingdom for just such a time as this?”',
          'Esther chose courage over fear. She asked Mordecai and all the Jewish people in the city to fast and pray for three days while she prayed too. Then, trusting God, she walked into the royal court. The king warmly held out his golden sceptre to welcome her! Over a special banquet, Esther wisely and bravely exposed Haman’s evil plot.',
          'The king immediately stopped Haman and allowed the Jewish people to be protected—turning a day of terror into a joyful holiday of thanksgiving called Purim. God places each of us right where we are—at home, at school, and in our neighbourhood—so we can speak up with courage and love for others.'
        ],
        prayer: 'Courageous Lord, thank You for placing us right where we are for a good purpose. Help us pray first, then speak up kindly and bravely whenever someone needs help. Amen.'
      },
      memoryVerse: {
        ref: 'Esther 4:14',
        text: 'Who knows if you haven’t come to the kingdom for such a time as this?'
      },
      talkQuestions: [
        'What did Queen Esther do BEFORE she walked into the king’s throne room?',
        'When might it take courage for us to speak up at school or with friends?',
        'How does God use ordinary people right where they live to help others?'
      ]
    },
    {
      id: 'ot-13-daniel',
      number: 13,
      testament: 'OT',
      title: 'Daniel in the Lions’ Den',
      subtitle: 'Praying Faithfully & God’s Protection',
      refLabel: 'Daniel 6',
      bookId: 'DAN',
      chapter: 6,
      color: '#B87333',
      littleOnes: {
        paragraphs: [
          'Daniel loved God and talked to Him three times every single day—morning, lunchtime, and bedtime!',
          'Some jealous men tricked the king into making a bad rule: “Nobody is allowed to pray to God!” But Daniel kept right on praying to God anyway.',
          'Oh no! Because of the rule, Daniel was lowered into a dark den full of big, roaring lions! ROAR!',
          'All night long, God sent a shining angel who gently shut the lions’ mouths. Not a single scratch touched Daniel—the lions were as sleepy as big kitty cats!',
          'In the morning, Daniel came out smiling and safe, and everyone praised Daniel’s awesome God!'
        ],
        prayer: 'Dear God, I love talking to You every day! Thank You for sending Your peace and keeping us safe. Amen.'
      },
      growingKids: {
        paragraphs: [
          'Even as an older man living far from home in Babylon, Daniel was so honest, wise, and hardworking that King Darius planned to put him in charge of the entire kingdom. This made other officials bitterly jealous.',
          'They tried to find a fault in Daniel’s work, but Daniel never cheated or lied. “The only way to trap him,” they whispered, “is through his faithfulness to his God.” So they flattered King Darius into signing a thirty-day law banning anyone from praying to any god or person except the king—with the punishment of being thrown into a den of lions.',
          'When Daniel heard the new law, he didn’t panic or hide. He walked home, knelt by his upstairs window just as he had always done three times a day, and gave thanks to God. The jealous men spied on him and rushed to report him. The king was heartbroken—he loved Daniel—yet by Persian law he could not cancel the decree.',
          'As Daniel was lowered into the lions’ den, the king called out, “May your God, whom you serve continually, rescue you!” All night the king couldn’t eat or sleep. At the first light of dawn, he ran to the den and shouted anxiously, “Daniel! Has your God been able to save you?”',
          'Out of the den came Daniel’s calm, cheerful voice: “O king, live forever! My God sent His angel, and he shut the lions’ mouths so they haven’t hurt me at all!” Daniel was lifted out without a single scratch, and King Darius wrote to the whole empire honouring the living God who rescues those who trust Him.'
        ],
        prayer: 'Living God, thank You for hearing our prayers morning, noon, and night. Help us stay faithful to You every single day, no matter what anyone else says or does. Amen.'
      },
      memoryVerse: {
        ref: 'Daniel 6:22',
        text: 'My God has sent his angel, and has shut the lions’ mouths, and they have not hurt me.'
      },
      talkQuestions: [
        'Why did Daniel keep praying three times a day even when he knew the new rule?',
        'What times of day does our family like to talk to God together?',
        'How did Daniel’s faithfulness help King Darius learn about the true God?'
      ]
    },

    // ==================== NEW TESTAMENT (13 STORIES) ====================
    {
      id: 'nt-14-jesus-born',
      number: 14,
      testament: 'NT',
      title: 'Jesus Is Born in Bethlehem',
      subtitle: 'God’s Greatest Gift to the World',
      refLabel: 'Luke 2',
      bookId: 'LUK',
      chapter: 2,
      color: '#8B3A2F',
      littleOnes: {
        paragraphs: [
          'Mary and Joseph travelled a long way to the little town of Bethlehem. Every room in town was full, so they stayed in a cosy shelter where gentle animals rested.',
          'That very night, baby Jesus was born! Mary wrapped Him snugly in soft cloth strips and laid Him gently in a manger filled with clean hay.',
          'Out on the quiet hills, shepherds were watching their woolly sheep when—FLASH!—a bright angel appeared! “Don’t be scared! Good news! Today a Saviour is born—Jesus!”',
          'Suddenly the whole night sky filled with joyful angels singing, “Glory to God in the highest!”',
          'The shepherds hurried to see baby Jesus and thanked God for the sweetest, greatest gift ever given!'
        ],
        prayer: 'Thank You, God, for sending baby Jesus to be our Saviour and our forever Friend! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Long ago, God’s prophets promised that a Saviour King would be born in Bethlehem. When the Roman emperor ordered everyone to register in their family hometown, Joseph and Mary made the long journey south from Nazareth to Bethlehem.',
          'By the time they arrived, the town was overflowing with travellers and there was no room left in the guest house. So Mary gave birth to Jesus—God’s own Son—in a humble place where animals were kept, wrapping Him snugly and laying Him in a feeding trough called a manger.',
          'That same night, ordinary shepherds were watching their flocks on the dark hills outside town. Suddenly an angel of the Lord stood before them, and God’s glory blazed all around! The shepherds were terrified, until the angel smiled and said, “Do not be afraid! I bring you good news of great joy for all people: today in Bethlehem a Saviour has been born—Christ the Lord!”',
          'Before they could blink, a huge choir of heavenly angels filled the sky praising God: “Glory to God in the highest, and on earth peace!” The shepherds ran excitedly to Bethlehem, found Mary, Joseph, and baby Jesus resting in the manger just as the angel said, and went away telling everyone they met.',
          'Jesus didn’t arrive in a palace with trumpets and gold—He came humbly so that everyone, rich or poor, young or old, could know they are welcomed and deeply loved by God.'
        ],
        prayer: 'Heavenly Father, thank You for loving the world so much that You sent Jesus to be born for us. Fill our home with the joy and peace the angels sang about! Amen.'
      },
      memoryVerse: {
        ref: 'Luke 2:11',
        text: 'For there is born to you today, in David’s city, a Savior, who is Christ the Lord.'
      },
      talkQuestions: [
        'Why do you think God chose humble shepherds to hear the joyful birth announcement first?',
        'What surprises you most about Jesus being laid in a manger instead of a palace?',
        'How can we share the joy of Jesus with others all year round, not only at Christmas?'
      ]
    },
    {
      id: 'nt-15-wise-men',
      number: 15,
      testament: 'NT',
      title: 'The Wise Men Follow the Star',
      subtitle: 'Seeking Jesus & Giving Him Our Best',
      refLabel: 'Matthew 2',
      bookId: 'MAT',
      chapter: 2,
      color: '#4A4063',
      littleOnes: {
        paragraphs: [
          'Far away in the east, wise men who studied the night sky spotted a brand-new, super-bright star twinkling up high!',
          '“Look!” they cheered. “That special star means a wonderful new King has been born! Let’s go find Him!”',
          'They packed up special treasures and rode a long, long way across hills and deserts, following the shining star.',
          'At last the star stopped right over the house where young Jesus lived! The wise men knelt down joyfully and gave Jesus precious gifts of gold, sweet-smelling frankincense, and myrrh.',
          'Just like the wise men, we can give Jesus the very best gift of all—our love!'
        ],
        prayer: 'Dear Jesus, thank You for being our wonderful King! Today I give You my whole heart and my love. Amen.'
      },
      growingKids: {
        paragraphs: [
          'Far to the east of Bethlehem lived wise scholars who studied the heavens and ancient writings. One night, they saw an extraordinary star shining brightly in the sky—a sign announcing that the promised King of the Jews had been born.',
          'Determined to honour this new King, they packed precious gifts and travelled hundreds of miles west to Jerusalem. Expecting a royal prince, they asked at King Herod’s palace, “Where is the child born King of the Jews? We saw His star and have come to worship Him.”',
          'Jealous King Herod was troubled, so he asked the Scripture teachers, who pointed straight to Micah’s prophecy: Bethlehem! As the wise men set out for Bethlehem, the star appeared once more and guided them right to the house where Mary and young Jesus were staying.',
          'Stepping inside, the wise men were filled with overflowing joy. They bowed low in worship and opened their treasure chests, offering gold (a gift for a King), sweet-smelling frankincense (used in worship of God), and myrrh (a precious spice). Warned by God in a dream not to return to deceitful Herod, they travelled safely home another way.',
          'These travellers from distant nations show us that Jesus came to be the King and Saviour of every people group on earth. We don’t need chests of gold to honour Him—when we love Him, obey Him, and share kindly with others, we give Jesus our very best!'
        ],
        prayer: 'King Jesus, thank You that people from every nation are invited to know and worship You. Help us seek You every day and give You our very best. Amen.'
      },
      memoryVerse: {
        ref: 'Matthew 2:10',
        text: 'When they saw the star, they rejoiced with exceedingly great joy.'
      },
      talkQuestions: [
        'What three special gifts did the wise men bring to Jesus?',
        'What gifts (like kindness, helping, singing, or praying) can WE offer to Jesus this week?',
        'Why do you think God included travellers from faraway lands in Jesus’ birth story?'
      ]
    },
    {
      id: 'nt-16-disciples',
      number: 16,
      testament: 'NT',
      title: 'Jesus Chooses His Friends',
      subtitle: '“Follow Me!” — Everyone Is Invited',
      refLabel: 'Mark 1 & Luke 5',
      bookId: 'MRK',
      chapter: 1,
      color: '#2E6F95',
      littleOnes: {
        paragraphs: [
          'Jesus walked beside a sparkling blue lake where fishermen were tossing their big nets into the water.',
          'Simon Peter and his brother Andrew had fished all night and caught—zero fish! Not even one tiny minnow!',
          'Jesus climbed into Peter’s boat and said, “Try tossing your net on the deep side!” Splash! Suddenly SO many wiggly silver fish swam in that the nets nearly burst!',
          'Jesus smiled warmly and said, “Come follow Me! You will help bring people to know God’s love!”',
          'Peter, Andrew, James, and John happily left their boats and followed Jesus—and Jesus invites YOU to be His friend too!'
        ],
        prayer: 'Dear Jesus, thank You for inviting me to be Your friend and follow You every day! Amen.'
      },
      growingKids: {
        paragraphs: [
          'As Jesus began teaching about God’s kingdom around the sparkling Sea of Galilee, He didn’t recruit famous politicians or rich scholars to be His closest helpers. Instead, He walked right down to the sandy shoreline where ordinary fishermen were washing their nets.',
          'Simon Peter, Andrew, James, and John were tired after fishing all night without catching a single fish. Jesus asked to sit in Peter’s boat so He could teach the crowds gathered on the beach. When He finished, He told Peter, “Row out to deep water and let down your nets.”',
          'Peter knew daytime wasn’t the usual time to catch fish, yet he respected Jesus: “Master, we worked hard all night and caught nothing—but because You say so, I will let down the nets.” Instantly the nets bulged with such an enormous catch of fish that both boats began to sink under the weight!',
          'Amazed, Peter fell to his knees realizing just how holy and powerful Jesus was. Jesus gently lifted him up: “Don’t be afraid. Come follow Me, and I will make you fishers of people!” Right away, Peter, Andrew, James, and John pulled their boats onto shore and chose to follow Jesus.',
          'Soon Jesus invited twelve disciples—fishermen, a tax collector, and everyday people—to walk with Him, learn His love, and share His good news with the world. Today, Jesus still says the same warm invitation to every child and grown-up: “Come, follow Me!”'
        ],
        prayer: 'Lord Jesus, thank You that You choose ordinary people—including us—to walk with You and share Your love. Help us listen to Your voice and follow You closely today. Amen.'
      },
      memoryVerse: {
        ref: 'Mark 1:17',
        text: 'Jesus said to them, “Come after me, and I will make you into fishers for men.”'
      },
      talkQuestions: [
        'Why was Peter surprised when Jesus told him to drop his nets in the deep water?',
        'What does it mean to be a “fisher of people” and follow Jesus today?',
        'How can we be a welcoming friend to others just like Jesus was?'
      ]
    },
    {
      id: 'nt-17-calms-storm',
      number: 17,
      testament: 'NT',
      title: 'Jesus Calms the Big Storm',
      subtitle: 'Peace When We Feel Afraid',
      refLabel: 'Mark 4:35–41',
      bookId: 'MRK',
      chapter: 4,
      color: '#1F5673',
      littleOnes: {
        paragraphs: [
          'After a busy day teaching, Jesus and His friends climbed into a wooden boat to cross the lake. Jesus was tired, so He curled up on a cushion and went fast asleep.',
          'Suddenly—WHOOSH! BOOM! A fierce wind howled and giant waves splashed right over the boat! The friends shook with fear!',
          'They hurried to wake Jesus up. “Jesus! Jesus! Please help us!”',
          'Jesus stood up calmly, looked out at the roaring wind and bouncing waves, and spoke three quiet words: “Peace! Be still!”',
          'Right away, the wind stopped blowing and the water became flat and smooth as glass! Whenever thunder booms or you feel scared, remember Jesus is right in the boat with you.'
        ],
        prayer: 'Dear Jesus, thank You that even the wind and waves obey You! Please fill my heart with Your calm peace. Amen.'
      },
      growingKids: {
        paragraphs: [
          'After spending the entire day teaching crowds by the shore, Jesus was exhausted. That evening He suggested to His disciples, “Let’s cross over to the other side of the lake.” They climbed into a fishing boat, and Jesus lay down in the back on a cushion and fell fast asleep.',
          'The Sea of Galilee sits surrounded by hills, so fierce storms can sweep down without warning. Suddenly howling winds slammed the boat and towering waves crashed over the sides, filling the boat with water. Even seasoned fishermen like Peter and John were terrified!',
          'Frantically they shook Jesus awake, crying, “Teacher, don’t You care that we’re about to drown?” They wondered how He could possibly sleep through such danger.',
          'Jesus stood up peacefully in the rocking boat. Facing the wild storm, He spoke directly to the wind and the churning sea: “Peace! Be still!” Instantly the gale dropped to a whisper, and the crashing waves flattened into a calm mirror of water.',
          'Turning gently to His amazed friends, Jesus asked, “Why were you so afraid? Do you still have no faith?” The disciples whispered in awe, “Who is this? Even the wind and the sea obey Him!” Jesus is the mighty Son of God—and when life feels stormy or scary, He is always awake to our prayers and able to bring peace.'
        ],
        prayer: 'Prince of Peace, thank You that You have power over every storm outside us and every worry inside us. Help us run straight to You in prayer whenever we feel afraid. Amen.'
      },
      memoryVerse: {
        ref: 'Mark 4:39',
        text: 'He awoke, and rebuked the wind, and said to the sea, “Peace! Be still!” The wind ceased, and there was a great calm.'
      },
      talkQuestions: [
        'What did Jesus say to make the storm stop completely?',
        'What are some “storms” (worries, bad dreams, or tough days) that make us feel afraid?',
        'What can we do right away the next time we feel scared or anxious?'
      ]
    },
    {
      id: 'nt-18-loaves-fish',
      number: 18,
      testament: 'NT',
      title: 'Five Loaves and Two Little Fish',
      subtitle: 'Jesus Turns Small Sharing Into Plenty',
      refLabel: 'John 6:1–14',
      bookId: 'JHN',
      chapter: 6,
      color: '#B57B2A',
      littleOnes: {
        paragraphs: [
          'A HUGE crowd of mums, dads, and children sat on the grassy hillside listening to Jesus tell wonderful stories about God.',
          'Soon tummies began to rumble—grumble, rumble! Everyone was hungry, and there were no shops nearby!',
          'A little boy happily stepped forward and shared his packed lunch with Jesus: just five little bread rolls and two small fish.',
          'Jesus smiled, thanked God for the food, and began breaking it and passing it out—and AMAZINGLY, the food kept multiplying and multiplying until EVERY single person had a full, happy tummy!',
          'There were even twelve whole baskets of leftovers! When we share what we have with Jesus, He does wonderful things!'
        ],
        prayer: 'Thank You, Jesus, for our yummy food every day! Help me have a happy, sharing heart like that little boy. Amen.'
      },
      growingKids: {
        paragraphs: [
          'Thousands of people—five thousand men, plus many women and children—followed Jesus up a green hillside to hear Him teach and see Him heal the sick. As afternoon faded into evening, everyone’s stomachs began to growl, and there wasn’t a town or market for miles.',
          'Jesus turned to His disciples and asked how they would feed everyone. Philip looked across the massive crowd and shook his head: “Even a whole year’s wages wouldn’t buy enough bread for each person to have a single bite!”',
          'Then Andrew brought forward a young boy who offered everything in his lunch basket: five small barley loaves and two little dried fish. “What good is this for so many people?” Andrew wondered. Yet the boy was willing to put what little he had right into Jesus’ hands.',
          'Jesus asked everyone to sit comfortably on the soft green grass. Holding up the loaves and fish, He looked to heaven, thanked His Father, and began breaking and handing out food to the disciples to share. Basket after basket went out—and the food simply never ran out! Everyone ate as much as they wanted until they were completely full.',
          'When Jesus told His friends to gather the leftovers so nothing would be wasted, they filled twelve whole baskets—more left over than they had started with! You are never too young to help Jesus: when you gladly share your kindness, toys, or talents with Him, He can multiply them to bless many people.'
        ],
        prayer: 'Generous Jesus, thank You for providing everything we need. Take our small gifts, kind words, and helping hands, and use them to bless others today. Amen.'
      },
      memoryVerse: {
        ref: 'Philippians 4:19',
        text: 'My God will supply every need of yours according to his riches in glory in Christ Jesus.'
      },
      talkQuestions: [
        'What might have happened if the little boy had decided to keep his lunch hidden to himself?',
        'What did Jesus do BEFORE handing out the bread and fish?',
        'What is something small we can share with someone else this week?'
      ]
    },
    {
      id: 'nt-19-good-samaritan',
      number: 19,
      testament: 'NT',
      title: 'The Good Samaritan Helper',
      subtitle: 'Loving & Helping Every Neighbour',
      refLabel: 'Luke 10:25–37',
      bookId: 'LUK',
      chapter: 10,
      color: '#C05A3E',
      littleOnes: {
        paragraphs: [
          'Jesus told a story about a traveller who got hurt on a rocky road and needed a friend to help him.',
          'Two busy grown-ups walked right past on the other side of the road without stopping to help. Oh no!',
          'Then a kind Samaritan traveller walked by. As soon as he saw the hurt man, his heart felt full of love!',
          'He gently put bandages on his boo-boos, lifted him onto his donkey, and took him to a warm inn to rest and get better.',
          'Jesus smiled and said, “Go and be a kind helper just like him!”'
        ],
        prayer: 'Dear Jesus, give me open eyes and helping hands so I can care for anyone who is hurt or lonely! Amen.'
      },
      growingKids: {
        paragraphs: [
          'One day a teacher asked Jesus, “Who is my neighbour?”—hoping to figure out who he had to love and who he could ignore. To answer, Jesus told an unforgettable story.',
          'A man travelling down the lonely, winding road from Jerusalem to Jericho was attacked by robbers, who stole his belongings, beat him badly, and left him lying hurt by the roadside.',
          'Soon a religious priest walked down that same road. He saw the injured man—yet crossed to the opposite side and hurried right past. Next came a temple helper, who also glanced over and walked on without stopping.',
          'Finally a traveller from Samaria came along. At that time, Jews and Samaritans rarely got along at all! Yet when the Samaritan saw the hurting man, his heart overflowed with compassion. He knelt down, gently cleaned and bandaged the man’s wounds, lifted him onto his own donkey, brought him to an inn, cared for him overnight, and even paid the innkeeper to look after him until he fully recovered.',
          'Jesus asked, “Which of the three was a true neighbour?” The answer was obvious: the one who showed mercy! “Go and do the same,” Jesus said. A true neighbour isn’t just someone who lives next door or looks like us—it is anyone God puts in our path who needs kindness and care.'
        ],
        prayer: 'Compassionate Jesus, forgive us when we get too busy to notice people who need help. Give us brave, kind hearts to love every neighbour we meet, just as You love us. Amen.'
      },
      memoryVerse: {
        ref: 'Luke 10:27',
        text: 'You shall love the Lord your God with all your heart... and your neighbor as yourself.'
      },
      talkQuestions: [
        'Why was everyone surprised that the Samaritan was the one who stopped to help?',
        'Why do people sometimes walk past someone who needs a friend?',
        'Who is someone at school, church, or on our street we can show extra kindness to?'
      ]
    },
    {
      id: 'nt-20-lost-sheep',
      number: 20,
      testament: 'NT',
      title: 'The Lost Sheep Found',
      subtitle: 'Jesus Loves & Searches for Every Single One',
      refLabel: 'Luke 15:1–7',
      bookId: 'LUK',
      chapter: 15,
      color: '#5B8C5A',
      littleOnes: {
        paragraphs: [
          'A loving shepherd counted his fluffy white sheep at bedtime: 97, 98, 99… wait a minute! Where is little lamb number 100?!',
          'One tiny lamb had wandered off into the scratchy bushes and got all lost! Baa, baa!',
          'Did the shepherd say, “Oh well, 99 is enough”? NO WAY! He tucked the 99 safely away and searched high and low until he found his one lost lamb!',
          'He scooped that little lamb gently onto his shoulders, carried it all the way home, and threw a happy party with his friends!',
          'Jesus says that is how MUCH God loves YOU—every single child is precious to Him!'
        ],
        prayer: 'Thank You, Jesus, that You never forget me and that I am so precious and loved by You! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Some religious leaders grumbled because Jesus spent time welcoming people who had made mistakes and felt far from God. So Jesus painted a warm picture using a story everyone understood.',
          '“Imagine a shepherd who owns one hundred sheep,” Jesus said. “At dusk he leads them into the safe sheepfold and counts them one by one—ninety-eight, ninety-nine… one is missing!”',
          'Even though ninety-nine sheep were safe and warm, the shepherd didn’t shrug and forget the one who wandered off. Leaving the ninety-nine in safe care, he grabbed his lantern and staff and went back out into the rocky hills, calling the little sheep’s name and searching every ravine until he heard a frightened bleat.',
          'When he finally spotted the tangled, exhausted sheep, he didn’t scold it! Instead, he joyfully lifted it right onto his own strong shoulders, carried it home, and called his friends and neighbours together: “Rejoice with me! I have found my lost sheep!”',
          'Jesus smiled and told the crowd, “In the exact same way, there is huge celebration in heaven whenever even one person turns back to God!” No matter how small you feel or what mistakes you make, Jesus never stops loving you and welcoming you home.'
        ],
        prayer: 'Loving Saviour, thank You for searching for us and carrying us home with joy. Help us remember that every single person matters deeply to You. Amen.'
      },
      memoryVerse: {
        ref: 'Luke 15:6',
        text: 'Rejoice with me, for I have found my sheep which was lost!'
      },
      talkQuestions: [
        'How did the shepherd feel when he finally found the one lost sheep?',
        'What does this story tell us about how God feels when we say sorry and come back to Him?',
        'How can we help someone who feels left out know they are wanted and loved?'
      ]
    },
    {
      id: 'nt-21-zacchaeus',
      number: 21,
      testament: 'NT',
      title: 'Zacchaeus Climbs a Sycamore Tree',
      subtitle: 'Jesus Changes Hearts With Kindness',
      refLabel: 'Luke 19:1–10',
      bookId: 'LUK',
      chapter: 19,
      color: '#4F772D',
      littleOnes: {
        paragraphs: [
          'Zacchaeus was a very short man who had taken extra money that didn’t belong to him, so nobody wanted to be his friend.',
          'One day Jesus walked into town! Huge crowds lined the street, and tiny Zacchaeus couldn’t peek over anyone’s shoulders!',
          'So Zacchaeus ran ahead and climbed right up into a leafy green sycamore tree to see Jesus.',
          'When Jesus walked underneath, He looked right up, smiled, and said, “Zacchaeus, come down! I’m coming to YOUR house for lunch today!”',
          'Jesus’ kindness filled Zacchaeus’s heart with joy! He said sorry, gave back everything he had taken, and became generous and kind!'
        ],
        prayer: 'Dear Jesus, thank You for knowing my name and loving me! Fill my heart with joy so I want to do what is right. Amen.'
      },
      growingKids: {
        paragraphs: [
          'In the busy city of Jericho lived a wealthy chief tax collector named Zacchaeus. He had grown rich by overcharging his own neighbours, so people whispered angrily about him and avoided him completely. Even with a house full of coins, Zacchaeus was lonely.',
          'When word spread that Jesus was passing through Jericho, Zacchaeus desperately wanted to see Him. There was just one problem: Zacchaeus was very short, and the crowds were packed shoulder to shoulder. Refusing to give up, he ran ahead and scrambled up the sturdy branches of a sycamore-fig tree overlooking the road.',
          'As Jesus reached the tree, He stopped, looked straight up into the leaves, and called him by name: “Zacchaeus, hurry and come down! I must stay at your house today!”',
          'Some onlookers grumbled that Jesus would eat with a known cheat, yet Zacchaeus climbed down beaming with joy and welcomed Jesus warmly. Being loved and accepted by Jesus changed Zacchaeus from the inside out! Standing up, he declared, “Lord, right now I am giving half of everything I own to the poor—and if I cheated anyone, I will pay them back four times as much!”',
          'Jesus smiled and announced, “Today salvation has come to this house! For the Son of Man came to seek and to save the lost.” Jesus knows your name too, and His love is powerful enough to turn any selfish habit into a generous, joyful heart.'
        ],
        prayer: 'Lord Jesus, thank You that You know us by name and welcome us with grace. Whenever we have done something wrong, help us make it right and live with generous hearts like Zacchaeus. Amen.'
      },
      memoryVerse: {
        ref: 'Luke 19:10',
        text: 'For the Son of Man came to seek and to save that which was lost.'
      },
      talkQuestions: [
        'How did Zacchaeus show that his heart had truly changed after meeting Jesus?',
        'Why do you think it meant so much to Zacchaeus that Jesus called him by name?',
        'When we make a mistake, how can we say sorry and try to make things right?'
      ]
    },
    {
      id: 'nt-22-little-children',
      number: 22,
      testament: 'NT',
      title: 'Jesus Loves the Little Children',
      subtitle: 'You Are Always Welcome With Jesus',
      refLabel: 'Mark 10:13–16',
      bookId: 'MRK',
      chapter: 10,
      color: '#D47A3C',
      littleOnes: {
        paragraphs: [
          'Mums and dads brought their giggly babies and little children to see Jesus so He could pray for them.',
          'Jesus’ helpers tried to shoo them away. “Shhh! Jesus is too busy for little kids right now!”',
          'Jesus heard that and said right away, “No! Let the little children come to Me! Never stop them!”',
          'Jesus sat down, scooped the little ones right up into His warm, gentle arms, placed His hands on their heads, and blessed every single child!',
          'Jesus is NEVER too busy for you—He loves hearing your voice and holding you close!'
        ],
        prayer: 'Thank You, Jesus, for loving little children and always having time for me! I love You, Jesus! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Wherever Jesus went, crowds pressed around Him with big questions and urgent needs. One day, parents began bringing their children—even toddlers and babies—hoping Jesus would place His hands on them and bless them.',
          'Thinking Jesus had more important grown-up work to do, the disciples stepped in and told the parents to take the children away. In that time, many adults treated children as unimportant and told them to stay out of sight.',
          'When Jesus saw what His disciples were doing, He was deeply displeased! Immediately He corrected them: “Let the little children come to Me, and do not hinder them, for the kingdom of God belongs to such as these!”',
          'Jesus even told the grown-ups they had something to learn from children: the simple, wholehearted trust a child has when reaching up to a loving parent. Then Jesus took the children into His arms, laid His hands gently on each one, and spoke warm blessings over them.',
          'Whether you are two years old or ten years old, you are never too young to pray, sing to God, read His Word, or matter deeply in God’s church. Jesus always welcomes you with open arms!'
        ],
        prayer: 'Dear Jesus, thank You that children are so special in Your kingdom. Help us trust You with simple, happy hearts every day of our lives. Amen.'
      },
      memoryVerse: {
        ref: 'Mark 10:14',
        text: 'Allow the little children to come to me! Don’t forbid them, for God’s Kingdom belongs to such as these.'
      },
      talkQuestions: [
        'Why did Jesus tell His disciples NOT to turn the children away?',
        'What can grown-ups learn from how children trust God?',
        'What is something you would love to talk to Jesus about right now?'
      ]
    },
    {
      id: 'nt-23-palm-sunday',
      number: 23,
      testament: 'NT',
      title: 'Jesus Rides Into Jerusalem',
      subtitle: 'Hosanna! Welcoming Our Gentle King',
      refLabel: 'Matthew 21:1–11',
      bookId: 'MAT',
      chapter: 21,
      color: '#3D7A47',
      littleOnes: {
        paragraphs: [
          'Jesus was coming to the big city of Jerusalem! Did He ride a huge, scary war horse? No—Jesus rode gently on a sweet little donkey!',
          'Clip-clop, clip-clop! Crowds of families and children ran out into the sunshine to welcome King Jesus!',
          'They laid their colourful coats on the road like a royal carpet and waved big green palm branches up high!',
          'Children cheered and sang at the top of their voices: “Hosanna! Yay for King Jesus! Blessed is He who comes in God’s name!”',
          'Jesus is the kindest, gentlest King—and He loves hearing children sing His praises!'
        ],
        prayer: 'Hosanna! Thank You, King Jesus, for being so gentle and good! We love to sing and praise You! Amen.'
      },
      growingKids: {
        paragraphs: [
          'As the Passover festival approached, Jerusalem was buzzing with visitors from all over Israel. Before entering the city, Jesus sent two disciples into a nearby village to borrow a young donkey that had never been ridden—fulfilling an ancient prophecy from Zechariah that Israel’s true King would arrive humbly and peacefully.',
          'The disciples laid their cloaks over the donkey like a saddle, and Jesus rode gently down the Mount of Olives toward the city gates. Word spread like wildfire that Jesus—the one who healed the blind and calmed storms—was arriving!',
          'A joyful parade quickly formed. People spread their coats along the dusty road like a royal carpet, while others cut fresh green palm branches and waved them in celebration. Everyone shouted together, “Hosanna! Blessed is He who comes in the name of the Lord!” (“Hosanna” means “Save us, Lord!”)',
          'Inside the temple courts, children kept right on shouting, “Hosanna to the Son of David!” When grumpy leaders told Jesus to quiet the children down, Jesus smiled and quoted Psalm 8: God loves the joyful praise of children!',
          'Unlike earthly rulers who ride in with pride and power, Jesus came as a humble, loving King ready to give His very life to rescue us. We welcome Him as King of our hearts every time we praise Him and follow His peaceful ways.'
        ],
        prayer: 'Gentle King Jesus, Hosanna! Thank You for coming in humility and peace to save us. We welcome You as King of our hearts and our home today. Amen.'
      },
      memoryVerse: {
        ref: 'Matthew 21:9',
        text: 'Hosanna to the son of David! Blessed is he who comes in the name of the Lord!'
      },
      talkQuestions: [
        'Why did Jesus choose to ride a gentle donkey instead of a big war horse?',
        'How did Jesus respond when the children kept cheering and praising Him?',
        'What is your favourite praise song to sing to Jesus?'
      ]
    },
    {
      id: 'nt-24-easter',
      number: 24,
      testament: 'NT',
      title: 'Jesus Is Alive! Easter Morning',
      subtitle: 'The Happiest Surprise in History',
      refLabel: 'John 20 & Matthew 28',
      bookId: 'JHN',
      chapter: 20,
      color: '#C28B2E',
      littleOnes: {
        paragraphs: [
          'Because Jesus loves us SO much, He died on a wooden cross on Good Friday to take away all our wrongs and sadness. His friends laid His body in a quiet garden cave and rolled a giant stone over the door.',
          'They cried big tears—they missed Jesus so much!',
          'Early Sunday morning, as the golden sun peeked up, Mary walked to the garden—and GASP! The huge stone was rolled away, and the cave was EMPTY!',
          'A bright angel smiled and said, “Jesus isn’t here—He is ALIVE!” Then someone gently called her name: “Mary!” She turned around—IT WAS JESUS, smiling and alive forever!',
          'Jesus beat death and is alive today, loving us forever and ever! Hallelujah!'
        ],
        prayer: 'Thank You, Jesus, for loving me so much and for rising alive on Easter morning! Hallelujah! Amen.'
      },
      growingKids: {
        paragraphs: [
          'On the Friday after Palm Sunday, Jesus showed the greatest love the world has ever known. Though He had never done a single wrong thing, He willingly died on a Roman cross to carry the weight of our sins so we could be forgiven and brought back to God forever. Friends gently wrapped His body and laid Him in a rock-cut tomb sealed with a massive stone.',
          'Saturday was the saddest, quietest day Jesus’ followers had ever known. They thought everything was over. Early on Sunday morning while it was still dim, Mary Magdalene and the women walked quietly to the garden tomb carrying sweet spices.',
          'When they arrived, they stopped in shock: the enormous stone had been rolled right away! Inside, the tomb was empty except for neatly folded linen cloths. Shining angels announced the most astonishing news in history: “Why do you look for the living among the dead? He is not here—He has risen, just as He promised!”',
          'As Mary stood weeping near the garden, she turned and saw a man she thought was the gardener—until He spoke one tender word: “Mary.” Instantly she recognized His voice! “Teacher!” she cried with overflowing joy, and ran to tell the disciples, “I have seen the Lord!”',
          'That evening Jesus appeared to His amazed friends, showing them His hands and giving them peace. Because Jesus rose alive from the dead, sin and death do not get the final word—Jesus is alive today, always with us, and promises eternal life to everyone who trusts in Him!'
        ],
        prayer: 'Risen Lord Jesus, thank You for dying on the cross for our sins and rising alive in victory! Fill our hearts with Easter joy every single day of the year. Amen.'
      },
      memoryVerse: {
        ref: 'Matthew 28:6',
        text: 'He is not here, for he has risen, just like he said.'
      },
      talkQuestions: [
        'How did Mary recognize Jesus in the garden?',
        'Why is Easter Sunday the happiest news in the whole Bible?',
        'What difference does it make knowing Jesus is alive right now?'
      ]
    },
    {
      id: 'nt-25-pentecost',
      number: 25,
      testament: 'NT',
      title: 'The Helper Comes at Pentecost',
      subtitle: 'God’s Holy Spirit Lives With Us',
      refLabel: 'Acts 2:1–12',
      bookId: 'ACT',
      chapter: 2,
      color: '#C84B31',
      littleOnes: {
        paragraphs: [
          'Before Jesus went back up to heaven, He gave His friends a special promise: “I will never leave you alone! I am sending God’s Holy Spirit to be your Helper!”',
          'One morning, Jesus’ friends were praying together in a room when—WHOOSH! A sound like a mighty rushing wind filled the whole house!',
          'Bright little flames that didn’t burn anyone rested gently above each friend, and God’s Holy Spirit filled their hearts with joy and bravery!',
          'They hurried outside and told visitors from all over the whole wide world about Jesus—and everybody heard the good news in their very own language!',
          'God’s Holy Spirit still helps us today to be loving, joyful, gentle, and brave!'
        ],
        prayer: 'Thank You, God, for sending the Holy Spirit to be our Helper and fill our hearts with love and joy! Amen.'
      },
      growingKids: {
        paragraphs: [
          'Forty days after Easter, Jesus returned to heaven—but first He gave His friends a wonderful promise: “Wait in Jerusalem, and God will send the Holy Spirit to give you power to tell the whole world about Me.”',
          'Ten days later, on the harvest festival of Pentecost, around one hundred and twenty believers were gathered together praying. Suddenly a sound like a roaring, rushing wind thundered from heaven and filled the entire house! What looked like little tongues of fire gently appeared and rested on each believer without harming them.',
          'Every person there was filled with God’s Holy Spirit! Right away, they began praising God in real languages they had never even studied before. Outside, crowds from over fifteen different nations—from Africa, Europe, and Asia—gathered in amazement, exclaiming, “We hear them declaring God’s wonders in our very own home languages!”',
          'Peter, who had once been too scared to admit he knew Jesus, now stood up boldly in front of thousands and preached clearly about Jesus’ love and resurrection. That very day, three thousand people believed in Jesus, were baptised, and began sharing meals, prayers, and kindness together—the birthday of God’s worldwide church!',
          'Today, the exact same Holy Spirit lives in everyone who trusts Jesus, helping us grow good fruit—love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.'
        ],
        prayer: 'Come, Holy Spirit! Thank You for being our faithful Helper and Teacher. Grow Your love, joy, peace, and kindness in our hearts and in our church family today. Amen.'
      },
      memoryVerse: {
        ref: 'Galatians 5:22–23',
        text: 'The fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faith, gentleness, and self-control.'
      },
      talkQuestions: [
        'Why was it so wonderful that visitors from many countries heard about Jesus in their own languages?',
        'How did the Holy Spirit change Peter from frightened to brave?',
        'Which “fruit of the Spirit” (like patience, joy, or kindness) can we ask God to grow in us this week?'
      ]
    },
    {
      id: 'nt-26-forever-home',
      number: 26,
      testament: 'NT',
      title: 'God’s Forever Home',
      subtitle: 'No More Tears — With Jesus Forever',
      refLabel: 'Revelation 21–22',
      bookId: 'REV',
      chapter: 21,
      color: '#7A4E9B',
      littleOnes: {
        paragraphs: [
          'At the very end of the Bible, God gave John a peek at the wonderful forever home Jesus is getting ready for all His friends!',
          'It is brighter than sparkles and more beautiful than the loveliest garden—with a crystal-clear river and trees full of sweet fruit!',
          'Best of all, God Himself lives right there with us! There will be no more boo-boos, no more sickness, no more dark scary nights, and no more tears!',
          'God will gently wipe away every single tear and say, “Look! I am making everything brand-new!”',
          'Because Jesus loves us, our story with God ends with the happiest forever home!'
        ],
        prayer: 'Thank You, Jesus, for preparing a wonderful forever home with You where there are no more tears! Amen.'
      },
      growingKids: {
        paragraphs: [
          'When the apostle John was an old man on a quiet island, Jesus showed him an astonishing vision of the future—written down in the very last chapters of the Bible so God’s people would always have bright hope.',
          'John saw a brand-new heaven and a brand-new earth, sparkling and whole—just like the beautiful garden God created in Genesis, only even more glorious! He saw a radiant city whose streets shone like pure gold and whose gates never needed to lock because everyone inside is completely safe.',
          'Through the middle of God’s forever home flows a sparkling river of the water of life, lined on both banks by the Tree of Life bearing fresh fruit every single month. There isn’t even a need for night-time lamps, because God’s warm glory lights everything with peace.',
          'Yet the very best part isn’t the gold or jewels—it is who is waiting there! A loud, joyful voice announces: “Look! God’s home is now right among His people! He will wipe every tear from their eyes. There will be no more death, no more sadness, no more crying, and no more pain—because Jesus makes everything new!”',
          'From Genesis 1 to Revelation 22, the whole Bible tells one grand rescue story of God’s love for us. Whatever sad or tricky moments happen today, we know the ending is full of hope: one day we will see Jesus face to face and live with Him forever!'
        ],
        prayer: 'Dear Jesus, thank You for the promise that one day You will wipe away every tear and make all things new. Help us walk closely with You today and share Your bright hope with others. Amen.'
      },
      memoryVerse: {
        ref: 'Revelation 21:4',
        text: 'He will wipe away every tear from their eyes. Death will be no more; neither will there be mourning, nor crying, nor pain, any more.'
      },
      talkQuestions: [
        'What part of God’s forever home in Revelation 21 are you most excited about?',
        'How does Revelation 21 connect back to our very first story in Genesis 1?',
        'Which of our 26 Bible stories has been your favourite to read together?'
      ]
    }
  ];

  const STORY_MAP = Object.create(null);
  STORIES.forEach(function (s) { STORY_MAP[s.id] = s; });

  function getLocalized(storyOrId, lang) {
    const base = typeof storyOrId === 'string' ? (STORY_MAP[storyOrId] || STORIES[0]) : storyOrId;
    if (!base) return null;
    const code = (lang === 'fr' || lang === 'ro' || lang === 'zh_hk' || lang === 'zh_cn') ? lang : 'en';
    const pack = global.KidsStoriesI18n && global.KidsStoriesI18n[code];
    const loc = pack && pack[base.id];
    if (!loc) return base;
    return {
      id: base.id,
      number: base.number,
      testament: base.testament,
      bookId: base.bookId,
      chapter: base.chapter,
      color: base.color,
      title: loc.title || base.title,
      subtitle: loc.subtitle || base.subtitle,
      refLabel: loc.refLabel || base.refLabel,
      littleOnes: loc.littleOnes || base.littleOnes,
      growingKids: loc.growingKids || base.growingKids,
      memoryVerse: loc.memoryVerse || base.memoryVerse,
      talkQuestions: loc.talkQuestions || base.talkQuestions
    };
  }

  function getAllLocalized(lang) {
    return STORIES.map(function (s) { return getLocalized(s, lang); });
  }

  global.KidsStories = {
    STORIES: STORIES,
    STORY_MAP: STORY_MAP,
    getById: function (id) { return STORY_MAP[id] || STORIES[0]; },
    getLocalized: getLocalized,
    getAllLocalized: getAllLocalized
  };
})(window);
