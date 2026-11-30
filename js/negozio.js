// Il NEGOZIO: bancone, barattoli sugli scaffali, vetrina sulla strada, clienti in fila.
'use strict';
let NL = {};
function negozioLayout() {
  const fy = VH - 50;
  NL = { fy, cx0: 14, cx1: Math.min(118, Math.round(VW * 0.33)), spotX: Math.min(118, Math.round(VW * 0.33)) + 12, footY: Math.min(VH - 18, fy + 34), doorX: VW - 26, winX: VW - 112, sh1: fy - 46, sh2: fy - 24 };
}
const custs = [];
let spawnT = 3, cashT = 4;
const queue = () => custs.filter(c => c.state === 'in' || c.state === 'q');
function spotX(k) { return NL.spotX + k * 19; }

function nuovoCliente() {
  const sp = storiaPronta(), story = sp && Math.random() < 0.5 ? sp : null;
  const reg = story ? S.regs.find(r => r.id === 'st_' + story.id) || null : scegliHabitue(), id = story ? { id: 'st_' + story.id, n: story.n, f: story.f, tr: story.tr, int: ['musica'], look: story.look } : reg || nuovaIdentita();
  const mn = menu(), stocked = mn.filter(s => (S.stock[s.id] || 0) >= 1);
  let s = reg && reg.req && S.pt >= reg.req.due && SM[reg.req.s] ? SM[reg.req.s] : null;
  const req = s ? reg.req : null;
  if (!s) { const fav = reg && reg.fav && mn.find(x => x.id === reg.fav); s = fav && Math.random() < 0.6 ? fav : stocked.length && Math.random() < 0.8 ? pick(stocked) : pick(mn); }
  let gr = req ? req.g : ri(1, 2 + Math.floor(S.level / 3)); gr = Math.min(gr, Math.max(1, Math.floor(capNow() * 0.6)));
  const c = { story: story ? story.id : null, id: id.id, name: id.n, f: id.f, tr: id.tr, int: id.int, look: id.look, reg: reg || null, req, s: s.id, g: gr,
    x: VW + 6, y: NL.footY, tx: 0, state: 'in', idx: 9, step: 0, stT: 0, blinkT: rnd(1, 4), talkCd: rnd(1, 4), u: reg ? (reg.u || 0) * 0.6 : rnd(-0.2, 0.4), ud: reg ? (reg.ud = reg.ud || []) : [], said: 0 };
  const pp = pers(c); c.patMax = (30 + 10 * lv('arredo')) * (0.75 + 0.5 * pp.cal) * (req ? 1.6 : 1) * (story ? 2 : 1); c.pat = c.patMax;
  c.el = document.createElement('div'); c.el.className = 'bub'; document.body.appendChild(c.el); renderBub(c);
  custs.push(c); return c;
}
function renderBub(c) { const s = SM[c.s]; c.el.innerHTML = `<div>${c.story ? '📖 ' : ''}${c.req ? '⭐ ' : ''}<i style="background:${s.c}"></i><b>${c.g}g</b> ${esc(s.n.split(' ')[0])}${c.reg && c.reg.v >= 1 ? `<small>${esc(c.name)}</small>` : ''}<u><s></s></u></div>`; c.bar = c.el.querySelector('s'); }
function rimuovi(c) { c.el.remove(); if (c.sayEl) c.sayEl.remove(); custs.splice(custs.indexOf(c), 1); }
function vaVia(c, arrabbiato) {
  c.state = 'out'; c.el.style.display = 'none'; c.angry = arrabbiato;
  if (arrabbiato && c.story) stDi(c.story).t = S.pt - 45;
  if (arrabbiato) { evArrabbiato(); S.rating = Math.max(1, S.rating - 0.25); SFX.angry(); c.emote = 'angry'; c.emT = 2; menteVia(c); }
}
// IL CERVELLO DEL COMMESSO: se la varietà chiesta non basta propone un'alternativa (stesso effetto, il preferito
// dell'habitué o una che abbonda) e il cliente accetta o no secondo il suo carattere; se un barattolo trabocca
// prova a vendere un grammo in più ai clienti ben disposti. Si ricorda com'è andata.
function commessoPensa(c) {
  const sf = staffDi('commesso'); if (!sf || sf.pausa > 0 || c.pensato) return; const s = SM[c.s]; if (!s) return; c.pensato = 1;
  const sm = sf.st = sf.st || { prop: 0, ok: 0, extra: 0 }, nome = x => x.n.split(' ')[0], dice = t => ft(NL.cx0 + 6, NL.fy - 30, sf.n + ': ' + t, 'g');
  if ((S.stock[s.id] || 0) < c.g) {
    const ok = S.unl.map(id => SM[id]).filter(x => x && x.id !== s.id && (S.stock[x.id] || 0) >= c.g);
    if (!ok.length) { sf.pens = `Niente da proporre a ${c.name || 'un cliente'}: manca tutto.`; return; }
    const sc = x => (x.ef === s.ef ? 3 : 0) + (c.reg && c.reg.fav === x.id ? 4 : 0) + (S.stock[x.id] || 0) / capNow() - Math.abs(x.p - s.p) / 20;
    const alt = ok.sort((a, b) => sc(b) - sc(a))[0], tr = c.tr || [];
    let pr = 0.55 + (alt.ef === s.ef ? 0.15 : 0) + (c.reg && c.reg.fav === alt.id ? 0.3 : 0) + (c.reg ? clamp(c.reg.aff, 0, 100) / 400 : 0) + (tr.includes('allegro') || tr.includes('artista') || tr.includes('filosofo') ? 0.15 : 0) - (tr.includes('brontolone') ? 0.3 : 0) - (tr.includes('ansioso') ? 0.1 : 0) - (c.req || c.story ? 0.6 : 0);
    sm.prop++; dice(`${nome(s)} è finito. Ti va un ${nome(alt)}?`);
    if (Math.random() < pr) { sm.ok++; c.s = alt.id; renderBub(c); say(c, pick(['Ok, proviamo!', 'Va bene, mi fido.', alt.ef === s.ef ? 'Se fa lo stesso effetto, perfetto.' : 'Dai, cambio ogni tanto.']), 2); c.emote = 'heart'; c.emT = 1.2; sf.pens = `Ho convinto ${c.name || 'un cliente'} a prendere ${nome(alt)} al posto di ${nome(s)}.`; }
    else { say(c, pick(['No, voglio quello o niente.', 'Aspetto, grazie.', 'Mh, no. Ripasso.']), 2); sf.pens = `${c.name || 'Un cliente'} vuole solo ${nome(s)}: serve raccoglierne.`; hintMancano(s); }
    return;
  }
  const tr = c.tr || [], ben = (c.reg && c.reg.aff > 20) || tr.includes('generoso') || tr.includes('allegro');
  if ((S.stock[s.id] || 0) - c.g > capNow() * 0.75 && ben && !c.req && Math.random() < 0.45) {
    const x = Math.random() < 0.35 ? 2 : 1; c.g += x; renderBub(c); sm.extra += x; dice(`Oggi ${nome(s)} è freschissimo, ne vuoi ${x} in più?`);
    say(c, pick(['Ma sì, dai!', 'Mi hai convinto.', 'Va bene, tanto torna utile.']), 2); sf.pens = `Ho venduto ${x}g in più di ${nome(s)}: il barattolo era pieno.`;
  }
}
function vendi(c, auto) {
  if (c.state !== 'q' || c.idx !== 0 || Math.abs(c.x - spotX(0)) > 2) return false;
  const s = SM[c.s];
  if ((S.stock[s.id] || 0) < c.g) { if (!auto) { SFX.err(); ft(c.x - 18, c.y - 40, 'Non hai abbastanza ' + s.n.split(' ')[0] + '!', 'r'); hintMancano(s); menteNonBasta(c); } return false; }
  S.stock[s.id] = Math.round((S.stock[s.id] - c.g) * 10) / 10; S.vr = S.vr || {}; S.vr[s.id] = (S.vr[s.id] || 0) + c.g;
  const wait = 1 - c.pat / c.patMax, fast = wait < 0.4;
  const pay = Math.round(c.g * s.p * (c.req ? 2 : 1) * comboVendita(fast) * (1 + bonus('price') + concia()) * evPrezzo() * novita(s)); let tip = 0;
  if (Math.random() < 0.15 + 0.08 * lv('arredo') + (c.tr.includes('generoso') ? 0.3 : 0) + (c.reg ? clamp(c.reg.aff, 0, 100) / 300 : 0) + (fast ? 0.15 : 0)) tip = Math.max(1, Math.round(pay * rnd(0.1, 0.3) * evMancia()));
  earn(pay + tip); const [cx, cy] = toCss(c.x, c.y - 30); coinsFrom(cx, cy, Math.min(8, 2 + Math.round(Math.log2(pay + 1))));
  ft(c.x - 10, c.y - 44, '+€' + fmt(pay + tip), 'y'); if (tip) setTimeout(() => ft(c.x - 4, c.y - 36, 'mancia', 'p'), 200);
  SFX.coin(); vibra(12); jarPulse = { id: s.id, t: 0.6 };
  addXP(Math.ceil(c.g / 2) + (c.req ? 4 : 0)); S.served++; S.rating = Math.min(5, S.rating + (5 - S.rating) * 0.04 * (fast ? 1.5 : 1));
  prog('servi', 1); prog('vendi', c.g, s.id); if (fast) prog('veloce', 1); if (c.reg && c.reg.v >= 1) prog('habitue', 1);
  c.bag = s.c; c.emote = fast || c.req ? 'heart' : ''; c.emT = 1.5; S.tut.s = 1;
  vaVia(c, false); vaInChill(c); menteServito(c, { wait, tip, s, fast }); evVendita(c, fast);
  if (c.story) { const id = c.story; setTimeout(() => apriStoria(id, c), 900); }
  return true;
}
function hintMancano(s) { const growing = S.plants.some((p, i) => p && i < S.pots && p.s === s.id); toast(growing ? `${s.n} sta crescendo in serra: raccoglila e torna qui` : `Pianta ${s.n} in serra per averla`); }

function stepNegozio(dt) {
  // arrivi: più clienti con l'insegna e l'arredo, meno se la fila è lunga
  spawnT -= dt * (1 + 0.2 * lv('insegna') + 0.1 * lv('arredo')) * (0.7 + S.rating / 10) * flussoOra() * (1 + bonus('flow')) * (meteo.pioggia ? 0.75 : 1) * evFlusso();
  if (spawnT <= 0) { spawnT = rnd(5, 9) / (1 + S.level * 0.05); if (queue().length < 6) nuovoCliente(); }
  const q = queue(); q.forEach((c, k) => (c.idx = k));
  custs.slice().forEach(c => {
    if (c.room === 'chill') return;
    let tx = c.state === 'out' ? VW + 12 : spotX(c.idx); const d = tx - c.x, sp = (c.state === 'out' ? 34 : 28) * (c.angry ? 1.4 : 1);
    const moving = Math.abs(d) > 0.6; if (moving) { c.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt); c.dir = Math.sign(d); c.stT += dt; c.step = Math.floor(c.stT * 8) % 4; } else { c.step = 0; c.dir = -1; }
    if (c.state === 'in' && !moving) { c.state = 'q'; menteArrivo(c); }
    if (c.state === 'out' && c.x > VW + 8) { if (c.toChill) entraChill(c); else rimuovi(c); return; }
    c.blinkT -= dt; if (c.blinkT < -0.12) c.blinkT = rnd(2, 5);
    c.emT = (c.emT || 0) - dt; if (c.emT <= 0) c.emote = '';
    if (c.state === 'q' || c.state === 'in') {
      c.pat -= dt * (c.idx === 0 && !moving ? 1 : 0.4); if (c.pat <= 0) { vaVia(c, true); return; }
      if (c.idx === 0 && !moving && !c.ordered) { c.ordered = 1; menteOrdine(c); }
      const [x, y] = toCss(c.x, c.y - 33); c.el.style.transform = `translate3d(${x | 0}px,${y | 0}px,0)`; c.el.classList.toggle('wait', c.idx !== 0);
      const f = c.pat / c.patMax; c.bar.style.width = f * 100 + '%'; c.bar.style.background = f > 0.5 ? '#22c47a' : f > 0.25 ? '#ffab3d' : '#ff3b3b';
      c.el.style.display = S.room === 'negozio' && c.idx === 0 && !moving ? 'block' : 'none';
      if (f < 0.25 && !c.impD) { c.impD = 1; parla(c, 'impaziente', 1); }
    }
  });
  // commesso
  if (lv('commesso')) { cashT -= dt; if (cashT <= 0) { cashT = cashInt(lv('commesso')) / staffEff('commesso'); const c = queue()[0]; if (c && c.state === 'q' && c.idx === 0) commessoPensa(c); if (c && vendi(c, true)) { clerkAnim = 0.6; staffLavora('commesso'); } } }
  clerkAnim = Math.max(0, clerkAnim - dt);
  if (jarPulse) { jarPulse.t -= dt; if (jarPulse.t <= 0) jarPulse = null; }
}
let clerkAnim = 0, jarPulse = null;
function negozioHit(ax, ay) {
  for (const c of custs) { if (c.state === 'out' || c.room === 'chill') continue; if (ax > c.x - 7 && ax < c.x + 7 && ay > c.y - 34 && ay < c.y + 2) return c; }
  return null;
}

/* ---------- disegno ---------- */
const STREET = { walkers: [], t: 2 };
function drawNegozio(T) {
  const { fy, cx0, cx1 } = NL;
  // parete in legno scuro
  R_(0, 0, VW, fy, '#1f3a3a');
  for (let x = 0; x < VW; x += 12) { R_(x, 0, 11, fy, '#22433f'); R_(x + 11, 0, 1, fy, '#183230'); }
  R_(0, fy - 20, VW, 20, '#3a2550'); R_(0, fy - 21, VW, 1, '#5a3a78');
  // insegna al neon
  const ins = lv('insegna'), sx = Math.round((cx1 + 14 + NL.winX) / 2), sy = 6, t1 = 'ERBA', t2 = 'VOGLIO', sc = 2;
  const fl = Math.random() < 0.01 ? 0.3 : 1;
  g.globalCompositeOperation = 'lighter'; glow(sx, sy + 11, 30 + ins * 8, '255,79,216', 0.16 * fl + ins * 0.04); g.globalCompositeOperation = 'source-over';
  ptext(t1, sx - ptw(t1, sc) / 2, sy, shade('#ff4fd8', fl), sc); ptext(t2, sx - ptw(t2, sc) / 2, sy + 12, shade('#5dff9b', fl), sc);
  if (ins >= 2) { R_(sx - 30, sy - 2, 2, 26, '#ff4fd8'); R_(sx + 29, sy - 2, 2, 26, '#5dff9b'); }
  // scaffali con i barattoli (uno per varietà sbloccata, gli altri posti vuoti)
  const shx = cx0 + 4, shw = Math.max(96, cx1 - cx0 + 10);
  [NL.sh1, NL.sh2].forEach(y => { R_(shx, y, shw, 3, PAL.wood3); R_(shx, y + 3, shw, 1, PAL.wood2); });
  STRAINS.slice(0, 8).forEach((s, i) => {
    const row = i < 4 ? 0 : 1, k = i % 4, x = shx + 12 + k * 26, y = row ? NL.sh2 : NL.sh1;
    if (S.unl.includes(s.id)) { const f = clamp((S.stock[s.id] || 0) / capNow(), 0, 1), up = jarPulse && jarPulse.id === s.id ? Math.round(Math.sin(jarPulse.t * 20) * 1.5) : 0; drawJar(x, y + up, s, f, lv('barattoli') >= 3); }
    else { g.globalAlpha = 0.25; drawJar(x, y, { id: 'x', c: '#666680' }, 0); g.globalAlpha = 1; }
  });
  // poster (arredo 2)
  if (lv('arredo') >= 2) { const px = cx1 + 20; R_(px, fy - 56, 24, 32, '#f6efe0'); R_(px + 2, fy - 54, 20, 20, '#2e7d4a'); fanLeaf(px + 12, fy - 36, 0, 9, '#5dff9b', '#2e7d4a', 7); ptext('CHILL', px + 3, fy - 31, '#ff4fd8'); }
  // vetrina sulla strada di notte
  const wx = NL.winX, wy = Math.max(26, fy - 66), ww = 62, wh = Math.min(46, fy - 28 - wy);
  R_(wx - 2, wy - 2, ww + 4, wh + 4, '#5a3a2a'); cielo(wx, wy, ww, wh, T);
  for (let k = 0; k < 4; k++) { const bx = wx + 4 + k * 15; R_(bx, wy + 14 + (k % 2) * 6, 11, 30, mixc('#4a5a8a', '#232048', notteF())); if (notteF() > 0.5 && (k + Math.floor(T / 3)) % 3) R_(bx + 3, wy + 20 + (k % 2) * 6, 2, 2, '#ffd84a'); }
  R_(wx, wy + wh - 6, ww, 6, meteo.pioggia ? '#2a3050' : '#3a3550');
  STREET.t -= 1 / 60; if (STREET.t <= 0) { STREET.t = rnd(3, 8); STREET.walkers.push({ x: wx - 8, v: rnd(10, 18), L: makeLook(Math.random() < 0.5), st: 0 }); }
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
  STREET.walkers.forEach(w => { w.x += w.v / 60; w.st += w.v / 60 / 3; drawPerson(w.x, wy + wh - 2, w.L, { dir: 1, step: Math.floor(w.st * 4) % 4 }); });
  g.restore(); STREET.walkers = STREET.walkers.filter(w => w.x < wx + ww + 10);
  R_(wx + ww / 2 - 1, wy, 2, wh, '#5a3a2a'); g.fillStyle = 'rgba(150,180,255,.08)'; g.fillRect(wx, wy, ww, wh);
  // porta con OPEN
  const dx = NL.doorX; R_(dx - 12, fy - 52, 26, 56, '#3a2418'); R_(dx - 10, fy - 50, 22, 52, '#5a3a28'); R_(dx - 8, fy - 46, 18, 22, '#121436'); P_(dx + 9, fy - 20, PAL.y);
  g.globalCompositeOperation = 'lighter'; glow(dx + 1, fy - 58, 12, '93,255,155', 0.25); g.globalCompositeOperation = 'source-over'; ptext('OPEN', dx - 7, fy - 61, PAL.g);
  // pavimento in legno
  R_(0, fy, VW, VH - fy, PAL.wood);
  for (let y = fy; y < VH; y += 6) { R_(0, y, VW, 1, PAL.wood2); for (let x = ((y - fy) / 6) % 2 ? 0 : 20; x < VW; x += 40) R_(x, y, 1, 6, PAL.wood2); }
  // tappeto (arredo 3)
  if (lv('arredo') >= 3) { R_(NL.spotX - 6, NL.footY - 4, VW - NL.spotX - 30, 8, '#6a2a6a'); R_(NL.spotX - 4, NL.footY - 3, VW - NL.spotX - 34, 6, '#8a3a8a'); }
  // pianta vicino alla porta (arredo 1) e divano (arredo 4)
  if (lv('arredo') >= 1) { const px = dx - 22; drawPot(px, fy + 8, '#3a3a5a'); fanLeaf(px, fy + 8, -0.9, 10, '#3f9e3a', '#2a6a2a', 7); fanLeaf(px, fy + 8, 0.9, 10, '#4fae3c', '#2a6a2a', 7); fanLeaf(px, fy + 6, 0, 12, '#4fae3c', '#2a6a2a', 7); }
  if (lv('arredo') >= 4) { const sx2 = NL.winX + 4; R_(sx2, fy + 2, 50, 14, '#b0303a'); R_(sx2, fy - 6, 50, 9, '#c8404a'); R_(sx2 - 4, fy - 2, 6, 18, '#902a32'); R_(sx2 + 48, fy - 2, 6, 18, '#902a32'); }
  // venditore (tu) dietro al bancone, e commesso
  const blink = Math.sin(T * 1.7) > 0.97;
  drawPerson(cx1 - 14, fy + 12, YOU, { dir: 1, blink, mood: 0.5, talk: custs.some(c => c.idx === 0 && c.sayT > 0) && Math.sin(T * 12) > 0 });
  const sfc = staffDi('commesso'); if (sfc && sfc.pausa <= 0) drawPerson(cx0 + 26, fy + 12, sfc.look, { dir: clerkAnim > 0 ? 1 : -1, blink: Math.sin(T * 2.1) > 0.97, mood: 0.4 });
  // bancone
  R_(cx0, fy + 2, cx1 - cx0, 3, PAL.wood3); R_(cx0, fy + 5, cx1 - cx0, 1, '#5a3a28');
  R_(cx0 + 2, fy + 6, cx1 - cx0 - 4, 24, '#3a2550'); R_(cx0 + 2, fy + 6, cx1 - cx0 - 4, 2, '#5dff9b'); R_(cx0 + 2, fy + 29, cx1 - cx0 - 4, 1, '#1e1230');
  for (let x = cx0 + 8; x < cx1 - 8; x += 16) R_(x, fy + 10, 10, 15, '#2a1a40');
  // cassa e bilancia sul bancone
  R_(cx1 - 30, fy - 6, 14, 8, '#2a2a36'); R_(cx1 - 29, fy - 5, 12, 3, clerkAnim > 0 || (jarPulse && jarPulse.t > 0.3) ? PAL.y : PAL.c); R_(cx1 - 31, fy + 1, 16, 2, '#1a1a24');
  R_(cx0 + 40, fy - 1, 14, 3, '#3a3a48'); R_(cx0 + 42, fy - 3, 10, 2, '#9aa0b0'); R_(cx0 + 41, fy, 5, 1, '#5dff9b');
  // clienti (dal fondo della fila verso il bancone)
  custs.filter(c => c.room !== 'chill').sort((a, b) => b.x - a.x).forEach(c => {
    drawPerson(c.x, c.y, c.look, { dir: c.dir || -1, step: c.step, blink: c.blinkT < 0, talk: c.sayT > 0 && Math.sin(T * 14) > 0, bag: c.state === 'out' ? c.bag : 0, mood: c.u, emote: c.emote });
    if (c.talk > 0) drawIcon('chat', c.x - 3, c.y - (c.idx === 0 && c.state === 'q' ? 52 : 42) + Math.round(Math.sin(T * 6) * 1.5));
    else if (c.state === 'q' && c.idx > 0 && !c.emote) { const s = SM[c.s], yy = c.y - 34 + Math.round(Math.sin(T * 3 + c.x) * 1); R_(c.x - 3, yy - 1, 7, 7, '#0a0614'); R_(c.x - 2, yy, 5, 5, s.c); if (c.req) P_(c.x, yy + 2, '#fff'); }
    if (c.sayEl && c.sayT > 0) { const [x, y] = toCss(c.x, c.y - (c.state === 'q' && c.el.style.display !== 'none' ? 46 : 34)); c.sxy = [x, y]; }
  });
}
const YOU = { sk: '#f1c27d', hc: '#1b1420', hs: 0, sh: '#1fbf72', pa: '#22222e', sc: '#22222e', acc: 'cappellino', ac: '#ff4fd8', jk: '', tall: 0 };
const CLERK = { sk: '#c68642', hc: '#5dd0ff', hs: 6, sh: '#f4f4f4', pa: '#2b3a67', sc: '#f4f4f4', acc: '', ac: '#fff', jk: '#1fbf72', tall: 0 };
