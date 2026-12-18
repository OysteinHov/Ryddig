// Storrengjøring-feiringen: en 13 sekunders, helt overdreven actionfilm.
// Kommer bare når alt i storrengjøringen er gjort. Trykk på skjermen for å hoppe over.
// Hver gang trekkes tilfeldig bakgrunn (ørken eller storby), fiender (UFO-er eller støvkaniner) og replikker.

const HERO_QUOTES = [
  'Hasta la vista, støvkanin.', 'Jeg er ikke her for å rydde. Jeg ER ryddingen.', 'Støv? Jeg spiser støv til frokost.',
  'Snakk til hånden. Den er nyvasket.', 'Du skulle ha støvsugd under sofaen.', 'KÅM IGJEN! Gjør det NÅ!',
  'Konsentrer deg… og SKRUBB!', 'Dette badet er nyvasket. Stikk av!', 'Ingen flekker. Ingen nåde.',
  'Jeg skrubber, altså er jeg.', 'Hvem trenger ferie? Jeg har mopp.', 'Ingen rører gulvet mitt!',
];
const HELI_QUOTES = ['KOM DEG TIL HELIKOPTERET!', 'TIL HELIKOPTEREEET!', 'HELIKOPTERET! NÅÅÅ!'];
const END_QUOTES = ['Jeg kommer tilbake… til neste storrengjøring.', 'Jeg kommer tilbake. Med mopp.', 'Vi ses på neste skitne gulv.'];
const ASTRID_SHOUTS = ['PIU PIU!', 'Mer aliens!', 'Bæsj-aliens!', 'Bavo, pus!', 'PIU!'];

// ---------- Figurer ----------

// Actionhelten: store skuldre, flat sveis og solbriller. pose: 'shoot', 'run' eller 'hang'.
function drawHero(ctx, x, y, s, o = {}) {
  const t = o.t || 0, SK = '#FFD15C', TANK = '#4b5320', PANTS = '#5c4a32', BOOT = '#222', HAIR = '#3b2a1a';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const ph = t / 80;
  // bein
  ctx.strokeStyle = PANTS; ctx.lineWidth = 15;
  let feet;
  if (o.pose === 'run') feet = [[-8 + Math.sin(ph) * 24, -4 - Math.max(0, Math.cos(ph)) * 10], [8 + Math.sin(ph + Math.PI) * 24, -4 - Math.max(0, Math.cos(ph + Math.PI)) * 10]];
  else if (o.pose === 'hang') feet = [[-6 + Math.sin(t / 200) * 6, 0], [8 + Math.sin(t / 200) * 6, 2]];
  else feet = [[-24, -4], [24, -4]];
  ctx.beginPath(); ctx.moveTo(-8, -62); ctx.lineTo(feet[0][0], feet[0][1]); ctx.moveTo(8, -62); ctx.lineTo(feet[1][0], feet[1][1]); ctx.stroke();
  feet.forEach(([fx, fy]) => ell(ctx, BOOT, fx + 4, fy, 11, 6));
  // overkropp
  ctx.fillStyle = TANK; ctx.beginPath();
  ctx.moveTo(-38, -128); ctx.lineTo(38, -128); ctx.lineTo(22, -62); ctx.lineTo(-22, -62); ctx.closePath(); ctx.fill();
  rrect(ctx, '#2b2b2b', -23, -68, 46, 8, 2); rrect(ctx, '#ffd43b', -5, -68, 10, 8, 2);
  ell(ctx, SK, -36, -122, 13, 12); ell(ctx, SK, 36, -122, 13, 12);
  rrect(ctx, SK, -9, -142, 18, 16, 4);
  // armer
  const arm = (x1, y1, x2, y2) => {
    ctx.strokeStyle = SK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ell(ctx, SK, (x1 + x2) / 2, (y1 + y2) / 2 - 3, 10, 8); // biceps
  };
  if (o.pose === 'shoot') {
    const a = o.ang || -0.8, ca = Math.cos(a), sa = Math.sin(a);
    const P = (px, py) => [14 + px * ca - py * sa, -104 + px * sa + py * ca];
    const g1 = P(8, 6), g2 = P(34, 4);
    arm(-34, -120, g1[0], g1[1]); arm(36, -120, g2[0], g2[1]);
    ctx.save(); ctx.translate(14, -104); ctx.rotate(a);
    rrect(ctx, '#222', -12, -7, 72, 14, 3); rrect(ctx, '#444', 58, -4, 26, 8, 2); rrect(ctx, '#333', 18, 6, 10, 16, 2);
    if (o.firing && Math.random() > 0.25) {
      const r = R(16, 30); ctx.fillStyle = '#ffd43b'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(88 + Math.cos(an) * rr, Math.sin(an) * rr); }
      ctx.fill(); ell(ctx, '#fff', 88, 0, r * 0.3, r * 0.25);
    }
    ctx.restore();
  } else if (o.pose === 'hang') {
    arm(-34, -120, -10, -205); arm(36, -120, 10, -205);
  } else {
    arm(-34, -120, -36 - Math.sin(ph) * 20, -82); arm(36, -120, 38 + Math.sin(ph) * 20, -82);
  }
  // hode
  ell(ctx, SK, 0, -156, 16, 19); rrect(ctx, SK, -14, -156, 28, 18, 6);
  rrect(ctx, HAIR, -16, -180, 32, 13, 3);
  rrect(ctx, '#111', -15, -163, 30, 8, 3);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-11, -161); ctx.lineTo(-5, -161); ctx.stroke();
  ctx.strokeStyle = '#7a3e00'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-5, -145); ctx.quadraticCurveTo(2, -144, 8, -148); ctx.stroke();
  ctx.restore();
}

function drawHeli(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  // stige
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2.5;
  const sw = Math.sin(t / 250) * 8;
  ctx.beginPath(); ctx.moveTo(-10, 28); ctx.lineTo(-10 + sw, 150); ctx.moveTo(10, 28); ctx.lineTo(10 + sw, 150);
  for (let yy = 45; yy <= 145; yy += 15) { const k = (yy - 28) / 122 * sw; ctx.moveTo(-10 + k, yy); ctx.lineTo(10 + k, yy); }
  ctx.stroke();
  rrect(ctx, '#3d4a2a', -118, -10, 84, 13, 6);
  tri(ctx, '#3d4a2a', -118, -4, -128, -30, -104, -6);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
  const tr = t / 18;
  ctx.beginPath(); ctx.moveTo(-120 + Math.cos(tr) * 15, -18 + Math.sin(tr) * 15); ctx.lineTo(-120 - Math.cos(tr) * 15, -18 - Math.sin(tr) * 15); ctx.stroke();
  ell(ctx, '#4b5320', 0, 0, 64, 30);
  ell(ctx, '#a5d8ff', 32, -6, 22, 16); ell(ctx, 'rgba(255,255,255,.7)', 26, -12, 7, 4);
  ctx.fillStyle = '#fff'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('RYDD-1', -18, 5);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-42, 38); ctx.lineTo(42, 38); ctx.moveTo(-24, 26); ctx.lineTo(-28, 38); ctx.moveTo(24, 26); ctx.lineTo(28, 38); ctx.stroke();
  rrect(ctx, '#222', -4, -40, 8, 12, 2);
  const L = 115 * Math.abs(Math.cos(t / 22)) + 12;
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-L, -40); ctx.lineTo(L, -40); ctx.stroke();
  ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.moveTo(-125, -40); ctx.lineTo(125, -40); ctx.stroke();
  ctx.restore();
}

function drawUfo(ctx, x, y, s, t, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, 'rgba(165,216,255,.85)', 0, -8, 17, 14);
  ctx.restore();
  emoji(ctx, '👽', x, y - 10 * s, 18 * s, 0, ctx.globalAlpha);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, '#868e96', 0, 2, 36, 11); ell(ctx, '#ced4da', 0, 0, 34, 8);
  ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7'].forEach((c, i) => ell(ctx, (Math.floor(t / 150 + ph) + i) % 2 ? c : '#495057', -21 + i * 14, 4, 3.5, 3.5));
  ctx.restore();
}

function drawDust(ctx, x, y, s, t, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2 + t / 900, r = 22 + Math.sin(i * 3 + ph) * 4; ell(ctx, '#8d8d8d', Math.cos(an) * r * 0.8, Math.sin(an) * r * 0.8, 10, 10); }
  ell(ctx, '#9e9e9e', 0, 0, 24, 22);
  ell(ctx, '#fff', -9, -3, 7, 7); ell(ctx, '#fff', 9, -3, 7, 7);
  ell(ctx, '#111', -8, -1, 3, 3.5); ell(ctx, '#111', 10, -1, 3, 3.5);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -13); ctx.lineTo(-4, -8); ctx.moveTo(15, -13); ctx.lineTo(4, -8); ctx.moveTo(-6, 11); ctx.quadraticCurveTo(0, 6, 6, 11); ctx.stroke();
  ctx.restore();
}

// ---------- Selve filmen ----------
function fxEpic() {
  const ms = 13500;
  const bgType = PICK(['desert', 'city']), enemyType = PICK(['ufo', 'dust']);
  const quotes = [...HERO_QUOTES].sort(() => Math.random() - 0.5).slice(0, 3);
  const heliQ = PICK(HELI_QUOTES), endQ = PICK(END_QUOTES);
  const ratata = PICK(['RATATATATA!', 'BRRRRAAAT!', 'TAKATAKATAKA!']);

  return stage(ms, (W, H) => ({
    en: [], bullets: [], casings: [], booms: [], lasers: [],
    nextEn: 1600, nextShot: 1900, nextLaser: 4200, shake: 0, chain: false, bigBoom: false,
    stars: Array.from({ length: 70 }, () => ({ x: R(0, W), y: R(0, H * 0.6), ph: R(0, 6) })),
    blds: (() => { const b = []; let bx = -10; while (bx < W) { const w = R(40, 80), h = R(H * 0.12, H * 0.38); b.push({ x: bx, w, h, win: Array.from({ length: 30 }, () => Math.random() < 0.4) }); bx += w + R(2, 8); } return b; })(),
    cacti: Array.from({ length: 4 }, (_, i) => ({ x: R(0, W), h: R(50, 100) })),
  }), (ctx, st, t, dt, W, H) => {
    const fade = Math.min(1, t / 300) * fadeOut(t, ms);
    const s = Math.max(0.75, Math.min(1.5, Math.min(W, H) / 420));
    const ground = H * 0.88;

    // ----- kamerarist -----
    st.shake *= Math.pow(0.02, dt);
    ctx.save();
    ctx.translate(R(-1, 1) * st.shake, R(-1, 1) * st.shake);
    ctx.globalAlpha = fade;

    // ----- bakgrunn -----
    if (bgType === 'desert') {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2b1055'); g.addColorStop(0.55, '#d53369'); g.addColorStop(0.85, '#ff9a44');
      ctx.fillStyle = g; ctx.fillRect(-30, -30, W + 60, H + 60);
      ell(ctx, '#ffd166', W * 0.7, ground - 40, 80, 80);
      ctx.fillStyle = '#3b1f2b'; ctx.fillRect(-30, ground, W + 60, H);
      for (const c of st.cacti) {
        rrect(ctx, '#2a1520', c.x - 7, ground - c.h, 14, c.h, 7);
        rrect(ctx, '#2a1520', c.x - 24, ground - c.h * 0.7, 10, c.h * 0.35, 5); rrect(ctx, '#2a1520', c.x - 24, ground - c.h * 0.45, 22, 9, 4);
        rrect(ctx, '#2a1520', c.x + 14, ground - c.h * 0.8, 10, c.h * 0.4, 5); rrect(ctx, '#2a1520', c.x + 2, ground - c.h * 0.5, 22, 9, 4);
      }
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b0f2a'); g.addColorStop(1, '#3b4a7a');
      ctx.fillStyle = g; ctx.fillRect(-30, -30, W + 60, H + 60);
      for (const sx of st.stars) { ell(ctx, `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(t / 400 + sx.ph))})`, sx.x, sx.y, 1.4, 1.4); }
      for (let i = 0; i < 2; i++) {
        const an = -Math.PI / 2 + Math.sin(t / 700 + i * 2) * 0.6, bx = W * (0.3 + i * 0.4);
        ctx.fillStyle = 'rgba(255,255,200,.12)'; ctx.beginPath(); ctx.moveTo(bx, ground);
        ctx.lineTo(bx + Math.cos(an - 0.08) * H, ground + Math.sin(an - 0.08) * H); ctx.lineTo(bx + Math.cos(an + 0.08) * H, ground + Math.sin(an + 0.08) * H); ctx.fill();
      }
      for (const b of st.blds) {
        ctx.fillStyle = '#141a33'; ctx.fillRect(b.x, ground - b.h, b.w, b.h);
        let k = 0;
        for (let wy = ground - b.h + 10; wy < ground - 12; wy += 18) for (let wx = b.x + 8; wx < b.x + b.w - 10; wx += 16) {
          if (b.win[k++ % b.win.length]) { ctx.fillStyle = '#ffe066'; ctx.fillRect(wx, wy, 7, 9); }
        }
      }
      ctx.fillStyle = '#0a0d1c'; ctx.fillRect(-30, ground, W + 60, H);
    }

    // ----- fiender -----
    if (t > st.nextEn && t < 8200) {
      st.nextEn = t + 430;
      st.en.push({ x: R(W * 0.25, W * 0.95), y: -40, ty: R(H * 0.12, H * 0.48), vx: R(-70, 70), hp: 3, alive: true, ph: R(0, 6) });
    }
    const kill = (e, big) => {
      if (!e.alive) return; e.alive = false;
      st.booms.push({ x: e.x, y: e.y, t0: t, size: (big ? 70 : 40) * s, parts: Array.from({ length: 12 }, () => ({ a: R(0, 7), v: R(80, 260) })) });
      st.shake = Math.min(18, st.shake + 5);
    };
    for (const e of st.en) {
      if (!e.alive) continue;
      if (e.dieAt && t > e.dieAt) { kill(e, true); continue; }
      e.y += (e.ty - e.y) * Math.min(1, dt * 1.5);
      e.x += e.vx * dt + Math.sin(t / 300 + e.ph) * 0.8;
      if (e.x < 30 || e.x > W - 30) e.vx *= -1;
      if (enemyType === 'ufo') drawUfo(ctx, e.x, e.y, s, t, e.ph); else drawDust(ctx, e.x, e.y, s * 0.9, t, e.ph);
    }
    if (t > 8500 && !st.chain) { st.chain = true; st.en.filter(e => e.alive).forEach((e, i) => e.dieAt = t + i * 90); }

    // ----- helikopter -----
    let hx = W + 200 * s, hy = H * 0.18;
    if (t > 7600 && t <= 8600) { const k = (t - 7600) / 1000, e = 1 - Math.pow(1 - k, 3); hx = W + 200 * s - e * (W * 0.25 + 200 * s); hy = H * 0.18 + e * H * 0.24; }
    else if (t > 8600 && t <= 10300) { hx = W * 0.75; hy = H * 0.42 + Math.sin(t / 300) * 6; }
    else if (t > 10300) { const k = (t - 10300) / 1800; hx = W * 0.75 + k * W * 0.7; hy = H * 0.42 - k * H * 0.65; }
    if (t > 7600) drawHeli(ctx, hx, hy, s, t);

    // ----- helten -----
    const baseX = W * 0.2;
    let px = baseX, py = ground, pose = 'shoot';
    if (t > 8600 && t <= 10300) { const k = Math.min(1, (t - 8600) / 1500); px = baseX + (hx - baseX) * k; pose = 'run'; if (k >= 1) { pose = 'hang'; } }
    if (t > 10300) pose = 'hang';
    // henger i nederste trinn på stigen (hendene er 205 over føttene, stigen går 150 under helikopteret)
    if (pose === 'hang') { px = hx + Math.sin(t / 250) * 8 * s; py = Math.min(ground, hy + 345 * s); }

    // sikt på nærmeste fiende
    let ang = -0.9;
    const alive = st.en.filter(e => e.alive);
    if (pose === 'shoot' && alive.length) {
      const gx = px + 14 * s, gy = py - 104 * s;
      const tgt = alive.reduce((m, e) => (Math.hypot(e.x - gx, e.y - gy) < Math.hypot(m.x - gx, m.y - gy) ? e : m));
      ang = Math.max(-1.5, Math.min(-0.15, Math.atan2(tgt.y - gy, tgt.x - gx)));
    }
    const firing = pose === 'shoot' && t > 1900 && t < 8500;
    if (firing && t > st.nextShot) {
      st.nextShot = t + 70;
      const tipX = px + (14 + Math.cos(ang) * 88) * s, tipY = py + (-104 + Math.sin(ang) * 88) * s;
      const a2 = ang + R(-0.05, 0.05);
      st.bullets.push({ x: tipX, y: tipY, vx: Math.cos(a2) * 1500, vy: Math.sin(a2) * 1500, life: 0.7 });
      st.casings.push({ x: px + 20 * s, y: py - 104 * s, vx: R(-160, -60), vy: R(-280, -160), r: 0 });
      st.shake = Math.max(st.shake, 3);
    }
    drawHero(ctx, px, py, s, { t, pose, ang, firing });

    // kuler og hylser
    ctx.strokeStyle = '#fff3bf'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (const b of st.bullets) {
      if (b.life <= 0) continue;
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.018, b.y - b.vy * 0.018); ctx.stroke();
      for (const e of st.en) if (e.alive && Math.hypot(e.x - b.x, e.y - b.y) < 32 * s) { b.life = 0; if (--e.hp <= 0) kill(e); break; }
    }
    for (const c of st.casings) {
      if (c.y > ground + 10) continue;
      c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 12;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = '#e8b923'; ctx.fillRect(-4, -1.5, 8, 3); ctx.restore();
    }

    // ----- Astrid på enhjørning-Luna -----
    if (t > 3600 && t < 12500) {
      const k = (t - 3600) / 8900;
      const ux = -150 * s + (W + 300 * s) * k, uy = H * 0.34 + Math.sin(t / 380) * 30 * s;
      const su = s * 0.85;
      if (t > st.nextLaser && t < 8400 && alive.length) {
        st.nextLaser = t + 380;
        const e = PICK(alive);
        st.lasers.push({ x1: ux + 10 * su, y1: uy - 120 * su, e, t0: t });
        kill(e);
      }
      for (const l of st.lasers) {
        if (t - l.t0 > 160) continue;
        RAINBOW.forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 3 * s; ctx.beginPath();
          ctx.moveTo(l.x1, l.y1 + (i - 2.5) * 2); ctx.lineTo(l.e.x, l.e.y + (i - 2.5) * 2); ctx.stroke();
        });
      }
      drawUnicornRider(ctx, ux, uy, su, t, { arms: 'up' });
      if (t < 9000) bubble(ctx, ux, uy - 175 * su, ASTRID_SHOUTS[Math.floor(t / 900) % ASTRID_SHOUTS.length], 20);
      else bubble(ctx, ux + 40 * su, uy - 100 * su, 'MJAU! 🦄', 18);
    }

    // ----- eksplosjoner -----
    if (t > 9000 && !st.bigBoom) {
      st.bigBoom = true; st.shake = 30;
      st.booms.push({ x: W * 0.15, y: ground - 40 * s, t0: t, size: 190 * s, dur: 1400, parts: Array.from({ length: 30 }, () => ({ a: R(Math.PI, Math.PI * 2), v: R(150, 500) })) });
    }
    for (const b of st.booms) {
      const dur = b.dur || 700, age = (t - b.t0) / dur;
      if (age > 1) continue;
      const r = b.size * (0.35 + age);
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      g.addColorStop(0, `rgba(255,250,220,${1 - age})`); g.addColorStop(0.35, `rgba(255,170,40,${1 - age})`);
      g.addColorStop(0.7, `rgba(230,60,20,${0.8 * (1 - age)})`); g.addColorStop(1, 'rgba(80,40,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,200,80,${1 - age})`;
      for (const p of b.parts) { const d = p.v * age * (dur / 1000); ctx.fillRect(b.x + Math.cos(p.a) * d, b.y + Math.sin(p.a) * d + 200 * age * age, 5, 5); }
    }
    if (t > 9000 && t < 10300) banner(ctx, W, H * 0.13, '💥 KA-BLAAAM! 💥', 34);

    // ----- tekster -----
    if (firing) {
      ctx.save(); ctx.translate(px + 70 * s + R(-4, 4), py - 175 * s + R(-4, 4)); ctx.rotate(-0.15);
      ctx.font = `900 italic ${Math.min(30, W / 13)}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'left';
      ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText(ratata, 0, 0); ctx.fillStyle = t % 140 < 70 ? '#ffd43b' : '#ff922b'; ctx.fillText(ratata, 0, 0);
      ctx.restore();
    }
    const qi = [[2300, 4300], [4600, 6600], [6900, 8400]].findIndex(([a, b]) => t > a && t < b);
    if (qi >= 0) bubble(ctx, px + 10 * s, py - 205 * s, quotes[qi], 20);
    if (t > 8600 && t < 10300) bubble(ctx, px + 10 * s, py - 205 * s, heliQ, 22);
    if (t > 10500 && t < 12200) bubble(ctx, Math.min(hx, W * 0.6), Math.max(70, hy - 60 * s), endQ, 18);
    ctx.restore();

    // ----- kinostriper, tittel og slutt -----
    const bar = H * 0.07;
    ctx.globalAlpha = fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Trykk for å hoppe over', W / 2, H - bar / 2 + 4);

    if (t < 2200) {
      const k = Math.min(1, t / 300), sc = 3 - 2 * k;
      if (t < 320) st.shake = 20;
      const a = t > 1800 ? 1 - (t - 1800) / 400 : 1;
      ctx.save(); ctx.globalAlpha = fade * a;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H * 0.4); ctx.scale(sc, sc);
      const size = Math.min(56, W / 8.5);
      ctx.font = `900 ${size}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const cg = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.45, '#9aa5b1'); cg.addColorStop(0.5, '#3d4852'); cg.addColorStop(1, '#e6ecf2');
      ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText('STORRENGJØRING', 0, 0);
      ctx.fillStyle = cg; ctx.fillText('STORRENGJØRING', 0, 0);
      ctx.font = `900 italic ${size * 0.8}px Impact, "Arial Black", sans-serif`;
      ctx.strokeText('FULLFØRT', 0, size); ctx.fillStyle = '#e03131'; ctx.fillText('FULLFØRT', 0, size);
      if (t > 900) { ctx.font = `italic 600 ${size * 0.28}px Georgia, serif`; ctx.fillStyle = '#fff'; ctx.fillText('Basert på en sann historie', 0, size * 1.75); }
      ctx.restore();
      // linseblink
      const fx = W * (0.1 + 0.8 * (t / 2200)), fy = H * 0.3;
      const lg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 90);
      lg.addColorStop(0, `rgba(255,255,255,${0.9 * fade * a})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(fx - 90, fy - 90, 180, 180);
    }
    if (t > 12000) {
      const k = Math.min(1, (t - 12000) / 500);
      ctx.fillStyle = `rgba(0,0,0,${0.85 * k * fade})`; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = k * fade; ctx.textAlign = 'center';
      ctx.font = `700 ${Math.min(64, W / 6)}px Georgia, "Times New Roman", serif`; ctx.fillStyle = '#fff';
      ctx.fillText('THE END', W / 2, H * 0.45);
      if (t > 12700) {
        const half = ctx.measureText('THE END').width / 2;
        ctx.textAlign = 'left'; ctx.fillStyle = '#e03131'; ctx.fillText('?', W / 2 + half + 4, H * 0.45); ctx.textAlign = 'center';
      }
      ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = '#ccc';
      ctx.fillText('Regi: Mester Mopp · Stunt: Luna · Laser: Astrid', W / 2, H * 0.53);
      ctx.restore();
    }
  });
}

const EPIC_EFFECTS = [fxEpic];
