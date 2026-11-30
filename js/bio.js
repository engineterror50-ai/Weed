// LA BIOGRAFIA: ogni persona del quartiere ha un lavoro, una casa, gusti, un passato, un sogno, una paura,
// un segreto e un intercalare. Tutto nasce dal suo id (sempre uguale) e lo scopri un pezzo alla volta parlandoci.
// voce() dà a ogni frase il modo di parlare di chi la dice.
'use strict';
const BIO = {
  lav: [
    ['fa {il} barista', 'Faccio {il} barista. Preparo cento caffè al giorno e non riesco mai a berne uno in pace.'],
    ['è infermier{e} al pronto soccorso', 'Sono infermier{e} al pronto soccorso. Turni di notte e storie che non ti racconto.'],
    ['fa {il} rider', 'Faccio {il} rider. Conosco ogni buca di questa città per nome.'],
    ['insegna matematica alle medie', 'Insegno matematica alle medie. Trenta ragazzini contro di me, ogni mattina.'],
    ['è cuoc{o} in una trattoria', 'Sono cuoc{o} in una trattoria. Il capo vero è la nonna del titolare, io obbedisco.'],
    ['fa tatuaggi', 'Faccio tatuaggi. Il più strano? Un criceto con la corona, su una caviglia.'],
    ['lavora in un call center', 'Lavoro in un call center. Dico «buongiorno» quattrocento volte al giorno.'],
    ['sviluppa app', 'Sviluppo app. La mia più famosa conta i passi del mio gatto. Ha dodici utenti.'],
    ['fa {il} parrucchier{e}', 'Faccio {il} parrucchier{e}. Conosco i segreti di mezzo quartiere, giuro.'],
    ['studia architettura', 'Studio architettura. Ho progettato grattacieli bellissimi. Di cartone.'],
    ['lavora al mercato', 'Lavoro al mercato, al banco della frutta. Alle cinque di mattina sono già in piedi.'],
    ['fa {il} postin{o}', 'Faccio {il} postin{o}. Porto lettere a gente che ormai riceve solo bollette.'],
    ['è disoccupat{o}', 'Sono disoccupat{o}. Cioè, mi prendo una pausa di riflessione. Di due anni.'],
    ['lavora in banca', 'Lavoro in banca. Non chiedermi un prestito, ti prego.']
  ],
  casa: [
    ['vive con la nonna', 'Vivo con mia nonna. Lei va a letto alle nove, io rientro in punta di piedi.'],
    ['vive con ventidue piante', 'Vivo da sol{o}. Cioè, con ventidue piante. Hanno tutte un nome.'],
    ['divide casa con due coinquilini', 'Divido casa con due coinquilini. Uno non lava i piatti, l\'altro non l\'ho mai visto.'],
    ['vive in un furgone', 'Vivo in un furgone che ho sistemato io. La casa più bella del quartiere, se non piove.'],
    ['è tornat{o} dai genitori', 'Sono tornat{o} a vivere dai miei. Mia madre mi chiede ancora se ho mangiato.'],
    ['abita sopra il kebab', 'Abito sopra il kebab qui all\'angolo. Sogno cipolla ogni notte.'],
    ['vive con il gatto Biscotto', 'Vivo con Biscotto, il mio gatto. Il padrone di casa è lui, io pago l\'affitto.'],
    ['vive con la sorella', 'Vivo con mia sorella. Litighiamo per il telecomando da quando avevamo sei anni.']
  ],
  gusti: [
    ['la carbonara e il rap', 'Una carbonara fatta bene e il rap a tutto volume. Questa è la felicità.'],
    ['il sushi e il jazz', 'Sushi e jazz, il venerdì sera. Da sol{o}, con calma. Non giudicarmi.'],
    ['la pizza con l\'ananas e il metal', 'La pizza con l\'ananas. E il metal. Sì, tutte e due. Sono fatt{o} così.'],
    ['i cannoli e il cantautorato', 'I cannoli siciliani e i cantautori vecchi. Piango con tutti e due.'],
    ['il kebab delle tre e la techno', 'Il kebab alle tre di notte dopo una serata techno. Un rito sacro.'],
    ['gli arrosticini e il reggae', 'Arrosticini e reggae, al parco, con gli amici. Non mi serve altro.'],
    ['la cucina indiana e la trap', 'Cucino indiano piccantissimo e ascolto trap. I vicini mi odiano per tutti e due.'],
    ['il tiramisù e la musica classica', 'Il tiramisù di mia zia e Beethoven la domenica mattina. Sono antic{o}, lo so.']
  ],
  pass: [
    ['suonava in un gruppo punk', 'Da ragazz{o} suonavo in un gruppo punk. Si chiamava «I Calzini Sporchi». Avevamo tre fan.'],
    ['ha vissuto due anni a Berlino', 'Ho vissuto due anni a Berlino. Sono tornat{o} per la pizza, ammettiamolo.'],
    ['faceva {il} clown alle feste', 'Facevo {il} clown alle feste dei bambini. Ho ancora gli incubi coi palloncini.'],
    ['ha mollato medicina', 'Ho studiato medicina per tre anni, poi ho mollato. Mia madre non l\'ha ancora superata.'],
    ['ha lavorato su una nave da crociera', 'Ho lavorato su una nave da crociera. Sei mesi di mare e karaoke. Mai più.'],
    ['viene da un paesino di trecento persone', 'Sono cresciut{o} in un paesino di trecento persone. Qui mi sembra New York.'],
    ['ha vinto un concorso di torte barando', 'Una volta ho vinto un concorso di torte. Con una torta comprata. Non dirlo a nessuno.'],
    ['voleva fare l\'astronauta', 'Da piccol{o} volevo fare l\'astronauta. Ora ho paura pure della scala.']
  ],
  sogno: [
    ['aprire un chiringuito in Sardegna', 'Il mio sogno? Un chiringuito in Sardegna. Infradito tutto l\'anno.'],
    ['vedere l\'aurora boreale', 'Voglio vedere l\'aurora boreale, almeno una volta. Ho già il cappello di lana.'],
    ['scrivere una canzone che passi alla radio', 'Sogno di scrivere una canzone che passi alla radio. Anche alle tre di notte, va bene.'],
    ['fare il giro del mondo in bici', 'Voglio fare il giro del mondo in bici. Per ora arrivo al supermercato.'],
    ['avere una casa con un giardino vero', 'Una casa con un giardino vero. Un albero mio. Non chiedo altro.'],
    ['aprire un rifugio per animali', 'Vorrei aprire un rifugio per animali. Cani, gatti, galline, tutti.'],
    ['imparare a fare surf', 'Imparare il surf. Ho la tavola da due anni. È ancora incartata.'],
    ['scrivere un fumetto', 'Sogno di disegnare un fumetto tutto mio. Il protagonista è un gatto detective.']
  ],
  paura: [
    ['dei piccioni', 'Ho una paura folle dei piccioni. Ti guardano come se sapessero qualcosa.'],
    ['di restare sol{o}', 'Ho paura di restare sol{o}. Per questo vengo qui, credo.'],
    ['del dentista', 'Il dentista. Solo a sentire il trapano svengo. Ho trent\'anni e svengo.'],
    ['di diventare come suo padre', 'Ho paura di diventare come mio padre. Ogni tanto mi sento dire le sue frasi.'],
    ['degli ascensori', 'Gli ascensori. Faccio sei piani a piedi tutti i giorni. Almeno ho le gambe toste.'],
    ['di non combinare niente', 'Ho paura di arrivare a cinquant\'anni senza aver fatto niente di mio.'],
    ['del buio', 'Dormo con la luce accesa. Del buio ho paura da sempre.'],
    ['di deludere gli altri', 'Ho paura di deludere le persone. Dico sempre di sì, anche quando non dovrei.']
  ],
  seg: [
    ['non sa nuotare', 'Non so nuotare. Ho sempre detto di sì per vergogna, anche al mare con gli amici.'],
    ['scrive poesie di nascosto su Fumo', 'Ho un profilo segreto su Fumo dove pubblico poesie. Ho quattro follower. Uno è mia zia.'],
    ['piange con i cartoni animati', 'Piango con i cartoni animati. Tutti. Anche quelli allegri.'],
    ['non ha mai visto il mare', 'Non ho mai visto il mare. Mai. A tutti dico che ci sono stat{o}.'],
    ['ha vinto alla lotteria e ha perso tutto', 'Anni fa ho vinto alla lotteria. Ho perso tutto in otto mesi. Nessuno lo sa.'],
    ['ha una cotta per {Y}', 'Ho una cotta per {Y}. Da mesi. Ogni volta che entra divento scem{o}.'],
    ['ha scritto la lettera anonima alla Gazzetta', 'La lettera anonima alla Gazzetta sul parcheggio selvaggio? L\'ho scritta io.'],
    ['dorme con un peluche', 'Dormo ancora con un peluche. Si chiama Ernesto. Ha trent\'anni anche lui.']
  ]
};
// intercalari: [all'inizio, alla fine]
const TIC = [['Tipo,', null], ['Cioè,', null], ['Praticamente,', null], ['Raga,', null], ['Insomma,', null], ['Oh,', null], [null, ', boh.'], [null, ', capito?'], ['Ecco,', null], ["Va be',", null], [null, ', sai com\'è.'], [null, ', bella.'], ['Allora,', ', eh.'], ['Senti,', null]];
const BIO_K = ['lav', 'casa', 'gusti', 'pass', 'sogno', 'paura'];
const BIO_AFF = { lav: 0, casa: 0, gusti: 0, pass: 15, sogno: 25, paura: 40 };
const BIO_IC = { lav: '💼', casa: '🏠', gusti: '❤️', pass: '📜', sogno: '✨', paura: '😨', seg: '🤫' };
const BC = new Map();
function bioDi(o) {
  let b = BC.get(o.id); if (b) return b; b = {};
  for (const k in BIO) b[k] = BIO[k][hash(o.id + ':' + k) % BIO[k].length];
  b.tic = TIC[hash(o.id + ':tic') % TIC.length]; BC.set(o.id, b); return b;
}
// genere: {o} o/a, {il} il/la, {e} e/a
const gen = (t, o) => String(t).replace(/\{o\}/g, o && o.f ? 'a' : 'o').replace(/\{il\}/g, o && o.f ? 'la' : 'il').replace(/\{e\}/g, o && o.f ? 'a' : 'e');
const bioRiga = (r, k) => { const b = bioDi(r); let t = gen(b[k][1], r); if (k === 'seg') { const y = r.cotta && regDi(r.cotta); t = t.replace('{Y}', y ? y.n : 'una persona del quartiere'); } return t; };
const bioCorta = (r, k) => { const b = bioDi(r); let t = gen(b[k][0], r); if (k === 'seg') { const y = r.cotta && regDi(r.cotta); t = t.replace('{Y}', y ? y.n : 'qualcuno'); } return t; };
const sa = (r, k) => (r.bk || []).includes(k);
function scopri(r, k) { r.bk = r.bk || []; if (!r.bk.includes(k)) { r.bk.push(k); return true; } return false; }

// il modo di parlare: intercalare personale e piccoli vizi di stile
const NOMI_SET = new Set();
function lcIni(t) { if (!NOMI_SET.size) { NOMI_M.concat(NOMI_F).forEach(n => NOMI_SET.add(n)); STRAINS.forEach(s => NOMI_SET.add(s.n.split(' ')[0])); ['Nonna', 'Rocco', 'Kiki', 'Biscotto', 'Polpetta', 'Milano'].forEach(n => NOMI_SET.add(n)); } const w = t.split(/[\s,.!?]/)[0]; return NOMI_SET.has(w) || /^[«"]/.test(t) || (w.length > 1 && w === w.toUpperCase()) ? t : t[0].toLowerCase() + t.slice(1); }
function voce(o, t) {
  if (!o || !o.id || !t || t.length < 8 || o.story || String(o.id).startsWith('st_')) return t;
  const b = bioDi(o), st = stileDi(o), h = Math.random(), inter = /^(Mh|Ah|Ok|Ecco|Ahah|Uh|Oh|Wow|Sì|No|Mah|Uff|Bah|Ehm|Va be)\b/.test(t);
  if (t.length < 24 || inter) return st === 'entusiasta' && Math.random() < 0.4 ? t.replace(/\.$/, '!') : t;
  if (b.tic[0] && h < 0.22) t = b.tic[0] + ' ' + lcIni(t);
  else if (b.tic[1] && h > 0.8 && /[.!]$/.test(t)) t = t.replace(/[.!]+$/, '') + b.tic[1];
  if (st === 'timido' && Math.random() < 0.22) t = 'Ehm... ' + lcIni(t);
  else if (st === 'entusiasta' && Math.random() < 0.4) t = t.replace(/\.$/, '!');
  else if (st === 'brontolone' && Math.random() < 0.18) t = pick(['Mah. ', 'Uff. ', 'Bah. ']) + t;
  return t;
}
// cosa pensa di te, da quello che ricorda
function pensaDiTe(r) {
  const c = r.cons || { ok: 0, ko: 0 }, x = [];
  if (r.tradito) x.push('Non ti perdona di aver spifferato il suo segreto');
  else if (r.aff >= 80) x.push('Ti considera di famiglia'); else if (r.aff >= 55) x.push('Ti vuole bene'); else if (r.aff >= 25) x.push('Viene volentieri da te'); else if (r.aff < 0) x.push('Non ti sopporta tanto'); else x.push('Ti conosce appena');
  if (c.ok > c.ko && c.ok) x.push('si fida dei tuoi consigli'); else if (c.ko > c.ok) x.push('dei tuoi consigli non si fida più');
  if (r.seg === 1 && !r.tradito) x.push('ti ha confidato un segreto');
  return x.join(', ') + '.';
}
function bioHTML(r) {
  const k = BIO_K.filter(x => sa(r, x)).concat(r.seg ? ['seg'] : []), tot = BIO_K.length + 1;
  return `<p>${k.map(x => `${BIO_IC[x]} ${esc(x === 'sogno' ? 'sogna di ' + bioCorta(r, x) : x === 'paura' ? 'ha paura ' + bioCorta(r, x) : x === 'gusti' ? 'ama ' + bioCorta(r, x) : bioCorta(r, x))}`).join(' · ') || '<i>Non sai ancora niente di lei/lui: chiacchieraci.</i>'.replace('lei/lui', r.f ? 'lei' : 'lui')} <small>(${k.length}/${tot})</small></p><p>💭 ${esc(pensaDiTe(r))}</p>`;
}
