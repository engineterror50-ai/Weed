// La CHILL ZONE (si apre al livello 5): dopo aver comprato, alcuni clienti si siedono, fumano, chiacchierano
// e chiedono snack (toccali per servirli). Il gatto Gin gira, dorme sui posti liberi e si fa coccolare.
'use strict';
let CL = { seats: [] };
const chillAperta = () => lv('chill') > 0;
const postiChill = () => [0, 2, 4, 6][lv('chill')];
function chillLayout() {
  const fy = VH - 50, cx = Math.round(VW / 2), sy = fy + 20;
  CL = { fy, cx, sy, door: VW - 22, table: cx, disc: 34, seats: [
    { x: 38, dir: 1, k: 'divano' }, { x: 56, dir: 1, k: 'divano' },
    { x: cx + 34, dir: -1, k: 'pouf', c: '#ff4fd8' }, { x: cx - 34, dir: 1, k: 'pouf', c: '#5dff9b' },
    { x: VW - 62, dir: -1, k: 'poltrona' }, { x: cx + 62, dir: -1, k: 'pouf', c: '#3ee9ff' }
  ].map(s => Object.assign(s, { y: sy, who: null })) };
}
// dopo la vendita: chi ha voglia (e trova posto) va a sedersi
function vaInChill(c) {
  if (!chillAperta()) return false; const free = CL.seats.slice(0, postiChill()).filter(s => !s.who && !(cat.seat === s && cat.st === 'sleep'));
  if (!free.length) return false;
  let p = 0.35 + (meteo.pioggia ? 0.25 : 0) + 0.15 * notteF(); (c.tr || []).forEach(t => { if (['filosofo', 'allegro', 'artista', 'chiacchierone'].includes(t)) p += 0.15; if (['ansioso', 'timido'].includes(t)) p -= 0.15; });
  if (Math.random() > p) return false;
  const s = pick(free); s.who = c; c.toChill = s; return true;
}
function entraChill(c) {
  c.room = 'chill'; c.state = 'chill_in'; c.x = VW + 6; c.y = CL.sy; c.angry = false; c.bag = 0; c.emote = '';
  c.lt = rnd(40, 70) + (meteo.pioggia ? 15 : 0); c.snT = rnd(8, 14); c.snack = 0; c.wisp = 0; c.hasJ = Math.random() < 0.5; c.jn = 4; c.act = { k: 'idle', t: rnd(0.5, 1.5) };
}
function lasciaChill(c) { if (c.toChill) c.toChill.who = null; c.toChill = null; c.state = 'chill_out'; c.act = { k: 'idle', t: 0 }; if (bongUser === c) bongUser = null; c.snack = 0; if (Math.random() < 0.5) say(c, fillT(scegli(GRAM.chill_via, 'g:cv', c), c), 1); if (c.reg) c.reg.aff = clamp(c.reg.aff + 3, -50, 100); S.rating = Math.min(5, S.rating + 0.02); }
function stepChill(dt) {
  custs.slice().forEach(c => {
    if (c.room !== 'chill') return; const s = c.toChill;
    if (c.state === 'chill_in' || c.state === 'chill_out') {
      const tx = c.state === 'chill_out' ? VW + 12 : s.x, d = tx - c.x; c.dir = Math.sign(d) || -1; c.stT += dt; c.step = Math.floor(c.stT * 8) % 4;
      c.x += Math.sign(d) * Math.min(Math.abs(d), 26 * dt);
      if (c.state === 'chill_out' && c.x > VW + 10) { rimuovi(c); return; }
      if (c.state === 'chill_in' && Math.abs(d) < 0.6) { c.state = 'chill'; c.dir = s.dir; c.step = 0; if (Math.random() < 0.6) say(c, fillT(scegli(GRAM.chill_siede, 'g:cs', c), c), 1); }
    } else if (c.state === 'chill') {
      c.lt -= dt; c.snT -= dt; c.blinkT -= dt; if (c.blinkT < -0.12) c.blinkT = rnd(2, 5);
      azioneChill(c, dt);
      c.wisp -= dt; if (c.wisp <= 0 && c.hasJ && c.act.k !== 'rolla') { c.wisp = rnd(0.6, 1.1); const hit = c.act.k === 'tiro' && c.act.t > 0.5; sbuffo(c.x + c.dir * (hit ? 3 : 9), c.y - (hit ? 25 : 14), 1, 0.4); }
      // snack: se non lo servi entro un po', ci rinuncia
      if (c.snack > 0) { c.snack -= dt; if (c.snack <= 0) { c.u = clamp(c.u - 0.1, -1, 1); c.snT = rnd(10, 16); } }
      else if (c.snT <= 0) { c.snack = 9; if (Math.random() < 0.4) say(c, fillT(scegli(GRAM.snack, 'g:sn', c), c), 1); }
      if (c.lt <= 0) lasciaChill(c);
    }
  });
  stepCat(dt); stepPasses(dt);
}
function serviSnack(c) {
  if (!(c.snack > 0)) return false; c.snack = 0; c.snT = rnd(10, 16);
  const v = Math.round((4 + 2 * S.level) * (meteo.pioggia ? 1.3 : 1)); earn(v); const [x, y] = toCss(c.x, c.y - 30); coinsFrom(x, y, 3);
  ft(c.x - 8, c.y - 40, '+€' + v, 'y'); c.emote = 'heart'; c.emT = 1.4; c.u = clamp(c.u + 0.1, -1, 1); SFX.coin(); vibra(10); prog('snack', 1); S.tut.sn = 1;
  return true;
}
function chillHit(ax, ay) {
  for (const c of custs) { if (c.room !== 'chill' || c.state !== 'chill') continue; if (c.snack > 0 && Math.abs(ax - c.x) < 7 && ay > c.y - 44 && ay < c.y - 28) return { k: 'snack', c }; }
  for (const c of custs) { if (c.room !== 'chill') continue; if (Math.abs(ax - c.x) < 7 && ay > c.y - 30 && ay < c.y + 2) return { k: 'cust', c }; }
  if (Math.abs(ax - cat.x) < 8 && ay > cat.y - 14 && ay < cat.y + 2) return { k: 'cat' };
  if (Math.abs(ax - CL.table) < 10 && ay > CL.sy - 22 && ay < CL.sy + 4) return { k: 'bong' };
  if (Math.abs(ax - (CL.disc + 8)) < 12 && ay > CL.fy - 34 && ay < CL.fy - 16) return { k: 'disco' };
  return null;
}
function chillAct(h) {
  if (h.k === 'snack') serviSnack(h.c);
  else if (h.k === 'cust') { if (!serviSnack(h.c)) menteTocco(h.c); }
  else if (h.k === 'cat') coccola();
  else if (h.k === 'bong') { SFX.bong(); const c = custs.filter(c => c.room === 'chill' && c.state === 'chill' && c.act.k !== 'bong').sort((a, b) => Math.abs(a.x - CL.table) - Math.abs(b.x - CL.table))[0]; if (c && !bongUser) iniziaAzione(c, 'bong'); else burst(CL.table, CL.sy - 12, ['#bff3ff', '#ffffff'], 8, 6, -30, 0.7, 10); }
  else if (h.k === 'disco') { S.disco = ((S.disco || 0) + 1) % (bonus('disco') ? 4 : 3); toast('🎶 ' + DISCHI[S.disco].n); SFX.tap(); }
}

/* ---------- il gatto ---------- */
const cat = { x: 80, y: 0, st: 'sit', t: 3, tx: 80, d: 1, pet: 0, seat: null };
const coccola = () => { cat.pet = 2.4; if (cat.st === 'sleep' || cat.st === 'walk') cat.st = 'sit'; cat.t = Math.max(cat.t, 3); burst(cat.x, cat.y - 12, ['#ff4f8b', '#ffb0c8'], 6, 10, -20, 1, 14); SFX.purr(); ft(cat.x - 8, cat.y - 20, '♥ purr', 'p'); S.catP = (S.catP || 0) + 1;
  const c = custs.find(c => c.room === 'chill' && c.state === 'chill'); if (c) { c.u = clamp(c.u + 0.15, -1, 1); if (Math.random() < 0.5) say(c, fillT(scegli(GRAM.gatto, 'g:gt', c), c), 1); } };
function stepCat(dt) {
  cat.t -= dt; cat.pet = Math.max(0, cat.pet - dt); if (!cat.y) { cat.y = CL.sy + 2; cat.x = CL.cx - 60; }
  if (cat.seat && cat.seat.who) { cat.seat = null; cat.st = 'sit'; cat.y = CL.sy + 2; cat.t = 0; }
  if (cat.st === 'walk') { const d = cat.tx - cat.x; cat.d = Math.sign(d) || 1; cat.x += Math.sign(d) * Math.min(Math.abs(d), 16 * dt); if (Math.abs(d) < 0.5) { cat.st = cat.next; cat.t = cat.st === 'sleep' ? rnd(15, 25) : rnd(3, 7); if (cat.st === 'sleep' && cat.seat) cat.y = CL.sy - 4; } return; }
  if (cat.t <= 0) { cat.y = CL.sy + 2; cat.seat = null; const free = CL.seats.slice(0, Math.max(2, postiChill())).filter(s => !s.who); if (free.length && Math.random() < 0.4) { const s = pick(free); cat.seat = s; cat.tx = s.x; cat.next = 'sleep'; } else { cat.tx = rnd(20, VW - 40); cat.next = Math.random() < 0.3 ? 'sleep' : 'sit'; } cat.st = 'walk'; }
}

/* ---------- disegno ---------- */
function drawChill(T) {
  const { fy, cx, sy } = CL, aperta = chillAperta();
  // muro di mattoni viola
  R_(0, 0, VW, fy, '#33204a');
  for (let y = 0; y < fy; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < VW; x += 12) { R_(x + 1, y + 1, 10, 4, '#462a62'); R_(x + 1, y + 1, 10, 1, '#583878'); }
  R_(0, fy - 4, VW, 4, '#1e1028');
  // finestra con il cielo (giorno, notte, pioggia)
  const wx = cx - 30, wy = 16, ww = 60, wh = 34; R_(wx - 3, wy - 3, ww + 6, wh + 6, '#5a3a2a'); cielo(wx, wy, ww, wh, T); R_(wx + ww / 2 - 1, wy, 2, wh, '#5a3a2a'); R_(wx, wy + wh / 2 - 1, ww, 2, '#5a3a2a');
  // insegna CHILL ZONE e foglia al neon
  const fl = Math.random() < 0.01 ? 0.4 : 1; g.globalCompositeOperation = 'lighter'; glow(VW - 112, 22, 28, '255,79,216', 0.18 * fl); glow(30, 26, 22, '93,255,155', 0.16); g.globalCompositeOperation = 'source-over';
  ptext('CHILL', VW - 132, 14, shade('#ff4fd8', fl), 2); ptext('ZONE', VW - 128, 27, shade('#ff4fd8', fl), 2);
  fanLeaf(30, 38, 0, 12, '#5dff9b', '#2fbf6a', 7);
  // giradischi su una mensola
  const dx = CL.disc; R_(dx - 4, fy - 18, 26, 2, PAL.wood3); R_(dx - 2, fy - 26, 22, 8, '#2a2236'); disc(dx + 6, fy - 26, 4, '#111'); disc(dx + 6, fy - 26, 1, '#ff4fd8'); line(dx + 14, fy - 29, dx + 9, fy - 26, '#cfd6e0');
  if (aperta) { const a = T * 6; P_(dx + 6 + Math.cos(a) * 3, fy - 26 + Math.sin(a) * 1, '#555'); if (Math.sin(T * 3) > 0.6) drawIcon('note', dx + 18 + Math.round(Math.sin(T) * 2), fy - 44 - Math.round((T * 8) % 8)); }
  // pavimento: moquette e tappeto
  R_(0, fy, VW, VH - fy, '#3a2a4a'); for (let y = fy; y < VH; y += 3) for (let x = (y % 2) * 2; x < VW; x += 5) P_(x, y, '#44325a');
  R_(cx - 70, sy - 6, 140, 12, '#6a2a6a'); R_(cx - 68, sy - 5, 136, 10, '#8a3a8a'); for (let x = cx - 64; x < cx + 64; x += 8) R_(x, sy - 1, 4, 2, '#ff8ad8');
  // lampada e pianta
  R_(VW - 30, fy - 24, 2, 34, '#2a2236'); R_(VW - 36, fy - 30, 14, 7, '#ffcf8a'); g.globalCompositeOperation = 'lighter'; glow(VW - 29, fy - 26, 26, '255,200,120', 0.22); g.globalCompositeOperation = 'source-over';
  drawPot(14, fy + 10, '#3a3a5a'); fanLeaf(14, fy + 10, -0.9, 10, '#3f9e3a', '#2a6a2a', 7); fanLeaf(14, fy + 10, 0.9, 10, '#4fae3c', '#2a6a2a', 7); fanLeaf(14, fy + 8, 0, 12, '#4fae3c', '#2a6a2a', 7);
  // sedute (solo quelle comprate)
  const n = postiChill();
  CL.seats.forEach((s, i) => { if (i >= n) return; if (s.k === 'divano') { if (i === 0) { R_(26, sy - 18, 44, 10, '#b0303a'); R_(26, sy - 9, 44, 9, '#c8404a'); R_(22, sy - 14, 6, 15, '#902a32'); R_(68, sy - 14, 6, 15, '#902a32'); } }
    if (s.k === 'pouf') { ellipse(s.x, sy - 4, 8, 5, shade(s.c, 0.7)); ellipse(s.x, sy - 5, 7, 4, s.c); P_(s.x - 3, sy - 7, shade(s.c, 1.3)); }
    if (s.k === 'poltrona') { R_(s.x - 8, sy - 18, 16, 18, '#2e7d6a'); R_(s.x - 6, sy - 9, 12, 9, '#3a9a84'); R_(s.x - 10, sy - 12, 4, 12, '#246656'); R_(s.x + 6, sy - 12, 4, 12, '#246656'); } });
  if (!aperta) { g.fillStyle = 'rgba(10,6,20,.7)'; g.fillRect(0, 0, VW, VH); const t = S.level >= 5 ? 'APRILA IN POTENZIA' : 'SI APRE AL LIVELLO 5'; ptext('CHILL ZONE', cx - ptw('CHILL ZONE', 2) / 2, VH / 2 - 22, '#ff4fd8', 2); ptext(t, cx - ptw(t) / 2, VH / 2 - 4, '#ffd84a'); return; }
  // tavolino con il bong
  const tx = CL.table; R_(tx - 12, sy - 6, 24, 3, PAL.wood3); R_(tx - 10, sy - 3, 2, 6, PAL.wood2); R_(tx + 8, sy - 3, 2, 6, PAL.wood2);
  R_(tx - 3, sy - 12, 6, 6, 'rgba(120,255,200,.45)'); R_(tx - 1, sy - 22, 3, 10, 'rgba(120,255,200,.55)'); R_(tx - 3, sy - 9, 6, 3, 'rgba(90,200,255,.6)'); P_(tx + 3, sy - 11, '#cfd6e0'); P_(tx + 4, sy - 12, '#cfd6e0');
  R_(tx + 5, sy - 8, 4, 2, '#2a2a33'); P_(tx + 6, sy - 9, '#ff6a1f');
  if (bongUser) { const k = 1 - bongUser.act.t / 2.6; g.fillStyle = `rgba(230,225,245,${0.2 + 0.6 * k})`; g.fillRect(tx - 1, sy - 22, 3, Math.round(10 * k)); for (let i = 0; i < 3; i++) P_(tx - 2 + Math.floor(rnd(0, 5)), sy - 9 - Math.floor(rnd(0, 3)), '#ffffff'); }
  // gatto e clienti
  const catDraw = () => drawCat(cat.x, cat.y, cat.st === 'walk' ? 'walk' : cat.st, T, cat.d, cat.pet > 0);
  if (cat.st === 'sleep' && cat.seat) { } else catDraw();
  custs.filter(c => c.room === 'chill').sort((a, b) => a.y - b.y).forEach(c => {
    const seduto = c.state === 'chill';
    const A = seduto ? c.act : { k: '' }, tiro = A.k === 'tiro' && A.t > 0.5, ox = A.k === 'ride' ? (Math.floor(T * 22) % 2 ? 1 : -1) : A.k === 'bong' ? c.dir * 3 : A.k === 'dorme' ? -c.dir : 0, oy = A.k === 'dondola' ? Math.round(Math.sin(T * 8)) : A.k === 'bong' ? 1 : 0;
    drawPerson(c.x + ox, (seduto ? c.y - 3 : c.y) + oy, c.look, { dir: c.dir || -1, step: seduto ? 0 : c.step, sit: seduto, smoke: seduto && c.hasJ && A.k !== 'rolla', roll: A.k === 'rolla', hit: tiro, ember: tiro && A.t < 1.3 ? '#ffd04a' : '#ff6a1f', blink: c.blinkT < 0 || A.k === 'dorme' || (A.k === 'ride' && Math.sin(T * 6) > 0), talk: c.sayT > 0 && Math.sin(T * 14) > 0, mood: c.u, emote: c.emote });
    if (seduto && c.talk > 0) drawIcon('chat', c.x - 3, c.y - 42 + Math.round(Math.sin(T * 6) * 1.5));
    else if (seduto && c.snack > 0) drawIcon('snack', c.x - 3, c.y - 42 + Math.round(Math.sin(T * 6) * 1.5));
    else if (seduto && A.k === 'dorme' && Math.sin(T * 2) > 0) drawIcon('zz', c.x + 2, c.y - 40);
    else if (seduto && A.k === 'ride') drawIcon('lol', c.x - 3, c.y - 42 + Math.round(Math.sin(T * 12)));
    if (c.sayEl && c.sayT > 0) { const [x, y] = toCss(c.x, c.y - 34); c.sxy = [x, y]; }
  });
  PASSES.forEach(p => { const k = p.t, x = lerp(p.a.x, p.b.x, k), y = lerp(p.a.y, p.b.y, k) - 22 - Math.sin(k * Math.PI) * 8; R_(x - 1, y, 3, 1, '#f2efe6'); P_(x + 2, y, '#ff6a1f'); });
  if (cat.st === 'sleep' && cat.seat) { catDraw(); if (Math.sin(T * 2) > 0.3) drawIcon('zz', cat.x + 4, cat.y - 14); }
  // la stanza si riempie un po' di fumo
  const sm = custs.filter(c => c.room === 'chill' && c.state === 'chill').length; if (sm) { g.fillStyle = `rgba(210,200,230,${Math.min(0.12, sm * 0.025)})`; g.fillRect(0, 0, VW, fy); }
}
const DISCHI = [{ n: 'Lo-fi della casa', c: 0 }, { n: 'Reggae lento', c: 1 }, { n: 'Jazz di mezzanotte', c: 2 }, { n: 'Notte Viola · DJ Loop', c: 3 }];

/* ---------- cosa fa chi è seduto ---------- */
let bongUser = null; const PASSES = [];
const vicino = c => custs.filter(o => o !== c && o.room === 'chill' && o.state === 'chill' && Math.abs(o.x - c.x) < 34).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0];
function iniziaAzione(c, k) {
  const D = { idle: rnd(1.5, 3), tiro: 1.8, rolla: 3.6, passa: 1, bong: 2.6, ride: 2.2, dondola: rnd(3, 5), dorme: rnd(6, 10) };
  c.act = { k, t: D[k] };
  if (k === 'bong') { bongUser = c; SFX.bong(); }
  if (k === 'ride') { ft(c.x - 8, c.y - 44, pick(['AHAHAH', 'AHAH!', 'IHIHI', 'MUAHAH']), 'p'); if (Math.random() < 0.3) { const o = vicino(c); if (o && o.act.k !== 'dorme') setTimeout(() => { if (o.state === 'chill') iniziaAzione(o, 'ride'); }, 400); } }
  if (k === 'passa') { const o = vicino(c); if (!o || o.hasJ) { c.act = { k: 'idle', t: 1 }; return; } c.act.to = o; PASSES.push({ a: { x: c.x, y: c.y }, b: { x: o.x, y: o.y }, t: 0, from: c, to: o }); }
  if (k === 'rolla' && Math.random() < 0.25) say(c, pick(['Ora ne rollo una come si deve.', 'Guarda che arte.', '*lecca la cartina*']), 1);
}
function azioneChill(c, dt) {
  const A = c.act; A.t -= dt;
  if (A.k === 'tiro' && A.t + dt > 0.5 && A.t <= 0.5) {
    const ring = Math.random() < ((c.tr || []).some(t => ['filosofo', 'ironico', 'artista'].includes(t)) ? 0.5 : 0.2);
    if (ring) { anello(c.x + c.dir * 5, c.y - 26, c.dir); setTimeout(() => anello(c.x + c.dir * 5, c.y - 26, c.dir), 350); } else sbuffo(c.x + c.dir * 4, c.y - 26, 5, 1.1);
    if (--c.jn <= 0) { c.hasJ = false; c.jn = 0; }
  }
  if (A.k === 'bong' && A.t <= 0) { bongUser = null; sbuffo(c.x + c.dir * 4, c.y - 26, 10, 1.6); if (Math.random() < 0.35) say(c, pick(['*tossisce* ...wow.', 'Che bolle!', 'Ok... mi siedo meglio.']), 1); }
  if (A.k === 'rolla' && A.t <= 0) { c.hasJ = true; c.jn = 4; }
  if (A.k === 'passa' && A.t <= 0) { const o = A.to; if (o && o.state === 'chill') { o.hasJ = true; o.jn = Math.max(2, c.jn); c.hasJ = false; if (o.act.k === 'idle' || o.act.k === 'dondola') iniziaAzione(o, 'tiro'); if (c.reg && o.reg) { const k = relK(c.id, o.id), R0 = S.rel[k] || (S.rel[k] = { a: 0, n: 0 }); R0.a = clamp(R0.a + 3, -60, 100); } } }
  if (A.t > 0) return;
  // la prossima cosa da fare, secondo il carattere e la situazione
  const p = pers(c), o = vicino(c), nearT = Math.abs(c.x - CL.table) < 42, w = [];
  if (c.hasJ) { w.push(['tiro', 45], ['passa', o && !o.hasJ ? 18 : 0]); } else w.push(['rolla', 35]);
  w.push(['bong', nearT && !bongUser ? 12 : 0], ['ride', 6 + 10 * p.ene], ['dondola', 10], ['idle', 14], ['dorme', c.lt < 25 ? 4 + 8 * p.cal : 0]);
  let tot = w.reduce((a, b) => a + b[1], 0), r = Math.random() * tot; for (const [k, v] of w) { r -= v; if (r <= 0) { iniziaAzione(c, k); return; } }
  iniziaAzione(c, 'idle');
}
function stepPasses(dt) { for (let i = PASSES.length - 1; i >= 0; i--) { const p = PASSES[i]; p.t += dt; if (p.t >= 1) PASSES.splice(i, 1); } }
