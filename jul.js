// Julefilmer med Astrid og Luna (19.12.2026, ønsket av brukeren).
// Vises når en kategori i Jul-fanen blir ferdig, og når en julegave blir kjøpt eller pakket.
// Bruker stage, drawAstrid, drawLuna, bubble, banner, emoji, ell, tri, rrect, R, PICK og fadeOut fra effects.js.
// Trykk på skjermen hopper over, som i de andre feiringene.

const J_RED = '#d62828', J_GOLD = '#ffd166', J_GREEN = '#2b9348', J_DARKGREEN = '#1b6b34';
const J_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const jIn = (t, ms) => Math.min(1, t / 300) * fadeOut(t, ms);
const jSay = (t, from, to) => t >= from && t < to;

// ---------- Små byggeklosser ----------

// Nisselue. (x, y) = midt på kanten, s = størrelse.
function jHat(ctx, x, y, s, t = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const flop = Math.sin(t / 260) * 4;
  ctx.fillStyle = J_RED; ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-12, -54, 30 + flop, -46); ctx.quadraticCurveTo(12, -24, 30, 0); ctx.closePath(); ctx.fill();
  rrect(ctx, '#fff', -35, -9, 70, 17, 8);
  ell(ctx, '#fff', 30 + flop, -46, 9, 9);
  ctx.restore();
}
const jHatAstrid = (ctx, x, y, s, t) => jHat(ctx, x, y - 140 * s, s * 1.05, t, -0.06);
const jHatLuna = (ctx, x, y, s, t) => jHat(ctx, x, y - 112 * s, s * 0.78, t, 0.12);

// Solbriller på Astrid (samme mål som drawAstrid).
function jShades(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, '#111', -28, -125, 23, 14, 5); rrect(ctx, '#111', 5, -125, 23, 14, 5);
  ctx.fillStyle = '#111'; ctx.fillRect(-6, -121, 12, 3);
  ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(-24, -122, 7, 2); ctx.fillRect(9, -122, 7, 2);
  ctx.restore();
}
// Heltemaske på Astrid.
function jMask(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, col, -33, -126, 66, 18, 9);
  ell(ctx, '#fff', -12, -117, 6, 5); ell(ctx, '#fff', 12, -117, 6, 5);
  ell(ctx, '#222', -12, -117, 3, 3.5); ell(ctx, '#222', 12, -117, 3, 3.5);
  ctx.restore();
}
// Maske på Luna (sittende), med øynene tegnet på nytt oppå.
function jLunaMask(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, col, -31, -100, 62, 17, 8);
  for (const ex of [-13, 13]) { ell(ctx, '#c8e64a', ex, -92, 7, 8); ell(ctx, '#1b1b1f', ex, -92, 2.2, 6.5); ell(ctx, '#fff', ex + 2, -95, 1.5, 1.5); }
  ctx.restore();
}
// Kappe bak Astrid. dir = -1 blafrer mot venstre (når hun flyr mot høyre).
function jCape(ctx, x, y, s, t, col, lining, dir = -1, len = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const L = 100 * len, w1 = Math.sin(t / 110) * 10, w2 = Math.sin(t / 85 + 1.3) * 12;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(20 * -dir, -82);
    ctx.quadraticCurveTo(dir * L * 0.45, -100 + w1, dir * L + w2 * 0.4, -52 + w1);
    ctx.quadraticCurveTo(dir * (L + 18) + w2 * 0.3, -20, dir * L * 0.8 + w1 * 0.5, 2 + w2 * 0.6);
    ctx.quadraticCurveTo(dir * L * 0.3, -20 + w2 * 0.5, -20 * -dir, -70);
    ctx.closePath();
  };
  ctx.fillStyle = lining; path(); ctx.fill();
  ctx.save(); ctx.translate(dir * 6, -5); ctx.fillStyle = col; path(); ctx.fill(); ctx.restore();
  ctx.restore();
}
// Gevir og rød, lysende nese på Luna som løper (pose 'run').
function jAntlers(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8d5524'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(36, -68); ctx.lineTo(28, -104); ctx.moveTo(31, -90); ctx.lineTo(18, -98); ctx.moveTo(29, -100); ctx.lineTo(38, -112);
  ctx.moveTo(50, -70); ctx.lineTo(56, -106); ctx.moveTo(54, -92); ctx.lineTo(66, -100); ctx.moveTo(56, -102); ctx.lineTo(50, -114);
  ctx.stroke();
  ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 14 + Math.sin(t / 120) * 6;
  ell(ctx, '#ff2d2d', 63, -48, 5.5, 5.5);
  ctx.restore();
}
function jStar(ctx, x, y, r, col = J_GOLD, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// Gave. (x, y) = midt under.
function jGift(ctx, x, y, w, h, col, rib = J_GOLD) {
  rrect(ctx, col, x - w / 2, y - h, w, h, 5);
  ctx.fillStyle = rib; ctx.fillRect(x - w * 0.08, y - h, w * 0.16, h); ctx.fillRect(x - w / 2, y - h * 0.58, w, h * 0.14);
}
function jBow(ctx, x, y, r, col = J_GOLD) {
  ell(ctx, col, x - r, y, r, r * 0.62); ell(ctx, col, x + r, y, r, r * 0.62); ell(ctx, '#e0a800', x, y, r * 0.42, r * 0.42);
}
// Juletre. Kulene ligger i st.balls (lokale koordinater), så de kan falle av.
const J_TREE_BALLS = [[-70, -40, '#e63946'], [40, -50, '#ffd166'], [-20, -70, '#4dabf7'], [75, -30, '#e63946'], [-45, -110, '#ffd166'],
  [30, -120, '#e63946'], [0, -150, '#4dabf7'], [-25, -175, '#e63946'], [22, -200, '#ffd166'], [60, -95, '#b197fc']];
function jTree(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  rrect(ctx, '#7a4a21', -14, -26, 28, 28, 4);
  [[-22, 110, 95], [-80, 92, 85], [-138, 72, 75], [-190, 52, 68]].forEach(([by, hw, h]) => {
    tri(ctx, J_DARKGREEN, -hw, by, hw, by, 0, by - h);
    tri(ctx, J_GREEN, -hw * 0.75, by - 6, hw * 0.1, by - 6, 0, by - h + 6);
  });
  // lysslynge
  for (let i = 0; i < 14; i++) {
    const k = i / 13, yy = -40 - k * 190, xx = Math.sin(i * 1.9) * (95 - k * 70);
    ell(ctx, ['#fff3bf', '#ffd43b', '#ff8787', '#a5d8ff'][i % 4], xx, yy, 3.5, 3.5);
    if ((Math.floor(t / 300) + i) % 3 === 0) { ctx.globalAlpha *= 0.4; ell(ctx, '#fff', xx, yy, 7, 7); ctx.globalAlpha /= 0.4; }
  }
  for (const b of o.balls || []) if (!b.fall) { ell(ctx, b[2], b[0], b[1], 9, 9); ell(ctx, 'rgba(255,255,255,.7)', b[0] - 3, b[1] - 3, 2.5, 2.5); }
  if (!o.noStar) jStar(ctx, 0, -262, 20, J_GOLD, Math.sin(t / 400) * 0.1);
  ctx.restore();
}

// ---------- Bakgrunner ----------
function jRoom(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#5c1f1f'); g.addColorStop(0.8, '#8a3324'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(0, H * 0.86, W, H * 0.14);
  ctx.fillStyle = '#5d3a22'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, H * 0.86, 3, H * 0.14);
  // vindu med snø
  const wx = W * 0.08, wy = H * 0.2, ww = Math.min(140, W * 0.3), wh = ww * 1.1;
  rrect(ctx, '#f1e3c8', wx - 6, wy - 6, ww + 12, wh + 12, 6); rrect(ctx, '#16243f', wx, wy, ww, wh, 4);
  for (let i = 0; i < 14; i++) ell(ctx, '#fff', wx + ((i * 37 + t / 30) % ww), wy + ((i * 53 + t / 12) % wh), 2, 2);
  ctx.fillStyle = '#f1e3c8'; ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh); ctx.fillRect(wx, wy + wh / 2 - 2, ww, 4);
  // lysslynge øverst
  ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, 24 + Math.sin(x / 60) * 10); ctx.stroke();
  for (let x = 20, i = 0; x < W; x += 40, i++) {
    const on = (Math.floor(t / 350) + i) % 3 !== 0;
    ell(ctx, on ? ['#ffd43b', '#ff6b6b', '#69db7c', '#74c0fc'][i % 4] : '#555', x, 32 + Math.sin(x / 60) * 10, 5, 7);
  }
}
function jNight(ctx, W, H, top = '#0b1640', bot = '#3a2a6b') {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function jSnow(ctx, st, W, H, t, dt, n = 70, col = '#fff') {
  if (!st.snow) st.snow = Array.from({ length: n }, () => ({ x: R(0, W), y: R(0, H), r: R(1.5, 4), v: R(30, 80), ph: R(0, 6) }));
  for (const f of st.snow) {
    f.y += f.v * dt; if (f.y > H + 5) { f.y = -5; f.x = R(0, W); }
    ell(ctx, col, f.x + Math.sin(t / 700 + f.ph) * 12, f.y, f.r, f.r);
  }
}
// Tekst nederst, som i en film.
function jCaption(ctx, W, H, text, who, size = 22) {
  ctx.save();
  let fs = size; ctx.font = `italic 700 ${fs}px Georgia, "Times New Roman", serif`;
  while (ctx.measureText(text).width > W - 40 && fs > 12) { fs--; ctx.font = `italic 700 ${fs}px Georgia, "Times New Roman", serif`; }
  const h = fs * 2.4 + (who ? 18 : 0);
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, H - h - 70, W, h);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H - h - 70 + fs * 1.2);
  if (who) { ctx.font = `600 13px ${J_FONT}`; ctx.fillStyle = '#c9c9c9'; ctx.fillText(who, W / 2, H - 70 - 16); }
  ctx.restore();
}

// ---------- J1. Luna i juletreet ----------
function fxJulTre() {
  const ms = 9000;
  return stage(ms, () => ({ balls: J_TREE_BALLS.map(b => [...b]), drops: [] }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jRoom(ctx, W, H, t);
    const s = Math.min(1.35, H / 470, W / 300), floor = H * 0.88;
    const tx = W * 0.64, ts = s * 1.05;
    const rot = t > 1200 && t < 5600 ? Math.sin(t / 45) * 0.025 : t >= 5600 ? 0.07 + Math.sin(t / 380) * 0.03 : 0;
    const at = ly => ({ x: tx + Math.sin(rot) * ly * ts, y: floor - Math.cos(rot) * ly * ts });
    // kuler faller av mens Luna klatrer
    if (t > 4000) for (const b of st.balls) if (!b.fall && Math.random() < dt * 1.2) {
      const p = { x: tx + b[0] * ts, y: floor + b[1] * ts }; b.fall = true;
      st.drops.push({ x: p.x, y: p.y, vx: R(-80, 80), vy: R(-120, 0), c: b[2], bounce: 0 });
    }
    jTree(ctx, tx, floor, ts, t, { rot, balls: st.balls, noStar: t > 5300 });
    if (t > 5300 && !st.starFell) { st.starFell = true; const p = at(262); st.drops.push({ x: p.x, y: p.y, vx: 140, vy: -200, star: true, bounce: 0 }); }
    for (const d of st.drops) {
      d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y > floor - 8 && d.vy > 0) { d.y = floor - 8; d.vy *= -0.45; d.vx *= 0.7; d.bounce++; }
      if (d.star) jStar(ctx, d.x, d.y, 16 * s, J_GOLD, t / 200); else ell(ctx, d.c, d.x, d.y, 9 * ts, 9 * ts);
    }
    const ls = s * 0.55;
    if (t > 2000 && t < 4000) {
      // Luna titter ut midt i treet: grener foran kroppen
      const p = at(95); drawLuna(ctx, p.x, p.y, ls, { t, blink: t % 1400 < 120 });
      ctx.save(); ctx.translate(tx, floor); ctx.rotate(rot); ctx.scale(ts, ts);
      ctx.fillStyle = J_GREEN; ctx.beginPath(); ctx.moveTo(-62, -86); ctx.lineTo(62, -86); ctx.lineTo(34, -132); ctx.lineTo(-34, -132); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (t > 2300) bubble(ctx, p.x + 30 * s, p.y - 150 * ls - 10, 'Mjau?', 20);
    } else if (t >= 4000) {
      const k = Math.min(1, (t - 4000) / 1500), ly = 95 + (250 - 95) * k;
      const p = at(ly);
      drawLuna(ctx, p.x, p.y, ls, { t, rot: rot, blink: k >= 1 && t % 1600 < 140 });
      if (t > 5600) {
        jStar(ctx, p.x, p.y - 145 * ls, 14 * s, J_GOLD, Math.sin(t / 300) * 0.2);
        bubble(ctx, Math.min(W - 70, p.x + 20 * s), p.y - 165 * ls - 18, 'Jeg ER stjerna nå.', 19);
      }
    }
    // Astrid kommer inn
    const ax = Math.min(W * 0.24, -60 * s + (W * 0.24 + 60 * s) * (t / 1800)), walking = t < 1800;
    drawAstrid(ctx, ax, floor, s, { t, walk: walking, arms: t > 7000 ? 'clap' : t > 4000 ? 'up' : 'down', laugh: t > 6800 });
    jHatAstrid(ctx, ax, floor, s, t);
    if (jSay(t, 300, 1900)) bubble(ctx, ax, floor - 175 * s, 'Fiiint tre! 🎄', 22);
    else if (jSay(t, 2600, 3900)) bubble(ctx, ax, floor - 175 * s, 'PUS?!', 24);
    else if (jSay(t, 4100, 5800)) bubble(ctx, ax, floor - 175 * s, 'PUS! IKKE KLATRE!', 22);
    else if (t > 7000) bubble(ctx, ax, floor - 175 * s, 'PUS-STJERNE! 🤩', 22);
    if (t > 6000) banner(ctx, W, H * 0.13, 'Årets toppstjerne: LUNA ⭐', 26);
  });
}

// ---------- J2. Reinsdyr-Luna drar sleden ----------
function fxJulSlede() {
  const ms = 8500;
  return stage(ms, (W, H) => ({
    stars: Array.from({ length: 60 }, () => ({ x: R(0, W), y: R(0, H * 0.7), ph: R(0, 6) })),
    houses: Array.from({ length: Math.ceil(W / 70) + 1 }, (_, i) => ({ x: i * 70 + R(-10, 10), w: R(50, 70), h: R(40, 90), win: Math.random() < 0.7 })),
    sp: [],
  }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jNight(ctx, W, H);
    for (const sx of st.stars) { ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t / 300 + sx.ph))); ell(ctx, '#fff', sx.x, sx.y, 1.6, 1.6); }
    ctx.globalAlpha = a;
    ctx.save(); ctx.shadowColor = '#fff3bf'; ctx.shadowBlur = 40; ell(ctx, '#fff3bf', W * 0.8, H * 0.14, 38, 38); ctx.restore();
    // hustak med snø
    for (const h of st.houses) {
      const y = H - h.h;
      ctx.fillStyle = '#10142b'; ctx.fillRect(h.x, y, h.w, h.h);
      tri(ctx, '#10142b', h.x - 8, y, h.x + h.w + 8, y, h.x + h.w / 2, y - 30);
      tri(ctx, '#e9f1ff', h.x - 8, y, h.x + h.w / 2, y - 30, h.x + 4, y - 2);
      if (h.win) rrect(ctx, '#ffd166', h.x + h.w / 2 - 8, y + 14, 16, 18, 2);
    }
    jSnow(ctx, st, W, H, t, dt, 60);
    const s = Math.min(1.15, W / 340, H / 520), k = t / ms;
    const x = -300 * s + (W + 560 * s) * k, y = H * 0.56 - Math.sin(k * Math.PI) * H * 0.18 + Math.sin(t / 300) * 8;
    const lx = x + 150 * s;
    // glitter bak sleden
    if (Math.random() < 0.6) st.sp.push({ x: x - 70 * s, y: y - 10 * s + R(-15, 15), born: t });
    for (const p of st.sp) emoji(ctx, '✨', p.x, p.y + (t - p.born) / 25, 16, 0, a * Math.max(0, 1 - (t - p.born) / 1000));
    // tauet
    ctx.strokeStyle = J_GOLD; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 50 * s, y - 28 * s); ctx.quadraticCurveTo(x + 90 * s, y - 10 * s, lx + 10 * s, y - 34 * s); ctx.stroke();
    // sekk med gaver, Astrid, så sleden foran
    ell(ctx, '#8d5524', x - 45 * s, y - 52 * s, 30 * s, 34 * s);
    emoji(ctx, '🎁', x - 50 * s, y - 88 * s, 26 * s); emoji(ctx, '🎁', x - 30 * s, y - 80 * s, 22 * s);
    drawAstrid(ctx, x + 5 * s, y - 14 * s, s * 0.72, { t, sit: true, arms: 'up', laugh: true });
    jHatAstrid(ctx, x + 5 * s, y - 14 * s, s * 0.72, t);
    rrect(ctx, J_RED, x - 80 * s, y - 42 * s, 130 * s, 40 * s, 12 * s);
    ctx.strokeStyle = J_GOLD; ctx.lineWidth = 3 * s; ctx.beginPath();
    ctx.moveTo(x - 85 * s, y + 8 * s); ctx.lineTo(x + 45 * s, y + 8 * s); ctx.quadraticCurveTo(x + 70 * s, y + 8 * s, x + 66 * s, y - 14 * s); ctx.stroke();
    drawLuna(ctx, lx, y, s * 0.85, { pose: 'run', t });
    jAntlers(ctx, lx, y, s * 0.85, t);
    if (jSay(t, 500, 3400)) bubble(ctx, x + 5 * s, y - 135 * s, 'HO HO HOOO! 🎅', 22);
    else if (jSay(t, 3700, 6300)) bubble(ctx, lx + 40 * s, y - 100 * s, 'Jeg ble lovet tunfisk for dette.', 18);
    else if (t > 6400) bubble(ctx, x + 5 * s, y - 135 * s, 'Fortere, pus! 🦌', 22);
    banner(ctx, W, H * 0.1, 'Reinsdyr-Luna på jobb 🦌', 26);
  });
}

// ---------- J3. Katt i eske ----------
function fxJulPakke() {
  const ms = 8000;
  return stage(ms, () => ({ conf: [] }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jRoom(ctx, W, H, t);
    const s = Math.min(1.35, H / 470, W / 300), floor = H * 0.88;
    const cx = W * 0.62, bw = 150 * s, bh = 115 * s;
    const shake = t < 1800 ? Math.sin(t / 35) * 5 * Math.min(1, t / 600) : 0;
    // lokket flyr
    if (t >= 1800 && !st.pop) {
      st.pop = true;
      for (let i = 0; i < 70; i++) { const an = R(-Math.PI * 0.95, -Math.PI * 0.05), v = R(200, 520); st.conf.push({ x: cx, y: floor - bh, vx: Math.cos(an) * v, vy: Math.sin(an) * v, c: PICK(['#ffd166', '#e63946', '#69db7c', '#4dabf7', '#fff']), r: R(0, 6) }); }
    }
    for (const c of st.conf) { c.vy += 500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 8; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
    // Luna kommer opp av eska (tegnes før eska, så eska dekker beina)
    if (t > 1800) {
      const k = Math.min(1, (t - 1800) / 450), ease = 1 - Math.pow(1 - k, 3);
      const ly = floor - bh * 0.15 - ease * bh * 0.42 + (k >= 1 ? Math.sin(t / 200) * 3 : 0), ls = s * 0.9;
      drawLuna(ctx, cx, ly, ls, { t, blink: t % 1700 < 140, wink: t > 3700 && t < 4300 });
      jBow(ctx, cx + 4 * ls, ly - 118 * ls, 13 * ls, J_RED);
      if (jSay(t, 2300, 3700)) bubble(ctx, cx, ly - 140 * ls, 'TA-DAA! ✨', 24);
      else if (jSay(t, 3700, 5800)) bubble(ctx, Math.min(W - 80, cx), ly - 140 * ls, 'Jeg var gaven hele tiden.', 18);
      else if (t > 6800) bubble(ctx, Math.min(W - 80, cx), ly - 140 * ls, 'Bytterett? Nei.', 20);
    }
    jGift(ctx, cx + shake, floor, bw, bh, '#2f9e44', J_GOLD);
    if (t < 1800) {
      rrect(ctx, '#2b8a3e', cx - bw * 0.55 + shake, floor - bh - 18 * s, bw * 1.1, 22 * s, 5);
      jBow(ctx, cx + shake, floor - bh - 22 * s, 18 * s);
      if (t > 500) emoji(ctx, '❓', cx + bw * 0.6, floor - bh - 30 * s + Math.sin(t / 150) * 6, 30 * s);
    } else {
      const k = (t - 1800) / 1000;
      ctx.save(); ctx.translate(cx + k * 260 * s, floor - bh - 18 * s - k * 600 * s + k * k * 300 * s); ctx.rotate(k * 7);
      rrect(ctx, '#2b8a3e', -bw * 0.55, -11 * s, bw * 1.1, 22 * s, 5); ctx.restore();
    }
    const ax = Math.min(W * 0.22, -60 * s + (W * 0.22 + 60 * s) * (t / 1400));
    drawAstrid(ctx, ax, floor, s, { t, walk: t < 1400, arms: t > 4000 ? 'clap' : t > 1800 ? 'up' : 'reach', laugh: t > 2000 });
    jHatAstrid(ctx, ax, floor, s, t);
    if (jSay(t, 400, 1800)) bubble(ctx, ax, floor - 175 * s, 'PAKKE! 🎁', 24);
    else if (jSay(t, 4200, 6700)) bubble(ctx, ax, floor - 175 * s, 'BESTE GAVEN!', 22);
    if (t > 5000) banner(ctx, W, H * 0.13, 'Årets gave: katt i eske (igjen) 🎁', 24);
  });
}

// ---------- J4. Snøballkrig ----------
function fxJulSno() {
  const ms = 8200;
  return stage(ms, () => ({ puffs: [] }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc9f5'); g.addColorStop(1, '#e7f3ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const s = Math.min(1.3, H / 480, W / 300), ground = H * 0.82;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, ground); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, ground + Math.sin(x / 70) * 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    jSnow(ctx, st, W, H, t, dt, 40);
    // snømann
    const sx = W * 0.86, headOff = st.headOff;
    ell(ctx, '#fff', sx, ground - 34 * s, 34 * s, 32 * s); ell(ctx, '#fff', sx, ground - 86 * s, 25 * s, 24 * s);
    ctx.strokeStyle = '#dde8f5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, ground - 34 * s, 34 * s, 32 * s, 0, 0, 7); ctx.stroke();
    if (!headOff) { ell(ctx, '#fff', sx, ground - 126 * s, 18 * s, 17 * s); ell(ctx, '#222', sx - 6 * s, ground - 130 * s, 2.5, 2.5); ell(ctx, '#222', sx + 6 * s, ground - 130 * s, 2.5, 2.5); tri(ctx, '#ff922b', sx, ground - 126 * s, sx, ground - 122 * s, sx - 18 * s, ground - 124 * s); jHat(ctx, sx, ground - 140 * s, s * 0.55, t); }
    const ax = W * 0.18, lx = W * 0.56;
    // kast: [start, mål]
    const throws = [[800, 'luna'], [2300, 'luna'], [3800, 'snowman']];
    let lunaHop = 0, astridThrow = false;
    const ball = (x, y) => { ell(ctx, '#fff', x, y, 9 * s, 9 * s); ctx.strokeStyle = '#c9d6e3'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, 7); ctx.stroke(); };
    const hx = ax + 30 * s, hy = ground - 120 * s;
    for (const [at, target] of throws) {
      const k = (t - at) / 700;
      if (k > -0.25 && k < 0.15) astridThrow = true;
      if (k < 0) continue;
      if (target === 'luna') {
        // Luna hopper, og ballen suser under henne
        if (k > 1.8) continue;
        const d = Math.abs(k - 1); if (d < 0.4) lunaHop = Math.max(lunaHop, Math.cos(d / 0.4 * Math.PI / 2));
        ball(hx + (lx - hx) * k, hy + (ground - 40 * s - hy) * k - Math.sin(Math.min(k, 1) * Math.PI) * 80 * s + Math.pow(Math.max(0, k - 1), 2) * 300 * s);
      } else {
        if (k >= 1) { if (!st.headOff) { st.headOff = t; for (let i = 0; i < 18; i++) st.puffs.push({ x: sx, y: ground - 126 * s, vx: R(-200, 200), vy: R(-300, -50), born: t }); } continue; }
        ball(hx + (sx - hx) * k, hy + (ground - 126 * s - hy) * k - Math.sin(k * Math.PI) * 90 * s);
      }
    }
    // hodet til snømannen triller bort
    if (st.headOff) {
      const k = (t - st.headOff) / 1000;
      const hx = sx + Math.min(k, 1.2) * 100 * s, hy = Math.min(ground - 18 * s, ground - 126 * s + k * k * 500 * s);
      ell(ctx, '#fff', hx, hy, 18 * s, 17 * s); ctx.save(); ctx.translate(hx, hy); ctx.rotate(k * 6); tri(ctx, '#ff922b', 0, 0, 0, 4 * s, -18 * s, 2 * s); ctx.restore();
    }
    for (const p of st.puffs) { const age = (t - p.born) / 1000; if (age < 0.9) ell(ctx, `rgba(255,255,255,${1 - age})`, p.x + p.vx * age, p.y + p.vy * age + 300 * age * age, 6, 6); }
    drawLuna(ctx, lx, ground - lunaHop * 90 * s, s * 0.75, { t, blink: lunaHop > 0.3 });
    jHatLuna(ctx, lx, ground - lunaHop * 90 * s, s * 0.75, t);
    drawAstrid(ctx, ax, ground, s, { t, arms: astridThrow || t > 4900 && t < 5600 ? 'up' : 'down', laugh: t > 1500 });
    jHatAstrid(ctx, ax, ground, s, t);
    if (jSay(t, 200, 2100)) bubble(ctx, ax, ground - 175 * s, 'SNØ! SNØ!', 24);
    else if (jSay(t, 2300, 3900)) bubble(ctx, lx, ground - 140 * s, 'Kalde poter. Null stjerner.', 18);
    else if (jSay(t, 4000, 5000)) bubble(ctx, ax + 20 * s, ground - 175 * s, 'Den neste er til DEG!', 20);
    // siste snøball rett i skjermen
    if (t > 5000) {
      const k = Math.min(1, (t - 5000) / 550);
      if (k < 1) { const r = 9 * s + k * k * Math.min(W, H) * 0.35; ell(ctx, '#fff', ax + (W / 2 - ax) * k, ground - 120 * s + (H * 0.45 - ground + 120 * s) * k, r, r); }
      else {
        const age = (t - 5550) / 1000;
        ctx.save(); ctx.globalAlpha = a * Math.max(0.85, 1 - age * 0.05);
        const cx = W / 2, cy = H * 0.45, r = Math.min(W, H) * 0.34;
        ell(ctx, '#fdfeff', cx, cy, r, r * 0.9);
        for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2; ell(ctx, '#fdfeff', cx + Math.cos(an) * r * 0.95, cy + Math.sin(an) * r * 0.85, r * 0.3, r * 0.26); }
        for (let i = 0; i < 6; i++) { const dx = cx - r * 0.7 + i * r * 0.28, len = Math.min(age * 140, 60 + i * 25); rrect(ctx, '#fdfeff', dx - 9, cy + r * 0.7, 18, len, 9); }
        ctx.restore();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12); ctx.font = `900 ${Math.min(80, W / 5)}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = '#1c7ed6'; ctx.strokeText('SPLAT!', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('SPLAT!', 0, 0); ctx.restore();
        if (t > 6100) bubble(ctx, lx, ground - 140 * s, 'Bom. 😼', 22);
        banner(ctx, W, H * 0.12, 'Snøballkrig: Astrid 1 – Deg 0 ❄️', 24);
      }
    }
  });
}

// ---------- J5. Super-Astrid og Luna-Katten (ultra cheesy 80-tall) ----------
const J_HERO_LINES = ['Ingen stjeler julen på MIN vakt!', 'Pakk den inn, skurk!', 'Ho-ho-HOLD deg unna!', 'Du står på slemmelista NÅ!',
  'Hasta la vista, nissemann.', 'Det var en gave-lig dårlig plan.', 'Julen er reddet. Nå: middagshvil.', 'Ingen rører marsipangrisen!'];
const J_LUNA_LINES = ['MJAU! (Oversatt: Du er ferdig.)', 'Mjau. (Det var ikke tunfisk i den pakka.)', 'LASERBLIKK! Pew pew!', 'Mjau mjau. (Kul katt, null nåde.)'];
const J_END_LINES = ['SUPER-ASTRID KOMMER TILBAKE … I PÅSKEN', 'SNART PÅ VHS', 'DEL 2: HEVNEN TIL STØVNISSEN', 'SPOL TILBAKE FØR DU LEVERER FILMEN'];
const J_VILLAINS = {
  stov: { navn: 'STØVNISSEN', line: 'Ingen jul uten STØV! Muahaha!' },
  robot: { navn: 'PEPPERKAKE-ROBOTEN', line: 'BIP BOP. GAVER: KONFISKERT.' },
};
function jVillain(ctx, kind, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === 'stov') {
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ell(ctx, '#8d8d94', Math.cos(an) * 40, -55 + Math.sin(an) * 40, 22, 22); }
    ell(ctx, '#a3a3ab', 0, -55, 44, 44);
    jHat(ctx, 0, -95, 1, t, 0.2);
    ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-24, -76); ctx.lineTo(-6, -68); ctx.moveTo(24, -76); ctx.lineTo(6, -68); ctx.stroke();
    ell(ctx, '#ff3b3b', -14, -62, 6, 6); ell(ctx, '#ff3b3b', 14, -62, 6, 6);
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(0, -40, 14, 0, Math.PI); ctx.fill();
    jGift(ctx, 52, -10, 40, 34, '#4dabf7');
  } else {
    const B = '#b5651d';
    rrect(ctx, B, -32, -90, 64, 80, 14);
    ctx.strokeStyle = B; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -78); ctx.lineTo(-58, -50 + Math.sin(t / 120) * 8); ctx.moveTo(30, -78); ctx.lineTo(58, -100); ctx.moveTo(-16, -14); ctx.lineTo(-20, 0); ctx.moveTo(16, -14); ctx.lineTo(20, 0); ctx.stroke();
    ell(ctx, B, 0, -122, 32, 30);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 6; i++) ctx.lineTo(-24 + i * 9.6, -30 + (i % 2) * 7); ctx.stroke();
    ctx.save(); ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 14; ell(ctx, '#ff2d2d', -11, -126, 6, 6); ell(ctx, '#ff2d2d', 11, -126, 6, 6); ctx.restore();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(0, -172); ctx.stroke(); ell(ctx, '#ff2d2d', 0, -174, 5, 5);
    for (const by of [-70, -52]) ell(ctx, '#e63946', 0, by, 5, 5);
    jGift(ctx, 62, -96, 34, 30, '#e63946');
  }
  ctx.restore();
}
function jSynth(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, '#12002b'); g.addColorStop(0.6, '#5a0f6b'); g.addColorStop(1, '#ff3fa4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const hz = H * 0.62, sr = Math.min(W, H) * 0.24;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hz); ctx.clip();
  const sg = ctx.createLinearGradient(0, hz - sr, 0, hz + sr * 0.2); sg.addColorStop(0, '#ffe66d'); sg.addColorStop(1, '#ff2bd6');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W / 2, hz, sr, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#5a0f6b'; for (let i = 0; i < 6; i++) ctx.fillRect(W / 2 - sr, hz - sr * 0.08 - i * sr * 0.14, sr * 2, 3 + i * 0.6);
  ctx.restore();
  ctx.fillStyle = '#0d0221'; ctx.fillRect(0, hz, W, H - hz);
  ctx.strokeStyle = '#ff2bd6'; ctx.lineWidth = 1.5; ctx.shadowColor = '#ff2bd6'; ctx.shadowBlur = 8;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 20, hz); ctx.lineTo(W / 2 + i * 160, H); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const y = hz + Math.pow((i + (t / 500) % 1) / 9, 2) * (H - hz); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.shadowBlur = 0;
}
function jChrome(ctx, text, x, y, size, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `italic 900 ${size}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, '#e0f7ff'); g.addColorStop(0.48, '#6fb7ff'); g.addColorStop(0.52, '#1b1464'); g.addColorStop(1, '#ff9de6');
  ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 18; ctx.strokeText(text, 0, 0);
  ctx.shadowBlur = 0; ctx.fillStyle = g; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function jNeon(ctx, text, x, y, size, col = '#ff2bd6') {
  ctx.save(); ctx.font = `900 ${size}px "Brush Script MT", "Segoe Script", cursive`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.fillStyle = '#fff'; ctx.fillText(text, x, y); ctx.lineWidth = 1.5; ctx.strokeStyle = col; ctx.strokeText(text, x, y);
  ctx.restore();
}
function fxJulHero() {
  const ms = 11500;
  return stage(ms, () => {
    const lines = [...J_HERO_LINES].sort(() => Math.random() - 0.5);
    return { villain: PICK(Object.keys(J_VILLAINS)), l1: lines[0], l2: lines[1], luna: PICK(J_LUNA_LINES), end: PICK(J_END_LINES), gifts: [] };
  }, (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jSynth(ctx, W, H, t);
    const V = J_VILLAINS[st.villain];
    if (t < 2400) {
      const k = Math.min(1, t / 500), sz = Math.min(64, W / 6.5);
      jChrome(ctx, 'SUPER-ASTRID', W / 2, H * 0.3, sz * (0.6 + 0.4 * k), -0.06);
      if (t > 500) jNeon(ctx, '& Luna-Katten', W / 2, H * 0.3 + sz * 0.95, sz * 0.7);
      if (t > 1100) { ctx.font = `800 ${Math.min(18, W / 22)}px ${J_FONT}`; ctx.fillStyle = '#00f0ff'; ctx.textAlign = 'center'; ctx.fillText('DEL I: JULENS SISTE SJANSE', W / 2, H * 0.3 + sz * 1.8); }
      // laserglimt over tittelen
      const sweep = ((t % 1200) / 1200) * (W + 200) - 100;
      ctx.save(); ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 20; ctx.fillRect(sweep, H * 0.3 - 4, 60, 3); ctx.restore();
      return;
    }
    const s = Math.min(1.25, H / 500, W / 320), ground = H * 0.8;
    // skurken
    const vk = Math.min(1, (t - 2400) / 900);
    let vx = W + 80 * s - (W * 0.28 + 80 * s) * (1 - Math.pow(1 - vk, 3)), vy = ground, vr = 0, vs = s * 0.95;
    if (t > 7800) { const k = (t - 7800) / 1000; vx += k * 400 * s; vy -= k * 500 * s; vr = k * 12; vs *= Math.max(0, 1 - k * 0.7); }
    if (vs > 0.05) { ctx.save(); ctx.translate(vx, vy - 60 * s); ctx.rotate(vr); jVillain(ctx, st.villain, 0, 60 * s, vs, t); ctx.restore(); }
    if (jSay(t, 2900, 4600)) { bubble(ctx, Math.min(W - 80, vx), ground - 170 * s, V.line, 18); }
    if (jSay(t, 2500, 4000)) { ctx.save(); ctx.font = `900 ${Math.min(34, W / 12)}px Impact, sans-serif`; ctx.fillStyle = '#39ff14'; ctx.textAlign = 'center'; ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 10; ctx.fillText(V.navn, W / 2, H * 0.12); ctx.restore(); }
    // heltene kommer
    if (t > 4000) {
      const k = Math.min(1, (t - 4000) / 900), e = 1 - Math.pow(1 - k, 3);
      const ax = -100 * s + (W * 0.26 + 100 * s) * e, ay = ground - 90 * s + Math.sin(t / 300) * 10 * s;
      const lx = -60 * s + (W * 0.44 + 60 * s) * e;
      jCape(ctx, ax, ay, s, t, J_RED, '#ffd166', -1, 1.1);
      drawAstrid(ctx, ax, ay, s, { t, arms: t > 6500 && t < 7800 ? 'reach' : 'up', laugh: t > 8000 });
      jShades(ctx, ax, ay, s);
      drawLuna(ctx, lx, ground, s * 0.7, { t, blink: t > 6500 && t < 7800 ? false : t % 1500 < 120 });
      jLunaMask(ctx, lx, ground, s * 0.7, '#00e5ff');
      // stråler
      if (t > 6500 && t < 7800) {
        const p = 0.6 + Math.sin(t / 40) * 0.4;
        RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 4 * s * p; ctx.beginPath(); ctx.moveTo(ax + 40 * s, ay - 88 * s + (i - 2.5) * 4 * s); ctx.lineTo(vx, vy - 60 * s + (i - 2.5) * 6 * s); ctx.stroke(); });
        ctx.save(); ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3; ctx.shadowColor = '#ff1744'; ctx.shadowBlur = 12;
        for (const ex of [-13, 13]) { ctx.beginPath(); ctx.moveTo(lx + ex * s * 0.7, ground - 92 * s * 0.7); ctx.lineTo(vx, vy - 50 * s); ctx.stroke(); }
        ctx.restore();
        bubble(ctx, lx, ground - 120 * s, st.luna, 16);
      }
      if (jSay(t, 4900, 6500)) bubble(ctx, Math.max(90, ax + 30 * s), ay - 170 * s, st.l1, 19);
      if (jSay(t, 8900, 11500)) bubble(ctx, Math.max(90, ax + 30 * s), ay - 170 * s, st.l2, 19);
    }
    // KAPOW
    if (t > 7800 && t < 9000) {
      const k = Math.min(1, (t - 7800) / 250), cx = W * 0.72, cy = ground - 100 * s;
      const spikes = 14, R1 = Math.min(W, H) * 0.3 * k, R2 = R1 * 0.6;
      const star = (r1, r2, fill) => { ctx.fillStyle = fill; ctx.beginPath(); for (let i = 0; i < spikes * 2; i++) { const rr = i % 2 ? r2 : r1, an = i / (spikes * 2) * Math.PI * 2; ctx.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); };
      star(R1 + 8, R2 + 8, '#000'); star(R1, R2, '#fff200'); star(R1 * 0.7, R2 * 0.7, '#ff2bd6');
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.15); ctx.scale(k, k); ctx.font = `900 ${Math.min(60, W / 6)}px Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText('KAPOW!', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('KAPOW!', 0, 0); ctx.restore();
      if (!st.rain) { st.rain = true; for (let i = 0; i < 18; i++) st.gifts.push({ x: R(0, W), y: R(-300, -20), v: R(150, 300), r: R(-1, 1) }); }
    }
    for (const g of st.gifts) { g.y += g.v * dt; g.r += dt; emoji(ctx, '🎁', g.x, g.y, 30, g.r, a); }
    if (t > 9800) { ctx.save(); ctx.font = `900 ${Math.min(20, W / 20)}px Impact, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff200'; ctx.shadowColor = '#ff2bd6'; ctx.shadowBlur = 14; ctx.fillText(st.end, W / 2, H * 0.12); ctx.restore(); }
  });
}

// ---------- J6. Natteheltinnen: på taket i regn og torden ----------
const J_NIGHT_LINES = ['Noen har spist alle pepperkakene. Jeg finner dem.', 'Ribba er i ovnen. Byen er trygg … for nå.',
  'Jeg er ikke helten julen ba om. Men jeg har ren smekke.', 'Støvet gjemmer seg i mørket. Det gjør jeg også.',
  'Hver jul trenger en helt. Denne har bleie.', 'Jeg hører en sokk under sofaen. Den er ikke alene.'];
const J_NIGHT_TAGS = ['Hun vasker. Hun våker. Hun legger seg kl. 19.', 'Kommer til en stue nær deg. I nattøy.',
  'Mørket er redd for henne. Og for støvsugeren.', 'Ingen vet hvem hun er. Alle vet at hun er 19 måneder.'];
function fxJulNatt() {
  const ms = 13000;
  return stage(ms, (W, H) => ({
    rain: Array.from({ length: 140 }, () => ({ x: R(0, W + 200), y: R(0, H), v: R(700, 1100), l: R(12, 24) })),
    blds: Array.from({ length: Math.ceil(W / 45) + 1 }, (_, i) => ({ x: i * 45 + R(-8, 8), w: R(34, 52), h: R(H * 0.18, H * 0.42), wins: Array.from({ length: 12 }, () => Math.random() < 0.35) })),
    flashes: [2600, 6300, 9300].map(at => ({ at, bolt: (() => { const p = [[R(W * 0.1, W * 0.5), 0]]; while (p[p.length - 1][1] < H * 0.55) { const [x, y] = p[p.length - 1]; p.push([x + R(-35, 35), y + R(20, 45)]); } return p; })() })),
    line: PICK(J_NIGHT_LINES), tag: PICK(J_NIGHT_TAGS), sign: PICK(['🐾', '⭐', '🍪', '🎄']),
  }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jNight(ctx, W, H, '#03040a', '#1a1f3a');
    // signal på skyene
    if (t > 1200) {
      const k = Math.min(1, (t - 1200) / 800), cx = W * 0.7, cy = H * 0.14;
      ctx.save(); ctx.globalAlpha = a * 0.22 * k; ctx.fillStyle = '#fff3bf';
      ctx.beginPath(); ctx.moveTo(W * 0.12 - 10, H); ctx.lineTo(W * 0.12 + 10, H); ctx.lineTo(cx + 55, cy); ctx.lineTo(cx - 55, cy); ctx.fill();
      ctx.globalAlpha = a * 0.85 * k; ctx.shadowColor = '#fff3bf'; ctx.shadowBlur = 30; ell(ctx, '#fff3bf', cx, cy, 58, 40); ctx.restore();
      emoji(ctx, st.sign, cx, cy, 46, 0, a * k * 0.9);
    }
    // skyer
    for (let i = 0; i < 6; i++) ell(ctx, 'rgba(40,44,70,.85)', ((i * 170 + t / 40) % (W + 300)) - 150, H * 0.06 + (i % 3) * 30, 120, 32);
    // byen
    for (const b of st.blds) {
      const y = H * 0.78 - b.h; ctx.fillStyle = '#0a0c18'; ctx.fillRect(b.x, y, b.w, b.h + H * 0.3);
      b.wins.forEach((on, i) => { if (on) { ctx.fillStyle = i % 5 === 0 ? '#ff6b6b' : '#ffd166'; ctx.fillRect(b.x + 6 + (i % 3) * 12, y + 10 + Math.floor(i / 3) * 18, 6, 9); } });
    }
    // taket i forgrunnen
    const s = Math.min(1.3, H / 480, W / 300), roof = H * 0.74;
    ctx.fillStyle = '#121423'; ctx.fillRect(W * 0.32, roof, W * 0.68, H - roof);
    ctx.fillStyle = '#23263b'; ctx.fillRect(W * 0.3, roof - 6, W * 0.7, 10);
    rrect(ctx, '#1a1c2c', W * 0.84, roof - 80 * s, 36 * s, 80 * s, 3); ctx.fillStyle = '#23263b'; ctx.fillRect(W * 0.84 - 4 * s, roof - 84 * s, 44 * s, 10 * s);
    // lyn
    let flash = 0;
    for (const f of st.flashes) {
      const age = t - f.at;
      if (age >= 0 && age < 400) {
        flash = Math.max(flash, 1 - age / 400);
        ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.shadowColor = '#bde0ff'; ctx.shadowBlur = 20; ctx.globalAlpha = a * (1 - age / 400);
        ctx.beginPath(); f.bolt.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
      }
    }
    // Luna i mørket bak: bare øynene, helt synlig når det lyner
    const lx = W * 0.82, ls = s * 0.6;
    ctx.save(); ctx.globalAlpha = a * (0.12 + flash * 0.88);
    drawLuna(ctx, lx, roof - 4, ls, { t });
    ctx.restore();
    if (flash < 0.5 && !(t % 2300 < 150)) { ctx.save(); ctx.shadowColor = '#c8e64a'; ctx.shadowBlur = 12; ell(ctx, '#c8e64a', lx - 13 * ls, roof - 4 - 92 * ls, 5, 4); ell(ctx, '#c8e64a', lx + 13 * ls, roof - 4 - 92 * ls, 5, 4); ctx.restore(); }
    // Astrid på kanten, kappa blafrer i vinden
    let ax = W * 0.5, ay = roof - 4, jump = 0;
    if (t > 11000) { jump = (t - 11000) / 2000; ax -= jump * W * 0.25; ay -= Math.sin(jump * Math.PI) * 120 * s - jump * jump * 200 * s; }
    jCape(ctx, ax, ay, s, t * 1.6, '#1b1b2f', '#5a189a', 1, 1.15 + jump * 0.4);
    drawAstrid(ctx, ax, ay, s, { t, arms: jump > 0 ? 'up' : 'down' });
    jMask(ctx, ax, ay, s, '#1b1b2f');
    // regn
    ctx.strokeStyle = 'rgba(170,190,230,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const r of st.rain) { r.y += r.v * dt; r.x -= r.v * dt * 0.25; if (r.y > H) { r.y = -20; r.x = R(0, W + 200); } ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.25, r.y - r.l); }
    ctx.stroke();
    if (flash) { ctx.fillStyle = `rgba(220,235,255,${flash * 0.55})`; ctx.fillRect(0, 0, W, H); }
    // replikker som filmtekst
    if (jSay(t, 700, 2500)) jCaption(ctx, W, H, 'Byen sover.', 'Astrid');
    else if (jSay(t, 2700, 4800)) jCaption(ctx, W, H, 'Men julen … sover aldri.', 'Astrid');
    else if (jSay(t, 5000, 6200)) jCaption(ctx, W, H, 'Mjau.', 'Luna, fra mørket');
    else if (jSay(t, 6400, 9100)) jCaption(ctx, W, H, st.line, 'Astrid');
    else if (jSay(t, 9400, 11000)) jCaption(ctx, W, H, 'Jeg er … JULENATTEN.', 'Astrid', 28);
    if (t > 11000) {
      ctx.save(); ctx.globalAlpha = a * Math.min(1, (t - 11000) / 500);
      ctx.font = `900 ${Math.min(46, W / 8)}px Georgia, serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#e9ecef'; ctx.shadowColor = '#000'; ctx.shadowBlur = 12;
      ctx.fillText('NATTEHELTINNEN', W / 2, H * 0.35);
      ctx.font = `italic 600 ${Math.min(16, W / 26)}px Georgia, serif`; ctx.fillText(st.tag, W / 2, H * 0.35 + 32);
      ctx.restore();
    }
  });
}

// ---------- J7. Julekonsert ----------
function fxJulSang() {
  const ms = 8000;
  return stage(ms, () => ({ notes: [], next: 0 }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    jRoom(ctx, W, H, t);
    const s = Math.min(1.35, H / 470, W / 300), floor = H * 0.88;
    const ax = W * 0.3, lx = W * 0.7;
    // spotlys
    for (const x of [ax, lx]) { ctx.save(); ctx.globalAlpha = a * 0.18; ctx.fillStyle = '#fff3bf'; ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x + 110 * s, floor); ctx.lineTo(x - 110 * s, floor); ctx.fill(); ctx.restore(); }
    const lunaSings = t > 2500 && t < 4800, astridSings = t < 2500 || (t > 4800 && t < 6500);
    if (t > st.next) {
      st.next = t + 180;
      if (astridSings) st.notes.push({ x: ax, y: floor - 150 * s, vx: R(-40, 40), ch: PICK(['🎵', '🎶']), born: t });
      if (lunaSings) st.notes.push({ x: lx, y: floor - 110 * s, vx: R(-80, 80), ch: PICK(['🎵', '🎶', '💥', '🙀']), born: t });
    }
    for (const n of st.notes) { const age = (t - n.born) / 1000; if (age < 2) emoji(ctx, n.ch, n.x + n.vx * age + Math.sin(age * 6) * 10, n.y - age * 110, 26, Math.sin(age * 4) * 0.3, a * (1 - age / 2)); }
    // julekule på veggen som sprekker når Luna synger
    const bx = W * 0.5, by = H * 0.3;
    if (t < 3500) { ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, 40); ctx.lineTo(bx, by - 18); ctx.stroke(); ell(ctx, '#e63946', bx + (t > 2800 ? Math.sin(t / 25) * 4 : 0), by, 18, 18); }
    else if (t < 4600) { const k = (t - 3500) / 1100; for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; tri(ctx, '#e63946', bx + Math.cos(an) * k * 90, by + Math.sin(an) * k * 90 + k * k * 160, bx + Math.cos(an) * k * 90 + 8, by + Math.sin(an) * k * 90 + k * k * 160, bx + Math.cos(an) * k * 90 + 3, by + Math.sin(an) * k * 90 + k * k * 160 + 10); } emoji(ctx, '💥', bx, by, 50 * (1 - k * 0.5), 0, a * (1 - k)); }
    drawAstrid(ctx, ax, floor, s, { t, arms: astridSings ? 'up' : t > 6500 ? 'clap' : 'down', laugh: t > 4600 });
    jHatAstrid(ctx, ax, floor, s, t);
    drawLuna(ctx, lx, floor - (lunaSings ? Math.abs(Math.sin(t / 150)) * 10 : 0), s * 0.8, { t, blink: lunaSings });
    jHatLuna(ctx, lx, floor - (lunaSings ? Math.abs(Math.sin(t / 150)) * 10 : 0), s * 0.8, t);
    if (jSay(t, 300, 2500)) bubble(ctx, ax, floor - 175 * s, 'Ho-ho-hoooo 🎶', 22);
    else if (jSay(t, 2500, 4800)) bubble(ctx, lx, floor - 140 * s, 'MJAAAUUUUU 🎶', 22);
    else if (jSay(t, 4800, 6500)) bubble(ctx, ax, floor - 175 * s, 'IGJEN! IGJEN!', 22);
    else if (t > 6500) bubble(ctx, lx, floor - 140 * s, 'Nei.', 24);
    if (t > 5000) banner(ctx, W, H * 0.13, 'Julekonsert. Ingen refusjon. 🎤', 24);
  });
}

// ================= Natteheltinnen løser julemysterier =================
// Mørke detektivfilmer: saksnummer, lommelykt, spor, avsløring og stempel. Luna er med som
// stor kosetiger eller som enhjørning.

const TIGER = { fur: '#f08c2e', belly: '#fff4e6', stripes: '#3b2314' };
const drawTiger = (ctx, x, y, s, o = {}) => drawLuna(ctx, x, y, s, { ...TIGER, ...o });

// Tittelkort med skrivemaskintekst.
function jCaseCard(ctx, W, H, t, nr, title) {
  ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.min(15, W / 26)}px "Courier New", monospace`; ctx.fillStyle = '#9aa0a6';
  ctx.fillText('NATTEHELTINNEN', W / 2, H * 0.36);
  ctx.font = `900 ${Math.min(40, W / 9)}px "Courier New", monospace`; ctx.fillStyle = '#f1f3f5';
  ctx.fillText(`SAK #${nr}`, W / 2, H * 0.44);
  const n = Math.floor(Math.max(0, t - 400) / 55);
  let fs = Math.min(24, W / 15); ctx.font = `italic 700 ${fs}px Georgia, serif`;
  while (ctx.measureText(title).width > W - 30 && fs > 12) { fs--; ctx.font = `italic 700 ${fs}px Georgia, serif`; }
  ctx.fillStyle = '#ffd166'; ctx.fillText(title.slice(0, n) + (n < title.length && Math.floor(t / 250) % 2 ? '▌' : ''), W / 2, H * 0.53);
}
// Mørk stue med regn på vinduet og lyn av og til.
const jFloor = H => Math.min(H * 0.88, H - 150);   // gulvet over filmteksten nederst
function jNoirRoom(ctx, W, H, t, floor = jFloor(H)) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141826'); g.addColorStop(1, '#232838');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1a1d29'; ctx.fillRect(0, floor, W, H - floor);
  const flash = (t % 4700) < 160;
  const wx = W * 0.62, wy = H * 0.14, ww = Math.min(150, W * 0.32), wh = ww * 1.15;
  rrect(ctx, '#2d3142', wx - 6, wy - 6, ww + 12, wh + 12, 4); rrect(ctx, flash ? '#c8d6ff' : '#0b0f1e', wx, wy, ww, wh, 3);
  ctx.strokeStyle = 'rgba(150,170,220,.5)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < 16; i++) { const rx = wx + ((i * 23) % ww), ry = wy + ((i * 41 + t / 2) % wh); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); }
  ctx.stroke();
  ctx.fillStyle = '#2d3142'; ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh); ctx.fillRect(wx, wy + wh / 2 - 2, ww, 4);
  // persienneskygger over gulvet
  ctx.fillStyle = flash ? 'rgba(200,214,255,.18)' : 'rgba(120,140,200,.06)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(wx, wy + i * wh / 5); ctx.lineTo(wx + ww, wy + i * wh / 5); ctx.lineTo(wx + ww * 0.4, floor + i * 12); ctx.lineTo(wx - ww * 0.8, floor + i * 12); ctx.fill(); }
}
// Mørke over alt, med et lyst felt fra lommelykta.
function jDark(ctx, W, H, x, y, r, amount = 0.82) {
  if (amount <= 0) return;
  const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r);
  g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(1, `rgba(0,0,8,${amount})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// Stempel: «SAK LØST» eller «SAK HENLAGT».
function jStamp(ctx, W, H, t0, t, text, col = '#e03131') {
  if (t < t0) return;
  const k = Math.min(1, (t - t0) / 220), sc = 2.2 - 1.2 * k;
  ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.rotate(-0.18); ctx.scale(sc, sc); ctx.globalAlpha *= k;
  const fs = Math.min(40, W / 9); ctx.font = `900 ${fs}px "Courier New", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 30;
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -fs * 0.8, w, fs * 1.6);
  ctx.fillStyle = col; ctx.fillText(text, 0, 2);
  ctx.restore();
}
// Astrid som detektiv: kappe, maske og forstørrelsesglass.
function jDetective(ctx, x, y, s, t, o = {}) {
  jCape(ctx, x, y, s, t, '#1b1b2f', '#5a189a', o.dir || -1, 1);
  drawAstrid(ctx, x, y, s, { t, arms: o.arms || 'reach', walk: o.walk, laugh: o.laugh });
  jMask(ctx, x, y, s, '#1b1b2f');
  if (o.glass !== false && (o.arms || 'reach') === 'reach') emoji(ctx, '🔍', x + 46 * s, y - 96 * s, 30 * s, -0.3);
}
// Maske på Astrid når hun rir enhjørning-Luna (samme plassering som drawUnicornRider).
function jRiderMask(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  jMask(ctx, -4 * s, -50 * s + 30 * s * 0.7, s * 0.7, '#1b1b2f');
  ctx.restore();
}
function jHearts(ctx, st, t, x, y, a) {
  if (!st.hearts) st.hearts = [];
  if (Math.random() < 0.25) st.hearts.push({ x: x + R(-60, 60), y, born: t, ph: R(0, 6) });
  for (const h of st.hearts) { const age = (t - h.born) / 1000; if (age < 1.8) emoji(ctx, '💖', h.x + Math.sin(age * 4 + h.ph) * 12, h.y - age * 90, 22, 0, a * (1 - age / 1.8)); }
}

// ---------- M1. Saken om de forsvunne pepperkakene (Luna er kosetiger) ----------
const J_M1_CLUES = ['Det eneste sporet: smuler. Og … hår. Mye hår.', 'Smulene førte østover. Mot sofaen. Selvfølgelig.', 'Noen hadde vært her. Noen med poter.'];
function fxSak1() {
  const ms = 14000;
  return stage(ms, () => ({ clue: PICK(J_M1_CLUES), crumbs: Array.from({ length: 16 }, (_, i) => ({ k: i / 15, dy: R(-6, 6) })) }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    if (t < 2600) return jCaseCard(ctx, W, H, t, 1, 'De forsvunne pepperkakene');
    const tt = t - 2600, s = Math.min(1.3, H / 480, W / 300), floor = jFloor(H);
    jNoirRoom(ctx, W, H, t, floor);
    // bord med tom tallerken
    rrect(ctx, '#3b2f2a', W * 0.04, floor - 80 * s, 80 * s, 12 * s, 3); ctx.fillStyle = '#3b2f2a'; ctx.fillRect(W * 0.04 + 8 * s, floor - 70 * s, 8 * s, 70 * s); ctx.fillRect(W * 0.04 + 64 * s, floor - 70 * s, 8 * s, 70 * s);
    ell(ctx, '#e9ecef', W * 0.04 + 40 * s, floor - 84 * s, 30 * s, 6 * s);
    // sofa til høyre
    const sx = W * 0.78;
    rrect(ctx, '#5c2b2b', sx - 110 * s, floor - 95 * s, 220 * s, 60 * s, 18 * s);
    rrect(ctx, '#7a3636', sx - 100 * s, floor - 60 * s, 200 * s, 45 * s, 10 * s);
    rrect(ctx, '#5c2b2b', sx - 125 * s, floor - 75 * s, 30 * s, 60 * s, 12 * s); rrect(ctx, '#5c2b2b', sx + 95 * s, floor - 75 * s, 30 * s, 60 * s, 12 * s);
    // tigeren på sofaen
    const reveal = tt > 5400;
    const tigerY = floor - 50 * s, ts = s * 1.25;
    // før avsløringen: bare en skygge og to lysende øyne i mørket
    ctx.save(); if (!reveal) ctx.globalAlpha = a * 0.06;
    drawTiger(ctx, sx, tigerY, ts, { t, blink: tt > 9200 && Math.floor(t / 900) % 2 === 0, wink: tt > 6400 && tt < 7000 });
    ctx.restore();
    if (reveal) {
      for (let i = 0; i < 6; i++) ell(ctx, '#b5651d', sx - 12 * ts + i * 5 * ts, tigerY - 64 * ts + (i % 2) * 4, 2.5, 2.5);
      emoji(ctx, '🍪', sx + 38 * ts, tigerY - 10 * ts, 22 * s, 0.4);
    }
    // smulespor
    for (const c of st.crumbs) ell(ctx, '#c98b4a', W * 0.12 + c.k * (sx - W * 0.2), floor - 6 + c.dy, 3, 2.5);
    // Astrid følger sporet
    const ak = Math.min(1, tt / 5000), ax = W * 0.14 + ak * W * 0.3;
    if (tt < 8600) jDetective(ctx, ax, floor, s, t, { walk: tt < 5000, arms: reveal ? 'down' : 'reach' });
    else {
      // klem med tigeren
      const hx = sx - 70 * s;
      jCape(ctx, hx, floor, s, t, '#1b1b2f', '#5a189a', -1, 1);
      drawAstrid(ctx, hx, floor, s, { t, arms: 'up', laugh: true });
      jMask(ctx, hx, floor, s, '#1b1b2f');
      jHearts(ctx, st, t, sx - 30 * s, tigerY - 120 * ts, a);
    }
    // lommelykt
    const fx = reveal ? sx : ax + 90 * s + Math.sin(t / 300) * 20, fy = reveal ? tigerY - 60 * ts : floor - 20;
    jDark(ctx, W, H, fx, fy, (reveal ? 220 : 120) * s, reveal ? Math.max(0, 0.9 - (tt - 5400) / 600) : 0.9);
    if (!reveal && t % 2500 > 160) { ctx.save(); ctx.shadowColor = '#c8e64a'; ctx.shadowBlur = 12; for (const d of [-1, 1]) ell(ctx, '#c8e64a', sx + d * 13 * ts, tigerY - 92 * ts, 6, 4.5); ctx.restore(); }
    if (jSay(tt, 200, 2200)) jCaption(ctx, W, H, 'Klokka var 23.14. Pepperkakene var borte.', 'Astrid');
    else if (jSay(tt, 2400, 4800)) jCaption(ctx, W, H, st.clue, 'Astrid');
    else if (jSay(tt, 4900, 5500)) jCaption(ctx, W, H, '…', '');
    if (jSay(tt, 5600, 7400)) bubble(ctx, sx, tigerY - 150 * ts, 'Hvilke pepperkaker? 😇', 20);
    else if (jSay(tt, 7500, 8600)) bubble(ctx, ax, floor - 175 * s, 'Saken er løst.', 22);
    else if (tt > 8700) { bubble(ctx, sx + 20 * s, tigerY - 150 * ts, 'Purrrrrr …', 22); jCaption(ctx, W, H, 'Straffen: tvungen kos. Livstid.', 'Natteheltinnen'); }
    jStamp(ctx, W, H, 2600 + 9200, t, 'SAK LØST ✔');
  });
}

// ---------- M2. Julestjerna som forsvant (Luna er enhjørning) ----------
function jVacuum(ctx, x, y, s, t) {
  ell(ctx, '#111', x, y - 8 * s, 40 * s, 12 * s); ell(ctx, '#3a3d46', x, y - 14 * s, 38 * s, 11 * s);
  ell(ctx, Math.floor(t / 400) % 2 ? '#51cf66' : '#2b8a3e', x + 18 * s, y - 16 * s, 3 * s, 3 * s);
}
function fxSak2() {
  const ms = 14500;
  return stage(ms, () => ({ trail: [], balls: J_TREE_BALLS.map(b => [...b]), line: PICK(['Ingen suger opp julen på min vakt.', 'Neste gang: støvsug rundt treet.', 'Sett den på laveste effekt. For alltid.']) }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    if (t < 2600) return jCaseCard(ctx, W, H, t, 2, 'Julestjerna som forsvant');
    const tt = t - 2600, s = Math.min(1.25, H / 480, W / 300), floor = jFloor(H);
    jNoirRoom(ctx, W, H, t, floor);
    const tx = W * 0.25, ts = s * 0.95, top = floor - 262 * ts;
    const starHome = tt > 9300;
    jTree(ctx, tx, floor, ts, t, { balls: st.balls, noStar: !starHome });
    // glitterspor på gulvet
    for (let i = 0; i < 12; i++) emoji(ctx, '✨', tx + 60 * s + i * (W * 0.6 / 12), floor - 8 + Math.sin(i) * 4, 12, 0, a * (0.5 + 0.5 * Math.sin(t / 200 + i)));
    // støvsugeren med stjerna på
    const vk = tt < 6200 ? 0 : Math.min(1, (tt - 6200) / 1200);
    const vx = W * 0.86 + Math.sin(t / 700) * W * 0.05 * (1 - vk), vy = floor;
    jVacuum(ctx, vx, vy, s, t);
    if (tt < 7600) jStar(ctx, vx, vy - 30 * s, 16 * s, J_GOLD, t / 500);
    else if (!starHome) {
      // regnbuen løfter stjerna tilbake til toppen
      const k = Math.min(1, (tt - 7600) / 1700), x = vx + (tx - vx) * k, y = vy - 30 * s + (top - vy + 30 * s) * k - Math.sin(k * Math.PI) * 120 * s;
      jStar(ctx, x, y, 16 * s, J_GOLD, t / 150);
      st.trail.push({ x, y }); if (st.trail.length > 40) st.trail.shift();
      rainbowTrail(ctx, st.trail, s * 0.6);
    }
    if (tt > 3600 && tt < 6000) { ctx.save(); ctx.font = `italic 900 ${Math.min(26, W / 14)}px Georgia, serif`; ctx.fillStyle = '#9aa0a6'; ctx.textAlign = 'center'; ctx.fillText('biiip … biiip …', vx, vy - 70 * s); ctx.restore(); }
    // Astrid: først detektiv, så kommer enhjørning-Luna og hun rir
    if (tt < 4800) jDetective(ctx, W * 0.5, floor, s, t, { arms: 'reach' });
    else {
      const k = Math.min(1, (tt - 4800) / 900), ux = -100 * s + (W * 0.6 + 100 * s) * (1 - Math.pow(1 - k, 3));
      if (tt < 5300) { ctx.save(); ctx.globalAlpha = a * (1 - (tt - 4800) / 500); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      const S = s * 0.95, uy = floor - Math.abs(Math.sin(t / 160)) * 10 * s;
      drawUnicornRider(ctx, ux, uy, S, t, { arms: tt > 7600 && tt < 9300 ? 'reach' : 'up' });
      jRiderMask(ctx, ux, uy, S);
      if (tt > 7600 && tt < 9300) {
        const hx = ux + 62 * S, hy = uy - 104 * S;   // spissen av hornet
        RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = a * 0.8; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy + i * 2); ctx.lineTo(vx, vy - 30 * s + i * 3); ctx.stroke(); });
        ctx.globalAlpha = a;
      }
    }
    if (starHome) { ctx.save(); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 40; jStar(ctx, tx, top, 22 * ts, J_GOLD, Math.sin(t / 300) * 0.1); ctx.restore(); }
    jDark(ctx, W, H, tt < 4800 ? tx : vx, tt < 4800 ? top + 40 * s : vy - 40 * s, 170 * s, tt < 4800 ? 0.78 : Math.max(0, 0.78 - (tt - 4800) / 2000));
    if (jSay(tt, 200, 2300)) jCaption(ctx, W, H, 'Toppen av treet. Tom. Noen hadde tatt stjerna.', 'Astrid');
    else if (jSay(tt, 2400, 4700)) jCaption(ctx, W, H, 'Glitter på gulvet. Og en lyd. En stille, rund lyd.', 'Astrid');
    else if (jSay(tt, 4900, 6100)) jCaption(ctx, W, H, 'Enhjørning-Luna. Min eneste partner.', 'Astrid');
    else if (jSay(tt, 6200, 7600)) jCaption(ctx, W, H, 'Robotstøvsugeren. Den var alltid … litt for stille.', 'Astrid');
    else if (jSay(tt, 7700, 9200)) jCaption(ctx, W, H, 'Mjau-hiiii! 🦄', 'Enhjørning-Luna');
    else if (tt > 9600) jCaption(ctx, W, H, st.line, 'Natteheltinnen');
    jStamp(ctx, W, H, 2600 + 9600, t, 'SAK LØST ✔');
  });
}

// ---------- M3. Hvem spiste nissens grøt? (konfrontasjon) ----------
function drawNisse(ctx, x, y, s, t, o = {}) {
  drawAdult(ctx, x, y, s, { hairStyle: 'short', hair: '#f1f3f5', top: '#c92a2a', pants: '#8b1e1e', shoe: '#222', t, ...o });
  const headY = y - 180 * s;
  ell(ctx, '#f8f9fa', x, headY + 16 * s, 20 * s, 18 * s);       // skjegg
  ell(ctx, '#f1f3f5', x, headY + 8 * s, 12 * s, 5 * s);          // bart
  jHat(ctx, x, headY - 14 * s, s * 0.7, t, 0.1);
}
function fxSak3() {
  const ms = 15000;
  return stage(ms, () => ({}), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    if (t < 2600) return jCaseCard(ctx, W, H, t, 3, 'Hvem spiste nissens grøt?');
    const tt = t - 2600, floor = jFloor(H);
    // konfrontasjonsrom: vegg med høydestreker
    ctx.fillStyle = '#2b2f3a'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#1a1d26'; ctx.fillRect(0, floor, W, H - floor);
    const s = Math.min(1.0, H / 560, W / 380), cm = 1.2 * s;
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.font = `700 12px ${J_FONT}`; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.textAlign = 'left';
    for (let h = 50; h <= 250; h += 50) { const y = floor - h * cm; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.fillText(h + ' cm', 6, y - 4); }
    // de mistenkte
    const xs = [W * 0.2, W * 0.5, W * 0.8];
    const sus = tt > 1800;
    if (sus) {
      drawTiger(ctx, xs[0], floor, s * 1.25, { t, blink: t % 2600 < 150 });
      drawPappa(ctx, xs[1], floor, s * 1.05, { t, arms: 'hold' });
      drawNisse(ctx, xs[2], floor, s * 1.05, t, { arms: tt > 9800 ? 'open' : 'down' });
      // nummerskilt over hodet på hver mistenkt
      xs.forEach((x, i) => { const y = floor - 240 * cm; rrect(ctx, '#f8f9fa', x - 18, y, 36, 26, 4); ctx.fillStyle = '#111'; ctx.font = `900 18px ${J_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y + 14); ctx.textBaseline = 'alphabetic'; });
    } else {
      // tom grøtbolle til nissen
      ell(ctx, '#8d5524', W / 2, floor - 10, 50 * s, 20 * s); ell(ctx, '#f1e3c8', W / 2, floor - 22, 44 * s, 10 * s); ell(ctx, '#d9c7a6', W / 2, floor - 22, 36 * s, 7 * s);
      ctx.font = `italic 700 ${Math.min(18, W / 20)}px Georgia, serif`; ctx.fillStyle = '#ffd166'; ctx.textAlign = 'center'; ctx.fillText('«Til nissen»', W / 2, floor - 60 * s);
    }
    // Astrid går langs rekken med forstørrelsesglasset
    const stops = [W * 0.08, xs[0] + 55 * s, xs[1] + 55 * s, xs[2] - 70 * s], times = [1800, 3800, 5800];
    let ax = stops[0], walking = false;
    times.forEach((tm, i) => { if (tt >= tm) { const k = Math.min(1, (tt - tm) / 700); ax = stops[i] + (stops[i + 1] - stops[i]) * k; walking = k < 1; } });
    const twist = tt > 8300;
    const as = s * 0.85, ay = floor;
    jDetective(ctx, ax, ay, as, t, { arms: twist ? (tt > 9800 ? 'up' : 'down') : 'reach', walk: walking, laugh: tt > 9800 });
    if (twist) {
      // grøt i håret!
      const k = Math.min(1, (tt - 8300) / 400);
      for (const [gx, gy, r] of [[-20, -142, 9], [6, -150, 11], [24, -136, 8], [-6, -132, 6]]) ell(ctx, '#fff8e7', ax + gx * as, ay + gy * as, r * as * k, r * as * 0.8 * k);
      if (tt > 8300 && tt < 9800) emoji(ctx, '❗', ax, ay - 190 * as, 40 * as);
    }
    if (jSay(tt, 200, 1800)) jCaption(ctx, W, H, 'Grøten til nissen. Borte. Ikke et riskorn igjen.', 'Astrid');
    else if (jSay(tt, 2000, 3700)) jCaption(ctx, W, H, 'Mistenkt 1: Tiger-Luna. Motiv: alltid sulten.', 'Astrid');
    else if (jSay(tt, 3800, 5700)) jCaption(ctx, W, H, 'Mistenkt 2: Pappa. Alibi: en Kvikk Lunsj.', 'Astrid');
    else if (jSay(tt, 5800, 8000)) jCaption(ctx, W, H, 'Mistenkt 3: Nissen selv. Påstår han er offeret.', 'Astrid');
    else if (jSay(tt, 8300, 10200)) jCaption(ctx, W, H, 'Vent. Hvorfor er det grøt i MITT hår?', 'Astrid', 24);
    else if (tt > 10300) jCaption(ctx, W, H, 'Noen saker er best å ikke løse.', 'Natteheltinnen');
    if (jSay(tt, 9000, 10300)) bubble(ctx, xs[0], floor - 150 * s * 1.25, '…', 22);
    if (jSay(tt, 9300, 10800)) bubble(ctx, xs[2], floor - 225 * s, 'Ho … ho?', 20);
    jStamp(ctx, W, H, 2600 + 10400, t, 'SAK HENLAGT', '#5c7cfa');
  });
}

// ---------- M4. Byen uten julelys (enhjørning-Luna og Støvnissen) ----------
function fxSak4() {
  const ms = 15500;
  return stage(ms, (W, H) => ({
    blds: Array.from({ length: Math.ceil(W / 48) + 1 }, (_, i) => ({ x: i * 48 + R(-6, 6), w: R(36, 50), h: R(H * 0.16, H * 0.36), wins: Array.from({ length: 12 }, () => Math.random() < 0.6) })),
    trail: [], fw: [],
  }), (ctx, st, t, dt, W, H) => {
    const a = jIn(t, ms); ctx.globalAlpha = a;
    if (t < 2600) return jCaseCard(ctx, W, H, t, 4, 'Byen uten julelys');
    const tt = t - 2600, s = Math.min(1.15, H / 520, W / 320);
    jNight(ctx, W, H, '#04050c', '#161a33');
    // Natteheltinnen rir enhjørning-Luna over byen, og lysene tennes bak dem
    const k = Math.max(0, Math.min(1, (tt - 2300) / 5200));
    const rx = -150 * s + (W * 0.95 + 150 * s) * k, ry = H * 0.42 - Math.sin(k * Math.PI) * H * 0.12;
    const allOn = tt > 9600;
    const base = jFloor(H);
    for (const b of st.blds) {
      const y = base - b.h, lit = allOn || (b.x < rx - 60 * s && b.x < W * 0.8);
      ctx.fillStyle = '#0a0c18'; ctx.fillRect(b.x, y, b.w, b.h + H);
      b.wins.forEach((on, i) => { if (on) { ctx.fillStyle = lit ? (i % 4 === 0 ? '#ff6b6b' : i % 4 === 1 ? '#69db7c' : '#ffd166') : '#1c2033'; ctx.fillRect(b.x + 6 + (i % 3) * 12, y + 10 + Math.floor(i / 3) * 18, 6, 9); } });
      if (lit) { for (let j = 0; j < 5; j++) ell(ctx, ['#ff6b6b', '#ffd43b', '#69db7c', '#74c0fc'][(j + Math.floor(t / 300)) % 4], b.x + 4 + j * (b.w - 8) / 4, y + 3 + Math.sin(j) * 2, 2.5, 2.5); }
    }
    ctx.fillStyle = '#0d1020'; ctx.fillRect(0, base, W, H - base);
    if (k > 0 && k < 1) {
      st.trail.push({ x: rx - 40 * s, y: ry - 36 * s }); if (st.trail.length > 90) st.trail.shift();
      rainbowTrail(ctx, st.trail, s * 0.9);
      const rot = -Math.cos(k * Math.PI) * 0.25;
      drawUnicornRider(ctx, rx, ry, s, t, { rot });
      jRiderMask(ctx, rx, ry, s, rot);
    }
    // Støvnissen sover på taket med støpselet
    const nx = W * 0.82, ny = base - 4;
    if (tt > 7400) {
      jVillain(ctx, 'stov', nx, ny, s * 0.75, 0);
      ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx - 30 * s, ny - 20 * s); ctx.quadraticCurveTo(nx - 80 * s, ny + 10, nx - 120 * s, ny - 5); ctx.stroke();
      rrect(ctx, '#ddd', nx - 128 * s, ny - 12, 14, 10, 2);
      if (!allOn) emoji(ctx, '💤', nx + 30 * s, ny - 110 * s + Math.sin(t / 300) * 6, 30 * s);
    }
    if (tt > 7600) {
      // Natteheltinnen lander ved siden av
      const lx = W * 0.5;
      drawUnicornRider(ctx, lx, base - 4, s, t, { arms: allOn ? 'up' : 'reach' });
      jRiderMask(ctx, lx, base - 4, s);
    }
    if (allOn) {
      if (Math.random() < 0.08) { const cx = R(W * 0.1, W * 0.9), cy = R(H * 0.1, H * 0.35), c = PICK(NEON); for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2, sp = R(80, 220); st.fw.push({ x: cx, y: cy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, c, born: t }); } }
      for (const p of st.fw) { const age = (t - p.born) / 1000; if (age < 1.2) { p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ell(ctx, p.c, p.x, p.y, 2.5, 2.5); } }
    }
    if (jSay(tt, 200, 2200)) jCaption(ctx, W, H, 'Lillejulaften. Hele byen. Mørk.', 'Astrid');
    else if (jSay(tt, 2400, 5000)) jCaption(ctx, W, H, 'Regnbuen til Enhjørning-Luna lyser opp alt den rører.', 'Astrid');
    else if (jSay(tt, 5100, 7400)) jCaption(ctx, W, H, 'Men ett hus var fortsatt mørkt. Ett hus … med snorking.', 'Astrid');
    else if (jSay(tt, 7600, 8800)) jCaption(ctx, W, H, 'Zzz … det var for lyst til å sove …', 'Støvnissen');
    else if (jSay(tt, 8900, 9600)) jCaption(ctx, W, H, 'Sov du. Men med lysene PÅ.', 'Astrid', 24);
    else if (tt > 9700) jCaption(ctx, W, H, 'Byen har lys igjen. Natteheltinnen har leggetid.', 'Natteheltinnen');
    jStamp(ctx, W, H, 2600 + 9900, t, 'SAK LØST ✔');
  });
}

const JUL_EFFECTS = [fxJulTre, fxJulSlede, fxJulPakke, fxJulSno, fxJulHero, fxJulNatt, fxJulSang, fxSak1, fxSak2, fxSak3, fxSak4];
// Velger en julefilm, men ikke den samme som sist.
let lastJul = -1;
function pickJulEffect() {
  let i; do { i = Math.floor(Math.random() * JUL_EFFECTS.length); } while (i === lastJul && JUL_EFFECTS.length > 1);
  lastJul = i; return JUL_EFFECTS[i];
}
