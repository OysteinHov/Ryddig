// To-do (tidligere Ryddig) – logikken i appen. Alt lagres lokalt på telefonen.

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let tasks = load('ryddig.tasks', null) || DEFAULT_TASKS.map(t => ({ ...t }));
let done = load('ryddig.done', {});
let skipped = load('ryddig.skipped', {});
let msgHistory = load('ryddig.msgs', []);
let bigLast = load('ryddig.biglast', null);
// Dagen appen ble tatt i bruk. Sesonger som startet før dette vises ikke.
let installed = load('ryddig.installed', null);
if (!installed) { installed = ymd(today()); save('ryddig.installed', installed); }
let tab = 'dag';
let previewOpen = null;
let viewDate = today();

// Felles liste (sync.js): sender endringen videre hvis felles liste er slått på.
const syncSet = (path, value) => { if (typeof Sync !== 'undefined') Sync.set(path, value); };
const saveTasks = () => { save('ryddig.tasks', tasks); syncSet(['tasks'], tasks); };
// Oppdatering av lagrede gjøremål: matboks-gjøremålet gjelder bare mandag–fredag.
if (load('ryddig.ver', 1) < 2) {
  const t = tasks.find(x => x.id === 't2');
  if (t && t.g === 'ukedag') t.kunUkedag = true;
  saveTasks(); save('ryddig.ver', 2);
}
// Oppdatering 18.12.2026: nye navn på gjøremål, og «støvsuge» før «vaske gulv».
// Bare gjøremål med uendret gammel tekst byttes, så egne endringer beholdes.
if (load('ryddig.ver', 1) < 3) {
  for (const t of tasks) {
    const nyTekst = DEFAULT_TASKS.find(d => d.id === t.id);
    if (nyTekst && OLD_TEXTS[t.id] === t.t) t.t = nyTekst.t;
  }
  const a = tasks.findIndex(x => x.id === 't29' && x.g === 'stor');
  const b = tasks.findIndex(x => x.id === 't30' && x.g === 'stor');
  if (a >= 0 && b >= 0 && a < b) [tasks[a], tasks[b]] = [tasks[b], tasks[a]];
  saveTasks(); save('ryddig.ver', 3);
}
// Julelista er delt i kategorier som brukeren kan lage, gi nytt navn og slette selv.
let julCats = load('ryddig.julcats', null) || DEFAULT_JUL_CATS.map(c => ({ ...c }));
const saveJulCats = () => { save('ryddig.julcats', julCats); syncSet(['julcats'], julCats); };
const JUL_DEFAULT_IDS = DEFAULT_JUL_CATS.map(c => c.id);
const isJulTask = t => julCats.some(c => c.id === t.g) || JUL_DEFAULT_IDS.includes(t.g) || t.g === 'julfiks';
const hasJulTasks = () => tasks.some(isJulTask);
const addJulDefaults = () => tasks.push(...DEFAULT_TASKS.filter(t => JUL_DEFAULT_IDS.includes(t.g)).map(t => ({ ...t })));
// Oppdatering 19.12.2026: den første julelista hadde «Må kjøpes» og «Må fikses».
// «Må fikses» fordeles: pynt og vask flyttes, resten av standardpunktene slettes.
// Egne punkter brukeren har lagt til der, flyttes til første kategori.
const JUL_MOVE = { j19: 'julvask' };   // j14 og j15 ble flyttet hit før, men er nå fjernet
function migrateJulfiks() {
  if (!tasks.some(t => t.g === 'julfiks')) return false;
  tasks = tasks.filter(t => t.g !== 'julfiks' || JUL_MOVE[t.id] || !/^j\d+$/.test(t.id));
  for (const t of tasks) if (t.g === 'julfiks') t.g = JUL_MOVE[t.id] || (julCats[0] || DEFAULT_JUL_CATS[0]).id;
  return true;
}
if (load('ryddig.ver', 1) < 4) {
  if (!hasJulTasks()) addJulDefaults();
  saveTasks(); save('ryddig.ver', 4);
}
if (load('ryddig.ver', 1) < 5) {
  migrateJulfiks(); saveTasks(); save('ryddig.ver', 5);
}

// Handleliste: inndeling (hva varen brukes til) og butikkavdeling.
let handel = load('ryddig.handel', null) || JSON.parse(JSON.stringify(DEFAULT_HANDEL));
const saveHandel = () => { save('ryddig.handel', handel); syncSet(['handel'], handel); };
// Oppdatering 19.12.2026: innkjøpslista får inndeling og avdeling, og konkrete varer.
// Endrer ingenting som brukeren har skrevet selv. Kan kjøres flere ganger.
function migrateHandel() {
  let changed = false;
  const cat = julCats.find(c => c.id === 'julkjop');
  if (!cat) return false;                     // brukeren har slettet innkjøpslista
  if (!cat.handel) { cat.handel = true; changed = true; }
  const before = tasks.length;
  tasks = tasks.filter(t => !(t.g === 'julkjop' && JUL_REPLACED[t.id] === t.t));
  if (tasks.length !== before) changed = true;
  const defs = DEFAULT_TASKS.filter(d => d.g === 'julkjop');
  for (const d of defs) {
    const t = tasks.find(x => x.id === d.id);
    if (t) { if (!t.til && t.g === 'julkjop') { t.til = d.til; t.avd = d.avd; changed = true; } }
    else if (d.id.startsWith('k')) { tasks.push({ ...d }); changed = true; }
  }
  // Egne varer brukeren har lagt til: Diverse, og avdeling gjettes ut fra navnet.
  for (const t of tasks) if (t.g === 'julkjop' && !t.til) { t.til = 'diverse'; t.avd = guessAvd(t.t); changed = true; }
  // Sorter innkjøpslista slik standardlista er (egne varer sist i sin inndeling).
  const order = id => { const i = defs.findIndex(d => d.id === id); return i < 0 ? 999 : i; };
  const kjop = tasks.filter(t => t.g === 'julkjop').sort((a, b) => order(a.id) - order(b.id));
  let k = 0; tasks = tasks.map(t => t.g === 'julkjop' ? kjop[k++] : t);
  return changed;
}
if (load('ryddig.ver', 1) < 6) {
  migrateHandel(); save('ryddig.julcats', julCats); saveTasks(); save('ryddig.ver', 6);
}
// Oppdatering 19.12.2026: innkjøpslista byttes til brukerens egen ribbeliste (valgt av brukeren:
// alle andre varer slettes, inndelingene blir stående tomme).
function migrateRibbe() {
  if (!julCats.some(c => c.id === 'julkjop')) return false;
  tasks = tasks.filter(t => t.g !== 'julkjop').concat(DEFAULT_TASKS.filter(d => d.g === 'julkjop').map(d => ({ ...d })));
  if (handel.gram == null) handel.gram = DEFAULT_HANDEL.gram;
  return true;
}
if (load('ryddig.ver', 1) < 7) {
  migrateRibbe(); save('ryddig.handel', handel); saveTasks(); save('ryddig.ver', 7);
}
// Oppdatering 19.12.2026: «Pynte til julaften» heter nå «Borddekorasjoner» og får nye punkter.
// Navn og ikon byttes bare hvis brukeren ikke har endret dem selv. Punkter som finnes, beholdes.
function migrateBord() {
  const cat = julCats.find(c => c.id === 'julpynt');
  if (!cat) return false;                     // brukeren har slettet kategorien
  let changed = false;
  const ny = DEFAULT_JUL_CATS.find(c => c.id === 'julpynt');
  if (cat.navn === 'Pynte til julaften') { cat.navn = ny.navn; changed = true; }
  if (cat.ikon === '🎄') { cat.ikon = ny.ikon; changed = true; }
  const nye = DEFAULT_TASKS.filter(d => d.g === 'julpynt' && /^j(2[1-9])$/.test(d.id) && !tasks.some(t => t.id === d.id));
  if (nye.length) {
    // Legg de nye punktene rett etter de andre i kategorien.
    let last = -1; tasks.forEach((t, i) => { if (t.g === 'julpynt') last = i; });
    tasks.splice(last < 0 ? tasks.length : last + 1, 0, ...nye.map(d => ({ ...d })));
    changed = true;
  }
  return changed;
}
// Oppdatering 19.12.2026: «Pynte huset» (j14) og «Sette opp og pynte juletreet» (j15) fjernes (valgt av brukeren).
function removeHusPynt() {
  const before = tasks.length;
  tasks = tasks.filter(t => t.id !== 'j14' && t.id !== 'j15');
  return tasks.length !== before;
}
// Oppdatering 19.12.2026: «Rydde og vaske» får brukerens liste (Vasking, Støvsuge oppe, Støvsuge nede).
// «Vaske og rydde før julaften» (j19) fjernes hvis teksten er uendret. Egne punkter beholdes.
function migrateJulvask() {
  if (!julCats.some(c => c.id === 'julvask')) return false;   // brukeren har slettet kategorien
  let changed = false;
  const before = tasks.length;
  tasks = tasks.filter(t => !(t.id === 'j19' && t.t === 'Vaske og rydde før julaften'));
  if (tasks.length !== before) changed = true;
  const nye = DEFAULT_TASKS.filter(d => d.g === 'julvask' && d.del && !tasks.some(t => t.id === d.id));
  if (nye.length) {
    let last = -1; tasks.forEach((t, i) => { if (t.g === 'julvask') last = i; });
    tasks.splice(last < 0 ? tasks.length : last + 1, 0, ...nye.map(d => ({ ...d })));
    changed = true;
  }
  return changed;
}
// Ribbe: hvor mye som trengs. Gir f.eks. «ca. 3 kg (6 personer × 500 g)».
function ribbeTekst() {
  const n = +handel.pers, g = +handel.gram || DEFAULT_HANDEL.gram;
  if (!n) return 'Skriv inn hvor mange dere blir, så regner appen ut mengden';
  const kg = (n * g / 1000).toLocaleString('no', { maximumFractionDigits: 1 });
  return `ca. ${kg} kg (${n} ${n === 1 ? 'person' : 'personer'} × ${g} g)`;
}
// Gjetter butikkavdeling ut fra navnet på varen.
function guessAvd(txt) {
  const s = txt.toLowerCase();
  for (const [key, ord] of Object.entries(AVD_ORD)) {
    const avd = key === 'forst' ? 'torr' : key;    // «forst» = tørrvarer som ellers ville truffet et annet ord
    if (handel.avd.some(a => a.id === avd) && ord.some(w => s.includes(w))) return avd;
  }
  return handel.avd.some(a => a.id === 'annet') ? 'annet' : '';
}
const saveDone = () => save('ryddig.done', done);

// Gaver: personer, hva de liker, og gavene (idé / kjøpt / pakket) per jul.
let people = load('ryddig.people', []);
const savePeople = () => { save('ryddig.people', people); syncSet(['people'], people); };
let personOpen = null;      // personen som er åpnet i Gaver-fanen
let peopleFilter = 'jul';   // 'jul' = bare de som skal ha julegave i år, 'alle'
let sugOpen = null, sugOffset = 0;  // gaveforslag som vises
let pickKat = GIFT_KATS[0][0];      // priskategorien som vises i de håndplukkede forslagene
// Legger inn personene som har håndplukkede forslag (GIFT_PICKS), én gang.
// Finnes personen allerede (samme navn), kobles forslagene til den i stedet.
function seedPeople() {
  const norm = s => (s || '').toLowerCase().replace(/[^a-zæøå]+/g, ' ').trim();
  let changed = false;
  for (const [key, pk] of Object.entries(GIFT_PICKS)) {
    if (people.some(p => p.liste === key)) continue;
    const names = [pk.navn, ...(pk.alias || [])].map(norm);
    const p = people.find(x => !x.liste && names.includes(norm(x.navn)));
    if (p) { p.liste = key; if (!p.om) p.om = pk.om; }
    else people.push({ id: 'pk_' + key, navn: pk.navn, rel: '', om: pk.om, budsjett: '', jul: [julAr()], gaver: [], liste: key });
    changed = true;
  }
  return changed;
}
if (load('ryddig.ver', 1) < 8) {
  seedPeople(); save('ryddig.people', people); save('ryddig.ver', 8);
}
if (load('ryddig.ver', 1) < 9) {
  migrateBord(); save('ryddig.julcats', julCats); saveTasks(); save('ryddig.ver', 9);
}
if (load('ryddig.ver', 1) < 10) {
  removeHusPynt(); saveTasks(); save('ryddig.ver', 10);
}
if (load('ryddig.ver', 1) < 11) {
  migrateJulvask(); saveTasks(); save('ryddig.ver', 11);
}
// Oppdatering 19.12.2026: storrengjøringen byttes ut med punktene fra «Rydde og vaske til julaften»
// (valgt av brukeren: alt som stod der byttes ut, avkrysningene er hver for seg fra julelista).
function migrateStor() {
  if (tasks.some(t => t.g === 'stor' && /^s\d+$/.test(t.id))) return false;   // allerede gjort
  tasks = tasks.filter(t => t.g !== 'stor').concat(DEFAULT_TASKS.filter(d => d.g === 'stor').map(d => ({ ...d })));
  return true;
}
if (load('ryddig.ver', 1) < 12) {
  migrateStor(); saveTasks(); save('ryddig.ver', 12);
}
// Oppdaterte beskrivelser i GIFT_PICKS: bytter bare tekst som brukeren ikke har endret selv.
function updatePickOm() {
  let changed = false;
  for (const p of people) {
    const pk = p.liste && GIFT_PICKS[p.liste];
    if (pk && pk.omGammel && pk.omGammel.includes(p.om)) { p.om = pk.om; changed = true; }
  }
  return changed;
}
if (updatePickOm()) save('ryddig.people', people);
let claudeOpen = null;      // personen vi har laget Claude-tekst for
let julEdit = false;        // redigering av julelista
let julFilter = null;       // kategorien som vises i Jul-fanen (null = den første)

// ---------- Dato ----------
function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  return { y, w: Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7) };
}
// Løpende uketeller fra mandag 1. januar 2024. Nullstilles ikke ved nyttår,
// slik at «annenhver» og «hver tredje» helg alltid går jevnt.
function weekIndex(d) {
  const mon = addDays(d, -((d.getDay() + 6) % 7));
  return Math.round((Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate()) - Date.UTC(2024, 0, 1)) / (7 * 86400000));
}
// Brukeren kan flytte rytmen i Meny (forskyvning i uker).
let rytme = load('ryddig.rytme', { h2: 0, h3: 0 });
const isH2 = d => (weekIndex(d) + rytme.h2) % 2 === 0;
const isH3 = d => (weekIndex(d) + rytme.h3) % 3 === 0;
function nextWeekend(pred) {
  let d = today();
  while (d.getDay() !== 6 || !pred(d)) d = addDays(d, 1);
  if (today().getDay() === 0 && pred(today())) return addDays(today(), -1);
  return d;
}
const DAGER =['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const fmt = d => `${DAGER[d.getDay()]} ${d.getDate()}. ${MND[d.getMonth()]} ${d.getFullYear()}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const byGroup = g => tasks.filter(t => t.g === g);

// ---------- Hva skal gjøres en gitt dag ----------
function dayPlan(d) {
  const dow = d.getDay(), { y, w } = isoWeek(d);
  const wk = `${y}-W${w}`;
  const dk = t => `d:${ymd(d)}:${t.id}`;      // krysses av per dag
  const hk = t => `w:${wk}:${t.id}`;          // krysses av én gang per helg
  const sec = (g, label, key, keep = () => true) => ({ label, items: byGroup(g).filter(keep).map(t => ({ ...t, key: key(t) })) });
  const out = [];
  if (dow >= 1 && dow <= 5) {
    out.push(sec('ukedag', '', dk));
    if (dow === 2 || dow === 4) out.push(sec('ukedag2', 'Ekstra i dag (tirsdag og torsdag)', dk));
  } else {
    out.push(sec('ukedag', 'Hver dag', dk, t => !t.kunUkedag));
    out.push(sec('helg', 'Helg (krysses av én gang for hele helgen)', hk));
    if (dow === 0) out.push(sec('sondag', 'Kun søndag', dk));
    if (isH2(d)) out.push(sec('helg2', 'Annenhver helg – denne helgen', hk));
    if (isH3(d)) out.push(sec('helg3', 'Hver tredje helg – denne helgen', hk));
  }
  const hang = hangingItems(d);
  if (hang.length) out.unshift({ label: 'Henger igjen fra sist – ikke gjort ennå', items: hang });
  return out.filter(s => s.items.length);
}

// ---------- Helgegjøremål som henger igjen ----------
// Ble et helgegjøremål ikke krysset av sist det skulle gjøres, vises det
// hver dag etterpå til det er gjort. Er det på listen igjen denne helgen,
// vises det bare én gang (i helgens liste).
const WEEKEND_RULES = { helg: () => true, helg2: d => isH2(d), helg3: d => isH3(d) };
const weekKey = d => { const { y, w } = isoWeek(d); return `${y}-W${w}`; };
function hangingItems(d) {
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  const thisSat = addDays(d, -((d.getDay() + 1) % 7));   // lørdagen i/før denne helgen
  const prevSat = weekend ? addDays(thisSat, -7) : thisSat;
  const out = [];
  for (const t of tasks) {
    const rule = WEEKEND_RULES[t.g];
    if (!rule) continue;
    if (weekend && rule(thisSat)) continue;              // står på listen denne helgen uansett
    let s = prevSat;
    for (let i = 0; i < 3 && !rule(s); i++) s = addDays(s, -7);
    if (!rule(s) || ymd(addDays(s, 1)) < installed) continue;
    const key = `w:${weekKey(s)}:${t.id}`;
    if (!done[key]) out.push({ ...t, key });
  }
  return out;
}

// ---------- Rekke av dager ----------
// Dager der alt på «I dag» ble gjort. Lagres når det skjer, så rekken ikke
// endrer seg om gjøremål legges til senere.
let fulldays = load('ryddig.fulldays', {});
const MILESTONES = [7, 14, 30, 50, 100, 200, 365];
function streak() {
  let d = today(), n = 0;
  if (!fulldays[ymd(d)]) d = addDays(d, -1);            // i dag er ikke ferdig ennå: rekken lever fra i går
  while (fulldays[ymd(d)]) { n++; d = addDays(d, -1); }
  return n;
}

// ---------- Vår og høst ----------
function seasonStart(type, y) {
  const d = new Date(y, type === 'var' ? 4 : 9, 1);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);  // første lørdag
  if (type === 'host') d.setDate(d.getDate() + 7);       // andre lørdag i oktober
  return d;
}
function seasonItems(type, y) {
  return tasks.filter(t => t.g === type || t.g === 'sesong').map(t => ({ ...t, key: `s:${type}-${y}:${t.id}` }));
}
// Gir siste sesong som har startet, og neste som kommer.
function seasonInfo(type) {
  const now = today(), y = now.getFullYear();
  const cur = seasonStart(type, y) <= now ? y : y - 1;
  const next = seasonStart(type, y) > now ? y : y + 1;
  const items = seasonItems(type, cur);
  const id = `${type}-${cur}`;
  const complete = items.length > 0 && items.every(i => done[i.key]);
  const before = ymd(seasonStart(type, cur)) < installed;
  return { type, y: cur, id, items, complete, before, skipped: !!skipped[id], active: !before && !complete && !skipped[id], nextStart: seasonStart(type, next) };
}

// ---------- Storrengjøring ----------
const bigItems = () => byGroup('stor').map(t => ({ ...t, key: `b:${t.id}` }));

// ---------- Jul ----------
// «Denne julen»: fra 27. desember gjelder neste års jul.
function julAr() { const d = today(); return d.getMonth() === 11 && d.getDate() > 26 ? d.getFullYear() + 1 : d.getFullYear(); }
// cat: én kategori, eller alle kategoriene hvis den mangler.
const julItems = cat => julCats.filter(c => !cat || c.id === cat).flatMap(c => byGroup(c.id).map(t => ({ ...t, key: `j:${julAr()}:${t.id}` })));
const julCat = () => julCats.find(c => c.id === julFilter) || julCats[0] || null;

// ---------- Gaver ----------
const STATUS = { ide: '💡 Idé', kjopt: '🛍️ Kjøpt', pakket: '🎁 Pakket' };
const NEXT_STATUS = { ide: 'kjopt', kjopt: 'pakket', pakket: 'ide' };
const personById = id => people.find(p => p.id === id);
const giftsYear = (p, y = julAr()) => (p.gaver || []).filter(g => g.ar === y);
const wantsJul = p => (p.jul || []).includes(julAr());
// Status for julegaven: ingen gave kjøpt, kjøpt, eller alt kjøpt er pakket.
function julStatus(p) {
  const real = giftsYear(p).filter(g => g.status !== 'ide');
  if (!real.length) return giftsYear(p).length ? 'ide' : 'none';
  return real.every(g => g.status === 'pakket') ? 'pakket' : 'kjopt';
}
function julSummary() {
  const list = people.filter(wantsJul);
  const st = list.map(julStatus);
  return { total: list.length, bought: st.filter(s => s === 'kjopt' || s === 'pakket').length, wrapped: st.filter(s => s === 'pakket').length };
}

// Gaveforslag fra forslagsbanken (data.js) ut fra relasjon og beskrivelse.
function suggestGifts(p) {
  const txt = ' ' + `${p.rel || ''} ${p.om || ''}`.toLowerCase().replace(/[.,;:!?()«»"/]/g, ' ') + ' ';
  const hit = kw => new RegExp('(^|[^a-zæøåäöü0-9])' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(txt);
  const ages = [...txt.matchAll(/(\d{1,2})\s*(år|åring)/g)].map(m => +m[1]);
  const ageHit = navn => ages.some(a => GIFT_AGE.some(([lo, hi, n]) => n === navn && a >= lo && a <= hi));
  const scored = GIFT_BANK.map(c => ({ c, n: c.ord.filter(hit).length + (ageHit(c.navn) ? 2 : 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  // Annenhver fra hver gruppe, så forslagene blir varierte.
  const lists = scored.map(x => x.c.forslag.map(t => ({ t, why: x.c.navn })));
  const out = [];
  for (let i = 0; lists.some(l => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  if (out.length < 6) out.push(...GIFT_FALLBACK.map(t => ({ t, why: 'Passer for de fleste' })));
  const seen = new Set((p.gaver || []).map(g => g.t.toLowerCase()));
  return { list: out.filter(s => !seen.has(s.t.toLowerCase()) && seen.add(s.t.toLowerCase())), matched: scored.map(x => x.c.navn) };
}

// Ferdig tekst til Claude, for bedre og mer personlige forslag.
function claudePrompt(p) {
  const prev = (p.gaver || []).filter(g => g.ar < julAr() && g.status !== 'ide').map(g => `${g.t} (${g.ar})`);
  const ideas = giftsYear(p).map(g => g.t);
  return [
    `Jeg trenger gaveforslag til ${p.navn}${p.rel ? ` (${p.rel})` : ''}.`,
    `Om personen: ${p.om || '(ingen beskrivelse ennå)'}`,
    `Budsjett: ${p.budsjett || 'ikke bestemt'}`,
    prev.length ? `Gaver vi har gitt før: ${prev.join(', ')}` : '',
    ideas.length ? `Ideer vi allerede har i år: ${ideas.join(', ')}` : '',
    '',
    'Gi meg 10 konkrete og varierte gaveforslag som kan kjøpes i Norge, med en kort begrunnelse for hvert forslag. Svar på norsk.',
  ].filter((l, i) => l || i === 5).join('\n');
}

// ---------- Avkryssing og feiring ----------
function scopeKeys(scope) {
  if (scope === 'dag') return dayPlan(viewDate).flatMap(s => s.items.map(i => i.key));
  if (scope === 'stor') return bigItems().map(i => i.key);
  if (scope === 'jul') return julItems().map(i => i.key);
  if (scope.startsWith('jul:')) return julItems(scope.slice(4)).map(i => i.key);   // feiring når en kategori er ferdig
  if (scope.startsWith('s:')) { const [type, y] = scope.slice(2).split('-'); return seasonItems(type, +y).map(i => i.key); }
  return [];
}
const allDone = keys => keys.length > 0 && keys.every(k => done[k]);

function toggle(key, scope) {
  const before = allDone(scopeKeys(scope));
  const checking = !done[key];
  if (done[key]) delete done[key]; else done[key] = Date.now();
  saveDone(); syncSet(['done', key], done[key] || null);
  const after = allDone(scopeKeys(scope));
  if (scope === 'stor' && after) { bigLast = ymd(today()); save('ryddig.biglast', bigLast); syncSet(['biglast'], bigLast); }
  if (scope === 'dag' && ymd(viewDate) <= ymd(today())) {
    const dk = ymd(viewDate);
    if (after) fulldays[dk] = 1; else delete fulldays[dk];
    save('ryddig.fulldays', fulldays); syncSet(['fulldays', dk], after ? 1 : null);
  }
  // Ekstra beskjed i feiringen når rekken når 7, 14, 30 … dager.
  milestone = (scope === 'dag' && !before && after && ymd(viewDate) === ymd(today()) && MILESTONES.includes(streak())) ? streak() : 0;
  render();
  // Kosefilmen kommer når et gjøremål med ordet «bad» krysses av (f.eks. «Vaske bad»).
  const task = tasks.find(t => t.id === key.split(':').pop());
  // «badet» teller også (f.eks. «Vaske badet oppe»). kos: false = aldri (f.eks. «Bad» under støvsuging).
  const bath = checking && task && task.kos !== false && /(^|\s)bad(et)?(\s|$)/i.test(task.t);
  const finished = !before && after;
  // Storrengjøring = actionfilmen, Jul-fanen = julefilm, ellers en vanlig effekt.
  const kind = scope === 'stor' ? true : scope.startsWith('jul') ? 'jul' : false;
  if (bath) celebrate(finished ? kind : null, true);
  else if (finished) celebrate(kind);
}

// kind: true = actionfilmen (storrengjøring), 'cozy' = kosefilmen, 'jul' = julefilm (jul.js),
// null = ingen effekt, ellers en vanlig tilfeldig effekt.
// cozyFirst: vis kosefilmen først.
let celebrating = false;
let milestone = 0;
async function celebrate(kind = false, cozyFirst = false) {
  if (celebrating) return;
  celebrating = true;
  const m = milestone; milestone = 0;
  try {
    if (cozyFirst) await fxCozy();
    if (kind !== null) await (kind === 'cozy' ? fxCozy : kind === 'jul' ? pickJulEffect() : PICK(kind ? EPIC_EFFECTS : EFFECTS))();
  } catch (e) { console.error(e); }
  const jul = kind === 'jul';
  showMessage({ ...makeMessage(jul ? TXT_JUL : TXT), streak: m, btn: jul ? 'God jul! 🎅' : '' });
  celebrating = false;
}

// Lager en ny tekst som ikke har vært vist før. T = TXT (vanlig) eller TXT_JUL (jul og gaver).
function makeMessage(T = TXT) {
  const patterns = [
    () => `«Den som ${PICK(T.acts)}, ${PICK(T.cons)}.»`,
    () => `«${PICK(T.subj)} ${PICK(T.pred)}.»`,
    () => `«I dag ${PICK(T.did)}. I morgen ${PICK(T.tomorrow)}.»`,
  ];
  for (let i = 0; i < 50; i++) {
    const quote = PICK(patterns)();
    if (msgHistory.includes(quote)) continue;
    msgHistory.push(quote);
    if (msgHistory.length > 500) msgHistory = msgHistory.slice(-500);
    save('ryddig.msgs', msgHistory);
    return { emoji: PICK(T.emoji), quote, who: PICK(T.vise), closer: PICK(T.closer) };
  }
  return { emoji: '🐉', quote: '«Du har lest all visdommen i verden. Nå er det bare ryddigheten igjen.»', who: 'Mester Wu', closer: '' };
}

function showMessage(m) {
  const el = $('#msg');
  el.innerHTML = `<div class="msgcard">
    ${m.streak ? `<p class="streakmsg">🔥 ${m.streak} dager på rad med alt gjort! 🔥</p>` : ''}
    <div class="msgemoji">${m.emoji}</div>
    <p class="quote">${esc(m.quote)}</p>
    <p class="who">– ${esc(m.who)}</p>
    ${m.closer ? `<p class="closer">${esc(m.closer)}</p>` : ''}
    <button class="btn" data-act="closemsg">${esc(m.btn || 'Takk, mester 🙏')}</button>
  </div>`;
  el.style.display = 'flex';
}

// ---------- Visning ----------
function itemHtml(i, scope) {
  const on = !!done[i.key];
  return `<button class="item ${on ? 'done' : ''}" data-key="${esc(i.key)}" data-scope="${esc(scope)}">
    <span class="box">${on ? '✓' : ''}</span><span class="txt">${esc(i.t)}${i.sub ? `<small class="isub">${esc(i.sub)}</small>` : ''}</span></button>`;
}
function progress(keys) {
  const n = keys.filter(k => done[k]).length, tot = keys.length;
  return `<div class="prog"><div class="bar"><span style="width:${tot ? (n / tot) * 100 : 0}%"></span></div><div class="ptxt">${n} av ${tot} gjort</div></div>`;
}

function renderDay() {
  const d = viewDate, isToday = ymd(d) === ymd(today());
  const { w } = isoWeek(d);
  const helg = d.getDay() === 0 || d.getDay() === 6;
  const plan = dayPlan(d);
  const keys = plan.flatMap(s => s.items.map(i => i.key));
  const tags = [helg ? 'Helg' : 'Ukedag', `Uke ${w}`];
  if (helg && isH2(d)) tags.push('Annenhver helg');
  if (helg && isH3(d)) tags.push('Hver 3. helg');
  if (!helg && (d.getDay() === 2 || d.getDay() === 4)) tags.push('Tirsdag/torsdag-ekstra');
  const rekke = streak();
  if (isToday && rekke >= 2) tags.push(`🔥 ${rekke} dager på rad`);

  const seasons = ['var', 'host'].map(seasonInfo).filter(s => s.active);
  const banner = seasons.map(s => `<button class="banner" data-act="tab" data-tab="sesong">${s.type === 'var' ? '🌷 Vårfiksing' : '🍂 Høstfiksing'} pågår – ${s.items.filter(i => done[i.key]).length} av ${s.items.length} gjort ›</button>`).join('');

  return `
    <div class="daynav">
      <button class="nav" data-act="prev" aria-label="Forrige dag">‹</button>
      <div class="dtitle"><div class="dname">${isToday ? 'I dag' : cap(DAGER[d.getDay()])}</div><div class="dsub">${cap(fmt(d))}</div></div>
      <button class="nav" data-act="next" aria-label="Neste dag">›</button>
    </div>
    ${isToday ? '' : `<button class="link" data-act="today">Tilbake til i dag</button>`}
    <div class="tags">${tags.map(t => `<span>${t}</span>`).join('')}</div>
    ${banner}
    ${progress(keys)}
    ${allDone(keys) ? `<div class="alldone">🏆 Alt er gjort! <button class="link" data-act="party">Feire igjen</button></div>` : ''}
    ${plan.map(s => `<section class="card">${s.label ? `<h3>${esc(s.label)}</h3>` : ''}${s.items.map(i => itemHtml(i, 'dag')).join('')}</section>`).join('')}
    ${helg ? `<p class="hint">«Hver dag» krysses av både lørdag og søndag. Helgegjøremålene krysses av én gang for hele helgen.</p>` : weekendPreview(d)}`;
}

// Kort på hverdager: hva som kommer i helgen (bare til å se på, ikke krysse av).
function weekendPreview(d) {
  const sat = addDays(d, 6 - d.getDay()), sun = addDays(sat, 1);
  const items = [
    ...byGroup('helg').map(t => t.t),
    ...(isH2(sat) ? byGroup('helg2').map(t => t.t) : []),
    ...(isH3(sat) ? byGroup('helg3').map(t => t.t) : []),
    ...byGroup('sondag').map(t => `${t.t} (søndag)`),
  ];
  if (!items.length) return '';
  const when = sat.getMonth() === sun.getMonth()
    ? `${sat.getDate()}.–${sun.getDate()}. ${MND[sun.getMonth()]}`
    : `${sat.getDate()}. ${MND[sat.getMonth()]}–${sun.getDate()}. ${MND[sun.getMonth()]}`;
  return `<section class="card soon"><h3>Kommer i helgen (${when})</h3>
    <ul class="plist">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`;
}

function seasonCard(s) {
  const title = s.type === 'var' ? `🌷 Vår ${s.y}` : `🍂 Høst ${s.y}`;
  const keys = s.items.map(i => i.key);
  const nextTxt = `Neste ${s.type === 'var' ? 'vår' : 'høst'} starter ${fmt(s.nextStart)}.`;
  if (s.before) {
    return `<section class="card"><h3>${s.type === 'var' ? '🌷 Vår' : '🍂 Høst'}</h3><p class="muted">${nextTxt} Da dukker listen opp her og på forsiden.</p>
      <button class="link small" data-act="preview" data-type="${s.type}">Se hva som står på listen</button>
      ${previewOpen === s.type ? `<ul class="plist">${seasonItems(s.type, s.nextStart.getFullYear()).map(i => `<li>${esc(i.t)}</li>`).join('')}</ul>` : ''}</section>`;
  }
  if (!s.active) {
    return `<section class="card"><h3>${title}</h3><p class="muted">${s.skipped ? 'Hoppet over.' : 'Ferdig! 🎉'} ${nextTxt}</p>
      ${s.skipped ? `<button class="link" data-act="unskip" data-id="${s.id}">Angre hopp over</button>` : ''}</section>`;
  }
  return `<section class="card"><h3>${title}</h3><p class="muted">Startet ${fmt(seasonStart(s.type, s.y))}. Blir stående til alt er gjort.</p>
    ${progress(keys)}${s.items.map(i => itemHtml(i, 's:' + s.id)).join('')}
    <button class="link small" data-act="skip" data-id="${s.id}">Hopp over denne sesongen</button></section>`;
}
function renderSeason() {
  const ss = ['var', 'host'].map(seasonInfo).sort((a, b) => (b.active - a.active));
  return `<h2>🍂 Sesong</h2><p class="muted">Vår starter første lørdag i mai, høst andre lørdag i oktober. Listene blir liggende her til alt er gjort, selv om det tar flere uker.</p>${ss.map(seasonCard).join('')}`;
}

function renderBig() {
  const items = bigItems(), keys = items.map(i => i.key);
  const fin = allDone(keys);
  return `<div class="bighead"><div class="flex">💪</div><div class="sponge">🧽</div><div class="sweat">💦</div></div>
    <h2 class="center">Storrengjøring</h2><p class="muted center">Brett opp ermene. Nå tar vi i et tak!</p>
    ${progress(keys)}
    <section class="card">${withDel(items, i => itemHtml(i, 'stor'))}</section>
    ${bigLast ? `<p class="muted center">Sist fullført: ${fmt(new Date(bigLast + 'T00:00'))}</p>` : ''}
    ${fin ? `<button class="btn wide" data-act="bigreset">Start ny storrengjøring</button>` : ''}`;
}

// ---------- Jul-fanen ----------
function renderJul() {
  const y = julAr(), keys = julItems().map(i => i.key);
  const now = today(), eve = new Date(y, 11, 24);
  const days = Math.round((eve - now) / 86400000);
  const count = days > 1 ? `${days} dager til julaften` : days === 1 ? 'I morgen er det julaften!' : days === 0 ? 'I dag er det julaften! 🎅' : 'God jul! 🎄';
  const s = julSummary();
  const giftBanner = s.total
    ? `🎁 Julegaver: kjøpt til ${s.bought} av ${s.total}${s.wrapped ? `, ${s.wrapped} pakket` : ''} ›`
    : '🎁 Legg inn hvem dere skal gi julegaver til ›';
  return `<div class="julhead">🎄</div>
    <h2 class="center">Jul ${y}</h2><p class="muted center"><b>${count}</b></p>
    <button class="banner" data-act="tab" data-tab="gaver">${giftBanner}</button>
    <div class="chips">${julCats.map(c => {
      const k = julItems(c.id).map(i => i.key), n = k.filter(x => done[x]).length;
      return `<button class="chip ${c === julCat() ? 'on' : ''}" data-act="julcat" data-id="${esc(c.id)}">${c.ikon ? c.ikon + ' ' : ''}${esc(c.navn)} <span class="cnt">${n}/${k.length}</span></button>`;
    }).join('')}<button class="chip add" data-act="julnewcat" aria-label="Ny kategori">＋ Ny</button></div>
    ${julEdit === 'new' ? `<section class="card"><h3>Ny kategori</h3>
      <div class="erow add"><input placeholder="F.eks. Mat til julaften" data-newcat="1" aria-label="Navn på ny kategori"><button class="ib addb" data-act="julcatadd" aria-label="Lag kategori">＋</button></div>
      <button class="link small" data-act="juledit">Avbryt</button></section>` : ''}
    ${julCatHtml(julCat())}
    <p class="muted center small">Hele julen: ${keys.filter(k => done[k]).length} av ${keys.length} gjort${allDone(keys) ? ' 🏆' : ''}</p>
    <p class="hint">Avkrysningene gjelder denne julen. Neste år starter listene på nytt, med de samme punktene.</p>`;
}
// Én kategori i Jul-fanen: avkrysning, eller redigering (navn, punkter, flytt, slett).
function julCatHtml(c) {
  if (!c) return `<section class="card"><p class="muted">Ingen kategorier ennå. Trykk «＋ Ny» for å lage en.</p></section>`;
  const items = julItems(c.id), keys = items.map(i => i.key), pos = julCats.indexOf(c);
  if (julEdit === true) {
    return `<section class="card"><h3>Rediger kategorien</h3>
      <label class="fld">Navn<input data-catname="${esc(c.id)}" value="${esc(c.navn)}"></label>
      <div class="erow"><button class="btn ghost" data-act="julcatmove" data-d="-1" ${pos === 0 ? 'disabled' : ''}>‹ Flytt til venstre</button>
        <button class="btn ghost" data-act="julcatmove" data-d="1" ${pos === julCats.length - 1 ? 'disabled' : ''}>Flytt til høyre ›</button></div>
      <label class="wk big"><input type="checkbox" data-cathandel="${esc(c.id)}" ${c.handel ? 'checked' : ''}> Handleliste (deles inn etter hva varene skal brukes til, med knapper for butikkavdelinger)</label>
      ${c.handel ? '' : `<h3 style="margin-top:14px">Punkter</h3>
      ${withDel(byGroup(c.id), (t, i, arr) => editRow(t, i, arr, 'Punkt'))}
      <div class="erow add"><input placeholder="Nytt punkt …" data-new="${esc(c.id)}"><button class="ib addb" data-act="add" data-g="${esc(c.id)}" aria-label="Legg til">＋</button></div>`}
      </section>
      ${c.handel ? handelEditHtml(c) : ''}
      <button class="btn wide" data-act="juledit">Ferdig</button>
      <button class="link danger" data-act="julcatdel">Slett kategorien «${esc(c.navn)}»</button>`;
  }
  if (c.handel) return handelHtml(c, items, keys);
  return `<section class="card"><h3>${c.ikon ? c.ikon + ' ' : ''}${esc(c.navn)}</h3>
      ${progress(keys)}
      ${allDone(keys) ? `<div class="alldone">🏆 Alt her er gjort!</div>` : ''}
      ${items.length ? withDel(items, i => itemHtml(i, 'jul:' + c.id)) : '<p class="muted">Ingenting her ennå. Trykk «Rediger» for å legge til punkter.</p>'}
    </section>
    <button class="btn wide ghost" data-act="juledit">✏️ Rediger «${esc(c.navn)}»</button>`;
}
// Punkter med overskrift (del), f.eks. «🧹 Støvsuge oppe». Overskriften vises der den skifter.
// Punkter uten overskrift etter en overskrift havner under «Andre punkter».
function withDel(list, row) {
  let prev = '';
  return list.map((t, i, arr) => {
    const d = t.del || '';
    const head = d !== prev ? `<h4 class="delh">${esc(d || 'Andre punkter')}</h4>` : '';
    prev = d;
    return head + row(t, i, arr);
  }).join('');
}
function editRow(t, i, arr, label) {
  return `<div class="erow">
        <input value="${esc(t.t)}" data-edit="${t.id}" aria-label="${label}">
        <button class="ib" data-act="up" data-id="${t.id}" ${i === 0 ? 'disabled' : ''} aria-label="Flytt opp">↑</button>
        <button class="ib" data-act="down" data-id="${t.id}" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="Flytt ned">↓</button>
        <button class="ib del" data-act="del" data-id="${t.id}" aria-label="Slett">✕</button></div>`;
}

// ---------- Handleliste (inndeling + butikkavdeling) ----------
let avdFilter = 'alle';     // butikkavdelingen som vises
let hideBought = false;     // skjul det som er krysset av
let qTil = 'ribbe';         // inndelingen i «Legg til vare» (huskes mens appen er åpen)
const UTEN = { id: '', navn: 'Uten inndeling', ikon: '❔' };
const UTEN_AVD = { id: '', navn: 'Uten avdeling', ikon: '❔' };
const tilOf = t => handel.til.find(x => x.id === t.til) || UTEN;
const avdOf = t => handel.avd.find(x => x.id === t.avd) || UTEN_AVD;
// Inndelingene i rekkefølge, med «Uten inndeling» til slutt hvis noen varer mangler inndeling.
function tilGroups(items) {
  const list = [...handel.til];
  if (items.some(i => tilOf(i) === UTEN)) list.push(UTEN);
  return list.map(g => ({ g, items: items.filter(i => tilOf(i) === g) }));
}
function handelHtml(c, items, keys) {
  const avds = [...handel.avd, ...(items.some(i => avdOf(i) === UTEN_AVD) ? [UTEN_AVD] : [])];
  const cnt = list => `<span class="cnt">${list.filter(i => done[i.key]).length}/${list.length}</span>`;
  if (avdFilter !== 'alle' && !avds.some(a => a.id === avdFilter)) avdFilter = 'alle';
  const shown = items.filter(i => (avdFilter === 'alle' || avdOf(i).id === avdFilter) && !(hideBought && done[i.key]));
  const scope = 'jul:' + c.id;
  const groups = tilGroups(shown).filter(x => x.items.length);
  return `<section class="card"><h3>${c.ikon ? c.ikon + ' ' : ''}${esc(c.navn)}</h3>
      ${progress(keys)}
      ${allDone(keys) ? `<div class="alldone">🏆 Alt er kjøpt!</div>` : ''}
      <p class="muted small" style="margin:10px 2px 6px">I butikken: trykk på en avdeling for å se bare det som ligger der.</p>
      <div class="chips">
        <button class="chip ${avdFilter === 'alle' ? 'on' : ''}" data-act="avdf" data-id="alle">Alle ${cnt(items)}</button>
        ${avds.map(a => { const l = items.filter(i => avdOf(i) === a); return l.length ? `<button class="chip ${avdFilter === a.id ? 'on' : ''}" data-act="avdf" data-id="${esc(a.id)}">${a.ikon || ''} ${esc(a.navn)} ${cnt(l)}</button>` : ''; }).join('')}
      </div>
      <label class="wk" style="margin:10px 4px 0"><input type="checkbox" data-hidebought="1" ${hideBought ? 'checked' : ''}> Skjul det som er kjøpt</label>
    </section>
    ${items.some(i => i.mengde === 'ribbe') ? `<section class="card"><h3>🍖 Hvor mye ribbe?</h3>
      <div class="calc"><label>Antall personer<input type="number" inputmode="numeric" min="1" max="99" data-hcalc="pers" value="${esc(handel.pers || '')}" placeholder="F.eks. 6"></label>
        <span>×</span><label>Gram per person<input type="number" inputmode="numeric" min="100" max="1500" step="50" data-hcalc="gram" value="${esc(handel.gram || DEFAULT_HANDEL.gram)}"></label></div>
      <p class="calcres">${esc(ribbeTekst())}</p>
      <p class="muted small">Vanlig råd er 400–500 g rå ribbe per person. Vil dere ha rester til romjulen, kan dere regne litt mer.</p></section>` : ''}
    ${groups.length ? groups.map(({ g, items: l }) => `<section class="card"><h3>${g.ikon ? g.ikon + ' ' : ''}${esc(g.navn)}</h3>
      ${l.map(i => itemHtml({ ...i, sub: [i.mengde === 'ribbe' && handel.pers ? ribbeTekst() : '', avdFilter === 'alle' ? `${avdOf(i).ikon || ''} ${avdOf(i).navn}` : ''].filter(Boolean).join(' · ') }, scope)).join('')}</section>`).join('')
      : `<section class="card"><p class="muted">${items.length ? (hideBought ? 'Alt her er kjøpt. 🎉' : 'Ingen varer i denne avdelingen.') : 'Ingen varer ennå. Legg til under.'}</p></section>`}
    <section class="card"><h3>＋ Legg til vare</h3>
      <div class="erow add"><input placeholder="F.eks. Tyttebær …" data-qadd="1" aria-label="Ny vare"><button class="ib addb" data-act="qadd" aria-label="Legg til vare">＋</button></div>
      <div class="selrow"><select data-qtil="1" aria-label="Hva varen skal brukes til">${handel.til.map(o => `<option value="${esc(o.id)}" ${o.id === qTil ? 'selected' : ''}>${o.ikon || ''} ${esc(o.navn)}</option>`).join('')}</select></div>
      <p class="muted small">Appen gjetter butikkavdeling. Du kan endre den under ✏️ Rediger.</p></section>
    <button class="btn wide ghost" data-act="juledit">✏️ Rediger «${esc(c.navn)}»</button>`;
}
function handelEditHtml(c) {
  const items = byGroup(c.id);
  const sel = (t, kind, list, none) => `<select data-tsel="${kind}" data-id="${t.id}" aria-label="${kind === 'til' ? 'Inndeling' : 'Avdeling'}">
      ${list.map(o => `<option value="${esc(o.id)}" ${o.id === (t[kind] || '') ? 'selected' : ''}>${o.ikon || ''} ${esc(o.navn)}</option>`).join('')}
      ${list.some(o => o.id === (t[kind] || '')) ? '' : `<option value="" selected>${none}</option>`}</select>`;
  const listEdit = (kind, title, hint, ph) => `<section class="card"><h3>${title}</h3><p class="muted small">${hint}</p>
      ${handel[kind].map((o, i, arr) => `<div class="erow">
        <input value="${esc(o.navn)}" data-hname="${kind}:${esc(o.id)}" aria-label="Navn">
        <button class="ib" data-act="hmove" data-k="${kind}" data-id="${esc(o.id)}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Flytt opp">↑</button>
        <button class="ib" data-act="hmove" data-k="${kind}" data-id="${esc(o.id)}" data-d="1" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="Flytt ned">↓</button>
        <button class="ib del" data-act="hdel" data-k="${kind}" data-id="${esc(o.id)}" aria-label="Slett">✕</button></div>`).join('')}
      <div class="erow add"><input placeholder="${ph}" data-hnew="${kind}"><button class="ib addb" data-act="hadd" data-k="${kind}" aria-label="Legg til">＋</button></div></section>`;
  return tilGroups(items).map(({ g, items: l }) => `<section class="card"><h3>${g.ikon ? g.ikon + ' ' : ''}${esc(g.navn)}</h3>
      ${l.map((t, i, arr) => editRow(t, i, arr, 'Vare') + `<div class="selrow">${sel(t, 'til', handel.til, 'Uten inndeling')}${sel(t, 'avd', handel.avd, 'Uten avdeling')}</div>`).join('')}
      ${g === UTEN ? '' : `<div class="erow add"><input placeholder="Ny vare til ${esc(g.navn.toLowerCase())} …" data-new="${esc(c.id)}" data-til="${esc(g.id)}"><button class="ib addb" data-act="add" data-g="${esc(c.id)}" data-til="${esc(g.id)}" aria-label="Legg til">＋</button></div>`}
    </section>`).join('')
    + `<p class="hint">Appen gjetter butikkavdeling for nye varer. Er den feil, velger du riktig under varen.</p>`
    + listEdit('til', 'Inndelinger (hva varene brukes til)', 'Vises som overskrifter i lista.', 'Ny inndeling, f.eks. Pinnekjøtt …')
    + listEdit('avd', 'Butikkavdelinger', 'Vises som knapper du kan trykke på i butikken.', 'Ny avdeling, f.eks. Frysevarer …');
}

// ---------- Gaver-fanen ----------
function personRow(p) {
  const st = julStatus(p), n = giftsYear(p).length;
  const badge = !wantsJul(p) ? '' : st === 'none' ? '<span class="badge warn">Mangler gave</span>'
    : st === 'ide' ? `<span class="badge">💡 ${n} ${n === 1 ? 'idé' : 'ideer'}</span>` : `<span class="badge ok">${STATUS[st]}</span>`;
  return `<button class="prow" data-act="popen" data-id="${p.id}">
    <span class="pav">${esc((p.navn || '?').charAt(0).toUpperCase())}</span>
    <span class="pname"><b>${esc(p.navn)}</b>${p.rel ? `<small>${esc(p.rel)}</small>` : ''}</span>${badge}<span class="chev">›</span></button>`;
}
function renderGifts() {
  if (personOpen && personById(personOpen)) return renderPerson(personById(personOpen));
  const y = julAr(), s = julSummary();
  const list = (peopleFilter === 'jul' ? people.filter(wantsJul) : people).slice().sort((a, b) => a.navn.localeCompare(b.navn, 'no'));
  return `<h2>🎁 Gaver</h2>
    <p class="muted">Skriv inn hvem dere gir gaver til, og hva de liker. Trykk på en person for å få gaveforslag og skrive inn hva dere har kjøpt.</p>
    <section class="card"><h3>Julegaver ${y}</h3>
      ${s.total ? `<div class="prog"><div class="bar"><span style="width:${(s.bought / s.total) * 100}%"></span></div>
        <div class="ptxt">Kjøpt til ${s.bought} av ${s.total}${s.wrapped ? ` · ${s.wrapped} pakket` : ''}</div></div>`
        : '<p class="muted">Ingen er merket med julegave ennå. Åpne en person og huk av «Skal ha julegave».</p>'}
    </section>
    <div class="chips">
      <button class="chip ${peopleFilter === 'jul' ? 'on' : ''}" data-act="pfilter" data-f="jul">🎄 Julegave ${y} (${people.filter(wantsJul).length})</button>
      <button class="chip ${peopleFilter === 'alle' ? 'on' : ''}" data-act="pfilter" data-f="alle">Alle (${people.length})</button>
    </div>
    <section class="card">
      ${list.length ? list.map(personRow).join('') : `<p class="muted">${people.length ? 'Ingen her ennå. Velg «Alle» for å se alle personene.' : 'Ingen personer ennå. Skriv inn et navn under.'}</p>`}
      <div class="erow add"><input placeholder="Navn på ny person …" data-newperson="1" aria-label="Navn på ny person"><button class="ib addb" data-act="padd" aria-label="Legg til person">＋</button></div>
    </section>`;
}
function renderPerson(p) {
  const y = julAr();
  const now = giftsYear(p);
  const older = (p.gaver || []).filter(g => g.ar < y).sort((a, b) => b.ar - a.ar);
  let sug = '';
  if (sugOpen === p.id) {
    const { list, matched } = suggestGifts(p);
    const show = list.length ? Array.from({ length: Math.min(6, list.length) }, (_, i) => list[(sugOffset + i) % list.length]) : [];
    sug = `<p class="muted small">${matched.length ? `Fant stikkord om: <b>${esc(matched.join(', '))}</b>.` : 'Fant ingen stikkord i beskrivelsen, så dette er forslag som passer for de fleste. Skriv mer om hva personen liker for bedre forslag.'}</p>
      ${show.map(s => `<div class="sug"><span>${esc(s.t)}<small>${esc(s.why)}</small></span><button class="ib addb" data-act="gsug" data-t="${esc(s.t)}" aria-label="Legg til som idé">＋</button></div>`).join('')}
      ${list.length > 6 ? `<button class="link" data-act="gmore">🔄 Vis andre forslag</button>` : ''}`;
  }
  const prompt = claudeOpen === p.id ? claudePrompt(p) : '';
  const pk = p.liste && GIFT_PICKS[p.liste];
  let picks = '';
  if (pk) {
    const have = new Set((p.gaver || []).filter(g => g.ar === y).map(g => g.t.toLowerCase()));
    const kr = n => n.toLocaleString('no') + ' kr';
    picks = `<section class="card"><h3>🎯 Gaveforslag til ${esc(p.navn)}</h3>
      <div class="chips">${GIFT_KATS.map(([k, navn]) => `<button class="chip ${pickKat === k ? 'on' : ''}" data-act="pkat" data-k="${k}">${navn}</button>`).join('')}</div>
      ${pk.forslag.filter(f => f.kat === pickKat).sort((a, b) => (b.ny ? 1 : 0) - (a.ny ? 1 : 0)).map(f => `<div class="sug pick"><span><b>${esc(f.t)}</b>${f.ny ? ' <em class="nytt">Nytt</em>' : ''}<small>${esc(f.hvorfor)}</small>
        <small class="pmeta">${f.sjekket === false ? 'ca. ' : ''}${kr(f.pris)} · ${esc(f.butikk)}${f.url ? ` · <a href="${esc(f.url)}" target="_blank" rel="noopener">Se varen ↗</a>` : ''}</small></span>
        ${have.has(f.t.toLowerCase()) ? '<span class="picked" aria-label="Lagt til">✓</span>'
          : `<button class="ib addb" data-act="gpick" data-t="${esc(f.t)}" data-pris="${f.pris}" data-butikk="${esc(f.butikk)}" aria-label="Legg til som idé">＋</button>`}</div>`).join('')}
      <p class="muted small">Alt kan kjøpes i butikk. Prisene ble sjekket ${GIFT_PICKS_DATO} og kan ha endret seg. Trykk ＋ for å legge til som idé.</p>
    </section>`;
  }
  return `<button class="link back" data-act="pback">‹ Alle personer</button>
    <h2>${esc(p.navn)}</h2>
    <section class="card"><h3>Om ${esc(p.navn)}</h3>
      <label class="fld">Navn<input data-pf="navn" value="${esc(p.navn)}"></label>
      <label class="fld">Hvem er det for dere?<input data-pf="rel" value="${esc(p.rel || '')}" placeholder="F.eks. svigermor, kollega, nabo, venn"></label>
      <label class="fld">Hvem er de, og hva liker de?<textarea data-pf="om" rows="4" placeholder="F.eks. «45 år, elsker fotball og kaffe, går mye på tur og leser krim»">${esc(p.om || '')}</textarea></label>
      <label class="fld">Budsjett<input data-pf="budsjett" value="${esc(p.budsjett || '')}" placeholder="F.eks. 300 kr"></label>
      <label class="wk big"><input type="checkbox" data-pjul="1" ${wantsJul(p) ? 'checked' : ''}> Skal ha julegave ${y}</label>
    </section>
    <section class="card"><h3>Gaver ${y}</h3>
      ${now.length ? now.map(g => `<div class="grow"><span class="gtxt">${esc(g.t)}${g.butikk ? `<small>${g.pris ? `${g.pris.toLocaleString('no')} kr · ` : ''}${esc(g.butikk)}</small>` : ''}</span>
        <button class="stat s-${g.status}" data-act="gstat" data-g="${g.id}" aria-label="Bytt status">${STATUS[g.status]}</button>
        <button class="ib del" data-act="gdel" data-g="${g.id}" aria-label="Slett gave">✕</button></div>`).join('')
        : '<p class="muted">Ingen gaver eller ideer ennå.</p>'}
      <div class="erow add"><input placeholder="Ny gave eller idé …" data-newgift="1" aria-label="Ny gave eller idé"><button class="ib addb" data-act="gadd" aria-label="Legg til gave">＋</button></div>
      <p class="muted small">Trykk på statusen for å bytte: 💡 Idé → 🛍️ Kjøpt → 🎁 Pakket.</p>
    </section>
    ${picks}
    <section class="card"><h3>${pk ? 'Flere forslag' : 'Gaveforslag'}</h3>
      ${sug || '<p class="muted">Appen foreslår gaver ut fra det du har skrevet om personen.</p>'}
      <button class="btn" data-act="gsuggest">💡 ${sugOpen === p.id ? 'Oppdater forslag' : 'Finn forslag'}</button>
      <p class="muted" style="margin-top:14px">Vil du ha bedre og mer personlige forslag? Appen lager en ferdig tekst du kan lime inn i Claude.</p>
      <button class="btn" data-act="claude">✨ Spør Claude</button>
      ${prompt ? `<p class="muted small" id="claudemsg" style="margin-top:12px">Teksten under er kopiert. Åpne Claude, lim den inn og send. Teksten sendes ingen steder før du gjør det.</p>
        <textarea class="sync" readonly rows="7">${esc(prompt)}</textarea>
        <a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Åpne Claude ↗</a>` : ''}
    </section>
    ${older.length ? `<section class="card"><h3>Tidligere år</h3><ul class="plist">${older.map(g => `<li>${g.ar}: ${esc(g.t)} <span class="muted small">(${STATUS[g.status]})</span></li>`).join('')}</ul></section>` : ''}
    <button class="link danger" data-act="pdel">Slett ${esc(p.navn)}</button>`;
}

function renderMenu() {
  return `<h2>Meny</h2>
    <section class="card"><h3>🎉 Test feiringen</h3><p class="muted">Se en tilfeldig effekt og en ny visdomstekst.</p><button class="btn" data-act="party">Feir nå</button>
      <p class="muted" style="margin-top:14px">Storrengjøring-feiringen kommer bare når en storrengjøring er ferdig. Den varer i ca. 13 sekunder.</p>
      <button class="btn" data-act="epic">💪 Test storrengjøring-feiringen</button>
      <p class="muted" style="margin-top:14px">Kosefilmen kommer når noen krysser av et gjøremål med ordet «bad», for eksempel «Vaske bad».</p>
      <button class="btn" data-act="cozy" style="background:#c2577a">❤️ Se kosefilmen</button>
      <p class="muted" style="margin-top:14px">Julefilmene kommer når en liste i Jul-fanen er ferdig, og når en julegave blir kjøpt eller pakket. Det er ${JUL_EFFECTS.length} forskjellige.</p>
      <button class="btn" data-act="julfilm" style="background:#c92a2a">🎄 Se en julefilm</button></section>
    <section class="card"><h3>📆 Helgerytme</h3>
      <p class="muted">Annenhver helg: neste gang er <b>${fmt(nextWeekend(isH2))}</b>.<br>
      Hver tredje helg: neste gang er <b>${fmt(nextWeekend(isH3))}</b>.</p>
      <button class="btn" data-act="shift" data-k="h2">Flytt «annenhver» én helg</button>
      <button class="btn" data-act="shift" data-k="h3" style="margin-top:8px">Flytt «hver tredje» én helg</button></section>
    <section class="card"><h3>💾 Sikkerhetskopi</h3>
      <p class="muted">Alt i appen ligger bare på denne telefonen. Lag en sikkerhetskopi av og til, og lagre fila i Filer, iCloud, Google Disk eller send den til deg selv. Da kan du hente alt tilbake på en ny telefon.</p>
      <p class="muted">Sist laget: <b>${lastBackup ? fmt(new Date(lastBackup + 'T00:00')) : 'aldri'}</b></p>
      <button class="btn" data-act="export">Lag sikkerhetskopi</button>
      <button class="btn" data-act="import" style="margin-top:8px">Hent sikkerhetskopi</button>
      <input type="file" id="importfile" accept=".json,application/json" hidden></section>
    ${typeof Sync !== 'undefined' ? Sync.menuHtml() : ''}
    <h2>Rediger gjøremål</h2><p class="muted">Endringene lagres med en gang og gjelder framover.</p>
    ${GROUPS.filter(g => !g.jul).map(groupEditHtml).join('')}
    <p class="muted">Julelista redigeres i Jul-fanen.</p>
    <button class="link danger" data-act="reset">Tilbakestill alle gjøremål til standard</button>`;
}
// Redigering av én gruppe (brukes i Meny og i Jul-fanen).
function groupEditHtml(g) {
  return `<section class="card"><h3>${esc(g.navn)}</h3><p class="muted small">${esc(g.regel)}</p>
      ${withDel(byGroup(g.id), (t, i, arr) => `<div class="erow">
        <input value="${esc(t.t)}" data-edit="${t.id}" aria-label="Gjøremål">
        <button class="ib" data-act="up" data-id="${t.id}" ${i === 0 ? 'disabled' : ''} aria-label="Flytt opp">↑</button>
        <button class="ib" data-act="down" data-id="${t.id}" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="Flytt ned">↓</button>
        <button class="ib del" data-act="del" data-id="${t.id}" aria-label="Slett">✕</button></div>
        ${g.id === 'ukedag' ? `<label class="wk"><input type="checkbox" data-wk="${t.id}" ${t.kunUkedag ? 'checked' : ''}> Bare mandag–fredag</label>` : ''}`)}
      <div class="erow add"><input placeholder="${g.jul ? 'Nytt punkt …' : 'Nytt gjøremål …'}" data-new="${g.id}"><button class="ib addb" data-act="add" data-g="${g.id}" aria-label="Legg til">＋</button></div>
    </section>`;
}

// ---------- Felles liste: det som deles ----------
function localState() {
  return { tasks, done, fulldays, skipped, rytme, biglast: bigLast, installed, people, julcats: julCats, handel, julinit: true, handelinit: true, ribbeinit: true, gaveinit: true, bordinit: true, pyntinit: true, vaskinit: true, storinit: true, ver: load('ryddig.ver', 1) };
}
// Tar imot den felles listen (fra den andre telefonen) og viser den.
function applyRemote(r) {
  // Julekategoriene. Mangler de i den felles listen (laget før kategoriene fantes), sendes de herfra.
  if (Array.isArray(r.julcats)) { julCats = r.julcats; save('ryddig.julcats', julCats); }
  else syncSet(['julcats'], julCats);
  if (r.handel && Array.isArray(r.handel.til) && Array.isArray(r.handel.avd)) { handel = r.handel; save('ryddig.handel', handel); }
  else syncSet(['handel'], handel);
  if (Array.isArray(r.tasks)) {
    tasks = r.tasks;
    // Felles liste laget før julelista fantes: legg den til én gang, og del den.
    if (!r.julinit) { if (!hasJulTasks()) addJulDefaults(); syncSet(['tasks'], tasks); syncSet(['julinit'], true); }
    // Felles liste med den gamle «Må fikses»-lista: fordel den og del resultatet.
    if (migrateJulfiks()) syncSet(['tasks'], tasks);
    // Felles liste fra før handlelista fikk inndeling og avdeling: oppdater én gang, og del det.
    if (!r.handelinit) { if (migrateHandel()) { save('ryddig.julcats', julCats); syncSet(['tasks'], tasks); syncSet(['julcats'], julCats); } syncSet(['handelinit'], true); }
    // Felles liste fra før ribbelista: bytt innkjøpslista én gang, og del det.
    if (!r.ribbeinit) { if (migrateRibbe()) syncSet(['tasks'], tasks); syncSet(['ribbeinit'], true); }
    // Felles liste fra før «Borddekorasjoner»: nytt navn og nye punkter én gang, og del det.
    if (!r.bordinit) { if (migrateBord()) { save('ryddig.julcats', julCats); syncSet(['tasks'], tasks); syncSet(['julcats'], julCats); } syncSet(['bordinit'], true); }
    // Felles liste fra før «Pynte huset» og juletreet ble fjernet: fjern dem én gang, og del det.
    if (!r.pyntinit) { if (removeHusPynt()) syncSet(['tasks'], tasks); syncSet(['pyntinit'], true); }
    // Felles liste fra før den nye «Rydde og vaske»-lista: legg den inn én gang, og del det.
    if (!r.vaskinit) { if (migrateJulvask()) syncSet(['tasks'], tasks); syncSet(['vaskinit'], true); }
    // Felles liste fra før storrengjøringen fikk julevask-punktene: bytt én gang, og del det.
    if (!r.storinit) { if (migrateStor()) syncSet(['tasks'], tasks); syncSet(['storinit'], true); }
    save('ryddig.tasks', tasks);
  }
  // Gaver deles også. Mangler de i den felles listen (laget før gavene fantes), sendes de herfra.
  if (Array.isArray(r.people)) {
    people = r.people;
    // Felles liste fra før de håndplukkede gaveforslagene: legg inn personene én gang, og del det.
    if (!r.gaveinit) { if (seedPeople()) syncSet(['people'], people); syncSet(['gaveinit'], true); }
    if (updatePickOm()) syncSet(['people'], people);
    save('ryddig.people', people);
  }
  else { if (people.length) syncSet(['people'], people); if (!r.gaveinit) syncSet(['gaveinit'], true); }
  done = r.done || {}; saveDone();
  fulldays = r.fulldays || {}; save('ryddig.fulldays', fulldays);
  skipped = r.skipped || {}; save('ryddig.skipped', skipped);
  if (r.rytme) { rytme = r.rytme; save('ryddig.rytme', rytme); }
  bigLast = r.biglast || null; save('ryddig.biglast', bigLast);
  if (r.installed && r.installed < installed) { installed = r.installed; save('ryddig.installed', installed); }
  safeRender();
}
// Tegner ikke på nytt mens noen skriver i et felt (da ville teksten forsvunnet).
let renderLater = false;
function safeRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && $('#main').contains(a)) { renderLater = true; return; }
  render();
}
document.addEventListener('focusout', () => { if (renderLater) setTimeout(() => { if (renderLater) { renderLater = false; safeRender(); } }, 50); });

// ---------- Sikkerhetskopi ----------
// Alt appen lagrer har navn som begynner på «ryddig.». Det samles i én fil.
let lastBackup = load('ryddig.lastbackup', null);
async function exportBackup() {
  const data = { app: 'ryddig', laget: new Date().toISOString(), data: {} };
  // Oppsettet for felles liste tas ikke med (det limes inn på hver telefon).
  const skip = ['ryddig.lastbackup', 'ryddig.sync', 'ryddig.syncpushall'];
  for (const k of Object.keys(localStorage)) if (k.startsWith('ryddig.') && !skip.includes(k)) data.data[k] = localStorage.getItem(k);
  const name = `todo-sikkerhetskopi-${ymd(today())}.json`;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const mark = () => { lastBackup = ymd(today()); save('ryddig.lastbackup', lastBackup); render(); };
  // På telefonen: åpne «Del»-menyen, så fila kan lagres i Filer eller sendes.
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'To-do – sikkerhetskopi' }); mark(); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  mark();
  // Ellers (PC): last ned fila.
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function importBackup(f) {
  let obj;
  try { obj = JSON.parse(await f.text()); } catch { obj = null; }
  const ok = obj && obj.app === 'ryddig' && obj.data && typeof obj.data === 'object' &&
    Object.entries(obj.data).every(([k, v]) => k.startsWith('ryddig.') && typeof v === 'string') &&
    (() => { try { return Array.isArray(JSON.parse(obj.data['ryddig.tasks'])); } catch { return false; } })();
  if (!ok) { alert('Denne fila er ikke en sikkerhetskopi fra To-do (Ryddig).'); return; }
  const when = obj.laget ? fmt(new Date(obj.laget)) : 'ukjent dato';
  const shared = typeof Sync !== 'undefined' && Sync.on();
  if (!confirm(`Hente sikkerhetskopien fra ${when}?\n\nDet som ligger i appen nå, blir erstattet.` +
    (shared ? '\n\nFelles liste er på, så det blir også erstattet på den andre telefonen.' : ''))) return;
  for (const k of Object.keys(localStorage)) if (k.startsWith('ryddig.') && k !== 'ryddig.sync') localStorage.removeItem(k);
  for (const [k, v] of Object.entries(obj.data)) if (k !== 'ryddig.sync') localStorage.setItem(k, v);
  if (obj.laget) save('ryddig.lastbackup', ymd(new Date(obj.laget)));
  if (shared) save(Sync.PUSH_ALL, true);   // send alt herfra når appen starter igjen
  alert('Ferdig! Sikkerhetskopien er hentet.');
  location.reload();
}

function render() {
  const views = { dag: renderDay, sesong: renderSeason, stor: renderBig, gaver: renderGifts, jul: renderJul, meny: renderMenu };
  $('#main').innerHTML = views[tab]();
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const active = ['var', 'host'].map(seasonInfo).filter(s => s.active).length;
  $('#sbadge').style.display = active ? 'block' : 'none';
}

// ---------- Klikk ----------
document.addEventListener('click', e => {
  // Trykk under en feiring hopper over den (og krysser ikke av noe ved et uhell).
  if (celebrating && $('#fx').style.display === 'block') { window.fxSkip = true; return; }
  const it = e.target.closest('.item');
  if (it) return toggle(it.dataset.key, it.dataset.scope);
  const b = e.target.closest('[data-act], .tab');
  if (!b) return;
  if (b.classList.contains('tab') || b.dataset.act === 'tab') {
    tab = b.dataset.tab; if (tab === 'dag') viewDate = today();
    personOpen = null; julEdit = false; render(); scrollTo(0, 0); return;
  }
  const id = b.dataset.id;
  const idx = () => tasks.findIndex(t => t.id === id);
  const p = personById(personOpen);
  const gift = () => p && (p.gaver || []).find(g => g.id === b.dataset.g);
  switch (b.dataset.act) {
    // Jul
    case 'juledit': julEdit = !julEdit; break;
    case 'julcat': julFilter = id; julEdit = false; break;
    case 'julnewcat': julEdit = 'new'; render(); { const i = document.querySelector('[data-newcat]'); if (i) i.focus(); } return;
    case 'julcatadd': {
      const inp = document.querySelector('[data-newcat]');
      const navn = inp.value.trim(); if (!navn) return;
      const c = { id: 'jc' + Date.now().toString(36), navn };
      julCats.push(c); saveJulCats(); julFilter = c.id; julEdit = true; break;   // rett til redigering, så punkter kan legges inn
    }
    case 'julcatmove': {
      const c = julCat(), i = julCats.indexOf(c), j = i + +b.dataset.d;
      if (!c || j < 0 || j >= julCats.length) return;
      [julCats[i], julCats[j]] = [julCats[j], julCats[i]]; saveJulCats(); break;
    }
    case 'julcatdel': {
      const c = julCat(); if (!c) return;
      const n = byGroup(c.id).length;
      if (!confirm(`Slette kategorien «${c.navn}»${n ? ` og de ${n} punktene i den` : ''}?`)) return;
      julCats = julCats.filter(x => x !== c); saveJulCats();
      if (n) { tasks = tasks.filter(t => t.g !== c.id); saveTasks(); }
      julFilter = null; julEdit = false; break;
    }
    // Gaver
    case 'pfilter': peopleFilter = b.dataset.f; break;
    case 'popen': personOpen = id; sugOpen = null; claudeOpen = null; sugOffset = 0; render(); scrollTo(0, 0); return;
    case 'pback': personOpen = null; render(); scrollTo(0, 0); return;
    case 'padd': {
      const inp = document.querySelector('[data-newperson]');
      const navn = inp.value.trim(); if (!navn) return;
      const np = { id: 'p' + Date.now().toString(36), navn, rel: '', om: '', budsjett: '', jul: peopleFilter === 'jul' ? [julAr()] : [], gaver: [] };
      people.push(np); savePeople();
      personOpen = np.id; sugOpen = null; claudeOpen = null; render(); scrollTo(0, 0); return;
    }
    case 'pdel':
      if (!p || !confirm(`Slette ${p.navn} og alle gavene til ${p.navn}?`)) return;
      people = people.filter(x => x !== p); savePeople(); personOpen = null; break;
    case 'gadd': {
      const inp = document.querySelector('[data-newgift]');
      const t = inp.value.trim(); if (!p || !t) return;
      (p.gaver = p.gaver || []).push({ id: 'g' + Date.now().toString(36), t, ar: julAr(), status: 'ide' }); savePeople(); break;
    }
    case 'gsug':
      if (!p) return;
      (p.gaver = p.gaver || []).push({ id: 'g' + Date.now().toString(36), t: b.dataset.t, ar: julAr(), status: 'ide' }); savePeople(); break;
    case 'gstat': {
      const g = gift(); if (!g) return; g.status = NEXT_STATUS[g.status] || 'ide'; savePeople();
      // Julefilm når en gave blir kjøpt eller pakket.
      if (g.status === 'kjopt' || g.status === 'pakket') { render(); celebrate('jul'); return; }
      break;
    }
    case 'gdel': { const g = gift(); if (!g || !confirm(`Slette «${g.t}»?`)) return; p.gaver = p.gaver.filter(x => x !== g); savePeople(); break; }
    case 'gsuggest': if (!p) return; if (sugOpen === p.id) sugOffset = 0; sugOpen = p.id; break;
    case 'gmore': sugOffset += 6; break;
    case 'pkat': pickKat = b.dataset.k; break;
    case 'gpick':
      if (!p) return;
      (p.gaver = p.gaver || []).push({ id: 'g' + Date.now().toString(36), t: b.dataset.t, ar: julAr(), status: 'ide', pris: +b.dataset.pris || null, butikk: b.dataset.butikk || '' });
      savePeople(); break;
    case 'claude': {
      if (!p) return;
      claudeOpen = p.id;
      const txt = claudePrompt(p);
      render();
      const failed = () => { const m = $('#claudemsg'); if (m) m.textContent = 'Kopier teksten under (hold fingeren på den → Kopier), åpne Claude og lim den inn.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(failed); else failed();
      return;
    }
    case 'prev': viewDate = addDays(viewDate, -1); break;
    case 'next': viewDate = addDays(viewDate, 1); break;
    case 'today': viewDate = today(); break;
    case 'party': celebrate(); return;
    case 'epic': celebrate(true); return;
    case 'cozy': celebrate('cozy'); return;
    case 'julfilm': celebrate('jul'); return;
    case 'export': exportBackup(); return;
    case 'import': $('#importfile').click(); return;
    case 'closemsg': $('#msg').style.display = 'none'; return;
    case 'skip': if (!confirm('Hoppe over denne sesongen? Listen forsvinner til neste gang.')) return; skipped[id] = true; save('ryddig.skipped', skipped); syncSet(['skipped', id], true); break;
    case 'shift': { const k = b.dataset.k, n = k === 'h2' ? 2 : 3; rytme[k] = (rytme[k] + n - 1) % n; save('ryddig.rytme', rytme); syncSet(['rytme'], rytme); break; }
    case 'preview': previewOpen = previewOpen === b.dataset.type ? null : b.dataset.type; break;
    case 'unskip': delete skipped[id]; save('ryddig.skipped', skipped); syncSet(['skipped', id], null); break;
    case 'bigreset': bigItems().forEach(i => { delete done[i.key]; syncSet(['done', i.key], null); }); saveDone(); break;
    case 'up': case 'down': {
      const i = idx(), t = tasks[i];
      // Samme gruppe (og i handlelister samme inndeling).
      const same = tasks.map((x, j) => [x, j]).filter(([x]) => x.g === t.g && (x.til || '') === (t.til || '') && (x.del || '') === (t.del || '')).map(([, j]) => j);
      const pos = same.indexOf(i), j = same[pos + (b.dataset.act === 'up' ? -1 : 1)];
      if (j == null) return;
      [tasks[i], tasks[j]] = [tasks[j], tasks[i]]; saveTasks(); break;
    }
    case 'del': { const t = tasks[idx()]; if (!confirm(`Slette «${t.t}»?`)) return; tasks.splice(idx(), 1); saveTasks(); break; }
    case 'add': {
      const til = b.dataset.til;   // handleliste: inndelingen varen legges i
      const inp = document.querySelector(`[data-new="${b.dataset.g}"]` + (til != null ? `[data-til="${til}"]` : ''));
      const txt = inp.value.trim(); if (!txt) return;
      const nt = { id: 'u' + Date.now().toString(36), g: b.dataset.g, t: txt };
      if (til != null) { nt.til = til; nt.avd = guessAvd(txt); }
      tasks.push(nt); saveTasks(); break;
    }
    // Handleliste
    case 'avdf': avdFilter = id; break;
    case 'qadd': {
      const c = julCat(), inp = document.querySelector('[data-qadd]'), sel = document.querySelector('[data-qtil]');
      const txt = inp.value.trim(); if (!c || !txt) return;
      qTil = sel ? sel.value : qTil;
      tasks.push({ id: 'u' + Date.now().toString(36), g: c.id, t: txt, til: qTil, avd: guessAvd(txt) }); saveTasks();
      render(); { const i = document.querySelector('[data-qadd]'); if (i) i.focus(); }   // klar for neste vare
      return;
    }
    case 'hadd': {
      const k = b.dataset.k, inp = document.querySelector(`[data-hnew="${k}"]`);
      const navn = inp.value.trim(); if (!navn) return;
      handel[k].push({ id: 'h' + Date.now().toString(36), navn }); saveHandel(); break;
    }
    case 'hmove': {
      const list = handel[b.dataset.k], i = list.findIndex(o => o.id === id), j = i + +b.dataset.d;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]]; saveHandel(); break;
    }
    case 'hdel': {
      const k = b.dataset.k, o = handel[k].find(x => x.id === id); if (!o) return;
      const used = tasks.filter(t => t[k] === id);
      if (!confirm(`Slette «${o.navn}»?` + (used.length ? `\n\nDe ${used.length} varene i den blir liggende under «${k === 'til' ? 'Uten inndeling' : 'Uten avdeling'}».` : ''))) return;
      handel[k] = handel[k].filter(x => x !== o); saveHandel();
      if (used.length) { used.forEach(t => { t[k] = ''; }); saveTasks(); }
      if (avdFilter === id) avdFilter = 'alle';
      break;
    }
    case 'reset':
      if (!confirm('Tilbakestille alle gjøremål til standardlisten? Egne endringer forsvinner.')) return;
      tasks = DEFAULT_TASKS.map(t => ({ ...t })); saveTasks();
      julCats = DEFAULT_JUL_CATS.map(c => ({ ...c })); saveJulCats(); julFilter = null;
      handel = JSON.parse(JSON.stringify(DEFAULT_HANDEL)); saveHandel(); avdFilter = 'alle'; break;
    default: return;
  }
  render();
});
document.addEventListener('change', e => {
  if (e.target.id === 'importfile') { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); return; }
  // Handleliste: velge inndeling/avdeling for en vare, gi nytt navn, slå av/på, skjule kjøpte.
  const ds = e.target.dataset;
  if (ds.tsel) { const t = tasks.find(x => x.id === ds.id); if (t) { t[ds.tsel] = e.target.value; saveTasks(); } render(); return; }
  if (ds.hname) {
    const [k, id] = ds.hname.split(':'), o = handel[k].find(x => x.id === id), v = e.target.value.trim();
    if (o && v) { o.navn = v; saveHandel(); } else if (o) e.target.value = o.navn;
    return;   // tegnes ikke på nytt, så fingeren kan gå rett til neste felt
  }
  if (ds.cathandel) {
    const c = julCats.find(x => x.id === ds.cathandel); if (!c) return;
    c.handel = e.target.checked; saveJulCats();
    // Varer uten inndeling havner under «Uten inndeling», og avdeling gjettes.
    if (c.handel) { byGroup(c.id).forEach(t => { if (t.avd == null) t.avd = guessAvd(t.t); }); saveTasks(); }
    render(); return;
  }
  if (ds.hidebought) { hideBought = e.target.checked; render(); return; }
  if (ds.qtil) { qTil = e.target.value; return; }
  if (ds.hcalc) { readCalc(e.target); saveHandel(); safeRender(); return; }
  // Nytt navn på en julekategori.
  if (e.target.dataset.catname) {
    const c = julCats.find(x => x.id === e.target.dataset.catname), v = e.target.value.trim();
    if (c && v) { c.navn = v; saveJulCats(); }
    render(); return;
  }
  // Gaver: felt om personen lagres når man går ut av feltet.
  const p = personById(personOpen);
  if (p && e.target.dataset.pf) {
    const f = e.target.dataset.pf, v = e.target.value.trim();
    if (f === 'navn' && !v) { e.target.value = p.navn; return; }
    p[f] = v; savePeople();
    if (f === 'navn') { const h = $('#main h2'); if (h) h.textContent = v; }
    return;
  }
  if (p && e.target.dataset.pjul) {
    const y = julAr(), list = (p.jul || []).filter(x => x !== y);
    p.jul = e.target.checked ? [...list, y] : list; savePeople();
    return;
  }
  if (e.target.dataset.wk) {
    const t = tasks.find(x => x.id === e.target.dataset.wk);
    if (t) { t.kunUkedag = e.target.checked; saveTasks(); }
    return;
  }
  const id = e.target.dataset.edit;
  if (!id) return;
  const t = tasks.find(x => x.id === id), v = e.target.value.trim();
  if (t && v) { t.t = v; saveTasks(); } else render();
});
// Ribbe-utregningen: oppdateres mens man skriver, lagres når man går ut av feltet.
function readCalc(el) {
  const v = parseInt(el.value, 10);
  if (el.dataset.hcalc === 'pers') handel.pers = v > 0 && v < 100 ? v : null;
  else handel.gram = v >= 50 && v <= 2000 ? v : DEFAULT_HANDEL.gram;
}
document.addEventListener('input', e => {
  if (!e.target.dataset.hcalc) return;
  readCalc(e.target);
  const r = $('.calcres'); if (r) r.textContent = ribbeTekst();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.dataset.new) document.querySelector(`[data-act="add"][data-g="${e.target.dataset.new}"]` + (e.target.dataset.til != null ? `[data-til="${e.target.dataset.til}"]` : '')).click();
  if (e.target.dataset.hnew) document.querySelector(`[data-act="hadd"][data-k="${e.target.dataset.hnew}"]`).click();
  if (e.target.dataset.newperson) document.querySelector('[data-act="padd"]').click();
  if (e.target.dataset.newgift) document.querySelector('[data-act="gadd"]').click();
  if (e.target.dataset.newcat) document.querySelector('[data-act="julcatadd"]').click();
  if (e.target.dataset.qadd) document.querySelector('[data-act="qadd"]').click();
  if (e.target.dataset.hcalc) e.target.blur();
});

// Oppdater når appen åpnes igjen en ny dag.
let lastDay = ymd(today());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ymd(today()) !== lastDay) { lastDay = ymd(today()); viewDate = today(); render(); }
});

// Rydd bort gamle avkrysninger for dager og helger (eldre enn 60 dager).
const cutoff = Date.now() - 60 * 86400000;
for (const k of Object.keys(done)) if ((k.startsWith('d:') || k.startsWith('w:')) && done[k] < cutoff) delete done[k];
saveDone();

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
