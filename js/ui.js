// Interfaccia: HUD, barra delle stanze, pannelli, scelta dei semi, guida, tocchi sulla scena.
'use strict';
let started = false;
/* ---------- stanze ---------- */
function vaiA(room) { if (room === 'magazzino' && !magAperto()) { if (S.level >= 4) { toast('Apri il Magazzino da POTENZIA'); apriPanel('up'); } else toast('Il Magazzino si apre al livello 4'); SFX.err(); return; }
  if (room === 'chill' && !chillAperta()) { if (S.level >= 5) { toast('Apri la Chill Zone da POTENZIA'); apriPanel('up'); } else toast('La Chill Zone si apre al livello 5'); SFX.err(); return; } if (S.room === room) return; S.room = room; SFX.tap(); chiudiSemi(); renderNav(); }
function renderNav() {
  document.querySelectorAll('#nav [data-room]').forEach(b => b.classList.toggle('on', b.dataset.room === S.room));
  $('#bMag').classList.toggle('lock', !magAperto()); $('#bMag .lk2').textContent = magAperto() ? '' : S.level >= 4 ? ' 🔓' : ' LV4';
  $('#bChill').classList.toggle('lock', !chillAperta()); $('#bChill .lk').textContent = chillAperta() ? '' : S.level >= 5 ? ' 🔓' : ' LV5';
  $('#ripianto').style.display = S.room === 'serra' ? 'flex' : 'none';
}
/* ---------- HUD ---------- */
let shown = S.money;
function hud(dt) {
  shown += (S.money - shown) * Math.min(1, dt * 10); if (Math.abs(S.money - shown) < 1) shown = S.money;
  $('#money b').textContent = fmt(shown); const fz = fase(); $('#ora').textContent = (meteo.pioggia ? '🌧️' : FASE_IC[fz]) + ' ' + fz;
  const inChill = custs.filter(c => c.room === 'chill' && c.snack > 0).length; badge('#bChill', S.room !== 'chill' ? inChill : 0);
  $('#lvl b').textContent = 'LV ' + S.level; $('#lvl i').style.width = (S.xp / xpNeed(S.level)) * 100 + '%'; $('#lvl em').textContent = '★' + S.rating.toFixed(1).replace('.', ',');
  const pronte = S.plants.filter((p, i) => p && i < S.pots && (p.g >= 1 || p.bug || (p.w < 0.3 && lv('irrigazione') < 3))).length, inFila = queue().filter(c => c.state === 'q').length;
  badge('#bSerra', S.room !== 'serra' ? pronte : 0); badge('#bNeg', S.room !== 'negozio' ? inFila : 0);
  badge('#bUp', UPS.filter(u => upVisibile(u) && lv(u.id) < u.max && S.money >= upCost(u)).length + STRAINS.filter(s => !unlockedStrain(s) && S.level >= s.lv && S.money >= s.cost).length);
  badge('#bMis', S.ms.filter(m => m.done).length + (S.ord && S.ord.att && scorteTot(S.ord.att.s) >= S.ord.att.g ? 1 : 0) + (S.ord && !S.ord.att ? S.ord.off.length : 0)); badge('#bQ', (S.gaz.ed[0] && S.gaz.ed[0].n > (S.gaz.letto || 0) ? 1 : 0) + (S.so.nuovi || 0)); $('#bMis').style.display = S.level >= 2 ? '' : 'none'; if (S.ord && S.ord.off.length && S.level >= 3) $('#bMis').style.display = '';
  const s = SM[S.sel]; $('#ripianto i').style.background = s.c; $('#ripianto span').textContent = s.n;
  if (panel) { panelT -= dt; if (panelT <= 0) { panelT = 1; renderPanelLive(); } }
}
function badge(sel, n) { const b = $(sel + ' .bd'); if (!b) return; b.textContent = n; b.style.display = n > 0 ? '' : 'none'; }

/* ---------- guida: un passo alla volta, solo quando serve ---------- */
function guida() {
  let t = '';
  const sete = S.plants.some((p, i) => p && i < S.pots && p.w < 0.3 && p.g < 1), pronta = S.plants.some((p, i) => p && i < S.pots && p.g >= 1);
  if (!S.tut.w && sete && S.room === 'serra') t = 'Tocca la pianta con la goccia per annaffiarla';
  else if (!S.tut.h && pronta && S.room === 'serra') t = 'Quando compare la stella, tocca la pianta per raccogliere';
  else if (!S.tut.s && queue().some(c => c.state === 'q') && S.room === 'serra' && S.harvested > 0) t = 'Ci sono clienti! Vai nel NEGOZIO qui sotto';
  else if (!S.tut.s && S.room === 'negozio' && queue().some(c => c.idx === 0 && c.state === 'q')) t = 'Tocca il cliente al bancone per vendergli quello che chiede';
  else if (S.tut.s && !S.tut.p && S.money >= 120 && S.level >= 2) t = 'Hai abbastanza soldi: apri POTENZIA';
  else if (!S.tut.pf && S.level >= 2 && S.room === 'serra' && S.plants.some((p, i) => p && i < S.pots && p.rdy != null && S.pt - p.rdy < perfT())) t = 'Stella grande e dorata: raccogli SUBITO per il raccolto perfetto!';
  else if (!S.tut.sn && S.room === 'chill' && custs.some(c => c.room === 'chill' && c.snack > 0)) t = 'Tocca lo snack sopra un cliente per servirlo';
  const e = $('#hint'); if (e.dataset.t !== t) { e.dataset.t = t; e.textContent = t; e.classList.toggle('on', !!t); }
}

/* ---------- scelta dei semi ---------- */
let semiPot = -1;
function apriSemi(i, soloRipianto) {
  semiPot = i; const el = $('#semi'), ss = S.unl.map(id => SM[id]);
  el.innerHTML = `<h6>${soloRipianto ? 'COSA RIPIANTI DOPO OGNI RACCOLTO?' : 'COSA PIANTI QUI?'}</h6>${ss.map(s => `<button data-s="${s.id}" class="${s.id === S.sel ? 'on' : ''} ${!soloRipianto && S.money < s.seed ? 'no' : ''}" style="--c:${s.c}"><i></i><span>${esc(s.n)}<em>${Math.round(s.g / growMul())}s · ${s.y}g · €${s.p}/g</em></span><b>€${s.seed}</b></button>`).join('')}
  ${STRAINS.filter(s => !unlockedStrain(s)).slice(0, 1).map(s => `<p class="nx">Prossima: ${esc(s.n)} · ${S.level >= s.lv ? 'si compra in Varietà' : 'livello ' + s.lv}</p>`).join('')}`;
  el.classList.add('on');
  if (i >= 0) { const [x, y] = toCss(SL[i].x, SL[i].y - 30); el.style.left = clamp(x - 120, 8, W - 248) + 'px'; el.style.top = clamp(y - el.offsetHeight - 6, 8, H - el.offsetHeight - 70) + 'px'; }
  else { el.style.left = '12px'; el.style.top = clamp(H - el.offsetHeight - 120, 8, H) + 'px'; }
  SFX.tap();
}
function chiudiSemi() { $('#semi').classList.remove('on'); semiPot = -1; }
$('#semi').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (!b) return; const s = SM[b.dataset.s]; S.sel = s.id; if (semiPot >= 0 && !S.plants[semiPot]) pianta(semiPot, s.id); else toast('Dopo ogni raccolto ripianti ' + s.n); chiudiSemi(); });
addEventListener('pointerdown', e => { if ($('#semi').classList.contains('on') && !$('#semi').contains(e.target) && !e.target.closest('#ripianto')) chiudiSemi(); }, true);
$('#ripianto').addEventListener('click', () => apriSemi(-1, true));

/* ---------- pannelli ---------- */
let panel = null, pSig = '', qTab = 'gente', panelT = 0, impAperto = false, installPrompt = null;
function apriPanel(k) { panel = k; $('#panel').classList.add('on'); pSig = ''; renderPanel(); SFX.tap(); if (k === 'up') S.tut.p = 1; }
function chiudiPanel() { panel = null; $('#panel').classList.remove('on'); }
function renderPanelLive() { renderPanel(); }
function renderPanel() {
  if (!panel) return; let h = '', t = '';
  if (panel === 'up') {
    t = 'POTENZIA';
    const vaso = S.pots < 10 ? `<div class="card"><div class="ic">🪴</div><div class="tx"><h4>Nuovo vaso <small>${S.pots}/10</small></h4><p>Una pianta in più in serra</p></div>${S.level >= nextPotLv() ? `<button class="btn ${S.money >= potCost(S.pots) ? '' : 'no'}" data-a="vaso">€${fmt(potCost(S.pots))}</button>` : `<button class="btn lock">LV ${nextPotLv()}</button>`}</div>` : '';
    h += vaso + UPS.map(u => { const l = lv(u.id), mx = l >= u.max, c = upCost(u), vis = upVisibile(u);
      return `<div class="card ${vis ? '' : 'locked'}"><div class="ic">${{ lampade: '💡', barattoli: '🫙', laboratorio: '🧪', magazzino: '📦', magazziniere: '🦺', giardiniere: '👩‍🌾', irrigazione: '💧', insegna: '✨', arredo: '🪴', coccinelle: '🐞', commesso: '🧑‍🌾', chill: '🛋️' }[u.id]}</div><div class="tx"><h4>${u.n} <small>${'■'.repeat(l)}${'□'.repeat(u.max - l)}</small></h4><p>${vis ? (mx ? u.d(l) : u.d(l + 1)) : 'Si sblocca al livello ' + u.lv}</p></div>${!vis ? `<button class="btn lock">LV ${u.lv}</button>` : mx ? '<button class="btn lock">MAX</button>' : `<button class="btn ${S.money >= c ? '' : 'no'}" data-a="up" data-u="${u.id}">€${fmt(c)}</button>`}</div>`; }).join('');
  }
  if (panel === 'var') {
    t = 'VARIETÀ';
    if (S.level >= 8) h += `<button class="btn big ${labAperto() ? 'pink' : 'no'}" data-a="lab">🧪 LABORATORIO INCROCI${labAperto() ? '' : ' · costruiscilo in Potenzia'}</button>`;
    h += '<p class="note">Quelle sbloccate puoi piantarle in serra. Più sono rare, più valgono al grammo ma crescono più lente.</p>' + STRAINS.map(s => { const un = unlockedStrain(s), can = S.level >= s.lv;
      return `<div class="card ${un || can ? '' : 'locked'}"><div class="ic sw" style="--c:${s.c}"></div><div class="tx"><h4>${esc(s.n)}${s.bred ? ' <small>🧪 creata da te</small>' : ''}</h4><p>€${s.p}/g · ${s.y}g a pianta · ${Math.round(s.g / growMul())}s · seme €${s.seed}</p><p>${EF_IC[s.ef]} ${s.ef} · ${s.ar.join(', ')} · in barattolo ${Math.floor(S.stock[s.id] || 0)}g</p></div>${un ? `<button class="btn ${S.sel === s.id ? 'gold' : ''}" data-a="sel" data-s="${s.id}">${S.sel === s.id ? 'RIPIANTO' : 'USA'}</button>` : can ? `<button class="btn ${S.money >= s.cost ? 'pink' : 'no'}" data-a="unl" data-s="${s.id}">€${fmt(s.cost)}</button>` : `<button class="btn lock">LV ${s.lv}</button>`}</div>`; }).join('');
  }
  if (panel === 'mis') {
    t = 'IMPEGNI'; h += '<h5>Ordini grossi</h5>' + ordiniHTML() + '<h5>Missioni</h5>';
    h += '<p class="note">Sempre e solo cose che puoi già fare. Completale per soldi ed esperienza.</p>' + S.ms.map((m, i) => `<div class="card"><div class="ic">${m.done ? '✅' : '🎯'}</div><div class="tx"><h4>${esc(MT[m.t](m))}</h4><p>${fmt(m.have)}/${fmt(m.need)} · €${fmt(m.rew)} + ${m.xp} XP</p><div class="pb"><i style="width:${(m.have / m.need) * 100}%"></i></div></div>${m.done ? `<button class="btn gold" data-a="claim" data-i="${i}">RISCATTA</button>` : ''}</div>`).join('');
  }
  if (panel === 'cl') { t = 'QUARTIERE'; h += `<div class="qtabs">${[['gente', '👥 Gente'], ['staff', '🧑‍🔧 Staff'], ['gaz', '📰 Gazzetta'], ['fumo', '📱 Fumo'], ['storie', '📖 Storie']].map(([k, n]) => `<button class="${qTab === k ? 'on' : ''}" data-a="qt" data-t="${k}">${n}</button>`).join('')}</div>`;
    h += qTab === 'gaz' ? gazzettaHTML() : qTab === 'fumo' ? fumoHTML() : qTab === 'storie' ? storieHTML() : qTab === 'staff' ? staffHTML() : famaHTML() + clientiHTML(); }
  if (panel === 'opt') {
    t = 'OPZIONI';
    h += `<div class="card"><div class="ic">🎵</div><div class="tx"><h4>Musica</h4><p>Base lo-fi</p></div><button class="btn" data-a="mus">${S.music ? 'ON' : 'OFF'}</button></div>
    <div class="card"><div class="ic">📲</div><div class="tx"><h4>Installa sul telefono</h4><p>${installPrompt ? 'Icona sulla home, schermo intero, funziona anche senza rete' : /iphone|ipad/i.test(navigator.userAgent) ? 'Su iPhone: tasto Condividi → «Aggiungi alla schermata Home»' : matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'Già installato!' : 'Dal menu del browser: «Installa app» o «Aggiungi a schermata Home»'}</p></div>${installPrompt ? '<button class="btn gold" data-a="installa">INSTALLA</button>' : ''}</div>
    <div class="card"><div class="ic">💾</div><div class="tx"><h4>Salvataggio</h4><p>Esporta un codice (o un file) per non perdere la partita, e importalo su un altro telefono</p></div><div class="lcol2"><button class="btn sm" data-a="esporta">ESPORTA</button><button class="btn sm" data-a="importa">IMPORTA</button></div></div>
    ${impAperto ? `<div class="card imp"><div class="tx"><h4>Incolla qui il codice o scegli il file</h4><textarea id="impTx" placeholder="EV2:..."></textarea><input type="file" id="impFile" accept=".txt,text/plain"></div><button class="btn gold" data-a="carica">CARICA</button></div>` : ''}
    <div class="card"><div class="ic">🗑️</div><div class="tx"><h4>Ricomincia</h4><p>Cancella i progressi su questo dispositivo</p></div><button class="btn pink" data-a="reset">${resetArm ? 'SICURO?' : 'RESET'}</button></div>
    <p class="note">Erba Voglio è un gioco di fantasia: nessuna sostanza reale.</p>`;
  }
  const sig = t + h; if (sig === pSig) return; pSig = sig;
  $('#panel h3').textContent = t; const pc = $('#pc'), st = pc.scrollTop; pc.innerHTML = h; pc.scrollTop = st;
}
let resetArm = false;
$('#pc').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'vaso') { compraVaso(); }
  if (a === 'up') { const u = UM[b.dataset.u]; if (lv(u.id) < u.max && spend(upCost(u))) { S.up[u.id] = lv(u.id) + 1; SFX.up(); vibra(20); if (u.id === 'magazzino' && lv('magazzino') === 1) { annuncia('MAGAZZINO APERTO', 'Il raccolto in più ora va nelle casse invece di aspettare'); chiudiPanel(); vaiA('magazzino'); } else if (u.id === 'chill' && lv('chill') === 1) { annuncia('CHILL ZONE APERTA', 'I clienti ora si fermano a fumare e chiedono snack'); chiudiPanel(); vaiA('chill'); } else toast(u.n + ' livello ' + lv(u.id) + ' · guarda in ' + ({ serra: 'serra', negozio: 'negozio', chill: 'Chill Zone', magazzino: 'magazzino' })[u.room] + '!'); renderNav(); } else SFX.err(); }
  if (a === 'unl') { const s = SM[b.dataset.s]; if (S.level >= s.lv && spend(s.cost)) { S.unl.push(s.id); S.sel = s.id; S.stock[s.id] = S.stock[s.id] || 0; SFX.level(); annuncia(s.n.toUpperCase(), 'Sbloccata! La pianti al prossimo raccolto o in un vaso vuoto'); } else SFX.err(); }
  if (a === 'sel') { S.sel = b.dataset.s; SFX.tap(); }
  if (a === 'claim') riscatta(+b.dataset.i);
  if (a === 'qt') { qTab = b.dataset.t; SFX.tap(); }
  if (a === 'accetta') accettaOrdine(b.dataset.i);
  if (a === 'st') staffAzione(b.dataset.r, b.dataset.k);
  if (a === 'lab') { labApri(); return; }
  if (a === 'consegna') consegnaOrdine();
  if (a === 'like') likePost(+b.dataset.i);
  if (a === 'mus') { S.music = !S.music; if (musG) musG.gain.value = S.music ? 0.22 : 0; }
  if (a === 'esporta') esportaSalvataggio();
  if (a === 'importa') { impAperto = !impAperto; }
  if (a === 'carica') { const t = $('#impTx').value.trim(); if (t) importaSalvataggio(t); return; }
  if (a === 'installa' && installPrompt) { installPrompt.prompt(); installPrompt = null; }
  if (a === 'reset') { if (!resetArm) resetArm = true; else { salvaOk = false; localStorage.removeItem(KEY); localStorage.setItem(KEY_SKIP, '1'); location.reload(); return; } }
  pSig = ''; renderPanel();
});
$('#pX').addEventListener('click', chiudiPanel);
$('#panel').addEventListener('click', e => { if (e.target.id === 'panel') chiudiPanel(); });
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => apriPanel(b.dataset.open)));
document.querySelectorAll('#nav [data-room]').forEach(b => b.addEventListener('click', () => vaiA(b.dataset.room)));
function clientiHTML() {
  const rs = S.regs.slice().sort((a, b) => b.aff - a.aff);
  let h = '<p class="note">Chi serve bene torna. Ogni habitué ha un carattere, un umore e una memoria: si ricorda come l\'hai trattato e fa amicizia in fila.</p>';
  const rq = rs.filter(r => r.req); if (rq.length) h += '<h5>Richieste in sospeso</h5>' + rq.map(r => `<div class="card req"><div class="ic">⭐</div><div class="tx"><h4>${esc(r.n)}: ${r.req.g}g di ${esc(SM[r.req.s].n)}</h4><p>${S.pt < r.req.due ? 'torna tra ' + Math.ceil(r.req.due - S.pt) + 's' : 'sta arrivando'} · paga il doppio · in barattolo ${Math.floor(S.stock[r.req.s] || 0)}g</p></div></div>`).join('');
  if (!rs.length) return h + '<p class="note">Ancora nessun habitué: servi qualche cliente.</p>';
  return h + '<h5>Habitué</h5>' + rs.map(r => { const m = r.mem[r.mem.length - 1], fav = r.fav && SM[r.fav], fr = Object.entries(S.rel).filter(([k, R0]) => k.split('|').includes(r.id) && (R0.a >= 40 || R0.a <= -25 || R0.cp || R0.lit)).map(([k, R0]) => { const o = S.regs.find(x => x.id === k.split('|').find(y => y !== r.id)); return o ? (R0.cp ? '💘' : R0.lit ? '💢' : R0.a < 0 ? '⚡' : '♥') + ' ' + esc(o.n) : ''; }).filter(Boolean);
    return `<div class="card"><div class="ic">${umoreE(r.u || 0)}</div><div class="tx"><h4>${esc(r.n)} <small>${r.tr.map(t => TRATTI[t].n[r.f ? 1 : 0]).join(' · ')}</small></h4><p>${STILE_N[stileDi(r)]} · ${r.v} visite${fav ? ' · ama il ' + esc(fav.n) : ''}</p>${r.vita && VM[r.vita.id] ? `<p>🎯 Sta provando a ${VM[r.vita.id].n} (${r.vita.s}/${VM[r.vita.id].st.length})</p>` : ''}${(r.vf || []).length ? `<p>🏆 ${(r.vf || []).map(id => fineDi(id, r)).join(' · ')}</p>` : ''}${String(r.id).startsWith('st_') ? '' : bioHTML(r)}${m ? `<p><i>${esc(memTxt(r, m))}</i></p>` : ''}${fr.length ? `<p>${fr.join('  ')}</p>` : ''}<div class="pb"><i style="width:${clamp(r.aff, 0, 100)}%;background:#ff4fd8"></i></div></div></div>`; }).join('');
}

/* ---------- tocchi sulla scena ---------- */
let down = false, gest = new Set();
function actAt(cx, cy, tap) {
  const [ax, ay] = toArt(cx, cy);
  if (S.room === 'serra' && tap && quadroHit(ax, ay)) { riparaQuadro(); return; }
  if (S.room === 'serra') { const i = serraHit(ax, ay); if (i < 0 || gest.has(i)) return; gest.add(i); serraAct(i, tap); }
  else if (tap) { const [ax2, ay2] = [ax, ay]; const ct = custs.find(c => c.talk > 0 && (c.room || 'negozio') === S.room && Math.abs(ax2 - c.x) < 9 && ay2 > c.y - 60 && ay2 < c.y + 2); if (ct) { apriChat(ct); return; } }
  if (S.room === 'serra') return;
  if (S.room === 'magazzino') { if (!tap) return; if (bancoLabHit(ax, ay)) { labApri(); return; } const c = magHit(ax, ay); if (c) magAct(c); }
  else if (S.room === 'chill') { const h = chillHit(ax, ay); if (!h) return; const k = h.c || h.k; if (gest.has(k)) return; gest.add(k); if (tap || h.k === 'snack') chillAct(h); }
  else { const c = negozioHit(ax, ay); if (!c || gest.has(c)) return; gest.add(c); if (!tap) return; if (c.idx === 0 && c.state === 'q') vendi(c, false); else menteTocco(c); }
}
cv.addEventListener('pointerdown', e => { if (!started) return; down = true; gest = new Set(); actAt(e.clientX, e.clientY, true); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (down && S.room !== 'negozio') actAt(e.clientX, e.clientY, false); });
addEventListener('pointerup', () => (down = false)); addEventListener('pointercancel', () => (down = false));
// anche toccando il fumetto del cliente si vende
document.addEventListener('click', e => { const b = e.target.closest('.bub'); if (!b) return; const c = custs.find(x => x.el === b); if (c && c.idx === 0) vendi(c, false); });

$('#ordine').addEventListener('click', () => apriPanel('mis'));

/* ---------- salvataggio da portare via, e installazione ---------- */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
function esportaSalvataggio() {
  save(); const cod = 'EV2:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  try { navigator.clipboard && navigator.clipboard.writeText(cod).catch(() => {}); } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([cod], { type: 'text/plain' })); a.download = `erba-voglio-livello-${S.level}.txt`; document.body.appendChild(a); a.click(); a.remove();
  toast('💾 Salvataggio copiato e scaricato come file'); SFX.up();
}
function importaSalvataggio(t) {
  try { const d = JSON.parse(decodeURIComponent(escape(atob(t.replace(/^EV2:/, '').trim())))); if (!d || !Array.isArray(d.plants) || typeof d.level !== 'number') throw 0;
    salvaOk = false; localStorage.setItem(KEY, JSON.stringify(d)); localStorage.setItem(KEY_SKIP, '1'); toast('Salvataggio caricato: livello ' + d.level); setTimeout(() => location.reload(), 700); }
  catch (e) { toast('Codice non valido'); SFX.err(); }
}
document.addEventListener('change', e => { if (e.target.id !== 'impFile' || !e.target.files[0]) return; const r = new FileReader(); r.onload = () => importaSalvataggio(String(r.result)); r.readAsText(e.target.files[0]); });
