// Erba Voglio · fondamenta: tela in pixel art, utilità, colori.
// Tutto si disegna su una tela piccola (lo) che poi viene ingrandita senza sfocature sullo schermo (cv).
'use strict';
const $ = s => document.querySelector(s);
const cv = $('#c'), ctx = cv.getContext('2d');
const lo = document.createElement('canvas');
let g = lo.getContext('2d');
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => { n = Math.floor(n); if (n < 10000) return n.toLocaleString('it-IT'); const u = ['k', 'M', 'B', 'T']; let i = -1; while (n >= 1000 && i < 3) { n /= 1000; i++; } return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0).replace('.', ',') + u[i]; };
function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mixc(a, b, t) { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); }
function shade(h, k) { return '#' + rgb(h).map(v => clamp(Math.round(v * k), 0, 255).toString(16).padStart(2, '0')).join(''); }
function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
// numeri casuali ripetibili (per disegni che non devono cambiare a ogni fotogramma)
function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// palette: notte viola, verde foglia, rosa led, oro moneta
const PAL = {
  ink: '#140c24', ink2: '#1e1234', wall: '#2a1a44', wall2: '#33204f', line: '#4a3270',
  g: '#5dff9b', g2: '#2fbf6a', p: '#ff4fd8', p2: '#b0187e', y: '#ffd84a', y2: '#c98a00', c: '#3ee9ff', w: '#f6f0ff',
  wood: '#8a5a3c', wood2: '#6e452d', wood3: '#a8714c', soil: '#4a2f1f', soil2: '#3a2418', pot: '#c0603c', pot2: '#9a4a2c', pot3: '#dd7a52'
};

// ---- scala: la tela piccola è alta circa 160 pixel d'arte, qualunque sia lo schermo ----
let VW = 320, VH = 160, PXS = 4, DPR = 1, W = innerWidth, H = innerHeight;
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(3, devicePixelRatio || 1);
  PXS = Math.max(2, Math.round((H * DPR) / 140));
  VH = Math.ceil((H * DPR) / PXS); VW = Math.ceil((W * DPR) / PXS);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  lo.width = VW; lo.height = VH; g = lo.getContext('2d');
  if (typeof onResize === 'function') onResize();
}
// da coordinate dello schermo (CSS) a pixel d'arte e viceversa
const toArt = (x, y) => [(x * DPR) / PXS, (y * DPR) / PXS];
const toCss = (x, y) => [(x * PXS) / DPR, (y * PXS) / DPR];

// ---- primitive di disegno in pixel ----
function R_(x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function P_(x, y, c) { if (c) g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
function disc(x, y, r, c) { if (c) g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } }
function ellipse(x, y, rx, ry, c) { if (c) g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry))); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } }
function line(x0, y0, x1, y1, c) { if (c) g.fillStyle = c; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
// alone di luce morbido (unica cosa non "a pixel", per i neon e le lampade)
function glow(x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function rgbs(h) { return rgb(h).join(','); }
// testo pixel 3x5 (numeri e lettere maiuscole) per insegne ed etichette dentro la scena
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '€': '011100110100011', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010', '?': '110001010000010', '-': '000000111000000', ' ': '000000000000000', ':': '000010000010000', '/': '001001010100100', '+': '000010111010000', '%': '101001010100101', "'": '010010000000000'
};
function ptext(t, x, y, c, sc = 1) { g.fillStyle = c; let cx = Math.round(x); for (const ch of String(t).toUpperCase()) { const f = FONT[ch] || FONT['?']; for (let i = 0; i < 15; i++) if (f[i] === '1') g.fillRect(cx + (i % 3) * sc, Math.round(y) + Math.floor(i / 3) * sc, sc, sc); cx += 4 * sc; } }
const ptw = (t, sc = 1) => String(t).length * 4 * sc - sc;

// sprite in cache: un disegno fatto una volta su una tela a parte
const SPR = new Map();
function sprite(key, w, h, draw) { let c = SPR.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; const old = g; g = c.getContext('2d'); draw(w, h); g = old; SPR.set(key, c); return c; }
const vibra = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
