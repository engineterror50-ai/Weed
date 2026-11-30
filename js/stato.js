// Stato e salvataggio, economia, progressione e missioni.
'use strict';
const KEY = 'erbavoglio_v2';
function fresh() {
  return {
    money: 40, level: 1, xp: 0, rating: 4.2, pots: 3, sel: 'kush', unl: ['kush'], stock: { kush: 6 },
    up: {}, plants: Array.from({ length: 10 }, (_, i) => (i < 3 ? { s: 'kush', g: [0.7, 0.4, 0.1][i], w: 0.8, bug: 0, q: 1 } : null)),
    st: {}, mag: {}, bred: [], lab: null, news: [], gaz: { n: 0, ed: [], day: 0, letto: 0 }, so: { posts: [], n: 0 }, ms: [], msDone: 0, served: 0, harvested: 0, total: 0, regs: [], rel: {}, vu: {}, tut: {}, room: 'serra', music: true, t: Date.now(), pt: 0
  };
}
// la partita salvata: quella di questa versione, oppure (se non c'è) quella della versione 3D precedente da importare
const KEY_V1 = 'erbavoglio_v1', KEY_SKIP = 'erbavoglio_v1_ignora';
const leggi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
let PARTITA = null;
{ const v2 = leggi(KEY), v1 = localStorage.getItem(KEY_SKIP) ? null : leggi(KEY_V1);
  if (v2 && Array.isArray(v2.plants)) PARTITA = { tipo: 'v2', d: v2 };
  else if (v1 && typeof v1.money === 'number') PARTITA = { tipo: 'v1', d: v1 }; }
let S = PARTITA && PARTITA.tipo === 'v2' ? Object.assign(fresh(), PARTITA.d) : fresh();
let salvaOk = false; // non si salva niente finché non scegli "continua" o "nuova partita"
function save() { if (!salvaOk) return; S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function riassunto(P) { const d = P.d; return P.tipo === 'v2' ? `Livello ${d.level} · €${fmt(d.money)} · ${(d.regs || []).length} habitué` : `Livello ${d.level || 1} · €${fmt(d.money || 0)} · dalla versione precedente`; }
function continua() { if (PARTITA && PARTITA.tipo === 'v1') { S = importaV1(PARTITA.d); } salvaOk = true; save(); }
function nuovaPartita() { S = fresh(); for (let i = STRAINS.length - 1; i >= 0; i--) if (STRAINS[i].bred) { delete SM[STRAINS[i].id]; STRAINS.splice(i, 1); } if (typeof magLayout === 'function' && typeof ML !== 'undefined' && ML.fy) magLayout(); localStorage.setItem(KEY_SKIP, '1'); salvaOk = true; save(); }
// la partita della versione 3D, convertita: livello, soldi, varietà, vasi, potenziamenti, scorte, habitué e amicizie
function importaV1(o) {
  const f = fresh(), L = clamp(Math.round(o.level || 1), 1, 15), up = o.up || {};
  f.level = L; f.money = Math.round(clamp(o.money || 0, 0, 25000)); f.rating = clamp(o.rating || 4.2, 1, 5); f.served = o.served || 0; f.total = o.total || 0;
  f.unl = ['kush'].concat((o.unl || []).filter(id => SM[id] && id !== 'kush'));
  f.pots = clamp(Math.min(o.open || 3, POT_LV.filter(l => l <= L).length), 3, 10);
  f.plants = Array.from({ length: 10 }, (_, i) => (i < f.pots ? { s: 'kush', g: 0.3, w: 1, bug: 0, q: 1 } : null));
  const conv = { lampade: Math.ceil((up.lamp || 0) / 2), barattoli: Math.ceil((up.jar || 0) / 2), irrigazione: up.irr || 0, arredo: up.decor || 0, commesso: up.cash || 0, insegna: Math.ceil((up.mkt || 0) / 3) };
  UPS.forEach(u => { const v = Math.min(u.max, conv[u.id] || 0); if (v && L >= u.lv) f.up[u.id] = v; });
  f.stock = {}; f.unl.forEach(id => { f.stock[id] = Math.min(cap(f.up.barattoli || 0), Math.floor((o.stock || {})[id] || 0)); }); if (!f.stock.kush) f.stock.kush = 6;
  f.sel = f.unl.includes(o.sel) ? o.sel : 'kush';
  f.regs = (o.regs || []).slice(0, 30).map(r => { const fem = r.f ? 1 : 0, tr = (r.tr || []).filter(t => TRATTI[t]); while (tr.length < 2) { const t = pick(TRK); if (!tr.includes(t)) tr.push(t); }
    const fv = {}; Object.entries(r.fv || {}).forEach(([k, v]) => { if (SM[k]) fv[k] = v; });
    return { id: r.id || uid(), n: r.n || pick(fem ? NOMI_F : NOMI_M), f: fem, tr, int: (r.int || []).filter(t => TEMI[t]).concat([pick(TEMI_K)]).slice(0, 2), look: makeLook(fem), v: r.v || 0, aff: clamp(r.aff || 20, -50, 100), u: r.u || 0, fav: SM[r.fav] ? r.fav : null, fv, mem: [], last: 0, ud: [], req: null }; });
  const ids = new Set(f.regs.map(r => r.id)); f.rel = {}; Object.entries(o.rel || {}).forEach(([k, R0]) => { if (k.split('|').every(x => ids.has(x)) && R0 && typeof R0.a === 'number') f.rel[k] = { a: R0.a, n: R0.n || 1 }; });
  f.tut = { w: 1, h: 1, s: 1, p: 1, bug: L >= PEST_LV ? 1 : 0 }; if (L >= 2) while (f.ms.length < 3) { S = f; f.ms.push(nuovaMissione()); }
  return f;
}
const lv = id => S.up[id] || 0;
const unlockedStrain = s => S.unl.includes(s.id);
const upVisibile = u => S.level >= u.lv;
const upCost = u => Math.round(u.base * Math.pow(u.k, lv(u.id)));
const growMul = () => (1 + 0.25 * lv('lampade')) * (1 + bonus('grow'));
const thirst = () => (lv('irrigazione') >= 3 ? 0 : 0.05 / [1, 1.6, 2.5][lv('irrigazione')]);
const capNow = () => cap(lv('barattoli'));
const nextPotLv = () => POT_LV[S.pots] || 99;
// il "menu": le varietà che hai in barattolo o che stai coltivando. I clienti ordinano solo da qui.
function menu() {
  const set = new Set();
  S.unl.forEach(id => { if ((S.stock[id] || 0) >= 1 || (lv('magazziniere') && (S.mag[id] || 0) >= 1)) set.add(id); });
  S.plants.forEach((p, i) => { if (p && i < S.pots) set.add(p.s); });
  if (!set.size) set.add('kush');
  return [...set].map(id => SM[id]);
}
function spend(c) { if (S.money < c) return false; S.money -= c; return true; }
function earn(v) { v = Math.round(v); S.money += v; S.total += v; prog('guadagna', v); return v; }
function addXP(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++;
    const sb = sbloccaLivello(S.level);
    annuncia('LIVELLO ' + S.level, sb.length ? 'Sbloccato: ' + sb.join(' · ') : 'Nuove missioni in arrivo');
    SFX.level(); vibra([30, 40, 30]); scossa(0.8); renderNav();
    if (S.level === 2) { while (S.ms.length < 3) S.ms.push(nuovaMissione()); }
  }
}

/* ---------- missioni: solo cose che puoi fare adesso ---------- */
const MT = {
  raccogli: m => `Raccogli ${m.need} piante`,
  vendi: m => `Vendi ${m.need}g di ${SM[m.s].n}`,
  servi: m => `Servi ${m.need} clienti`,
  guadagna: m => `Guadagna €${fmt(m.need)}`,
  veloce: m => `Servi ${m.need} clienti al volo`,
  parassiti: m => `Schiaccia ${m.need} parassiti`,
  habitue: m => `Servi ${m.need} habitué`,
  perfetto: m => `Fai ${m.need} raccolti perfetti`,
  snack: m => `Servi ${m.need} snack in Chill Zone`,
  ordini: m => `Consegna ${m.need} ordine grosso`
};
function nuovaMissione() {
  const L = S.level, tipi = ['raccogli', 'servi', 'guadagna', 'vendi'];
  if (L >= 3) tipi.push('veloce', 'habitue');
  if (L >= PEST_LV && S.tut.bug) tipi.push('parassiti');
  if (L >= 3) tipi.push('perfetto');
  if (lv('chill')) tipi.push('snack');
  if (L >= 4 && S.ordFatti) tipi.push('ordini');
  const attivi = S.ms.map(m => m.t), av = tipi.filter(t => !attivi.includes(t));
  const t = pick(av.length ? av : tipi), k = 1 + L * 0.35;
  const m = { t, have: 0, done: false };
  if (t === 'raccogli') m.need = Math.round(3 + L * 1.2);
  if (t === 'servi') m.need = Math.round(4 + L * 1.5);
  if (t === 'guadagna') m.need = Math.round(80 * Math.pow(1.5, L - 1) / 10) * 10;
  if (t === 'vendi') { const mn = menu(); m.s = pick(mn).id; m.need = Math.round((4 + L * 2) * (SM[m.s].i ? 0.8 : 1)); }
  if (t === 'veloce') m.need = 3 + Math.floor(L / 2);
  if (t === 'parassiti') m.need = 3 + Math.floor(L / 3);
  if (t === 'habitue') m.need = 2 + Math.floor(L / 3);
  if (t === 'perfetto') m.need = 2 + Math.floor(L / 3);
  if (t === 'snack') m.need = 3 + Math.floor(L / 3);
  if (t === 'ordini') m.need = 1;
  m.rew = Math.round(40 * Math.pow(1.45, L - 1) * (t === 'guadagna' ? 0.7 : 1));
  m.xp = Math.round(3 + L * 1.5);
  return m;
}
function prog(t, n, s) {
  S.ms.forEach(m => {
    if (m.done || m.t !== t) return; if (t === 'vendi' && m.s !== s) return;
    m.have = Math.min(m.need, m.have + n);
    if (m.have >= m.need) { m.done = true; SFX.up(); toast('Missione completata: ' + MT[m.t](m)); }
  });
}
function riscatta(i) {
  const m = S.ms[i]; if (!m || !m.done) return;
  S.ms.splice(i, 1); earn(m.rew); addXP(m.xp); S.msDone++; coinsFrom(W / 2, H / 2, 8); SFX.coin();
  S.ms.push(nuovaMissione());
}
// le missioni "vendi" di una varietà che non è più nel menu vengono rinnovate
function controllaMissioni() {
  const mn = new Set(menu().map(s => s.id));
  S.ms.forEach((m, i) => { if (m.t === 'vendi' && !m.done && !mn.has(m.s)) S.ms[i] = nuovaMissione(); });
}
