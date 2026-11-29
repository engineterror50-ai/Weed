// Stato e salvataggio, economia, progressione e missioni.
'use strict';
const KEY = 'erbavoglio_v2';
function fresh() {
  return {
    money: 40, level: 1, xp: 0, rating: 4.2, pots: 3, sel: 'kush', unl: ['kush'], stock: { kush: 6 },
    up: {}, plants: Array.from({ length: 10 }, (_, i) => (i < 3 ? { s: 'kush', g: [0.7, 0.4, 0.1][i], w: 0.8, bug: 0, q: 1 } : null)),
    ms: [], msDone: 0, served: 0, harvested: 0, total: 0, regs: [], rel: {}, vu: {}, tut: {}, room: 'serra', music: true, t: Date.now(), pt: 0
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !Array.isArray(S.plants)) S = fresh(); else { const f = fresh(); S = Object.assign(f, S); }
function save() { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const lv = id => S.up[id] || 0;
const unlockedStrain = s => S.unl.includes(s.id);
const upVisibile = u => S.level >= u.lv;
const upCost = u => Math.round(u.base * Math.pow(u.k, lv(u.id)));
const growMul = () => 1 + 0.25 * lv('lampade');
const thirst = () => (lv('irrigazione') >= 3 ? 0 : 0.05 / [1, 1.6, 2.5][lv('irrigazione')]);
const capNow = () => cap(lv('barattoli'));
const nextPotLv = () => POT_LV[S.pots] || 99;
// il "menu": le varietà che hai in barattolo o che stai coltivando. I clienti ordinano solo da qui.
function menu() {
  const set = new Set();
  S.unl.forEach(id => { if ((S.stock[id] || 0) >= 1) set.add(id); });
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
    SFX.level(); vibra([30, 40, 30]);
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
  habitue: m => `Servi ${m.need} habitué`
};
function nuovaMissione() {
  const L = S.level, tipi = ['raccogli', 'servi', 'guadagna', 'vendi'];
  if (L >= 3) tipi.push('veloce', 'habitue');
  if (L >= PEST_LV && S.tut.bug) tipi.push('parassiti');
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
