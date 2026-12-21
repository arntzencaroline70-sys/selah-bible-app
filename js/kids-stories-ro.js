/* ============================================================================
   kids-stories-ro.js
   Traducerea completă în limba română a celor 26 de povești biblice (1–10 ani)
   13 Vechiul Testament + 13 Noul Testament — două moduri de vârstă:
     • littleOnes  (1–4 ani)  : Poveste blândă și ritmată de seară
     • growingKids (5–10 ani) : Povestire vie în 5 paragrafe pentru familie
   Include verset de memorat (stil Biblia Cornilescu), întrebări și rugăciune.
   ============================================================================ */
(function (global) {
  'use strict';

  global.KidsStoriesI18n = global.KidsStoriesI18n || Object.create(null);

  global.KidsStoriesI18n.ro = {
    // ==================== VECHIUL TESTAMENT (13 POVEȘTI) ====================
    'ot-01-creation': {
      title: 'Dumnezeu face o lume minunată',
      subtitle: 'Creația și cât de prețios ești tu',
      refLabel: 'Geneza 1–2',
      littleOnes: {
        paragraphs: [
          'Demult, tare demult, înainte să existe copaci, cățeluși sau stele, exista numai Dumnezeu.',
          'Dumnezeu a vorbit și a zis: „Să fie lumină!” Uau! O lumină strălucitoare a umplut totul.',
          'Dumnezeu a pictat cerul albastru și a umplut mările adânci cu peștișori jucăuși. A făcut copaci înalți și verzi, mere dulci, lei puternici și mielușei pufoși.',
          'Apoi Dumnezeu a făcut cel mai minunat lucru dintre toate: oamenii — pe Adam și pe Eva! Dumnezeu a privit tot ce făcuse și a zâmbit: „Este foarte bine!”',
          'Dumnezeu a făcut soarele, luna, stelele și Dumnezeu te-a făcut pe TINE — și te iubește nespus de mult.'
        ],
        prayer: 'Îți mulțumesc, Doamne, că ai făcut soarele strălucitor, animăluțele și pe mine! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Înainte ca orice să existe — înainte de munți, oceane, păsări sau chiar timpul însuși — Dumnezeu era deja acolo, plin de dragoste și imaginație. Pământul era întunecat și gol, până când Dumnezeu a început să vorbească.',
          'În prima zi, Dumnezeu a zis: „Să fie lumină!”, și lumina a străpuns întunericul, făcând ziua și noaptea. În a doua zi, a întins cerul cel mare și albastru. În a treia zi, a adunat apele în oceane, lăsând să apară uscatul plin de iarbă verde, flori colorate și pomi roditori.',
          'În a patra zi, Dumnezeu a așezat soarele auriu să încălzească ziua și luna luminoasă cu stelele sclipitoare să lumineze noaptea. În a cincea zi, a umplut mările cu balene și pești vioi, iar cerul cu vulturi, măcălendri și păsări cântătoare. În a șasea zi, a făcut toate viețuitoarele de pe pământ — de la micuța furnică până la girafa înaltă și cățelușul jucăuș.',
          'La urmă, Dumnezeu a creat ceva cu totul special: pe Adam și pe Eva, făcuți după chipul Său ca să-L cunoască, să-L iubească și să aibă grijă de frumoasa Lui grădină. Dumnezeu a privit tot ce făcuse și a spus că era „foarte bun”. În ziua a șaptea, Dumnezeu S-a odihnit și S-a bucurat de creația Sa.',
          'De fiecare dată când admiri un apus de soare, auzi o pasăre cântând sau râzi împreună cu familia ta, vezi dovezile Creatorului generos care te-a făcut cu un scop și te iubește din toată inima.'
        ],
        prayer: 'Dragă Dumnezeule Creator, Îți mulțumesc pentru lumea minunată pe care ai făcut-o și pentru că m-ai creat după chipul Tău. Ajută-mă să am grijă de oameni și de natura pe care ne-ai dăruit-o. Amin.'
      },
      memoryVerse: {
        ref: 'Geneza 1:1',
        text: 'La început, Dumnezeu a făcut cerurile și pământul.'
      },
      talkQuestions: [
        'Care este animalul sau lucrul tău preferat din natură pe care l-a făcut Dumnezeu?',
        'De ce crezi că Dumnezeu a spus că oamenii sunt „foarte buni” și făcuți după chipul Său?',
        'Cum Îi putem mulțumi lui Dumnezeu pentru lumea Lui frumoasă în această săptămână?'
      ]
    },

    'ot-02-noah': {
      title: 'Noe și corabia cea mare',
      subtitle: 'Ascultarea de Dumnezeu și promisiunea curcubeului',
      refLabel: 'Geneza 6–9',
      littleOnes: {
        paragraphs: [
          'Noe Îl iubea pe Dumnezeu și Îl asculta cu mare grijă. Într-o zi, Dumnezeu i-a spus lui Noe: „Construiește o corabie uriașă din lemn, pentru că vine o ploaie mare!”',
          'Cioc, cioc, boc, boc! Noe a ascultat de Dumnezeu și a construit o barcă uriașă numită arcă.',
          'Câte două, câte două, animalele au intrat înăuntru — doi elefanți mari, doi canguri săltăreți, două păsărele vesele și doi ursuleți somnoroși! Apoi Dumnezeu a închis ușa cu grijă.',
          'Pic-pic, pleosc-pleosc! Ploaia a căzut patruzeci de zile, iar corabia a plutit în siguranță pe apă. Dumnezeu i-a păzit pe Noe, familia lui și toate animalele la loc uscat.',
          'Când a ieșit din nou soarele, Dumnezeu a pictat pe cer un curcubeu vesel și colorat, ca semn că El Își ține mereu promisiunile!'
        ],
        prayer: 'Îți mulțumesc, Doamne, că ne păzești în siguranță și că Îți ții întotdeauna promisiunile! Amin.'
      },
      growingKids: {
        paragraphs: [
          'La mulți ani după Adam și Eva, cei mai mulți oameni de pe pământ Îl uitaseră pe Dumnezeu și umpluseră lumea cu răutate și egoism. Acest lucru a întristat profund inima lui Dumnezeu. Totuși, un om, Noe, umbla cu credincioșie cu Dumnezeu și căuta să facă binele.',
          'Dumnezeu i-a dat lui Noe o misiune neobișnuită: să construiască o corabie uriașă din lemn — mai lungă decât un teren de fotbal — deși pe cer nu era nici măcar un nor de ploaie! Probabil vecinii se mirau și râdeau de el, dar Noe s-a încrezut în Dumnezeu și a muncit cu răbdare alături de fiii săi.',
          'Când corabia a fost gata, Dumnezeu a adus la ușă perechi din toate animalele și păsările pământului. Familia lui Noe a intrat înăuntru cu hrană pentru toți, iar Domnul Însuși a închis ușa grea. Curând cerurile au turnat ploaie și izvoarele adâncului au țâșnit. Patruzeci de zile și nopți a plouat până când apele au acoperit munții, dar corabia a plutit ocrotită de mâna lui Dumnezeu.',
          'În cele din urmă ploaia s-a oprit, a bătut un vânt, iar Noe a trimis afară o porumbiță mică. A doua oară, porumbița s-a întors ținând în cioc o frunză verde de măslin! Uscatul apăruse din nou. Familia lui Noe și toate viețuitoarele au coborât pe pământ proaspăt, iar Noe a zidit un altar ca să-I mulțumească lui Dumnezeu.',
          'Dumnezeu a întins printre nori un curcubeu strălucitor ca semn al legământului Său că nu va mai potopi niciodată întregul pământ. Ori de câte ori vedem un curcubeu, ne amintim că Dumnezeu este credincios și împlinește fiecare promisiune.'
        ],
        prayer: 'Doamne Dumnezeule, Îți mulțumim pentru pilda lui Noe care s-a încrezut și a ascultat chiar și când era greu. Ajută-ne să ascultăm cu bucurie și să ne amintim de credincioșia Ta ori de câte ori vedem un curcubeu. Amin.'
      },
      memoryVerse: {
        ref: 'Geneza 9:13',
        text: 'Curcubeul Meu, pe care l-am așezat în nor, el va sluji ca semn al legământului dintre Mine și pământ.'
      },
      talkQuestions: [
        'De ce animal din corabia lui Noe crezi că ar fi fost cel mai amuzant să ai grijă?',
        'A fost ușor sau greu pentru Noe să construiască o corabie uriașă înainte să cadă măcar o picătură de ploaie? De ce a făcut-o?',
        'Ce ne reamintește un curcubeu despre Dumnezeu?'
      ]
    },

    'ot-03-abraham': {
      title: 'Avraam numără stelele',
      subtitle: 'Încrederea în marile promisiuni ale lui Dumnezeu',
      refLabel: 'Geneza 15 & 21',
      littleOnes: {
        paragraphs: [
          'Avraam și Sara erau foarte bătrâni și nu aveau copii. Erau puțin triști și își doreau tare mult un bebeluș.',
          'Într-o noapte senină, Dumnezeu l-a chemat pe Avraam afară. „Privește sus spre cer!”, a spus Dumnezeu. „Încearcă să numeri stelele strălucitoare!”',
          'Una, două, trei, patru… erau mult prea multe stele ca să poată fi numărate! Dumnezeu a promis: „Familia ta va fi la fel de mare ca toate stelele de pe cer!”',
          'Avraam L-a crezut pe Dumnezeu. Și chiar așa s-a întâmplat: Dumnezeu le-a dăruit lui Avraam și Sarei un băiețel dulce numit Isaac — care înseamnă „râs”!',
          'Sara a râs de bucurie, pentru că nimic nu este prea mare sau prea greu pentru Dumnezeu.'
        ],
        prayer: 'Dragă Doamne, Îți mulțumesc că ne asculți dorințele și că nimic nu este prea greu pentru Tine! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Dumnezeu le-a cerut lui Avraam și soției sale, Sara, să-și strângă lucrurile și să pornească spre o țară cu totul nouă pe care El avea să le-o arate. Avraam nu avea nici măcar o hartă, dar s-a încrezut în Dumnezeu și a pornit la drum.',
          'Anii au trecut unul după altul, iar Avraam și Sara au îmbătrânit fără să aibă vreun copil. Avraam se întreba cum se va împlini promisiunea lui Dumnezeu de a binecuvânta întreaga lume prin familia lui.',
          'Într-o noapte, Dumnezeu l-a scos pe Avraam afară din cort, sub cerul larg al pustiului. „Privește spre cer și numără stelele, dacă poți să le numeri!”, a zis Dumnezeu. „Așa va fi sămânța ta.” Chiar dacă părea imposibil, Avraam a crezut cuvântul lui Dumnezeu, iar Dumnezeu i-a socotit credința ca neprihănire.',
          'Mai târziu, când Avraam avea o sută de ani, iar Sara nouăzeci, Dumnezeu Și-a împlinit promisiunea! Ei au primit un băiețel sănătos și i-au pus numele Isaac, care înseamnă „el râde”, pentru că Dumnezeu le schimbase lunga așteptare în bucurie curată.',
          'Din familia lui Avraam și a lui Isaac, multe generații mai târziu, S-a născut Domnul Isus — aducând binecuvântarea lui Dumnezeu familiilor din toate popoarele pământului, inclusiv familiei noastre!'
        ],
        prayer: 'Tată credincios, Îți mulțumim că Îți împlinești mereu promisiunile la timpul Tău perfect. Ajută-ne să ne încredem în Tine chiar și atunci când trebuie să așteptăm cu răbdare. Amin.'
      },
      memoryVerse: {
        ref: 'Geneza 15:6',
        text: 'Avram a crezut pe Domnul, și Domnul i-a socotit lucrul acesta ca neprihănire.'
      },
      talkQuestions: [
        'Ai avut vreodată de așteptat mult timp pentru ceva frumos? Cum te-ai simțit?',
        'De ce i-au pus Avraam și Sara băiețelului lor numele „Isaac” (Râs)?',
        'Cum ne ajută privitul cerului înstelat să ne amintim cât de mare și credincios este Dumnezeu?'
      ]
    },

    'ot-04-joseph': {
      title: 'Haina colorată și inima iertătoare a lui Iosif',
      subtitle: 'Dumnezeu este cu noi și ne ajută să iertăm',
      refLabel: 'Geneza 37 & 45',
      littleOnes: {
        paragraphs: [
          'Tatăl lui Iosif îl iubea foarte mult și i-a dăruit o haină specială, veselă și colorată — cu roșu, albastru, galben și verde!',
          'Frații mai mari ai lui Iosif au devenit geloși și răi cu el. L-au trimis pe Iosif departe în Egipt, iar Iosif s-a simțit foarte singur.',
          'Dar Dumnezeu nu l-a părăsit niciodată pe Iosif! Dumnezeu l-a ajutat să devină un ajutor înțelept al regelui, strângând grâu bun ca oamenii flămânzi să aibă mâncare.',
          'După mulți ani, frații lui Iosif au venit să caute hrană. În loc să se răzbune, Iosif i-a îmbrățișat cu drag și le-a spus: „Vă iert!”',
          'Dumnezeu este mereu cu noi și ne ajută și pe noi să iubim și să iertăm.'
        ],
        prayer: 'Dragă Isuse, Îți mulțumesc că ești mereu cu mine. Dă-mi, Te rog, o inimă bună și iertătoare! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Iosif era unul dintre cei doisprezece frați, iar tatăl său, Iacov, îi dăruise o haină bogată, cu multe culori. Din păcate, frații lui mai mari au devenit foarte geloși — mai ales când Iosif a povestit visele în care într-o zi avea să fie conducător.',
          'Într-o zi, când Iosif a venit să vadă ce fac frații lui la câmp, ei i-au smuls haina specială, l-au aruncat într-o groapă goală și l-au vândut unor negustori care mergeau spre Egipt. A fost o trădare dureroasă. În Egipt, Iosif a muncit cinstit ca slujitor și a ajuns chiar în închisoare pe nedrept.',
          'În fiecare zi grea și nedreaptă, Biblia spune: „Domnul a fost cu Iosif.” Dumnezeu i-a dat lui Iosif înțelepciune să tălmăcească visele lui Faraon — vestind că șapte ani de belșug vor fi urmați de șapte ani de foamete cumplită. Faraon l-a pus pe Iosif guvernator peste tot Egiptul ca să adune provizii și să salveze mii de vieți!',
          'Când foametea a ajuns și în țara familiei sale, cei zece frați mai mari au călătorit în Egipt să cumpere grâu, fără să-l recunoască pe puternicul conducător din fața lor. După ce le-a încercat inimile, Iosif a plâns de bucurie și li s-a descoperit: „Eu sunt fratele vostru, Iosif!”',
          'Frații lui au încremenit de teamă, așteptându-se la pedeapsă. Dar Iosif i-a îmbrățișat și le-a spus: „Nu vă temeți. Voi ați vrut să-mi faceți rău, dar Dumnezeu a schimbat răul în bine, ca să salveze multe vieți.” Iosif a ales iertarea, încrezându-se că planul plin de iubire al lui Dumnezeu este mai mare decât orice rană.'
        ],
        prayer: 'Dumnezeule iubitor, Îți mulțumim că rămâi lângă noi și la bucurie, și la greu. Când cineva ne rănește, ajută-ne să alegem bunătatea și iertarea, așa cum a făcut Iosif. Amin.'
      },
      memoryVerse: {
        ref: 'Geneza 50:20',
        text: 'Voi, negreșit, v-ați gândit să-mi faceți rău: dar Dumnezeu a schimbat răul în bine.'
      },
      talkQuestions: [
        'Cum a rămas Dumnezeu cu Iosif chiar și atunci când frații lui au fost nedrepți cu el?',
        'De ce este uneori atât de greu să ierți — și de ce ne face iertarea inima mai ușoară?',
        'Este cineva față de care putem arăta mai multă bunătate sau iertare săptămâna aceasta?'
      ]
    },

    'ot-05-baby-moses': {
      title: 'Micuțul Moise în coșuleț',
      subtitle: 'Dumnezeu veghează asupra celor mici',
      refLabel: 'Exodul 2',
      littleOnes: {
        paragraphs: [
          'Un băiețel dulce pe nume Moise s-a născut în Egipt, unde un rege rău dăduse o poruncă înfricoșătoare împotriva băiețeilor evrei.',
          'Mămica lui Moise îl iubea atât de mult! A împletit un coșuleț moale, l-a acoperit ca să nu intre apa și l-a culcat cu grijă pe micuțul Moise înăuntru.',
          'A așezat coșulețul pe apă printre trestiile înalte ale râului, în timp ce sora lui mai mare, Maria, privea din apropiere ca să-și păzească frățiorul.',
          'Curând, prințesa, fiica lui Faraon, a venit la râu și a auzit un plânset mic! „Vai, ce bebeluș drăgălaș!”, a spus ea. Curajoasa Maria a alergat și s-a oferit să cheme o doică — și a adus-o chiar pe mămica lui Moise!',
          'Dumnezeu a vegheat asupra micuțului Moise și Dumnezeu veghează asupra ta în fiecare zi și în fiecare noapte.'
        ],
        prayer: 'Îți mulțumesc, Doamne, că ai avut grijă de micuțul Moise și că veghezi asupra familiei noastre astăzi! Amin.'
      },
      growingKids: {
        paragraphs: [
          'La mulți ani după Iosif, peste Egipt s-a ridicat un nou Faraon care a uitat tot binele făcut de Iosif. El i-a pus pe israeliți, poporul lui Dumnezeu, la muncă grea ca robi și a dat o poruncă crudă ca băiețeii nou-născuți ai evreilor să nu fie lăsați în viață.',
          'Când o mamă credincioasă pe nume Iochebed a născut un băiețel frumos și sănătos, l-a ascuns cu grijă acasă timp de trei luni. Când plânsul lui s-a auzit prea tare ca să-l mai poată ascunde, ea s-a rugat și a făcut un plan înțelept.',
          'A împletit un coșuleț din papirus, l-a uns pe dinafară cu smoală ca să plutească precum o bărcuță, a pus copilul înăuntru și l-a așezat cu blândețe printre trestiile de pe malul râului Nil. Sora lui mai mare și curajoasă, Maria, a rămas de veghe în apropiere ca să vadă ce va face Dumnezeu.',
          'Chiar atunci, fiica lui Faraon a coborât la râu. Zărind coșulețul, l-a deschis și a văzut copilașul plângând. Inima i s-a umplut de milă! Maria a pășit curajoasă înainte și a întrebat: „Să mă duc să-ți chem o femeie dintre evreice ca să-ți alăpteze copilul?” Prințesa a spus da — iar Maria a fugit acasă și a adus-o chiar pe mama lui Moise!',
          'Nu numai că viața lui Moise a fost salvată, ci a fost îngrijit de propria lui mamă și crescut în siguranță la palat până când Dumnezeu l-a chemat să conducă Israelul spre libertate. Chiar și când viața pare înfricoșătoare, Dumnezeu lucrează cu grijă pentru a-Și ocroti copiii.'
        ],
        prayer: 'Dragă Tată ceresc, Îți mulțumim că ne porți de grijă cu atâta blândețe. Îți mulțumim pentru oameni curajoși ca mama lui Moise și sora lui, Maria, și ajută-ne să ne încredem în ocrotirea Ta. Amin.'
      },
      memoryVerse: {
        ref: 'Psalmul 121:7',
        text: 'Domnul te va păzi de orice rău, îți va păzi sufletul.'
      },
      talkQuestions: [
        'Cum l-a ajutat Maria, sora mai mare a lui Moise, pe frățiorul ei să fie în siguranță?',
        'Cum putem avea grijă de copiii mai mici sau de prietenii care au nevoie de ajutor?',
        'Ce ne arată această poveste despre grija lui Dumnezeu pentru noi?'
      ]
    },

    'ot-06-red-sea': {
      title: 'Trecerea prin Marea Roșie',
      subtitle: 'Dumnezeu face o cale când nu vedem ieșire',
      refLabel: 'Exodul 14',
      littleOnes: {
        paragraphs: [
          'Moise a condus poporul lui Dumnezeu afară din Egipt, spre o casă nouă. Dumnezeu îi călăuzea ziua printr-un nor mare și pufos, iar noaptea printr-un stâlp luminos de foc.',
          'Vai! Deodată au ajuns în fața unei mări albastre uriașe, iar carele zgomotoase ale lui Faraon îi urmăreau din spate! Tuturor le era foarte frică.',
          'Moise le-a spus: „Nu vă temeți! Priviți cum ne va salva Dumnezeu!” Și Moise și-a întins mâna peste apă.',
          'VUUUJ! Dumnezeu a trimis un vânt puternic care a despicat marea în două! Ziduri înalte de apă sclipitoare stăteau la stânga și la dreapta, iar pe mijloc era un drum uscat!',
          'Poporul lui Dumnezeu a trecut cu bine pe malul celălalt, cântând și bucurându-se de Dumnezeul lor puternic.'
        ],
        prayer: 'Dumnezeule puternic, Îți mulțumesc că atunci când ne este teamă, Tu deschizi mereu o cale sigură pentru noi! Amin.'
      },
      growingKids: {
        paragraphs: [
          'După ce Moise a crescut, Dumnezeu l-a trimis înapoi în Egipt ca să-Și elibereze poporul din robie. În cele din urmă Faraon i-a lăsat să plece, iar Dumnezeu Însuși a călăuzit mulțimea — cu un stâlp de nor ziua și un stâlp de foc noaptea.',
          'Însă curând Faraon s-a răzgândit și a pornit în urmărirea lor cu șase sute de care de luptă. Prinși între Marea Roșie din față și armata amenințătoare din spate, israeliții s-au speriat și au strigat către Moise.',
          'Moise a stat neclintit și i-a încurajat: „Nu vă temeți de nimic! Stați pe loc și veți vedea izbăvirea pe care v-o va da Domnul în ziua aceasta.” Atunci Dumnezeu i-a spus lui Moise să-și ridice toiagul și să-și întindă mâna peste mare.',
          'Toată noaptea, Dumnezeu a dat marea înapoi printr-un vânt puternic de răsărit. Apele adânci s-au despărțit ca niște ziduri înalte de cristal de o parte și de alta, descoperind pământ uscat chiar pe fundul mării! Bărbați, femei, copii și turme au trecut în siguranță pe țărmul celălalt. Când armata lui Faraon a năvălit după ei, Moise și-a întins din nou mâna și apele s-au întors la loc, păstrând Israelul teafăr.',
          'Pe celălalt mal, Moise și Maria au condus poporul în cântări pline de bucurie. Ori de câte ori ne confruntăm cu o problemă care pare imposibilă, ne putem aminti de Dumnezeul care deschide o cărare chiar prin mijlocul mării.'
        ],
        prayer: 'Doamne Atotputernic, Îți mulțumim că nicio problemă nu este prea mare pentru Tine. Când ne simțim blocați sau speriați, ajută-ne să ne rugăm și să ne încredem că Tu vei deschide o cale. Amin.'
      },
      memoryVerse: {
        ref: 'Exodul 14:14',
        text: 'Domnul Se va lupta pentru voi; dar voi stați liniștiți.'
      },
      talkQuestions: [
        'Cum crezi că arăta și cum se auzea drumul printre cele două ziduri uriașe de apă?',
        'Ce au făcut oamenii imediat ce au ajuns cu bine pe malul celălalt?',
        'Care este un lucru greu sau înfricoșător pentru care ne putem ruga împreună lui Dumnezeu astăzi?'
      ]
    },

    'ot-07-jericho': {
      title: 'Zidurile Ierihonului se prăbușesc',
      subtitle: 'Ascultarea de planul surprinzător al lui Dumnezeu',
      refLabel: 'Iosua 6',
      littleOnes: {
        paragraphs: [
          'Iosua și poporul lui Dumnezeu au ajuns la un oraș numit Ierihon, înconjurat de ziduri uriașe și foarte înalte din piatră.',
          'Cum aveau să intre vreodată înăuntru? Dumnezeu i-a dat lui Iosua un plan tare surprinzător: „Nu vă luptați cu săbii! Doar mărșăluiți în liniște în jurul cetății, o dată pe zi, timp de șase zile.”',
          'Pas, pas, pas! În fiecare zi au mers în liniște și au ascultat de Dumnezeu.',
          'În ziua a șaptea, au înconjurat cetatea de ȘAPTE ori! Apoi trâmbițele au sunat: TUUU-TUUU! Toată lumea a strigat de bucurie — URAAA! — și BUM, TRONC! Zidurile uriașe s-au prăbușit la pământ!',
          'Să-L asculți pe Dumnezeu și să te încrezi în El este mereu cel mai bun plan.'
        ],
        prayer: 'Dragă Doamne, ajută-mă să Te ascult cu atenție, chiar și atunci când planul Tău mă surprinde! Amin.'
      },
      growingKids: {
        paragraphs: [
          'După patruzeci de ani în pustiu, Iosua a condus poporul lui Dumnezeu peste râul Iordan, în Țara Promisă. Chiar în fața lor se ridica Ierihonul, o cetate puternică, închisă după ziduri groase și înalte de piatră.',
          'Înainte de orice luptă, Dumnezeu i-a dat lui Iosua o strategie la care nimeni nu s-ar fi gândit. În loc de scări sau berbeci de luptă, israeliții trebuiau să înconjoare cetatea în tăcere o dată pe zi timp de șase zile, purtând Chivotul Domnului în timp ce șapte preoți sunau din trâmbițe de corn de berbec.',
          'Ziua întâi, ziua a doua, ziua a treia… poporul mărșăluia cu credință tăcută, în timp ce străjerii de pe zidurile Ierihonului probabil râdeau de ei. Dar Iosua și poporul au împlinit cu credincioșie fiecare poruncă.',
          'În ziua a șaptea s-au trezit în zori și au înconjurat Ierihonul de șapte ori la rând! La al șaptelea ocol, preoții au sunat lung din trâmbițe, iar Iosua a strigat: „Strigați, căci Domnul v-a dat cetatea în mână!” Un strigăt puternic s-a ridicat — și pe dată zidurile uriașe s-au zguduit și s-au prăbușit! Numai casa credincioasei Rahav și familia ei au rămas complet tefere, exact așa cum li se promisese.',
          'Ierihonul nu a căzut pentru că Israelul avea cea mai puternică armată, ci pentru că s-au încrezut și au ascultat de Dumnezeu. Când urmăm căile lui Dumnezeu cu credință, El face minuni mult peste puterile noastre.'
        ],
        prayer: 'Doamne Dumnezeule, Îți mulțumim că tăria noastră vine din încrederea în Tine. Ajută-ne să-Ți urmăm poruncile cu răbdare și curaj, știind că ești mereu cu noi. Amin.'
      },
      memoryVerse: {
        ref: 'Iosua 1:9',
        text: 'Întărește-te și îmbărbătează-te! Nu te înspăimânta și nu te îngrozi, căci Domnul, Dumnezeul tău, este cu tine în tot ce vei face.'
      },
      talkQuestions: [
        'De ce crezi că le-a cerut Dumnezeu oamenilor să mărșăluiască în tăcere șase zile înainte să strige?',
        'Cum Și-a amintit Dumnezeu să o păzească pe Rahav și familia ei?',
        'Ce ne cere uneori Dumnezeu să facem care cere răbdare și încredere?'
      ]
    },

    'ot-08-ruth': {
      title: 'Bunătatea și credincioșia lui Rut',
      subtitle: 'Să fii un prieten adevărat și să-ți iubești familia',
      refLabel: 'Rut 1–4',
      littleOnes: {
        paragraphs: [
          'Naomi era foarte tristă și avea de mers un drum lung, singură, înapoi spre orașul ei, Betleem.',
          'Nora ei, Rut, a îmbrățișat-o cald pe Naomi și i-a spus: „Te iubesc, Naomi! Încotro vei merge tu, voi merge și eu, iar Dumnezeul tău va fi Dumnezeul meu!”',
          'Când au ajuns, Rut a muncit cu drag pe câmpurile aurii de orz, culegând spice ca Naomi să aibă pâine bună de mâncat.',
          'Un om darnic pe nume Boaz a observat cât de bună și harnică era Rut. A avut grijă ca ea să aibă destulă hrană, iar curând Rut și Boaz s-au căsătorit și au avut un băiețel!',
          'Dumnezeu zâmbește când suntem credincioși și buni cu familia și prietenii noștri.'
        ],
        prayer: 'Dragă Doamne, Îți mulțumesc pentru familia și prietenii mei. Ajută-mă să fiu bun, blând și săritor ca Rut! Amin.'
      },
      growingKids: {
        paragraphs: [
          'După ce și-a pierdut soțul și pe amândoi fiii într-o țară străină, Naomi avea inima zdrobită și a hotărât să se întoarcă acasă, la Betleem. Ea le-a îndemnat pe cele două nurori ale sale să se întoarcă la casele mamelor lor, unde viața le-ar fi fost mai ușoară.',
          'Orpa și-a luat rămas-bun de la Naomi cu lacrimi, dar Rut s-a lipit cu dragoste de ea și a rostit una dintre cele mai frumoase promisiuni din Biblie: „Încotro vei merge tu, voi merge și eu. Poporul tău va fi poporul meu, și Dumnezeul tău va fi Dumnezeul meu.” Rut nu a vrut s-o lase pe Naomi să meargă singură.',
          'Ajunse în Betleem cu aproape nimic, Rut a ieșit dis-de-dimineață pe ogoarele de orz ca să strângă spicele rămase în urma secerătorilor — o rânduială bună din legea lui Dumnezeu pentru cei nevoiași. Dumnezeu i-a purtat pașii spre ogorul lui Boaz, un om bun și cinstit, rudă cu familia lui Naomi.',
          'Boaz a aflat cu câtă dragoste o îngrijise Rut pe Naomi. El le-a poruncit lucrătorilor să o ocrotească pe Rut, să împartă prânzul cu ea și chiar să lase intenționat mănunchiuri de spice în calea ei! Nu după mult timp, Boaz s-a căsătorit cu Rut și a purtat de grijă și lui Naomi, schimbând tristețea lui Naomi în bucurie curată la nașterea micului Obed.',
          'Și cel mai minunat este că Dumnezeu a țesut credincioșia liniștită a lui Rut în cea mai mare poveste a Sa: micuțul Obed a crescut și a ajuns bunicul regelui David — și strămoș al Domnului Isus Hristos Însuși!'
        ],
        prayer: 'Tată milostiv, Îți mulțumim pentru dragostea statornică a lui Rut și pentru inima darnică a lui Boaz. Arată-ne cum putem încuraja și ajuta pe cineva care se simte singur sau trist săptămâna aceasta. Amin.'
      },
      memoryVerse: {
        ref: 'Rut 1:16',
        text: 'Încotro vei merge tu, voi merge și eu… poporul tău va fi poporul meu, și Dumnezeul tău va fi Dumnezeul meu.'
      },
      talkQuestions: [
        'Cum i-a arătat Rut o dragoste adevărată lui Naomi atunci când Naomi era tristă?',
        'Cum și-a arătat Boaz bunătatea și dărnicia pe ogorul lui?',
        'Care este un mod concret prin care putem ajuta pe cineva din familia sau biserica noastră?'
      ]
    },

    'ot-09-david-goliath': {
      title: 'Tânărul David și uriașul Goliat',
      subtitle: 'Curajos pentru că Dumnezeu este mai mare decât orice uriaș',
      refLabel: '1 Samuel 17',
      littleOnes: {
        paragraphs: [
          'Un soldat uriaș numit Goliat era FOARTE înalt, purta o armură grea și strălucitoare și striga vorbe înfricoșătoare către poporul lui Dumnezeu. Toți soldații se ascundeau de frică!',
          'Dar a venit tânărul păstoraș David, aducând brânză și pâine fraților săi mai mari. Lui David nu-i era teamă, pentru că știa că Dumnezeu este mult mai mare decât orice uriaș!',
          'David nu a purtat o armură grea. A ales cinci pietricele netede dintr-un pârâu limpede și și-a luat praștia de păstor.',
          'David a pășit cu curaj și a spus: „Dumnezeu este cu mine!” Vâj, vâj, ZVÂR! O singură pietricică a zburat drept prin aer — și BUF! Uriașul Goliat a căzut jos!',
          'Chiar și când ești mic, Dumnezeu este mare, puternic și chiar lângă tine!'
        ],
        prayer: 'Dragă Doamne, Îți mulțumesc că, deși sunt mic, Tu îmi dai curaj pentru că ești mereu cu mine! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Timp de patruzeci de zile, un luptător filistean uriaș pe nume Goliat — înalt de aproape trei metri, îmbrăcat în armură de bronz și cu o suliță uriașă — ieșea în vale și batjocorea armata lui Israel și pe Dumnezeul lor. Chiar și cei mai viteji soldați tremurau de spaimă.',
          'Între timp, tânărul David păștea oile tatălui său acasă. Când tatăl lui l-a trimis să ducă pâine și boabe prăjite fraților săi mai mari din tabără, David l-a auzit pe Goliat ocărând pe Dumnezeul cel viu. „Cine este acest uriaș ca să batjocorească oștirea Dumnezeului celui viu?”, a întrebat David. „Eu voi merge să mă lupt cu el!”',
          'Regele Saul a încercat să-i pună propria lui armură regală, dar era mult prea mare și grea pentru David. David a dat-o jos: „Domnul m-a izbăvit din gheara leului și din laba ursului când îmi păzeam oile”, a spus David cu încredere. „El mă va izbăvi și acum.”',
          'Coborând la pârâu, David a ales cinci pietre netede, le-a pus în traista lui de păstor și a alergat spre Goliat doar cu praștia în mână. Goliat a râs de băiat, dar David i-a răspuns: „Tu vii împotriva mea cu sabie și cu suliță, dar eu vin împotriva ta în Numele Domnului oștirilor!”',
          'David a pus o pietricică în praștie, a învârtit-o și a aruncat-o. Dumnezeu a călăuzit piatra drept în fruntea lui Goliat, iar uriașul s-a prăbușit cu fața la pământ! În ziua aceea toți au înțeles că Dumnezeu nu măsoară oamenii după înălțime sau putere — El caută inimi care se încred deplin în El.'
        ],
        prayer: 'Dumnezeule Atotputernic, Îți mulțumim că nu trebuie să fim cei mai mari sau mai puternici ca să-Ți slujim. Dă-ne curajul lui David ca să ne încredem în Tine ori de câte ori întâmpinăm greutăți mari. Amin.'
      },
      memoryVerse: {
        ref: '1 Samuel 17:47',
        text: 'Căci biruința este a Domnului.'
      },
      talkQuestions: [
        'De ce și-a dat jos David armura grea a regelui Saul înainte de a-l înfrunta pe Goliat?',
        'Cum i-a dat curaj lui David amintirea modului în care Dumnezeu îl ajutase cu leul și cu ursul?',
        'Ce „uriași” (temeri, teme grele la școală sau răutăți) Îi putem cere lui Dumnezeu să ne ajute să învingem?'
      ]
    },

    'ot-10-good-shepherd': {
      title: 'Domnul este Păstorul meu',
      subtitle: 'Psalmul 23 — În siguranță, iubit și îngrijit',
      refLabel: 'Psalmul 23',
      littleOnes: {
        paragraphs: [
          'Când David avea grijă de mielușeii pufoși pe dealurile verzi și însorite, știa exact ce face un păstor iubitor.',
          'Un păstor bun își duce mielușeii la iarbă moale și la pârâiașe liniștite, ca să nu le fie niciodată foame sau sete.',
          'Când vine noaptea și cărarea se întunecă, păstorul rămâne chiar lângă oițele lui cu toiagul său de lemn, ca să le țină în siguranță.',
          'David a scris o cântare minunată lui Dumnezeu: „Domnul este Păstorul MEU! Nu voi duce lipsă de nimic!”',
          'Ori de câte ori te culci să dormi sau mergi prin ziua ta, Dumnezeu este Păstorul tău cel Bun și te iubește pentru totdeauna.'
        ],
        prayer: 'Îți mulțumesc, Isuse, că ești Păstorul meu cel Bun care mă iubește și mă păzește în noaptea aceasta! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Cu mult înainte ca David să devină regele lui Israel, el și-a petrecut zile liniștite și nopți înstelate pe dealurile din jurul Betleemului, păzind turma familiei sale. Oile se pot rătăci sau speria ușor, așa că depind cu totul de un păstor grijuliu.',
          'David își amintea cum căuta pășuni verzi și moi unde oile să se odihnească și ape liniștite de unde să nu se teamă să bea. Gândindu-se la purtarea de grijă plină de dragoste a lui Dumnezeu, David și-a luat harpa și a compus Psalmul 23 — cea mai iubită cântare din întreaga Biblie.',
          '„Domnul este Păstorul meu: nu voi duce lipsă de nimic”, a cântat David. El nu spunea că viața este mereu ușoară — a vorbit chiar despre mersul prin „valea umbrei morții”, acele clipe întunecate când ne simțim speriați sau triști. Dar chiar și acolo, David a mărturisit: „Nu mă tem de niciun rău, căci Tu ești cu mine.”',
          'Un păstor purta două unelte: un ciomag zdravăn ca să alunge lupii și un toiag curbat ca să aducă blând înapoi pe cărare o oiță rătăcită. Tot așa, Dumnezeu ne ocrotește și ne călăuzește cu blândețe spre ceea ce este bun și adevărat.',
          'Ani mai târziu, Domnul Isus a spus: „Eu sunt Păstorul cel bun” (Ioan 10:11). A-L cunoaște pe Isus înseamnă că nu umblăm niciodată singuri — bunătatea și îndurarea Lui ne însoțesc în toate zilele vieții noastre!'
        ],
        prayer: 'Dragă Păstorule Bun, Îți mulțumim că ne călăuzești, ne păzești și ne umpli inimile de pace. Când întunericul sau grijile ne sperie, amintește-ne că Tu ești chiar lângă noi. Amin.'
      },
      memoryVerse: {
        ref: 'Psalmul 23:1',
        text: 'Domnul este Păstorul meu: nu voi duce lipsă de nimic.'
      },
      talkQuestions: [
        'În ce feluri are grijă un păstor bun de oile sale?',
        'Ce te ajută să simți pace când este întuneric sau când ești îngrijorat?',
        'Încercăm să învățăm împreună primul verset din Psalmul 23 chiar acum?'
      ]
    },

    'ot-11-jonah': {
      title: 'Iona și peștele cel mare',
      subtitle: 'A doua șansă și dragostea lui Dumnezeu pentru toți',
      refLabel: 'Iona 1–3',
      littleOnes: {
        paragraphs: [
          'Dumnezeu i-a spus lui Iona: „Du-te în marele oraș Ninive și spune-le oamenilor că îi iubesc și vreau să facă binele!”',
          'Vai! Iona nu a vrut să meargă. A fugit în partea opusă și s-a urcat pe o corabie care pleca departe pe mare.',
          'VUUUJ! O furtună puternică a legănat tare corabia! Iona știa că nu ascultase, așa că a ajuns în valurile mari — și HAP! Dumnezeu a trimis un pește uriaș care l-a înghițit pe Iona și l-a ținut viu în burtica lui!',
          'Înăuntrul peștelui întunecat, Iona s-a rugat: „Iartă-mă, Doamne! Îți mulțumesc că m-ai salvat!” După trei zile — PLEOSC! — peștele cel mare l-a scos pe Iona chiar pe plaja uscată și însorită!',
          'Dumnezeu i-a dat lui Iona o a doua șansă. Iona a mers la Ninive, le-a vorbit despre Dumnezeu, iar tot orașul și-a cerut iertare și s-a întors la Dumnezeu!'
        ],
        prayer: 'Dragă Doamne, Îți mulțumesc că ne asculți rugăciunile oriunde am fi și că ne dai mereu o a doua șansă! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Dumnezeu l-a chemat pe profetul Său Iona să meargă spre răsărit, la Ninive, o cetate uriașă și renumită pentru cruzimea ei, ca să-i avertizeze pe oameni să se lase de răutate. Iona știa cât de milostiv este Dumnezeu — și, sincer, nu dorea ca dușmanii lui să fie iertați! Așa că a fugit spre apus, urcându-se pe o corabie care pleca cât mai departe.',
          'Dar nu poți fugi de Dumnezeu. Curând o furtună năprasnică a lovit corabia cu valuri uriașe. Marinarii îngroziți au aruncat marfa în mare și l-au întrebat pe Iona ce se întâmplă. Iona a mărturisit că fugea de Dumnezeul care a făcut marea și uscatul și le-a spus să-l arunce în mare ca furtuna să se potolească.',
          'De îndată ce Iona a atins apa, marea s-a liniștit complet — iar Dumnezeu a pregătit un pește uriaș ca să-l salveze! Trei zile și trei nopți în pântecele peștelui, Iona s-a rugat din toată inima, mulțumindu-I lui Dumnezeu că i-a salvat viața și promițând să asculte.',
          'La porunca lui Dumnezeu, peștele cel mare a înotat la țărm și l-a lăsat pe Iona teafăr pe uscat. Cu har, Dumnezeu i-a vorbit a doua oară: „Du-te la Ninive.” De data aceasta, Iona a ascultat! A străbătut marea cetate vestind mesajul lui Dumnezeu — și, spre uimirea lui, toți, de la împăratul de pe tron până la cel mai umil om, s-au pocăit și au cerut mila lui Dumnezeu.',
          'Dumnezeu a iertat cu bucurie întreaga cetate! Întâmplarea lui Iona ne amintește două adevăruri minunate: Dumnezeu ne aude oriunde ne rugăm, iar inima Lui plină de îndurare dorește ca fiecare om — chiar și cei greu de iubit — să cunoască iertarea Sa.'
        ],
        prayer: 'Dumnezeule milostiv, Îți mulțumim că nu renunți la noi când greșim. Dă-ne inimi vesele și ascultătoare, care își doresc ca toți oamenii să cunoască dragostea și iertarea Ta. Amin.'
      },
      memoryVerse: {
        ref: 'Iona 2:2',
        text: 'În strâmtorarea mea, am chemat pe Domnul, și m-a ascultat.'
      },
      talkQuestions: [
        'De ce a încercat Iona să fugă în loc să meargă la Ninive?',
        'Ce a făcut Iona cât timp a fost în pântecele peștelui cel mare?',
        'Cum te simți știind că Dumnezeu ne oferă a doua șansă atunci când ne cerem iertare?'
      ]
    },

    'ot-12-esther': {
      title: 'Vocea curajoasă a reginei Estera',
      subtitle: 'Curajul de a vorbi pentru a-i ajuta pe alții',
      refLabel: 'Estera 4–7',
      littleOnes: {
        paragraphs: [
          'Estera era o tânără blândă și bună care a ajuns regină într-un palat mare și strălucitor.',
          'Într-o zi, un om rău pe nume Haman l-a păcălit pe împărat să dea o lege groaznică împotriva poporului Esterei. Toți oamenii erau foarte speriați!',
          'Verișorul ei, Mardoheu, i-a cerut să vorbească cu împăratul ca să-i salveze. Esterei îi era teamă, așa că i-a rugat pe toți prietenii ei să se roage împreună cu ea trei zile.',
          'Apoi regina Estera și-a îmbrăcat rochia împărătească, a intrat cu curaj în sala tronului și i-a spus împăratului adevărul! Împăratul a ascultat-o, a oprit planul cel rău și a salvat poporul lui Dumnezeu!',
          'Dumnezeu poate folosi și vocea TA bună și curajoasă pentru a-i ajuta pe alții.'
        ],
        prayer: 'Dragă Doamne, fă-mă curajos și bun, ca să pot vorbi și ajuta pe cine are nevoie de un prieten! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Estera era o fată orfană crescută cu multă dragoste de verișorul ei mai mare, Mardoheu, în marele imperiu al Persiei. Pentru bunătatea și frumusețea ei, a fost aleasă regină — însă nimeni de la palat nu știa încă faptul că ea făcea parte din poporul lui Dumnezeu, evreii.',
          'Curând, un dregător mândru și rău numit Haman s-a mâniat cumplit pentru că Mardoheu nu voia să se închine înaintea lui. Haman l-a păcălit pe împăratul Ahașveroș să semneze o lege teribilă prin care toți evreii din imperiu urmau să fie nimiciți într-o singură zi.',
          'Mardoheu i-a trimis Esterei un mesaj grabnic: numai ea putea mijloci la împărat. Dar să intri la împărat nechemat putea să o coste chiar viața! Mardoheu i-a răspuns prin cuvinte de neuitat: „Cine știe dacă nu pentru o vreme ca aceasta ai ajuns la împărăție?”',
          'Estera a ales curajul în locul fricii. Ea i-a rugat pe Mardoheu și pe toți evreii din cetate să postească și să se roage trei zile în timp ce se ruga și ea. Apoi, încrezându-se în Dumnezeu, a pășit în curtea împărătească. Împăratul i-a întins cu bunătate toiagul lui de aur ca semn că o primește! La un ospăț pregătit cu înțelepciune, Estera a demascat cu curaj complotul lui Haman.',
          'Împăratul l-a oprit imediat pe Haman și a îngăduit poporului evreu să fie ocrotit — schimbând o zi de groază într-o sărbătoare plină de bucurie și mulțumire, numită Purim. Dumnezeu ne așază pe fiecare chiar acolo unde suntem — acasă, la școală și printre prieteni — ca să vorbim cu curaj și dragoste în sprijinul celorlalți.'
        ],
        prayer: 'Doamne al curajului, Îți mulțumim că ne așezi cu un scop bun chiar acolo unde trăim. Ajută-ne să ne rugăm mai întâi, apoi să vorbim cu blândețe și curaj ori de câte ori cineva are nevoie de ajutor. Amin.'
      },
      memoryVerse: {
        ref: 'Estera 4:14',
        text: 'Cine știe dacă nu pentru o vreme ca aceasta ai ajuns la împărăție?'
      },
      talkQuestions: [
        'Ce a făcut regina Estera ÎNAINTE să intre în sala tronului împăratului?',
        'Când poate fi nevoie de curaj ca să luăm apărarea cuiva la școală sau printre prieteni?',
        'Cum folosește Dumnezeu oameni obișnuiți, chiar acolo unde locuiesc, ca să-i ajute pe alții?'
      ]
    },

    'ot-13-daniel': {
      title: 'Daniel în groapa cu lei',
      subtitle: 'Rugăciunea statornică și ocrotirea lui Dumnezeu',
      refLabel: 'Daniel 6',
      littleOnes: {
        paragraphs: [
          'Daniel Îl iubea pe Dumnezeu și vorbea cu El de trei ori în fiecare zi — dimineața, la prânz și seara înainte de culcare!',
          'Niște oameni invidioși l-au păcălit pe rege să dea o lege rea: „Nimeni nu are voie să se roage lui Dumnezeu!” Dar Daniel a continuat să se roage lui Dumnezeu ca de obicei.',
          'Vai! Din cauza acelei legi, Daniel a fost coborât într-o groapă întunecată plină de lei mari care răgeau! RRRROAR!',
          'Toată noaptea, Dumnezeu a trimis un înger luminos care a închis cu blândețe gurile leilor. Nicio zgârietură nu l-a atins pe Daniel — leii au stat cuminți ca niște pisicuțe somnoroase!',
          'Dimineața, Daniel a ieșit zâmbind și nevătămat, iar toți L-au lăudat pe Dumnezeul cel minunat al lui Daniel!'
        ],
        prayer: 'Dragă Doamne, îmi place să vorbesc cu Tine în fiecare zi! Îți mulțumesc pentru pacea și ocrotirea Ta. Amin.'
      },
      growingKids: {
        paragraphs: [
          'Chiar și la bătrânețe, departe de casă, în Babilon, Daniel era atât de cinstit, înțelept și harnic încât împăratul Darius plănuia să-l pună peste întreaga împărăție. Acest lucru i-a făcut pe ceilalți dregători foarte invidioși.',
          'Ei au încercat să-i găsească vreo greșeală în muncă, dar Daniel nu înșela și nu mințea niciodată. „Singurul fel în care îl putem prinde”, au șoptit ei, „este prin credincioșia lui față de Dumnezeul său.” Așa că l-au măgulit pe împăratul Darius să semneze o lege pe treizeci de zile care interzicea oricui să se roage altui dumnezeu sau om în afară de împărat — sub pedeapsa aruncării în groapa cu lei.',
          'Când a aflat noua lege, Daniel nu s-a speriat și nu s-a ascuns. S-a dus acasă, a îngenuncheat la fereastra deschisă exact cum făcea de trei ori pe zi, și I-a mulțumit lui Dumnezeu. Oamenii invidioși l-au pândit și au alergat să-l pârască. Împăratul a fost zdrobit de durere — îl iubea pe Daniel — dar legea persană nu putea fi anulată.',
          'Pe când Daniel era aruncat în groapa cu lei, împăratul i-a strigat: „Dumnezeul tău, căruia necurmat Îi slujești, să te scape!” Toată noaptea împăratul nu a putut mânca și nici dormi. În zorii zilei a alergat la groapă și a strigat neliniștit: „Daniele! A putut Dumnezeul tău să te scape de lei?”',
          'Din groapă s-a auzit glasul liniștit și vesel al lui Daniel: „Veșnic să trăiești, împărate! Dumnezeul meu a trimis pe îngerul Său și a închis gura leilor, care nu mi-au făcut niciun rău!” Daniel a fost scos fără nicio zgârietură, iar împăratul Darius a scris întregii împărății cinstindu-L pe Dumnezeul cel viu care îi scapă pe cei ce se încred în El.'
        ],
        prayer: 'Dumnezeule viu, Îți mulțumim că ne auzi rugăciunile dimineața, la prânz și seara. Ajută-ne să-Ți rămânem credincioși în fiecare zi, orice ar spune sau ar face alții. Amin.'
      },
      memoryVerse: {
        ref: 'Daniel 6:22',
        text: 'Dumnezeul meu a trimis pe îngerul Său și a închis gura leilor, care nu mi-au făcut niciun rău.'
      },
      talkQuestions: [
        'De ce a continuat Daniel să se roage de trei ori pe zi chiar dacă știa despre noua lege?',
        'În ce momente ale zilei îi place familiei noastre să vorbească împreună cu Dumnezeu?',
        'Cum l-a ajutat credincioșia lui Daniel pe împăratul Darius să-L cunoască pe adevăratul Dumnezeu?'
      ]
    },

    // ==================== NOUL TESTAMENT (13 POVEȘTI) ====================
    'nt-14-jesus-born': {
      title: 'Isus Se naște în Betleem',
      subtitle: 'Cel mai mare dar al lui Dumnezeu pentru lume',
      refLabel: 'Luca 2',
      littleOnes: {
        paragraphs: [
          'Maria și Iosif au făcut o călătorie lungă până în micul oraș Betleem. Toate camerele din oraș erau pline, așa că au stat într-un adăpost liniștit unde se odihneau animăluțe blânde.',
          'Chiar în acea noapte S-a născut pruncul Isus! Maria L-a înfășat călduros în scutece moi și L-a culcat cu drag într-o iesle cu fân curat.',
          'Pe dealurile liniștite, niște păstori își păzeau oițele lânoase când — ZDUP! — a apărut un înger strălucitor! „Nu vă temeți! Veste bună! Astăzi vi S-a născut un Mântuitor — Isus!”',
          'Deodată tot cerul nopții s-a umplut de îngeri veseli care cântau: „Slavă lui Dumnezeu în locurile preaînalte!”',
          'Păstorii s-au grăbit să-L vadă pe pruncul Isus și I-au mulțumit lui Dumnezeu pentru cel mai minunat dar din toate timpurile!'
        ],
        prayer: 'Îți mulțumesc, Doamne, că L-ai trimis pe pruncul Isus să fie Mântuitorul și Prietenul nostru pentru totdeauna! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Cu mult timp înainte, profeții lui Dumnezeu vestiseră că un Împărat Mântuitor Se va naște în Betleem. Când împăratul roman a poruncit ca fiecare să se înscrie în orașul familiei sale, Iosif și Maria au străbătut drumul lung din Nazaret spre Betleem.',
          'Când au ajuns, orașul era plin de călători și nu mai era loc în casa de oaspeți. Așa că Maria L-a născut pe Isus — chiar Fiul lui Dumnezeu — într-un loc smerit unde erau ținute animalele, L-a înfășat cu grijă și L-a culcat într-o iesle.',
          'În aceeași noapte, păstori simpli își păzeau turmele pe câmpurile din jur. Deodată un înger al Domnului a stat înaintea lor și slava lui Dumnezeu a strălucit împrejur! Păstorii s-au înspăimântat, până când îngerul le-a spus cu blândețe: „Nu vă temeți, căci vă aduc o veste bună, care va fi o mare bucurie pentru tot norodul: astăzi, în cetatea lui David, vi S-a născut un Mântuitor, care este Hristos, Domnul!”',
          'Într-o clipă, o mulțime de îngeri din cer a umplut văzduhul lăudându-L pe Dumnezeu: „Slavă lui Dumnezeu în locurile preaînalte, și pace pe pământ!” Păstorii au alergat bucuroși la Betleem, i-au găsit pe Maria, pe Iosif și pe pruncul Isus culcat în iesle exact cum le spusese îngerul, și au plecat povestind tuturor minunea.',
          'Isus nu a venit într-un palat cu trâmbițe și aur — El a venit cu smerenie, pentru ca fiecare om, bogat sau sărac, mic sau mare, să știe că este primit și iubit adânc de Dumnezeu.'
        ],
        prayer: 'Tată ceresc, Îți mulțumim că ai iubit atât de mult lumea încât L-ai trimis pe Isus să Se nască pentru noi. Umple casa noastră de bucuria și pacea despre care au cântat îngerii! Amin.'
      },
      memoryVerse: {
        ref: 'Luca 2:11',
        text: 'Astăzi, în cetatea lui David, vi S-a născut un Mântuitor, care este Hristos, Domnul.'
      },
      talkQuestions: [
        'De ce crezi că Dumnezeu a ales niște păstori simpli să audă primii vestea nașterii lui Isus?',
        'Ce te uimește cel mai mult la faptul că Isus a fost culcat într-o iesle în loc de un palat?',
        'Cum putem împărtăși bucuria lui Isus cu ceilalți pe tot parcursul anului, nu doar de Crăciun?'
      ]
    },

    'nt-15-wise-men': {
      title: 'Magii urmează steaua',
      subtitle: 'Să-L căutăm pe Isus și să-I oferim ce avem mai bun',
      refLabel: 'Matei 2',
      littleOnes: {
        paragraphs: [
          'Departe, la răsărit, niște oameni înțelepți care priveau cerul nopții au văzut o stea nouă, foarte strălucitoare, sus de tot!',
          '„Priviți!”, s-au bucurat ei. „Steaua aceasta specială arată că S-a născut un Împărat minunat! Haideți să-L găsim!”',
          'Au pregătit daruri prețioase și au călătorit cale lungă peste dealuri și pustiuri, urmând steaua luminoasă.',
          'În sfârșit, steaua s-a oprit chiar deasupra casei unde locuia micuțul Isus! Magii au îngenuncheat cu bucurie și I-au dăruit lui Isus aur, tămâie parfumată și smirnă.',
          'La fel ca magii, Îi putem dărui și noi lui Isus cel mai frumos cadou: dragostea noastră!'
        ],
        prayer: 'Dragă Isuse, Îți mulțumesc că ești Împăratul nostru minunat! Astăzi Îți dăruiesc toată inima și dragostea mea. Amin.'
      },
      growingKids: {
        paragraphs: [
          'Departe, la răsărit de Betleem, trăiau oameni înțelepți care cercetau stelele și scrierile vechi. Într-o noapte, au văzut o stea neobișnuită strălucind pe cer — un semn care vestea că Împăratul promis al iudeilor Se născuse.',
          'Hotărâți să-L cinstească pe acest nou Împărat, au pregătit daruri prețioase și au străbătut sute de kilometri până la Ierusalim. Așteptându-se să găsească un prinț într-un palat, au întrebat la curtea regelui Irod: „Unde este Împăratul de curând născut al iudeilor? Fiindcă I-am văzut steaua în Răsărit și am venit să ne închinăm Lui.”',
          'Regele Irod, gelos și tulburat, i-a întrebat pe învățătorii Scripturilor, care au arătat imediat profeția lui Mica: Betleem! Pornind spre Betleem, magii au revăzut steaua, care i-a călăuzit chiar până la casa unde erau Maria și micuțul Isus.',
          'Intrând în casă, magii s-au umplut de o bucurie nespusă. S-au închinat până la pământ și și-au deschis vistieriile, oferind aur (dar pentru un Împărat), tămâie parfumată (folosită în închinarea către Dumnezeu) și smirnă (o mireasmă prețioasă). Înștiințați de Dumnezeu în vis să nu se întoarcă la vicleanul Irod, ei s-au întors în siguranță acasă pe un alt drum.',
          'Acești călători din țări îndepărtate ne arată că Isus a venit să fie Împăratul și Mântuitorul tuturor popoarelor lumii. Nu avem nevoie de lăzi cu aur ca să-L cinstim — când Îl iubim, Îl ascultăm și împărțim cu bunătate, Îi dăruim ce avem mai bun!'
        ],
        prayer: 'Împărate Isuse, Îți mulțumim că oameni din fiecare națiune sunt chemați să Te cunoască și să Ți se închine. Ajută-ne să Te căutăm zilnic și să-Ți dăruim ce avem mai bun. Amin.'
      },
      memoryVerse: {
        ref: 'Matei 2:10',
        text: 'Când au văzut ei steaua, n-au mai putut de bucurie.'
      },
      talkQuestions: [
        'Care au fost cele trei daruri speciale aduse de magi lui Isus?',
        'Ce daruri (precum bunătatea, ajutorul, cântarea sau rugăciunea) Îi putem oferi NOI lui Isus săptămâna aceasta?',
        'De ce crezi că Dumnezeu a inclus călători din țări îndepărtate în povestea nașterii lui Isus?'
      ]
    },

    'nt-16-disciples': {
      title: 'Isus Își alege prietenii',
      subtitle: '„Veniți după Mine!” — Oricine este invitat',
      refLabel: 'Marcu 1 & Luca 5',
      littleOnes: {
        paragraphs: [
          'Isus mergea pe malul unui lac albastru și sclipitor, unde pescarii își aruncau mrejele mari în apă.',
          'Simon Petru și fratele lui, Andrei, pescuiseră toată noaptea și nu prinseseră… niciun pește! Nici măcar unul mititel!',
          'Isus s-a urcat în barca lui Petru și a spus: „Încercați să aruncați mreaja la apă adâncă!” Pleosc! Deodată au intrat ATÂT de mulți pești argintii încât mrejele erau gata să se rupă!',
          'Isus a zâmbit cald și le-a spus: „Veniți după Mine! Veți ajuta oamenii să cunoască dragostea lui Dumnezeu!”',
          'Petru, Andrei, Iacov și Ioan și-au lăsat cu bucurie bărcile și L-au urmat pe Isus — iar Isus te invită și pe TINE să fii prietenul Lui!'
        ],
        prayer: 'Dragă Isuse, Îți mulțumesc că mă inviți să fiu prietenul Tău și să Te urmez în fiecare zi! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Când Isus a început să învețe despre Împărăția lui Dumnezeu pe lângă frumoasa Mare a Galileii, El nu a ales politicieni faimoși sau oameni foarte bogați drept ajutoare apropiate. În schimb, a mers pe malul nisipos unde pescari simpli își spălau mrejele.',
          'Simon Petru, Andrei, Iacov și Ioan erau obosiți după ce pescuiseră toată noaptea fără să prindă nimic. Isus a cerut voie să stea în barca lui Petru ca să vorbească mulțimii de pe țărm. Când a terminat, i-a spus lui Petru: „Mână corabia la adânc și aruncați-vă mrejele pentru pescuire.”',
          'Petru știa că ziua nu era timpul obișnuit pentru pescuit, dar Îl respecta pe Isus: „Învățătorule, toată noaptea ne-am trudit și n-am prins nimic; dar la cuvântul Tău, voi arunca mreaja.” Pe dată, mrejele s-au umplut cu o mulțime atât de mare de pești încât amândouă bărcile au început să se afunde sub greutate!',
          'Uimit, Petru a căzut în genunchi, înțelegând cât de sfânt și puternic era Isus. Isus l-a ridicat cu blândețe: „Nu te teme! Veniți după Mine și vă voi face pescari de oameni!” Imediat, Petru, Andrei, Iacov și Ioan și-au tras bărcile la țărm și au ales să-L urmeze pe Isus.',
          'Curând Isus a chemat doisprezece ucenici — pescari, un vameș și oameni obișnuiți — ca să umble cu El, să învețe dragostea Lui și să ducă vestea bună în lume. Astăzi, Isus le adresează aceeași invitație caldă fiecărui copil și fiecărui adult: „Vino după Mine!”'
        ],
        prayer: 'Doamne Isuse, Îți mulțumim că alegi oameni obișnuiți — inclusiv pe noi — ca să umblăm cu Tine și să împărtășim dragostea Ta. Ajută-ne să-Ți ascultăm glasul și să Te urmăm aproape astăzi. Amin.'
      },
      memoryVerse: {
        ref: 'Marcu 1:17',
        text: 'Isus le-a zis: „Veniți după Mine, și vă voi face pescari de oameni.”'
      },
      talkQuestions: [
        'De ce a fost surprins Petru când Isus i-a spus să arunce mrejele în apă adâncă?',
        'Ce înseamnă să fii „pescar de oameni” și să-L urmezi pe Isus astăzi?',
        'Cum putem fi un prieten primitor față de ceilalți, așa cum a fost Isus?'
      ]
    },

    'nt-17-calms-storm': {
      title: 'Isus potolește furtuna cea mare',
      subtitle: 'Pace atunci când ne este teamă',
      refLabel: 'Marcu 4:35–41',
      littleOnes: {
        paragraphs: [
          'După o zi plină în care i-a învățat pe oameni, Isus și prietenii Lui au urcat într-o barcă de lemn ca să treacă lacul. Isus era obosit, așa că s-a culcat pe o pernă și a adormit adânc.',
          'Deodată — VUUUJ! BUM! Un vânt năprasnic a început să urle și valuri uriașe au stropit peste barcă! Prietenii tremurau de frică!',
          'S-au grăbit să-L trezească pe Isus: „Isuse! Isuse! Te rugăm, ajută-ne!”',
          'Isus S-a ridicat liniștit, a privit vântul furios și valurile zbuciumate și a rostit câteva cuvinte blânde: „Taci! Fără gură!”',
          'Pe dată, vântul s-a oprit și apa a devenit netedă și liniștită ca o oglindă! Când tună sau când ți-e teamă, amintește-ți că Isus este chiar în barcă împreună cu tine.'
        ],
        prayer: 'Dragă Isuse, Îți mulțumesc că până și vântul și valurile Te ascultă! Umple inima mea de pacea Ta liniștită. Amin.'
      },
      growingKids: {
        paragraphs: [
          'După ce petrecuse întreaga zi învățând mulțimile pe mal, Isus era obosit. Spre seară le-a spus ucenicilor: „Să trecem în partea cealaltă a lacului.” Au urcat într-o barcă de pescuit, iar Isus S-a așezat în spate pe o pernă și a adormit profund.',
          'Marea Galileii este înconjurată de dealuri, astfel că furtuni puternice pot izbucni fără veste. Deodată vânturi violente au lovit barca și valuri uriașe au năvălit peste margini, umplând-o cu apă. Chiar și pescari încercați ca Petru și Ioan erau îngroziți!',
          'Cuprinși de spaimă, L-au trezit pe Isus strigând: „Învățătorule, nu-Ți pasă că pierim?” Nu înțelegeau cum putea dormi într-o asemenea primejdie.',
          'Isus S-a ridicat liniștit în barca zguduită. Privind furtuna dezlănțuită, a vorbit direct vântului și mării învolburate: „Taci! Fără gură!” În aceeași clipă vântul a amuțit, iar valurile furioase s-au așternut într-o liniște desăvârșită.',
          'Întorcându-Se cu blândețe spre prietenii Săi uimiți, Isus i-a întrebat: „Pentru ce sunteți așa de fricoși? Tot n-aveți credință?” Ucenicii șopteau plini de uimire: „Cine este Acesta, de Îl ascultă chiar și vântul și marea?” Isus este Fiul cel puternic al lui Dumnezeu — iar când viața pare furtunoasă sau grea, El este mereu treaz la rugăciunile noastre și ne poate aduce pace.'
        ],
        prayer: 'Prinț al Păcii, Îți mulțumim că ai putere peste fiecare furtună din afara noastră și peste fiecare grijă din inima noastră. Ajută-ne să alergăm la Tine în rugăciune ori de câte ori ne temem. Amin.'
      },
      memoryVerse: {
        ref: 'Marcu 4:39',
        text: 'El S-a sculat, a certat vântul și a zis mării: „Taci! Fără gură!” Vântul a stat și s-a făcut o liniște mare.'
      },
      talkQuestions: [
        'Ce a spus Isus ca să oprească furtuna complet?',
        'Ce fel de „furtuni” (griji, vise urâte sau zile grele) ne fac uneori să ne temem?',
        'Ce putem face imediat data viitoare când ne simțim speriați sau îngrijorați?'
      ]
    },

    'nt-18-loaves-fish': {
      title: 'Cinci pâini și doi peștișori',
      subtitle: 'Isus transformă un mic dar în belșug',
      refLabel: 'Ioan 6:1–14',
      littleOnes: {
        paragraphs: [
          'O mulțime URIAȘĂ de mămici, tătici și copii stătea pe dealul verde, ascultându-L pe Isus spunând povești minunate despre Dumnezeu.',
          'Curând burticile au început să chiorăie — mrrr, mrrr! Tuturor le era foame, și nu era niciun magazin prin apropiere!',
          'Un băiețel a venit bucuros și și-a împărțit pachețelul de prânz cu Isus: doar cinci pâinici mici și doi peștișori.',
          'Isus a zâmbit, I-a mulțumit lui Dumnezeu pentru mâncare și a început s-o împartă — și CE MINUNE! Mâncarea s-a înmulțit și s-a tot înmulțit până când FIECARE om a avut burtica plină și fericită!',
          'Au rămas chiar și douăsprezece coșuri pline! Când împărțim cu Isus ce avem, El face lucruri minunate!'
        ],
        prayer: 'Îți mulțumesc, Isuse, pentru mâncarea bună din fiecare zi! Dă-mi o inimă veselă și darnică precum acel băiețel. Amin.'
      },
      growingKids: {
        paragraphs: [
          'Mii de oameni — cinci mii de bărbați, plus multe femei și copii — L-au urmat pe Isus pe un deal înverzit ca să-L asculte vorbind și să-L vadă vindecând bolnavii. Spre seară, tuturor li s-a făcut foame, și nu era niciun sat sau piață pe kilometri întregi.',
          'Isus S-a întors spre ucenici și i-a întrebat de unde vor cumpăra pâine pentru toți. Filip a privit marea mulțime și a clătinat din cap: „Nici salariul pe aproape un an întreg n-ar ajunge ca fiecare să primească măcar o îmbucătură!”',
          'Atunci Andrei a adus înainte un băiețel care a oferit tot ce avea în coșulețul lui: cinci pâini mici de orz și doi peștișori uscați. „Dar ce sunt acestea la atâția?”, s-a mirat Andrei. Însă băiatul a fost gata să pună puținul pe care îl avea chiar în mâinile lui Isus.',
          'Isus a rugat mulțimea să se așeze comod pe iarba verde. Luând pâinile și peștii, a privit spre cer, I-a mulțumit Tatălui și a început să frângă și să împartă prin ucenici. Coș după coș mergea din mână în mână — iar mâncarea pur și simplu nu se mai termina! Toți au mâncat cât au vrut până s-au săturat pe deplin.',
          'Când Isus le-a spus ucenicilor să strângă firimiturile ca să nu se piardă nimic, au umplut douăsprezece coșuri întregi — mai mult decât avuseseră la început! Nu ești niciodată prea mic ca să-L ajuți pe Isus: când Îi oferi cu bucurie bunătatea, jucăriile sau talentele tale, El le poate înmulți ca să binecuvânteze mulți oameni.'
        ],
        prayer: 'Isuse darnic, Îți mulțumim că ne porți de grijă în toate nevoile noastre. Primește darurile noastre mici, vorbele bune și mâinile noastre gata de ajutor și folosește-le ca să-i binecuvântezi pe alții astăzi. Amin.'
      },
      memoryVerse: {
        ref: 'Filipeni 4:19',
        text: 'Și Dumnezeul meu să îngrijească de toate trebuințele voastre, după bogăția Sa, în slavă, în Isus Hristos.'
      },
      talkQuestions: [
        'Ce s-ar fi întâmplat dacă băiețelul ar fi hotărât să-și țină pachețelul ascuns doar pentru el?',
        'Ce a făcut Isus ÎNAINTE de a împărți pâinea și peștii?',
        'Ce lucru mic putem împărți cu cineva săptămâna aceasta?'
      ]
    },

    'nt-19-good-samaritan': {
      title: 'Bunul Samaritean',
      subtitle: 'Să iubim și să ajutăm pe fiecare aproape',
      refLabel: 'Luca 10:25–37',
      littleOnes: {
        paragraphs: [
          'Isus a spus o poveste despre un călător care s-a lovit tare pe un drum pietros și avea nevoie de un prieten să-l ajute.',
          'Doi oameni mari și foarte grăbiți au trecut pe partea cealaltă a drumului fără să se oprească să-l ajute. Vai de mine!',
          'Apoi a trecut pe acolo un călător bun din Samaria. De îndată ce l-a văzut pe omul rănit, inima i s-a umplut de milă și dragoste!',
          'I-a pus cu blândețe pansamente pe răni, l-a urcat pe măgărușul lui și l-a dus la un han călduros ca să se odihnească și să se facă bine.',
          'Isus a zâmbit și a spus: „Du-te și fii și tu un prieten bun și săritor ca el!”'
        ],
        prayer: 'Dragă Isuse, dă-mi ochi atenți și mâini harnice ca să ajut pe oricine este rănit sau singur! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Într-o zi, un învățător al legii L-a întrebat pe Isus: „Cine este aproapele meu?” — sperând să afle pe cine trebuie să iubească și pe cine poate trece cu vederea. Ca răspuns, Isus a spus o pildă de neuitat.',
          'Un om care cobora pe drumul singuratic și întortocheat de la Ierusalim la Ierihon a fost atacat de tâlhari, care i-au luat tot, l-au bătut rău și l-au lăsat rănit pe marginea drumului.',
          'Curând a trecut pe același drum un preot. L-a văzut pe omul rănit — dar a trecut pe partea cealaltă și și-a văzut mai departe de drum. După el a venit un levit de la templu, care de asemenea a aruncat o privire și a trecut mai departe fără să se oprească.',
          'În cele din urmă a venit un călător din Samaria. Pe atunci, iudeii și samaritenii nu se înțelegeau aproape deloc! Totuși, când samariteanul l-a văzut pe omul suferind, i s-a făcut nespus de milă de el. A îngenuncheat, i-a curățat și legat rănile cu blândețe, l-a pus pe propriul său măgar, l-a dus la un han, l-a îngrijit peste noapte și chiar i-a plătit hangiului ca să aibă grijă de el până se face complet bine.',
          'Isus a întrebat: „Care dintre cei trei a fost aproapele celui rănit?” Răspunsul era limpede: cel care i-a arătat milă! „Du-te de fă și tu la fel”, a zis Isus. Aproapele nostru nu este doar vecinul de alături sau cine seamănă cu noi — ci orice om pe care Dumnezeu ni-l scoate în cale și care are nevoie de bunătate.'
        ],
        prayer: 'Isuse plin de milă, iartă-ne când suntem prea grăbiți ca să observăm oamenii care au nevoie de ajutor. Dă-ne inimi curajoase și bune ca să iubim pe fiecare aproape al nostru, așa cum ne iubești Tu. Amin.'
      },
      memoryVerse: {
        ref: 'Luca 10:27',
        text: 'Să iubești pe Domnul, Dumnezeul tău, cu toată inima ta… și pe aproapele tău ca pe tine însuți.'
      },
      talkQuestions: [
        'De ce au fost toți uimiți că tocmai samariteanul a fost cel care s-a oprit să ajute?',
        'De ce trec uneori oamenii pe lângă cineva care are nevoie de un prieten?',
        'Cui de la școală, de la biserică sau de pe strada noastră îi putem arăta mai multă bunătate?'
      ]
    },

    'nt-20-lost-sheep': {
      title: 'Oaia pierdută și regăsită',
      subtitle: 'Isus ne iubește și ne caută pe fiecare în parte',
      refLabel: 'Luca 15:1–7',
      littleOnes: {
        paragraphs: [
          'Un păstor iubitor își număra oițele albe și pufoase înainte de culcare: 97, 98, 99… stai puțin! Unde este mielușelul cu numărul 100?!',
          'Un mielușel mic se îndepărtase printre tufișurile cu spini și se rătăcise! Beee, beee!',
          'A spus oare păstorul: „Lasă, 99 ajung”? NICI VORBA! Le-a pus pe cele 99 la loc sigur și a căutat peste tot până și-a găsit mielușelul pierdut!',
          'L-a luat blând pe umeri, l-a dus până acasă și a făcut o petrecere veselă cu prietenii săi!',
          'Isus spune că ATÂT de mult te iubește Dumnezeu pe TINE — fiecare copil este neprețuit pentru El!'
        ],
        prayer: 'Îți mulțumesc, Isuse, că nu mă uiți niciodată și că sunt atât de prețios și iubit de Tine! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Unii conducători religioși cârteau pentru că Isus petrecea timp primindu-i pe oamenii care greșiseră și se simțeau departe de Dumnezeu. Așa că Isus a pictat un tablou cald printr-o poveste pe înțelesul tuturor.',
          '„Imaginați-vă un păstor care are o sută de oi”, a spus Isus. „La apus le aduce în staulul sigur și le numără una câte una — nouăzeci și opt, nouăzeci și nouă… lipsește una!”',
          'Chiar dacă nouăzeci și nouă de oi erau la adăpost și în siguranță, păstorul nu a dat din umeri uitând-o pe cea rătăcită. Lăsându-le pe cele nouăzeci și nouă în grijă sigură, și-a luat felinarul și toiagul și a pornit înapoi pe dealurile stâncoase, strigând oița și căutând prin fiecare vâlcea până a auzit un behăit speriat.',
          'Când a găsit în sfârșit oaia încurcată în mărăcini și sleită de puteri, nu a certat-o! Dimpotrivă, a ridicat-o bucuros pe umerii săi puternici, a purtat-o acasă și și-a chemat prietenii și vecinii: „Bucurați-vă împreună cu mine, căci mi-am găsit oaia care era pierdută!”',
          'Isus a zâmbit și a spus mulțimii: „Tot așa va fi o mare sărbătoare în cer chiar și pentru un singur om care se întoarce la Dumnezeu!” Oricât de mic te-ai simți sau orice greșeală ai face, Isus nu încetează niciodată să te iubească și să te primească acasă.'
        ],
        prayer: 'Mântuitor iubitor, Îți mulțumim că ne cauți și ne aduci acasă cu bucurie. Ajută-ne să ne amintim mereu că fiecare om contează nespus de mult pentru Tine. Amin.'
      },
      memoryVerse: {
        ref: 'Luca 15:6',
        text: 'Bucurați-vă împreună cu mine, căci mi-am găsit oaia care era pierdută.'
      },
      talkQuestions: [
        'Cum s-a simțit păstorul când a găsit în sfârșit singura oaie pierdută?',
        'Ce ne spune această pildă despre cum Se bucură Dumnezeu când ne cerem iertare și ne întoarcem la El?',
        'Cum putem ajuta pe cineva care se simte lăsat pe dinafară să știe că este dorit și iubit?'
      ]
    },

    'nt-21-zacchaeus': {
      title: 'Zacheu se urcă într-un dud',
      subtitle: 'Bunătatea lui Isus schimbă inimile',
      refLabel: 'Luca 19:1–10',
      littleOnes: {
        paragraphs: [
          'Zacheu era un om foarte scund care luase bani în plus ce nu erau ai lui, așa că nimeni nu voia să-i fie prieten.',
          'Într-o zi, Isus a venit în oraș! Mulțimi mari stăteau pe stradă, iar micuțul Zacheu nu putea vedea peste umerii oamenilor!',
          'Așa că Zacheu a alergat înainte și s-a cățărat într-un dud mare și verde ca să-L vadă pe Isus.',
          'Când Isus a ajuns sub copac, S-a uitat drept în sus, a zâmbit și i-a spus: „Zachee, dă-te jos! Astăzi vin la TINE acasă!”',
          'Bunătatea lui Isus a umplut inima lui Zacheu de bucurie! El și-a cerut iertare, a dat înapoi tot ce luase pe nedrept și a devenit darnic și bun!'
        ],
        prayer: 'Dragă Isuse, Îți mulțumesc că îmi știi numele și mă iubești! Umple inima mea de bucurie ca să doresc să fac binele. Amin.'
      },
      growingKids: {
        paragraphs: [
          'În orașul aglomerat Ierihon trăia un mai-mare al vameșilor foarte bogat, pe nume Zacheu. Se îmbogățise cerând bani în plus propriilor săi vecini, așa că oamenii șopteau supărați despre el și îl ocoleau complet. Deși avea casa plină de bani, Zacheu era foarte singur.',
          'Când s-a aflat că Isus trece prin Ierihon, Zacheu a vrut cu orice preț să-L vadă. Era însă o problemă: Zacheu era mic de statură, iar mulțimea stătea umăr lângă umăr. Refuzând să renunțe, a alergat înainte și s-a urcat în ramurile zdravene ale unui dud de lângă drum.',
          'Când a ajuns în dreptul copacului, Isus S-a oprit, a privit drept în sus printre frunze și l-a strigat pe nume: „Zachee, dă-te jos degrabă, căci astăzi trebuie să rămân în casa ta!”',
          'Unii dintre cei de față au cârtit că Isus intră la un om cunoscut ca necinstit, dar Zacheu a coborât strălucind de bucurie și L-a primit cu căldură pe Isus. Faptul că a fost iubit și primit de Isus l-a schimbat pe Zacheu din interior! Ridicându-se, el a declarat: „Doamne, chiar acum dau săracilor jumătate din averea mea, și dacă am nedreptățit pe cineva, îi dau înapoi împătrit!”',
          'Isus a zâmbit și a vestit: „Astăzi a intrat mântuirea în casa aceasta! Pentru că Fiul omului a venit să caute și să mântuiască ce era pierdut.” Isus îți cunoaște și ție numele, iar dragostea Lui are puterea să schimbe orice obicei egoist într-o inimă darnică și plină de bucurie.'
        ],
        prayer: 'Doamne Isuse, Îți mulțumim că ne cunoști pe nume și ne primești cu har. Ori de câte ori am greșit, ajută-ne să îndreptăm greșeala și să trăim cu inimi darnice ca Zacheu. Amin.'
      },
      memoryVerse: {
        ref: 'Luca 19:10',
        text: 'Pentru că Fiul omului a venit să caute și să mântuiască ce era pierdut.'
      },
      talkQuestions: [
        'Cum a arătat Zacheu că inima lui se schimbase cu adevărat după întâlnirea cu Isus?',
        'De ce crezi că a însemnat atât de mult pentru Zacheu faptul că Isus l-a strigat pe nume?',
        'Când facem o greșeală, cum ne putem cere iertare și cum putem încerca să o reparăm?'
      ]
    },

    'nt-22-little-children': {
      title: 'Isus îi iubește pe copilași',
      subtitle: 'Ești întotdeauna binevenit lângă Isus',
      refLabel: 'Marcu 10:13–16',
      littleOnes: {
        paragraphs: [
          'Mămici și tătici și-au adus bebelușii veseli și copilașii la Isus, ca El să Se roage pentru ei.',
          'Prietenii lui Isus au încercat să-i trimită înapoi: „Șșșt! Isus este prea ocupat acum pentru copiii mici!”',
          'Isus a auzit și a spus îndată: „Nu! Lăsați copilașii să vină la Mine! Nu-i opriți niciodată!”',
          'Isus S-a așezat, i-a luat pe cei mici în brațele Sale calde și blânde, Și-a pus mâinile pe capul lor și l-a binecuvântat pe fiecare copilaș!',
          'Isus nu este NICIODATĂ prea ocupat pentru tine — Lui Îi place să-ți audă glasul și să te țină aproape!'
        ],
        prayer: 'Îți mulțumesc, Isuse, că îi iubești pe copilași și că ai mereu timp pentru mine! Te iubesc, Isuse! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Oriunde mergea Isus, mulțimile se strângeau în jurul Lui cu întrebări mari și nevoi urgente. Într-o zi, părinții au început să-și aducă copiii — chiar și micuți și bebeluși — nădăjduind ca Isus să-Și pună mâinile peste ei și să-i binecuvânteze.',
          'Crezând că Isus avea lucruri mai importante de făcut pentru adulți, ucenicii au intervenit și le-au certat părinților să ducă copiii de acolo. În acea vreme, mulți adulți credeau că cei mici nu sunt importanți și trebuie să stea deoparte.',
          'Când a văzut Isus ce făceau ucenicii, S-a mâniat adânc! Imediat i-a mustrat: „Lăsați copilașii să vină la Mine și nu-i opriți, căci Împărăția lui Dumnezeu este a celor ca ei!”',
          'Isus le-a spus chiar și adulților că au o lecție prețioasă de învățat de la copii: încrederea simplă și deplină a unui copil care își întinde brațele spre părintele său iubitor. Apoi Isus i-a luat pe copii în brațe, Și-a așezat cu blândețe mâinile peste fiecare și i-a binecuvântat cu drag.',
          'Fie că ai doi ani sau zece ani, nu ești niciodată prea mic ca să te rogi, să-I cânți lui Dumnezeu, să citești din Cuvântul Său și să ai un loc prețios în biserică. Isus te primește mereu cu brațele deschise!'
        ],
        prayer: 'Dragă Isuse, Îți mulțumim că toți copiii sunt atât de speciali în Împărăția Ta. Ajută-ne să ne încredem în Tine cu inimi simple și vesele în fiecare zi. Amin.'
      },
      memoryVerse: {
        ref: 'Marcu 10:14',
        text: 'Lăsați copilașii să vină la Mine și nu-i opriți, căci Împărăția lui Dumnezeu este a celor ca ei.'
      },
      talkQuestions: [
        'De ce le-a spus Isus ucenicilor să NU-i alunge pe copii?',
        'Ce pot învăța oamenii mari din felul în care copiii se încred în Dumnezeu?',
        'Despre ce ți-ar plăcea să vorbești cu Isus chiar acum?'
      ]
    },

    'nt-23-palm-sunday': {
      title: 'Isus intră în Ierusalim',
      subtitle: 'Osana! Îl primim pe Împăratul nostru blând',
      refLabel: 'Matei 21:1–11',
      littleOnes: {
        paragraphs: [
          'Isus venea în marele oraș Ierusalim! Călărea oare pe un cal uriaș și înfricoșător de război? Nu — Isus călărea liniștit pe un măgăruș blând!',
          'Trop-trop, trop-trop! Mulțimi de familii și copii au ieșit în soare ca să-L întâmpine pe Împăratul Isus!',
          'Și-au așternut hainele colorate pe drum ca un covor regal și au fluturat sus ramuri mari și verzi de palmier!',
          'Copiii au chiuit și au cântat din toate puterile: „Osana! Slavă Împăratului Isus! Binecuvântat este Cel ce vine în Numele Domnului!”',
          'Isus este cel mai blând și mai bun Împărat — și se bucură nespus când îi aude pe copii cântându-I laude!'
        ],
        prayer: 'Osana! Îți mulțumesc, Împărate Isuse, că ești atât de blând și de bun! Ne bucurăm să-Ți cântăm și să Te lăudăm! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Pe măsură ce se apropia sărbătoarea Paștelui, Ierusalimul forfotea de vizitatori din tot Israelul. Înainte să intre în cetate, Isus a trimis doi ucenici într-un sat din apropiere să împrumute un măgăruș tânăr pe care nu încălecase nimeni — împlinind o profeție veche din Zaharia care spunea că adevăratul Împărat al lui Israel va veni cu smerenie și pace.',
          'Ucenicii și-au așternut hainele pe măgăruș, iar Isus a coborât blând de pe Muntele Măslinilor spre porțile cetății. Vestea s-a răspândit ca fulgerul că sosește Isus — Cel care vindecase orbii și potolise furtunile!',
          'Îndată s-a format un alai plin de bucurie. Oamenii își așterneau hainele pe drumul prăfuit ca un covor împărătesc, iar alții tăiau ramuri proaspete de palmier și le fluturau sărbătorește. Toți strigau într-un glas: „Osana! Binecuvântat este Cel ce vine în Numele Domnului!” („Osana” înseamnă „Salvează-ne, Doamne!”)',
          'În curtea templului, copiii au continuat să strige cu bucurie: „Osana, Fiul lui David!” Când conducătorii morocănoși I-au cerut lui Isus să-i facă pe copii să tacă, Isus a zâmbit și a citat Psalmul 8: Dumnezeu iubește lauda veselă a copiilor!',
          'Spre deosebire de împărații pământului care vin cu mândrie și arme, Isus a venit ca un Împărat smerit și iubitor, gata să-Și dea chiar viața ca să ne salveze. Îl primim ca Împărat al inimilor noastre de fiecare dată când Îl lăudăm și urmăm căile Lui de pace.'
        ],
        prayer: 'Blândule Împărat Isus, Osana! Îți mulțumim că ai venit cu smerenie și pace ca să ne salvezi. Te primim astăzi ca Împărat al inimilor noastre și al casei noastre. Amin.'
      },
      memoryVerse: {
        ref: 'Matei 21:9',
        text: 'Osana, Fiul lui David! Binecuvântat este Cel ce vine în Numele Domnului!'
      },
      talkQuestions: [
        'De ce a ales Isus să călărească un măgăruș blând în locul unui mare cal de luptă?',
        'Cum a răspuns Isus când copiii au continuat să-L laude cu bucurie?',
        'Care este cântarea ta preferată de laudă pentru Isus?'
      ]
    },

    'nt-24-easter': {
      title: 'Isus este viu! Dimineața de Paște',
      subtitle: 'Cea mai fericită surpriză din istorie',
      refLabel: 'Ioan 20 & Matei 28',
      littleOnes: {
        paragraphs: [
          'Pentru că Isus ne iubește ATÂT de mult, El a murit pe o cruce de lemn în Vinerea Mare ca să ia toate greșelile și tristețea noastră. Prietenii Lui I-au așezat trupul într-un mormânt liniștit din grădină și au rostogolit o piatră uriașă la intrare.',
          'Au plâns cu lacrimi mari — le era tare dor de Isus!',
          'Dis-de-dimineață, duminică, când soarele auriu răsărea, Maria a mers în grădină — și UAU! Piatra uriașă era rostogolită la o parte, iar mormântul era GOL!',
          'Un înger strălucitor a zâmbit și a zis: „Isus nu este aici — El este VIU!” Apoi cineva i-a rostit blând numele: „Maria!” Ea s-a întors — ERA ISUS, zâmbind și viu pentru totdeauna!',
          'Isus a biruit moartea și este viu astăzi, iubindu-ne în veci! Aleluia!'
        ],
        prayer: 'Îți mulțumesc, Isuse, că mă iubești atât de mult și că ai înviat viu în dimineața de Paște! Aleluia! Amin.'
      },
      growingKids: {
        paragraphs: [
          'În vinerea de după Duminica Floriilor, Isus a arătat cea mai mare dragoste pe care a cunoscut-o vreodată lumea. Deși nu făcuse niciodată niciun rău, El a murit de bunăvoie pe o cruce romană pentru a purta povara păcatelor noastre, ca noi să fim iertați și împăcați cu Dumnezeu pentru totdeauna. Prietenii I-au înfășurat cu grijă trupul și L-au așezat într-un mormânt săpat în stâncă, pecetluit cu o piatră uriașă.',
          'Sâmbăta a fost cea mai tristă și mai tăcută zi pe care o trăiseră ucenicii lui Isus. Credeau că totul se sfârșise. Duminică dis-de-dimineață, pe când încă se lumina, Maria Magdalena și alte femei au mers în liniște la mormântul din grădină cu miresme.',
          'Când au ajuns, s-au oprit uimite: piatra uriașă fusese rostogolită la o parte! Înăuntru mormântul era gol, în afară de fâșiile de pânză așezate cu grijă. Îngeri strălucitori le-au dat cea mai uimitoare veste din istorie: „Pentru ce căutați între cei morți pe Cel ce este viu? Nu este aici, ci a înviat, după cum a spus!”',
          'Pe când Maria stătea plângând în grădină, s-a întors și a văzut un om pe care l-a crezut grădinarul — până când El a rostit un singur cuvânt plin de duioșie: „Maria!” Îndată I-a recunoscut glasul! „Învățătorule!”, a strigat ea plină de bucurie și a alergat să le spună ucenicilor: „Am văzut pe Domnul!”',
          'În acea seară, Isus S-a arătat prietenilor Săi uimiți, arătându-le mâinile și dându-le pacea Sa. Pentru că Isus a înviat din morți, păcatul și moartea nu au ultimul cuvânt — Isus este viu astăzi, mereu cu noi, și promite viață veșnică tuturor celor ce se încred în El!'
        ],
        prayer: 'Doamne Isuse cel înviat, Îți mulțumim că ai murit pe cruce pentru păcatele noastre și ai înviat biruitor! Umple inimile noastre cu bucuria Paștelui în fiecare zi a anului. Amin.'
      },
      memoryVerse: {
        ref: 'Matei 28:6',
        text: 'Nu este aici; a înviat, după cum zisese.'
      },
      talkQuestions: [
        'Cum L-a recunoscut Maria pe Isus în grădină?',
        'De ce este duminica Paștelui cea mai fericită veste din toată Biblia?',
        'Ce schimbă în viața noastră faptul că știm că Isus este viu chiar acum?'
      ]
    },

    'nt-25-pentecost': {
      title: 'Mângâietorul vine la Cincizecime',
      subtitle: 'Duhul Sfânt al lui Dumnezeu locuiește cu noi',
      refLabel: 'Faptele Apostolilor 2:1–12',
      littleOnes: {
        paragraphs: [
          'Înainte ca Isus să Se înalțe la cer, le-a făcut prietenilor Lui o promisiune specială: „Nu vă voi lăsa niciodată singuri! Îl voi trimite pe Duhul Sfânt al lui Dumnezeu să vă fie Ajutor!”',
          'Într-o dimineață, prietenii lui Isus se rugau împreună într-o cameră când — VUUUJ! Un sunet ca un vânt puternic a umplut toată casa!',
          'Flăcăruici luminoase care nu ardeau pe nimeni s-au așezat blând deasupra fiecărui prieten, iar Duhul Sfânt al lui Dumnezeu le-a umplut inimile de bucurie și curaj!',
          'Ei au ieșit repede afară și le-au vorbit despre Isus oamenilor veniți din toată lumea — iar fiecare a auzit vestea bună chiar în limba lui de acasă!',
          'Duhul Sfânt al lui Dumnezeu ne ajută și pe noi astăzi să fim iubitori, veseli, blânzi și curajoși!'
        ],
        prayer: 'Îți mulțumesc, Doamne, că L-ai trimis pe Duhul Sfânt să ne fie Ajutor și să ne umple inimile de dragoste și bucurie! Amin.'
      },
      growingKids: {
        paragraphs: [
          'La patruzeci de zile după Paște, Isus S-a înălțat la cer — dar mai întâi le-a dat prietenilor Săi o promisiune minunată: „Așteptați în Ierusalim, și Dumnezeu va trimite Duhul Sfânt ca să vă dea putere să spuneți întregii lumi despre Mine.”',
          'Zece zile mai târziu, la sărbătoarea Cincizecimii, aproximativ o sută douăzeci de credincioși erau adunați împreună și se rugau. Deodată a venit din cer un sunet ca vâjâitul unui vânt puternic și a umplut toată casa! Ceva asemănător unor limbi de foc s-a arătat și s-a așezat cu blândețe pe fiecare dintre ei fără să le facă niciun rău.',
          'Toți s-au umplut de Duhul Sfânt al lui Dumnezeu! Îndată au început să-L laude pe Dumnezeu în limbi adevărate pe care nu le învățaseră niciodată. Afară, mulțimi din peste cincisprezece țări — din Africa, Europa și Asia — s-au adunat uimite, exclamând: „Îi auzim vorbind în limbile noastre despre lucrurile minunate ale lui Dumnezeu!”',
          'Petru, căruia odinioară îi fusese teamă să recunoască faptul că Îl cunoștea pe Isus, a stat acum în picioare cu îndrăzneală în fața a mii de oameni și a predicat limpede despre dragostea și învierea lui Isus. Chiar în ziua aceea, trei mii de oameni au crezut în Isus, s-au botezat și au început să împartă mese, rugăciuni și bunătate — ziua de naștere a bisericii lui Dumnezeu din întreaga lume!',
          'Astăzi, același Duh Sfânt locuiește în fiecare om care se încrede în Isus, ajutându-ne să creștem roade frumoase: dragostea, bucuria, pacea, îndelunga răbdare, bunătatea, facerea de bine, credincioșia, blândețea și înfrânarea poftelor.'
        ],
        prayer: 'Vino, Duhule Sfânt! Îți mulțumim că ești Ajutorul și Învățătorul nostru credincios. Fă să crească dragostea, bucuria, pacea și bunătatea Ta în inimile noastre și în biserica noastră astăzi. Amin.'
      },
      memoryVerse: {
        ref: 'Galateni 5:22–23',
        text: 'Roada Duhului, dimpotrivă, este: dragostea, bucuria, pacea, îndelunga răbdare, bunătatea, facerea de bine, credincioșia, blândețea, înfrânarea poftelor.'
      },
      talkQuestions: [
        'De ce a fost atât de minunat că vizitatorii din atâtea țări au auzit despre Isus în propriile lor limbi?',
        'Cum l-a schimbat Duhul Sfânt pe Petru, dintr-un om temător într-unul curajos?',
        'Care „roadă a Duhului” (precum răbdarea, bucuria sau bunătatea) Îi putem cere lui Dumnezeu să crească în noi săptămâna aceasta?'
      ]
    },

    'nt-26-forever-home': {
      title: 'Casa veșnică a lui Dumnezeu',
      subtitle: 'Nicio lacrimă — cu Isus pentru totdeauna',
      refLabel: 'Apocalipsa 21–22',
      littleOnes: {
        paragraphs: [
          'Chiar la sfârșitul Bibliei, Dumnezeu i-a arătat lui Ioan o privire spre minunata casă veșnică pe care Isus o pregătește pentru toți prietenii Lui!',
          'Este mai strălucitoare decât stelele și mai frumoasă decât cea mai minunată grădină — cu un râu limpede ca cristalul și pomi plini de fructe dulci!',
          'Și cel mai frumos este că Dumnezeu Însuși locuiește chiar acolo cu noi! Nu vor mai fi lovituri, nici boală, nici nopți întunecate și înfricoșătoare și nici lacrimi!',
          'Dumnezeu va șterge cu blândețe fiecare lacrimă și va spune: „Iată, Eu fac toate lucrurile noi!”',
          'Pentru că Isus ne iubește, povestea noastră cu Dumnezeu se încheie în cea mai fericită casă pentru totdeauna!'
        ],
        prayer: 'Îți mulțumesc, Isuse, că pregătești o casă veșnică minunată împreună cu Tine, unde nu vor mai fi lacrimi! Amin.'
      },
      growingKids: {
        paragraphs: [
          'Când apostolul Ioan era bătrân, pe o insulă liniștită, Isus i-a arătat o vedenie uimitoare despre viitor — scrisă în ultimele capitole ale Bibliei, pentru ca poporul lui Dumnezeu să aibă mereu o nădejde luminoasă.',
          'Ioan a văzut un cer nou și un pământ nou, strălucitor și desăvârșit — asemenea frumoasei grădini create de Dumnezeu în Geneza, dar și mai slăvit! A văzut o cetate luminoasă cu străzi ca aurul curat, ale cărei porți nu trebuie încuiate niciodată pentru că toți cei dinăuntru sunt în deplină siguranță.',
          'Prin mijlocul casei veșnice a lui Dumnezeu curge un râu limpede al apei vieții, mărginit pe ambele maluri de Pomul Vieții care dă roade proaspete în fiecare lună. Nu mai este nevoie nici măcar de lămpi noaptea, fiindcă slava caldă a lui Dumnezeu luminează totul cu pace.',
          'Totuși, partea cea mai frumoasă nu este aurul sau pietrele scumpe — ci Cine ne așteaptă acolo! Un glas tare și plin de bucurie vestește: „Iată cortul lui Dumnezeu cu oamenii! El va șterge orice lacrimă din ochii lor. Și moartea nu va mai fi. Nu va mai fi nici tânguire, nici țipăt, nici durere — pentru că Isus face toate lucrurile noi!”',
          'De la Geneza 1 până la Apocalipsa 22, întreaga Biblie spune o singură mare poveste de salvare și iubire a lui Dumnezeu pentru noi. Orice clipe triste sau grele trăim astăzi, știm că finalul este plin de speranță: într-o zi Îl vom vedea pe Isus față în față și vom trăi cu El pentru totdeauna!'
        ],
        prayer: 'Dragă Isuse, Îți mulțumim pentru promisiunea că într-o zi vei șterge orice lacrimă și vei face toate lucrurile noi. Ajută-ne să umblăm aproape de Tine astăzi și să împărtășim nădejdea Ta luminoasă și cu alții. Amin.'
      },
      memoryVerse: {
        ref: 'Apocalipsa 21:4',
        text: 'El va șterge orice lacrimă din ochii lor. Și moartea nu va mai fi. Nu va mai fi nici tânguire, nici țipăt, nici durere.'
      },
      talkQuestions: [
        'Ce parte din casa veșnică a lui Dumnezeu din Apocalipsa 21 te bucură cel mai mult?',
        'Cum se leagă Apocalipsa 21 cu prima noastră poveste din Geneza 1?',
        'Care dintre cele 26 de povești biblice a fost preferata ta de citit împreună?'
      ]
    }
  };
})(window);
