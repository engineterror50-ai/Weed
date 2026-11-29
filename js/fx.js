// Effetti: particelle in pixel (gocce, foglie, scintille, monete) e scritte che salgono.
'use strict';
const PARTS = [];
function burst(x, y, cols, n, sp = 30, gr = 60, life = 0.8, up = 20) {
  for (let i = 0; i < n; i++) PARTS.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp * 0.3) - up, gr, life: life * rnd(0.6, 1.2), max: life, c: Array.isArray(cols) ? pick(cols) : cols, s: Math.random() < 0.3 ? 2 : 1 });
}
function stepParts(dt) {
  for (let i = PARTS.length - 1; i >= 0; i--) { const p = PARTS[i]; p.life -= dt; if (p.life <= 0) { PARTS.splice(i, 1); continue; } p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
}
function drawParts() { for (const p of PARTS) { g.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); R_(p.x, p.y, p.s, p.s, p.c); } g.globalAlpha = 1; }
// scritta che sale (HTML, nitida), in coordinate d'arte
function ft(ax, ay, t, cls = '') { const [x, y] = toCss(ax, ay); const e = document.createElement('div'); e.className = 'ft ' + cls; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1300); }
// monete che volano verso il contatore dei soldi (coordinate CSS)
function coinsFrom(x, y, n) {
  const r = $('#money').getBoundingClientRect(), tx = r.left + 16, ty = r.top + r.height / 2;
  for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'cf'; e.style.transform = `translate(${x + rnd(-14, 14)}px,${y + rnd(-14, 14)}px)`; document.body.appendChild(e);
    setTimeout(() => (e.style.transform = `translate(${tx}px,${ty}px) scale(.6)`), 30 + i * 40); setTimeout(() => { e.remove(); bump(); }, 650 + i * 40); }
}
function bump() { const m = $('#money'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function annuncia(t, s) { const e = $('#flash'); e.querySelector('b').textContent = t; e.querySelector('small').textContent = s || ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
