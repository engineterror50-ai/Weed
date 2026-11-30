// LO STAFF CON IL CERVELLO: commesso, magazziniere e giardiniere hanno nome, carattere, energia e umore.
// Lavorando si stancano e vanno in pausa; se li tratti bene lavorano meglio; parlano, fanno amicizia, si innamorano.
'use strict';
const RUOLI = { commesso: { n: 'commesso', d: 'al bancone', sh: '#f4f4f4', jk: '#1fbf72' }, magazziniere: { n: 'magazziniere', d: 'in magazzino', sh: '#ff9f43', jk: '' }, giardiniere: { n: 'giardiniere', d: 'in serra', sh: '#7bf1a8', jk: '#2e7d4a' } };
const STAFF_L = {
  stanco: ['Un caffè, ti prego...', 'Ho le gambe di legno.', 'Ancora uno e poi pausa.'],
  felice: ['Che bella giornata di lavoro!', 'Adoro questo posto.', 'Oggi sono una scheggia!'],
  giu: ['Nessuno mi dice mai grazie...', 'Mh. Lavoro e basta.', 'Che giornata lunga.'],
  commesso: ['Avanti il prossimo!', 'Oggi il Kush va a ruba.', 'Ciao bella gente!'],
  magazziniere: ['Casse, casse, casse...', 'Questo scaffale è perfetto. Come me.', 'Chi ha spostato il muletto?'],
  giardiniere: ['Ciao piantina, come stai oggi?', 'Questa cima è un capolavoro.', 'Odio i ragnetti rossi.'],
  amore: ['Stasera esco con {X}...', 'Hai visto {X}? È passat{x} oggi?', 'Penso sempre a {X}. Non dirlo a nessuno.']
};
function staffDi(role) {
  if (!lv(role)) return null; S.staff = S.staff || {}; let s = S.staff[role];
  if (!s) { const f = Math.random() < 0.5 ? 1 : 0, used = new Set(S.regs.map(r => r.n).concat(Object.values(S.staff).map(x => x.n))), pool = (f ? NOMI_F : NOMI_M).filter(n => !used.has(n));
    const tr = []; while (tr.length < 2) { const t = pick(TRK); if (!tr.includes(t) && !(t === 'timido' && tr.includes('chiacchierone')) && !(t === 'chiacchierone' && tr.includes('timido'))) tr.push(t); }
    const look = makeLook(f); look.sh = RUOLI[role].sh; look.jk = RUOLI[role].jk; look.acc = role === 'commesso' ? look.acc : 'cappellino'; look.ac = role === 'giardiniere' ? '#2fbf6a' : role === 'magazziniere' ? '#ffd84a' : look.ac;
    s = S.staff[role] = { id: 'sf_' + role, role, n: pick(pool.length ? pool : f ? NOMI_F : NOMI_M), f, tr, look, en: 1, mor: 0.65, paga: 0, pausa: 0, az: 0, lineT: rnd(15, 30), compT: 0, amico: null, amore: null };
    toast(`👋 ${s.n} è ${f ? 'la nuova' : 'il nuovo'} ${RUOLI[role].n}`); }
  return s;
}
const staffEff = role => { const s = staffDi(role); if (!s) return 1; if (s.pausa > 0) return 0.05; return (0.55 + 0.45 * s.en) * (0.75 + 0.5 * s.mor); };
function staffLavora(role) { const s = staffDi(role); if (!s) return; s.az++; s.en = Math.max(0, s.en - 0.03 * (1.2 - pers(s).ene * 0.5)); if (s.en < 0.15 && s.pausa <= 0) { s.pausa = 25; toast(`☕ ${s.n} va in pausa`); } }
const staffPos = s => (s.role === 'commesso' ? ['negozio', NL.cx0 + 26, NL.fy - 14] : s.role === 'magazziniere' ? ['magazzino', MW.x, ML.sy - 30] : ['serra', GD.x, SL[0].y - 16]);
function staffDice(s, t) { if (!s) return; const [room, x, y] = staffPos(s); if (room === S.room) ft(x - 20, y, t, s.mor > 0.5 ? 'g' : ''); }
function stepStaff(dt) {
  Object.keys(RUOLI).forEach(role => {
    const s = staffDi(role); if (!s) return;
    if (s.pausa > 0) { s.pausa -= dt; s.en = Math.min(1, s.en + dt * 0.035); if (s.pausa <= 0) staffDice(s, 'Eccomi, si riparte!'); }
    else s.en = Math.min(1, s.en + dt * 0.003);
    s.mor += ((0.55 + 0.05 * s.paga) - s.mor) * dt * 0.004; s.compT = Math.max(0, s.compT - dt);
    s.lineT -= dt; if (s.lineT <= 0) { s.lineT = rnd(25, 55); const am = s.amore && regDi(s.amore); const k = am && Math.random() < 0.4 ? 'amore' : s.en < 0.3 ? 'stanco' : s.mor > 0.75 ? 'felice' : s.mor < 0.35 ? 'giu' : role; staffDice(s, pick(STAFF_L[k]).replace('{X}', am ? am.n : '').replace(/\{x\}/g, am && am.f ? 'a' : 'o')); }
  });
}
// lo staff fa amicizia (e a volte si innamora) di qualche habitué: succede nel quartiere, fuori scena
function staffQuartiere() {
  const ss = Object.values(S.staff || {}).filter(s => lv(s.role)); if (!ss.length || Math.random() > 0.12) return;
  const s = pick(ss), rs = S.regs.filter(r => r.v >= 3); if (!rs.length) return;
  if (!s.amico) { const r = pick(rs); s.amico = r.id; notizia('staffamico', { id: s.id, n: s.n }, r); }
  else if (!s.amore && Math.random() < 0.35) { const r = regDi(s.amico); if (r && !coppiaDi(r)) { s.amore = r.id; notizia('staffamore', { id: s.id, n: s.n }, r); postFumo(r, { look: s.look, n: s.n }, 'coppia'); } }
}
function staffAzione(role, a) {
  const s = staffDi(role); if (!s) return;
  if (a === 'complimenta') { if (s.compT > 0) { toast(s.n + ' ha già avuto i complimenti, aspetta un po\''); return; } s.mor = Math.min(1, s.mor + 0.15); s.compT = 60; SFX.up(); toast(`${s.n}: «${pick(['Grazie capo!', 'Mi fai arrossire!', 'Così si lavora meglio!'])}»`); }
  if (a === 'pausa') { if (s.pausa > 0) return; s.pausa = 15; toast(`☕ ${s.n} si prende una pausa`); }
  if (a === 'aumento') { const c = staffAumento(s); if (!spend(c)) { SFX.err(); toast('Servono €' + fmt(c)); return; } s.paga++; s.mor = Math.min(1, s.mor + 0.25); SFX.level(); annuncia('AUMENTO!', `${s.n} è al settimo cielo`); }
}
const staffAumento = s => Math.round(150 * S.level * Math.pow(1.6, s.paga));
function staffHTML() {
  const ss = Object.keys(RUOLI).map(staffDi).filter(Boolean);
  if (!ss.length) return '<p class="note">Ancora nessun dipendente. Il commesso, il magazziniere e il giardiniere si assumono da Potenzia.</p>';
  return '<p class="note">Lo staff si stanca lavorando e va in pausa da solo. Se lo tratti bene lavora più veloce.</p>' + ss.map(s => { const am = s.amore && regDi(s.amore), ami = s.amico && regDi(s.amico);
    return `<div class="card"><div class="ic">${s.pausa > 0 ? '☕' : s.mor > 0.7 ? '😄' : s.mor > 0.45 ? '🙂' : '😐'}</div><div class="tx"><h4>${esc(s.n)} <small>${RUOLI[s.role].n} ${RUOLI[s.role].d} · ${s.tr.map(t => TRATTI[t].n[s.f ? 1 : 0]).join(' · ')}</small></h4>
    <p>Energia</p><div class="pb"><i style="width:${Math.round(s.en * 10) * 10}%;background:#3ee9ff"></i></div><p>Umore</p><div class="pb"><i style="width:${Math.round(s.mor * 10) * 10}%;background:#ff4fd8"></i></div>
    <p>${s.az} lavori fatti · rende al ${Math.round(staffEff(s.role) * 10) * 10}%${am ? ' · 💘 ' + esc(am.n) : ami ? ' · ♥ amic' + (s.f ? 'a' : 'o') + ' di ' + esc(ami.n) : ''}</p>${s.role !== 'giardiniere' && s.pens ? `<p>🧠 ${esc(s.pens)}${s.st ? ` · proposte ${s.st.prop} (${s.st.ok} accettate) · +${s.st.extra}g extra` : ''}</p>` : ''}${s.role === 'giardiniere' && GD.pn ? `<p>🧠 ${esc(GD.pn.perche)}${GD.pn.lista.length ? ' · Mancano: ' + esc(GD.pn.lista.join(', ')) : ''}</p>` : ''}</div>
    <div class="lcol2"><button class="btn sm" data-a="st" data-r="${s.role}" data-k="complimenta">👏</button><button class="btn sm" data-a="st" data-r="${s.role}" data-k="pausa">☕</button><button class="btn sm gold" data-a="st" data-r="${s.role}" data-k="aumento">€${fmt(staffAumento(s))}</button></div></div>`; }).join('');
}
