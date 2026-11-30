// CONVERSAZIONI VERE: con un habitué si parla a più battute. Puoi conoscerlo (lavoro, casa, passato, sogni, paure),
// dargli consigli sui suoi problemi (poi torna a raccontarti com'è andata), ricevere confidenze e decidere se tenerle
// per te o spifferarle, parlare dei suoi amici e nemici, ricordare quello che vi siete detti.
// Ognuno reagisce secondo il carattere, si ricorda tutto e tu ti fai una fama.
'use strict';
let chatT = 30, CHAT = null;
const GUSTI_R = { caldo: { g: 1, s: 0, b: -1 }, entusiasta: { g: 1, s: 1, b: -1 }, ironico: { g: 0, s: 1, b: 0 }, timido: { g: 1, s: 0, b: -1 }, brontolone: { g: 0, s: 1, b: 1 }, filosofo: { g: 1, s: 0, b: -1 } };
const REAZ = {
  caldo: { 1: ['Ecco perché vengo sempre qui.', 'Mi hai fatto la giornata, davvero.', 'Sei una bella persona, lo sai?'], 0: ['Mh, ok.', 'Va bene, dai.'], '-1': ['Ah. Va bene...', 'Scusa se ti ho disturbato.'] },
  entusiasta: { 1: ['Ahah, ti adoro!', 'Sì! Esatto! Proprio così!', 'Sei il top, te l\'ho mai detto?'], 0: ['Ok ok!', 'Va bene!'], '-1': ['Ah... ok. Che freddezza.', 'Uh. Giornata no, eh?'] },
  ironico: { 1: ['Ahah. Questa me la segno.', 'Touché.', 'Oh, finalmente qualcuno con un po\' di spirito.'], 0: ['Vabbè, ci sta.', 'Risposta da manuale. Noioso, ma da manuale.'], '-1': ['Wow. Che entusiasmo.', 'Mi hai convinto. A non chiederti più niente.'] },
  timido: { 1: ['Oh... grazie. Davvero.', 'Non me l\'aspettavo. Grazie.', '...mi hai fatto arrossire.'], 0: ['Ok...', 'Sì, va bene.'], '-1': ['Scusa... non volevo disturbare.', 'Ok. Me ne sto zitt{o}.'] },
  brontolone: { 1: ['Finalmente uno che parla chiaro.', 'Mh. Mi piaci. Non dirlo in giro.', 'Ecco. Così si risponde.'], 0: ['Mah. Va be\'.', 'Se lo dici tu.'], '-1': ['Ma che risposta è?', 'Lascia stare, va.'] },
  filosofo: { 1: ['Bello. Ci penserò stanotte.', 'In fondo hai ragione tu.', 'C\'è del vero in quello che dici.'], 0: ['Interessante. Forse.', 'Mh. Ci rifletto.'], '-1': ['Peccato. Pensavo fossi più profond{o}.', 'Va bene. Non tutti amano pensare.'] }
};

/* ---------- problemi della vita: tu consigli, loro provano, poi tornano a raccontare ---------- */
const CRISI = [
  { id: 'capo', q: 'Il mio capo mi tratta malissimo. Mi licenzio domani?', o: [
    ['Licenziati. La vita è una sola.', 'ene', 'Diretto. Mi piace. Ci penso.', 'Mi sono licenziat{o}! In una settimana ho trovato di meglio. Avevi ragione!', 'Mi sono licenziat{o}... e ora non trovo niente. Grazie del consiglio, eh.'],
    ['Parlagli chiaro, faccia a faccia.', 'soc', 'Faccia a faccia. Ok. Mi tremano già le gambe.', 'Ho parlato col capo. Si è scusato! Non ci credevo.', 'Ho parlato col capo. Mi ha messo al turno di notte.'],
    ['Tieni duro e intanto cerca altro.', 'cal', 'Sensato. Noioso, ma sensato.', 'Ho tenuto duro e ho trovato un posto migliore. Con calma, come dicevi tu.', 'Sto ancora tenendo duro. Ma non ce la faccio più.']] },
  { id: 'ex', q: 'La persona con cui stavo mi ha scritto dopo un anno. «Ci vediamo?» Che faccio?', o: [
    ['Vacci, ma con il cuore in tasca.', 'ape', 'Con il cuore in tasca. Bella questa.', 'Ci siamo rivisti. Abbiamo parlato per ore. Vediamo come va...', 'Ci siamo rivisti. Errore. Ora ricordo perché ci eravamo lasciati.'],
    ['Non rispondere. Guarda avanti.', 'cal', 'Hai ragione. Forse. Credo.', 'Non ho risposto. E mi sento liber{o}, finalmente.', 'Non ho risposto, e ci penso ogni notte. Forse dovevo.'],
    ['Chiedi ai tuoi amici prima di decidere.', 'soc', 'Giusto, sentiamo gli altri.', 'Ne ho parlato con gli amici. Mi hanno aperto gli occhi.', 'Gli amici hanno detto tutti cose diverse. Più confus{o} di prima.']] },
  { id: 'soldi', f: 1, q: '{F} mi deve duecento euro da mesi. Glieli chiedo o lascio stare?', o: [
    ['Chiediglieli, con gentilezza.', 'soc', 'Con gentilezza. Ci provo.', '{F} mi ha ridato tutto, con un caffè di scuse!', 'Ho chiesto i soldi a {F}. Abbiamo litigato di brutto.', 'lite'],
    ['Lascia stare, l\'amicizia vale di più.', 'cal', 'Mh. Hai ragione, è solo denaro.', '{F} me li ha ridati senza che glieli chiedessi!', 'Ho lasciato stare. Ora {F} me ne chiede altri. Ottimo.'],
    ['Fatteli ridare in cime, ahah.', 'iro', 'Ahah, ci sta!', 'Ho fatto la battuta delle cime a {F}. Ha riso e mi ha pagato!', 'Ho fatto la tua battuta a {F}. Non ha riso per niente.', 'lite']] },
  { id: 'milano', q: 'Mi offrono un lavoro a Milano. Pagano bene, ma qui c\'è la mia vita. Vado?', o: [
    ['Vai! Le occasioni passano una volta sola.', 'ene', 'Hai ragione... che paura però.', 'Ho detto sì a Milano! Torno ogni fine settimana e passo sempre da te.', 'Sono andat{o} a Milano. Sono tornat{o} dopo un mese. Troppa nebbia, troppo tutto.'],
    ['Resta. Qui ci sono le tue persone.', 'soc', 'Le mie persone. Sì. Anche tu, sai?', 'Sono rimast{o}. E il giorno dopo mi hanno offerto un lavoro qui!', 'Sono rimast{o}... e un po\' mi mangio le mani.'],
    ['Chiedi di lavorare da casa.', 'ape', 'Furb{o}! Non ci avevo pensato.', 'Lavoro da casa per Milano! Il meglio dei due mondi.', 'Ho chiesto di lavorare da casa. Mi hanno riso in faccia.']] },
  { id: 'sonno', q: 'Non dormo da una settimana. Ho la testa piena di pensieri. Consigli?', o: [
    ['Tisana, un buon libro e telefono spento.', 'cal', 'Il telefono spento? Che follia. Ci provo.', 'Tisana e libro: dormo come un sasso! Grazie davvero.', 'Ho finito il libro. In una notte. Senza dormire.'],
    ['Corri finché crolli.', 'ene', 'Ahah, metodo brutale. Mi piace.', 'Corro ogni sera e crollo. Dormo dieci ore. Sei un genio.', 'Ho corso. Ora non dormo e mi fanno male le gambe.'],
    ['Parlane con qualcuno, non tenerti tutto dentro.', 'soc', 'Forse lo sto già facendo, con te.', 'Ne ho parlato con un\'amica. Mi sono tolt{o} un peso e dormo di nuovo.', 'Ne ho parlato... e ora ci penso ancora di più.']] },
  { id: 'cotta', y: 1, q: 'Mi piace {Y}. Tanto. Glielo dico?', o: [
    ['Diglielo. Il peggio che può succedere è un no.', 'ene', 'Il peggio è un no... il peggio è un no...', 'Indovina? Io e {Y} stiamo insieme! È tutto merito tuo.', '{Y} mi ha detto che vuole restare amici. Che figura...', 'coppia'],
    ['Invita {Y} a bere qualcosa, poi vedi.', 'soc', 'Un drink. Semplice. Posso farcela.', 'Abbiamo bevuto qualcosa, poi un\'altra, poi... io e {Y} stiamo insieme!', 'Siamo usciti. {Y} ha parlato tutta sera del suo ex. Fine.', 'coppia'],
    ['Aspetta, conosci meglio {Y} prima.', 'cal', 'Pazienza. Odio la pazienza.', 'Ho aspettato, ci siamo conosciuti... e alla fine è stat{Y_o} {Y} a chiedermelo!', 'Ho aspettato troppo. {Y} ora esce con un\'altra persona.', 'coppia']] },
  { id: 'mamma', q: 'Mia madre dice che devo trovarmi un lavoro serio. Ha ragione lei?', o: [
    ['Fai quello che ti rende felice.', 'ape', 'Felice. Che parola grossa.', 'Ho detto a mia madre che seguo la mia strada. Mi ha abbracciat{o}!', 'Ho detto a mia madre che seguo la mia strada. Non mi parla da tre giorni.'],
    ['Un po\' sì. Un piano B serve sempre.', 'cal', 'Piano B. Va bene, papà.', 'Mi sono fatt{o} un piano B. Ed è venuto fuori che mi piace pure!', 'Il piano B mi fa schifo. E ora ho due problemi.'],
    ['Portala qui, la convinco io.', 'soc', 'Mia madre qui? Ahah, magari!', 'Mia madre è passata a curiosare. Ora ti adora e mi lascia in pace!', 'Mia madre è passata. Ha visto i bong. Lasciamo stare.']] },
  { id: 'vicino', q: 'Il vicino suona la batteria alle due di notte. Tutte le notti.', o: [
    ['Bussa e parlagli.', 'soc', 'Ok, domani busso.', 'Ho bussato. Ora suoniamo insieme il sabato pomeriggio!', 'Ho bussato. Ha alzato il volume.'],
    ['Tappi nelle orecchie e pazienza.', 'cal', 'I tappi... ok, ultimo tentativo.', 'Con i tappi dormo da dio. Problema risolto.', 'I tappi non bastano. Sento la batteria anche nei sogni.'],
    ['Comprati una tromba. Più forte.', 'iro', 'Ahah, guerra totale!', 'Ho comprato una tromba. Ha smesso subito. Vittoria!', 'Ho comprato una tromba. Ora mi odia tutto il palazzo.']] }
];
const CM = {}; CRISI.forEach(x => (CM[x.id] = x));
const KNOB = { ene: 'ene', soc: 'soc', cal: 'cal', ape: 'ape', iro: 'iro' };
function amicoDi(r) { const xs = Object.entries(S.rel).filter(([k, R0]) => R0.a >= 10 && !R0.cp && k.split('|').includes(r.id)).map(([k]) => regDi(k.split('|').find(x => x !== r.id))).filter(Boolean); return xs.length ? pick(xs) : null; }
function cottaDi(r) {
  if (coppiaDi(r)) return null; if (r.cotta) { const y = regDi(r.cotta); if (y && !coppiaDi(y)) return y; }
  const xs = S.regs.filter(x => x.id !== r.id && !coppiaDi(x) && !String(x.id).startsWith('st_')); if (!xs.length) return null;
  const y = xs.sort((a, b) => compat(r, b) + ((relOf(r, b) || {}).a || 0) / 40 - (compat(r, a) + ((relOf(r, a) || {}).a || 0) / 40))[0]; r.cotta = y.id; return y;
}
const crisiTxt = (t, r, cr) => { const F = cr.F && regDi(cr.F), Y = cr.Y && regDi(cr.Y); return gen(t, r).replace(/\{F\}/g, F ? F.n : 'un amico').replace(/\{Y\}/g, Y ? Y.n : 'quella persona').replace(/\{Y_o\}/g, Y && Y.f ? 'a' : 'o'); };
function nuovaCrisi(r) {
  const fatte = r.crf || [], ok = CRISI.filter(x => !fatte.includes(x.id) && (!x.f || amicoDi(r)) && (!x.y || cottaDi(r)));
  if (!ok.length) return null; const x = sa(r, 'seg') && bioDi(r).seg[0].includes('{Y}') && ok.find(k => k.id === 'cotta') ? CM.cotta : pick(ok);
  const cr = { id: x.id, adv: null }; if (x.f) cr.F = amicoDi(r).id; if (x.y) cr.Y = cottaDi(r).id; return (r.crisi = cr);
}
function nodoCrisi(r) {
  const cr = r.crisi || nuovaCrisi(r); if (!cr) return null; const x = CM[cr.id];
  return { q: crisiTxt(x.q, r, cr), o: x.o.map((o, i) => ({ t: crisiTxt(o[0], r, cr), sc: 0, fx: () => { const p = pers(r); cr.adv = i; cr.ok = Math.random() < 0.22 + 0.62 * (p[KNOB[o[1]]] || 0.5) + (cr.Y ? (compat(r, regDi(cr.Y) || r) - 1) * 0.15 : 0); cr.due = S.pt + rnd(70, 140); memo(r, 'consiglio', o[0]); return crisiTxt(o[2], r, cr); } })).concat([{ t: 'Non so cosa dirti, davvero.', tono: 'b', fx: () => { r.crisi = null; (r.crf = r.crf || []).push(cr.id); return pick(['Ok. Mi arrangio.', 'Va be\', grazie lo stesso.', 'Capito. Ci penso da sol{o}.']); } }]) };
}
// quando torna, racconta com'è andata (ritorna true se ha parlato)
function crisiArrivo(c) {
  const r = c.reg; if (!r) return false;
  if (r.tradito === 1) { r.tradito = 2; say(c, gen(pick(['Ho letto la Gazzetta. Te l\'avevo detto in confidenza.', 'Lo sa tutto il quartiere. E l\'avevo detto solo a te.', 'Grazie, eh. Il mio segreto sul giornale. Grazie davvero.']), r), 3, 6); c.emote = 'angry'; c.emT = 3; return true; }
  const cr = r.crisi; if (!cr || cr.adv == null || S.pt < cr.due) return false;
  const x = CM[cr.id], o = x.o[cr.adv]; r.crisi = null; (r.crf = r.crf || []).push(cr.id); r.cons = r.cons || { ok: 0, ko: 0 };
  const t = crisiTxt(cr.ok ? o[3] : o[4], r, cr); say(c, t, 3, 7);
  if (cr.ok) { r.cons.ok++; r.aff = clamp(r.aff + 12, -50, 100); c.emote = 'heart'; memo(r, 'consiglio_ok', o[0]); } else { r.cons.ko++; r.aff = clamp(r.aff - 7, -50, 100); c.emote = 'angry'; memo(r, 'consiglio_ko', o[0]); }
  c.emT = 3;
  if (o[5] === 'coppia' && cr.ok && cr.Y) { const y = regDi(cr.Y); if (y && !coppiaDi(y) && !coppiaDi(r)) { const k = relK(r.id, y.id), R0 = S.rel[k] || (S.rel[k] = { a: 0, n: 0 }); R0.a = Math.max(R0.a, 80); R0.cp = 1; R0.lit = 0; notizia('coppia', r, y); memo(r, 'coppia', y.n); memo(y, 'coppia', r.n); postFumo(r, y, 'coppia'); } }
  if (o[5] === 'lite' && !cr.ok && cr.F) { const y = regDi(cr.F); if (y) { const R0 = S.rel[relK(r.id, y.id)] || (S.rel[relK(r.id, y.id)] = { a: 0, n: 0 }); R0.a = Math.min(R0.a, -10); R0.lit = 1; notizia('litigio', r, y, 'una questione di soldi'); } }
  notizia('crisi', r, null, t); setTimeout(() => ft(c.x - 30, c.y - 56, cr.ok ? 'Il tuo consiglio ha funzionato!' : 'Il tuo consiglio è andato male...', cr.ok ? 'g' : 'r'), 2500);
  return true;
}

/* ---------- segreti: si confidano solo con chi gli vuole bene. Tu puoi tenerli o spifferarli ---------- */
function nodoSegreto(r) {
  const seg = () => { if (bioDi(r).seg[0].includes('{Y}')) cottaDi(r); r.seg = 1; return { q: bioRiga(r, 'seg') + ' ...Ecco. Ora lo sai.', o: [
    { t: 'Grazie per fidarti. Resta tra noi, promesso.', tono: 'g', fx: () => { r.aff = clamp(r.aff + 8, -50, 100); memo(r, 'segreto'); return pick(['Lo sapevo che potevo dirtelo.', 'Grazie. Mi sento più legger{o}.', 'Ecco perché mi fido di te.']); } },
    { t: 'Giuro che non lo scrivo su Fumo. Forse.', tono: 's', fx: () => { memo(r, 'segreto'); return stileDi(r) === 'ironico' || stileDi(r) === 'entusiasta' ? 'Ahah, ti tengo d\'occhio!' : 'Non scherzare. Per me è importante.'; } },
    { t: 'Ok. Ti serve altro?', tono: 'b', fx: () => { r.aff = clamp(r.aff - 6, -50, 100); return gen('Ah. Pensavo che... lascia stare.', r); } }] }; };
  return { q: pick(['Posso dirti una cosa che non sa nessuno?', 'Ti fidi se ti dico un segreto? Ma tienilo per te.', 'Mi va di dirti una cosa. Solo a te.']), o: [
    { t: 'Certo. Dimmi pure.', tono: 'g', fx: seg },
    { t: 'Sicur{o}? Poi lo so solo io, eh.', tono: 's', fx: seg },
    { t: 'Meglio di no, non voglio sapere.', tono: 'b', fx: () => { r.segNo = S.pt; return 'Ok... come vuoi.'; } }] };
}
function spiffera(y) { y.seg = 2; y.spT = S.pt + rnd(30, 70); }
function nodoPettegolo(r) {
  const vs = S.regs.filter(y => y.id !== r.id && y.seg === 1 && !y.tradito); if (!vs.length) return null; const y = pick(vs);
  return { q: gen(`Tu che vedi tutti... su ${y.n} cosa sai? Qualcosa di succoso, dai!`, r), o: [
    { t: `Niente. ${y.n} è una brava persona.`, tono: 'g', fx: () => { S.rep.r = (S.rep.r || 0) + 1; return pick(['Uff, che noia. Ma rispetto.', 'Muto come un pesce, eh? Mi piaci anche per questo.', 'Va bene, va bene.']); } },
    { t: 'Se sapessi qualcosa, non te lo direi.', tono: 's', fx: () => { S.rep.r = (S.rep.r || 0) + 1; return 'Ahah, quindi sai qualcosa!'; } },
    { t: `Acqua in bocca: ${y.n} ${bioCorta(y, 'seg')}.`, sc: 1, fx: () => { spiffera(y); S.rep.p = (S.rep.p || 0) + 1; r.aff = clamp(r.aff + 6, -50, 100); return pick(['Nooo! Giuro, non lo dico a nessuno.', 'Questa è da Gazzetta! Scherzo... forse.', 'Lo sapevo! Me lo sentivo!']); } }] };
}

/* ---------- conoscersi: tu chiedi, loro raccontano e chiedono a te ---------- */
const BIO_D = { lav: 'Di cosa ti occupi?', casa: 'Con chi vivi?', gusti: 'Cosa ti rende felice?', pass: 'Raccontami qualcosa di strano su di te.', sogno: 'Qual è il tuo sogno?', paura: 'C\'è qualcosa che ti fa paura?' };
const BIO_R = {
  lav: ['E tu? Ti piace questo lavoro?', 'Lo adoro. Vedere crescere le piante mi calma.', 'Mi pagano in cime, che vuoi di più?', 'È un lavoro come un altro.'],
  casa: ['E tu? Vivi qui sopra?', 'Quasi: praticamente vivo qui, tra le piante.', 'Dormo in magazzino, tra le casse. Scherzo. Forse.', 'Preferisco non parlarne.'],
  gusti: ['E a te? Cosa piace quando chiudi?', 'Una cena con gli amici e una bella chiacchierata.', 'Contare i soldi della cassa. Ahah, no. Un po\' sì.', 'Il silenzio.'],
  pass: ['E tu? Un segreto del passato?', 'Una volta ho pianto per una pianta morta. Davvero.', 'Alle medie ho vinto la gara di rutti. Il mio unico trofeo.', 'Il passato è passato.'],
  sogno: ['E il tuo sogno qual è?', 'Che questo negozio diventi il cuore del quartiere.', 'Una serra su Marte. Ci sto lavorando.', 'Chiudere presto stasera.'],
  paura: ['E tu? Di cosa hai paura?', 'Di perdere le persone a cui tengo.', 'Dei ragnetti rossi. Il mio incubo, davvero.', 'Di niente. Andiamo avanti.']
};
function nodoConosci(r) {
  const dispo = BIO_K.filter(k => !sa(r, k) && r.aff >= BIO_AFF[k]); if (!dispo.length) return null;
  const qs = dispo.slice(0, 3), ap = sa(r, 'lav') ? ['Oggi mi va di chiacchierare. Chiedimi quello che vuoi!', 'Sai che di me sai ancora poco?', 'Ormai siamo amici, no? Fammi una domanda.'] : ['Vengo qui da un po\' e non sai niente di me, eh?', 'Tu sai sempre cosa prendo. Ma chi sono io, lo sai?', 'Oggi ho voglia di parlare. Chiedimi qualcosa!'];
  return { q: pick(ap), o: qs.map(k => ({ t: BIO_D[k], tono: 'g', sc: 1, fx: () => { scopri(r, k); const R = BIO_R[k]; return { q: bioRiga(r, k) + ' ' + R[0], o: [
    { t: R[1], tono: 'g', fx: () => { memo(r, 'chiacchierata', R[1]); } }, { t: R[2], tono: 's', fx: () => { memo(r, 'chiacchierata', R[2]); } }, { t: R[3], tono: 'b' }] }; } })).concat([{ t: 'Oggi niente domande, scusa.', tono: 'b' }]) };
}

/* ---------- amici, nemici e amori: ne parlano con te ---------- */
function nodoGente(r) {
  const rs = Object.entries(S.rel).filter(([k]) => k.split('|').includes(r.id)).map(([k, R0]) => ({ R0, y: regDi(k.split('|').find(x => x !== r.id)) })).filter(x => x.y); if (!rs.length) return null;
  const { R0, y } = pick(rs), lo = y.f ? 'la' : 'lo', Y = y.n;
  if (R0.lit || R0.a <= -25) return { q: gen(`Hai presente ${Y}? Non ${lo} sopporto più. Tu da che parte stai?`, r), o: [
    { t: 'Dalla tua, ovvio.', tono: 'g', fx: () => { R0.a = clamp(R0.a - 5, -60, 100); return 'Lo sapevo! Almeno tu mi capisci.'; } },
    { t: `Fate pace. ${Y} non è poi così male, dai.`, tono: 'g', fx: () => { if (Math.random() < 0.3 + pers(r).soc * 0.5) { R0.a = Math.max(R0.a + 35, 20); R0.lit = 0; notizia('pace', r, y); memo(r, 'pace', Y); return `...Forse hai ragione. Stasera scrivo a ${Y}.`; } return 'Pace? Mai. Ma grazie per averci provato.'; } },
    { t: 'Non mi metto in mezzo.', tono: 'b', fx: () => 'Furb{o}. Va be\'.' }] };
  if (R0.cp) return { q: pick([`Io e ${Y}... stiamo pensando di andare a vivere insieme. Troppo presto?`, `Sai che ${Y} mi ha fatto una sorpresa ieri? Una cena a lume di candela!`, `Con ${Y} va benissimo. Ogni tanto ho paura di rovinare tutto.`]), o: [
    { t: 'Che bello! Siete bellissimi insieme.', tono: 'g', fx: () => { R0.a = clamp(R0.a + 4, -60, 100); return 'Grazie! Glielo dico, sarà content' + (y.f ? 'a' : 'o') + '.'; } },
    { t: 'Prima provate a montare un mobile insieme. Poi vediamo.', tono: 's' },
    { t: 'Auguri.', tono: 'b' }] };
  if (R0.a >= 40) return { q: pick([`${Y} è la persona più bella del quartiere. Sai che mi ha aiutat{o} a traslocare?`, `Con ${Y} ridiamo tantissimo. Siamo come fratelli.`, `Stasera esco con ${Y}. Vieni anche tu dopo la chiusura?`]), o: [
    { t: 'Siete fortunati ad avervi.', tono: 'g' },
    { t: `Quindi ${Y} è brav${y.f ? 'a' : 'o'} coi pacchi? Assumo!`, tono: 's' },
    { t: 'Magari un\'altra volta.', tono: 'b' }] };
  return { q: `Conosci ${Y}? Ci siamo vist${r.f && y.f ? 'e' : 'i'} un paio di volte qui. Che tipo è?`, o: [
    { t: `Una persona d'oro. Dovreste uscire.`, tono: 'g', fx: () => { R0.a = clamp(R0.a + 15, -60, 100); return 'Dici? Allora la prossima volta l' + (y.f ? 'a' : 'o') + ' saluto io.'; } },
    { t: `Ordina sempre la stessa cosa. Mistero.`, tono: 's' },
    { t: 'Boh, un cliente.', tono: 'b' }] };
}
// si ricordano di quello che gli hai detto
function nodoRicordo(r) {
  const ms = r.mem.filter(m => m.k === 'chiacchierata' && m.x); if (!ms.length) return null; const m = { x: pick(ms).x.replace(/[.!]$/, '') };
  return { q: pick([`Sai che ho ripensato a quando mi hai detto «${m.x}»?`, `Ti ricordi? Mi hai detto «${m.x}». Mi è rimasto in testa.`]), o: [
    { t: 'Davvero? Mi fa piacere.', tono: 'g', fx: () => pick(['Sì. Sei una delle poche persone che mi ascolta.', 'Mi hai fatto sorridere tutto il giorno.']) },
    { t: 'Spero che non sia finito sulla Gazzetta.', tono: 's', fx: () => 'Ahah, quasi!' },
    { t: 'Non me lo ricordo.', tono: 'b', fx: () => { r.aff = clamp(r.aff - 4, -50, 100); return gen('Ah. Per me era importante.', r); } }] };
}
function nodoVario(c) {
  const r = c.reg, vi = r.vita && VM[r.vita.id], gos = pettegolezzo(c), T = [];
  if (vi) T.push({ q: `Sai, sto provando a ${vi.n}. Secondo te ce la faccio?`, o: [{ t: 'Certo che ce la fai, faccio il tifo per te!', tono: 'g' }, { t: 'Se io faccio crescere queste piante, tu puoi tutto.', tono: 's' }, { t: 'Vedremo. Intanto, cosa ti do?', tono: 'b' }] });
  if (c.u < -0.15) T.push({ q: 'Giornata storta. Va tutto storto oggi.', o: [{ t: 'Mi dispiace. Vuoi un grammo offerto dalla casa?', tono: 'g', fx: () => { const id = c.s || 'kush'; if ((S.stock[id] || 0) >= 1) { S.stock[id] -= 1; r.aff = clamp(r.aff + 6, -50, 100); c.u = clamp(c.u + 0.3, -1, 1); return 'Davvero? ...Grazie. Mi hai salvato la giornata.'; } return 'Il pensiero conta. Grazie.'; } }, { t: 'Almeno qui il gatto ti giudica gratis.', tono: 's' }, { t: 'Capita a tutti.', tono: 'b' }] });
  if (gos) T.push({ q: gos + ' Tu che ne pensi?', o: [{ t: 'Sono contento per loro, davvero.', tono: 'g' }, { t: 'Vedrai che finisce sulla Gazzetta.', tono: 's' }, { t: 'Non mi impiccio dei fatti altrui.', tono: 'b' }] });
  T.push({ q: 'Non so cosa prendere stasera. Mi consigli tu?', o: S.unl.slice(-3).map(id => ({ t: 'Prova il ' + SM[id].n + '.', fx: () => { const ok = r.fav === id || (r.fv && r.fv[id] > 1) || Math.random() < 0.55; if (c.state === 'q' && ok) { c.s = id; renderBub(c); } return ok ? pick(['Andata, mi fido!', 'Ottima idea.', 'Se lo dici tu, prendo quello.']) : 'Mh, no, quello non mi convince.'; } })) });
  return pick(T);
}
function scegliNodo(c) {
  const r = c.reg, n = [];
  // i personaggi delle storie hanno già la loro vita scritta: con loro si parla di gente, ricordi e varietà
  if (String(r.id).startsWith('st_')) { const g = nodoGente(r), m = nodoRicordo(r); return pick([g, m, nodoVario(c)].filter(Boolean)); }
  if (r.crisi && r.crisi.adv == null) return nodoCrisi(r);
  if (!r.seg && r.aff >= 60 && (r.bk || []).length >= 3 && !(r.segNo && S.pt - r.segNo < 300) && Math.random() < 0.6) return nodoSegreto(r);
  if ((c.tr || []).includes('chiacchierone') && Math.random() < 0.5) { const p = nodoPettegolo(r); if (p) return p; }
  const k = nodoConosci(r); if (k) n.push(k, k);
  if (r.v >= 2 && !r.crisi && (!r.crisiT || S.pt - r.crisiT > 150) && Math.random() < 0.55) { const x = nodoCrisi(r); if (x) { r.crisiT = S.pt; n.push(x, x); } }
  const g = nodoGente(r); if (g) n.push(g); const m = nodoRicordo(r); if (m) n.push(m);
  n.push(nodoVario(c)); return pick(n);
}

/* ---------- motore della chiacchierata ---------- */
function stepChat(dt) {
  custs.forEach(c => { if (c.talk > 0) { c.talk -= dt; if (c.talk <= 0) c.talk = 0; } });
  S.regs.forEach(y => { if (y.seg === 2 && !y.tradito && y.spT != null && S.pt >= y.spT) { y.tradito = 1; y.aff = clamp(y.aff - 40, -50, 100); memo(y, 'tradito'); notizia('segreto', y, null, bioCorta(y, 'seg')); } });
  chatT -= dt; if (chatT > 0 || CHAT || DLG) return; chatT = rnd(28, 50);
  const pres = custs.filter(c => c.reg && c.reg.v >= 1 && (c.state === 'q' || c.state === 'chill') && (c.room || 'negozio') === S.room && !c.story);
  if (pres.length) { const c = pick(pres); c.talk = 25; SFX.tap(); } else chatT = 6;
}
const puoParlare = c => c.reg && c.reg.v >= 1 && !c.story && !CHAT && !DLG && S.pt - (c.reg.chT || -999) > 25;
function apriChat(c) {
  if (!c.reg) return; c.talk = 0; const r = c.reg; S.rep = S.rep || { g: 0, s: 0, b: 0 };
  const el = $('#storia'); el.classList.add('on'); el.querySelector('.sn').textContent = c.name;
  el.querySelector('.st').textContent = (c.tr || []).map(x => TRATTI[x].n[c.f ? 1 : 0]).join(' · ') + ' · ' + STILE_N[stileDi(c)] + (sa(r, 'lav') ? ' · ' + bioCorta(r, 'lav') : '');
  const cv2 = $('#storia canvas'), x = cv2.getContext('2d'); cv2.width = 32; cv2.height = 36; const old = g; g = x; g.fillStyle = '#2a1a44'; g.fillRect(0, 0, 32, 36); drawPerson(16, 40, c.look, { dir: 1, mood: c.u, talk: true }); g = old;
  CHAT = { c, r, n: null, k: 0 }; mostra(scegliNodo(c));
}
function mostra(n, pre) {
  const el = $('#storia'), { c, r } = CHAT; CHAT.n = n; CHAT.k++;
  el.querySelector('.tx').innerHTML = (pre ? `<span class="io">«${esc(pre)}»</span>` : '') + esc(voce(c, gen(n.q, r)));
  el.querySelector('.bt').innerHTML = n.o.map((o, i) => `<button data-d="chat" data-i="${i}">${esc(gen(o.t, r).replace('{X}', 'o'))}</button>`).join('');
}
function rispondi(i) {
  const { c, r, n } = CHAT, o = n.o[i], st = stileDi(c), txt = gen(o.t, r).replace('{X}', 'o');
  let sc = o.sc != null ? o.sc : o.tono ? GUSTI_R[st][o.tono] : 0;
  r.aff = clamp(r.aff + 5 * sc + 1, -50, 100); c.u = clamp(c.u + 0.12 * sc, -1, 1); if (o.tono) S.rep[o.tono]++;
  const res = o.fx ? o.fx(sc) : null; addXP(1);
  if (res && typeof res === 'object' && CHAT.k < 4) { SFX.tap(); mostra(res, txt); return; }
  c.emote = sc > 0 ? 'heart' : sc < 0 ? 'angry' : ''; c.emT = 2;
  const el = $('#storia'); el.querySelector('.tx').innerHTML = `<span class="io">«${esc(txt)}»</span>` + esc(voce(c, gen(typeof res === 'string' ? res : pick(REAZ[st][sc]), r)));
  el.querySelector('.bt').innerHTML = '<button data-d="chatfine">CONTINUA</button>'; SFX[sc > 0 ? 'up' : sc < 0 ? 'err' : 'tap']();
}
function chiudiChat() { if (CHAT) CHAT.r.chT = S.pt; CHAT = null; $('#storia').classList.remove('on'); }
$('#storia').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (!b || !CHAT) return; if (b.dataset.d === 'chat') rispondi(+b.dataset.i); else if (b.dataset.d === 'chatfine') chiudiChat(); });
function famaHTML() {
  const r = S.rep || { g: 0, s: 0, b: 0 }, tot = r.g + r.s + r.b; if (!tot) return '';
  const top = r.g >= r.s && r.g >= r.b ? 'gentile' : r.s >= r.b ? 'simpatico' : 'sbrigativo', ex = (r.p || 0) > (r.r || 0) ? ' · e un po\' pettegolo 🤫' : (r.r || 0) >= 2 ? ' · e sai tenere un segreto 🔒' : '';
  return `<p class="note">La tua fama nel quartiere: <b>${top}</b>${ex} (gentile ${r.g} · scherzoso ${r.s} · sbrigativo ${r.b})</p>`;
}
