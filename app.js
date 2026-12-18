// Ryddig – logikken i appen. Alt lagres lokalt på telefonen.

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
const saveDone = () => save('ryddig.done', done);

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

// ---------- Avkryssing og feiring ----------
function scopeKeys(scope) {
  if (scope === 'dag') return dayPlan(viewDate).flatMap(s => s.items.map(i => i.key));
  if (scope === 'stor') return bigItems().map(i => i.key);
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
  const bath = checking && task && /(^|\s)bad(\s|$)/i.test(task.t);
  const finished = !before && after;
  if (bath) celebrate(finished ? (scope === 'stor') : null, true);
  else if (finished) celebrate(scope === 'stor');
}

// kind: true = actionfilmen (storrengjøring), 'cozy' = kosefilmen, null = ingen effekt, ellers en vanlig tilfeldig effekt.
// cozyFirst: vis kosefilmen først.
let celebrating = false;
let milestone = 0;
async function celebrate(kind = false, cozyFirst = false) {
  if (celebrating) return;
  celebrating = true;
  const m = milestone; milestone = 0;
  try {
    if (cozyFirst) await fxCozy();
    if (kind !== null) await (kind === 'cozy' ? fxCozy : PICK(kind ? EPIC_EFFECTS : EFFECTS))();
  } catch (e) { console.error(e); }
  showMessage({ ...makeMessage(), streak: m });
  celebrating = false;
}

// Lager en ny tekst som ikke har vært vist før.
function makeMessage() {
  const T = TXT;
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
    <button class="btn" data-act="closemsg">Takk, mester 🙏</button>
  </div>`;
  el.style.display = 'flex';
}

// ---------- Visning ----------
function itemHtml(i, scope) {
  const on = !!done[i.key];
  return `<button class="item ${on ? 'done' : ''}" data-key="${esc(i.key)}" data-scope="${esc(scope)}">
    <span class="box">${on ? '✓' : ''}</span><span class="txt">${esc(i.t)}</span></button>`;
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
  return `<h2>Vår og høst</h2><p class="muted">Vår starter første lørdag i mai, høst andre lørdag i oktober. Listene blir liggende her til alt er gjort, selv om det tar flere uker.</p>${ss.map(seasonCard).join('')}`;
}

function renderBig() {
  const items = bigItems(), keys = items.map(i => i.key);
  const fin = allDone(keys);
  return `<div class="bighead"><div class="flex">💪</div><div class="sponge">🧽</div><div class="sweat">💦</div></div>
    <h2 class="center">Storrengjøring</h2><p class="muted center">Brett opp ermene. Nå tar vi i et tak!</p>
    ${progress(keys)}
    <section class="card">${items.map(i => itemHtml(i, 'stor')).join('')}</section>
    ${bigLast ? `<p class="muted center">Sist fullført: ${fmt(new Date(bigLast + 'T00:00'))}</p>` : ''}
    ${fin ? `<button class="btn wide" data-act="bigreset">Start ny storrengjøring</button>` : ''}`;
}

function renderMenu() {
  return `<h2>Meny</h2>
    <section class="card"><h3>🎉 Test feiringen</h3><p class="muted">Se en tilfeldig effekt og en ny visdomstekst.</p><button class="btn" data-act="party">Feir nå</button>
      <p class="muted" style="margin-top:14px">Storrengjøring-feiringen kommer bare når en storrengjøring er ferdig. Den varer i ca. 13 sekunder.</p>
      <button class="btn" data-act="epic">💪 Test storrengjøring-feiringen</button>
      <p class="muted" style="margin-top:14px">Kosefilmen kommer når noen krysser av et gjøremål med ordet «bad», for eksempel «Vaske bad».</p>
      <button class="btn" data-act="cozy" style="background:#c2577a">❤️ Se kosefilmen</button></section>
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
    ${GROUPS.map(g => `<section class="card"><h3>${esc(g.navn)}</h3><p class="muted small">${esc(g.regel)}</p>
      ${byGroup(g.id).map((t, i, arr) => `<div class="erow">
        <input value="${esc(t.t)}" data-edit="${t.id}" aria-label="Gjøremål">
        <button class="ib" data-act="up" data-id="${t.id}" ${i === 0 ? 'disabled' : ''} aria-label="Flytt opp">↑</button>
        <button class="ib" data-act="down" data-id="${t.id}" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="Flytt ned">↓</button>
        <button class="ib del" data-act="del" data-id="${t.id}" aria-label="Slett">✕</button></div>
        ${g.id === 'ukedag' ? `<label class="wk"><input type="checkbox" data-wk="${t.id}" ${t.kunUkedag ? 'checked' : ''}> Bare mandag–fredag</label>` : ''}`).join('')}
      <div class="erow add"><input placeholder="Nytt gjøremål …" data-new="${g.id}"><button class="ib addb" data-act="add" data-g="${g.id}" aria-label="Legg til">＋</button></div>
    </section>`).join('')}
    <button class="link danger" data-act="reset">Tilbakestill alle gjøremål til standard</button>`;
}

// ---------- Felles liste: det som deles ----------
function localState() {
  return { tasks, done, fulldays, skipped, rytme, biglast: bigLast, installed, ver: load('ryddig.ver', 1) };
}
// Tar imot den felles listen (fra den andre telefonen) og viser den.
function applyRemote(r) {
  if (Array.isArray(r.tasks)) { tasks = r.tasks; save('ryddig.tasks', tasks); }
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
  const name = `ryddig-sikkerhetskopi-${ymd(today())}.json`;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const mark = () => { lastBackup = ymd(today()); save('ryddig.lastbackup', lastBackup); render(); };
  // På telefonen: åpne «Del»-menyen, så fila kan lagres i Filer eller sendes.
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Ryddig – sikkerhetskopi' }); mark(); return; }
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
  if (!ok) { alert('Denne fila er ikke en sikkerhetskopi fra Ryddig.'); return; }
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
  const views = { dag: renderDay, sesong: renderSeason, stor: renderBig, meny: renderMenu };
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
  if (b.classList.contains('tab') || b.dataset.act === 'tab') { tab = b.dataset.tab; if (tab === 'dag') viewDate = today(); render(); scrollTo(0, 0); return; }
  const id = b.dataset.id;
  const idx = () => tasks.findIndex(t => t.id === id);
  switch (b.dataset.act) {
    case 'prev': viewDate = addDays(viewDate, -1); break;
    case 'next': viewDate = addDays(viewDate, 1); break;
    case 'today': viewDate = today(); break;
    case 'party': celebrate(); return;
    case 'epic': celebrate(true); return;
    case 'cozy': celebrate('cozy'); return;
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
      const same = tasks.map((x, j) => [x, j]).filter(([x]) => x.g === t.g).map(([, j]) => j);
      const pos = same.indexOf(i), j = same[pos + (b.dataset.act === 'up' ? -1 : 1)];
      if (j == null) return;
      [tasks[i], tasks[j]] = [tasks[j], tasks[i]]; saveTasks(); break;
    }
    case 'del': { const t = tasks[idx()]; if (!confirm(`Slette «${t.t}»?`)) return; tasks.splice(idx(), 1); saveTasks(); break; }
    case 'add': {
      const inp = document.querySelector(`[data-new="${b.dataset.g}"]`);
      const txt = inp.value.trim(); if (!txt) return;
      tasks.push({ id: 'u' + Date.now().toString(36), g: b.dataset.g, t: txt }); saveTasks(); break;
    }
    case 'reset':
      if (!confirm('Tilbakestille alle gjøremål til standardlisten? Egne endringer forsvinner.')) return;
      tasks = DEFAULT_TASKS.map(t => ({ ...t })); saveTasks(); break;
    default: return;
  }
  render();
});
document.addEventListener('change', e => {
  if (e.target.id === 'importfile') { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); return; }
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
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset.new) document.querySelector(`[data-act="add"][data-g="${e.target.dataset.new}"]`).click();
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
