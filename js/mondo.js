// Il mondo che cambia: giorno e notte, pioggia, combo di vendita, scossoni, fumo.
'use strict';
const GIORNO = 300; // secondi di gioco per un giorno intero
// 0..1 nella giornata: 0 alba, .25 mezzogiorno, .5 tramonto, .6-.95 notte
const ora = () => ((S.pt + GIORNO * 0.15) % GIORNO) / GIORNO;
const notteF = () => { const t = ora(); return t < 0.45 ? 0 : t < 0.58 ? (t - 0.45) / 0.13 : t < 0.92 ? 1 : 1 - (t - 0.92) / 0.08; };
function fase() { const t = ora(); return t < 0.08 ? 'alba' : t < 0.45 ? 'giorno' : t < 0.58 ? 'tramonto' : t < 0.95 ? 'notte' : 'alba'; }
const FASE_IC = { alba: '🌅', giorno: '☀️', tramonto: '🌇', notte: '🌙' };
// la sera arriva più gente
const flussoOra = () => 1 + 0.45 * notteF();
// meteo: a tratti piove (meno clienti, ma più pazienti e con voglia di stare dentro)
const meteo = { pioggia: false, t: 60 };
function stepMeteo(dt) { meteo.t -= dt; if (meteo.t <= 0) { meteo.pioggia = !meteo.pioggia && Math.random() < 0.45; meteo.t = meteo.pioggia ? rnd(40, 90) : rnd(70, 160); if (meteo.pioggia && started) toast('🌧️ Comincia a piovere: la gente si ferma volentieri in Chill Zone'); } }
// cielo di una finestra (x,y,w,h) con stelle, sole/luna e pioggia
const RAIN = Array.from({ length: 40 }, (_, i) => ({ x: (i * 37) % 97, y: (i * 53) % 61, v: 50 + ((i * 13) % 30) }));
function cielo(x, y, w, h, T) {
  const n = notteF(), top = mixc(mixc('#5aa8ff', '#ff9a5c', ora() > 0.4 && ora() < 0.6 ? 0.7 : 0), '#0b0d2e', n), bot = mixc(mixc('#bfe6ff', '#ffcf8a', ora() > 0.4 && ora() < 0.6 ? 0.7 : 0), '#1a1840', n);
  for (let j = 0; j < h; j++) R_(x, y + j, w, 1, mixc(top, bot, j / h));
  if (n > 0.3) for (let i = 0; i < 10; i++) { const r = seeded(i + 3); P_(x + r() * w, y + r() * h * 0.5, `rgba(255,255,255,${(n - 0.3) * (0.5 + 0.5 * Math.sin(T * 2 + i))})`); }
  if (n < 0.6 && !meteo.pioggia) disc(x + w * (0.2 + ora()), y + 8, 3, '#fff3c4'); else if (n > 0.6 && !meteo.pioggia) { disc(x + w * 0.7, y + 7, 3, '#f4f1de'); disc(x + w * 0.7 + 2, y + 6, 3, top); }
  if (meteo.pioggia) { g.fillStyle = 'rgba(90,100,140,.35)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(190,210,255,.6)'; RAIN.forEach(r => { const yy = (r.y + T * r.v) % h, xx = (r.x * w) / 97; g.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 3); }); }
}
// la stanza si scurisce di notte (le luci e i neon si disegnano dopo e restano accesi)
function notteVelo(k = 1) { const n = notteF(); if (n > 0) { g.fillStyle = `rgba(20,10,50,${0.32 * n * k})`; g.fillRect(0, 0, VW, VH); } }

/* ---------- combo di vendita ---------- */
const combo = { n: 0, t: 0 };
function comboVendita(veloce) {
  if (combo.t > 0 && veloce) combo.n = Math.min(10, combo.n + 1); else combo.n = 1; combo.t = 7;
  if (combo.n >= 2) { const e = $('#combo'); e.querySelector('b').textContent = 'COMBO x' + combo.n; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); if (combo.n % 3 === 0) scossa(0.4); }
  return 1 + 0.1 * (combo.n - 1);
}
function stepCombo(dt) { if (combo.t > 0) { combo.t -= dt; if (combo.t <= 0) combo.n = 0; } const e = $('#combo'); e.style.opacity = combo.n >= 2 ? 1 : 0; e.querySelector('i').style.width = (combo.t / 7) * 100 + '%'; }

/* ---------- scossoni dello schermo ---------- */
let SHAKE = 0;
const scossa = a => (SHAKE = Math.max(SHAKE, a));

/* ---------- fumo in pixel ---------- */
const SMOKE = [];
function sbuffo(x, y, n = 4, big = 1) { for (let i = 0; i < n; i++) SMOKE.push({ x: x + rnd(-1, 1), y: y + rnd(-1, 1), vx: rnd(-4, 4), vy: rnd(-9, -5), r: rnd(1, 2) * big, life: rnd(2, 3.2) * big, max: 3 * big }); }
function stepSmoke(dt) { stepRings(dt); for (let i = SMOKE.length - 1; i >= 0; i--) { const p = SMOKE[i]; p.life -= dt; if (p.life <= 0) { SMOKE.splice(i, 1); continue; } p.x += p.vx * dt + Math.sin(T * 1.5 + i) * 0.08; p.y += p.vy * dt; p.vy *= 1 - dt * 0.3; p.r += dt * 1.6; } }
function drawSmoke() { SMOKE.forEach(p => { g.globalAlpha = clamp(p.life / p.max, 0, 1) * 0.55; disc(p.x, p.y, Math.round(p.r), '#d8d0e8'); }); g.globalAlpha = 1;
  RINGS.forEach(r => { g.globalAlpha = clamp(r.life / 2, 0, 1) * 0.8; for (let a = 0; a < 6.28; a += 0.35) P_(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r * 0.55, '#ece6f8'); }); g.globalAlpha = 1; }
const RINGS = [];
function anello(x, y, d) { RINGS.push({ x, y, vx: d * 9, r: 1.5, life: 2.4 }); }
function stepRings(dt) { for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i]; r.life -= dt; if (r.life <= 0) { RINGS.splice(i, 1); continue; } r.x += r.vx * dt; r.vx *= 1 - dt * 0.6; r.y -= 4 * dt; r.r += dt * 2.4; } }

/* ---------- cime che volano verso il negozio ---------- */
function cimeVolano(ax, ay, col, n) {
  const r = $('#bNeg').getBoundingClientRect(), [x, y] = toCss(ax, ay), tx = r.left + r.width / 2, ty = r.top + 8;
  for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'bud'; e.style.background = col; e.style.transform = `translate(${x + rnd(-12, 12)}px,${y + rnd(-12, 12)}px)`; document.body.appendChild(e);
    setTimeout(() => (e.style.transform = `translate(${tx}px,${ty}px) scale(.5)`), 40 + i * 50); setTimeout(() => { e.remove(); const b = $('#bNeg'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }, 700 + i * 50); }
}
