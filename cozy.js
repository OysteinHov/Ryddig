// Kosefilmen: Marte og Astrid koser seg i stua, Luna sover på sofaen,
// og til slutt kommer pappa inn med Kvikk Lunsj. Ca. 26 sekunder. Trykk for å hoppe over.

// Voksen tegnefigur. o.hairStyle: 'long' eller 'short'. o.arms: 'down', 'open', 'hug', 'up', 'cover', 'wave', 'hold'.
// o.part: 'body' (uten armer), 'arms' (bare armer) eller utelatt (alt).
function drawAdult(ctx, x, y, s, o = {}) {
  const t = o.t || 0, SK = '#FFD15C', TOP = o.top, PANTS = o.pants, HAIR = o.hair, SHOE = o.shoe || '#333';
  const hip = o.kneel ? -50 : -84, shoulder = hip - 70, headY = shoulder - 26;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  if (o.part !== 'arms') {
    const sway = Math.sin(t / 400) * 1.5;
    if (o.hairStyle === 'long') { ell(ctx, HAIR, sway, headY + 4, 25, 26); rrect(ctx, HAIR, -25 + sway, headY, 50, 80, 16); }
    // bein
    ctx.strokeStyle = PANTS; ctx.lineWidth = 17;
    let feet;
    if (o.kneel) feet = [[-16, -8], [16, -8]];
    else if (o.walk) { const ph = t / 140; feet = [[-9 + Math.sin(ph) * 14, -5], [9 - Math.sin(ph) * 14, -5]]; }
    else if (o.jump) feet = [[-14, -6], [14, -6]];
    else feet = [[-11, -5], [11, -5]];
    ctx.beginPath(); ctx.moveTo(-10, hip); ctx.lineTo(feet[0][0], feet[0][1]); ctx.moveTo(10, hip); ctx.lineTo(feet[1][0], feet[1][1]); ctx.stroke();
    if (!o.kneel) feet.forEach(([fx, fy]) => ell(ctx, SHOE, fx + 3, fy, 11, 6));
    // overkropp
    rrect(ctx, TOP, -25, shoulder, 50, hip - shoulder + 10, 16);
    if (o.sweater) { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = -20; i <= 20; i += 6) { ctx.moveTo(i, hip - 2); ctx.lineTo(i, hip + 8); } ctx.stroke(); }
    else tri(ctx, 'rgba(255,255,255,.25)', -8, shoulder, 8, shoulder, 0, shoulder + 14);
    rrect(ctx, SK, -6, shoulder - 10, 12, 12, 3);
    // hode
    ell(ctx, SK, 0, headY, 19, 21);
    if (o.hairStyle === 'long') {
      ell(ctx, HAIR, 2, headY - 13, 21, 12);
      rrect(ctx, HAIR, -23 + sway, headY - 12, 10, 52, 5); rrect(ctx, HAIR, 13 + sway, headY - 12, 10, 52, 5);
    } else {
      ell(ctx, HAIR, 0, headY - 13, 20, 11); rrect(ctx, HAIR, -20, headY - 14, 6, 14, 3); rrect(ctx, HAIR, 14, headY - 14, 6, 14, 3);
    }
    // ansikt
    ell(ctx, 'rgba(255,120,140,.45)', -11, headY + 6, 5, 3.5); ell(ctx, 'rgba(255,120,140,.45)', 11, headY + 6, 5, 3.5);
    if (o.arms !== 'cover') {
      if (o.happy) { ctx.strokeStyle = '#222'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(-7, headY + 1, 3.5, Math.PI * 1.1, Math.PI * 1.9); ctx.arc(7, headY + 1, 3.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else { ell(ctx, '#222', -7, headY - 1, 2.6, 3.2); ell(ctx, '#222', 7, headY - 1, 2.6, 3.2); }
    }
    if (o.shout) ell(ctx, '#8b1e2b', 0, headY + 11, 7, 7);
    else if (o.talk && Math.floor(t / 120) % 2) ell(ctx, '#8b1e2b', 0, headY + 10, 4, 3);
    else { ctx.strokeStyle = '#8b1e2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, headY + 6, 6, 0.2, Math.PI - 0.2); ctx.stroke(); }
  }
  if (o.part !== 'body') {
    const sy = shoulder + 10, w = Math.sin(t / 200);
    const H2 = {
      down: [[-30, hip + 4], [30, hip + 4]],
      open: [[-56, sy + 4 + w * 4], [56, sy + 4 - w * 4]],
      hug: [[16, sy + 42], [-14, sy + 48]],
      up: [[-36, sy - 66 + w * 5], [36, sy - 66 - w * 5]],
      cover: [[-7, headY + 1], [7, headY + 1]],
      wave: [[-30, hip + 4], [42, sy - 56 + w * 8]],
      hold: [[-30, hip + 4], [44, sy + 18]],
    }[o.arms || 'down'];
    ctx.strokeStyle = TOP; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(-21, sy); ctx.lineTo(H2[0][0], H2[0][1]); ctx.moveTo(21, sy); ctx.lineTo(H2[1][0], H2[1][1]); ctx.stroke();
    H2.forEach(([hx, hy]) => ell(ctx, SK, hx, hy, 7, 7));
    if (o.arms === 'hold' || o.bar) {
      const [hx, hy] = H2[1];
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.3);
      rrect(ctx, '#1f7a3a', -18, -9, 36, 16, 3); rrect(ctx, '#e03131', -18, -3, 36, 5, 1);
      ctx.fillStyle = '#ffd43b'; ctx.font = '900 6px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('KVIKK LUNSJ', 0, -4);
      ctx.restore();
      ell(ctx, SK, hx, hy, 7, 7);
    }
  }
  ctx.restore();
}

const drawMarte = (ctx, x, y, s, o) => drawAdult(ctx, x, y, s, { hairStyle: 'long', hair: '#6b4226', top: '#1e5c3a', pants: '#174a2e', shoe: '#5c3b1e', ...o });
const drawPappa = (ctx, x, y, s, o) => drawAdult(ctx, x, y, s, { hairStyle: 'short', hair: '#6b4226', top: '#3b6fd4', pants: '#1a1a1a', shoe: '#222', sweater: true, ...o });

// Snakkeboble med linjeskift for lange setninger.
function wrapBubble(ctx, x, y, text, size = 18) {
  const SW = ctx.canvas.width / (window.devicePixelRatio || 1);
  const maxW = Math.min(280, SW - 30);
  ctx.save();
  ctx.font = `700 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const lines = []; let cur = '';
  for (const word of text.split(' ')) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width > maxW - 24 && cur) { lines.push(cur); cur = word; } else cur = test;
  }
  lines.push(cur);
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 26, lh = size * 1.3, h = lines.length * lh + 16;
  const bx = Math.max(6, Math.min(SW - w - 6, x - w / 2));
  rrect(ctx, '#7a4b3a', bx - 2.5, y - h - 2.5, w + 5, h + 5, 18);
  rrect(ctx, '#fffaf3', bx, y - h, w, h, 16);
  const tx = Math.max(bx + 18, Math.min(bx + w - 18, x));
  tri(ctx, '#7a4b3a', tx - 10, y + 1, tx + 10, y + 1, tx, y + 14);
  tri(ctx, '#fffaf3', tx - 7, y - 3, tx + 7, y - 3, tx, y + 9);
  ctx.fillStyle = '#4a2c22'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, y - h + 8 + lh * (i + 0.5)));
  ctx.restore();
}

function softCard(ctx, W, H, text, sub, a) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,240,230,.85)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#7a3e3e';
  let size = 34;
  do { ctx.font = `italic 700 ${size}px Georgia, "Times New Roman", serif`; } while (ctx.measureText(text).width > W - 30 && --size > 12);
  ctx.fillText(text, W / 2, H * 0.45);
  if (sub) { ctx.font = `italic ${Math.min(20, W / 18)}px Georgia, serif`; ctx.fillStyle = '#a0645a'; ctx.fillText(sub, W / 2, H * 0.45 + 38); }
  ctx.restore();
}

function fxCozy() {
  const ms = 26500;
  const ASTRID_LINES = [
    'Mamma… jeg elsker deg sååå høyt. 💕',
    'Høyere enn månen og alle stjernene. Og Luna!',
    'Jeg er så stolt av deg, mamma.',
    'Du har jobbet sååå hardt med å vaske badet.',
    'Nå skinner det. Akkurat som deg. ✨',
  ];
  return stage(ms, (W, H) => ({ hearts: [], nextHeart: 0, burst: [], tigers: [] }), (ctx, st, t, dt, W, H) => {
    const a = Math.min(1, t / 800) * fadeOut(t, ms);
    ctx.globalAlpha = a;
    const s = Math.max(0.8, Math.min(1.5, Math.min(W, H) / 345));
    const floor = H * 0.84;

    // ----- stua -----
    const wall = ctx.createLinearGradient(0, 0, 0, floor);
    wall.addColorStop(0, '#fde7d3'); wall.addColorStop(1, '#f6c9b8');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, floor);
    // vindu med solnedgang
    const wx = W * 0.32, wy = H * 0.13, ww = W * 0.36, wh = H * 0.2;
    rrect(ctx, '#fff', wx - 8, wy - 8, ww + 16, wh + 16, 8);
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#ffb6a3'); sky.addColorStop(1, '#ffd89b');
    ctx.fillStyle = sky; ctx.fillRect(wx, wy, ww, wh);
    ell(ctx, '#fff1a8', wx + ww * 0.6, wy + wh * 0.75, 24, 24);
    ctx.fillStyle = '#fff'; ctx.fillRect(wx + ww / 2 - 3, wy, 6, wh); ctx.fillRect(wx, wy + wh / 2 - 3, ww, 6);
    // lysslynge
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const xx = (i / 20) * W, yy = H * 0.06 + Math.sin((i / 20) * Math.PI) * 26; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
    for (let i = 1; i < 20; i += 1.5) {
      const xx = (i / 20) * W, yy = H * 0.06 + Math.sin((i / 20) * Math.PI) * 26 + 6;
      const tw = 0.6 + 0.4 * Math.sin(t / 300 + i * 2);
      const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, 14);
      g.addColorStop(0, `rgba(255,220,120,${0.9 * tw})`); g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g; ctx.fillRect(xx - 14, yy - 14, 28, 28);
      ell(ctx, `rgba(255,236,170,${tw})`, xx, yy, 3.5, 4.5);
    }
    // gulv og teppe
    ctx.fillStyle = '#c9a27e'; ctx.fillRect(0, floor, W, H - floor);
    ctx.strokeStyle = 'rgba(0,0,0,.06)'; ctx.lineWidth = 1;
    for (let yy = floor + 14; yy < H; yy += 14) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ell(ctx, '#e8a0a8', W * 0.52, floor + 22, W * 0.42, 24); ell(ctx, '#f3bcc2', W * 0.52, floor + 22, W * 0.34, 17);
    // sofa med Luna som sover
    const sx = W * 0.02, sw = W * 0.3;
    rrect(ctx, '#7fa89c', sx, floor - 105 * s, sw, 60 * s, 14 * s);
    rrect(ctx, '#8fb8ac', sx, floor - 55 * s, sw, 45 * s, 12 * s);
    drawLuna(ctx, sx + sw * 0.5, floor - 52 * s, s * 0.42, { t, blink: true });
    emoji(ctx, '💤', sx + sw * 0.5 + 30 * s, floor - 115 * s - (t / 40) % 20, 20 * s, 0, ctx.globalAlpha * 0.8);
    // dør og plante
    const doorX = W * 0.84, doorW = 68 * s, doorH = 205 * s;
    rrect(ctx, t > 18300 ? '#5a3e2b' : '#b08968', doorX, floor - doorH, doorW, doorH, 4);
    if (t <= 18300) ell(ctx, '#ffd43b', doorX + 10 * s, floor - doorH / 2, 4, 4);
    emoji(ctx, '🪴', W * 0.75, floor - 28 * s, 54 * s, 0, ctx.globalAlpha);

    // ----- hjerter som svever -----
    if (t > st.nextHeart) { st.nextHeart = t + 650; st.hearts.push({ x: R(0, W), y: H + 20, v: R(70, 120), ph: R(0, 6), ch: PICK(['💕', '💗', '💖', '🤍']) }); }
    st.hearts = st.hearts.filter(h => h.y > -40);
    for (const h of st.hearts) { h.y -= h.v * dt; emoji(ctx, h.ch, h.x + Math.sin(t / 700 + h.ph) * 16, h.y, 20, 0, ctx.globalAlpha * 0.7); }

    // ----- Marte og Astrid -----
    const mx = W * 0.42;
    const tigr = t > 21800;
    let ax, ay = floor, aArms = 'reach', aLaugh = true, aWalk = false, hugging = false;
    if (t < 4200) { const k = Math.max(0, (t - 1800) / 2400); ax = W * 0.92 - (W * 0.3) * Math.min(1, k); aWalk = k < 1; aArms = 'reach'; }
    else if (t < 6200) { ax = W * 0.62; aArms = 'clap'; }
    else if (t < 7200) { const k = (t - 6200) / 1000; ax = W * 0.62 + (mx + 24 * s - W * 0.62) * k; ay = floor - 20 * s * k; aWalk = true; }
    else if (!tigr) { ax = mx + 24 * s; ay = floor - 20 * s; hugging = true; aArms = 'up'; }
    else { ax = mx + 70 * s; ay = floor - Math.abs(Math.sin(t / 150)) * 30 * s; aArms = 'up'; }

    let mArms = 'open', mHappy = true, mKneel = true, mTalk = false, mShout = false;
    if (t > 4200 && t < 5000) mArms = 'cover';
    if (hugging) mArms = 'hug';
    if (t > 17000 && t < 18800) mTalk = true;
    if (tigr) { mKneel = false; mArms = 'up'; mShout = true; mHappy = false; }
    const my = tigr ? floor - Math.abs(Math.sin(t / 160 + 1)) * 22 * s : floor;

    drawMarte(ctx, mx, my, s, { t, kneel: mKneel, arms: mArms, happy: mHappy, talk: mTalk, shout: mShout, part: hugging ? 'body' : undefined });
    drawAstrid(ctx, ax, ay, s * 0.72, { t, arms: aArms, walk: aWalk, laugh: aLaugh || tigr, rot: aWalk ? Math.sin(t / 130) * 0.06 : 0 });
    if (hugging) drawMarte(ctx, mx, my, s, { t, kneel: true, arms: 'hug', part: 'arms' });

    // hjerte-eksplosjon når de klemmer
    if (t > 7000 && !st.burstDone) {
      st.burstDone = true;
      for (let i = 0; i < 30; i++) { const an = R(0, Math.PI * 2), v = R(80, 260); st.burst.push({ x: mx + 10 * s, y: floor - 110 * s, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 60, born: t }); }
    }
    for (const b of st.burst) {
      const age = (t - b.born) / 2200; if (age > 1) continue;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.98; b.vy *= 0.98;
      emoji(ctx, '❤️', b.x, b.y, 22, 0, ctx.globalAlpha * (1 - age));
    }

    // ----- pappa -----
    let px = null, pArms = 'down', pWalk = false;
    if (t > 18400) {
      const k = Math.min(1, (t - 18400) / 1400);
      px = doorX + doorW / 2 + 10 * s - (doorX + doorW / 2 + 10 * s - W * 0.8) * k; pWalk = k < 1;
      pArms = k < 1 ? 'down' : 'hold';
      if (tigr) pArms = 'wave';
    }
    if (px !== null) drawPappa(ctx, px, floor, s, { t, arms: pArms, walk: pWalk, happy: tigr, talk: t > 19800 && t < 21600, bar: tigr });

    // ----- replikker -----
    const headA = ay - 150 * s * 0.72;
    if (t > 2200 && t < 4200) wrapBubble(ctx, ax, headA - 4, 'Mamma! Mamma!', 18);
    if (t > 5000 && t < 6100) wrapBubble(ctx, mx - 10 * s, floor - 175 * s, 'Tittei! 🙈', 18);
    if (t > 5300 && t < 6200) wrapBubble(ctx, ax + 30 * s, headA - 40 * s, 'Hihihi! 😆', 18);
    const li = Math.floor((t - 8000) / 1800);
    if (li >= 0 && li < ASTRID_LINES.length) wrapBubble(ctx, ax + 20 * s, headA - 18 * s, ASTRID_LINES[li], 18);
    if (t > 17000 && t < 18900) wrapBubble(ctx, mx - 20 * s, floor - 180 * s, 'Og jeg elsker deg, lille venn. Helt til månen og tilbake. 🥹', 17);
    if (t > 19800 && t < 21700) wrapBubble(ctx, (px || W * 0.8) - 20 * s, floor - 215 * s, 'Skal vi knekke oss en Kvikk Lunsj, eller? 🍫', 18);

    // ----- TIGIIIR! -----
    if (tigr) {
      if (Math.random() < 0.35) st.tigers.push({ x: R(0, W), y: -30, v: R(160, 320), r: R(-1, 1), ch: PICK(['🐯', '🐯', '🍫', '💛', '⭐']) });
      for (const g of st.tigers) { g.y += g.v * dt; g.r += dt; emoji(ctx, g.ch, g.x, g.y, 34, g.r, ctx.globalAlpha); }
      const k = Math.min(1, (t - 21800) / 250), sc = k * (1 + Math.sin(t / 70) * 0.06);
      ctx.save(); ctx.translate(W / 2, H * 0.32); ctx.rotate(Math.sin(t / 90) * 0.05); ctx.scale(sc, sc);
      const size = Math.min(70, W / 5.5);
      ctx.font = `900 ${size}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText('TIGIIIR!!!', 0, 0);
      const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, '#ffd43b'); g.addColorStop(1, '#f76707');
      ctx.fillStyle = g; ctx.fillText('TIGIIIR!!!', 0, 0);
      ctx.restore();
    }

    // ----- tittel og slutt -----
    if (t < 2000) softCard(ctx, W, H, 'En helt vanlig kveld', 'hjemme hos oss ❤️', Math.min(1, t / 400) * (t > 1500 ? 1 - (t - 1500) / 500 : 1) * a);
    if (t > 24200) softCard(ctx, W, H, 'Rent bad. Varme hjerter.', 'Takk for at dere er dere ❤️', Math.min(1, (t - 24200) / 600) * a);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(122,62,62,.55)'; ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Trykk for å hoppe over', W / 2, H - 14);
  });
}
