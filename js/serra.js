// La SERRA: vasi su due file, lampade, irrigazione, coccinelle. Annaffi, raccogli, schiacci i parassiti, pianti.
'use strict';
const SLOT_DX = 40, perfT = () => 4 + bonus('perf'); // secondi del raccolto perfetto dopo la maturazione
let SL = []; // posizioni dei 10 vasi: {x, y (terriccio), row}
function serraLayout() {
  const cx = Math.round(VW / 2), front = VH - 40, back = front - 30;
  SL = [];
  for (let i = 0; i < 10; i++) { const row = i < 5 ? 0 : 1, k = i % 5; SL.push({ x: cx + (k - 2) * SLOT_DX + (row ? SLOT_DX / 2 : -SLOT_DX / 4), y: row ? back : front, row: row ? 1 : 0 }); }
}
// ordine di disegno: prima la fila dietro
const DRAW_ORDER = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4];
const PS = Array.from({ length: 10 }, () => ({ wob: 0, sw: rnd(0, 6), spark: 0 }));

function stepSerra(dt) {
  const L = S.level;
  S.plants.forEach((p, i) => {
    if (!p || i >= S.pots) return; const s = SM[p.s];
    if (p.g < 1) {
      p.w = Math.max(0, p.w - dt * thirst());
      if (p.w > 0.03 && evLuce()) { p.g = Math.min(1, p.g + (dt * growMul()) / s.g * (p.bug ? 0.3 : 1)); if (p.g >= 1) { p.rdy = S.pt; PS[i].wob = 1; burst(SL[i].x, SL[i].y - 40, ['#ffd84a', '#ffffff'], 10, 30, 20, 0.7); } }
      if (p.w < 0.15) p.q = Math.max(0.6, p.q - 0.01 * dt); else if (p.w > 0.5 && !p.bug) p.q = Math.min(1.25, p.q + 0.004 * dt);
      if (p.bug) p.q = Math.max(0.5, p.q - 0.012 * dt);
      if (L >= PEST_LV && !p.bug && p.g > 0.15 && p.g < 0.95 && Math.random() < dt * 0.0045 * (1 - 0.45 * lv('coccinelle'))) { p.bug = 1; if (!S.tut.bug) { S.tut.bug = 1; annuncia('PARASSITI!', 'Tocca la pianta con il ragnetto rosso per schiacciarlo'); } }
    }
    const ps = PS[i]; ps.wob = Math.max(0, ps.wob - dt * 2.5);
  });
}
// cosa succede toccando (tap) o passando il dito (swipe) su un vaso
function serraAct(i, tap) {
  if (i === S.pots) { if (tap) compraVaso(); return; }
  if (i > S.pots) return;
  const p = S.plants[i], sl = SL[i];
  if (!p) { if (tap) apriSemi(i); else pianta(i, S.sel); return; }
  if (p.bug) { p.bug = 0; PS[i].wob = 1; burst(sl.x, sl.y - 26, ['#ff3b3b', '#1b1420', '#6fbf4a'], 12, 40, 90, 0.6); SFX.squash(); vibra(20); prog('parassiti', 1); ft(sl.x - 6, sl.y - 40, 'Via!', 'r'); return; }
  if (p.g >= 1) { raccogli(i); return; }
  if (p.w < 0.85 && lv('irrigazione') < 3) { p.w = 1; PS[i].wob = 0.8; for (let k = 0; k < 10; k++) PARTS.push({ x: sl.x + rnd(-8, 8), y: sl.y - 50 - rnd(0, 8), vx: 0, vy: rnd(20, 50), gr: 160, life: 0.45, max: 0.45, c: pick(['#4db8ff', '#9fdcff']), s: 1 }); SFX.water(); S.tut.w = 1; }
}
function pianta(i, sid) {
  const s = SM[sid]; if (S.plants[i]) return false;
  if (!spend(s.seed)) { ft(SL[i].x - 10, SL[i].y - 20, 'Servono €' + s.seed, 'r'); SFX.err(); return false; }
  S.plants[i] = { s: s.id, g: 0, w: 1, bug: 0, q: 1 }; PS[i].wob = 1;
  burst(SL[i].x, SL[i].y - 2, ['#4a2f1f', '#6fbf4a'], 8, 25, 80, 0.5); SFX.plant();
  ft(SL[i].x - 14, SL[i].y - 18, '🌱 ' + s.n.split(' ')[0] + ' −€' + s.seed, 'g'); return true;
}
function raccogli(i) {
  const p = S.plants[i], s = SM[p.s], sl = SL[i], perf = p.rdy != null && S.pt - p.rdy < perfT(), gr = Math.round(s.y * p.q * (perf ? 1.3 : 1) * 10) / 10, have = S.stock[s.id] || 0, got = Math.min(gr, Math.max(0, capNow() - have));
  // barattolo pieno: la pianta aspetta, niente raccolto sprecato
  const inMag = magAperto() ? Math.min(gr - got, Math.max(0, capMag() - (S.mag[s.id] || 0))) : 0;
  if (got < 1 && inMag < 1) { if (S.pt - (S.fullT || -9) > 3) { S.fullT = S.pt; ft(sl.x - 30, sl.y - 50, 'Barattolo di ' + s.n.split(' ')[0] + ' pieno: ' + (S.level >= 4 && !magAperto() ? 'apri il magazzino!' : magAperto() ? 'anche il magazzino è pieno!' : 'vendi prima!'), 'r'); SFX.err(); } return; }
  S.stock[s.id] = Math.round((have + got) * 10) / 10; S.harvested++; if (inMag >= 0.1) { aMagazzino(s.id, inMag); setTimeout(() => ft(sl.x - 20, sl.y - 40, '+' + Math.round(inMag) + 'g in magazzino', 'p'), 250); }
  burst(sl.x, sl.y - 30, [s.c, '#ffffff', s.l, '#ff8a2a'], 22, 50, 70, 0.9); SFX.harvest(); vibra(15); cimeVolano(sl.x, sl.y - 30, s.c, 4);
  if (perf) { burst(sl.x, sl.y - 40, ['#ffd84a', '#fff3b0', '#ffffff'], 30, 70, 40, 1.1); SFX.perfect(); scossa(0.5); ft(sl.x - 22, sl.y - 66, 'PERFETTO! +30%', 'y'); prog('perfetto', 1); S.tut.pf = 1; }
  if (got >= 0.1) ft(sl.x - 10, sl.y - 50, '+' + String(got).replace('.', ',') + 'g', 'g');
  addXP(1 + s.i); prog('raccogli', 1); S.tut.h = 1;
  S.plants[i] = null; pianta(i, S.unl.includes(S.sel) ? S.sel : 'kush');
}
function compraVaso() {
  const n = S.pots, need = POT_LV[n];
  if (n >= 10) return;
  if (S.level < need) { toast('Il vaso ' + (n + 1) + ' si sblocca al livello ' + need); SFX.err(); return; }
  const c = potCost(n); if (!spend(c)) { toast('Servono €' + fmt(c) + ' per un nuovo vaso'); SFX.err(); return; }
  S.pots++; SFX.up(); burst(SL[n].x, SL[n].y, ['#5dff9b', '#ffd84a'], 20, 40, 60, 0.8); apriSemi(n);
}
// quale vaso hai toccato: prima l'icona sopra la pianta, poi (se due piante si sovrappongono) quella che ha bisogno di te
const iconaPos = i => { const s = SL[i]; return s.row ? [s.x + 9, s.y - 46] : [s.x - 3, s.y - 62]; };
function bisogno(i) { const p = S.plants[i]; if (i === S.pots) return 1; if (!p) return 2; if (p.bug) return 5; if (p.g >= 1) return 4; if (p.w < 0.3 && lv('irrigazione') < 3) return 3; if (p.w < 0.85 && lv('irrigazione') < 3) return 1; return 0; }
function serraHit(ax, ay) {
  let best = -1, bs = -1;
  for (let i = 0; i <= Math.min(S.pots, 9); i++) { const [ix, iy] = iconaPos(i); if (bisogno(i) >= 3 && ax > ix - 5 && ax < ix + 12 && ay > iy - 5 && ay < iy + 12) return i; }
  for (let k = DRAW_ORDER.length - 1; k >= 0; k--) {
    const i = DRAW_ORDER[k], s = SL[i]; if (i > S.pots) continue;
    if (ax > s.x - 15 && ax < s.x + 15 && ay > s.y - 52 && ay < s.y + 14) { const sc = bisogno(i) * 10 + (s.row ? 0 : 1) + (Math.abs(ax - s.x) < 8 ? 3 : 0); if (sc > bs) { bs = sc; best = i; } }
  }
  return best;
}

/* ---------- disegno ---------- */
function drawSerra(T) {
  const floorY = SL[5].y - 14, L = lv('lampade');
  // parete: pannelli riflettenti
  R_(0, 0, VW, floorY, '#2b2440');
  for (let x = 0; x < VW; x += 22) { R_(x, 0, 21, floorY, '#3a3354'); R_(x + 1, 0, 1, floorY, '#4e4670'); R_(x + 20, 0, 1, floorY, '#2a2240'); for (let y = 6; y < floorY; y += 9) P_(x + 6 + ((y / 9) % 3) * 4, y, '#5a5280'); }
  R_(0, floorY - 3, VW, 3, '#1e1830');
  // pavimento a piastrelle
  R_(0, floorY, VW, VH - floorY, '#c9c3d8');
  for (let y = floorY; y < VH; y += 8) { R_(0, y, VW, 1, '#a8a1bd'); for (let x = (y / 8) % 2 ? 0 : 8; x < VW; x += 16) R_(x, y, 1, 8, '#b5aec9'); }
  // ventola sul muro e igrometro
  const fx = 18, fy = 26; disc(fx, fy, 9, '#1e1830'); disc(fx, fy, 8, '#4a4270'); const a = T * 9; for (let k = 0; k < 3; k++) { const an = a + k * 2.09; line(fx, fy, fx + Math.cos(an) * 7, fy + Math.sin(an) * 7, '#9a92c0'); } disc(fx, fy, 1, '#1e1830');
  R_(VW - 26, 18, 12, 16, '#1e1830'); R_(VW - 25, 19, 10, 14, '#e8f4ff'); ptext(Math.round(24 + Math.sin(T * 0.2)) + '', VW - 24, 21, '#2a2240'); R_(VW - 24, 28, 8, 3, '#5dff9b');
  // irrigazione: serbatoio e tubi
  if (lv('irrigazione')) { const tx = VW - 22; R_(tx - 9, floorY - 30, 16, 32, '#1e5a8a'); R_(tx - 8, floorY - 29, 14, 30, '#2e7ab8'); R_(tx - 8, floorY - 29 + 30 * (1 - 0.6 - 0.1 * Math.sin(T)), 14, 2, '#7fc8ff'); R_(tx - 6, floorY - 27, 2, 24, '#5aa8e8');
    R_(SL[0].x - 22, SL[0].y + 13, tx - SL[0].x + 14, 2, '#3a8acb'); R_(SL[5].x - 22, SL[5].y + 13, tx - SL[5].x + 14, 2, '#3a8acb'); }
  // pannello di lampade
  const lx0 = Math.min(SL[0].x, SL[5].x) - 26, lx1 = Math.max(SL[4].x, SL[9].x) + 26, ly = 20, lc = evOn('blackout') ? '#3a3040' : L >= 3 ? '#fff0ff' : '#ff6ae0';
  line(lx0 + 8, 0, lx0 + 8, ly, '#111'); line(lx1 - 8, 0, lx1 - 8, ly, '#111');
  R_(lx0, ly, lx1 - lx0, 5 + Math.min(2, L), '#22202c'); R_(lx0 + 2, ly + 4 + Math.min(2, L), lx1 - lx0 - 4, 2, lc);
  for (let x = lx0 + 4; x < lx1 - 4; x += 6 - Math.min(3, L)) P_(x, ly + 4 + Math.min(2, L), '#ffffff');
  // vasi e piante (fila dietro più scura)
  DRAW_ORDER.forEach(i => {
    const sl = SL[i], p = S.plants[i], ps = PS[i];
    if (i > S.pots) { if (i < 10) { g.globalAlpha = 0.18; drawPot(sl.x, sl.y, '#8a7aa8'); g.globalAlpha = 1; } return; }
    if (i === S.pots) { g.globalAlpha = 0.5 + 0.2 * Math.sin(T * 3); drawPot(sl.x, sl.y, '#7a6aa0'); g.globalAlpha = 1; drawIcon('plus', sl.x - 3, sl.y - 16); return; }
    drawPot(sl.x, sl.y, sl.row ? shade(PAL.pot, 0.85) : PAL.pot);
    if (!p) return;
    const s = SM[p.s], st = stageOf(p.g), th = p.w < 0.3 && p.g < 1;
    const sway = Math.sin(T * 1.3 + ps.sw) * 0.6, wob = ps.wob * Math.sin(T * 30) * 1.5;
    drawPlant(s, st, th, sl.x, sl.y, sway, wob);
    if (p.bug) { const bx = sl.x + Math.round(Math.cos(T * 3 + i) * 6), by = sl.y - 20 + Math.round(Math.sin(T * 5 + i) * 4); R_(bx - 1, by, 3, 2, '#ff3b3b'); P_(bx - 1, by, '#1b1420'); P_(bx + 2, by + 2, '#1b1420'); }
    if (p.g >= 1 && Math.random() < 0.06) PARTS.push({ x: sl.x + rnd(-8, 8), y: sl.y - rnd(25, 50), vx: 0, vy: -6, gr: 0, life: 0.5, max: 0.5, c: '#ffffff', s: 1 });
  });
  drawGiardiniere(T); drawQuadro(T);
  // luce rosa sulle piante
  if (!evOn('blackout')) { g.globalCompositeOperation = 'lighter'; } const gc = L >= 3 ? '255,220,255' : '255,80,220';
  for (let k = 0; k < 5; k++) glow(SL[k].x, ly + 30, 34, gc, 0.09 + 0.02 * L);
  g.globalCompositeOperation = 'source-over';
  if (evOn('blackout')) { g.fillStyle = 'rgba(5,3,15,.62)'; g.fillRect(0, 0, VW, VH); drawQuadro(T); }
  // coccinelle
  if (lv('coccinelle')) for (let k = 0; k < lv('coccinelle') * 2; k++) { const x = VW / 2 + Math.sin(T * 0.7 + k * 2) * 90, y = 50 + Math.sin(T * 1.3 + k) * 20; R_(x, y, 2, 2, '#ff3b3b'); P_(x, y, '#1b1420'); }
  // indicatori sopra le piante: sete, pronta, parassiti, progresso
  DRAW_ORDER.forEach(i => {
    if (i >= S.pots) return; const p = S.plants[i], sl = SL[i]; if (!p) return;
    const bob = Math.round(Math.sin(T * 6 + i) * 1.5), [icx, top] = iconaPos(i), ix = icx - (sl.x - 3);
    if (p.bug) drawIcon('bug', (sl.x + ix) - 3, top + bob);
    else if (p.g >= 1) { const pf = p.rdy != null && S.pt - p.rdy < perfT(); if (pf) { const k = 1 - (S.pt - p.rdy) / perfT(); g.globalCompositeOperation = 'lighter'; glow((sl.x + ix), top + 3, 12, '255,216,74', 0.5 * k); g.globalCompositeOperation = 'source-over'; drawIcon('star', (sl.x + ix) - 7, top - 4 + bob, 2); R_((sl.x + ix) - 9, top - 7, Math.round(18 * k), 2, '#ffd84a'); } else drawIcon('star', (sl.x + ix) - 3, top + bob); }
    else if (p.w < 0.3 && lv('irrigazione') < 3) drawIcon('drop', (sl.x + ix) - 3, top + bob);
    else { R_(sl.x - 9, sl.y + 15, 18, 3, '#1b1420'); R_(sl.x - 8, sl.y + 16, Math.round(16 * p.g), 1, SM[p.s].c); }
  });
}
