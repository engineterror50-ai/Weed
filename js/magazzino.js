// Il MAGAZZINO (livello 4): quello che non sta nei barattoli va nelle casse sugli scaffali.
// Il MAGAZZINIERE (livello 5) porta la merce in negozio da solo quando i barattoli si svuotano.
// La CONCIA (livelli alti del magazzino) fa vendere tutto a un prezzo più alto.
// In serra il GIARDINIERE (livello 6) annaffia, raccoglie, schiaccia parassiti e ripianta.
'use strict';
const magAperto = () => lv('magazzino') > 0;
const capMag = () => [0, 150, 300, 600, 1200][lv('magazzino')];
const concia = () => [0, 0, 0.05, 0.1, 0.15][lv('magazzino')];
const magInt = () => [0, 10, 6, 3.5][lv('magazziniere')];
const magCarico = () => [0, 10, 20, 40][lv('magazziniere')];
const giaInt = () => [0, 5, 3, 1.8][lv('giardiniere')];
// mette nel magazzino quello che avanza; ritorna i grammi messi
function aMagazzino(id, g) { if (!magAperto()) return 0; const h = S.mag[id] || 0, put = Math.max(0, Math.min(g, capMag() - h)); S.mag[id] = Math.round((h + put) * 10) / 10; return put; }
// sposta dal magazzino al barattolo (a mano o dal magazziniere)
function rifornisci(id, max) { const h = S.mag[id] || 0, sp = Math.max(0, capNow() - (S.stock[id] || 0)), m = Math.min(h, sp, max); if (m < 0.5) return 0; S.mag[id] = Math.round((h - m) * 10) / 10; S.stock[id] = Math.round(((S.stock[id] || 0) + m) * 10) / 10; return m; }

let ML = {};
function magLayout() { const fy = VH - 50; ML = { fy, crates: [], sy: fy + 20 }; const n = Math.min(8, STRAINS.length); for (let i = 0; i < n; i++) ML.crates.push({ x: 30 + (i % 4) * 36, y: i < 4 ? fy - 24 : fy + 8, id: STRAINS[i].id }); }
const MW = { x: 200, tx: 200, carry: null, t: 2, st: 'idle', walk: 0, dir: 1 };
const GD = { i: -1, x: 0, t: 2, walk: 0, dir: 1, act: 0 };
function stepMagazzino(dt) {
  // magazziniere: sceglie la varietà col barattolo più vuoto, prende la cassa, la porta "al negozio" (fuori a destra)
  if (lv('magazziniere')) {
    MW.t -= dt; const spd = 30;
    if (MW.st === 'idle' && MW.t <= 0) {
      const need = magPiano();
      if (need) { MW.st = 'prendi'; MW.carry = need; MW.tx = ML.crates[SM[need].i].x; } else MW.t = 2;
    }
    if (MW.st !== 'idle') { const d = MW.tx - MW.x; MW.dir = Math.sign(d) || MW.dir; MW.x += Math.sign(d) * Math.min(Math.abs(d), spd * dt); MW.walk += dt;
      if (Math.abs(d) < 0.5) { if (MW.st === 'prendi') { MW.st = 'porta'; MW.tx = VW + 10; } else if (MW.st === 'porta') { const m = rifornisci(MW.carry, magCarico()); if (m && S.room !== 'magazzino') ft(VW - 60, 30, '📦 +' + Math.round(m) + 'g ' + SM[MW.carry].n.split(' ')[0], 'g'); MW.st = 'torna'; MW.tx = rnd(140, VW - 60); } else { MW.st = 'idle'; MW.carry = null; MW.t = magInt() / staffEff('magazziniere'); staffLavora('magazziniere'); } } }
  }
  // IL CERVELLO DEL MAGAZZINIERE: sceglie cosa portare in negozio guardando i clienti in fila (chi aspetta una varietà
// che nel barattolo non basta passa davanti a tutto), cosa si vende di più ultimamente, i preferiti degli habitué
// presenti e quanto è vuoto ogni barattolo. Se una varietà richiesta è finita anche in magazzino avvisa il giardiniere.
function magPiano() {
  const cap = capNow(), sw = staffDi('magazziniere'); let best = null, bs = 0, why = '';
  S.unl.forEach(id => { const st = S.stock[id] || 0, h = S.mag[id] || 0, s = SM[id]; if (!s) return;
    let fila = 0; custs.forEach(c => { if (c.s === id && (c.state === 'q' || c.state === 'in')) fila += c.g || 1; });
    const fav = custs.filter(c => c.reg && c.reg.fav === id && c.state !== 'out').length, vr = (S.vr && S.vr[id]) || 0;
    if (fila > st && h < 1) { if (GD.urg !== id && lv('giardiniere')) { GD.urg = id; GD.urgT = 60; if (sw) sw.pens = `${s.n.split(' ')[0]} finito anche qui: ho avvisato il giardiniere.`; staffDice(sw, `${s.n.split(' ')[0]} finito! Avviso la serra.`); } return; }
    if (h < 1 || st >= cap * 0.95) return;
    const vuoto = 1 - st / cap, urg = fila > st ? 3 + fila / 5 : 0, sc = urg + vuoto * 1.2 + Math.min(1.5, vr / 30) + fav * 0.4;
    if (vuoto < 0.4 && !urg) return;
    if (sc > bs) { bs = sc; best = id; why = urg ? `c'è chi aspetta ${s.n.split(' ')[0]} al bancone` : vr > 15 ? `${s.n.split(' ')[0]} va a ruba ultimamente` : fav ? `è il preferito di chi è in negozio` : `il barattolo di ${s.n.split(' ')[0]} è ${vuoto > 0.8 ? 'quasi vuoto' : 'a metà'}`; }
  });
  if (sw) sw.pens = best ? `Porto ${SM[best].n.split(' ')[0]}: ${why}.` : sw.pens && sw.pens.includes('avvisato') ? sw.pens : 'Barattoli a posto, controllo le casse.';
  if (best && bs >= 3 && Math.random() < 0.5) staffDice(sw, 'Corro! ' + why.charAt(0).toUpperCase() + why.slice(1) + '.');
  return best;
}
// giardiniere in serra
// IL CERVELLO DEL GIARDINIERE: per ogni varietà conta cosa c'è (barattoli + magazzino + piante che crescono)
// e cosa serve (scaffale pieno, un po' di scorta, clienti in fila, richieste degli habitué, ordine attivo).
// Pianta la varietà che manca di più, pesando prezzo e novità; se è tutto pieno lascia i vasi vuoti e risparmia.
function giardPiano() {
  const cap = capNow(), mc = magAperto() ? capMag() : 0, L = [];
  S.unl.forEach(id => { const s = SM[id]; if (!s) return;
    const cresce = S.plants.reduce((t, p, i) => t + (i < S.pots && p && p.s === id ? s.y : 0), 0), ha = (S.stock[id] || 0) + (S.mag[id] || 0) + cresce;
    let fila = 0, np = 0, rich = 0, ord = 0; custs.forEach(c => { if (c.s === id && c.state !== 'out') { fila += c.g || 1; np++; } });
    S.regs.forEach(r => { if (r.req && r.req.s === id) rich += r.req.g || 3; });
    const a = S.ord && S.ord.att; if (a && a.s === id) ord = Math.max(0, a.g - scorteTot(id));
    const urg = GD.urg === id && GD.urgT > 0 ? cap * 0.5 : 0, vuole = cap * 0.85 + mc * 0.25 + fila + rich + ord + urg, manca = vuole - ha;
    if (manca <= 0.5) return; const nov = s.nov > 0 ? 1.4 : 1;
    L.push({ s: id, manca, fila, np, urg, rich, ord, sc: (manca / vuole) * (1 + s.p / 25) * nov + (fila + rich) / 15 + (ord ? 2 : 0) + (urg ? 3 : 0) });
  });
  L.sort((a, b) => b.sc - a.sc); const t = L[0];
  if (!t) return { s: null, perche: 'Barattoli e magazzino sono pieni: non pianto, risparmio i semi.', lista: [] };
  const n = SM[t.s].n.split(' ')[0], why = t.urg ? 'il magazziniere dice che è finito' : t.ord ? `serve per l'ordine (${Math.ceil(t.ord)}g)` : t.np ? (t.np > 1 ? `${t.np} clienti lo vogliono` : 'un cliente lo vuole') : t.rich ? 'un habitué l\'ha chiesto' : SM[t.s].nov > 0 ? 'è una novità e si vende bene' : (S.stock[t.s] || 0) < capNow() * 0.2 ? 'il barattolo è quasi vuoto' : `mancano ${Math.round(t.manca)}g di scorta`;
  return { s: t.s, perche: `Pianto ${n}: ${why}.`, lista: L.slice(0, 3).map(x => `${SM[x.s].n.split(' ')[0]} −${Math.round(x.manca)}g`) };
}
function giardDice(pn) { const sg = staffDi('giardiniere'); if (!sg || Math.random() > 0.45) return; if (S.room === 'serra') ft(GD.x - 24, SL[0].y - 22, pn.perche, 'g'); }
  if (S.vr) for (const k in S.vr) S.vr[k] *= 1 - dt * 0.008;
  if (lv('giardiniere')) {
    GD.t -= dt; if (GD.urgT > 0) GD.urgT -= dt;
    if (GD.i < 0 && GD.t <= 0) { const pn = giardPiano(); GD.pn = pn; let best = -1, bp = 0; S.plants.forEach((p, i) => { if (i >= S.pots) return; let pr = 0; if (!p) pr = pn.s && S.money > SM[pn.s].seed * 2 ? 1 : 0; else if (p.bug) pr = 4; else if (p.g >= 1) pr = 3; else if (p.w < 0.35 && lv('irrigazione') < 3) pr = 2; if (pr > bp) { bp = pr; best = i; } }); if (best >= 0) GD.i = best; else GD.t = 1; }
    if (GD.i >= 0) { const tx = SL[GD.i].x + (SL[GD.i].row ? 0 : 12), d = tx - GD.x; GD.dir = Math.sign(d) || GD.dir; GD.x += Math.sign(d) * Math.min(Math.abs(d), 34 * dt); GD.walk += dt;
      if (Math.abs(d) < 0.6) { const i = GD.i, p = S.plants[i]; if (!p) { const pn = giardPiano(); if (pn.s && pianta(i, pn.s) !== false) giardDice(pn); } else if (p.bug) serraAct(i, true); else if (p.g >= 1) raccogli(i, true); else if (p.w < 0.85 && lv('irrigazione') < 3) serraAct(i, true); GD.act = 0.6; GD.i = -1; GD.t = giaInt() / staffEff('giardiniere'); staffLavora('giardiniere'); } }
    GD.act = Math.max(0, GD.act - dt);
  }
}
function magHit(ax, ay) { if (!magAperto()) return null; for (const c of ML.crates) if (S.unl.includes(c.id) && Math.abs(ax - c.x) < 16 && ay > c.y - 18 && ay < c.y + 2) return c; return null; }
function magAct(c) { const m = rifornisci(c.id, 999); if (m) { SFX.coin(); ft(c.x - 16, c.y - 26, '+' + Math.round(m) + 'g nel barattolo', 'g'); burst(c.x, c.y - 10, [SM[c.id].c, '#c8a27a'], 10, 20, 40, 0.6); } else { toast((S.mag[c.id] || 0) < 1 ? 'Cassa vuota' : 'Il barattolo è già pieno'); SFX.err(); } }

const MAGAZZINIERE = { sk: '#c68642', hc: '#3a2418', hs: 0, sh: '#ff9f43', pa: '#3d405b', sc: '#22222e', acc: 'cappellino', ac: '#ffd84a', jk: '', tall: 1 };
const GIARDINIERE = { sk: '#f1c27d', hc: '#6b3e1f', hs: 0, sh: '#7bf1a8', pa: '#5c4033', sc: '#3a2418', acc: 'cappellino', ac: '#2fbf6a', jk: '#2e7d4a', tall: 0 };
function drawGiardiniere(T) { if (!lv('giardiniere')) return; if (!GD.x) GD.x = VW / 2; const y = SL[0].y + 18, mv = GD.i >= 0; const sg = staffDi('giardiniere'); if (!sg || sg.pausa > 0) return; drawPerson(GD.x, y, sg.look, { dir: GD.dir, step: mv ? Math.floor(GD.walk * 8) % 4 : 0, mood: 0.5, blink: Math.sin(T * 2) > 0.97, hit: GD.act > 0 }); }
function drawMagazzino(T) {
  const { fy } = ML, aperto = magAperto();
  // muro di cemento e serranda
  R_(0, 0, VW, fy, '#3a3a4a'); for (let y = 0; y < fy; y += 10) R_(0, y, VW, 1, '#33333f'); for (let x = 0; x < VW; x += 30) R_(x, 0, 1, fy, '#33333f');
  const sx = VW - 96; R_(sx, 14, 70, fy - 14, '#55556a'); for (let y = 16; y < fy; y += 4) R_(sx, y, 70, 1, '#4a4a5c'); R_(sx - 3, 10, 76, 5, '#2a2a36');
  ptext('MAGAZZINO', sx + 35 - ptw('MAGAZZINO') / 2, 24, '#ffd84a');
  // lampade industriali
  [VW * 0.25, VW * 0.55].forEach(x => { line(x, 0, x, 8, '#222'); R_(x - 6, 8, 12, 4, '#2a2a36'); g.globalCompositeOperation = 'lighter'; glow(x, 16, 40, '255,240,200', 0.12); g.globalCompositeOperation = 'source-over'; });
  // pavimento in cemento con le strisce gialle
  R_(0, fy, VW, VH - fy, '#5a5a66'); for (let x = 0; x < VW; x += 20) R_(x, fy + 26, 10, 2, '#ffd84a');
  if (!aperto) { g.fillStyle = 'rgba(10,6,20,.72)'; g.fillRect(0, 0, VW, VH); const t = S.level >= 4 ? 'APRILO IN POTENZIA' : 'SI APRE AL LIVELLO 4'; ptext('MAGAZZINO', VW / 2 - ptw('MAGAZZINO', 2) / 2, VH / 2 - 22, '#ffd84a', 2); ptext(t, VW / 2 - ptw(t) / 2, VH / 2 - 4, '#fff'); return; }
  // scaffale metallico con le casse
  R_(12, fy - 58, 150, 2, '#8a8aa0'); R_(12, fy - 24, 150, 2, '#8a8aa0'); R_(12, fy + 8, 150, 2, '#8a8aa0'); [12, 160].forEach(x => R_(x, fy - 58, 2, 68, '#6a6a80'));
  ML.crates.forEach(c => {
    const s = SM[c.id], un = S.unl.includes(c.id), h = S.mag[c.id] || 0, f = clamp(h / capMag(), 0, 1);
    R_(c.x - 15, c.y - 16, 30, 16, un ? '#8a5a3c' : '#4a3a30'); R_(c.x - 15, c.y - 16, 30, 2, '#a8714c'); R_(c.x - 15, c.y - 8, 30, 1, '#6e452d'); R_(c.x - 15, c.y - 1, 30, 1, '#5a3a28');
    if (un && f > 0) { const n = Math.ceil(f * 8); for (let k = 0; k < n; k++) disc(c.x - 10 + (k % 4) * 7, c.y - 18 - Math.floor(k / 4) * 3, 2, k % 2 ? s.c : shade(s.c, 0.8)); }
    if (un) { R_(c.x - 8, c.y - 12, 16, 7, '#f6efe0'); R_(c.x - 8, c.y - 6, 16, 1, s.c); ptext(Math.floor(h) + '', c.x - ptw(Math.floor(h) + '') / 2, c.y - 11, '#2a1a1a'); }
  });
  // banco: bilancia e sottovuoto; muletto
  const bx = 176; R_(bx, fy - 8, 46, 4, '#8a8aa0'); R_(bx + 2, fy - 4, 3, 14, '#6a6a80'); R_(bx + 41, fy - 4, 3, 14, '#6a6a80'); R_(bx + 4, fy - 13, 14, 5, '#2a2a36'); R_(bx + 6, fy - 12, 8, 2, '#5dff9b'); R_(bx + 24, fy - 14, 16, 6, '#c0c0d0'); R_(bx + 26, fy - 13, 12, 1, '#ff4f6d');
  if (VW > 300) { const fx = VW - 132; R_(fx, fy + 4, 22, 12, '#ffd84a'); R_(fx + 2, fy - 8, 12, 12, '#ffd84a'); R_(fx + 3, fy - 7, 10, 7, '#9fd0ff'); disc(fx + 4, fy + 17, 3, '#222'); disc(fx + 18, fy + 17, 3, '#222'); R_(fx + 22, fy - 10, 2, 26, '#555'); R_(fx + 24, fy + 12, 10, 2, '#777'); }
  drawBancoLab(T);
  // il magazziniere
  const smw = staffDi('magazziniere'); if (smw && smw.pausa > 0) ptext(smw.n.toUpperCase() + ' IN PAUSA', 190, ML.fy + 24, '#3ee9ff');
  else if (lv('magazziniere')) { const mv = MW.st !== 'idle'; drawPerson(MW.x, ML.sy + 2, smw.look, { dir: MW.dir, step: mv ? Math.floor(MW.walk * 8) % 4 : 0, mood: 0.4, blink: Math.sin(T * 1.7) > 0.97 }); if (MW.carry && MW.st === 'porta') { R_(MW.x - 6, ML.sy - 22, 12, 8, '#8a5a3c'); R_(MW.x - 6, ML.sy - 22, 12, 2, '#a8714c'); R_(MW.x - 3, ML.sy - 19, 6, 2, SM[MW.carry].c); } }
  else { ptext('ASSUMI UN MAGAZZINIERE', VW - 100 - ptw('ASSUMI UN MAGAZZINIERE') / 2 + 50, fy + 34, '#ffd84a'); }
  // info capienza
  ptext('CAPIENZA ' + capMag() + 'G' + (concia() ? '  CONCIA +' + Math.round(concia() * 100) + '%' : ''), 14, fy + 32, '#ffd84a');
}
