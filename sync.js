// To-do (tidligere Ryddig) – felles liste. Deler avkrysninger, gjøremål, helgerytme, rekke, gaver og julelista
// mellom telefoner via Firebase (gratis tjeneste fra Google).
// Oppsettet (Firebase-nøkkel og familiekode) limes inn i Meny på hver telefon,
// så det havner aldri i koden på GitHub.
// Uten nett virker appen som før, og endringene deles når nettet er tilbake.

const Sync = (() => {
  const KEY = 'ryddig.sync';              // { config, code }
  const PUSH_ALL = 'ryddig.syncpushall';  // satt etter «Hent sikkerhetskopi»: send alt herfra
  const BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let cfg = load(KEY, null);
  let fb = null;            // { fsM, ref } når vi er koblet til
  let queue = [];           // endringer gjort før tilkoblingen var klar
  let status = cfg ? 'Kobler til …' : '';
  let msg = '';             // melding i oppsettet (før tilkobling)
  let busy = false;
  let pruned = false;

  // ---------- Hjelpere ----------
  function parseConfig(text) {
    const c = {};
    const re = /(apiKey|authDomain|projectId|appId|storageBucket|messagingSenderId)["']?\s*:\s*["']([^"']+)["']/g;
    for (const m of String(text).matchAll(re)) c[m[1]] = m[2];
    if (c.projectId && !c.authDomain) c.authDomain = c.projectId + '.firebaseapp.com';
    return c.apiKey && c.projectId && c.appId ? c : null;
  }
  function newCode() {
    const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
    return Array.from(crypto.getRandomValues(new Uint8Array(24)), b => abc[b % abc.length]).join('');
  }
  const makeInvite = c => 'RYDDIG-' + btoa(JSON.stringify({ c: c.config, k: c.code }));
  function readInvite(text) {
    const m = String(text).replace(/\s+/g, '').match(/RYDDIG-([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    try { const o = JSON.parse(atob(m[1])); return o.c && o.k ? { config: o.c, code: o.k } : null; } catch { return null; }
  }
  const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);

  function explain(e) {
    const c = (e && e.code) || '';
    if (c === 'timeout' || c === 'unavailable' || c === 'auth/network-request-failed' || !navigator.onLine)
      return 'Fikk ikke kontakt med Firebase. Sjekk at telefonen har nett, og prøv igjen.';
    if (c.includes('api-key') || c === 'auth/invalid-api-key') return 'Firebase kjente ikke igjen oppsettet. Sjekk at du limte inn hele oppsettet (steg 3 i guiden).';
    if (c === 'auth/operation-not-allowed' || c === 'auth/admin-restricted-operation') return 'Anonym pålogging er ikke slått på i Firebase (steg 4 i guiden).';
    if (c === 'permission-denied') return 'Firebase sa nei. Sjekk at reglene er lagt inn og publisert (steg 6 i guiden).';
    if (c === 'not-found' || c === 'failed-precondition') return 'Fant ikke databasen. Sjekk at Firestore er opprettet (steg 5 i guiden).';
    if (c === 'notfound') return 'Fant ikke den felles listen. Sjekk at du limte inn hele invitasjonen.';
    return 'Noe gikk galt' + (c ? ` (${c})` : '') + '. Prøv igjen.';
  }

  // ---------- Tilkobling ----------
  async function open(c) {
    const [appM, authM, fsM] = await Promise.all([
      import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')]);
    const app = appM.getApps().find(a => a.name === 'ryddig') || appM.initializeApp(c.config, 'ryddig');
    const auth = authM.getAuth(app);
    if (auth.authStateReady) await auth.authStateReady();
    if (!auth.currentUser) await timeout(authM.signInAnonymously(auth), 15000);
    let db;
    try { db = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache() }); }
    catch { db = fsM.getFirestore(app); }
    return { appM, app, fsM, ref: fsM.doc(db, 'ryddig', c.code) };
  }

  function listen() {
    const { fsM, ref } = fb;
    fsM.onSnapshot(ref, { includeMetadataChanges: true }, snap => {
      if (!snap.exists()) { if (!snap.metadata.fromCache) setStatus('Fant ikke den felles listen lenger.'); return; }
      applyRemote(snap.data());
      if (!snap.metadata.fromCache) prune(snap.data());
      setStatus(snap.metadata.fromCache ? 'Uten nett nå. Det du krysser av, deles når telefonen får nett igjen.'
        : snap.metadata.hasPendingWrites ? 'Deler …' : 'Delt ✓ Alt er oppdatert.');
    }, e => setStatus(explain(e)));
  }

  // Rydder bort gamle avkrysninger (over 60 dager) i den felles listen, slik appen gjør lokalt.
  function prune(r) {
    if (pruned) return; pruned = true;
    const cutoff = Date.now() - 60 * 86400000, old = ymd(addDays(today(), -400));
    const args = [];
    for (const [k, v] of Object.entries(r.done || {})) if ((k.startsWith('d:') || k.startsWith('w:')) && v < cutoff) args.push(new fb.fsM.FieldPath('done', k), fb.fsM.deleteField());
    for (const k of Object.keys(r.fulldays || {})) if (k < old) args.push(new fb.fsM.FieldPath('fulldays', k), fb.fsM.deleteField());
    if (args.length) fb.fsM.updateDoc(fb.ref, ...args).catch(() => {});
  }

  function ready(c, h) {
    cfg = c; save(KEY, cfg);
    fb = { fsM: h.fsM, ref: h.ref };
    const q = queue; queue = [];
    q.forEach(([p, v]) => set(p, v));
    listen();
  }

  // Når appen åpnes og felles liste er slått på.
  async function resume() {
    if (!cfg || fb || busy) return;
    busy = true;
    try {
      const h = await open(cfg);
      if (load(PUSH_ALL, false)) {          // etter «Hent sikkerhetskopi»: denne telefonen bestemmer
        await h.fsM.setDoc(h.ref, localState());
        localStorage.removeItem(PUSH_ALL);
      }
      ready(cfg, h);
    } catch (e) { setStatus(explain(e)); }
    busy = false;
  }

  // Første telefon: lager en ny felles liste med det som ligger på telefonen nå.
  async function start() {
    const config = parseConfig($('#syncconfig').value);
    if (!config) return setMsg('Fant ikke oppsettet. Lim inn hele teksten fra Firebase, den som begynner med «const firebaseConfig».');
    const c = { config, code: newCode() };
    setMsg('Kobler til …'); busy = true;
    let h;
    try {
      h = await open(c);
      await timeout(h.fsM.setDoc(h.ref, localState()), 15000);
      busy = false; msg = ''; status = 'Delt ✓ Alt er oppdatert.';
      ready(c, h); render();
    } catch (e) { busy = false; if (h) h.appM.deleteApp(h.app).catch(() => {}); setMsg(explain(e)); }
  }

  // Andre telefon: blir med i en liste som finnes fra før.
  async function join() {
    const c = readInvite($('#syncinvite').value);
    if (!c) return setMsg('Fant ikke invitasjonen. Lim inn hele teksten du fikk, den som inneholder «RYDDIG-».');
    if (!confirm('Bli med i den felles listen?\n\nAvkrysningene og gjøremålene på denne telefonen erstattes av den felles listen.')) return;
    setMsg('Kobler til …'); busy = true;
    let h;
    try {
      h = await open(c);
      const snap = await timeout(h.fsM.getDocFromServer(h.ref), 15000);
      if (!snap.exists()) throw { code: 'notfound' };
      applyRemote(snap.data(), true);
      busy = false; msg = ''; status = 'Delt ✓ Alt er oppdatert.';
      ready(c, h); render();
    } catch (e) { busy = false; if (h) h.appM.deleteApp(h.app).catch(() => {}); setMsg(explain(e)); }
  }

  async function invite() {
    const code = makeInvite(cfg);
    const text = `Bli med i To-do-listen vår!\n\n1. Åpne To-do → Meny → Felles liste.\n2. Lim inn hele denne meldingen under «Bli med», og trykk «Bli med».\n\n${code}`;
    if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const el = $('#syncinvtext');
    el.value = text; el.hidden = false; el.select();
    try { await navigator.clipboard.writeText(text); setStatus('Invitasjonen er kopiert. Lim den inn i en melding til den andre telefonen.'); } catch {}
  }

  function off() {
    if (!confirm('Slå av felles liste på denne telefonen?\n\nDet som ligger på telefonen nå, blir værende. Den andre telefonen deler ikke lenger med denne.')) return;
    localStorage.removeItem(KEY);
    location.reload();
  }

  // ---------- Lagring ----------
  // path: ['done', nøkkel] eller ['tasks'] osv. value null = slett.
  function set(path, value) {
    if (!cfg) return;
    if (!fb) { queue.push([path, value]); return; }
    const { fsM, ref } = fb;
    fsM.updateDoc(ref, new fsM.FieldPath(...path), value === null ? fsM.deleteField() : value)
      .catch(e => setStatus(explain(e)));
  }

  // ---------- Visning i Meny ----------
  function setStatus(s) { status = s; const el = $('#syncstatus'); if (el) el.textContent = s; }
  function setMsg(s) { msg = s; const el = $('#syncmsg'); if (el) el.textContent = s; }

  function menuHtml() {
    if (!cfg) return `<section class="card"><h3>👨‍👩‍👧 Felles liste</h3>
      <p class="muted">Del avkrysninger, gjøremål, gaver og julelista med en annen telefon. Følg guiden «Slik lager du felles liste» først.</p>
      <p class="muted"><b>Første telefon:</b> lim inn oppsettet fra Firebase.</p>
      <textarea class="sync" id="syncconfig" rows="4" placeholder="const firebaseConfig = { … }"></textarea>
      <button class="btn" data-act="sync-start">Start felles liste</button>
      <p class="muted" style="margin-top:16px"><b>Andre telefon:</b> lim inn invitasjonen du fikk.</p>
      <textarea class="sync" id="syncinvite" rows="3" placeholder="RYDDIG-…"></textarea>
      <button class="btn" data-act="sync-join">Bli med</button>
      <p class="muted" id="syncmsg" style="margin-top:10px">${esc(msg)}</p></section>`;
    return `<section class="card"><h3>👨‍👩‍👧 Felles liste</h3>
      <p id="syncstatus"><b>${esc(status)}</b></p>
      <p class="muted">Vil du at en annen telefon skal være med? Send den invitasjonen.</p>
      <button class="btn" data-act="sync-invite">Del invitasjon</button>
      <textarea class="sync" id="syncinvtext" rows="4" readonly hidden></textarea>
      <button class="link danger" data-act="sync-off">Slå av felles liste på denne telefonen</button></section>`;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act^="sync-"]');
    if (!b || busy) return;
    ({ 'sync-start': start, 'sync-join': join, 'sync-invite': invite, 'sync-off': off })[b.dataset.act]?.();
  });
  window.addEventListener('online', resume);
  resume();

  return { set, menuHtml, on: () => !!cfg, PUSH_ALL, _parseConfig: parseConfig, _readInvite: readInvite, _makeInvite: makeInvite };
})();
