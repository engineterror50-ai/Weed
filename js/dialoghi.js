// CHIACCHIERATE: ogni tanto un habitué vuole parlare con te (💬 sopra la testa). Toccalo e scegli cosa rispondere:
// gentile, scherzoso o sbrigativo. Ognuno reagisce secondo il suo carattere, si ricorda la risposta e tu ti fai una fama.
'use strict';
let chatT = 40, CHAT = null;
const GUSTI_R = { caldo: { g: 1, s: 0, b: -1 }, entusiasta: { g: 1, s: 1, b: -1 }, ironico: { g: 0, s: 1, b: 0 }, timido: { g: 1, s: 0, b: -1 }, brontolone: { g: 0, s: 1, b: 1 }, filosofo: { g: 1, s: 0, b: -1 } };
const REAZ = { 1: ['Ecco perché vengo sempre qui.', 'Mi hai fatto la giornata, davvero.', 'Sei proprio una bella persona.', 'Ahah, ti adoro!'], 0: ['Mh, ok.', 'Va bene, dai.', 'Sì, forse hai ragione.'], '-1': ['Ah. Va bene...', 'Ok, scusa se ti ho disturbato.', 'Pensavo fossi più simpatico.'] };
function temaChat(c) {
  const r = c.reg, vi = r.vita && VM[r.vita.id], gos = pettegolezzo(c), T = [];
  if (vi) T.push({ q: `Sai, sto provando a ${vi.n}. Secondo te ce la faccio?`, o: [['g', 'Certo che ce la fai, faccio il tifo per te!'], ['s', 'Se io faccio crescere queste piante, tu puoi tutto.'], ['b', 'Vedremo. Intanto, cosa ti do?']] });
  if (c.u < -0.15) T.push({ q: 'Giornata storta. Va tutto storto oggi.', o: [['g', 'Mi dispiace. Vuoi un grammo offerto dalla casa?', 1], ['s', 'Almeno qui il gatto ti giudica gratis.'], ['b', 'Capita a tutti.']] });
  if (gos) T.push({ q: gos + ' Tu che ne pensi?', o: [['g', 'Sono contento per loro, davvero.'], ['s', 'Vedrai che finisce sulla Gazzetta.'], ['b', 'Non mi impiccio dei fatti altrui.']] });
  if (r.aff > 45) T.push({ q: 'Sai che questo negozio è il mio posto preferito?', o: [['g', 'Grazie, mi fa un piacere enorme.'], ['s', 'Lo dici a tutti i negozi, ammettilo.'], ['b', 'Grazie. Altro?']] });
  T.push({ q: 'Ma tu come hai iniziato con le piante?', o: [['g', 'Da mia nonna, sul balcone. Mi manca tanto.'], ['s', 'Per sbaglio: un seme finito nella tasca del cappotto.'], ['b', 'Lunga storia. Un\'altra volta.']] });
  T.push({ q: 'Non so cosa prendere stasera. Mi consigli tu?', cons: 1, o: S.unl.slice(-3).map(id => ['c', 'Prova il ' + SM[id].n + '.', 0, id]) });
  return pick(T);
}
function stepChat(dt) {
  custs.forEach(c => { if (c.talk > 0) { c.talk -= dt; if (c.talk <= 0) c.talk = 0; } });
  chatT -= dt; if (chatT > 0 || CHAT || DLG) return; chatT = rnd(45, 80);
  const pres = custs.filter(c => c.reg && c.reg.v >= 1 && (c.state === 'q' || c.state === 'chill') && (c.room || 'negozio') === S.room && !c.story);
  if (pres.length) { const c = pick(pres); c.talk = 22; SFX.tap(); } else chatT = 6;
}
function apriChat(c) {
  if (!c.reg) return; c.talk = 0; const t = temaChat(c); CHAT = { c, t, fase: 0 };
  const el = $('#storia'); el.classList.add('on'); el.querySelector('.sn').textContent = c.name; el.querySelector('.st').textContent = (c.tr || []).map(x => TRATTI[x].n[c.f ? 1 : 0]).join(' · ') + ' · ' + STILE_N[stileDi(c)];
  const cv2 = $('#storia canvas'), x = cv2.getContext('2d'); cv2.width = 32; cv2.height = 36; const old = g; g = x; g.fillStyle = '#2a1a44'; g.fillRect(0, 0, 32, 36); drawPerson(16, 40, c.look, { dir: 1, mood: c.u, talk: true }); g = old;
  el.querySelector('.tx').textContent = t.q; el.querySelector('.bt').innerHTML = t.o.map((o, i) => `<button data-d="chat" data-i="${i}">${esc(o[1])}</button>`).join('');
}
function rispondi(i) {
  const { c, t } = CHAT, o = t.o[i], r = c.reg, st = stileDi(c); let sc;
  if (o[0] === 'c') { const s = SM[o[3]]; sc = r.fav === s.id || (r.fv && r.fv[s.id] > 1) ? 1 : Math.random() < 0.5 ? 1 : 0; if (c.state === 'q') { c.s = s.id; renderBub(c); } }
  else sc = GUSTI_R[st][o[0]];
  if (o[2]) { const id = c.s || 'kush'; if ((S.stock[id] || 0) >= 1) { S.stock[id] -= 1; sc = 1; r.aff = clamp(r.aff + 6, -50, 100); } }
  r.aff = clamp(r.aff + 8 * sc + 2, -50, 100); c.u = clamp(c.u + 0.15 * sc, -1, 1); memo(r, 'chiacchierata', o[1]);
  S.rep = S.rep || { g: 0, s: 0, b: 0 }; if (o[0] !== 'c') S.rep[o[0]]++;
  c.emote = sc > 0 ? 'heart' : sc < 0 ? 'angry' : ''; c.emT = 2; addXP(1);
  const el = $('#storia'); el.querySelector('.tx').textContent = '«' + o[1] + '»  —  ' + pick(REAZ[sc]).replace('simpatico', S.rep.b > S.rep.g ? 'simpatico' : 'gentile');
  el.querySelector('.bt').innerHTML = '<button data-d="chatfine">CONTINUA</button>'; SFX[sc > 0 ? 'up' : sc < 0 ? 'err' : 'tap']();
}
function chiudiChat() { CHAT = null; $('#storia').classList.remove('on'); }
$('#storia').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (!b || !CHAT) return; if (b.dataset.d === 'chat') rispondi(+b.dataset.i); else if (b.dataset.d === 'chatfine') chiudiChat(); });
function famaHTML() { const r = S.rep || { g: 0, s: 0, b: 0 }, tot = r.g + r.s + r.b; if (!tot) return ''; const top = r.g >= r.s && r.g >= r.b ? 'gentile' : r.s >= r.b ? 'simpatico' : 'sbrigativo'; return `<p class="note">La tua fama nel quartiere: <b>${top}</b> (gentile ${r.g} · scherzoso ${r.s} · sbrigativo ${r.b})</p>`; }
