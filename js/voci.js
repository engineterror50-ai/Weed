// Le parole dei clienti. {pezzo} si espande da GRAM, {pezzo_cap} con la maiuscola; nome_stile per lo stile, nome@circostanza per le circostanze.
// Segnaposti del motore: {N} chi parla, {X} l'altra persona, {V} la varietà, {G} i grammi, {o} o/a di chi parla.
'use strict';
const GRAM = {
  ciao: ['ciao', 'buonasera', 'ehi', 'salve', 'eccomi', 'yo', 'ehilà'],
  saluto: ['{ciao_cap}! {prima_cap}.', '{ciao_cap}. {prima_cap}, {aspettativa}.', '{prima_cap}. {aspettativa_cap}.'],
  saluto_timido: ['{ciao_cap}... {prima}.', '*{gesto_timido}*'],
  saluto_brontolone: ['{ciao_cap}. Spero non ci sia da aspettare.', '{ciao_cap}. {prima_cap}, vediamo se ne vale la pena.'],
  saluto_entusiasta: ['{ciao_cap}! {prima_cap}, che posto!', '{ciao_cap}! {aspettativa_cap}!'],
  saluto_ironico: ['{ciao_cap}. È questa la fila per il paradiso?', '{ciao_cap}. {prima_cap}: se non mi piace, recensione da una stella.'],
  prima: ['è la prima volta che entro', 'un amico mi ha parlato di questo posto', "ho visto l'insegna da fuori", 'passavo di qui per caso', 'ho letto le recensioni', 'abito qui dietro e non ero mai entrat{o}'],
  aspettativa: ['speriamo bene', 'dicono che il {V} sia speciale', 'sono curios{o}', 'mi fido del passaparola', 'vediamo cosa mi consigli'],
  saluto_reg: ['{ciao_cap}! {tornato_cap}.', '{tornato_cap}! {come_va_cap}?', '*{gesto}* {tornato_cap}.'],
  saluto_reg_brontolone: ['{ciao_cap}. {tornato_cap}, che ci vuoi fare.', 'Sempre qui, eh. Come me.'],
  saluto_reg_entusiasta: ['{ciao_cap}! {tornato_cap}! {come_va_cap}?', 'Eccomiii! {tornato_cap}!'],
  saluto_reg_timido: ['{ciao_cap}... {tornato}.', '*fa un piccolo cenno*'],
  'saluto_reg@giu': ['Ciao... giornata no, oggi.', 'Eccomi. Mi serviva proprio passare.'],
  'saluto_reg@felice': ['Ciao! Oggi è una giornata stupenda!', 'Eccomi! Ho delle notizie bellissime!'],
  tornato: ['eccomi di nuovo', 'sono tornat{o}', 'non riuscivo a stare lontan{o}', 'ormai sono di casa', 'solita ora, solito posto', 'mi mancava questo posto'],
  come_va: ['come va il raccolto', 'tutto bene in serra', 'come gira oggi', 'novità', 'come stai'],
  ricordo_veloce: ["L'ultima volta mi hai servito in un lampo. Rifacciamo?", 'Torno perché qui sei velocissim{o}.'],
  ricordo_lento: ["Speriamo che oggi la fila vada più veloce dell'altra volta...", "L'altra volta ho aspettato un secolo. Oggi?"],
  ricordo_servito: ['Il {X} dell\'altra volta era ottimo!', 'Sono tornat{o} per il bis del {X}.'],
  ricordo_via: ["Ci riprovo. L'altra volta me ne sono andat{o}...", 'Ok, seconda possibilità. Non deludermi.'],
  ricordo_amico: ['Chissà se c\'è anche {X} oggi.', 'Ho detto a {X} di passare, magari arriva.'],
  ricordo_favore: ['Grazie ancora per l\'altra volta, sei stat{o} grande.', 'Ti devo un favore, sai?'],
  ordine: ['{G}g di {V}, {grazie}.', 'Mi dai {G}g di {V}?', 'Vorrei {G}g di {V}.', '{V}, {G}g. {grazie_cap}.'],
  ordine_brontolone: ['{G}g di {V}. E che sia buono.', '{V}. Con calma... ma veloce.'],
  ordine_entusiasta: ["{G}g di {V}! Non vedo l'ora!", 'Dammi il {V}! Tutto il {V}!'],
  ordine_timido: ["Ehm... {G}g di {V}? Se c'è...", '*indica il barattolo* Quello... il {V}.'],
  ordine_ironico: ['{G}g di {V}, e un sorriso se avanza.', 'Il {V}. Per la scienza, ovvio.'],
  ordine_solito: ['Il solito: {G}g di {V}.', 'Lo sai già: {V}!', 'Il mio {V}, come sempre.'],
  ordine_richiesta: ['Eccomi! Hai i {G}g di {V} che ti avevo chiesto?', 'Sono tornat{o}! Allora, il mio {V}?', 'Ciao! Mi hai tenuto da parte il {V}?'],
  grazie: ['grazie', 'per favore', 'se puoi', 'grazie mille'],
  pensiero: ['{scena_cap}. {sensazione_cap}.', '{ora_cap} {desiderio}.', '*{gesto}* {sensazione_cap}.', '{scena_cap}, e {pensierino}.', '{sensazione_cap}: {motivo}.'],
  pensiero_brontolone: ['{scena_cap}. {lamento_cap}.', '*{gesto}* {lamento_cap}. Però non è male.', '{lamento_cap}. Almeno la musica è buona.'],
  pensiero_entusiasta: ['{scena_cap}! {gioia_cap}!', '*{gesto}* {gioia_cap}!', '{ora_cap} {desiderio}! {gioia_cap}!'],
  pensiero_timido: ['*{gesto_timido}*', '{scena_cap}... {piano}.'],
  pensiero_ironico: ['{scena_cap}. {battuta_cap}.', '*{gesto}* {battuta_cap}.'],
  pensiero_filosofo: ['{scena_cap}. {riflessione_cap}.', '{riflessione_cap}.'],
  'pensiero@attesa': ['{lamento_attesa_cap}.', "*guarda l'orologio* {lamento_attesa_cap}.", '{lamento_attesa_cap}... {pensierino}.'],
  'pensiero@pieno': ['Quanta gente, è il posto giusto.', 'Fila lunga: buon segno, no?'],
  'pensiero@vuoto': ['Che bello quando è tranquillo.', 'Nessuno in fila, il paradiso.'],
  'pensiero@felice': ['Oggi gira tutto bene.', 'Mi sento leggerissim{o}.', 'Sono di buon umore, si vede?'],
  'pensiero@giu': ['Giornata storta... speriamo migliori.', '*sospira* Che settimana.', "Oggi non è giornata, ma qui un po' passa."],
  scena: ["l'insegna al neon ronza piano", 'i barattoli brillano come caramelle', 'il pavimento di legno scricchiola', 'fuori passa gente sotto la luna', 'il profumo del {V} arriva fin qui', 'la musica è proprio giusta', 'qualcuno in fila canticchia'],
  sensazione: ['si sta bene', 'mi rilassa', 'mi piace un sacco', 'mi fa sentire a casa', 'ci voleva', 'mi mette di buon umore'],
  piano: ['bello', 'si sta bene', 'mi piace', 'ci voleva'],
  desiderio: ['mi farei una dormita di tre giorni', 'mi guarderei un film sul divano', 'mi mangerei una pizza gigante', 'starei sul tetto a guardare le stelle', 'chiamerei un vecchio amico'],
  gesto: ['si stiracchia', 'tamburella sul bancone', 'canticchia', 'sorride', 'controlla il telefono', "annusa l'aria"],
  gesto_timido: ['guarda per terra', 'si tormenta la manica', 'sorride appena', 'fa un mezzo saluto'],
  motivo: ['la settimana è stata lunghissima', 'domani non lavoro', 'il capo mi ha fatto impazzire', 'ho appena finito un esame', 'ho bisogno di staccare'],
  pensierino: ['tutto il resto può aspettare', 'fuori il mondo corre', 'stasera niente pensieri', 'mi sa che torno presto'],
  lamento: ['la musica è troppo alta', "c'è sempre qualcuno davanti a me", 'i prezzi sono saliti, eh', 'ho le gambe stanche'],
  gioia: ['adoro questo posto', 'che vibes', 'sto benissimo', 'cinque stelle, anzi sei'],
  battuta: ['se aspetto ancora mi crescono le foglie', "dovrei pagare l'affitto, ormai", 'credo di essere diventat{o} fotosintetic{o}', 'mi sono innamorat{o} di un barattolo'],
  riflessione: ['ogni pianta è un piccolo universo', 'in fondo anche noi cresciamo verso la luce', 'chissà se le piante sognano', 'la pazienza è una forma di gentilezza'],
  lamento_attesa: ['ma quanto ci vuole', 'sto mettendo radici', 'dai che si fa notte', "sono in fila da un'era geologica"],
  ora: ['stasera', 'adesso', 'dopo il lavoro', 'prima di tornare a casa'],
  servito: ['{grazie_cap}! {complimento_cap}.', 'Perfetto, {complimento}.', '{complimento_cap}! Ci vediamo presto.'],
  servito_brontolone: ['Era ora. Però {complimento}.', 'Mh. Buono. Non dirlo in giro.'],
  servito_entusiasta: ['Sìì! {complimento_cap}!', 'Grazie milleee! {gioia_cap}!'],
  servito_timido: ['Grazie... davvero.', '*sorride* Grazie.'],
  servito_ironico: ['Ti darei cinque stelle, ma ne ho solo quattro.', 'Perfetto, il mio divano ringrazia.'],
  servito_filosofo: ['Grazie. {riflessione_cap}.', 'Il ciclo si compie. Grazie.'],
  'servito@veloce': ['Già fatto? Sei velocissim{o}!', 'Servizio lampo, così mi piace!', 'Più veloce della luce!'],
  'servito@lento': ['Finalmente... comunque grazie.', 'Ci è voluto, ma eccoci.'],
  'servito@preferita': ['Il mio {V}! Mi conosci bene.', 'Non tradirò mai il {V}.'],
  'servito@mancia': ['Tieni il resto, te lo meriti.', 'Una mancia per le piante.'],
  complimento: ['sei il top', 'qui si sta da dio', 'profuma da paura', 'sempre una garanzia', 'sei gentilissim{o}', 'torno sicuro'],
  non_basta: ['Come, è finito il {V}?', 'Aspetto che raccogli, ok?', 'Il barattolo del {V} è vuoto!'],
  non_basta_brontolone: ['Niente {V}? E io che sono venut{o} a fare?'],
  aspetto_raccolto: ['Il {V} sta crescendo? Aspetto, tranquill{o}.', 'Vedo il barattolo vuoto... raccogli in serra?'],
  via: ['Basta, me ne vado.', "Torno un'altra volta... forse.", 'Troppa attesa per me.'],
  via_brontolone: ['Mai più! ...fino a domani.', 'Me ne vado, e lo dico a tutti.'],
  via_timido: ['*se ne va in silenzio*'],
  via_ironico: ['Torno quando avrete il teletrasporto.'],
  impaziente: ['{lamento_attesa_cap}!', "Ehi, ci sono anch'io!", '*sbuffa*'],
  impaziente_timido: ["*guarda l'orologio*", 'Ehm... scusa...'],
  tocco: ['Ciao! Aspetto il mio turno.', 'Tranquill{o}, aspetto.', 'Ehi! Sì, sono in fila.'],
  tocco_entusiasta: ['Ciaooo! Arrivo arrivo!', 'Sei il miglior negoziante del mondo!'],
  tocco_brontolone: ['Sì sì, aspetto. Che altro posso fare.'],
  tocco_timido: ['Oh! Ehm... ciao.', '*arrossisce*'],
  richiesta: ['Senti, ripasso tra un po\': mi tieni da parte {RG}g di {RV}?', 'Mi fai un favore? Tienimi {RG}g di {RV}, torno più tardi!', 'Stasera ho gente a casa: mi metti da parte {RG}g di {RV}?'],
  richiesta_ok: ['Sapevo di poter contare su di te!', 'Me l\'hai tenuto! Sei un mito.', 'Perfetto, stasera faccio un figurone.'],
  richiesta_ko: ['Niente? Pensavo di poter contare su di te...', 'Peccato, me l\'avevi promesso.'],
  apri: ['Anche tu qui per il {V}?', 'Che fila oggi, eh?', 'Scusa, è buono il {V}?', 'Prima volta qui?'],
  apri_brontolone: ['Questa fila non finisce mai, eh?'],
  risposta: ["Eh sì, ormai è un rito.", "Sì! Me l'hanno consigliato.", 'Già, ma ne vale la pena.', 'Ahah, vero.'],
  risposta_brontolone: ['Mh. Sì.', 'Non parlarmene.'],
  risposta_entusiasta: ['Sìì! È il mio posto preferito!'],
  risposta_timido: ['Ah... sì.', '*annuisce*'],
  risposta_ironico: ["No, sono qui per l'idromassaggio."],
  reazione: ['Ahah, mi piaci.', 'Ma dai! Pensa te.', 'Ti capisco benissimo.', 'Vero!'],
  'reazione@comune': ["Anch'io! Dobbiamo parlarne meglio.", 'No, ma siamo uguali!'],
  reazione_brontolone: ['Mh, se lo dici tu.', 'Bah.'],
  apri_amico: ['Ehi {X}! Che ci fai qui?', '{X}! Ti stavo pensando.', "Guarda chi c'è: {X}!"],
  risp_amico: ['{X}! Che bello vederti!', 'Lo sapevo che ti trovavo qui.'],
  saluta_amico: ['Ehi {X}! Sei qui anche tu!', '{X}! Ciao!'],
  apri_rivale: ['Oh. {X}.', 'Ancora tu, {X}?'],
  risp_rivale: ['Già. Purtroppo.', 'Non cominciare.']
};
GRAM['pensiero@chill'] = ['Questo pouf mi sta abbracciando.', 'Si sta da dio qui, non mi alzo più.', '*soffia un anello di fumo* Visto? Perfetto.', 'Ma il gatto ci sta giudicando?', 'Che pace...', 'Dieci minuti e torno operativ{o}. Forse.', 'Questa musica ormai è dentro di me.', 'Il fumo fa le forme... quello è un drago.', 'Ho appena capito il senso della vita. Già dimenticato.'];
GRAM['pensiero@pioggia'] = ['Fuori diluvia, qui dentro si sta da dio.', 'Ho le scarpe fradicie, ma ne valeva la pena.', 'Con questa pioggia non esco più.'];
GRAM['pensiero@notte'] = ["A quest'ora il mondo è più gentile.", 'Gente della notte, la mia gente.'];
GRAM.chill_siede = ['Mi siedo un attimo, che si sta bene.', 'Dieci minuti di chill, me li merito.', 'Ah, finalmente seduto.', 'Questo posto è la mia seconda casa.'];
GRAM.chill_via = ['Vado a casa a fissare il soffitto.', 'Grazie di tutto, ci vediamo!', 'Torno a casa leggero leggero.', 'Che chill. Alla prossima!'];
GRAM.snack = ['Mi porti delle patatine?', 'Ho una fame pazzesca...', 'Una bibita fresca?', 'Avete i biscotti?'];
GRAM.gatto = ['Che gatto carino!', 'Gin! Ciao Gin!', 'Quel gatto è il vero capo qui.', 'Anche io voglio le coccole!'];
GRAM.offre = ['Offro io il prossimo giro, {X}!', '{X}, questo snack è per te.', 'Tieni {X}, ne ho preso uno in più.', 'Stasera paga {N}, {X}. Non discutere.', '{X}, ti passo la mia? È di quella buona.'];
GRAM.grazie_offerta = ['Ma dai, {X}! Grazie!', 'Sei un tesoro, {X}.', 'La prossima tocca a me, giuro.', 'Ecco perché ti voglio bene, {X}.'];
GRAM.apri_coppia = ['Amore! Ti ho tenuto il posto.', '{X}, sei arrivat{o} finalmente!', 'Eccoti, {X}. Mi mancavi già.'];
GRAM.risp_coppia = ['Ciao amore mio.', 'Non potevo stare lontan{o}, {X}.', '*sorride come un ebete*'];
GRAM.litigio_a = ['{X}. Mi devi ancora delle scuse.', 'Guarda chi si vede. {X}.', 'Non fingere di non vedermi, {X}.'];
GRAM.litigio_b = ['Scuse? Tu le devi a me!', 'Non cominciare, {X}.', 'Ancora con questa storia?'];
GRAM.litigio_c = ['Lasciamo stare. Per ora.', 'Bah. Contento tu.', '*sbuffa e guarda altrove*'];
GRAM.reazione_notizia = ['Ma dai! Non ci credo.', 'Lo sapevo! Si vedeva.', 'Davvero? Raccontami tutto.', 'Il quartiere è una soap opera.', 'Pazzesco. Lo devo scrivere su Fumo.'];
GRAM.incoraggia = ['Ce la fai di sicuro!', 'Io tifo per te.', 'Sei la persona più testarda che conosco: andrà bene.', 'Se ti serve una mano, chiama.', 'Dai che manca poco!'];
const TEMI = {
  musica: { d: ['Che musica ascolti ultimamente?'], r: ['Ho scoperto un gruppo pazzesco ieri sera.', 'Canto sotto la doccia, conta?', 'Il vinile di mio padre suona ancora benissimo.', 'Solo vinili, ormai.', 'Lo-fi tutto il giorno.', 'Rap italiano, a palla.'] },
  serie: { d: ['Stai guardando qualche serie?'], r: ['Ne ho finita una in un weekend, sono distrutt{o}.', 'Quella coi draghi, ovvio.', 'Una al giorno, è un problema.', 'Mi hanno spoilerato tutto, che rabbia.'] },
  calcio: { d: ['Hai visto la partita?'], r: ['Abbiamo perso, non voglio parlarne.', 'Gioco a calcetto il giovedì, sono una frana.', 'Non me ne parlare, che disastro.', "Abbiamo vinto all'ultimo minuto!"] },
  cucina: { d: ['Cosa cucini stasera?'], r: ['Ho bruciato la pasta. L\'acqua, intendo.', 'Domenica lasagne per tutti.', 'Pasta e patate, la mia specialità.', 'Stasera ordino, onestamente.'] },
  viaggi: { d: ['Dove vorresti andare?'], r: ['Sogno un\'isola senza wifi.', 'Un giro in camper, prima o poi.', 'Giappone, prima o poi.', 'Islanda, per vedere l\'aurora.'] },
  videogiochi: { d: ['Giochi a qualcosa?'], r: ['Ho comprato un gioco di coltivazione. Ironico, no?', 'Gioco online con mia nonna.', 'Ci gioco fino alle tre di notte.', 'Sono bloccat{o} al boss finale da settimane.'] },
  arte: { d: ['Disegni ancora?'], r: ['Faccio ritratti al parco la domenica.', 'Ho dipinto il gatto del negozio!', 'Sto dipingendo piante, guarda caso.', "Ho il blocco dell'artista."] },
  piante: { d: ['Hai piante a casa?'], r: ['Le mie piante mi odiano.', 'Ho un ficus che si chiama Gianfranco.', 'Un cactus, e muore pure lui.', 'Ho una giungla in salotto.'] },
  lavoro: { d: ['Come va il lavoro?'], r: ['Lavoro da casa, parlo col frigo.', 'Ho chiesto un aumento. Mi hanno dato un portachiavi.', 'Il capo è un incubo.', 'Turno di notte, sono uno zombie.'] },
  universo: { d: ['Secondo te ci sono gli alieni?'], r: ['Stanotte ho visto una stella cadente.', 'Se gli alieni esistono, spero fumino.', 'Ci stanno guardando, ne sono sicur{o}.', 'Siamo polvere di stelle.'] },
  gatti: { d: ['Hai animali?'], r: ['Il mio gatto ha imparato ad aprire il frigo.', 'Ho tre gatti e zero divani integri.', 'Il mio gatto mi ignora, lo adoro.', 'Due gatti e un pesce rosso.'] },
  palestra: { d: ['Vai ancora in palestra?'], r: ['Ho fatto yoga e mi sono addormentat{o}.', 'Oggi gambe. Domani non cammino.', 'Tre volte a settimana, in teoria.', 'La tessera ce l\'ho, conta?'] },
  pettegolezzi: { d: ['Hai saputo le ultime?'], r: ['Me l\'ha detto Rocco, quindi è vero.', 'Non ti dico niente... ok, ti dico tutto.', 'Racconta tutto!', 'Non ci credo!'] }
};
const TEMI_K = Object.keys(TEMI);
