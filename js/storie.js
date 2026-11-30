// STORIE A CAPITOLI: cinque personaggi fissi che tornano. Ogni volta che li servi si apre il capitolo successivo:
// dialoghi illustrati, a volte una scelta che cambia il seguito, e alla fine un premio che resta per sempre.
// Testo: {o} = o/a di chi parla. Le righe con «se» compaiono solo se quella scelta è stata fatta.
'use strict';
const STORIE = [
  { id: 'rocco', n: 'Rocco', f: 0, tr: ['brontolone', 'generoso'], lv: 2, look: { sk: '#e0ac69', hc: '#e8e0d0', hs: 5, sh: '#3a3a5a', pa: '#5c4033', sc: '#22222e', acc: 'barba', ac: '#8a8a9a', jk: '#6b705c', tall: 0 },
    tit: 'Il vicino brontolone', premio: 'Recensione a 5 stelle: +10% clienti per sempre', bon: { flow: 0.1 },
    cap: [
      { t: 'La puzza', l: ['Buonasera. Sono Rocco, abito qui sopra.', 'Da quando avete aperto, il mio balcone profuma di... foresta.', 'Non è una lamentela. Cioè sì, è una lamentela.'] },
      { t: 'Il gatto', l: ['Ancora io. Il vostro gatto stamattina era sul mio balcone.', 'Ha dormito sulla mia sedia. Tre ore.', 'Non l\'ho cacciato. Non dirlo a nessuno.'],
        ch: { q: 'Rocco sembra meno arrabbiato. Cosa fai?', a: [{ t: 'Gli regalo un barattolino', f: 'regalo', r: 'Un regalo? A me? ...Ma guarda te. Grazie.' }, { t: 'Gli chiedo scusa per l\'odore', f: 'scuse', r: 'Scuse accettate. Più o meno.' }] } },
      { t: 'Il balcone', l: ['Ho piantato del basilico sul balcone.', { se: 'regalo', s: 'Quel barattolino mi ha fatto dormire come non mi succedeva da anni.' }, { se: 'scuse', s: 'Ci ho pensato: quell\'odore non è poi così male.' }, 'Mia moglie dice che sono più simpatico. Esagera.'] },
      { t: 'La recensione', l: ['Ho una cosa da confessare.', 'Ho scritto una recensione del negozio. Cinque stelle.', 'Ho scritto «il negoziante è una brava persona». Non montarti la testa.'] }
    ] },
  { id: 'rosa', n: 'Nonna Rosa', f: 1, tr: ['generoso', 'gattaro'], lv: 3, look: { sk: '#f6d5b8', hc: '#e8e0d0', hs: 4, sh: '#9b5de5', pa: '#5b4a6b', sc: '#5c4033', acc: 'occhiali', ac: '#fff', jk: '', tall: 0 },
    tit: 'La nonna e il suo orto', premio: 'Il quaderno di Rosa: le piante crescono il 10% più in fretta', bon: { grow: 0.1 },
    cap: [
      { t: 'Le ginocchia', l: ['Buonasera, tesoro. Mi chiamo Rosa.', 'Il dottore dice che per le mie ginocchia serve qualcosa che rilassi.', 'Ai miei tempi bastava la camomilla. Ma i tempi cambiano, eh!'] },
      { t: 'L\'orto', l: ['Sai che ho un orto? Pomodori, zucchine, basilico.', 'Le tue piante però sono più belle delle mie. Qual è il segreto?'],
        ch: { q: 'Cosa le rispondi?', a: [{ t: 'Tanta luce e pazienza', f: 'luce', r: 'Luce e pazienza... come per i nipoti!' }, { t: 'Gli parlo ogni mattina', f: 'parla', r: 'Anch\'io parlo ai pomodori! Pensavo di essere matta.' }] } },
      { t: 'Il nipote', l: ['Mio nipote Teo vuole aprire un negozio come il tuo.', 'Gli ho detto: vai a imparare da quel bravo ragazzo.', 'Se passa, trattamelo bene.'] },
      { t: 'La gara', l: ['Domenica c\'è la gara degli orti del quartiere!', { se: 'luce', s: 'Ho messo i pomodori al sole tutto il giorno, come mi hai detto.' }, { se: 'parla', s: 'Ho parlato ai pomodori ogni mattina. Mi hanno risposto, giuro.' }, 'Incrociamo le dita.'] },
      { t: 'Il quaderno', l: ['Ho vinto! Primo premio!', 'Ti ho portato il mio quaderno: cinquant\'anni di trucchi per far crescere le piante.', 'Tienilo tu. Io ormai lo so a memoria.'] }
    ] },
  { id: 'giulia', n: 'Giulia', f: 1, tr: ['ansioso', 'nerd'], lv: 4, look: { sk: '#f1c27d', hc: '#3a2418', hs: 2, sh: '#4dd2ff', pa: '#1d3557', sc: '#f4f4f4', acc: 'occhiali', ac: '#fff', jk: '', tall: 0 },
    tit: 'La tesi di botanica', premio: 'Il metodo di Giulia: il raccolto perfetto dura 1 secondo in più', bon: { perf: 1 },
    cap: [
      { t: 'La tesi', l: ['Ciao... sono Giulia. Studio botanica.', 'Sto scrivendo la tesi sulla crescita delle piante sotto le luci LED.', 'Non dormo da tre giorni. Mi serve qualcosa per calmarmi.'] },
      { t: 'La richiesta', l: ['Senti, posso farti una domanda strana?', 'Potrei studiare le tue piante? Solo guardarle, prendere appunti.'],
        ch: { q: 'Giulia vuole studiare la tua serra.', a: [{ t: 'Certo, vieni quando vuoi', f: 'si', r: 'Davvero?! Grazie, grazie, grazie!' }, { t: 'Ti mando delle foto', f: 'foto', r: 'Anche le foto vanno benissimo. Sei gentilissim{x}.' }] } },
      { t: 'I dati', l: [{ se: 'si', s: 'Ho passato ore nella tua serra. Le tue piante sono un sogno.' }, { se: 'foto', s: 'Ho analizzato le tue foto pixel per pixel.' }, 'Ho scoperto una cosa: c\'è un momento preciso in cui il raccolto è perfetto.', 'Ci sto lavorando.'] },
      { t: 'La discussione', l: ['Domani discuto la tesi. Ho una paura folle.', 'Il professore è famoso per far piangere gli studenti.', 'Se va male, torno qui e mi siedo sul divano per sempre.'] },
      { t: 'Dottoressa', l: ['CENTODIECI E LODE!', 'Il professore ha detto che è il lavoro più bello dell\'anno.', 'Nei ringraziamenti ci sei tu. Ecco il mio metodo: ora è anche tuo.'] }
    ] },
  { id: 'loop', n: 'DJ Loop', f: 0, tr: ['artista', 'chiacchierone'], lv: 5, look: { sk: '#8d5524', hc: '#ff6fcf', hs: 7, sh: '#1b1420', pa: '#22222e', sc: '#ff4fd8', acc: 'cuffie', ac: '#5dff9b', jk: '#7a3cff', tall: 1 },
    tit: 'La prima serata', premio: 'Il mixtape di DJ Loop: un disco nuovo nel giradischi', bon: { disco: 1 },
    cap: [
      { t: 'Le cuffie', l: ['Yo! Mi chiamano DJ Loop.', 'Faccio musica in camera mia. Per ora mi ascoltano mia madre e il mio criceto.', 'Ma un giorno suonerò davanti a mille persone.'] },
      { t: 'Il genere', l: ['Devo scegliere il mio stile per la prima serata.', 'Tu che ne capisci di vibes: cosa suono?'],
        ch: { q: 'Che musica consigli a DJ Loop?', a: [{ t: 'Lo-fi rilassato', f: 'lofi', r: 'Lo-fi... morbido, caldo. Sì, mi piace.' }, { t: 'Reggae solare', f: 'reggae', r: 'Reggae! Il sole in cuffia. Ci sto.' }] } },
      { t: 'Il criceto', l: ['Ho fatto ascoltare il pezzo nuovo al criceto.', 'Ha smesso di correre sulla ruota e si è messo a ballare. Giuro.', 'È un segno.'] },
      { t: 'La serata', l: ['Stasera suono al locale qui all\'angolo!', { se: 'lofi', s: 'Tutto lo-fi, come mi hai detto tu.' }, { se: 'reggae', s: 'Tutto reggae, sole e good vibes.' }, 'Se va bene, ti porto un regalo.'] },
      { t: 'Il mixtape', l: ['C\'erano CENTO persone. CENTO!', 'Un tipo mi ha chiesto il numero per un festival.', 'Questo mixtape è per il tuo giradischi. L\'ho chiamato «Notte Viola».'] }
    ] },
  { id: 'zoe', n: 'Zoe', f: 1, tr: ['allegro', 'chiacchierone'], lv: 6, look: { sk: '#f6d5b8', hc: '#5dd0ff', hs: 1, sh: '#ff4fd8', pa: '#2b3a67', sc: '#f4f4f4', acc: 'sole', ac: '#fff', jk: '', tall: 0 },
    tit: 'L\'influencer', premio: 'Il video virale: +15% di prezzo pagato dai clienti', bon: { price: 0.15 },
    cap: [
      { t: 'Il telefono', l: ['Ciao ciao! Sono Zoe, forse mi conosci dai social.', 'No? Va bene, mi conoscerai.', 'Questo posto è super estetico. Posso fare due foto?'] },
      { t: 'Il contenuto', l: ['I miei follower vogliono vedere il negozio!', 'Faccio un video: cosa mostro?'],
        ch: { q: 'Cosa mostra Zoe nel video?', a: [{ t: 'La serra con le luci rosa', f: 'serra', r: 'Le luci rosa! Saranno pazzi di questo.' }, { t: 'Il gatto Gin', f: 'gatto', r: 'Il GATTO! Su internet i gatti vincono sempre.' }] } },
      { t: 'I commenti', l: [{ se: 'serra', s: 'Il video della serra ha diecimila like!' }, { se: 'gatto', s: 'Gin ha più follower di me. Sono gelosa.' }, 'Tutti chiedono dov\'è questo posto. Non ho detto niente. Per ora.'] },
      { t: 'Virale', l: ['È successo. Il video è esploso.', 'Un milione di visualizzazioni in una notte!', 'Preparati: da oggi la gente farà la fila per venire qui. E pagherà volentieri.'] }
    ] }
];
const STM = {}; STORIE.forEach(s => (STM[s.id] = s));
const stDi = id => S.st[id] || (S.st[id] = { c: 0, t: -999, f: {} });
const bonus = k => STORIE.reduce((a, s) => a + (stDi(s.id).c >= s.cap.length && s.bon[k] ? s.bon[k] : 0), 0);
// un personaggio è pronto se il livello basta, la sua storia non è finita e è passato un po' dall'ultimo capitolo
function storiaPronta() {
  const pres = new Set(custs.map(c => c.id));
  return STORIE.find(s => S.level >= s.lv && stDi(s.id).c < s.cap.length && S.pt - stDi(s.id).t > 75 && !pres.has('st_' + s.id)) || null;
}
// il dialogo: ritratto, nome, testo che si scrive da solo, avanti / scelte
let DLG = null;
function apriStoria(id, c) {
  const s = STM[id], st = stDi(id), cap = s.cap[st.c]; if (!cap) return;
  const righe = cap.l.filter(x => typeof x === 'string' || st.f[x.se]).map(x => (typeof x === 'string' ? x : x.s).replace(/\{o\}/g, s.f ? 'a' : 'o').replace(/\{x\}/g, 'o'));
  DLG = { s, cap, righe, i: 0, k: 0, scelta: false, risp: null, c };
  const el = $('#storia'); el.classList.add('on'); el.querySelector('.sn').textContent = s.n; el.querySelector('.st').textContent = `Capitolo ${st.c + 1} di ${s.cap.length} · ${cap.t}`;
  ritratto(s); renderDlg(); SFX.up();
}
function ritratto(s) { const c = $('#storia canvas'), x = c.getContext('2d'); c.width = 32; c.height = 36; const old = g; g = x; g.clearRect(0, 0, 32, 36); g.fillStyle = '#2a1a44'; g.fillRect(0, 0, 32, 36); drawPerson(16, 40, s.look, { dir: 1, mood: 0.6, blink: false }); g = old; }
function renderDlg() {
  const d = DLG, el = $('#storia'), tx = el.querySelector('.tx'), bt = el.querySelector('.bt');
  if (d.risp) { tx.textContent = d.risp; bt.innerHTML = '<button data-d="fine">CONTINUA</button>'; return; }
  if (d.i < d.righe.length) { tx.textContent = d.righe[d.i].slice(0, d.k); bt.innerHTML = `<button data-d="avanti">${d.k < d.righe[d.i].length ? '...' : 'AVANTI ▶'}</button>`; return; }
  if (d.cap.ch && !d.scelta) { tx.textContent = d.cap.ch.q; bt.innerHTML = d.cap.ch.a.map((a, i) => `<button data-d="ch" data-i="${i}">${esc(a.t)}</button>`).join(''); return; }
  chiudiCapitolo();
}
function stepDlg(dt) { if (!DLG || DLG.risp || DLG.i >= DLG.righe.length) return; const r = DLG.righe[DLG.i]; if (DLG.k < r.length) { DLG.k = Math.min(r.length, DLG.k + dt * 45); DLG.k = Math.floor(DLG.k) === DLG.k ? DLG.k : DLG.k; const before = $('#storia .tx').textContent.length; renderDlg(); if (Math.floor(DLG.k) % 3 === 0 && Math.floor(DLG.k) !== before) tone(520 + Math.random() * 80, 0.03, 'square', 0.03); } }
$('#storia').addEventListener('click', e => {
  const b = e.target.closest('button[data-d]'); if (!b || !DLG) return; const k = b.dataset.d;
  if (k === 'avanti') { const r = DLG.righe[DLG.i]; if (DLG.k < r.length) DLG.k = r.length; else { DLG.i++; DLG.k = 0; } }
  if (k === 'ch') { const a = DLG.cap.ch.a[+b.dataset.i]; stDi(DLG.s.id).f[a.f] = 1; DLG.scelta = true; DLG.risp = a.r.replace(/\{x\}/g, 'o'); SFX.tap(); }
  if (k === 'fine') { DLG.risp = null; }
  renderDlg();
});
function chiudiCapitolo() {
  const d = DLG, s = d.s, st = stDi(s.id); DLG = null; $('#storia').classList.remove('on');
  st.c++; st.t = S.pt; const fine = st.c >= s.cap.length, soldi = Math.round(60 * Math.pow(1.4, S.level)), xp = 4 + S.level;
  earn(soldi); addXP(xp); coinsFrom(W / 2, H / 2, 6);
  if (fine) { const c0 = d.c; if (c0 && !c0.reg) diventaHabitue(c0); const rg = regDi('st_' + s.id); if (rg) { rg.v = Math.max(rg.v, 2); notizia('storia', rg, null, s.tit + ': ' + s.cap[s.cap.length - 1].t); postFumo(rg, null, 'vita'); }
    annuncia('STORIA COMPLETATA', s.n + ' · ' + s.premio); scossa(0.6); if (s.bon.disco) { S.disco = 3; toast('🎶 Nel giradischi: «Notte Viola» di DJ Loop'); } }
  else toast(`📖 ${s.n}: capitolo ${st.c}/${s.cap.length} · +€${fmt(soldi)}`);
  if (d.c && d.c.reg) { d.c.reg.aff = clamp(d.c.reg.aff + 10, -50, 100); }
  save();
}
function storieHTML() {
  const vis = STORIE.filter(s => S.level >= s.lv || stDi(s.id).c > 0);
  if (!vis.length) return '<p class="note">Le storie iniziano al livello 2: qualcuno di speciale passerà in negozio.</p>';
  return vis.map(s => { const st = stDi(s.id), fine = st.c >= s.cap.length;
    return `<div class="card ${fine ? 'req' : ''}"><div class="ic">📖</div><div class="tx"><h4>${esc(s.n)} <small>${esc(s.tit)}</small></h4><p>${fine ? '✅ ' + esc(s.premio) : `Capitolo ${st.c}/${s.cap.length}${st.c ? ' · ultimo: ' + esc(s.cap[st.c - 1].t) : ' · non ancora iniziata'}`}</p><div class="pb"><i style="width:${(st.c / s.cap.length) * 100}%;background:#ffd84a"></i></div></div></div>`; }).join('')
    + STORIE.filter(s => S.level < s.lv && !stDi(s.id).c).map(s => `<div class="card locked"><div class="ic">🔒</div><div class="tx"><h4>???</h4><p>Arriva al livello ${s.lv}</p></div></div>`).join('');
}
