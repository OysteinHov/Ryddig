// Alle gjøremål og regler for Ryddig.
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
  // Storrengjøring
  ['stor', 'Skrubbe og vaske begge bad'],
  // Støvsuge først, så vaske. Fast id, så avkrysninger på telefonen følger riktig gjøremål.
  ['stor', 'Støvsuge gulv oppe og nede', { id: 't30' }],
  ['stor', 'Vaske gulv oppe og nede', { id: 't29' }],
].map(([g, t, extra], i) => ({ id: 't' + (i + 1), g, t, ...(extra || {}) }));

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
