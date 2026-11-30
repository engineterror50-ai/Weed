// IL QUARTIERE VIVE DA SOLO: vite personali che vanno avanti a ogni visita, amicizie, amori e litigi anche fuori scena,
// la Gazzetta della Foglia (esce ogni giorno di gioco con le notizie vere) e Fumo, il social del quartiere.
'use strict';
/* ---------- notizie ---------- */
function notizia(k, a, b, x) { S.news.push({ k, a: a && a.id, an: a && (a.n || a.name), b: b && b.id, bn: b && (b.n || b.name), x: x || '', pt: S.pt }); while (S.news.length > 80) S.news.shift(); }
const regDi = id => S.regs.find(r => r.id === id);

/* ---------- vite personali: ognuno ha un progetto, a ogni visita va avanti, poi ne inizia un altro ---------- */
const VITE = [
  { id: 'chitarra', n: 'imparare la chitarra', st: ['Ho comprato una chitarra usata. Suona malissimo, come me.', 'So fare tre accordi! Tre!', 'Ho suonato davanti ai miei amici. Nessuno è scappato.', 'Stasera suono al bar sotto casa. Tremo.'], fine: 'ha suonato la prima volta in pubblico', tit: 'Nasce una stella della chitarra' },
  { id: 'lavoro', n: 'cercare un lavoro nuovo', st: ['Ho mollato quel lavoro. Ora cerco qualcosa che mi piaccia.', 'Ho fatto un colloquio. Ho parlato troppo, come sempre.', 'Mi hanno richiamat{o} per il secondo colloquio!', 'Lunedì comincio. Lavoro nuovo, vita nuova.'], fine: 'ha trovato un lavoro nuovo', tit: 'Lavoro nuovo, vita nuova' },
  { id: 'maratona', n: 'preparare la maratona', st: ['Ho deciso: corro la maratona. Per ora corro fino al frigo.', 'Oggi 10 chilometri! Le gambe non mi parlano più.', 'Manca poco alla gara, non dormo la notte.', 'Ho finito la maratona! Ultim{o}, ma l\'ho finita!'], fine: 'ha finito la maratona', tit: 'Quartiere in festa per il maratoneta' },
  { id: 'cane', n: 'adottare un cane', st: ['Voglio adottare un cane. Sto guardando i canili.', 'Ho conosciuto un cagnolino zoppo. Mi ha guardat{o} e basta, ho deciso.', 'Si chiama Polpetta. Ha mangiato un divano.', 'Polpetta ora dorme nel mio letto. Io sul divano. Quello rimasto.'], fine: 'ha adottato il cane Polpetta', tit: 'Benvenuta Polpetta' },
  { id: 'libro', n: 'scrivere un libro', st: ['Sto scrivendo un libro. Per ora ho il titolo.', 'Capitolo tre! Il protagonista ti somiglia, sai?', 'Ho mandato il manoscritto a una casa editrice.', 'Mi pubblicano il libro! Non ci credo ancora.'], fine: 'pubblicherà il suo primo libro', tit: 'Un libro nato nel quartiere' },
  { id: 'pasticceria', n: 'aprire una pasticceria', st: ['Sogno di aprire una pasticceria. Faccio dolci ogni sera.', 'Ho trovato un locale piccolo piccolo, a due passi da qui.', 'Sto imbiancando le pareti. Ho più vernice addosso che sul muro.', 'Inauguro sabato! Cornetti gratis per tutti.'], fine: 'ha aperto la sua pasticceria', tit: 'Apre la pasticceria del quartiere' },
  { id: 'esame', n: 'prendere la patente', st: ['Sto prendendo la patente. A quarant\'anni, sì.', 'Ho fatto la prima guida. Ho salutato un palo.', 'Teoria passata! Ora la pratica...', 'PATENTE PRESA! Attenti a voi, sto arrivando.'], fine: 'ha preso la patente', tit: 'Strade più pericolose da oggi' },
  { id: 'orto', n: 'fare un orto sul balcone', st: ['Ho piantato pomodori sul balcone. Per ora sono bastoncini.', 'Spuntano le prime foglie! Le fotografo ogni mattina.', 'Un piccione mi ha rubato un pomodoro. È guerra.', 'Ho fatto la prima insalata del mio orto. Sapore di vittoria.'], fine: 'ha raccolto il primo orto', tit: 'Il balcone più verde del quartiere' },
  { id: 'trasloco', n: 'traslocare', st: ['Sto per traslocare. Ho cinquanta scatoloni e nessuna voglia.', 'Ho trovato cose che non vedevo da dieci anni. Anche un panino. Non chiedermi.', 'Ultimo giorno nella casa vecchia. Un po\' di magone.', 'Casa nuova! Ma resto nel quartiere, tranquill{x}.'], fine: 'ha traslocato restando nel quartiere', tit: 'Trasloco riuscito (quasi)' },
  { id: 'band', n: 'mettere su una band', st: ['Sto mettendo su una band. Cerchiamo un batterista.', 'Abbiamo trovato il batterista! È il mio vicino di casa, il più rumoroso.', 'Prove ogni sera. I vicini ci odiano.', 'Primo concerto! Eravamo più noi sul palco che il pubblico. Bellissimo.'], fine: 'ha fatto il primo concerto con la band', tit: 'Il quartiere ha una band' },
  { id: 'lingua', n: 'imparare il giapponese', st: ['Studio giapponese. So dire "ciao" e "gatto".', 'Ho guardato un film senza sottotitoli. Ho capito... il titolo.', 'Ho prenotato il viaggio in Giappone!', 'Tornat{o} dal Giappone. Ti ho portato un portachiavi a forma di sushi.'], fine: 'è stat{o} in Giappone', tit: 'Dal quartiere al Giappone' },
  { id: 'nonno', n: 'diventare nonno', st: ['Mia figlia aspetta un bambino! Divento nonn{o}!', 'Sto già comprando giocattoli. Troppi giocattoli.', 'Manca poco... non dormo più.', 'È nata! Si chiama Luna. Ho pianto tutto il giorno.'], fine: 'è diventat{o} nonn{o}', tit: 'Fiocco rosa nel quartiere' }
];
const VM = {}; VITE.forEach(v => (VM[v.id] = v));
// il traguardo con il genere giusto di chi l'ha raggiunto
const fineDi = (id, chi) => { const v = VM[id], r = typeof chi === 'string' ? regDi(chi) : chi; return v ? v.fine.replace(/\{o\}/g, r && r.f ? 'a' : 'o') : ''; };
function vitaNuova(r) { const fatte = r.vf || []; const pool = VITE.filter(v => !fatte.includes(v.id)); r.vita = pool.length ? { id: pick(pool).id, s: 0 } : null; }
// all'arrivo: se ha una vita in corso, a volte racconta il passo successivo (ritorna true se ha parlato)
function vitaArrivo(c) {
  const r = c.reg; if (!r || r.v < 2) return false;
  if (!r.vita && (!r.vfT || S.pt - r.vfT > 120) && Math.random() < 0.5) vitaNuova(r);
  if (!r.vita || Math.random() > 0.6) return false;
  const v = VM[r.vita.id]; if (!v) { r.vita = null; return false; }
  say(c, v.st[r.vita.s].replace(/\{o\}/g, gO(c)).replace(/\{x\}/g, gO(c)), 2, 6); r.vita.s++;
  if (r.vita.s >= v.st.length) { (r.vf = r.vf || []).push(v.id); r.vfT = S.pt; notizia('vita', r, null, v.id); memo(r, 'vita', fineDi(v.id, r)); r.vita = null; postFumo(r, null, 'vita', v.id); setTimeout(() => ft(c.x - 30, c.y - 56, c.name + ' ' + fineDi(v.id, r) + '!', 'p'), 2500); r.aff = clamp(r.aff + 5, -50, 100); }
  return true;
}

/* ---------- relazioni fuori scena: ogni tanto due habitué si incontrano in giro ---------- */
let quartT = 15;
function stepQuartiere(dt) {
  quartT -= dt; if (quartT > 0) return; quartT = rnd(7, 13); staffQuartiere();
  const rs = S.regs.filter(r => r.v >= 1); if (rs.length < 2) return;
  // di solito si rincontra chi si conosce già; a volte nasce una conoscenza nuova (meglio se con interessi in comune)
  let a, b; const noti = Object.entries(S.rel).filter(([k, R0]) => R0.n > 0 && k.split('|').every(id => regDi(id)));
  if (noti.length && Math.random() < 0.65) { const [k] = pick(noti); [a, b] = k.split('|').map(regDi); }
  else { a = pick(rs); const pool = rs.filter(x => x !== a), sim = pool.filter(x => interessi(x).some(i => interessi(a).includes(i))); b = pick(sim.length && Math.random() < 0.7 ? sim : pool); }
  if (!a || !b) return; const k = relK(a.id, b.id), R0 = S.rel[k] || (S.rel[k] = { a: 0, n: 0 }), prev = relLabel(R0);
  if (R0.lit && Math.random() < 0.45) { R0.lit = 0; R0.a = clamp(R0.a + 25, -60, 100); notizia('pace', a, b); memo(a, 'pace', b.n); memo(b, 'pace', a.n); return; }
  if (R0.cp) { if (Math.random() < 0.3) postFumo(a, b, 'coppia'); return; }
  if (R0.a >= 45 && !R0.lit && Math.random() < 0.08) { R0.lit = 1; R0.a = clamp(R0.a - 30, -60, 100); notizia('litigio', a, b, pick(['una partita a carte', 'un debito di cinque euro', 'chi ha finito le patatine', 'una canzone', 'il parcheggio'])); memo(a, 'rivale', b.n); memo(b, 'rivale', a.n); return; }
  R0.n++; R0.a = clamp(R0.a + 13 * compat(a, b) * rnd(0.5, 1.4) - 4, -60, 100);
  const now = relLabel(R0);
  if (now !== prev && now !== 'conoscenti') { notizia(now === 'antipatici' ? 'antipatia' : 'amici', a, b); memo(a, now === 'antipatici' ? 'rivale' : 'amico', b.n); memo(b, now === 'antipatici' ? 'rivale' : 'amico', a.n); if (now !== 'antipatici' && Math.random() < 0.5) postFumo(a, b, 'amici'); }
  if (R0.a >= 70 && !R0.cp && !coppiaDi(a) && !coppiaDi(b) && Math.random() < 0.25) { R0.cp = 1; notizia('coppia', a, b); memo(a, 'coppia', b.n); memo(b, 'coppia', a.n); postFumo(a, b, 'coppia'); }
}
const coppiaDi = r => Object.entries(S.rel).some(([k, R0]) => R0.cp && k.split('|').includes(r.id));
// cosa racconta di una notizia chi la conosce
const NOT_T = {
  amici: n => `Hai saputo? ${n.an} e ${n.bn} sono diventati amici.`, coppia: n => `Lo sai che ${n.an} e ${n.bn} stanno insieme? Che carini!`, litigio: n => `${n.an} e ${n.bn} hanno litigato per ${n.x}. Assurdo.`,
  pace: n => `${n.an} e ${n.bn} hanno fatto pace, finalmente.`, vita: n => `Hai sentito di ${n.an}? ${maiusc(fineDi(n.x, n.a))}!`, antipatia: n => `${n.an} e ${n.bn} non si sopportano proprio.`,
  segreto: n => `Hai letto? Pare che ${n.an} ${n.x}. Che figura...`,
  storia: n => `Hai sentito di ${n.an}? Una storia incredibile, l'ha scritta pure la Gazzetta.`
};
function pettegolezzo(c) { const rec = S.news.filter(n => S.pt - n.pt < 500 && n.a !== c.id && n.b !== c.id && NOT_T[n.k]); if (!rec.length) return null; const n = pick(rec); return NOT_T[n.k](n); }

/* ---------- la Gazzetta della Foglia ---------- */
const PESO = { segreto: 5, crisi: 2, staffamore: 6, staffamico: 2, nozze: 7, virale: 5, evento: 3, ordine: 2, coppia: 6, storia: 6, vita: 5, litigio: 4, amici: 3, pace: 3, antipatia: 2 };
const TIT = {
  coppia: n => [`Amore in Chill Zone: ${n.an} e ${n.bn} fanno coppia`, `I due si sono conosciuti in fila al bancone. «È stato un colpo di fulmine tra un Kush e un Mango», raccontano gli amici.`],
  vita: n => [VM[n.x] ? VM[n.x].tit : 'Grande notizia', `${n.an} ${fineDi(n.x, n.a)}. «Non ce l'avrei fatta senza il negozio sotto casa», giura.`],
  litigio: n => [`Lite tra ${n.an} e ${n.bn}`, `Il motivo? ${n.x[0].toUpperCase() + n.x.slice(1)}. Testimoni parlano di toni accesi e di un gatto offeso.`],
  amici: n => [`Nuova amicizia: ${n.an} e ${n.bn}`, `Si vedono sempre più spesso in negozio. Chi li conosce dice che ridono tantissimo.`],
  pace: n => [`Pace fatta tra ${n.an} e ${n.bn}`, `Dopo giorni di musi lunghi, una stretta di mano davanti al bancone.`],
  antipatia: n => [`Gelo tra ${n.an} e ${n.bn}`, `Si incrociano in fila e guardano altrove. Il quartiere prende le parti.`],
  storia: n => [`La storia di ${n.an}`, `${n.x}. Tutto il quartiere ne parla.`],
  nozze: n => [`Fiori d'arancio: ${n.an} e ${n.bn} si sono sposati`, `Festa grande, e il negozio ha pensato a tutto. Gli invitati giurano che è stato il matrimonio più rilassato della storia.`],
  evento: n => ({ festa: ['La festa di strada più bella di sempre', 'Musica, bancarelle e una fila lunghissima davanti al negozio.'], blackout: ['Blackout nel quartiere', 'Luci spente per mezz\'ora. Le piante, dicono, non l\'hanno presa bene.'], vigili: ['Controllo a sorpresa al negozio', 'I vigili hanno passato tutto al setaccio. Il negoziante sorride.'], influencer: ['Kiki in città!', 'La famosa influencer è passata dal negozio. Fan in delirio.'], mercatino: ['Il mercatino della domenica', 'Bancarelle, chiacchiere e prezzi da festa.'] }[n.x] || ['Giornata movimentata', 'Ne è successa una al minuto.']),
  staffamico: n => [`${n.an} dello staff e ${n.bn}: nasce un'amicizia`, `Si fermano a chiacchierare dopo ogni turno. «Il negozio è anche questo», dicono.`],
  staffamore: n => [`Amore dietro il bancone: ${n.an} e ${n.bn}`, `Sguardi tra uno scaffale e l'altro, poi la prima uscita. Il quartiere tifa per loro.`],
  lab: n => [`Nasce una nuova varietà: ${n.x}`, `Creata nel laboratorio del negozio. Chi l'ha provata dice che è «una rivoluzione».`],
  segreto: n => [`Indiscrezione: ${n.an} ${n.x}!`, `Lo racconta una fonte vicina al bancone del negozio. Pare che non l'abbia presa bene.`],
  crisi: n => [`${n.an} racconta: «${n.x}»`, `Merito, o colpa, di un consiglio ricevuto al bancone del negozio.`],
  virale: () => ['Il negozio è virale', 'Un video di Kiki ha fatto il giro del web. Da oggi tutti vogliono venire qui.'],
  ordine: n => [`Grande ordine consegnato`, `${n.x} ha ricevuto tutto in tempo. «Professionali e simpatici», commentano.`]
};
const OROSCOPO = ['Ariete: oggi pianta qualcosa di nuovo.', 'Toro: la pazienza paga, come per le cime migliori.', 'Gemelli: due chiacchiere in fila ti cambieranno la giornata.', 'Cancro: resta a casa... o in Chill Zone, che è uguale.', 'Leone: il raccolto perfetto è nelle tue mani.', 'Vergine: annaffia con amore.', 'Bilancia: dividi lo snack con chi ti sta accanto.', 'Scorpione: un vecchio rivale ti offrirà da bere.', 'Sagittario: il gatto ti sceglierà.', 'Capricorno: un abbraccio inaspettato.', 'Acquario: piove, ma dentro si sta bene.', 'Pesci: sogni lucidi e musica lo-fi.'];
function stepGazzetta() {
  const day = Math.floor(S.pt / GIORNO); if (day <= S.gaz.day) return; S.gaz.day = day;
  const since = S.gaz.lastPt || 0, nn = S.news.filter(n => n.pt > since && TIT[n.k]).sort((a, b) => (PESO[b.k] || 0) - (PESO[a.k] || 0));
  if (S.served < 5) return; S.gaz.lastPt = S.pt; S.gaz.n++;
  const items = [];
  if (nn[0]) { const [t, x] = TIT[nn[0].k](nn[0]); items.push({ k: 'prima', t, x, who: [nn[0].a, nn[0].b] }); }
  else items.push({ k: 'prima', t: 'Giornata tranquilla al negozio', x: `${fmt(S.served)} clienti serviti finora. «Qui si sta bene», dicono tutti.`, who: [] });
  nn.slice(1, 4).forEach(n => { const [t, x] = TIT[n.k](n); items.push({ k: 'breve', t, x, who: [n.a, n.b] }); });
  const rs = S.regs.filter(r => r.v >= 2);
  if (rs.length >= 2) { const a = pick(rs), b = pick(rs.filter(x => x !== a)); const R0 = relOf(a, b), vero = R0 && R0.a >= 40; items.push({ k: 'diceria', t: 'Si dice in giro...', x: `Qualcuno giura di aver visto ${a.n} e ${b.n} ${pick(['ridere insieme in Chill Zone', 'dividersi uno snack', 'parlare fitto fitto in fila', 'uscire insieme dal negozio'])}. ${vero ? 'Le nostre fonti confermano.' : 'Sarà vero?'}`, who: [a.id, b.id] }); }
  if (rs.length) { const a = pick(rs), i = pick(interessi(a)); items.push({ k: 'annuncio', t: 'Annunci', x: `${a.n} cerca compagnia per parlare di ${i}. Chiedere al bancone.`, who: [a.id] }); }
  items.push({ k: 'meteo', t: 'Il meteo', x: meteo.pioggia ? 'Pioggia a tratti: ombrello e divano.' : pick(['Cielo sereno, serata perfetta.', 'Nuvole in arrivo, ma niente paura.', 'Luna piena: il gatto sarà agitato.']) });
  items.push({ k: 'oroscopo', t: "L'oroscopo della foglia", x: pick(OROSCOPO) });
  S.gaz.ed.unshift({ n: S.gaz.n, items }); while (S.gaz.ed.length > 8) S.gaz.ed.pop();
  toast(`📰 È uscita la Gazzetta della Foglia n.${S.gaz.n}`); SFX.up();
}
// chi è finito sul giornale lo dice quando arriva
function gazArrivo(c) { const ed = S.gaz.ed[0]; if (!ed || !c.reg || (c.reg.gazL || 0) >= ed.n) return false; c.reg.gazL = ed.n; if (ed.items.some(i => (i.who || []).includes(c.id))) { say(c, pick(['Hai letto la Gazzetta? Parlano di me!', 'Sono finit{o} sul giornale, ci credi?', 'Mia madre ha ritagliato l\'articolo su di me.']).replace(/\{o\}/g, gO(c)), 2); return true; } if (Math.random() < 0.3) { say(c, pick(['Hai letto la Gazzetta di oggi? Che pettegolezzi!', `Ho letto l'oroscopo: dice che oggi è il mio giorno.`]), 1); return true; } return false; }
function gazzettaHTML() {
  if (!S.gaz.ed.length) return '<p class="note">Il primo numero della Gazzetta della Foglia esce alla fine della prima giornata (dopo i primi clienti).</p>';
  S.gaz.letto = S.gaz.ed[0].n;
  return S.gaz.ed.map((ed, k) => `<div class="gaz${k ? ' old' : ''}"><div class="gt">LA GAZZETTA DELLA FOGLIA <small>n.${ed.n}</small></div>${ed.items.map(i => `<div class="gi ${i.k}"><b>${esc(i.t)}</b><p>${esc(i.x)}</p></div>`).join('')}</div>`).join('');
}

/* ---------- Fumo, il social del quartiere ---------- */
const CAP = {
  vita: (a, b, x) => (VM[x] ? pick([`Ce l'ho fatta: ${fineDi(x, a).replace(/^ha /, 'ho ').replace(/^è /, 'sono ')}! 🎉`, `Momento storico: ${fineDi(x, a).replace(/^ha /, 'ho ').replace(/^è /, 'sono ')}.`]) : 'Giornata speciale ✨'),
  amici: (a, b) => pick([`Con ${b.n}, nuovi amici al negozio 🌿`, `Io e ${b.n}: la fila più divertente di sempre`, `Quando trovi la tua gente 💚 @${b.n}`]),
  coppia: (a, b) => pick([`Io e ${b.n} 💜`, `La mia persona preferita: ${b.n}`, `Tra un Kush e un Mango, ci siamo trovati 💘`]),
  chill: a => pick(['Modalità divano attivata 🛋️', 'Venerdì sera in Chill Zone 💨', 'Il gatto mi ha rubato il posto. Di nuovo.', 'Vibes giuste, musica giusta 🎶']),
  negozio: a => pick(['Il solito giro al negozio 🌿', 'Barattoli che sembrano caramelle 🍬', 'Fila lunga ma ne vale la pena', 'Il posto più bello del quartiere']),
  gatto: a => pick(['Gin mi ha concesso udienza 🐈', 'Le fusa di questo gatto curano tutto', 'Il vero capo del negozio 😼'])
};
const COMM = ['Che bello! 😍', 'Grande!!', 'Invidia 😭', 'La prossima volta chiamami!', 'Siete bellissimi', '🔥🔥🔥', 'Ahahah', 'Top!', 'Ci vediamo lì stasera?', 'Questo posto è magico'];
// la foto del post: un piccolo disegno in pixel con chi posta (e l'altra persona), sullo sfondo della stanza
function fotoPost(a, b, k) {
  const c = document.createElement('canvas'); c.width = 48; c.height = 36; const old = g; g = c.getContext('2d');
  const bg = k === 'chill' || k === 'coppia' ? '#462a62' : k === 'gatto' ? '#3a2a4a' : k === 'vita' ? '#2a4a3a' : '#22433f'; R_(0, 0, 48, 36, bg); R_(0, 27, 48, 9, k === 'chill' ? '#3a2a4a' : PAL.wood);
  if (k === 'coppia') { drawIcon('heart', 21, 2); } if (k === 'vita') { for (let i = 0; i < 8; i++) P_(rnd(2, 46), rnd(2, 20), pick(['#ffd84a', '#ff4fd8', '#5dff9b'])); }
  if (k === 'chill') { ellipse(24, 30, 18, 4, '#b0303a'); }
  if (b) { drawPerson(17, 34, a.look, { dir: 1, mood: 0.8 }); drawPerson(31, 34, b.look, { dir: -1, mood: 0.8 }); } else drawPerson(24, 34, a.look, { dir: 1, mood: 0.8 });
  if (k === 'gatto') drawCat(36, 34, 'sit', 0, -1, false); if (k === 'negozio') drawJar(40, 26, pick(S.unl.map(id => SM[id])), 0.8);
  g = old; return c.toDataURL();
}
function postFumo(a, b, k, x) {
  if (!a || !a.look) return; const p = { id: ++S.so.n, who: a.id, n: a.n, txt: CAP[k] ? CAP[k](a, b, x) : '...', img: fotoPost(a, b, k), likes: ri(0, 3), me: 0, com: [], pt: S.pt };
  S.so.posts.unshift(p); while (S.so.posts.length > 20) S.so.posts.pop(); S.so.nuovi = (S.so.nuovi || 0) + 1;
}
let soT = 20;
function stepFumo(dt) {
  soT -= dt; if (soT > 0) return; soT = rnd(18, 32);
  // qualcuno presente posta una foto
  const pres = custs.filter(c => c.reg && c.reg.v >= 1 && (c.state === 'chill' || c.state === 'q'));
  if (pres.length && Math.random() < 0.45) { const c = pick(pres), k = c.state === 'chill' ? (cat.pet > 0 || Math.random() < 0.2 ? 'gatto' : 'chill') : 'negozio'; postFumo(c.reg, null, k); }
  // like e commenti degli amici ai post recenti
  S.so.posts.slice(0, 6).forEach(p => { const fr = Object.entries(S.rel).filter(([kk, R0]) => R0.a >= 30 && kk.split('|').includes(p.who)).map(([kk]) => regDi(kk.split('|').find(y => y !== p.who))).filter(Boolean);
    p.likes += ri(0, 1 + fr.length); if (fr.length && Math.random() < 0.35 && p.com.length < 4) { const f = pick(fr); p.com.push({ n: f.n, t: pick(COMM) }); } });
}
function fumoHTML() {
  S.so.nuovi = 0;
  if (!S.so.posts.length) return '<p class="note">Fumo è il social del quartiere: quando gli habitué fanno qualcosa di bello, lo postano qui. Metti like per farli contenti.</p>';
  return '<p class="note">Il social del quartiere. Il tuo ♥ fa piacere a chi ha postato.</p>' + S.so.posts.map(p => `<div class="post"><img src="${p.img}" alt=""><div class="pt"><b>@${esc(p.n)}</b><p>${esc(p.txt)}</p>${p.com.map(c => `<p class="cm"><b>${esc(c.n)}</b> ${esc(c.t)}</p>`).join('')}<button class="lk ${p.me ? 'on' : ''}" data-a="like" data-i="${p.id}">♥ ${p.likes}</button></div></div>`).join('');
}
function likePost(id) { const p = S.so.posts.find(x => x.id === id); if (!p || p.me) return; p.me = 1; p.likes++; const r = regDi(p.who); if (r) r.aff = clamp(r.aff + 3, -50, 100); SFX.tap(); }
