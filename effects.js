// Feiringseffekter. Enkle med vilje: målet er moro, ikke kvalitet.
// Hver effekt tegnes på et gjennomsiktig lerret over hele skjermen.

const R = (a, b) => a + Math.random() * (b - a);
const PICK = arr => arr[Math.floor(Math.random() * arr.length)];
const NEON = ['#ff2bd6', '#00f0ff', '#fff200', '#39ff14', '#ff6a00', '#b026ff'];
const PARTY = ['#ff4d6d', '#ffbe0b', '#3a86ff', '#8338ec', '#06d6a0', '#fb5607', '#ff006e'];

function stage(ms, init, draw) {
  return new Promise(done => {
    const c = document.getElementById('fx');
    const dpr = window.devicePixelRatio || 1;
    const W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    c.style.display = 'block';
    window.fxSkip = false;
    const ctx = c.getContext('2d');
    const st = init(W, H);
    const t0 = performance.now();
    let last = t0;
    function frame(now) {
      const t = now - t0, dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      draw(ctx, st, t, dt, W, H);
      if (t < ms && !window.fxSkip) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W * dpr, H * dpr); c.style.display = 'none'; done(); }
    }
    requestAnimationFrame(frame);
  });
}

function emoji(ctx, ch, x, y, size, rot = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, 0, 0);
  ctx.restore();
}

const fadeOut = (t, ms) => Math.max(0, Math.min(1, (ms - t) / 600));

// 1. Konfettikanon fra begge hjørner
function fxConfetti() {
  const ms = 3200;
  return stage(ms, (W, H) => {
    const p = [];
    for (let i = 0; i < 220; i++) {
      const left = i % 2 === 0;
      p.push({
        x: left ? -10 : W + 10, y: H + 10, delay: R(0, 600),
        vx: (left ? 1 : -1) * R(150, W * 1.1), vy: -R(H * 0.9, H * 1.6),
        c: PICK(PARTY), w: R(6, 12), h: R(8, 16), r: R(0, 6), vr: R(-10, 10),
      });
    }
    return p;
  }, (ctx, p, t, dt, W, H) => {
    const a = fadeOut(t, ms);
    for (const q of p) {
      if (t < q.delay) continue;
      q.vy += 1400 * dt; q.vx *= 0.985; q.vy *= 0.99;
      q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(q.x, q.y); ctx.rotate(q.r);
      ctx.fillStyle = q.c; ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h * Math.abs(Math.cos(q.r * 2)));
      ctx.restore();
    }
    if (t < 400) emoji(ctx, '🎉', 50, H - 50, 64, -0.6), emoji(ctx, '🎉', W - 50, H - 50, 64, 0.6);
  });
}

// 2. Fyrverkeri
function fxFireworks() {
  const ms = 3800;
  return stage(ms, () => ({ bursts: [], next: 0 }), (ctx, s, t, dt, W, H) => {
    ctx.fillStyle = `rgba(10,10,40,${0.55 * Math.min(1, t / 300) * fadeOut(t, ms)})`;
    ctx.fillRect(0, 0, W, H);
    if (t > s.next && t < ms - 1000) {
      s.next = t + R(200, 450);
      const cx = R(W * 0.15, W * 0.85), cy = R(H * 0.15, H * 0.55), c = PICK(NEON), n = 70;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2, sp = R(120, 320);
        s.bursts.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, c });
      }
    }
    for (const b of s.bursts) {
      if (b.life <= 0) continue;
      b.vy += 160 * dt; b.vx *= 0.98; b.vy *= 0.98;
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 0.7;
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = b.c;
      ctx.beginPath(); ctx.arc(b.x, b.y, 2.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

// 3. Cheesy 80-tallseksplosjon med neonstråler og synthwave-sol
function fx80s() {
  const ms = 3600;
  const word = PICK(['TOTALT TUBULÆRT!', 'RADIKALT!', 'DYNAMITT!', 'GNARLY, DUDE!', 'MEGA-RYDDIG!', 'TURBO-REN!', 'MAKSIMALT!']);
  return stage(ms, () => ({}), (ctx, s, t, dt, W, H) => {
    const a = Math.min(1, t / 250) * fadeOut(t, ms);
    const cx = W / 2, cy = H * 0.42;
    // bakgrunn
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(30,0,60,${0.9 * a})`); g.addColorStop(1, `rgba(120,0,90,${0.9 * a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // roterende stråler
    ctx.save(); ctx.globalAlpha = 0.55 * a; ctx.translate(cx, cy); ctx.rotate(t / 900);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = NEON[i % NEON.length];
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.max(W, H), (i / 24) * Math.PI * 2, ((i + 0.5) / 24) * Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // sol
    ctx.save(); ctx.globalAlpha = a;
    const sg = ctx.createLinearGradient(0, cy - 110, 0, cy + 110);
    sg.addColorStop(0, '#fff200'); sg.addColorStop(1, '#ff2bd6');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(30,0,60,1)';
    for (let i = 0; i < 6; i++) ctx.fillRect(cx - 120, cy + 15 + i * 16, 240, 3 + i);
    // rutenett-gulv
    ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2;
    const hz = H * 0.68;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 20, hz); ctx.lineTo(cx + i * 140, H); ctx.stroke(); }
    for (let i = 0; i < 8; i++) {
      const y = hz + Math.pow(((i + (t / 400) % 1) / 8), 2) * (H - hz);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // tekst
    const pulse = 1 + Math.sin(t / 90) * 0.06;
    const size = Math.min(64, W / (word.length * 0.62));
    ctx.translate(cx, H * 0.2); ctx.rotate(-0.08); ctx.scale(pulse, pulse);
    ctx.font = `900 italic ${size}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(word, 4, 4);
    ctx.strokeStyle = '#ff2bd6'; ctx.strokeText(word, 0, 0);
    ctx.fillStyle = `hsl(${(t / 5) % 360},100%,65%)`; ctx.fillText(word, 0, 0);
    ctx.restore();
  });
}

// 4. Emoji-regn med vaskeutstyr
function fxRain() {
  const ms = 3500;
  const set = PICK([['🧹', '🧽', '🧼', '🫧', '✨'], ['🧺', '🧦', '👕', '🫧'], ['🐱', '🐟', '🐾', '💖'], ['🌟', '⭐', '✨', '💫']]);
  return stage(ms, (W, H) => Array.from({ length: 90 }, () => ({
    x: R(0, W), y: -R(20, H * 1.4), v: R(180, 420), s: R(24, 52), r: R(0, 6), vr: R(-3, 3), ch: PICK(set),
  })), (ctx, p, t, dt) => {
    const a = fadeOut(t, ms);
    for (const q of p) { q.y += q.v * dt; q.r += q.vr * dt; emoji(ctx, q.ch, q.x, q.y, q.s, q.r, a); }
  });
}

// 5. Disko med lyskastere og diskokule
function fxDisco() {
  const ms = 3600;
  return stage(ms, (W, H) => ({ dots: Array.from({ length: 60 }, () => ({ x: R(0, W), y: R(0, H), c: PICK(NEON) })) }),
    (ctx, s, t, dt, W, H) => {
      const a = Math.min(1, t / 250) * fadeOut(t, ms);
      ctx.fillStyle = `rgba(5,5,20,${0.75 * a})`; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI / 2 + Math.sin(t / 500 + i * 1.3) * 0.8;
        const ox = (W / 7) * (i + 1), len = H * 1.3;
        ctx.globalAlpha = 0.35 * a; ctx.fillStyle = NEON[i];
        ctx.beginPath(); ctx.moveTo(ox, 0);
        ctx.lineTo(ox + Math.cos(ang - 0.15) * len, Math.sin(ang - 0.15) * len);
        ctx.lineTo(ox + Math.cos(ang + 0.15) * len, Math.sin(ang + 0.15) * len);
        ctx.fill();
      }
      for (const d of s.dots) {
        ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t / 80 + d.x));
        ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, 7); ctx.fill();
      }
      ctx.restore();
      emoji(ctx, '🪩', W / 2, 80 + Math.sin(t / 300) * 10, 96, Math.sin(t / 200) * 0.3, a);
      if (t > 600) emoji(ctx, PICK(['🕺', '💃']), W / 2, H * 0.62, 110, Math.sin(t / 120) * 0.25, a);
    });
}

// 6. Ballonger som flyr opp
function fxBalloons() {
  const ms = 4000;
  return stage(ms, (W, H) => Array.from({ length: 45 }, () => ({
    x: R(0, W), y: H + R(20, H * 0.8), v: R(140, 300), s: R(40, 76), ph: R(0, 6), ch: PICK(['🎈', '🎈', '🎈', '🎀', '🎊']),
  })), (ctx, p, t, dt) => {
    const a = fadeOut(t, ms);
    for (const q of p) { q.y -= q.v * dt; emoji(ctx, q.ch, q.x + Math.sin(t / 400 + q.ph) * 18, q.y, q.s, Math.sin(t / 500 + q.ph) * 0.15, a); }
  });
}

// 7. Tegneserie-eksplosjon: KABOOM!
function fxBoom() {
  const ms = 3000;
  const word = PICK(['KABOOM!', 'KAPOW!', 'BANG!', 'POFF!', 'ZOING!', 'WHAM!', 'SPLASH!']);
  return stage(ms, (W, H) => ({
    sparks: Array.from({ length: 80 }, () => { const a = R(0, 7), v = R(200, 700); return { x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: PICK(['#ffbe0b', '#fb5607', '#ff006e', '#fff']) }; }),
  }), (ctx, s, t, dt, W, H) => {
    const a = fadeOut(t, ms);
    const k = Math.min(1, t / 350);
    const scale = k < 1 ? k * 1.25 : 1 + Math.sin(t / 60) * 0.03;
    const shake = t < 600 ? R(-10, 10) : 0;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + shake, H / 2 + shake);
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = 'rgba(255,190,11,0.6)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, (t / 3 + r * 60) % (Math.max(W, H)), 0, 7); ctx.stroke();
    }
    ctx.scale(scale, scale); ctx.rotate(-0.1);
    const spikes = 16, R1 = Math.min(W, H) * 0.42, R2 = R1 * 0.62;
    const star = (r1, r2, fill) => {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rr = i % 2 ? r2 : r1, an = (i / (spikes * 2)) * Math.PI * 2;
        ctx.lineTo(Math.cos(an) * rr * (0.9 + 0.1 * Math.sin(i * 7)), Math.sin(an) * rr);
      }
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke();
    };
    star(R1, R2, '#ff006e'); star(R1 * 0.78, R2 * 0.8, '#ffbe0b');
    ctx.font = `900 ${Math.min(72, W / 6)}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText(word, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillText(word, 0, 0);
    ctx.restore();
    for (const p of s.sparks) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
      ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 6);
    }
  });
}

// 8. Kattefest: Luna og vennene hennes løper over skjermen
function fxCats() {
  const ms = 4000;
  return stage(ms, (W, H) => Array.from({ length: 14 }, (_, i) => ({
    x: -R(60, W * 1.2), y: R(H * 0.25, H * 0.85), v: R(200, 420), s: R(46, 80), ph: R(0, 6),
    ch: PICK(['🐈', '🐈‍⬛', '🐱', '😸', '😻', '🐟']),
  })), (ctx, p, t, dt, W, H) => {
    const a = fadeOut(t, ms);
    for (const q of p) {
      q.x += q.v * dt;
      const hop = Math.abs(Math.sin(t / 160 + q.ph)) * 40;
      ctx.save(); ctx.translate(q.x, 0); ctx.scale(-1, 1); // snu katten så den løper mot høyre
      emoji(ctx, q.ch, 0, q.y - hop, q.s, 0, a);
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = a * Math.min(1, t / 400);
    ctx.font = '800 28px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.strokeText('Luna godkjenner! 🐾', W / 2, H * 0.14); ctx.fillText('Luna godkjenner! 🐾', W / 2, H * 0.14);
    ctx.restore();
  });
}

// 9. Regnbuebølge med glitter
function fxRainbow() {
  const ms = 3400;
  return stage(ms, (W, H) => ({ g: Array.from({ length: 120 }, () => ({ x: R(0, W), y: R(0, H), s: R(1, 4), ph: R(0, 6) })) }),
    (ctx, s, t, dt, W, H) => {
      const a = fadeOut(t, ms);
      const cols = ['#ff0000', '#ff8000', '#ffee00', '#00c853', '#2979ff', '#8e24aa'];
      ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.lineWidth = 22; ctx.lineCap = 'round';
      const prog = Math.min(1, t / 1200);
      cols.forEach((c, i) => {
        ctx.strokeStyle = c; ctx.beginPath();
        ctx.arc(W / 2, H * 0.75, Math.min(W, H) * 0.55 - i * 22, Math.PI, Math.PI + Math.PI * prog);
        ctx.stroke();
      });
      ctx.restore();
      for (const g of s.g) {
        ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t / 100 + g.ph));
        ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(g.x, g.y, g.s, 0, 7); ctx.fill();
      }
      if (t > 900) emoji(ctx, '🦄', -80 + (W + 160) * ((t - 900) / (ms - 900)), H * 0.35 + Math.sin(t / 150) * 20, 80, 0, a);
    });
}

// 10. Robotstøvsugeren tar en æresrunde
function fxRobot() {
  const ms = 3800;
  return stage(ms, () => ({ trail: [] }), (ctx, s, t, dt, W, H) => {
    const a = fadeOut(t, ms);
    const k = t / ms;
    const x = W / 2 + Math.cos(k * Math.PI * 4) * W * 0.35;
    const y = H / 2 + Math.sin(k * Math.PI * 6) * H * 0.3;
    s.trail.push({ x, y, t });
    ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(160,230,255,${0.45 * a})`;
    ctx.beginPath(); s.trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
    for (let i = 0; i < s.trail.length; i += 6) emoji(ctx, '✨', s.trail[i].x + 20, s.trail[i].y - 20, 18, 0, a);
    emoji(ctx, '🤖', x, y, 64, Math.sin(t / 100) * 0.2, a);
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 24px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#063'; ctx.fillText('BEEP BOOP: HUSET ER GODKJENT', W / 2, H * 0.1); ctx.restore();
  });
}

// ================= Luna og Astrid =================
// Enkle tegnefigurer laget med kode. Nullpunktet er midt under føttene.

function ell(ctx, c, x, y, rx, ry) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); ctx.fill(); }
function tri(ctx, c, x1, y1, x2, y2, x3, y3) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
function rrect(ctx, c, x, y, w, h, r) {
  ctx.fillStyle = c; ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
}
function bubble(ctx, x, y, text, size = 22) {
  ctx.save();
  const maxW = ctx.canvas.width / (window.devicePixelRatio || 1) - 14;
  let w;
  do {
    ctx.font = `800 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    w = ctx.measureText(text).width + 26;
  } while (w > maxW && --size > 10);
  const h = size + 20;
  const bx = Math.max(6, Math.min(ctx.canvas.width / (window.devicePixelRatio || 1) - w - 6, x - w / 2));
  rrect(ctx, '#000', bx - 3, y - h - 3, w + 6, h + 6, 16);
  rrect(ctx, '#fff', bx, y - h, w, h, 14);
  tri(ctx, '#000', x - 11, y + 1, x + 11, y + 1, x - 2, y + 16);
  tri(ctx, '#fff', x - 7, y - 3, x + 7, y - 3, x - 2, y + 10);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, y - h / 2);
  ctx.restore();
}
function banner(ctx, W, y, text, size = 26) {
  ctx.save();
  ctx.font = `900 ${Math.min(size, W / (text.length * 0.55))}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
  ctx.strokeText(text, W / 2, y); ctx.fillText(text, W / 2, y);
  ctx.restore();
}

// Luna: svart katt med hvit snute, bryst og poter.
// o.pose: 'sit' (forfra) eller 'run' (fra siden, mot høyre). o.blink, o.wink, o.flip, o.rot
// o.fur / o.belly / o.stripes: andre farger og striper (brukes til kosetiger-Luna i jul.js).
function drawLuna(ctx, x, y, s, o = {}) {
  const t = o.t || 0, B = o.fur || '#1b1b1f', W = o.belly || '#fafafa', EYE = '#c8e64a', PINK = '#f29bb0', ST = o.stripes;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.lineCap = 'round';
  if (o.pose === 'run') {
    const ph = t / 70;
    // hale
    ctx.strokeStyle = B; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-36, -38); ctx.quadraticCurveTo(-62, -46, -60 + Math.sin(ph) * 6, -74); ctx.stroke();
    // bein
    [-26, -14, 16, 28].forEach((lx, i) => {
      const a = Math.sin(ph + (i < 2 ? 0 : Math.PI) + (i % 2) * 0.6) * 0.7;
      const ex = lx + Math.sin(a) * 16, ey = -4 + Math.abs(Math.cos(a)) * -2;
      ctx.strokeStyle = B; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(lx, -26); ctx.lineTo(ex, ey); ctx.stroke();
      ell(ctx, W, ex, ey, 6, 4);
    });
    ell(ctx, B, 0, -34, 42, 20);
    ell(ctx, W, 10, -22, 24, 8);
    if (ST) { ctx.strokeStyle = ST; ctx.lineWidth = 4; ctx.beginPath(); for (const sx of [-28, -14, 0, 14]) { ctx.moveTo(sx, -53); ctx.quadraticCurveTo(sx + 5, -42, sx, -32); } ctx.stroke(); }
    // hode
    ell(ctx, B, 42, -52, 21, 19);
    tri(ctx, B, 28, -62, 32, -86, 44, -68); tri(ctx, B, 42, -68, 52, -88, 58, -62);
    tri(ctx, PINK, 32, -66, 33, -80, 40, -68);
    ell(ctx, W, 54, -45, 11, 9);
    ell(ctx, EYE, 47, -56, 4.5, o.blink ? 0.8 : 5); if (!o.blink) ell(ctx, B, 48, -56, 1.6, 4);
    tri(ctx, PINK, 60, -50, 65, -50, 62.5, -46);
    ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(58, -45); ctx.lineTo(80, -49); ctx.moveTo(58, -43); ctx.lineTo(80, -40); ctx.stroke();
    if (o.horn) {
      // regnbuemanke langs nakken
      ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(30 - i * 3, -66 + i * 3); ctx.quadraticCurveTo(18 - i * 4 + Math.sin(ph + i) * 3, -58 + i * 4, 14 - i * 4, -44 + i * 2); ctx.stroke();
      });
      drawHorn(ctx, 47, -68, 0.45);
    }
  } else {
    const wag = Math.sin(t / 220) * 16;
    ctx.strokeStyle = B; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(24, -12); ctx.quadraticCurveTo(62, -18, 52 + wag, -72); ctx.stroke();
    ell(ctx, B, 0, -38, 33, 40);
    ell(ctx, W, 0, -32, 17, 27);
    ell(ctx, W, -13, -4, 10, 6); ell(ctx, W, 13, -4, 10, 6);
    // hode og ører
    ell(ctx, B, 0, -88, 32, 28);
    tri(ctx, B, -30, -96, -24, -132, -4, -112); tri(ctx, B, 30, -96, 24, -132, 4, -112);
    tri(ctx, PINK, -23, -104, -22, -124, -11, -112); tri(ctx, PINK, 23, -104, 22, -124, 11, -112);
    // hvit bles og snute
    tri(ctx, W, -7, -80, 0, -110, 7, -80);
    ell(ctx, W, 0, -74, 18, 13);
    if (ST) {
      // tigerstriper på kropp, panne og kinn
      ctx.strokeStyle = ST; ctx.lineWidth = 4.5; ctx.beginPath();
      for (const d of [-1, 1]) {
        for (const yy of [-58, -42, -26]) { ctx.moveTo(d * 32, yy); ctx.quadraticCurveTo(d * 22, yy + 3, d * 18, yy + 9); }
        ctx.moveTo(d * 31, -86); ctx.lineTo(d * 20, -83); ctx.moveTo(d * 30, -78); ctx.lineTo(d * 21, -77);
      }
      ctx.moveTo(-10, -112); ctx.lineTo(-6, -102); ctx.moveTo(10, -112); ctx.lineTo(6, -102); ctx.moveTo(0, -116); ctx.lineTo(0, -108);
      ctx.stroke();
    }
    // øyne
    const eye = (ex, closed) => {
      if (closed) { ctx.strokeStyle = B; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ex, -92, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); return; }
      ell(ctx, EYE, ex, -92, 7, 8); ell(ctx, B, ex, -92, 2.2, 6.5); ell(ctx, '#fff', ex + 2, -95, 1.5, 1.5);
    };
    eye(-13, o.blink || o.wink); eye(13, o.blink);
    tri(ctx, PINK, -5, -81, 5, -81, 0, -76);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(-2, -70, -7, -71); ctx.moveTo(0, -76); ctx.quadraticCurveTo(2, -70, 7, -71); ctx.stroke();
    ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of [-1, 1]) { ctx.moveTo(d * 10, -75); ctx.lineTo(d * 38, -82); ctx.moveTo(d * 10, -73); ctx.lineTo(d * 38, -72); }
    ctx.stroke();
    if (o.horn) drawHorn(ctx, 0, -112, 0);
  }
  ctx.restore();
}

// Gyllent enhjørningshorn med spiralstriper. (x, y) er roten, rot er hellingen.
function drawHorn(ctx, x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const g = ctx.createLinearGradient(-8, 0, 8, -40);
  g.addColorStop(0, '#f59f00'); g.addColorStop(1, '#fff3bf');
  tri(ctx, g, -8, 0, 8, 0, 0, -40);
  ctx.strokeStyle = '#e67700'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 1; i <= 4; i++) { const yy = -i * 8, w = 8 * (1 - i / 5); ctx.moveTo(-w, yy + 3); ctx.lineTo(w, yy - 2); }
  ctx.stroke();
  ctx.restore();
}

// Astrid sittende på ryggen til Luna. Tegner bare Astrid; plasseres med hoftene i (x, y).
function drawAstridRiding(ctx, x, y, s, o = {}) {
  drawAstrid(ctx, x, y + 30 * s, s, { ...o, sit: true });
}

// Astrid: liten tegneseriefigur. o.arms: 'up', 'clap', 'reach' eller 'down'. o.walk gir små steg.
function drawAstrid(ctx, x, y, s, o = {}) {
  const t = o.t || 0, SK = '#FFD15C', SHIRT = '#ffa8cf', PANTS = '#e64980', HAIR = '#8B5A2B', CURL = '#6f4320';
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s, s);
  ctx.lineCap = 'round';
  const step = o.walk ? Math.sin(t / 130) * 5 : 0;
  // hår bak hodet: ned til skuldrene, med krøller i kanten (tegnes først, så det havner bak kroppen)
  const sway = Math.sin(t / 180) * 1.5;
  ell(ctx, HAIR, 0, -108, 42, 40);
  for (const d of [-1, 1]) {
    [[38, -122, 11], [41, -104, 11], [40, -86, 11], [34, -70, 10], [22, -66, 9]].forEach(([cx, cy, r], i) => {
      ell(ctx, HAIR, d * cx + sway, cy, r, r);
      ctx.strokeStyle = CURL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d * cx + sway, cy, r * 0.55, i % 2 ? 0.3 : 3.4, i % 2 ? 3.6 : 6.6); ctx.stroke();
    });
  }
  // bein og sko
  if (o.sit) {
    // sitter overskrevs: beina går skrått ut og ned på hver side
    const kick = Math.sin(t / 110) * 4;
    ctx.strokeStyle = PANTS; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(-30, -6 + kick); ctx.moveTo(10, -30); ctx.lineTo(30, -6 - kick); ctx.stroke();
    for (const [sx, sy] of [[-32, -2 + kick], [32, -2 - kick]]) {
      ell(ctx, '#ffffff', sx, sy, 9, 5);
      ctx.strokeStyle = '#c2255c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy, 9, 5, 0, 0, 7); ctx.stroke();
    }
  } else {
    rrect(ctx, PANTS, -17, -32 - Math.max(0, step), 13, 30, 6); rrect(ctx, PANTS, 4, -32 - Math.max(0, -step), 13, 30, 6);
    ell(ctx, '#ffffff', -11, -3 - Math.max(0, step), 10, 5); ell(ctx, '#ffffff', 11, -3 - Math.max(0, -step), 10, 5);
    ctx.strokeStyle = '#c2255c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-11, -3 - Math.max(0, step), 10, 5, 0, 0, 7); ctx.ellipse(11, -3 - Math.max(0, -step), 10, 5, 0, 0, 7); ctx.stroke();
  }
  // kropp (seler og genser)
  rrect(ctx, SHIRT, -25, -80, 50, 54, 18);
  rrect(ctx, PANTS, -18, -56, 36, 30, 8);
  // armer
  let hands;
  if (o.arms === 'up') { const w = Math.sin(t / 120) * 6; hands = [[-36, -118 + w], [36, -118 - w]]; }
  else if (o.arms === 'clap') { const c = Math.abs(Math.sin(t / 110)) * 22; hands = [[-5 - c, -84], [5 + c, -84]]; }
  else if (o.arms === 'reach') { const w = Math.sin(t / 100) * 5; hands = [[30, -84 + w], [40, -90 - w]]; }
  else hands = [[-32, -44], [32, -44]];
  ctx.strokeStyle = SHIRT; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-20, -72); ctx.lineTo(hands[0][0], hands[0][1]); ctx.moveTo(20, -72); ctx.lineTo(hands[1][0], hands[1][1]); ctx.stroke();
  hands.forEach(([hx, hy]) => ell(ctx, SK, hx, hy, 7.5, 7.5));
  // hode
  ell(ctx, SK, 0, -112, 34, 32);
  // lugg med små krøller
  ell(ctx, HAIR, 0, -136, 34, 14);
  [[-26, -130, 10], [-13, -134, 10], [0, -135, 10], [13, -134, 10], [26, -130, 10]].forEach(([cx, cy, r], i) => {
    ell(ctx, HAIR, cx, cy, r, r);
    ctx.strokeStyle = CURL; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy + 1, r * 0.5, i % 2 ? 0.2 : 3.3, i % 2 ? 3.4 : 6.5); ctx.stroke();
  });
  // liten rosa hårspenne
  ell(ctx, '#f06595', 24, -140, 6, 4); ell(ctx, '#f06595', 32, -138, 6, 4); ell(ctx, '#c2255c', 28, -139, 2.5, 2.5);
  ell(ctx, 'rgba(255,120,140,.55)', -21, -104, 7, 5); ell(ctx, 'rgba(255,120,140,.55)', 21, -104, 7, 5);
  if (o.laugh) {
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-12, -114, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.arc(12, -114, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else { ell(ctx, '#222', -12, -116, 4, 5); ell(ctx, '#222', 12, -116, 4, 5); ell(ctx, '#fff', -10.5, -118, 1.3, 1.3); ell(ctx, '#fff', 13.5, -118, 1.3, 1.3); }
  ctx.fillStyle = '#8b1e2b'; ctx.beginPath(); ctx.arc(0, -102, o.laugh ? 11 : 8, 0, Math.PI); ctx.fill();
  ell(ctx, '#fff', 0, -101, 3, 1.6); // to små tenner
  ctx.restore();
}

// L1. Luna titter opp, blunker og sender hjerter
function fxLunaPeek() {
  const ms = 4000;
  return stage(ms, () => ({ hearts: [], next: 900 }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(2.6, Math.min(W, H) / 200);
    const k = Math.min(1, t / 700), ease = 1 - Math.pow(1 - k, 3);
    const by = H + 30 * s - ease * 100 * s;
    if (t > st.next) { st.next = t + 220; st.hearts.push({ x: W / 2 + R(-60, 60) * s / 2, y: by - 120 * s, v: R(60, 120), ph: R(0, 6), ch: PICK(['💖', '💕', '🐾', '✨']) }); }
    for (const h of st.hearts) { h.y -= h.v * dt; emoji(ctx, h.ch, h.x + Math.sin(t / 300 + h.ph) * 20, h.y, 30, 0, a); }
    drawLuna(ctx, W / 2, by, s, { t, blink: t % 1700 < 130, wink: t > 1600 && t < 2100 });
    if (t > 900) bubble(ctx, W / 2 + 40 * s, by - 140 * s, 'Mjau! Godkjent 🐾', 22);
  });
}

// L2. Luna tar en tur på robotstøvsugeren
function fxLunaRobot() {
  const ms = 4800;
  return stage(ms, () => ({}), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.8, W / 260);
    const x = -120 * s + (W + 240 * s) * (t / ms), y = H * 0.72;
    for (let i = 1; i < 8; i++) emoji(ctx, '✨', x - i * 34 * s, y - 6 * s + Math.sin(t / 100 + i) * 8, 16 + i, 0, a * (1 - i / 9));
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t / 90) * 0.03); ctx.scale(s, s);
    ell(ctx, '#2f3237', 0, 0, 62, 16); ell(ctx, '#6c7178', 0, -8, 58, 13); ell(ctx, '#8e949b', 0, -10, 20, 5);
    ell(ctx, t % 600 < 300 ? '#51cf66' : '#2b8a3e', 40, -9, 3, 2);
    ctx.restore();
    drawLuna(ctx, x, y - 14 * s, s * 0.85, { t, blink: t % 1500 < 120 });
    banner(ctx, W, H * 0.16, 'Luna tar en æresrunde!');
    if (t > 1200 && t < 3300) bubble(ctx, x + 10 * s, y - 135 * s, t % 1400 < 700 ? 'Vroooom!' : 'Mjau-mjau!', 20);
  });
}

// L3. Luna jager en rød laserprikk
function fxLunaLaser() {
  const ms = 4600;
  return stage(ms, (W, H) => ({ lx: -80, ly: H * 0.75, flip: false }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.6, W / 300);
    const dx = W / 2 + Math.sin(t / 420) * W * 0.38 + Math.sin(t / 130) * 20;
    const dy = H * 0.72 + Math.sin(t / 290) * H * 0.12;
    const nx = st.lx + (dx - st.lx) * Math.min(1, dt * 3.2), ny = st.ly + (dy - st.ly) * Math.min(1, dt * 3.2);
    if (Math.abs(nx - st.lx) > 0.5) st.flip = nx < st.lx;
    st.lx = nx; st.ly = ny;
    const glow = ctx.createRadialGradient(dx, dy, 0, dx, dy, 18);
    glow.addColorStop(0, 'rgba(255,0,0,1)'); glow.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(dx, dy, 18, 0, 7); ctx.fill();
    const hop = Math.abs(Math.sin(t / 140)) * 14 * s;
    drawLuna(ctx, st.lx - (st.flip ? -50 : 50) * s, st.ly - hop, s, { pose: 'run', t, flip: st.flip });
    banner(ctx, W, H * 0.16, t % 1000 < 500 ? 'RØD PRIKK!!' : 'MÅ. FANGE. PRIKK.');
  });
}

// L4. Det regner Lunaer
function fxLunaRain() {
  const ms = 4000;
  return stage(ms, (W, H) => Array.from({ length: 24 }, () => ({
    x: R(20, W - 20), y: -R(60, H * 1.3), v: R(160, 340), s: R(0.35, 0.75), r: R(-0.5, 0.5), vr: R(-1.5, 1.5), off: R(0, 2000),
  })), (ctx, p, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    for (const q of p) { q.y += q.v * dt; q.r += q.vr * dt; drawLuna(ctx, q.x, q.y, q.s, { t: t + q.off, rot: q.r, blink: (t + q.off) % 1500 < 140 }); }
    banner(ctx, W, H * 0.14, 'Det regner Lunaer! 🐾');
  });
}

// A1. Astrid stavrer over skjermen med armene i været
function fxAstridToddle() {
  const ms = 4800;
  const words = ['JAAA!', 'Mer!', 'Bavo!', 'Hei hei!', 'Ferdi!', 'Wiii!'];
  return stage(ms, (W, H) => ({ conf: [] }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(2, H / 380, W / 220);
    const x = -60 * s + (W + 120 * s) * (t / ms), y = H * 0.82 - Math.abs(Math.sin(t / 130)) * 8;
    if (Math.random() < 0.5) st.conf.push({ x, y: y - 120 * s, vx: R(-120, 120), vy: R(-260, -80), c: PICK(PARTY) });
    for (const c of st.conf) { c.vy += 500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; ctx.fillStyle = c.c; ctx.fillRect(c.x, c.y, 7, 7); }
    drawAstrid(ctx, x, y, s, { t, arms: 'up', walk: true, rot: Math.sin(t / 130) * 0.08 });
    bubble(ctx, x + 20 * s, y - 170 * s, words[Math.floor(t / 900) % words.length], 24);
  });
}

// A2. Grøt-eksplosjon fra barnestolen
function fxAstridPorridge() {
  const ms = 5200;
  return stage(ms, () => ({ blobs: [] }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.8, H / 420, W / 240), cx = W / 2, cy = H * 0.84;
    if (t > 1100 && st.blobs.length === 0) {
      for (let i = 0; i < 28; i++) st.blobs.push({ x: R(0, W), y: R(0, H * 0.75), r: R(14, 46), at: 1100 + R(0, 500), d: Array.from({ length: 7 }, () => R(0.7, 1.3)) });
    }
    for (const b of st.blobs) {
      if (t < b.at) continue;
      const g = Math.min(1, (t - b.at) / 160);
      ctx.fillStyle = '#efe0bf'; ctx.strokeStyle = '#d2bb8a'; ctx.lineWidth = 3; ctx.beginPath();
      b.d.forEach((m, i) => { const an = (i / 7) * Math.PI * 2, rr = b.r * m * g; ctx.lineTo(b.x + Math.cos(an) * rr, b.y + Math.sin(an) * rr); });
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ell(ctx, '#fff8e6', b.x - b.r * 0.25 * g, b.y - b.r * 0.25 * g, b.r * 0.2 * g, b.r * 0.12 * g);
    }
    const laugh = t > 1100;
    drawAstrid(ctx, cx, cy, s, { t, arms: t < 1100 ? 'up' : 'clap', laugh });
    // brettet på barnestolen, foran Astrid
    rrect(ctx, '#868e96', cx - 112 * s, cy - 54 * s, 224 * s, 26 * s, 12 * s);
    rrect(ctx, '#f1f3f5', cx - 108 * s, cy - 52 * s, 216 * s, 20 * s, 10 * s);
    rrect(ctx, '#adb5bd', cx - 90 * s, cy - 30 * s, 14 * s, 40 * s, 4 * s); rrect(ctx, '#adb5bd', cx + 76 * s, cy - 30 * s, 14 * s, 40 * s, 4 * s);
    // bollen
    if (t < 1100) {
      const by = cy - 125 * s - Math.max(0, t - 700) * 1.4;
      ell(ctx, '#4dabf7', cx, by, 30 * s, 12 * s); ell(ctx, '#efe0bf', cx, by - 6 * s, 24 * s, 6 * s);
    }
    if (t < 1100) bubble(ctx, cx + 30 * s, cy - 175 * s, 'Ferdi!', 24);
    if (t > 1100 && t < 2300) {
      ctx.save(); ctx.translate(cx, H * 0.3); ctx.rotate(-0.12); const k = Math.min(1, (t - 1100) / 200) * (1 + Math.sin(t / 60) * 0.04); ctx.scale(k, k);
      ctx.font = `900 ${Math.min(80, W / 5)}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText('SPLAT!', 0, 0); ctx.fillStyle = '#ffd43b'; ctx.fillText('SPLAT!', 0, 0); ctx.restore();
    }
    if (t > 2300) banner(ctx, W, H * 0.25, 'Bra du nettopp vasket barnestolen 😅', 22);
  });
}

// A3. Astrid jager Luna: «PUS! PUS!»
function fxAstridChase() {
  const ms = 5200;
  return stage(ms, () => ({}), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.5, H / 420, W / 280), y = H * 0.8;
    const lx = -100 * s + (W + 380 * s) * (t / ms), ax = lx - 190 * s;
    drawLuna(ctx, lx, y - Math.abs(Math.sin(t / 120)) * 12 * s, s, { pose: 'run', t });
    drawAstrid(ctx, ax, y - Math.abs(Math.sin(t / 130)) * 6, s * 0.95, { t, arms: 'reach', walk: true, laugh: true, rot: Math.sin(t / 130) * 0.06 });
    bubble(ctx, ax + 10 * s, y - 165 * s, 'PUS! PUS!', 24);
    if (t % 2000 > 900) bubble(ctx, lx + 40 * s, y - 95 * s, 'Mjau?!', 18);
    banner(ctx, W, H * 0.16, 'Klar, ferdig, KOS!');
  });
}

// A4. Astrid klapper, og Luna ser på
function fxAstridClap() {
  const ms = 4400;
  return stage(ms, () => ({ claps: [], next: 300 }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(2.2, H / 330, W / 260), cx = W * 0.42, y = H * 0.9;
    if (t > st.next) {
      st.next = t + 230;
      for (let i = 0; i < 2; i++) { const an = R(-Math.PI * 0.9, -Math.PI * 0.1), v = R(220, 420); st.claps.push({ x: cx, y: y - 85 * s, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: R(-1, 1) }); }
    }
    for (const c of st.claps) { c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt; emoji(ctx, '👏', c.x, c.y, 34, c.r, a); }
    drawAstrid(ctx, cx, y, s, { t, arms: 'clap', laugh: Math.floor(t / 800) % 2 === 1 });
    drawLuna(ctx, cx + 120 * s, y, s * 0.6, { t, blink: t % 1300 < 140 });
    bubble(ctx, cx + 20 * s, y - 172 * s, t < 2200 ? 'Bavooo!' : 'Mer! MER!', 26);
  });
}

// ================= Astrid rir på enhjørning-Luna =================
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc'];

// Luna med horn, og Astrid på ryggen. (x, y) er under Lunas føtter.
function drawUnicornRider(ctx, x, y, s, t, o = {}) {
  drawLuna(ctx, x, y, s, { pose: 'run', t, horn: true, rot: o.rot });
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  drawAstridRiding(ctx, -4 * s, -50 * s, s * 0.7, { t, arms: o.arms || 'up', laugh: o.laugh !== false });
  ctx.restore();
}
function rainbowTrail(ctx, pts, s) {
  if (pts.length < 2) return;
  RAINBOW.forEach((c, i) => {
    ctx.strokeStyle = c; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, j) => { const yy = p.y + (i - 2.5) * 6 * s; j ? ctx.lineTo(p.x, yy) : ctx.moveTo(p.x, yy); });
    ctx.stroke();
  });
}

// U1. Enhjørning-Luna galopperer over skjermen med Astrid på ryggen
function fxUnicornRide() {
  const ms = 5000;
  return stage(ms, () => ({ trail: [], sp: [] }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.5, W / 280), y0 = H * 0.8;
    const x = -150 * s + (W + 300 * s) * (t / ms), y = y0 - Math.abs(Math.sin(t / 130)) * 16 * s;
    st.trail.push({ x: x - 40 * s, y: y - 36 * s }); if (st.trail.length > 70) st.trail.shift();
    rainbowTrail(ctx, st.trail, s);
    if (Math.random() < 0.4) st.sp.push({ x: x - 40 * s, y: y - 40 * s + R(-30, 30), born: t });
    for (const p of st.sp) emoji(ctx, '✨', p.x, p.y - (t - p.born) / 20, 18, 0, a * Math.max(0, 1 - (t - p.born) / 900));
    drawUnicornRider(ctx, x, y, s, t);
    bubble(ctx, x, y - 175 * s, t % 1600 < 800 ? 'Hyyypp!' : 'Fort, pus!', 22);
    banner(ctx, W, H * 0.16, 'Enhjørning-Luna! 🦄');
  });
}

// U2. De flyr over himmelen i en regnbuebue
function fxUnicornSky() {
  const ms = 5200;
  return stage(ms, (W, H) => ({ trail: [], stars: Array.from({ length: 50 }, () => ({ x: R(0, W), y: R(0, H * 0.8), ph: R(0, 6) })) }),
    (ctx, st, t, dt, W, H) => {
      const a = Math.min(1, t / 300) * fadeOut(t, ms);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(76,50,140,${0.85 * a})`); g.addColorStop(1, `rgba(255,160,200,${0.85 * a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = a;
      for (const sx of st.stars) { ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t / 300 + sx.ph))); ell(ctx, '#fff', sx.x, sx.y, 2, 2); }
      ctx.globalAlpha = a;
      const s = Math.min(1.4, W / 300), k = t / ms;
      const x = -150 * s + (W + 300 * s) * k, y = H * 0.92 - Math.sin(k * Math.PI) * H * 0.5;
      const rot = -Math.cos(k * Math.PI) * 0.35;
      st.trail.push({ x: x - 40 * s, y: y - 36 * s }); if (st.trail.length > 120) st.trail.shift();
      rainbowTrail(ctx, st.trail, s);
      drawUnicornRider(ctx, x, y, s, t, { rot });
      emoji(ctx, '☁️', W * 0.2, H * 0.85, 70, 0, a); emoji(ctx, '☁️', W * 0.78, H * 0.88, 80, 0, a);
      bubble(ctx, x, y - 175 * s, 'Wiiiii!', 22);
      banner(ctx, W, H * 0.7, 'Til regnbuen og tilbake!');
    });
}

// U3. Enhjørning-Luna hopper over kurvene med ren klesvask
function fxUnicornJump() {
  const ms = 5400;
  return stage(ms, () => ({ trail: [], pops: [] }), (ctx, st, t, dt, W, H) => {
    const a = fadeOut(t, ms); ctx.globalAlpha = a;
    const s = Math.min(1.4, W / 300), y0 = H * 0.82;
    const baskets = [0.3, 0.58, 0.86].map(f => f * W);
    const x = -150 * s + (W + 300 * s) * (t / ms);
    const fx = x + 10 * s;
    let jump = 0;
    for (const bx of baskets) { const d = (fx - bx) / (85 * s); jump = Math.max(jump, 1 - d * d); }
    const y = y0 - Math.max(0, jump) * 120 * s - Math.abs(Math.sin(t / 130)) * 6 * s;
    for (const bx of baskets) {
      emoji(ctx, '🧺', bx, y0 - 22 * s, 48 * s, 0, a);
      if (fx > bx && !st.pops.some(p => p.bx === bx)) st.pops.push({ bx, born: t });
    }
    for (const p of st.pops) {
      const age = (t - p.born) / 1000;
      if (age < 1) { emoji(ctx, '✨', p.bx, y0 - 90 * s - age * 60, 34, 0, a * (1 - age)); emoji(ctx, '⭐', p.bx + 30, y0 - 70 * s - age * 80, 24, 0, a * (1 - age)); }
    }
    st.trail.push({ x: x - 40 * s, y: y - 36 * s }); if (st.trail.length > 60) st.trail.shift();
    rainbowTrail(ctx, st.trail, s * 0.8);
    drawUnicornRider(ctx, x, y, s, t, { rot: jump > 0 ? -0.15 * Math.sign(baskets.reduce((m, b) => Math.abs(fx - b) < Math.abs(fx - m) ? b : m) - fx) * Math.min(1, jump * 2) : 0 });
    bubble(ctx, x, y - 175 * s, st.pops.length >= 3 ? 'IGJEN! IGJEN!' : 'Hopp, pus!', 22);
    banner(ctx, W, H * 0.16, 'Hopp over klesvasken! 🦄');
  });
}

const EFFECTS = [fxConfetti, fxFireworks, fx80s, fxRain, fxDisco, fxBalloons, fxBoom, fxCats, fxRainbow, fxRobot,
  fxLunaPeek, fxLunaRobot, fxLunaLaser, fxLunaRain, fxAstridToddle, fxAstridPorridge, fxAstridChase, fxAstridClap,
  fxUnicornRide, fxUnicornSky, fxUnicornJump];
