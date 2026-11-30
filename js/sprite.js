// Disegni in pixel art: piante (6 stadi), vasi, barattoli, personaggi, icone.
'use strict';

/* ---------- piante ---------- */
// foglia di cannabis: dita a raggiera dalla base (x,y), rivolte verso "ang" (0 = su), lunghezza L
function fanLeaf(x, y, ang, L, col, dark, n = 7) {
  const sp = n === 7 ? [-1.3, -0.85, -0.42, 0, 0.42, 0.85, 1.3] : n === 5 ? [-0.95, -0.48, 0, 0.48, 0.95] : [-0.55, 0, 0.55];
  const kl = n === 7 ? [0.4, 0.66, 0.88, 1, 0.88, 0.66, 0.4] : n === 5 ? [0.58, 0.85, 1, 0.85, 0.58] : [0.72, 1, 0.72];
  const hi = shade(col, 1.18);
  sp.forEach((a, i) => {
    const an = ang + a, l = L * kl[i], dx = Math.sin(an), dy = -Math.cos(an), px = -dy, py = dx, mw = Math.max(0.6, l * 0.14);
    // dito pieno: largo al centro, appuntito alle estremità, con bordo seghettato
    for (let t = 0; t <= l; t += 0.5) {
      const k = t / l, w = mw * Math.sin(Math.PI * Math.pow(k, 0.85)) * (Math.floor(t) % 2 ? 0.8 : 1), cx = x + dx * t, cy = y + dy * t;
      for (let q = -w; q <= w; q += 0.5) P_(cx + px * q, cy + py * q, q < 0 ? col : hi);
    }
    if (l > 5) line(x + dx, y + dy, x + dx * l * 0.8, y + dy * l * 0.8, dark);
  });
}
// cima: grappolo di "palline" con pistilli arancioni e brina bianca
function cola(x, y, h, w, col, rr, ready) {
  const hi = shade(col, 1.25), lo = shade(col, 0.72);
  for (let k = 0; k < h; k += 2) {
    const t = k / h, r = Math.max(1, Math.round(w * (1 - t * 0.55) + (rr() - 0.5)));
    const cx = x + Math.round((rr() - 0.5) * 2);
    ellipse(cx, y - k, r, 2, lo); ellipse(cx, y - k - 1, r - (r > 1 ? 1 : 0), 1, col); P_(cx - r + 1, y - k - 1, hi);
  }
  const n = Math.round(h * (ready ? 1.4 : 0.8));
  for (let i = 0; i < n; i++) { const t = rr(), r = w * (1 - t * 0.5); P_(x + Math.round((rr() - 0.5) * 2 * r), y - Math.round(t * h) - 1, rr() < 0.6 ? '#ff8a2a' : '#ffb35c'); }
  if (ready) for (let i = 0; i < h; i++) { const t = rr(), r = w * (1 - t * 0.5); P_(x + Math.round((rr() - 0.5) * 2 * r), y - Math.round(t * h), '#f4fff0'); }
}
const PLANT_W = 44, PLANT_H = 58;
// stadio 0..5, thirsty = foglie gialle e cadenti. Origine: base del fusto in (22, 57).
function plantSprite(s, st, thirsty) {
  return sprite(`pl:${s.id}:${st}:${thirsty ? 1 : 0}`, PLANT_W, PLANT_H, () => {
    const rr = seeded(hash(s.id + st)), bx = 22, by = 57;
    const leaf = thirsty ? mixc(s.l, '#c9b23a', 0.55) : s.l, leafD = shade(leaf, 0.7), leafH = shade(leaf, 1.25);
    const stemC = thirsty ? '#7a8a3a' : '#4f8a3a', droop = thirsty ? 0.5 : 0;
    const H = [5, 13, 24, 34, 41, 45][st];
    if (st === 0) { line(bx, by, bx, by - 4, stemC); ellipse(bx - 2, by - 5, 2, 1, leaf); ellipse(bx + 2, by - 5, 2, 1, leaf); P_(bx - 3, by - 5, leafH); outline(PLANT_W, PLANT_H, '#13261a'); return; }
    // fusto
    for (let y = 0; y < H; y++) { P_(bx + (y > H * 0.6 ? Math.round(Math.sin(y * 0.3)) * 0 : 0), by - y, stemC); if (y < H * 0.5) P_(bx + 1, by - y, shade(stemC, 0.8)); }
    // coppie di foglie lungo il fusto, dalla più bassa (grande) alla cima (piccola)
    const pairs = [1, 2, 3, 3, 4, 4][st];
    for (let k = 0; k < pairs; k++) {
      const yy = by - Math.round(H * (0.14 + 0.66 * (k / Math.max(1, pairs)))), L = Math.round((st >= 3 ? 14 : 11) * (1 - k * 0.17) + (st === 1 ? -4 : 0));
      const n = L > 9 ? 7 : L > 5 ? 5 : 3;
      fanLeaf(bx - 1, yy, -1.35 - droop + k * 0.12, L, leaf, leafD, n);
      fanLeaf(bx + 1, yy - 3, 1.35 + droop - k * 0.12, L, k % 2 ? leafH : leaf, leafD, n);
      // rami con cime laterali in fioritura
      if (st >= 3 && k >= 1) { const sx = k % 2 ? bx + 6 : bx - 6; line(bx, yy, sx, yy - 4, stemC); cola(sx, yy - 4, st >= 4 ? 6 : 3, st >= 4 ? 2 : 1, st >= 4 ? s.c : mixc(s.c, leaf, 0.6), rr, st === 5); }
    }
    // cima principale
    if (st >= 3) cola(bx, by - H + 12, st === 3 ? 6 : st === 4 ? 12 : 14, st === 3 ? 2 : 3, st === 3 ? mixc(s.c, leaf, 0.5) : s.c, rr, st === 5);
    else { fanLeaf(bx, by - H, 0, st === 1 ? 5 : 7, leafH, leafD, st === 1 ? 3 : 5); }
    outline(PLANT_W, PLANT_H, '#13261a');
  });
}
// contorno scuro di 1 pixel intorno a tutto quello che è disegnato: rende leggibile la sagoma
function outline(w, h, col) {
  const id = g.getImageData(0, 0, w, h), d = id.data, A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const [r, gg, b] = rgb(col), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y) < 40 && (A(x - 1, y) > 120 || A(x + 1, y) > 120 || A(x, y - 1) > 120 || A(x, y + 1) > 120)) out.push(x, y);
  for (let i = 0; i < out.length; i += 2) { const p = (out[i + 1] * w + out[i]) * 4; d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = 255; }
  g.putImageData(id, 0, 0);
}
const stageOf = g => (g < 0.12 ? 0 : g < 0.32 ? 1 : g < 0.58 ? 2 : g < 0.82 ? 3 : g < 1 ? 4 : 5);
// la pianta si disegna a fasce orizzontali, spostate dal vento (oscillazione più forte in alto)
function drawPlant(s, st, thirsty, x, y, sway, wob) {
  const c = plantSprite(s, st, thirsty), bands = 6, bh = PLANT_H / bands;
  for (let b = 0; b < bands; b++) {
    const k = (bands - b) / bands, dx = Math.round((sway * k * k + wob * Math.sin(b * 1.7) * k) * 1.6);
    g.drawImage(c, 0, b * bh, PLANT_W, bh, Math.round(x - 22 + dx), Math.round(y - 57 + b * bh), PLANT_W, bh);
  }
}

/* ---------- vaso ---------- */
function drawPot(x, y, col = PAL.pot) {
  // y = bordo superiore del terriccio
  const d = shade(col, 0.78), h = shade(col, 1.18);
  R_(x - 11, y - 1, 22, 3, h); R_(x - 11, y + 2, 22, 1, d); // bordo
  for (let k = 0; k < 11; k++) { const w = 10 - Math.floor(k / 4); R_(x - w, y + 3 + k, w * 2, 1, col); P_(x - w, y + 3 + k, h); P_(x + w - 1, y + 3 + k, d); P_(x + w - 2, y + 3 + k, d); }
  R_(x - 9, y - 1, 18, 2, PAL.soil); R_(x - 7, y - 1, 3, 1, PAL.soil2); P_(x + 4, y, PAL.soil2);
}

/* ---------- barattolo ---------- */
function drawJar(x, y, s, f, big) {
  // y = fondo del barattolo; f = quanto è pieno 0..1
  const w = big ? 16 : 14, h = big ? 20 : 18, x0 = Math.round(x - w / 2), top = y - h;
  R_(x0, top + 3, w, h - 3, 'rgba(200,225,255,.12)');
  const fh = Math.round((h - 5) * f), rr = seeded(hash(s.id)), lo_ = shade(s.c, 0.7);
  if (fh > 0) { R_(x0 + 1, y - 1 - fh, w - 2, fh, lo_); for (let k = 0; k < fh; k += 2) for (let i = 1; i < w - 2; i += 2) { P_(x0 + 1 + i + ((k / 2) % 2), y - 2 - k, rr() < 0.55 ? s.c : shade(s.c, 1.2)); if (rr() < 0.18) P_(x0 + 1 + i, y - 1 - k, '#ff8a2a'); if (rr() < 0.12) P_(x0 + 2 + i, y - 2 - k, '#f4fff0'); } }
  R_(x0, top + 3, 1, h - 3, 'rgba(230,245,255,.6)'); R_(x0 + w - 1, top + 3, 1, h - 3, 'rgba(230,245,255,.35)'); R_(x0, y - 1, w, 1, 'rgba(230,245,255,.5)');
  R_(x0 + 2, top + 5, 1, h - 10, 'rgba(255,255,255,.55)');
  // etichetta piccola in basso, col colore della varietà
  R_(x0 + 3, y - 6, w - 6, 4, '#f6efe0'); R_(x0 + 3, y - 3, w - 6, 1, s.c); R_(x0 + 4, y - 5, w - 8, 1, '#8a7a6a');
  R_(x0 - 1, top, w + 2, 3, shade(s.c, 0.85)); R_(x0 - 1, top, w + 2, 1, shade(s.c, 1.25)); R_(x0 + w / 2 - 2, top - 2, 4, 2, '#2a2236');
}

/* ---------- personaggi chibi ---------- */
const SKIN = ['#f6d5b8', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21'];
const HAIRC = ['#1b1420', '#3a2418', '#6b3e1f', '#d9a441', '#e8e0d0', '#c0392b', '#ff6fcf', '#5dd0ff', '#7a3cff', '#2f6b3a'];
const SHIRT = ['#ff5d73', '#4dd2ff', '#ffd166', '#7bf1a8', '#b388ff', '#ff9f43', '#f4f4f4', '#2ec4b6', '#ef476f', '#3a3a5a', '#9b5de5', '#00bbf9', '#8ac926', '#e76f51', '#264653'];
const PANTS = ['#2b3a67', '#22222e', '#3d405b', '#5c4033', '#6b705c', '#1d3557', '#7f5539', '#8a8a9a'];
function makeLook(f) {
  const L = { sk: pick(SKIN), hc: Math.random() < 0.8 ? pick(HAIRC.slice(0, 5)) : pick(HAIRC), hs: f ? pick([1, 1, 2, 3, 4, 0, 7]) : pick([0, 0, 3, 5, 6, 7, 1]),
    sh: pick(SHIRT), pa: pick(PANTS), sc: pick(['#22222e', '#f4f4f4', '#c0392b', '#5c4033']), acc: Math.random() < 0.45 ? pick(['occhiali', 'sole', 'berretto', 'cappellino', 'cuffie', 'barba']) : '', ac: pick(SHIRT), jk: Math.random() < 0.3 ? pick(SHIRT) : '', tall: Math.random() < 0.3 ? 1 : 0 };
  if (f && L.acc === 'barba') L.acc = '';
  if (L.hs === 5 && !L.acc) L.acc = 'cappellino';
  return L;
}
// x,y = piedi; o = {dir:1 destra/-1 sinistra, step:0..3, blink, talk, bag, emote, back}
function drawPerson(x, y, L, o) {
  x = Math.round(x); y = Math.round(y);
  const d = o.dir || 1, tall = L.tall || 0, F = (c, r, w, h) => R_(d > 0 ? x + c : x - c - w, y + r, w, h);
  const step = o.step || 0, lw = step === 1 ? 1 : step === 3 ? -1 : 0;
  const pa = L.pa, pd = shade(pa, 0.75), sh = L.sh, sd = shade(sh, 0.78), sk = L.sk;
  // ombra
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 6, y, 12, 1); g.fillRect(x - 4, y + 1, 8, 1);
  // gambe
  if (o.sit) { g.fillStyle = pd; F(-3, -6, 8, 3); g.fillStyle = pa; F(-3, -6, 8, 2); g.fillStyle = pd; F(4, -4, 3, 3); g.fillStyle = L.sc; F(4, -1, 4, 1); }
  else { g.fillStyle = pa; F(-4 + lw, -6, 3, 5); g.fillStyle = pd; F(1 - lw, -6, 3, 5); g.fillStyle = L.sc; F(-4 + lw, -1, 4, 1); F(1 - lw, -1, 4, 1); }
  // busto
  const by = -15 - tall;
  g.fillStyle = sh; F(-5, by, 10, 9 + tall); g.fillStyle = sd; F(-5, by + 6 + tall, 10, 3);
  if (L.jk) { g.fillStyle = L.jk; F(-5, by, 3, 9 + tall); F(2, by, 3, 9 + tall); }
  // braccia (oscillano camminando)
  const as = step === 1 ? 1 : step === 3 ? -1 : 0;
  g.fillStyle = L.jk || sd; F(-6, by + 1 + as, 2, 7); g.fillStyle = sk; F(-6, by + 8 + as, 2, 2);
  if (o.roll) { g.fillStyle = L.jk || sh; F(4, by + 1, 2, 4); F(5, by + 4, 3, 2); g.fillStyle = sk; F(7, by + 5, 2, 2); F(3, by + 6, 2, 2); g.fillStyle = '#f2efe6'; F(4, by + 7, 5, 1); g.fillStyle = '#6fbf4a'; F(5, by + 7, 1, 1); F(7, by + 7, 1, 1); }
  else if (o.hit) { g.fillStyle = L.jk || sh; F(4, by + 1, 2, 4); F(3, by - 2, 2, 3); g.fillStyle = sk; F(2, by - 4, 2, 2); }
  else { g.fillStyle = L.jk || sh; F(4, by + 1 - as, 2, 7); g.fillStyle = sk; F(4, by + 8 - as, 2, 2); }
  if (o.smoke) { if (o.hit) { g.fillStyle = '#f2efe6'; F(3, by - 6, 1, 2); g.fillStyle = o.ember || '#ff6a1f'; F(3, by - 7, 1, 1); } else { g.fillStyle = '#f2efe6'; F(6, by + 8, 2, 1); g.fillStyle = o.ember || '#ff6a1f'; F(8, by + 8, 1, 1); } }
  if (o.bag) { g.fillStyle = '#c8a27a'; F(4, by + 8 - as, 4, 5); g.fillStyle = '#a8825a'; F(4, by + 8 - as, 4, 1); g.fillStyle = o.bag; F(5, by + 10 - as, 2, 2); }
  // testa 10x9
  const hy = by - 9;
  g.fillStyle = sk; F(-5, hy + 1, 10, 7); F(-4, hy, 8, 9); g.fillStyle = shade(sk, 0.85); F(-5, hy + 6, 10, 2);
  if (!o.back) {
    // occhi, guance, bocca (guardano verso "d")
    g.fillStyle = '#1b1420';
    if (o.blink) { F(0, hy + 4, 2, 1); F(3, hy + 4, 2, 1); } else { F(0, hy + 3, 1, 2); F(3, hy + 3, 1, 2); g.fillStyle = '#fff'; F(0, hy + 3, 1, 1); F(3, hy + 3, 1, 1); }
    g.fillStyle = 'rgba(255,110,140,.55)'; F(-1, hy + 5, 1, 1); F(4, hy + 5, 1, 1);
    g.fillStyle = '#7a2a3a'; if (o.talk) F(1, hy + 6, 2, 2); else if (o.mood > 0.3) { F(1, hy + 6, 2, 1); } else if (o.mood < -0.3) { F(1, hy + 7, 2, 1); } else F(1, hy + 6, 1, 1);
  }
  // capelli
  const H = L.hc, hh = shade(H, 1.3), hl = shade(H, 0.75), cap = () => { g.fillStyle = H; F(-4, hy - 1, 8, 2); F(-5, hy, 10, 2); F(-5, hy + 2, 2, 2); g.fillStyle = hh; F(0, hy - 1, 2, 1); };
  switch (L.hs) {
    case 0: cap(); break;
    case 1: cap(); g.fillStyle = H; F(-6, hy + 1, 3, 10); g.fillStyle = hl; F(-6, hy + 8, 2, 3); break;
    case 2: cap(); g.fillStyle = H; F(-8, hy + 1, 3, 2); F(-8, hy + 3, 2, 4); break;
    case 3: g.fillStyle = H; F(-6, hy - 3, 12, 5); F(-7, hy - 1, 14, 3); F(-6, hy + 2, 2, 3); g.fillStyle = hh; F(-2, hy - 3, 3, 1); break;
    case 4: cap(); g.fillStyle = H; F(-3, hy - 4, 5, 3); g.fillStyle = hh; F(-2, hy - 4, 2, 1); break;
    case 5: break;
    case 6: g.fillStyle = H; F(-1, hy - 4, 3, 5); g.fillStyle = hh; F(0, hy - 4, 1, 2); break;
    case 7: cap(); g.fillStyle = H; for (let k = 0; k < 4; k++) F(-6 + (k % 2), hy + 1 + k * 2, 2, 3); g.fillStyle = hl; F(-6, hy + 8, 2, 2); break;
  }
  // accessori
  const A = L.acc, ac = L.ac;
  if (A === 'occhiali' && !o.back) { g.fillStyle = '#1b1420'; F(-1, hy + 3, 3, 2); F(3, hy + 3, 3, 2); g.fillStyle = 'rgba(200,240,255,.5)'; F(0, hy + 3, 1, 1); F(4, hy + 3, 1, 1); }
  if (A === 'sole' && !o.back) { g.fillStyle = '#111'; F(-1, hy + 3, 7, 2); }
  if (A === 'berretto') { g.fillStyle = ac; F(-5, hy - 2, 10, 4); g.fillStyle = shade(ac, 0.75); F(-5, hy + 1, 10, 1); g.fillStyle = '#fff'; F(-1, hy - 4, 2, 2); }
  if (A === 'cappellino') { g.fillStyle = ac; F(-5, hy - 2, 10, 3); F(3, hy, 5, 1); g.fillStyle = shade(ac, 1.3); F(-2, hy - 2, 3, 1); }
  if (A === 'cuffie') { g.fillStyle = ac; F(-5, hy - 2, 10, 1); F(-6, hy + 2, 2, 3); F(4, hy + 2, 2, 3); }
  if (A === 'barba' && !o.back) { g.fillStyle = H; F(-3, hy + 6, 8, 3); g.fillStyle = sk; F(1, hy + 6, 2, 1); }
  // emoticon sopra la testa
  if (o.emote) drawIcon(o.emote, x - 3, hy - 11);
}

/* ---------- icone pixel 7x7 ---------- */
const ICON = {
  drop: ['0001000', '0011100', '0011100', '0111110', '0111110', '0111110', '0011100'],
  star: ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '0100010'],
  bug: ['1010101', '0111110', '1111111', '0111110', '1111111', '0111110', '1010101'],
  heart: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000', '0000000'],
  angry: ['1000001', '0100010', '0000000', '0011100', '0100010', '1000001', '0000000'],
  coin: ['0011100', '0111110', '1101011', '1101111', '1101011', '0111110', '0011100'],
  note: ['0001110', '0001010', '0001000', '0001000', '0111000', '1111000', '0110000'],
  plus: ['0001000', '0001000', '0001000', '1111111', '0001000', '0001000', '0001000'],
  zz: ['1111000', '0010000', '0100000', '1111000', '0001111', '0000010', '0000111'],
  chat: ['1111111', '1000001', '1010101', '1000001', '1111111', '0110000', '0100000'],
  lol: ['0111110', '1000001', '1010101', '1000001', '1011101', '1000001', '0111110'],
  snack: ['0111110', '1010101', '0111110', '0100010', '0100010', '0100010', '0111110']
};
const ICOL = { chat: ['#ffffff', '#ffffff'], lol: ['#ffd84a', '#ffd84a'], snack: ['#ffd84a', '#ff4f6d'], drop: ['#4db8ff', '#bfe6ff'], star: ['#ffd84a', '#fff3b0'], bug: ['#ff3b3b', '#1b1420'], heart: ['#ff4f8b', '#ffb0c8'], angry: ['#ff3b3b', '#ff9a3c'], coin: ['#ffd84a', '#c98a00'], note: ['#ff4fd8', '#ffb0f0'], plus: ['#5dff9b', '#d0ffe0'], zz: ['#cfd8ff', '#cfd8ff'] };
function drawIcon(k, x, y, sc = 1) {
  const m = ICON[k], [c1] = ICOL[k]; if (!m) return;
  g.fillStyle = '#1b1420'; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (m[j][i] === '1') { g.fillRect(x + i * sc - 1, y + j * sc, sc, sc); g.fillRect(x + i * sc + 1, y + j * sc, sc, sc); g.fillRect(x + i * sc, y + j * sc - 1, sc, sc); g.fillRect(x + i * sc, y + j * sc + 1, sc, sc); }
  g.fillStyle = c1; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (m[j][i] === '1') g.fillRect(x + i * sc, y + j * sc, sc, sc);
  if (k === 'bug') { g.fillStyle = '#1b1420'; g.fillRect(x + 2 * sc, y + 2 * sc, sc, sc); g.fillRect(x + 4 * sc, y + 4 * sc, sc, sc); }
  if (k === 'drop' || k === 'star' || k === 'heart') { g.fillStyle = ICOL[k][1]; g.fillRect(x + 2 * sc, y + 2 * sc, sc, sc); }
}

/* ---------- il gatto del negozio ---------- */
// st: 'walk' | 'sit' | 'sleep'; d: direzione
function drawCat(x, y, st, t, d, pet) {
  x = Math.round(x); y = Math.round(y); const F = (c, r, w, h, col) => R_(d > 0 ? x + c : x - c - w, y + r, w, h, col);
  const o = '#e8893a', o2 = '#c06a24', wh = '#f6efe0';
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 6, y, 12, 1);
  if (st === 'sleep') { F(-5, -4, 10, 4, o); F(-4, -5, 8, 1, o); F(2, -6, 4, 3, o); F(2, -7, 1, 1, o); F(5, -7, 1, 1, o); F(-6, -2, 3, 2, o2); F(-1, -3, 4, 2, wh); F(3, -5, 2, 1, '#2a1a1a'); return; }
  const tw = Math.round(Math.sin(t * (pet ? 9 : 3)) * 2);
  if (st === 'sit') { F(-3, -7, 6, 7, o); F(-2, -4, 3, 4, wh); F(-1, -12, 7, 5, o); F(-1, -13, 1, 1, o); F(5, -13, 1, 1, o); F(4, -10, 1, 1, pet ? '#2a1a1a' : '#5dff9b'); F(1, -10, 1, 1, pet ? '#2a1a1a' : '#5dff9b'); F(2, -8, 2, 1, wh); F(-5, -2 + tw, 3, 2, o2); F(-6, -5 + tw, 2, 3, o2); return; }
  const lg = Math.round(Math.sin(t * 14)) ; F(-5, -6, 10, 4, o); F(-4, -3, 7, 1, wh); F(-4, -2, 1, 2 + lg, o2); F(-2, -2, 1, 2 - lg, o2); F(2, -2, 1, 2 + lg, o2); F(4, -2, 1, 2 - lg, o2);
  F(4, -10, 5, 5, o); F(4, -11, 1, 1, o); F(8, -11, 1, 1, o); F(7, -8, 1, 1, '#5dff9b'); F(6, -6, 2, 1, wh); F(-8, -9 + tw, 2, 2, o2); F(-7, -7, 2, 2, o2);
}
