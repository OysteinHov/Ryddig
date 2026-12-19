// Alle gjøremål og regler for To-do (tidligere Ryddig).
// Gruppene bestemmer NÅR et gjøremål vises (reglene ligger i app.js).
// Selve gjøremålene kan brukeren redigere i appen (Meny-fanen).

const GROUPS = [
  { id: 'ukedag',  navn: 'Hver dag',                      regel: 'Vises alle dager, også i helgen. Krysses av hver dag. Huk av «Bare mandag–fredag» for det som ikke trengs i helgen.' },
  { id: 'ukedag2', navn: 'Ekstra tirsdag og torsdag',     regel: 'Legges til på tirsdager og torsdager.' },
  { id: 'helg',    navn: 'Ekstra i helgen (lør–søn)',               regel: 'Vises hver lørdag og søndag. Krysses av én gang for hele helgen.' },
  { id: 'sondag',  navn: 'Kun søndag',                    regel: 'Vises bare på søndager.' },
  { id: 'helg2',   navn: 'Annenhver helg',                regel: 'Legges til i helgene med partall ukenummer.' },
  { id: 'helg3',   navn: 'Hver tredje helg',              regel: 'Legges til i helgene der ukenummeret kan deles på 3.' },
  { id: 'var',     navn: 'Vår (første lørdag i mai)',     regel: 'Egen flik. Blir stående til alt er gjort.' },
  { id: 'host',    navn: 'Høst (2. lørdag i oktober)',    regel: 'Egen flik. Blir stående til alt er gjort.' },
  { id: 'sesong',  navn: 'Både vår og høst',              regel: 'Kommer med i både vår- og høstlisten.' },
  { id: 'stor',    navn: 'Storrengjøring',                regel: 'Egen flik. Kan startes på nytt når alt er gjort.' },
];

// Julelista (egen fane «Jul») er delt i kategorier som brukeren kan endre selv.
// Kategoriene lagres i ryddig.julcats. Gjøremålene har kategoriens id som gruppe (g).
// Krysses av én gang per jul, og starter på nytt neste år.
const DEFAULT_JUL_CATS = [
  { id: 'julpynt', navn: 'Borddekorasjoner', ikon: '🍽️' },   // het «Pynte til julaften» før 19.12.2026
  { id: 'julvask', navn: 'Rydde og vaske til julaften', ikon: '🧽' },
  { id: 'julkjop', navn: 'Innkjøpsliste til julaften', ikon: '🛒', handel: true },
];

// Handleliste (kategorier med handel: true, som «Innkjøpsliste til julaften»).
// til = hva varen skal brukes til (vises som overskrifter).
// avd = butikkavdeling (knapper, så man ser bare det som ligger der i butikken).
// Brukeren kan endre begge listene. Lagres i ryddig.handel.
const DEFAULT_HANDEL = {
  til: [
    { id: 'ribbe',   navn: 'Ribbemiddag',              ikon: '🍖' },
    { id: 'dessert', navn: 'Dessert (riskrem)',        ikon: '🍮' },
    { id: 'grot',    navn: 'Grøt og julefrokost',      ikon: '🥣' },
    { id: 'bakst',   navn: 'Bakst, godteri og drikke', ikon: '🍪' },
    { id: 'diverse', navn: 'Diverse',                  ikon: '📦' },
  ],
  avd: [
    { id: 'gront', navn: 'Frukt og grønt',           ikon: '🥕' },
    { id: 'kjott', navn: 'Kjøtt, fisk og pålegg',    ikon: '🥩' },
    { id: 'kjol',  navn: 'Meieri og kjøl',           ikon: '🧀' },
    { id: 'torr',  navn: 'Tørrvarer, bakst og godt', ikon: '🥫' },
    { id: 'annet', navn: 'Annet',                    ikon: '🧻' },
  ],
  // Ribbe: appen regner ut antall personer × gram per person (vanlig råd: 400–500 g rå ribbe per person).
  pers: null,
  gram: 500,
};
// Når en ny vare skrives inn, gjetter appen avdelingen ut fra ordene her (første treff vinner,
// så unntak som «potetgull» står først).
const AVD_ORD = {
  forst: ['potetgull', 'chips'],
  kjott: ['ribbe', 'pinnekjøtt', 'kjøtt', 'medister', 'pølse', 'skinke', 'sild', 'laks', 'fisk', 'reke', 'spekemat', 'kalkun', 'lam', 'svin', 'bacon', 'pålegg', 'torsk', 'lutefisk', 'kylling', 'biff'],
  kjol: ['melk', 'fløte', 'smør', 'egg', 'ost', 'rømme', 'yoghurt', 'kesam', 'margarin', 'deig', 'surkål', 'rødkål', 'juice'],
  gront: ['potet', 'kål', 'gulrot', 'gulrøtter', 'løk', 'eple', 'mandarin', 'klementin', 'appelsin', 'frukt', 'grønn', 'salat', 'sopp', 'sitron', 'druer', 'persille', 'agurk', 'tomat', 'banan'],
  torr: ['ris', 'mel', 'sukker', 'krydder', 'kanel', 'vanilje', 'saus', 'syltetøy', 'tyttebær', 'godteri', 'sjokolade', 'nøtt', 'mandel', 'marsipan', 'brus', 'drikke', 'kaffe', 'brød', 'kjeks', 'chips', 'rosin', 'sviske', 'kvikk', 'gelé', 'pepper', 'salt'],
};

const DEFAULT_TASKS = [
  // Ukedager
  ['ukedag', 'Rydde gulvet'],
  ['ukedag', 'Legge matboks og drikkeflaske i oppvaskmaskinen', { kunUkedag: true }],
  ['ukedag', 'Rydde og vaske over kjøkkenbenk og bord'],
  ['ukedag', 'Vaske smekker'],
  ['ukedag', 'Vaske over barnestol og kjøkkenhjelper'],
  ['ukedag', 'Sette på oppvaskmaskinen'],
  ['ukedag', 'Finne klær til Astrid'],
  ['ukedag', 'Sjekke at Luna har mat og vann'],
  // Tirsdag og torsdag
  ['ukedag2', 'Tømme kattesand'],
  ['ukedag2', 'Fylle vann i robotstøvsugeren'],
  ['ukedag2', 'Vaske mat- og vannskål til Luna'],
  // Helg
  ['helg', 'Finvask (jobbklær og pene klær)'],
  ['helg', 'Vanlig klesvask'],
  ['sondag', 'Vaske matboks og drikkeflaske til Astrid'],
  // Annenhver helg
  ['helg2', 'Gå ut og sjekke at det ikke har bygget seg opp is fra varmepumpen'],
  ['helg2', 'Vaske bad'],
  ['helg2', 'Bytte og vaske sengetøy'],
  // Hver 3. helg
  ['helg3', 'Rengjøre filtrene i varmepumpen'],
  ['helg3', 'Vanne blomster'],
  // Vår og høst
  ['sesong', 'Vaske vinduer'],
  ['var', 'Sette ut utemøblene'],
  ['var', 'Sette ut robotgressklipper'],
  ['var', 'Sette ut frisbeegolfkurv'],
  ['var', 'Vaske terrassen'],
  ['var', 'Sette ut og vaske grillen'],
  ['host', 'Rydde bort utemøbler'],
  ['host', 'Vaske og rydde bort grillen'],
  // Storrengjøring: samme punkter som «Rydde og vaske til julaften» (valgt av brukeren 19.12.2026),
  // men egne id-er (s30–s43), så avkrysningene er hver for seg. Erstattet t28–t30.
  ['stor', 'Vaske badet oppe', { id: 's30', del: '🧽 Vasking' }],
  ['stor', 'Vaske badet nede', { id: 's31', del: '🧽 Vasking' }],
  ['stor', 'Vaske gulvet i stua oppe', { id: 's32', del: '🧽 Vasking' }],
  ['stor', 'Vaske gulvet nede', { id: 's33', del: '🧽 Vasking' }],
  ['stor', 'Stue', { id: 's34', del: '🧹 Støvsuge oppe' }],
  ['stor', 'Barnerom', { id: 's35', del: '🧹 Støvsuge oppe' }],
  ['stor', 'Soverom', { id: 's36', del: '🧹 Støvsuge oppe' }],
  ['stor', 'Kontor', { id: 's37', del: '🧹 Støvsuge oppe' }],
  ['stor', 'Bad', { id: 's38', del: '🧹 Støvsuge oppe', kos: false }],
  ['stor', 'Gang', { id: 's39', del: '🧹 Støvsuge nede' }],
  ['stor', 'Vaskerom', { id: 's40', del: '🧹 Støvsuge nede' }],
  ['stor', 'Kjellerstue', { id: 's41', del: '🧹 Støvsuge nede' }],
  ['stor', 'Bad', { id: 's42', del: '🧹 Støvsuge nede', kos: false }],
  ['stor', 'Klesbod', { id: 's43', del: '🧹 Støvsuge nede' }],
  // Jul (faste id-er, så alle telefoner får samme liste). j11–j18 og j20 er slettet (19.12.2026).
  // j14 «Pynte huset» og j15 «Sette opp og pynte juletreet» ble fjernet etter ønske fra brukeren.
  // Borddekorasjoner (lagt til 19.12.2026 etter ønske fra brukeren).
  ['julpynt', 'Rød duk på spisebordet', { id: 'j21' }],
  ['julpynt', 'Gullservice', { id: 'j22' }],
  ['julpynt', 'Glass', { id: 'j23' }],
  ['julpynt', 'Hente ekstra stoler', { id: 'j24' }],
  ['julpynt', 'Fine tallerkener', { id: 'j25' }],
  ['julpynt', 'Generell pynt på bordet', { id: 'j26' }],
  ['julpynt', 'Brus, øl og akevitt', { id: 'j27' }],
  // Rydde og vaske: del = overskrift i lista (valgt av brukeren 19.12.2026, erstattet j19 «Vaske og rydde før julaften»).
  // kos: false = gir ikke kosefilmen, selv om teksten er «Bad» (kosefilmen er for å vaske badet, ikke støvsuge det).
  ['julvask', 'Vaske badet oppe', { id: 'j30', del: '🧽 Vasking' }],
  ['julvask', 'Vaske badet nede', { id: 'j31', del: '🧽 Vasking' }],
  ['julvask', 'Vaske gulvet i stua oppe', { id: 'j32', del: '🧽 Vasking' }],
  ['julvask', 'Vaske gulvet nede', { id: 'j33', del: '🧽 Vasking' }],
  ['julvask', 'Stue', { id: 'j34', del: '🧹 Støvsuge oppe' }],
  ['julvask', 'Barnerom', { id: 'j35', del: '🧹 Støvsuge oppe' }],
  ['julvask', 'Soverom', { id: 'j36', del: '🧹 Støvsuge oppe' }],
  ['julvask', 'Kontor', { id: 'j37', del: '🧹 Støvsuge oppe' }],
  ['julvask', 'Bad', { id: 'j38', del: '🧹 Støvsuge oppe', kos: false }],
  ['julvask', 'Gang', { id: 'j39', del: '🧹 Støvsuge nede' }],
  ['julvask', 'Vaskerom', { id: 'j40', del: '🧹 Støvsuge nede' }],
  ['julvask', 'Kjellerstue', { id: 'j41', del: '🧹 Støvsuge nede' }],
  ['julvask', 'Bad', { id: 'j42', del: '🧹 Støvsuge nede', kos: false }],
  ['julvask', 'Klesbod', { id: 'j43', del: '🧹 Støvsuge nede' }],
  // Innkjøpsliste: til = hva varen brukes til, avd = butikkavdeling (se DEFAULT_HANDEL).
  // Byttet 19.12.2026 til brukerens egen ribbeliste (r1–r11). Andre varer legges inn i appen ved behov.
  // mengde: 'ribbe' = appen regner ut hvor mye som trengs (antall personer × gram per person).
  ['julkjop', 'Fersk ribbe', { id: 'r1', til: 'ribbe', avd: 'kjott', mengde: 'ribbe' }],
  ['julkjop', 'Løk', { id: 'r2', til: 'ribbe', avd: 'gront' }],
  ['julkjop', 'Hvitløk', { id: 'r3', til: 'ribbe', avd: 'gront' }],
  ['julkjop', 'Eple', { id: 'r4', til: 'ribbe', avd: 'gront' }],
  ['julkjop', 'Svisker', { id: 'r5', til: 'ribbe', avd: 'torr' }],
  ['julkjop', 'Mandelpoteter', { id: 'r6', til: 'ribbe', avd: 'gront' }],
  ['julkjop', 'Fløte', { id: 'r7', til: 'ribbe', avd: 'kjol' }],
  ['julkjop', 'Rødkål', { id: 'r8', til: 'ribbe', avd: 'kjol' }],
  ['julkjop', 'Surkål', { id: 'r9', til: 'ribbe', avd: 'kjol' }],
  ['julkjop', 'Salt potetgull – Kims', { id: 'r10', til: 'ribbe', avd: 'torr' }],
  ['julkjop', 'Stor pose med havsalt', { id: 'r11', til: 'ribbe', avd: 'torr' }],
].map(([g, t, extra], i) => ({ id: 't' + (i + 1), g, t, ...(extra || {}) }));

// Gamle julevarer som er erstattet av konkrete varer. Slettes bare hvis teksten er uendret.
const JUL_REPLACED = { j2: 'Julemat til julaften', j5: 'Ris, melk og mandel til grøt og riskrem', j6: 'Ingredienser til julekaker' };

// Gamle standardtekster (før 18.12.2026). Brukes til å oppdatere telefoner som har den gamle listen lagret.
// Bare tekster brukeren ikke har endret selv, blir byttet ut.
const OLD_TEXTS = {
  t2: 'Legg matboks og drikkeflaske i oppvaskmaskinen',
  t3: 'Rydd kjøkkenbenk og bord',
  t6: 'Sett på oppvaskmaskin',
  t8: 'Sjekk at Luna har mat og vann',
  t10: 'Fylle vann i robotstøvsuger',
  t12: 'Finvask',
  t14: 'Husk å vaske matboks og drikkeflaske til Astrid',
  t15: 'Sjekk varmepumpe for is',
  t18: 'Rengjøre varmepumpe',
  t21: 'Ta ut utemøbler',
};
// kunUkedag: true betyr at et «Hver dag»-gjøremål ikke vises lørdag og søndag.

// ---------- Tilfeldige, motiverende tekster ----------
// Bygges av løse deler, slik at det blir tusenvis av kombinasjoner.
const TXT = {
  vise: [
    'Mester Wu', 'Konfutse (som nok aldri hadde barnestol)', 'Den vise vaskekjerringen fra Ryddedynastiet',
    'Keiser Støvsug den Tredje', 'En eldgammel rulle fra Støvfjellet', 'Munken på toppen av Sokkefjellet',
    'Sun Tzu, forfatter av «Kunsten å tømme oppvaskmaskinen»', 'Gamle Lin, vokter av tørre gulv',
    'Et kinesisk ordtak (omtrent)', 'Mester Mopp', 'Lao Zi, etter en lang dag med klesvask',
    'Dronning Kost av Zhejiang', 'Den siste Ryddemesteren',
    'Luna, mens hun vasker poten', 'Den vise katten Luna (etter tre timers lur)', 'Astrid, 18 måneder (oversatt fra babling)',
    'Lille Mester Astrid fra Barnestol-dynastiet',
  ],
  acts: [
    'tømmer kattesanden uten å klage', 'tørker barnestolen før kaffen blir kald', 'sparker ikke borti legoklossen, men plukker den opp',
    'møter støvet med åpent hjerte', 'finner klær til Astrid på første forsøk', 'sjekker at Luna har både mat og vann',
    'setter på oppvaskmaskinen mens andre drømmer', 'bøyer seg etter den enslige sokken', 'vasker smekken før den blir et kunstverk',
    'rydder benken før den rydder seg selv', 'tar det kjedelige først', 'gjør det lille i dag så det store ikke vokser i morgen',
    'tømmer maskinen i stedet for å bygge et tårn av tallerkener', 'feier bort dagens kaos med et smil',
    'gjør hjemmet klart for morgendagens eventyr', 'holder roboten full av vann og hjertet fullt av ro',
    'vasker grøten av veggen uten å sukke', 'lar katten sitte på den rene benken bare litt',
    'finner smokken under sofaen før den savnes', 'rydder klossene selv om de kommer tilbake i morgen',
  ],
  cons: [
    'får tørre gulv og en rolig sjel', 'skal bli husket av både katt og barn', 'vil høste fred i stua',
    'trenger aldri frykte en tom kopp-hylle', 'har allerede vunnet halve morgendagen', 'sover godt i et hus som puster',
    'blir velsignet av tusen rene skåler', 'går gjennom kjøkkenet som en drage gjennom skyene',
    'finner både ro og den andre sokken', 'trenger ikke lete etter nøklene, for alt har sin plass',
    'skal få kaffen varm og benken blank', 'er den egentlige keiseren i huset',
  ],
  subj: [
    'Et ryddig gulv', 'En tom oppvaskmaskin', 'Støvsugeren', 'Et rent bad', 'En blank kjøkkenbenk', 'Tørre klær i skapet',
    'Rent sengetøy', 'En fornøyd katt', 'Et vindu uten fingermerker', 'En ren smekke', 'Tålmodighet', 'En ryddet stue',
    'En katt på en ren benk', 'Et barn med grøt i håret', 'En tom kattedo', 'Et lekerom der man ser gulvet',
  ],
  pred: [
    'er porten til indre ro', 'er sterkere enn tusen sinte drager', 'er et dikt skrevet i såpe', 'er bambusen som bøyer seg, men aldri blir skitten',
    'varer lenger enn et tåkete fjell', 'er en mester forkledd som en klut', 'er verdt mer enn all verdens te',
    'er den korteste veien til en god natts søvn', 'kommer til den som våger å begynne', 'er som morgendugg på en nyvasket flis',
    'er bevis på at du er sterkere enn kaoset', 'lyser opp et hus bedre enn tusen lanterner',
  ],
  did: [
    'feide du bort støvets keiserrike', 'temmet du kaoset', 'slo du oppvasken i kne', 'viste du skitten hvem som bestemmer',
    'ryddet du som en ninja i sokkelesten', 'ga du hjemmet et ansiktsløft', 'vant du over både flekker og trøtthet',
    'sendte du støvkaninene på pensjon', 'gjorde du det ingen andre ville gjøre',
  ],
  tomorrow: [
    'venter nye eventyr, og kanskje en ny sokk under sofaen', 'får du sove med god samvittighet', 'kan du nyte et hus som smiler tilbake',
    'er du allerede en lykkelig mester', 'blir det litt lettere, for i dag gjorde du jobben', 'skal skålene fortsatt være rene (ihvertfall til frokost)',
    'kommer støvet tilbake, men du er forberedt', 'vil katten sende deg en takknemlig mjau',
  ],
  closer: [
    'Nå kan du hvile.', 'Gå i fred, rene hender.', 'Sofaen venter.', 'Du fortjener te. Eller kake.', 'Dette var et mesterverk.',
    'Måtte oppvaskmaskinen alltid være tom.', 'Ro i huset, ro i hjertet.', 'Katten er imponert, selv om den ikke viser det.',
    'Ta en pause. Gulvet er ikke i veien lenger.',
    'Luna nikker anerkjennende. Og ber om mat.', 'Astrid sier: «Mer!» (Hun mener ros, ikke rot.)',
    'Luna har lagt seg midt på det rene gulvet. Det er hennes måte å si takk på.',
    'Astrid er stolt av dere. Eller sulten. Vanskelig å si.', 'Pus og baby godkjenner.', 'Dine forfedre ville vært stolte (og litt sjalu).', 'Tusen mil begynner med ett støvsugertak.',
  ],
  emoji: ['🏮', '🐉', '🍵', '🧹', '🧽', '🪭', '☯️', '🐼', '🎋', '✨', '🧼', '🐱', '🏯'],
};

// Visdomstekster med juletema (etter julefilmene, jul.js). Samme oppbygging som TXT.
const TXT_JUL = {
  vise: [
    'Julenissen (etter tredje pepperkake)', 'Nissen på låven', 'Luna, i nisselue mot sin vilje', 'Astrid, 19 måneder, nisse i opplæring',
    'En eldgammel julekalender', 'Mester Wu, i nisselue', 'Pepperkakemannen (rett før han ble spist)', 'Super-Astrid',
    'Natteheltinnen, fra et tak i regnet', 'Reinsdyr-Luna (fortsatt uten tunfisk)', 'Den vise marsipangrisen', 'Støvnissen (beseiret)',
  ],
  acts: [
    'pakker inn gavene før lillejulaften', 'finner teipen på første forsøk', 'støvsuger under juletreet', 'holder katten unna treet (nesten)',
    'kjøper ribba i tide', 'vasker badet før gjestene kommer', 'gjemmer gavene der ingen finner dem', 'husker hvem som skal ha hva',
    'dekker bordet med gullservice', 'tar oppvasken etter julemiddagen', 'henter de ekstra stolene før noen må stå',
  ],
  cons: [
    'får en jul uten stress', 'havner på snillelista for alltid', 'får det største riskremfatet', 'finner mandelen i ånden',
    'får ro når klokkene ringer julen inn', 'slipper å lete etter saksa klokka 23 på lillejulaften', 'blir husket av nissen',
  ],
  subj: [
    'Et pyntet bord', 'Et juletre uten katt i', 'En ferdig pakket gave', 'Sprø svor', 'Et rent bad på julaften', 'Gullservicen',
    'En skål riskrem', 'En stue som lukter gran', 'En katt i nisselue', 'Ei glad jente med pepperkakesmuler', 'Rød duk på spisebordet',
  ],
  pred: [
    'er den beste julegaven', 'lyser sterkere enn stjerna i toppen', 'er verdt mer enn hele julekalenderen', 'er julens egentlige mirakel',
    'varmer bedre enn peisen', 'er grunnen til at nissen smiler', 'slår alle julefilmer på TV',
  ],
  did: [
    'beseiret du julestresset', 'pakket du inn kaoset', 'sendte du Støvnissen på dør', 'gjorde du huset klart for jul', 'reddet du julen (igjen)',
  ],
  tomorrow: [
    'kommer julefreden', 'kan du spise ribbe med god samvittighet', 'er det én dag nærmere julaften', 'skal Luna sove under treet',
    'venter grøt, mandel og marsipangris',
  ],
  closer: [
    'God jul! 🎄', 'Nå kan du ta en pepperkake. Eller fem.', 'Nissen har notert seg dette.', 'Luna godkjenner. Og ber om ribbe.',
    'Astrid sier: «Ho ho!»', 'Julefreden senker seg. Nesten.', 'Super-Astrid takker for innsatsen.', 'Natteheltinnen våker over stua i natt.',
  ],
  emoji: ['🎄', '🎅', '⭐', '🎁', '❄️', '🦌', '🕯️', '🍪', '☃️', '🔔'],
};

// ---------- Forslagsbank for gaver ----------
// Appen leter etter stikkordene (ord: …) i beskrivelsen av personen.
// Et stikkord treffer også lengre ord: «fotball» treffer «fotballkamp».
// Flest treff kommer først. Legg gjerne til flere grupper eller forslag her.
const GIFT_BANK = [
  { navn: 'Fotball', ord: ['fotball', 'premier league', 'eliteserien', 'supporter'], forslag: [
    'Drakt fra favorittlaget', 'Billetter til en kamp', 'Skjerf eller lue fra favorittlaget', 'Bok om favorittspilleren eller -laget', 'Ny fotball', 'Krus med lagets logo'] },
  { navn: 'Trening', ord: ['trening', 'trene', 'løp', 'jogg', 'gym', 'crossfit', 'yoga', 'sykl', 'sport', 'aktiv'], forslag: [
    'Treningsklær', 'Drikkeflaske som holder kaldt', 'Pulsklokke eller treningsklokke', 'Yogamatte', 'Gavekort på massasje', 'Påmelding til et løp', 'Hodelykt til kveldsløp', 'Skumrulle'] },
  { navn: 'Friluft', ord: ['tur', 'fjell', 'friluft', 'hytte', 'telt', 'natur', 'ski', 'fiske', 'jakt'], forslag: [
    'Termos', 'Sitteunderlag', 'Ullundertøy', 'Turbok med turforslag', 'Hodelykt', 'Bålpanne eller turkokeapparat', 'Ullsokker', 'Kart over favorittområdet i ramme'] },
  { navn: 'Matlaging', ord: ['mat', 'lage mat', 'kokk', 'kjøkken', 'grill', 'bake', 'oppskrift'], forslag: [
    'Kokebok', 'God kokkekniv', 'Matlagingskurs', 'Krydderpakke', 'Steketermometer', 'Grillsett', 'Forkle med navn på', 'Gavekort på restaurant'] },
  { navn: 'Kaffe og te', ord: ['kaffe', 'espresso', 'latte', 'te ', 'te-', 'tedrikker'], forslag: [
    'Kaffe fra et lite brenneri', 'Kaffekvern', 'Stempelkanne eller pour over-sett', 'Fint krus', 'Utvalg av gode teer', 'Termokopp'] },
  { navn: 'Vin, øl og drinker', ord: ['vin', 'øl', 'drink', 'cocktail', 'whisky', 'gin', 'smaking'], forslag: [
    'Smakskurs (vin, øl eller whisky)', 'Fine glass', 'Cocktailsett', 'Bok om vin eller øl', 'En god flaske av favoritten'] },
  { navn: 'Lesing', ord: ['bok', 'bøker', 'les', 'roman', 'krim', 'litteratur'], forslag: [
    'Ny bok av favorittforfatteren', 'Gavekort i bokhandel', 'Leselampe', 'Bokmerke av skinn eller metall', 'Abonnement på lydbøker', 'Pent bokstøtte-sett'] },
  { navn: 'Musikk', ord: ['musikk', 'konsert', 'gitar', 'piano', 'synge', 'band', 'vinyl', 'plate'], forslag: [
    'Konsertbilletter', 'Vinylplate med favorittartisten', 'Gode hodetelefoner', 'Bluetooth-høyttaler', 'Sangbok eller noter', 'Gitarstrenger og plekter'] },
  { navn: 'Film og serier', ord: ['film', 'serie', 'kino', 'netflix', 'strømme'], forslag: [
    'Kinogavekort', 'Popcornmaskin', 'Pledd til sofakveldene', 'Bok om favorittfilmen eller -serien', 'Brettspill basert på favorittserien'] },
  { navn: 'Spill', ord: ['spill', 'gaming', 'playstation', 'xbox', 'nintendo', 'pc', 'brettspill'], forslag: [
    'Nytt brettspill', 'Gavekort til spillbutikken', 'Ny spillkontroller', 'Puslespill', 'Kortspill for to', 'Gaming-headset'] },
  { navn: 'Teknologi', ord: ['tekn', 'data', 'mobil', 'gadget', 'elektronikk', 'smart'], forslag: [
    'Trådløs lader', 'Powerbank', 'Smart lyspære', 'Gode øreplugger', 'Mobilholder til bilen', 'Bluetooth-sporingsbrikke til nøkler'] },
  { navn: 'Hage og planter', ord: ['hage', 'plante', 'blomst', 'grønn', 'dyrk'], forslag: [
    'Fin potte med en plante', 'Hagehansker og redskap', 'Frøpakker', 'Bok om planter', 'Vannkanne', 'Urtehage til kjøkkenet'] },
  { navn: 'Kunst og hobby', ord: ['tegn', 'mal', 'kunst', 'strikk', 'hekl', 'sy ', 'sying', 'symaskin', 'hobby', 'kreativ', 'foto'], forslag: [
    'Kvalitets-tusjer eller fargeblyanter', 'Lerret og maling', 'Fint garn', 'Kurs i noe de vil lære', 'Skissebok', 'Fotobok med egne bilder'] },
  { navn: 'Velvære', ord: ['spa', 'kos', 'slapp av', 'velvære', 'hudpleie', 'bad', 'stell'], forslag: [
    'Gavekort på spa', 'Duftlys', 'Badekåpe', 'Hudpleiesett', 'Myke tøfler', 'Pledd'] },
  { navn: 'Reise', ord: ['reis', 'ferie', 'fly', 'utland', 'storby', 'tur til'], forslag: [
    'Reiseguide til drømmereisemålet', 'Pent bagasjemerke', 'Nakkepute til reisen', 'Toalettmappe', 'Opplevelse i en ny by'] },
  { navn: 'Dyr', ord: ['katt', 'hund', 'dyr', 'hest', 'kjæledyr'], forslag: [
    'Leke til kjæledyret', 'Krus eller plakat med kjæledyret', 'Godbiter til dyret', 'Portrett av kjæledyret', 'Pent fôrfat'] },
  { navn: 'Mote og stil', ord: ['klær', 'mote', 'stil', 'smykke', 'veske', 'sko', 'sminke'], forslag: [
    'Fint skjerf', 'Smykke', 'Lommebok eller kortholder', 'Gavekort i favorittbutikken', 'Solbriller'] },
  { navn: 'Hjem og interiør', ord: ['interiør', 'hjem', 'pynt', 'oppussing', 'hus', 'leilighet'], forslag: [
    'Fin vase', 'Duftlys', 'Plakat i ramme', 'Pledd', 'Puter', 'Bilde av familien i fin ramme'] },
  { navn: 'Baby', ord: ['baby', 'spedbarn', 'nyfødt', 'måneder'], forslag: [
    'Myk kosebamse', 'Pekebok', 'Ullklær i neste størrelse', 'Badeleker', 'Stablekopper', 'Musikkleke'] },
  { navn: 'Småbarn', ord: ['barnehage', 'småbarn', 'treåring', 'fireåring', 'femåring'], forslag: [
    'Duplo eller store byggeklosser', 'Bildebok', 'Utkledningsklær', 'Tegnesaker', 'Lekekjøkken eller lekemat', 'Sparkesykkel'] },
  { navn: 'Barn i skolealder', ord: ['skole', 'elev', 'tenåring', 'ungdom'], forslag: [
    'LEGO-sett', 'Spennende bok', 'Brettspill for familien', 'Eksperimentsett', 'Sportsutstyr til hobbyen', 'Opplevelse sammen (klatring, kino, badeland)'] },
  { navn: 'Opplevelser', ord: ['opplev', 'teater', 'festival', 'restaurant', 'middag', 'sosial'], forslag: [
    'Teaterbilletter', 'Gavekort på restaurant', 'Billetter til et show', 'Escape room for to', 'Gavekort på en opplevelse'] },
];
// Brukes når ingen stikkord treffer.
const GIFT_FALLBACK = [
  'Gavekort på en opplevelse', 'Fint pledd', 'Duftlys', 'Godt sjokolade-utvalg', 'Bok de kan like', 'Bilde av dere i fin ramme',
  'Hjemmelaget gave (bake, strikke, lage noe)', 'Gavekort på restaurant', 'Termokopp', 'Myke tøfler',
];
// Står det en alder i beskrivelsen («4 år»), brukes også disse gruppene.
const GIFT_AGE = [[0, 2, 'Baby'], [3, 5, 'Småbarn'], [6, 15, 'Barn i skolealder']];

// Håndplukkede gaveforslag per person (19.12.2026), i tre priskategorier.
// Pris og butikk er sjekket på butikkens nettside den datoen som står i GIFT_PICKS_DATO.
// Personene legges inn i appen én gang (`ryddig.ver` 8 / `gaveinit`), og kobles med `liste`.
const GIFT_KATS = [['0-300', '0–300 kr'], ['300-600', '300–600 kr'], ['600-1000', '600–1000 kr']];
const GIFT_PICKS_DATO = '19.12.2026';
const GIFT_PICKS = {
  havard: {
    navn: "Håvard", alias: [],
    om: "Håvard, 30 år. Liker friluftsliv, jobber i Forsvaret og har nylig fått hund. Går randonee og alpint, og har nylig løpt halvmaraton. Liker gaming, bl.a. racingspill som iRacing og Assetto Corsa, og mange andre spill.",
    forslag: [
      {kat:"0-300", t:"KONG Extreme tyggeleke (sort)", hvorfor:"Nesten uknuselig leke til den nye hunden, kan fylles med godbiter", pris:159, butikk:"Musti", url:"https://www.musti.no/kong-extreme-sort"},
      {kat:"0-300", t:"Orbiloc Dual Safety Light, lys til hund", hvorfor:"Hunden synes i mørket på kveldsturer og løpeturer", pris:299, butikk:"Musti", url:"https://www.musti.no/orbiloc-dual-safety-light"},
      {kat:"0-300", t:"LEGO Speed Champions Red Bull RB20 F1 (77243)", hvorfor:"Racerbil til en som kjører sim-racing", pris:300, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/LEGO-Speed-Champions-Oracle-Red-Bull-Racing-RB20-F1-racerbil-77243,-18-ar/p/31-8882"},
      {kat:"0-300", t:"Non-stop Dogwear Protector Light potesokker (4-pk)", hvorfor:"Beskytter potene på vinterturer, skare og strødde veier", pris:299, butikk:"Intersport", url:"https://www.intersport.no/non-stop-dogwear-protector-light-socks-orange-alle-bts-25005"},
      {kat:"0-300", t:"Non-stop Dogwear Trail Quest halsbånd", hvorfor:"Lett og solid turhalsbånd til den nye hunden", pris:229, butikk:"Intersport", url:"https://www.intersport.no/non-stop-dogwear-trail-quest-collar-blackorange-alle-clr-35018"},
      {kat:"0-300", t:"Blackroll Duoball 8 cm, massasjeball", hvorfor:"Restitusjon for legger og rygg etter løping og topptur", pris:290, butikk:"Löplabbet", url:"https://loplabbet.no/blackroll-duoball-8-cm-black-unisex-770036"},
      {kat:"0-300", t:"Feetures Elite Light Cushion Mini Crew løpesokker", hvorfor:"Gode løpesokker som hindrer gnagsår, fint etter halvmaratonet", pris:300, butikk:"Löplabbet", url:"https://loplabbet.no/feetures-elite-light-cushion-mini-crew-white-track-unisex-e9080873"},
      {kat:"0-300", t:"Oppladbar håndvarmer, USB (Clas Ohlson)", hvorfor:"Varme fingre på toppen, i heisen og på kalde hundeturer", pris:300, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Handvarmer-gjenbrukbar,-elektrisk,-USB,-oppladbar/p/31-8982"},
      {kat:"300-600", t:"Non-stop Dogwear Touring Bungee kobbel (2 m)", hvorfor:"Strikk-kobbel som demper rykk på tur og løping med hund", pris:499, butikk:"Intersport", url:"https://www.intersport.no/non-stop-dogwear-touring-bungee-leash-blackgrey3-alle-lsh-55007"},
      {kat:"300-600", t:"Salomon Pulse Belt, løpebelte", hvorfor:"Har med telefon, nøkler og gel på løpeturen", pris:400, butikk:"Intersport", url:"https://www.intersport.no/salomon-pulse-belt-black-alle-lc2179800"},
      {kat:"300-600", t:"Smartwool Ski Full Cushion OTC skisokker", hvorfor:"Varme merinosokker til alpint og randonee", pris:529, butikk:"Intersport", url:"https://www.intersport.no/smartwool-ski-full-cushion-otc-socks-black-unisex-b01908"},
      {kat:"300-600", t:"Non-Stop Dogwear godbitveske (svart)", hvorfor:"Godbiter for hånden når den nye hunden skal trenes", pris:399, butikk:"Musti", url:"https://www.musti.no/non-stop-dogwear-godisvaska-svart"},
      {kat:"300-600", t:"Bok: Toppturer i Norge (Terje Karlung)", hvorfor:"99 toppturer fra sør til nord, inspirasjon til neste randoneetur", pris:399, butikk:"Norli", url:"https://www.norli.no/toppturer-i-norge-1"},
      {kat:"300-600", t:"Razer Pro Glide XXL musematte (94 x 41 cm)", hvorfor:"Stor matte under mus og tastatur til gaming på PC", pris:450, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Razer-Pro-Glide-XXL-musematte/p/39-1859"},
      {kat:"300-600", t:"Bok: Hundelykke – når familien får valp", hvorfor:"Gode råd og trening for den som nettopp har fått hund", pris:429, butikk:"Norli", url:"https://www.norli.no/hundelykke"},
      {kat:"300-600", t:"Thermos Light \u0026 Compact termos 0,5 l (stål)", hvorfor:"Liten og lett termos til varm drikke på toppturen", pris:339, butikk:"XXL", url:"https://www.xxl.no/thermos-light-compact-0-50l-sbk-termos-stal-gra/p/1222979_1_Style"},
      {kat:"600-1000", t:"Non-stop Dogwear Trekking Belt 2.0, hundeførerbelte", hvorfor:"Hendene fri på tur og løping med hunden", pris:899, butikk:"Intersport", url:"https://www.intersport.no/non-stop-dogwear-trekking-belt-20-blackgrey-alle-blt-20008"},
      {kat:"600-1000", t:"Ruffwear Front Range Flex hundesele", hvorfor:"Komfortabel turbekledning til den nye hunden på lange turer", pris:879, butikk:"Musti", url:"https://www.musti.no/ruffwear-front-range-flex-harness-hundsele-blagron"},
      {kat:"600-1000", t:"Petzl Actik Core hodelykt (625 lm, oppladbar)", hvorfor:"Lys til toppturer i mørket og kveldsløping med hund", pris:999, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Petzl-Actik-Core-hodelykt,-oppladbar-USB-C,-625-lm/p/10-3-949"},
      {kat:"600-1000", t:"Polar H10 pulsbelte", hvorfor:"Nøyaktig puls på løpeturene, fint mot neste halvmaraton", pris:879, butikk:"XXL", url:"https://www.xxl.no/polar-strap-polar-h10-pulsbelte-med-sensor-svart/p/1136326_1_Style"},
      {kat:"600-1000", t:"Xbox trådløs håndkontroll med Bluetooth", hvorfor:"Funker på PC til mange spill han liker", pris:699, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Xbox-tradlos-handkontroll-med-Bluetooth/p/39-3611"},
      {kat:"600-1000", t:"HyperX Cloud III gamingheadset", hvorfor:"God lyd og mikrofon til racing og andre spill", pris:999, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/HyperX-Cloud-III-gamingheadset/p/39-2712"},
      {kat:"600-1000", t:"Non-stop Dogwear Dog Rescue Sling, bæresele for hund", hvorfor:"Lett nødbåre for å bære hunden ned om den skader seg på tur", pris:699, butikk:"Intersport", url:"https://www.intersport.no/non-stop-dogwear-dog-rescue-sling-orange-alle-gr-40027"},
      {kat:"600-1000", t:"Kahtoola EXOspikes brodder (str. L)", hvorfor:"Godt grep når han løper vinterstid eller går på isete hundeturer", pris:850, butikk:"Löplabbet", url:"https://loplabbet.no/kahtoola-exospikestm-black-l-black-unisex-kt10009"},
    ] },
  tove: {
    navn: "Tove", alias: [],
    om: "Dame på 64. Elsker å reise, og drar flere turer i året alene rundt i Europa. Trener mye og går mye tur. Liker hud- og hårpleie og pyntegjenstander. Liker ting som er «classy» og ikke glorete.",
    forslag: [
      {kat:"0-300", t:"Skross C20PD USB-C World to Europe reiseadapter", hvorfor:"Lader mobilen på hotellet på soloturene rundt i Europa", pris:200, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Skross-C20PD-USB-C-World-to-Europe-reiseadapter/p/31-7522"},
      {kat:"0-300", t:"Rituals Trial Set Sakura (dusjskum, krem, skrubb)", hvorfor:"Pleieprodukter i reisestørrelse, passer i håndbagasjen", pris:249, butikk:"Kicks", url:"https://www.kicks.no/rituals-the-ritual-of-sakura-trial-set"},
      {kat:"0-300", t:"Iittala Kastehelmi lyslykt 64 mm, lin", hvorfor:"Klassisk finsk design i en dempet farge, stilrent til hjemmet", pris:289, butikk:"Tilbords", url:"https://www.tilbords.no/interior/lys-og-lysestaker/lyslykter-og-telysholdere/iittala-kastehelmi-lyslykt-64-mm-lin/"},
      {kat:"0-300", t:"Kähler Hammershøi lysestake 5,5 cm, hvit", hvorfor:"Enkel og elegant pynt i dansk design, ikke glorete", pris:199, butikk:"Tilbords", url:"https://www.tilbords.no/interior/lys-og-lysestaker/lysestaker/kahler-hammershoi-lysestake-55-cm-hvit/"},
      {kat:"0-300", t:"Digital bagasjevekt (opptil 50 kg)", hvorfor:"Hun slipper overvekt på flyet når hun reiser alene", pris:100, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Digital-bagasjevekt/p/44-4483"},
      {kat:"0-300", t:"Devold Multi Heavy ullsokk dame, mørk grå", hvorfor:"Varme og myke merinosokker til de mange turene", pris:239, butikk:"Intersport", url:"https://www.intersport.no/devold-multi-heavy-ullsokk-dame-dark-grey-dame-sc-508-043-a"},
      {kat:"0-300", t:"SKANDINAVISK FJORD duftlys med lokk, 65 g", hvorfor:"Nordisk duftlys med stilren emballasje, fin pynt hjemme", pris:299, butikk:"Kicks", url:"https://www.kicks.no/skandinavisk-fjord-scented-candle-with-lid-65-g"},
      {kat:"0-300", t:"Moleskine Classic Pocket notatbok, linjert, Myrtle", hvorfor:"En stilren reisedagbok som får plass i veska", pris:239, butikk:"Norli", url:"https://www.norli.no/papir-og-kontorrekvisita/notatboker-og-blokker/notatboker/notatbok-moleskine-classic-hard-p-linjert-myrtle"},
      {kat:"300-600", t:"Nuxe Huile Prodigieuse tørrolje 100 ml", hvorfor:"Én olje til ansikt, kropp og hår, kjekk å ha med på reise", pris:495, butikk:"Kicks", url:"https://www.kicks.no/nuxe-huile-prodigieuse-dry-oil-100-ml"},
      {kat:"300-600", t:"Moroccanoil Original Treatment hårolje 100 ml", hvorfor:"Kjent luksus til hårpleien hun liker", pris:499, butikk:"Kicks", url:"https://www.kicks.no/moroccanoil-original-treatment-100-ml"},
      {kat:"300-600", t:"L\u0027Occitane Shea Butter Hand Cream 150 ml", hvorfor:"Klassisk håndkrem til hender som får mye vær på tur", pris:319, butikk:"Kicks", url:"https://www.kicks.no/loccitane-en-provence-shea-butter-karite-hand-cream-150ml"},
      {kat:"300-600", t:"Apple AirTag 1-pk.", hvorfor:"Hun ser hvor kofferten er, så hun føler seg tryggere alene på tur", pris:349, butikk:"Kjell \u0026 Company", url:"https://www.kjell.com/no/produkter/hjem-fritid/gps/nokkelsoker/apple-airtag-1-pk.-p89952"},
      {kat:"300-600", t:"Osprey Ultralight Packing Cube Set S/M/L, svart", hvorfor:"Lette pakkeposer som holder kofferten ryddig på reiser alene", pris:579, butikk:"Naturkompaniet", url:"https://www.naturkompaniet.no/produkt/ultralight-packing-cube-set-20523301/"},
      {kat:"300-600", t:"Darn Tough Bear Town Micro Crew tursokk dame", hvorfor:"Merinosokker med livstidsgaranti til lange turer", pris:465, butikk:"Intersport", url:"https://www.intersport.no/darn-tough-bear-town-micro-crew-lightweight-cushion-ullsokker-dame-aqua-dame-dt1970"},
      {kat:"300-600", t:"Dore \u0026 Rose Deep Sleep Mask i morbærsilke, charcoal", hvorfor:"God søvn på fly og hotell, i diskret farge", pris:529, butikk:"Kicks", url:"https://www.kicks.no/dore-rose-deep-sleep-mask-charcoal"},
      {kat:"300-600", t:"Hydro Flask 21 oz Standard Flex Cap, hvit", hvorfor:"Holder drikken kald på trening og tur, stilren i hvitt", pris:500, butikk:"Intersport", url:"https://www.intersport.no/hydro-flask-21-oz-standard-flex-cap-drikkeflaske-white-alle-s21sx"},
      {kat:"600-1000", t:"Rituals Sakura Large Gift Set med toalettveske", hvorfor:"Luksuspleie, og vesken kan brukes som toalettveske på tur", pris:929, butikk:"Kicks", url:"https://www.kicks.no/rituals-sakura-large-gift-set"},
      {kat:"600-1000", t:"Kähler Hammershøi vase 25 cm, hvit", hvorfor:"Tidløs skandinavisk vase, classy pynt til hjemmet", pris:799, butikk:"Tilbords", url:"https://www.tilbords.no/interior/vaser-og-potter/vaser/kahler-hammershoi-vase-25-cm-hvit/"},
      {kat:"600-1000", t:"Devold Breeze ulltrøye dame, svart", hvorfor:"Tynn og myk merinotrøye til trening og tur", pris:899, butikk:"Intersport", url:"https://www.intersport.no/devold-breeze-ulltroye-dame-black-dame-go-180-229-a"},
      {kat:"600-1000", t:"Silva Trekking aluminium Z-fold staver, svart", hvorfor:"Sammenleggbare turstaver som får plass i kofferten", pris:899, butikk:"Intersport", url:"https://www.intersport.no/silva-trekking-aluminium-z-fold-black-no-color-unisex-38455"},
      {kat:"600-1000", t:"Anker Nano powerbank 30 W 10000 mAh, svart", hvorfor:"Mobilen går ikke tom når hun er alene på tur", pris:799, butikk:"Kjell \u0026 Company", url:"https://www.kjell.com/no/produkter/mobilt/powerbank/anker-nano-powerbank-30-w-10000-mah-svart-p80235"},
      {kat:"600-1000", t:"Estée Lauder DayWear Gift Set (inkl. Advanced Night Repair)", hvorfor:"Eksklusivt hudpleiesett til en som liker god hudpleie", pris:875, butikk:"Kicks", url:"https://www.kicks.no/estee-lauder-daywear-gift-set"},
      {kat:"600-1000", t:"Fjällräven High Coast Crossbody 3 L, svart", hvorfor:"Diskret, stilren veske til pass og mobil på byturer i Europa", pris:899, butikk:"Naturkompaniet", url:"https://www.naturkompaniet.no/produkt/high-coast-crossbody-20527952/"},
      {kat:"600-1000", t:"Sudio K2 Pro trådløse hodetelefoner med ANC, svart", hvorfor:"Støydemping på flyturene, i stilrent svensk design", pris:699, butikk:"Kjell \u0026 Company", url:"https://www.kjell.com/no/produkter/lyd-og-bilde/hodetelefoner-og-hodesett/over-ear-hodetelefoner/sudio-k2-pro-tradlose-over-ear-hodetelefoner-med-anc-sort-p21303"},
    ] },
  ragnar: {
    navn: "Ragnar", alias: [],
    om: "Mann på 63, handy, liker å gå på tur og har det aller meste. Har nettopp bygget hytte på Nesbyen. God med teknologi: robotstøvsuger, fjernstyrer varmepumper, garasjeport og ovner fra mobilen. Ganske OK til å lage mat, ingen snobb. Praktiske gaver er ofte fint. Ønsker seg kanskje fiskeutstyr til fjellfiske, og turutstyr som Vidda turstol eller lignende.",
    // Tidligere tekster: byttes ut på telefoner der teksten ikke er endret av brukeren.
    omGammel: ["Mann på 63, handy, liker å gå på tur og har det aller meste. Har nettopp bygget hytte på Nesbyen. God med teknologi: robotstøvsuger, fjernstyrer varmepumper, garasjeport og ovner fra mobilen. Ganske OK til å lage mat, ingen snobb. Praktiske gaver er ofte fint."],
    forslag: [
      {kat:"0-300", t:"Deltaco SH-WS06 wifi-hygrometer med termometer", hvorfor:"Følg temperatur og fukt på hytta i Nesbyen fra mobilen", pris:199.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Deltaco-digitalt-hygrometer-wifi-med-termometer-SH-WS06/p/10-5-977"},
      {kat:"0-300", t:"Shelly Plug M Gen3 smartplugg med strømmåler, 2-pk", hvorfor:"Fjernstyr ovner og lys på hytta, og se strømforbruket i appen", pris:269.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Shelly-Plug-M-Gen3-smartplugg-med-strommaler,-2-pakning/p/10-4-616"},
      {kat:"0-300", t:"Deltaco Smart Home SH-WS03 røykvarsler med wifi", hvorfor:"Varsel på mobilen hvis det brenner på hytta mens han er hjemme", pris:259.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Deltaco-Smart-Home-SH-WS03-%E2%80%93-roykvarsler-med-WiFi/p/39-2311"},
      {kat:"0-300", t:"Day vifte til vedovn (uten strøm)", hvorfor:"Sprer varmen fra vedovnen på hytta, drives bare av varmen", pris:199, butikk:"Obs Bygg", url:"https://www.obsbygg.no/varme/peistilbehor/annet-peisutstyr/2762121"},
      {kat:"0-300", t:"Bahco 396-LAP sammenleggbar tursag", hvorfor:"Lett sag til kvist og rydding rundt hytta og på tur", pris:249, butikk:"Obs Bygg", url:"https://www.obsbygg.no/verktoy-og-tilbehor/handverktoy/handsager/2303962"},
      {kat:"0-300", t:"Fiskars Xsharp øks- og knivsliper", hvorfor:"Holder øks og kniver skarpe på hytta, enkelt og praktisk", pris:299.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Fiskars-Xsharp-oks--og-knivsliper/p/40-8312"},
      {kat:"0-300", t:"Espegard kaffekjele 2,5 l til bål", hvorfor:"Bålkaffe ved hytta eller på tur, enkel og solid", pris:279, butikk:"Obs Bygg", url:"https://www.obsbygg.no/hage-og-utemiljo/balpanner/balpanne-tilbehor/2384221"},
      {kat:"0-300", t:"Springyard SteadyGrip brodder til sko", hvorfor:"Godt feste på isete stier og tun i Hallingdal om vinteren", pris:249.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Springyard-SteadyGrip-brodder-til-sko/p/40-6072-1"},
      {kat:"300-600", t:"Deltaco Smart Home vannalarm med app og 4 sensorer", hvorfor:"Varsel på mobilen ved vannlekkasje på hytta, fire sensorer", pris:349.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Deltaco-Smart-Home-vannalarm-med-app-og-4-sensorer/p/10-1-391"},
      {kat:"300-600", t:"Bosch Zamo IV digital laseravstandsmåler", hvorfor:"Rask oppmåling til snekkerprosjekter på den nye hytta", pris:499, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Bosch-Zamo-IV-digital-laseravstandsmaler/p/41-3244"},
      {kat:"300-600", t:"Reolink Argus MagiCam utendørs kamera, wifi", hvorfor:"Se til hytta fra mobilen, batteridrevet og enkelt å montere", pris:549, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Reolink-Argus-MagiCam-overvakningskamera-utendors,-wifi/p/10-3-618"},
      {kat:"300-600", t:"Espegard vaffeljern i støpejern til bål", hvorfor:"Bålvafler ved hytta, koselig og enkel bålmat", pris:329, butikk:"Obs Bygg", url:"https://www.obsbygg.no/hage-og-utemiljo/balpanner/balpanne-tilbehor/2384203"},
      {kat:"300-600", t:"Nordisk Reinskinn sitteunderlag av reinskinn, 30×40 cm", hvorfor:"Reinskinn holder varmen også på snø og is, lærsiden tåler fukt", pris:599, butikk:"Intersport", url:"https://www.intersport.no/nordisk-reinskinn-sitteunderlag-av-reinskinn-naturfarget-alle-14001"},
      {kat:"300-600", t:"Weber smart steketermometer med Bluetooth", hvorfor:"Perfekt stekt kjøtt på grillen, følges i appen på mobilen", pris:549, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Weber-smart-steketermometer-med-ledning-og-Bluetooth/p/44-6919"},
      {kat:"300-600", t:"Day oval vedkurv i filt", hvorfor:"Pen og praktisk vedkurv ved peisen på hytta", pris:455, butikk:"Obs Bygg", url:"https://www.obsbygg.no/varme/peistilbehor/vedkurv/2966231?v=ObsBygg-5714988077309"},
      {kat:"300-600", t:"Pinell Supersound Mini DAB-radio", hvorfor:"Radio på hytta, går på batterier eller USB", pris:499.9, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Pinell-Supersound-Mini-DAB-radio/p/39-1788"},
      {kat:"600-1000", t:"Fiskars X-series X24 kløyveøks M", hvorfor:"Kløyve ved til hytta, robust øks med lang garanti", pris:829, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Fiskars-X-series-X24-kloyveoks-M/p/31-6884"},
      {kat:"600-1000", t:"Leatherman Rev multiverktøy, 14 funksjoner", hvorfor:"Alltid verktøy i lomma for en handy mann på tur og hytta", pris:899, butikk:"Jernia", url:"https://www.jernia.no/hage-og-fritid/hytte,-camping-og-friluft/turutstyr/multiverkt%C3%B8y/leatherman-multiverkt%C3%B8y-rev-14-verkt%C3%B8y-9,7cm-168g/p/58018401"},
      {kat:"600-1000", t:"Petzl Actik Core hodelykt, oppladbar, 625 lm", hvorfor:"Lys på mørke vinterturer og ute ved hytta, lades med USB-C", pris:999, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Petzl-Actik-Core-hodelykt,-oppladbar-USB-C,-625-lm/p/10-3-949"},
      {kat:"600-1000", t:"Master Lock 5415EURD nøkkelskap med kodelås", hvorfor:"Nøkkel til hytta for familie og gjester uten å møtes", pris:749, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Masterlock-nokkelskap-med-kodelas,-veggmontert/p/41-4300"},
      {kat:"600-1000", t:"Telwin Drive Mini starthjelp 12 V og powerbank", hvorfor:"Starter bilen i kulda på Nesbyen, lader også mobilen", pris:999, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/Telwin-Drive-Mini-starthjelp-12-V-og-powerbank/p/41-2694"},
      {kat:"600-1000", t:"Espegard popcorngryte til bål", hvorfor:"Hyttekos og enkel bålmat med familien", pris:729, butikk:"Obs Bygg", url:"https://www.obsbygg.no/hage-og-utemiljo/balpanner/balpanne-tilbehor/2344183"},
      {kat:"600-1000", t:"Wera Tool-Check hylsenøkkelsett, 38 deler", hvorfor:"Kompakt kvalitetssett med bits og piper til hytta", pris:799, butikk:"Clas Ohlson", url:"https://www.clasohlson.com/no/p/40-8687"},
      {kat:"600-1000", t:"Fiskars Folken stekepanne i støpejern, 22 cm", hvorfor:"Solid panne til hyttemat på komfyren eller over bålet", pris:699, butikk:"Jernia", url:"https://www.jernia.no/produkter/12307768/stekepanne-i-stopejern-folken-22cm"},
      // Nye 19.12.2026: fjellfiske og turstol, fra kjeder med fysiske butikker (byttet ut fra Fjellsport).
      {kat:"0-300", t:"Abu Garcia Reflex LF 3-pack 18 g spinnere", hvorfor:"Klassisk spinner som fisker godt etter ørret i fjellvann", pris:159, butikk:"XXL", url:"https://www.xxl.no/abu-garcia-reflex-lf-3-pack-18gr-spinnersett/p/1207891_1_Style", ny:true},
      {kat:"0-300", t:"Abu Garcia Foldinghov Medium, sammenleggbar håv", hvorfor:"Sammenleggbar håv med teleskopskaft, lett å ha i sekken på fisketur", pris:279, butikk:"XXL", url:"https://www.xxl.no/abu-garcia-abu-foldinghov-medium-sammenleggbar-hov/p/1137662_1_Style", ny:true},
      {kat:"0-300", t:"Mackenzie Heat Seat, sitteunderlag med varme", hvorfor:"Varmt å sitte på ved fiskevannet, drives av en powerbank (USB)", pris:299, butikk:"XXL", url:"https://www.xxl.no/mackenzie-heat-seat-elektronisk-sitteunderlag-gronn/p/1244625_1_Style", ny:true},
      {kat:"0-300", t:"Brusletto Seat Pad Marka, sitteunderlag i tovet ull", hvorfor:"Ullfilt med vanntett underside, kan brettes og legges i sekken", pris:299, butikk:"Intersport", url:"https://www.intersport.no/brusletto-seat-pad-marka-sitteunderlag-black-alle-bo10152", ny:true},
      {kat:"300-600", t:"Sølvkroken Dynamic II 8 fot 10–40 g teleskopstang", hvorfor:"Teleskopstang som gjør seg liten i sekken på fjellturen", pris:459, butikk:"Sport 1", url:"https://www.sport1.no/solvkroken-dynamic-ii-8-fot-10-40-g-teleskopstang-tele-alle-789134", ny:true},
      {kat:"300-600", t:"Sølvkroken Norgespakken Ferskvann, slukboks", hvorfor:"Slukboks med fem velprøvde sluker til fiske i fjellvann", pris:339, butikk:"XXL", url:"https://www.xxl.no/solvkroken-norgespakken-ferskvann/p/1166156_1_Style", ny:true},
      {kat:"300-600", t:"Eagle Products kryss-stol micro med truge og skinnsete", hvorfor:"Lett turstol (539 g), trugen gjør at den ikke synker i myr eller snø", pris:419, butikk:"Intersport", url:"https://www.intersport.no/eagle-products-kryss-stol-micro-m-truge-og-skinnsete-standardmodellen-alle-c903", ny:true},
      {kat:"300-600", t:"Lammeskinn 85 cm, mørk brun", hvorfor:"Ekte lammeskinn, varmt å sitte på ute og fint på hytta", pris:399, butikk:"Europris", url:"https://www.europris.no/p-lammeskinn-85-cm-krolle-mork-brun-208300", ny:true},
      {kat:"600-1000", t:"Eagle Products sammenleggbar turstol med trugebunn", hvorfor:"Turstol med rygg, ca. 1 kg, står stødig på mykt underlag sommer og vinter", pris:649, butikk:"Intersport", url:"https://www.intersport.no/eagle-products-sammenleggbar-turstol-mtrugebunn-sort-alle-c950", ny:true},
      {kat:"600-1000", t:"Therm-a-Rest Trekker Chair", hvorfor:"Gjør liggeunderlaget om til en stol med rygg, ligner Vidda-stolen", pris:799, butikk:"Sport 1", url:"https://sport1.no/varemerker/therm-a-rest/trekker-chair-20---tomato-09533-tomato-78704/", sjekket:false, ny:true},
      {kat:"600-1000", t:"Shimano Sedona FJ 1000 haspelsnelle", hvorfor:"Lett og stillegående snelle, passer til lett fiske i fjellvann", pris:899, butikk:"XXL", url:"https://www.xxl.no/shimano-sedona-fj-1000-haspelsnelle/p/1226639_1_Style", ny:true},
      {kat:"600-1000", t:"Abu Garcia Cardinal Combo Perfect 10–35 g, stang og snelle", hvorfor:"Komplett sett med stang og snelle, klar til fiske med en gang", pris:649, butikk:"XXL", url:"https://www.xxl.no/abu-garcia-cardinalsett-perfect-fiskesett/p/1111872_1_style", ny:true},
    ] },
  vegardjuni: {
    navn: "Vegard og Juni", alias: ["vegard \u0026 juni", "juni og vegard", "juni \u0026 vegard", "vegard juni"],
    om: "Par i starten/midten av 30-årene, felles gave som må passe begge. Kjører ofte lange bilturer opp og ned Norge. Elsker å lage mat (har alt det vanligste, så noe mer nisje), og vil ikke bruke plast. Vegard trener mye, Juni trener ikke. Liker teknologi. Juni elsker samekultur.",
    forslag: [
      {kat:"0-300", t:"Beeskin bivokspapir rull 30x95 cm", hvorfor:"Plastfri erstatning for plastfolie, fin til niste på lange bilturer", pris:209, butikk:"Jernia", url:"https://www.jernia.no/kj%C3%B8kkenutstyr/matoppbevaring/oppbevaringspose/beeskin-bivokspapir-rull-30x95cm-assortert/p/58023116"},
      {kat:"0-300", t:"Aanonsen bambus dampkoker 20 cm", hvorfor:"Dumplings og dampet fisk i bambus, nisjekjøkken helt uten plast", pris:299, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/damprist/aanonsen-bambus-dampkoker-20-cm/"},
      {kat:"0-300", t:"Rivsalt 001 The Original med stativ i eik", hvorfor:"Norsk design: riv himalayasalt over maten, eik og stål", pris:299, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/krydderkvern/rivsalt-rivsalt-001-the-original-stativ-i-eik/"},
      {kat:"0-300", t:"Skottsberg skrubb i stål til støpejern og karbonstål", hvorfor:"Ringbrynje i rustfritt stål for de som lager mye mat i jernpanner", pris:299, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/interior/rengjoring/rengjoringsmidler/skottsberg-skrubb-i-stal-til-stopejern-og-kullstal/"},
      {kat:"0-300", t:"Kesper hevekurv oval 28 cm i rotting", hvorfor:"For surdeigsbrød med fin form, rotting og bomull uten plast", pris:269, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/bakeutstyr/hevekurver/kesper-hevekurv-oval-28x15x8-cm-rotting/"},
      {kat:"0-300", t:"Eppicotispai gnocchi- og garganellibrett i tre", hvorfor:"Lager riller i gnocchi og garganelli, morsomt for matglade", pris:99, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/pastamaskiner/eppicotispai-gnocchi-og-garganellibrett-tre/"},
      {kat:"0-300", t:"Modern House Sakura Roll sushimatte i bambus", hvorfor:"Rull egen sushi hjemme, bambus og bomullstråd", pris:69, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/ovrige-kjokkenredskaper/modern-house-sakura-roll-sushimatte-24x24-cm-bambus/"},
      {kat:"0-300", t:"Opinel Tradition N°08 lommekniv i bøk", hvorfor:"Klassisk kniv i tre og stål til piknik og matpauser på bilturen", pris:239, butikk:"Tilbords", url:"https://www.tilbords.no/interior/hjemme/lommekniv/opinel-tradition-n08-lommekniv-85-cm-bok/"},
      {kat:"300-600", t:"Holm morter Ø12 cm i granitt", hvorfor:"Knus egne krydderblandinger i stein, uten plast", pris:319, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/morter/holm-morter-o12-cm-granitt/"},
      {kat:"300-600", t:"Huksendáidda – Arkitektur i Sápmi (bok)", hvorfor:"Flott bok om samisk byggeskikk, på nordsamisk, norsk og engelsk", pris:349, butikk:"Nasjonalmuseet (museumsbutikken)", url:"https://www.nasjonalmuseet.no/butikk/produkt/9788281541474/huksend-idda-arkitektur-i-s-pmi"},
      {kat:"300-600", t:"Mari Boine \u0026 Bugge Wesseltoft – Amame (2LP vinyl)", hvorfor:"Joik møter jazz, samisk musikk på vinyl for Juni og begge", pris:399, butikk:"Platekompaniet", url:"https://www.platekompaniet.no/vinyl/amame", sjekket:false},
      {kat:"300-600", t:"Kjærtegn krus «Dálvi» av Kine Kjær", hvorfor:"Keramikkrus tegnet i Sápmi, samisk design de begge kan bruke", pris:399, butikk:"Nasjonalmuseet (museumsbutikken)", url:"https://www.nasjonalmuseet.no/butikk/produkt/18693/krus-kjaertegn-d-lvi"},
      {kat:"300-600", t:"Norges vakreste bilturer – de 18 nasjonale turistvegene", hvorfor:"Inspirasjon til nye ruter på de lange bilturene opp og ned Norge", pris:399, butikk:"Norli", url:"https://www.norli.no/norges-vakreste-bilturer"},
      {kat:"300-600", t:"The Noma Guide to Fermentation (bok)", hvorfor:"Koji, miso, garum og kombucha: nisjematlaging for de som har alt", pris:469, butikk:"Norli", url:"https://www.norli.no/boker/hobby-og-fritid/mat-og-drikke/kokeboker/the-noma-guide-to-fermentation"},
      {kat:"300-600", t:"The Nordic Cookbook – Magnus Nilsson (bok)", hvorfor:"Stor bok med tradisjonsmat fra hele Norden, for matelskere", pris:529, butikk:"Norli", url:"https://www.norli.no/the-nordic-cookbook"},
      {kat:"300-600", t:"Satake Splash \u0026 Go slipestein 1000 grit", hvorfor:"Japansk-stil slipestein på glassbunn, holder knivene skarpe", pris:599, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenkniver/knivsliper-og-slipestal/satake-splash-go-slipesten-glass-1000-grit/"},
      {kat:"600-1000", t:"de Buyer Mineral B stekepanne 24 cm", hvorfor:"Fransk karbonstål med bivoks, ubelagt og uten plast, varer livet ut", pris:699, butikk:"Tilbords", url:"https://www.tilbords.no/kjokken/gryter-og-panner/stekepanner/de-buyer-mineral-b-stekepanne-24-cm/"},
      {kat:"600-1000", t:"Satake Kuro smashjern 14 cm, stål og tre", hvorfor:"Håndbanket stål til smash burgers, et morsomt nisjeredskap", pris:699, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/hamburgerpresse/satake-kuro-burgerpresse-smashjern-14-cm-brun-rustfri/"},
      {kat:"600-1000", t:"Satake Chopper-kniv med trehåndtak", hvorfor:"Japansk kniv laget i Seki, stål og tre, for de som elsker å lage mat", pris:799, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenkniver/japanske-kniver/satake-chopper-kniv-trehandtak/"},
      {kat:"600-1000", t:"Chemex Classic kaffebrygger 6 kopper", hvorfor:"Håndbrygget kaffe i glass og tre, designklassiker uten plast", pris:799, butikk:"Tilbords", url:"https://www.tilbords.no/kjokken/kjokkenutstyr/kaffebrygger/chemex-classic-kaffebrygger-6-kopper/"},
      {kat:"600-1000", t:"Satake brødform med lokk i støpejern 3 L", hvorfor:"Bak luftig brød med sprø skorpe i støpejern", pris:799, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/bakeutstyr/brodformer-og-bakeformer/satake-brodform-med-lokk-stopejern-37x14x11-cm-3l-svart/"},
      {kat:"600-1000", t:"Satake Pure Pan wok 28 cm i nitrert støpejern", hvorfor:"Ubelagt wok i støpejern for asiatisk matlaging, ingen plast", pris:799, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/gryter-og-panner/wokpanner/satake-pure-pan-wok-28-cm-stopejern-nitrering/"},
      {kat:"600-1000", t:"Holm pastamaskin i aluminium og stål", hvorfor:"Fersk pasta fra bunnen, et steg videre for matglade", pris:899, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/kjokken/kjokkenutstyr/pastamaskiner/holm-pastamaskin-aluminium-stal/"},
      {kat:"600-1000", t:"Bredemeijer Xilin tekanne i støpejern 1,25 L", hvorfor:"Japansk-inspirert støpejernskanne med stålsil, stilren og uten plast", pris:949, butikk:"Kitch\u0027n", url:"https://www.kitchn.no/borddekking/flasker-og-kanner/tekanner/bredemeijer-xilin-tekanne-stopejern-125l-svart/"},
    ] },
  conny: {
    navn: "Conny", alias: [],
    om: "Elsker å få og gi gaver. Har nettopp fått satt opp båten «Queen C» i Nord-Norge, i naustet. Elsker eventer og show, og har reist masse. Liker pleieprodukter og ting til hjemmet. Vil helst ha fine ting, ikke nødvendigvis praktiske. Ønsket seg f.eks. hvite tallerkener fra Porsgrund.",
    forslag: [
      {kat:"0-300", t:"Porsgrund Bølge Hvitt asjett 21 cm", hvorfor:"Hvit Porsgrund som hun ønsker seg, kan bygges videre på", pris:249, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/porsgrund-porselen-bolge-hvitt-asjett-21-cm"},
      {kat:"0-300", t:"Hadeland Glassverk Glacier telysholder 12 cm", hvorfor:"Fint norsk glass som gir lun stemning hjemme", pris:199.5, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/hadeland-glassverk-glacier-telysholder"},
      {kat:"0-300", t:"Georg Jensen Juleklokke 2026 forgylt messing", hvorfor:"Årets samlepynt, en liten fin ting for en som elsker gaver", pris:272.3, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/cc-2026-bell-18kt-gold-plated-brass"},
      {kat:"0-300", t:"Porsgrund Maritim bordskåner 20x20 cm", hvorfor:"Maritimt preg til båten Queen C eller naustet", pris:199, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/bordskaner-20-cm-1"},
      {kat:"0-300", t:"Kähler Hammershøi Poppy lysestake 7,5 cm", hvorfor:"Klassisk dansk design, pen pyntegjenstand til hjemmet", pris:198, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/hammershoi-poppy-lysestake-o7-5-cm-hvit-m-deko"},
      {kat:"0-300", t:"Clean Classic Layering Rollerball gaveeske", hvorfor:"Parfyme i veska til show og eventer", pris:238, butikk:"Kicks", url:"https://www.kicks.no/clean-classic-layering-rollerball-gift-box-25-ml"},
      {kat:"0-300", t:"Clarins Lip Perfector Instant gavesett", hvorfor:"Lekker leppeglans til en kveld ute", pris:260, butikk:"Kicks", url:"https://www.kicks.no/clarins-lip-perfector-instant-gift-set"},
      {kat:"0-300", t:"Rituals Trial Set Ayurveda 2026", hvorfor:"Pleieprodukter i reisestørrelse for en som reiser mye", pris:249, butikk:"Kicks", url:"https://www.kicks.no/rituals-trial-set-ayurveda-2026"},
      {kat:"300-600", t:"Porsgrund Bølge Hvitt tallerken 27 cm", hvorfor:"Hvite Porsgrund-tallerkener, akkurat det hun ønsket seg", pris:349, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/porsgrund-porselen-bolge-hvitt-tallerken-27-cm"},
      {kat:"300-600", t:"Porsgrund Fyrtårn med LED-lys 25 cm hvit", hvorfor:"Maritim pynt i porselen til naustet eller hytta", pris:449, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/porsgrund-porselen-fyrtarn-led-lys-25-cm-hvit"},
      {kat:"300-600", t:"Hadeland Odyssé cavaskål rosa 25 cl, 2 stk", hvorfor:"Til å skåle for Queen C eller før et show", pris:599, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/hadeland-glassverk-cavaskal-rosa-25cl-2pk"},
      {kat:"300-600", t:"Georg Jensen Bernadotte serviettringer 2 stk", hvorfor:"Elegant pynt til det hvite Porsgrund-bordet", pris:499, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/georg-jensen-bernadotte-gj-serviettringer-2pk"},
      {kat:"300-600", t:"Georg Jensen Cobra telysholdere 2 stk", hvorfor:"Ikonisk design som pynter i stua", pris:411, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/georg-jensen-cobra-telyssett-cobra"},
      {kat:"300-600", t:"Molton Brown Coastal Cypress \u0026 Sea Fennel håndsett", hvorfor:"Luksuriøs håndpleie med havduft, passer båtlivet", pris:458.5, butikk:"Kicks", url:"https://www.kicks.no/molton-brown-coastal-cypress-sea-fennel-hand-care-collection-gift-set"},
      {kat:"300-600", t:"Marc Jacobs Daisy Trio gavesett (EDT)", hvorfor:"Tre små dufter, lette å ta med på tur og til fest", pris:427, butikk:"Kicks", url:"https://www.kicks.no/marc-jacobs-daisy-trio-gift-set"},
      {kat:"300-600", t:"L:A Bruket Little Traveler gavesett", hvorfor:"Svensk spa-pleie i reiseformat for den bereiste", pris:380, butikk:"Kicks", url:"https://www.kicks.no/la-bruket-little-traveler-gift-set"},
      {kat:"600-1000", t:"Porsgrund Bølge Hvitt ovalt serveringsfat 39 cm", hvorfor:"Stort hvitt Porsgrund-fat som matcher tallerkenene", pris:999, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/porsgrund-porselen-bolge-hvitt-ovalt-fat-39-cm"},
      {kat:"600-1000", t:"Hadeland Glassverk Ella vase 22 cm kakao", hvorfor:"Munnblåst norsk glass, en fin ting til hjemmet", pris:690, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/hadeland-glassverk-ella-vase-kakao-22cm"},
      {kat:"600-1000", t:"Holmegaard Design With Light lanterne smoke 29 cm", hvorfor:"Stilig lanterne til naustet der Queen C står", pris:695, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/holmegaard-lyslykt-hurricane-smoke-h-29-cm"},
      {kat:"600-1000", t:"Kähler Hammershøi kakefat på stett 30 cm hvit", hvorfor:"Pent serveringsfat for en som liker å gi og by på", pris:799, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/kahler-hammershoi-kakefat-pa-stett-30cm-hvit"},
      {kat:"600-1000", t:"Georg Jensen Alfredo karaffel 1 L", hvorfor:"Elegant karaffel til fine middager og selskap", pris:849, butikk:"Christiania Glasmagasin", url:"https://www.cg.no/products/georg-jensen-home-alfredo-karaffel-1l"},
      {kat:"600-1000", t:"Jo Malone London Scent Layering Travel Trio", hvorfor:"Tre luksusdufter i reisestørrelse for den bereiste", pris:629, butikk:"Kicks", url:"https://www.kicks.no/jo-malone-london-scent-layering-kit-scent-layering-kit"},
      {kat:"600-1000", t:"Clarins Double Serum gavesett", hvorfor:"Eksklusiv ansiktspleie for en som elsker pleieprodukter", pris:816, butikk:"Kicks", url:"https://www.kicks.no/clarins-double-serum-gift-set"},
      {kat:"600-1000", t:"Lancôme La Vie Est Belle gavesett (EDP 30 ml)", hvorfor:"Klassisk parfyme med leppestift, perfekt før et show", pris:1000, butikk:"Kicks", url:"https://www.kicks.no/lancome-vie-est-belle-gift-set"},
    ] },
};
