// EVENTI DEL QUARTIERE (dal livello 3) e ORDINI GROSSI (dal livello 3).
// Gli eventi spezzano la routine: festa di strada, blackout, controllo dei vigili, influencer, mercatino.
// Gli ordini grossi sono contratti a tempo: tanti grammi di una varietà che hai, per un bel premio.
'use strict';
const EVENTI = {
  festa: { lv: 3, n: 'Festa di strada', d: 'Arrivano clienti a ondate e le mance sono doppie', dur: 60, ic: '🎉' },
  influencer: { lv: 4, n: "Passa un'influencer", d: 'Servila al volo: se è contenta, il negozio diventa virale', dur: 45, ic: '📸' },
  blackout: { lv: 4, n: 'Blackout in serra!', d: 'Le lampade sono spente: tocca il quadro elettrico in serra', dur: 50, ic: '⚡' },
  vigili: { lv: 5, n: 'Controllo dei vigili', d: 'Servi 3 clienti senza far arrabbiare nessuno', dur: 45, ic: '👮' },
  mercatino: { lv: 6, n: 'Mercatino della domenica', d: 'Tutto si vende il 25% in più', dur: 60, ic: '🧺' }
};
let evT = 120;
const evOn = k => S.ev && S.ev.k === k;
function iniziaEvento(k) {
  const E = EVENTI[k]; S.ev = { k, t: E.dur, max: E.dur, ok: 0, ko: 0 };
  annuncia(E.ic + ' ' + E.n.toUpperCase(), E.d); SFX.up(); scossa(0.3);
  if (k === 'influencer') { const c = nuovoCliente(); c.vip = 'influencer'; c.name = 'Kiki'; c.look = { sk: '#f6d5b8', hc: '#ff6fcf', hs: 1, sh: '#ffd84a', pa: '#ff4fd8', sc: '#f4f4f4', acc: 'sole', ac: '#fff', jk: '', tall: 0 }; c.patMax = c.pat = 22; renderBub(c); c.el.querySelector('div').insertAdjacentHTML('afterbegin', '📸 '); }
  notizia('evento', null, null, k);
}
function fineEvento(vinto) {
  const k = S.ev.k, E = EVENTI[k]; S.ev = null; evT = rnd(110, 200);
  if (k === 'blackout' && !vinto) toast('Il blackout è finito da solo: le piante hanno perso tempo');
  if (k === 'vigili') { if (vinto) { const b = 60 * S.level; earn(b); S.rating = Math.min(5, S.rating + 0.2); annuncia('CONTROLLO SUPERATO', 'Tutto in regola · +€' + fmt(b)); } else { const m = 30 * S.level; S.money = Math.max(0, S.money - m); S.rating = Math.max(1, S.rating - 0.2); annuncia('MULTA', 'Qualcuno se n\'è andato arrabbiato · −€' + fmt(m)); } }
}
function stepEventi(dt) {
  if (S.level < 3) return;
  if (!S.ev) { evT -= dt; if (evT <= 0) { const ks = Object.keys(EVENTI).filter(k => S.level >= EVENTI[k].lv); iniziaEvento(pick(ks)); } }
  else { S.ev.t -= dt; if (evOn('vigili') && S.ev.ok >= 3) fineEvento(true); else if (S.ev && S.ev.t <= 0) fineEvento(evOn('vigili') ? S.ev.ko === 0 && S.ev.ok >= 3 : false); }
  const e = $('#evento'); if (S.ev) { const E = EVENTI[S.ev.k]; e.classList.add('on'); e.querySelector('b').textContent = E.ic + ' ' + E.n + (evOn('vigili') ? ` (${S.ev.ok}/3)` : ''); e.querySelector('small').textContent = E.d; e.querySelector('i').style.width = (S.ev.t / S.ev.max) * 100 + '%'; } else e.classList.remove('on');
}
// effetti degli eventi sul resto del gioco
const evFlusso = () => (evOn('festa') ? 2.2 : evOn('mercatino') ? 1.4 : S.virale > S.pt ? 2 : 1);
const evMancia = () => (evOn('festa') ? 2 : 1);
const evPrezzo = () => (evOn('mercatino') ? 1.25 : 1);
const evLuce = () => !evOn('blackout');
function evVendita(c, fast) { if (evOn('vigili')) S.ev.ok++; if (c.vip === 'influencer') { if (fast) { S.virale = S.pt + 60; annuncia('VIRALE!', 'Kiki ha postato il negozio: clienti doppi per un minuto'); notizia('virale'); } else toast('Kiki non è rimasta impressionata...'); } }
function evArrabbiato() { if (evOn('vigili')) S.ev.ko++; }
// il quadro elettrico in serra (si tocca durante il blackout)
const QUADRO = { x: 48, y: 30 };
function drawQuadro(T) { const { x, y } = QUADRO, b = evOn('blackout'); R_(x - 8, y - 10, 16, 20, '#55556a'); R_(x - 7, y - 9, 14, 18, '#6a6a80'); R_(x - 4, y - 6, 8, 4, '#2a2a36'); P_(x - 2, y - 5, b && Math.sin(T * 12) > 0 ? '#ff3b3b' : '#5dff9b'); R_(x - 3, y + 1, 2, 5, '#2a2a36'); R_(x + 1, y + 1, 2, 5, b ? '#2a2a36' : '#ffd84a'); if (b) { drawIcon('angry', x - 3, y - 20 + Math.round(Math.sin(T * 8))); } }
function quadroHit(ax, ay) { return evOn('blackout') && Math.abs(ax - QUADRO.x) < 12 && Math.abs(ay - QUADRO.y) < 14; }
function riparaQuadro() { SFX.up(); burst(QUADRO.x, QUADRO.y, ['#ffffff', '#3ee9ff', '#ffd84a'], 18, 40, 30, 0.6); scossa(0.3); toast('Luce tornata!'); fineEvento(true); }

/* ---------- ordini grossi ---------- */
const CLIENTI_ORD = [
  { n: 'Ristorante «Da Gino»', d: 'per le tisane della casa' }, { n: 'La band «I Fumogeni»', d: 'per il tour estivo' }, { n: 'Hotel Luna Rossa', d: 'per il centro benessere' },
  { n: 'Festival Verde', d: 'per lo stand del festival' }, { n: 'Il circolo degli scacchi', d: 'per la serata del torneo' }, { n: 'Agriturismo Le Querce', d: 'per il weekend dei clienti' }
];
const scorteTot = id => (S.stock[id] || 0) + (S.mag[id] || 0);
function nuovoOrdine() {
  const coltiv = S.unl.filter(id => S.plants.some((p, i) => p && i < S.pots && p.s === id) || scorteTot(id) > 5);
  const s = SM[pick(coltiv.length ? coltiv : S.unl)], capT = capNow() + (magAperto() ? capMag() : 0);
  const g = Math.round(clamp(15 + S.level * 4 + rnd(-5, 10), 12, capT * 0.8));
  // a volte è una coppia del quartiere che si sposa
  const cp = Object.entries(S.rel).find(([k, R0]) => R0.cp && !R0.sposi && Math.random() < 0.5);
  let chi = pick(CLIENTI_ORD); if (cp) { const [a, b] = cp[0].split('|').map(regDi); if (a && b) { chi = { n: `Matrimonio di ${a.n} e ${b.n}`, d: 'per la festa di nozze', cp: cp[0] }; } }
  return { id: uid(), chi: chi.n, d: chi.d, cp: chi.cp, s: s.id, g, t: Math.round(150 + g * 2.5), rew: Math.round(g * s.p * 2.6), xp: 6 + S.level };
}
let ordT = 5;
function stepOrdini(dt) {
  if (S.level < 3) return; S.ord = S.ord || { off: [], att: null };
  ordT -= dt; if (ordT <= 0) { ordT = rnd(70, 120); if (S.ord.off.length < 3) { S.ord.off.push(nuovoOrdine()); toast('📋 Nuova proposta di ordine grosso'); } }
  const a = S.ord.att; if (a) { a.t -= dt; if (a.t <= 0) { S.ord.att = null; S.rating = Math.max(1, S.rating - 0.15); annuncia('ORDINE SCADUTO', a.chi + ' è rimasto deluso'); } }
  const e = $('#ordine'); if (a) { e.style.display = 'block'; const h = Math.floor(scorteTot(a.s)); e.innerHTML = `📦 ${esc(a.chi)}: ${h}/${a.g}g ${esc(SM[a.s].n.split(' ')[0])} · ${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')}${h >= a.g ? ' · <b>CONSEGNA!</b>' : ''}`; e.classList.toggle('pronto', h >= a.g); } else e.style.display = 'none';
}
function accettaOrdine(id) { const o = S.ord.off.find(x => x.id === id); if (!o || S.ord.att) return; S.ord.off = S.ord.off.filter(x => x !== o); S.ord.att = o; SFX.up(); toast(`Accettato: ${o.g}g di ${SM[o.s].n} per ${o.chi}`); }
function consegnaOrdine() {
  const a = S.ord && S.ord.att; if (!a || scorteTot(a.s) < a.g) { SFX.err(); return; }
  let r = a.g; const dm = Math.min(r, S.mag[a.s] || 0); S.mag[a.s] = Math.round(((S.mag[a.s] || 0) - dm) * 10) / 10; r -= dm; S.stock[a.s] = Math.round(((S.stock[a.s] || 0) - r) * 10) / 10;
  earn(a.rew); addXP(a.xp); S.rating = Math.min(5, S.rating + 0.15); coinsFrom(W / 2, H / 2, 10); SFX.level(); scossa(0.5);
  annuncia('ORDINE CONSEGNATO', `${a.chi} · +€${fmt(a.rew)}`); S.ordFatti = (S.ordFatti || 0) + 1; prog('ordini', 1);
  if (a.cp && S.rel[a.cp]) { S.rel[a.cp].sposi = 1; const [x, y] = a.cp.split('|').map(regDi); if (x && y) { notizia('nozze', x, y); postFumo(x, y, 'coppia'); } }
  else notizia('ordine', null, null, a.chi);
  S.ord.att = null;
}
function ordiniHTML() {
  if (S.level < 3) return '<p class="note">Gli ordini grossi arrivano dal livello 3.</p>';
  const o = S.ord || { off: [], att: null }; let h = '<p class="note">Contratti a tempo: tanti grammi di una varietà che hai. Contano barattoli e magazzino insieme.</p>';
  if (o.att) { const a = o.att, have = Math.floor(scorteTot(a.s)); h += `<div class="card req"><div class="ic">📦</div><div class="tx"><h4>${esc(a.chi)}</h4><p>${a.g}g di ${esc(SM[a.s].n)} ${esc(a.d)} · hai ${have}g · ${Math.ceil(a.t)}s</p><div class="pb"><i style="width:${Math.min(100, (have / a.g) * 100)}%"></i></div></div><button class="btn ${have >= a.g ? 'gold' : 'no'}" data-a="consegna">CONSEGNA</button></div>`; }
  h += o.off.map(x => `<div class="card"><div class="ic">📋</div><div class="tx"><h4>${esc(x.chi)}</h4><p>${x.g}g di ${esc(SM[x.s].n)} ${esc(x.d)} · ${Math.round(x.t / 60)} min · €${fmt(x.rew)} + ${x.xp} XP</p></div><button class="btn ${o.att ? 'no' : ''}" data-a="accetta" data-i="${x.id}">ACCETTA</button></div>`).join('');
  if (!o.att && !o.off.length) h += '<p class="note">Nessuna proposta per ora: ne arrivano ogni minuto o due.</p>';
  return h;
}
