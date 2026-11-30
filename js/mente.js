// La MENTE dei clienti (idea di «Caffè sotto la pioggia», riscritta da capo).
// Ognuno ha nome, due tratti, un carattere (manopole 0..1) da cui nasce lo stile di parola, un umore e una memoria.
// Gli habitué tornano, si ricordano di te e degli altri, chiacchierano in fila e fanno amicizia.
// Le frasi sono costruite a pezzi (GRAM in voci.js) e nessuno ripete una frase finché ne ha di nuove.
'use strict';
const NOMI_M = ['Luca', 'Marco', 'Davide', 'Matteo', 'Andrea', 'Simone', 'Tommaso', 'Pietro', 'Nicola', 'Samuele', 'Elia', 'Kevin', 'Omar', 'Yuri', 'Bruno', 'Ettore', 'Gianni', 'Dario', 'Ivan', 'Leo', 'Mirko', 'Oscar', 'Paolo', 'Rocco', 'Teo', 'Ugo', 'Zeno', 'Amir', 'Diego', 'Hiro'];
const NOMI_F = ['Giulia', 'Sara', 'Chiara', 'Martina', 'Elena', 'Alice', 'Bianca', 'Irene', 'Marta', 'Noemi', 'Greta', 'Aurora', 'Camilla', 'Viola', 'Asia', 'Nadia', 'Rita', 'Tina', 'Zoe', 'Ada', 'Carla', 'Emma', 'Gaia', 'Ines', 'Lara', 'Mia', 'Nina', 'Olga', 'Priya', 'Yasmin'];
const TRATTI = {
  chiacchierone: { p: { soc: 1, ene: 0.7 }, n: ['chiacchierone', 'chiacchierona'], i: ['pettegolezzi'] },
  timido: { p: { soc: 0, cal: 0.7 }, n: ['timido', 'timida'], i: [] },
  brontolone: { p: { bro: 1, cal: 0.35 }, n: ['brontolone', 'brontolona'], i: ['calcio'] },
  allegro: { p: { ene: 0.9, cal: 0.8, bro: 0 }, n: ['allegro', 'allegra'], i: ['musica'] },
  ironico: { p: { iro: 1 }, n: ['ironico', 'ironica'], i: ['serie'] },
  filosofo: { p: { ape: 1, ene: 0.3 }, n: ['filosofo', 'filosofa'], i: ['universo', 'piante'] },
  ansioso: { p: { cal: 0 }, n: ['ansioso', 'ansiosa'], i: ['lavoro'] },
  sportivo: { p: { ene: 1, soc: 0.6 }, n: ['sportivo', 'sportiva'], i: ['palestra', 'calcio'] },
  artista: { p: { ape: 0.9 }, n: ['artista', 'artista'], i: ['arte', 'musica'] },
  nerd: { p: { ape: 0.8, soc: 0.3, iro: 0.7 }, n: ['nerd', 'nerd'], i: ['videogiochi', 'universo'] },
  generoso: { p: { soc: 0.8, cal: 0.8 }, n: ['generoso', 'generosa'], i: ['cucina', 'viaggi'] },
  gattaro: { p: { soc: 0.4 }, n: ['gattaro', 'gattara'], i: ['gatti'] }
};
const TRK = Object.keys(TRATTI);
const STILE_N = { caldo: 'cordiale', ironico: 'battuta pronta', timido: 'di poche parole', brontolone: 'sempre da ridire', entusiasta: 'esplosivo', filosofo: 'pensieroso' };

/* ---------- niente ripetizioni ---------- */
const HC = new WeakMap();
const hs = pool => { let h = HC.get(pool); if (!h || h.length !== pool.length) HC.set(pool, (h = pool.map(x => hash(x).toString(36)))); return h; };
function scegli(pool, key, own) {
  if (!pool || !pool.length) return ''; if (pool.length === 1) return pool[0];
  const rec = S.vu[key] || (S.vu[key] = []), ud = own ? own.ud : null, H = hs(pool), idx = pool.map((_, i) => i);
  let ok = idx.filter(i => !rec.includes(H[i]) && !(ud && ud.includes(H[i]))); if (!ok.length) ok = idx.filter(i => !(ud && ud.includes(H[i]))); if (!ok.length) ok = idx;
  const i = pick(ok); rec.push(H[i]); while (rec.length > Math.ceil(pool.length * 0.7)) rec.shift(); if (ud) { ud.push(H[i]); while (ud.length > 40) ud.shift(); }
  return pool[i];
}
const maiusc = t => (t ? t[0].toUpperCase() + t.slice(1) : t);
const gramPool = (k, tags) => (GRAM[k] || []).concat(...tags.map(t => (GRAM[k + '@' + t] ? GRAM[k + '@' + t].concat(GRAM[k + '@' + t]) : [])));
function espandi(t, own, d, tags) { return t.replace(/\{([a-z_]+)\}/g, (m, k) => { const cap = k.endsWith('_cap'); if (cap) k = k.slice(0, -4); if (!GRAM[k] || d > 6) return m; const x = espandi(scegli(gramPool(k, tags), 'g:' + k, own), own, d + 1, tags); return cap ? maiusc(x) : x; }); }
function gram(k, own, sty, tags) {
  const key = sty && GRAM[k + '_' + sty] ? k + '_' + sty : k, strong = tags.filter(t => GRAM[k + '@' + t]);
  if (strong.length && Math.random() < 0.45) { const t = pick(strong); return maiusc(espandi(scegli(GRAM[k + '@' + t], 'g:' + k + '@' + t, own), own, 0, tags)); }
  return GRAM[key] ? maiusc(espandi(scegli(GRAM[key], 'g:' + key, own), own, 0, tags)) : '';
}

/* ---------- carattere ---------- */
const P0 = { soc: 0.5, cal: 0.55, iro: 0.4, ape: 0.5, bro: 0.2, ene: 0.5 };
const PC = new Map();
function pers(o) {
  let p = PC.get(o.id); if (p) return p; p = {};
  for (const k in P0) { let s = P0[k], w = 1; (o.tr || []).forEach(t => { const a = TRATTI[t] && TRATTI[t].p; if (a && a[k] != null) { s += a[k] * 1.6; w += 1.6; } }); p[k] = clamp(s / w + ((hash(o.id + k) % 1000) / 1000 - 0.5) * 0.16, 0, 1); }
  PC.set(o.id, p); return p;
}
function stileDi(o) { const p = pers(o); if (p.bro > 0.5) return 'brontolone'; if (p.soc < 0.3) return 'timido'; if (p.iro > 0.6) return 'ironico'; if (p.ape > 0.62) return 'filosofo'; if (p.ene > 0.62) return 'entusiasta'; return 'caldo'; }
const interessi = o => [...new Set((o.int || []).concat(...(o.tr || []).map(t => TRATTI[t].i)))];
const gO = o => (o.f ? 'a' : 'o');

/* ---------- identità e habitué ---------- */
let uidN = 0; const uid = () => Date.now().toString(36) + (uidN++).toString(36);
function nuovaIdentita() {
  const f = Math.random() < 0.5 ? 1 : 0, used = new Set(S.regs.map(r => r.n).concat(custs.map(c => c.name)));
  const pool = (f ? NOMI_F : NOMI_M).filter(n => !used.has(n)), n = pick(pool.length ? pool : f ? NOMI_F : NOMI_M);
  const tr = []; while (tr.length < 2) { const t = pick(TRK); if (!tr.includes(t) && !(t === 'timido' && tr.includes('chiacchierone')) && !(t === 'chiacchierone' && tr.includes('timido'))) tr.push(t); }
  return { id: uid(), n, f, tr, int: [pick(TEMI_K)], look: makeLook(f) };
}
function scegliHabitue() {
  const pres = new Set(custs.map(c => c.id)), now = S.pt;
  const due = S.regs.find(r => r.req && now >= r.req.due && !pres.has(r.id)); if (due) return due;
  if (!S.regs.length || Math.random() > Math.min(0.55, 0.08 * S.regs.length)) return null;
  const av = S.regs.filter(r => !pres.has(r.id) && now - (r.last || 0) > 35); if (!av.length) return null;
  const w = av.map(r => Math.max(0.2, 1 + r.aff / 25)); let t = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < av.length; i++) { t -= w[i]; if (t <= 0) return av[i]; } return av[0];
}
const memo = (r, k, x) => { if (!r) return; r.mem.push({ k, x: x || '' }); while (r.mem.length > 10) r.mem.shift(); };
function diventaHabitue(c) {
  if (c.reg) return c.reg;
  const r = { id: c.id, n: c.name, f: c.f, tr: c.tr, int: c.int, look: c.look, v: 0, aff: 20, u: c.u, fav: null, fv: {}, mem: [], last: S.pt, ud: c.ud, req: null };
  S.regs.push(r); if (S.regs.length > 30) { S.regs.sort((a, b) => b.aff + b.v * 2 - (a.aff + a.v * 2)); S.regs.pop(); }
  c.reg = r; return r;
}
const relK = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const relOf = (a, b) => S.rel[relK(a.id, b.id)] || null;
function relLabel(R0) { if (!R0) return 'sconosciuti'; if (R0.a <= -25) return 'antipatici'; if (R0.a >= 75) return 'migliori amici'; if (R0.a >= 40) return 'amici'; return 'conoscenti'; }
function compat(a, b) { let c = 1; const sa = stileDi(a), sb = stileDi(b), ia = interessi(a), ib = interessi(b); if (ia.some(x => ib.includes(x))) c += 0.6; if (sa === sb) c += 0.3; if ((sa === 'brontolone' && sb === 'entusiasta') || (sb === 'brontolone' && sa === 'entusiasta')) c -= 1.1; return c; }

/* ---------- fumetti ---------- */
function fillT(t, c, o) { const s = SM[c.s] || STRAINS[0]; return t.replace(/\{o\}/g, gO(c)).replace(/\{N\}/g, c.name).replace(/\{X\}/g, o ? o.name : '').replace(/\{V\}/g, s.n).replace(/\{G\}/g, c.g); }
function say(c, text, prio = 1, dur) {
  if (!text) return false; text = voce(c, text); const act = custs.filter(x => x.sayT > 0).length;
  if (prio < 2 && act >= 2 && !(c.sayT > 0)) return false;
  if (!c.sayEl) { c.sayEl = document.createElement('div'); c.sayEl.className = 'say'; c.sayEl.innerHTML = '<div></div>'; document.body.appendChild(c.sayEl); }
  c.sayEl.firstChild.textContent = text; c.sayEl.classList.remove('on'); void c.sayEl.offsetWidth; c.sayEl.classList.add('on');
  c.sayT = dur || clamp(1.8 + text.length * 0.055, 2.4, 5.5); c.talkCd = rnd(5, 9); return true;
}
function tags(c) { const t = []; if (c.state === 'chill') t.push('chill'); if (meteo.pioggia) t.push('pioggia'); if (notteF() > 0.7) t.push('notte'); if (c.u > 0.4) t.push('felice'); else if (c.u < -0.3) t.push('giu'); if (c.patMax && c.pat / c.patMax < 0.45) t.push('attesa'); const q = queue().length; if (q >= 5) t.push('pieno'); else if (q <= 1) t.push('vuoto'); return t; }
function parla(c, k, prio, o, extra) { return say(c, fillT(gram(k, c, stileDi(c), tags(c).concat(extra || [])), c, o), prio); }

/* ---------- momenti ---------- */
function menteArrivo(c) {
  const r = c.reg;
  if (crisiArrivo(c) || vitaArrivo(c) || gazArrivo(c)) return;
  if (r && r.v >= 1) { const m = r.mem[r.mem.length - 1]; if (m && GRAM['ricordo_' + m.k] && Math.random() < 0.6) say(c, fillT(scegli(GRAM['ricordo_' + m.k], 'g:r' + m.k, c), c, { name: m.x }), 1); else parla(c, 'saluto_reg', 1); }
  else if (Math.random() < 0.5) parla(c, 'saluto', 1);
  const fr = custs.find(o => o !== c && o.reg && c.reg && o.state === 'q' && (relOf(c, o) || {}).a >= 40);
  if (fr) setTimeout(() => { if (c.state === 'q') say(c, fillT(scegli(GRAM.saluta_amico, 'g:sa', c), c, fr), 2); }, 2400);
}
function menteOrdine(c) { if (c.req) return say(c, fillT(scegli(GRAM.ordine_richiesta, 'g:or', c), c), 2); if (c.reg && c.reg.fav === c.s && c.reg.v >= 2) return parla(c, 'ordine_solito', 1); parla(c, 'ordine', 1); }
function menteServito(c, info) {
  let r = c.reg; if (!r && (Math.random() < 0.45 || S.served < 4)) r = diventaHabitue(c);
  const t = []; if (info.fast) t.push('veloce'); if (info.wait > 0.7) t.push('lento'); if (info.tip) t.push('mancia'); if (r && r.fav === c.s && r.v >= 2) t.push('preferita');
  c.u = clamp(c.u + (info.fast ? 0.25 : info.wait > 0.7 ? -0.15 : 0.08), -1, 1);
  if (c.req && r) { say(c, fillT(scegli(GRAM.richiesta_ok, 'g:rok', c), c), 2); r.req = null; r.aff = clamp(r.aff + 15, -50, 100); memo(r, 'favore'); annuncia('RICHIESTA ESAUDITA', c.name + ' ti ha pagato il doppio'); }
  else say(c, fillT(gram('servito', c, stileDi(c), tags(c).concat(t)), c), 2);
  if (!r) return;
  r.v++; r.last = S.pt; r.u = c.u; r.aff = clamp(r.aff + (info.fast ? 6 : 3), -50, 100); r.fv[c.s] = (r.fv[c.s] || 0) + 1; r.fav = Object.keys(r.fv).sort((a, b) => r.fv[b] - r.fv[a])[0];
  memo(r, info.fast ? 'veloce' : info.wait > 0.7 ? 'lento' : 'servito', SM[c.s].n);
  if (r.v === 3) ft(c.x - 20, c.y - 50, c.name + ' è un habitué!', 'p');
  // richiesta per la prossima volta: sempre una varietà del tuo menu, quindi possibile
  if (!c.req && !String(c.id).startsWith('st_') && r.v >= 2 && !r.req && S.regs.filter(x => x.req).length < 2 && Math.random() < 0.22) {
    const s = pick(menu()), g = ri(3, 5) + Math.floor(S.level / 3);
    r.req = { s: s.id, g, due: S.pt + rnd(60, 110) };
    setTimeout(() => say(c, fillT(scegli(GRAM.richiesta, 'g:rq', c).replace('{RG}', g).replace('{RV}', s.n), c), 2, 6), 2600);
    setTimeout(() => toast('Richiesta di ' + c.name + ': ' + g + 'g di ' + s.n + ' (torna tra poco)'), 2600);
  }
}
function menteVia(c) { const r = c.reg; if (c.req && r) { r.req = null; r.aff = clamp(r.aff - 10, -50, 100); memo(r, 'delusione'); say(c, fillT(scegli(GRAM.richiesta_ko, 'g:rko', c), c), 2); return; } parla(c, 'via', 2); c.u = clamp(c.u - 0.4, -1, 1); if (r) { r.aff = clamp(r.aff - 8, -50, 100); r.u = c.u; memo(r, 'via'); } }
function menteNonBasta(c) { parla(c, 'non_basta', 2); }
function menteTocco(c) { if (puoParlare(c)) { apriChat(c); return; } if (c.sayT > 0) return; parla(c, 'tocco', 2); if (c.reg) c.reg.aff = clamp(c.reg.aff + 0.5, -50, 100); }

/* ---------- pensieri e chiacchiere in fila ---------- */
let mindT = 4, conv = null;
function mindTick(dt) {
  custs.forEach(c => { if (c.sayT > 0) { c.sayT -= dt; if (c.sayT <= 0 && c.sayEl) c.sayEl.classList.remove('on'); } c.talkCd -= dt; });
  if (conv) { conv.t -= dt; if (conv.t <= 0) { const l = conv.lines.shift(); if (!l || !['q', 'chill'].includes(conv.a.state) || !['q', 'chill'].includes(conv.b.state)) finisciConv(false); else { say(l[0], l[1], 2); conv.t = clamp(1.4 + l[1].length * 0.05, 2.2, 4.2); if (!conv.lines.length) finisciConv(true); } } return; }
  mindT -= dt; if (mindT > 0) return; mindT = rnd(3, 6.5);
  // gentilezze: due amici presenti, uno offre qualcosa all'altro
  { const pr = custs.filter(c => c.reg && (c.state === 'q' || c.state === 'chill') && !(c.sayT > 0)); for (const a of pr) { const b = pr.find(o => o !== a && (relOf(a, o) || {}).a >= 40 && !(relOf(a, o) || {}).lit); if (b && Math.random() < 0.12) { say(a, fillT(scegli(GRAM.offre, 'g:of', a), a, b), 2); setTimeout(() => { if (b.state === 'q' || b.state === 'chill') { say(b, fillT(scegli(GRAM.grazie_offerta, 'g:go', b), b, a), 2); b.emote = 'heart'; b.emT = 1.5; } }, 2200); const R0 = relOf(a, b); R0.a = clamp(R0.a + 4, -60, 100); a.reg.dato = (a.reg.dato || 0) + 1; b.reg.ricevuto = (b.reg.ricevuto || 0) + 1; notizia('offerta', a.reg, b.reg); return; } } }
  const q = custs.filter(c => (c.state === 'q' || c.state === 'chill') && c.talkCd <= 0 && !(c.sayT > 0)); if (!q.length) return;
  if (Math.random() < 0.45) { const pairs = []; q.forEach(a => q.forEach(b => { if (a.state === 'q' && b.state === 'q' && a.idx + 1 === b.idx) pairs.push([b, a]); if (a.state === 'chill' && b.state === 'chill' && a.id < b.id) pairs.push([a, b], [a, b]); })); if (pairs.length) { const [a, b] = pick(pairs); if (Math.random() < 0.35 + pers(a).soc * 0.6) { iniziaConv(a, b); return; } } }
  const c = pick(q);
  if (c.idx === 0 && (S.stock[c.s] || 0) < c.g && Math.random() < 0.5) { say(c, fillT(scegli(GRAM.aspetto_raccolto, 'g:ar', c), c), 1); return; }
  parla(c, 'pensiero', 0);
}
function iniziaConv(a, b) {
  const R0 = a.reg && b.reg ? relOf(a, b) : null, lines = [], g2 = (k, c, o, ex) => fillT(gram(k, c, stileDi(c), tags(c).concat(ex || [])), c, o);
  if (R0 && R0.a <= -25) lines.push([a, fillT(scegli(GRAM.apri_rivale, 'g:arv', a), a, b)], [b, fillT(scegli(GRAM.risp_rivale, 'g:rrv', b), b, a)]);
  else if (R0 && R0.lit) { lines.push([a, fillT(scegli(GRAM.litigio_a, 'g:lta', a), a, b)], [b, fillT(scegli(GRAM.litigio_b, 'g:ltb', b), b, a)], [a, fillT(scegli(GRAM.litigio_c, 'g:ltc', a), a, b)]); a.emote = b.emote = 'angry'; a.emT = b.emT = 3; }
  else if (R0 && R0.cp) { lines.push([a, fillT(scegli(GRAM.apri_coppia, 'g:ac', a), a, b)], [b, fillT(scegli(GRAM.risp_coppia, 'g:rc', b), b, a)]); a.emote = b.emote = 'heart'; a.emT = b.emT = 3; }
  else {
    lines.push([a, R0 && R0.a >= 40 ? fillT(scegli(GRAM.apri_amico, 'g:aa', a), a, b) : g2('apri', a, b)]);
    lines.push([b, R0 && R0.a >= 40 ? fillT(scegli(GRAM.risp_amico, 'g:ra', b), b, a) : g2('risposta', b, a)]);
    const ia = interessi(a), ib = interessi(b), com = ia.filter(x => ib.includes(x)), tema = pick(com.length ? com : ia.length ? ia : TEMI_K), gos = Math.random() < 0.3 ? pettegolezzo(a) : null, vi = a.reg && a.reg.vita && VM[a.reg.vita.id];
    if (gos) lines.push([a, gos], [b, fillT(scegli(GRAM.reazione_notizia, 'g:rn', b), b, a)]);
    else if (vi && Math.random() < 0.45) lines.push([a, `Sto provando a ${vi.n}. ${pick(['Mi aiuti a non mollare?', 'Ce la posso fare, vero?', 'Tu cosa ne pensi?'])}`], [b, fillT(scegli(GRAM.incoraggia, 'g:inc', b), b, a)]);
    else if (TEMI[tema] && Math.random() < 0.85) { lines.push([a, fillT(scegli(TEMI[tema].d, 't:' + tema + 'd', a), a, b)], [b, fillT(scegli(TEMI[tema].r, 't:' + tema + 'r', b), b, a)], [a, g2('reazione', a, b, com.length ? ['comune'] : [])]); }
  }
  conv = { a, b, lines, t: 0.2 }; a.talkCd = b.talkCd = 99;
}
function finisciConv(ok) {
  const { a, b } = conv; conv = null; mindT = rnd(2, 4); a.talkCd = rnd(6, 10); b.talkCd = rnd(6, 10); if (!ok) return;
  diventaHabitue(a); diventaHabitue(b);
  const k = relK(a.id, b.id), R0 = S.rel[k] || (S.rel[k] = { a: 0, n: 0 }), prev = relLabel(R0);
  R0.n++; R0.a = clamp(R0.a + 11 * compat(a, b) * rnd(0.6, 1.4) - 3, -60, 100); const now = relLabel(R0);
  if (prev !== now && now !== 'conoscenti') { const txt = now === 'amici' ? `${a.name} e ${b.name} sono diventati amici!` : now === 'migliori amici' ? `${a.name} e ${b.name}: migliori amici!` : `${a.name} e ${b.name} non si sopportano...`; ft(a.x - 30, a.y - 56, txt, now === 'antipatici' ? 'r' : 'p'); memo(a.reg, now === 'antipatici' ? 'rivale' : 'amico', b.name); memo(b.reg, now === 'antipatici' ? 'rivale' : 'amico', a.name); }
}
const umoreE = u => (u > 0.4 ? '😄' : u > 0.05 ? '🙂' : u > -0.3 ? '😐' : '😔');
const MEM_T = { chiacchierata: 'Avete chiacchierato: «{x}»', vita: '{x}', pace: 'Ha fatto pace con {x}', coppia: 'Sta con {x} 💘',  veloce: 'Servit{o} al volo', lento: 'Ha aspettato parecchio', servito: 'Ha preso il {x}', via: "Se n'è andat{o} arrabbiat{o}", amico: 'Amicizia con {x}', rivale: 'Litigio con {x}', favore: 'Gli hai fatto un favore', delusione: 'Richiesta non esaudita', consiglio: 'Gli hai dato un consiglio: «{x}»', consiglio_ok: 'Il tuo consiglio ha funzionato: «{x}»', consiglio_ko: 'Il tuo consiglio è andato male: «{x}»', segreto: 'Ti ha confidato un segreto', tradito: 'Hai spifferato il suo segreto' };
const memTxt = (r, m) => maiusc((MEM_T[m.k] || m.k).replace(/\{o\}/g, gO(r)).replace(/\{x\}/g, m.x || ''));
