// Ciclo principale: aggiorna, disegna la stanza attiva, ingrandisce in pixel.
'use strict';
function onResize() { serraLayout(); negozioLayout(); chillLayout(); magLayout(); }
resize(); addEventListener('resize', resize);
let T = 0, last = performance.now(), saveT = 0;
function step(dt) {
  T += dt;
  if (started) { S.pt += dt; music(); mindTick(dt); guida(); saveT += dt; if (saveT > 4) { saveT = 0; save(); controllaMissioni(); } }
  if (started) { stepMeteo(dt); stepChill(dt); stepMagazzino(dt); stepQuartiere(dt); stepGazzetta(); stepFumo(dt); stepEventi(dt); stepOrdini(dt); stepChat(dt); stepStaff(dt); labTick(); } stepDlg(dt); stepCombo(dt); stepSmoke(dt); SHAKE = Math.max(0, SHAKE - dt * 1.8);
  stepSerra(started ? dt : 0); stepNegozio(started ? dt : 0); stepParts(dt); hud(dt);
}
function render() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (S.room === 'serra') drawSerra(T); else if (S.room === 'magazzino') drawMagazzino(T); else if (S.room === 'chill') { drawChill(T); drawSmoke(); notteVelo(0.35); } else { drawNegozio(T); notteVelo(); }
  drawParts();
  // vignettatura leggera
  const v = g.createRadialGradient(VW / 2, VH / 2, VH * 0.4, VW / 2, VH / 2, VW * 0.75); v.addColorStop(0, 'rgba(8,4,18,0)'); v.addColorStop(1, 'rgba(8,4,18,.45)'); g.fillStyle = v; g.fillRect(0, 0, VW, VH);
  ctx.imageSmoothingEnabled = false; const sx = SHAKE > 0 ? Math.round(rnd(-1, 1) * SHAKE * PXS * 2) : 0, sy = SHAKE > 0 ? Math.round(rnd(-1, 1) * SHAKE * PXS * 2) : 0; if (sx || sy) { ctx.fillStyle = '#140c24'; ctx.fillRect(0, 0, cv.width, cv.height); } ctx.drawImage(lo, 0, 0, VW, VH, sx, sy, VW * PXS, VH * PXS);
  // fumetti dei clienti sopra la scena (solo in negozio), senza sovrapporsi
  const on = custs.filter(c => c.sayEl && c.sayT > 0 && c.sxy);
  on.sort((a, b) => a.x - b.x).forEach((c, k) => { c.sayEl.style.display = (c.room || 'negozio') === S.room ? 'block' : 'none'; const [x, y] = c.sxy; let yy = y; for (let j = 0; j < k; j++) { const o = on[j]; if (Math.abs(o.sx - x) < 150 && Math.abs(o.sy - yy) < 40) yy = o.sy - 42; } c.sx = x; c.sy = yy; c.sayEl.style.transform = `translate3d(${x | 0}px,${yy | 0}px,0)`; });
}
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); render(); }
// ritorno dopo una pausa: le piante crescono finché hanno acqua
function offline() {
  const away = Math.min(7200, (Date.now() - (S.t || Date.now())) / 1000); if (away < 60) return;
  let n = 0; S.plants.forEach((p, i) => { if (!p || i >= S.pots || p.g >= 1) return; const s = SM[p.s], th = thirst(), wt = th > 0 ? p.w / th : Infinity, t = Math.min(away, wt); p.g = Math.min(1, p.g + (t * growMul()) / s.g); p.w = Math.max(0, p.w - away * th); if (p.g >= 1) n++; });
  annuncia('BENTORNATO', `Sei stato via ${Math.round(away / 60)} min${n ? ' · ' + n + ' piante sono pronte' : ''}`);
}
if (!S.ms.length && S.level >= 2) while (S.ms.length < 3) S.ms.push(nuovaMissione());
renderNav(); requestAnimationFrame(loop);
function avvia() { if (started) return; audioInit(); if (AC && AC.state === 'suspended') AC.resume(); started = true; $('#start').classList.add('off'); last = performance.now(); offline(); SFX.up(); try { const d = document.documentElement; if (d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => {}); } catch (e) {} }
addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (AC && AC.state === 'suspended') AC.resume(); });
addEventListener('pagehide', save);

// schermata iniziale: continua la tua partita oppure ricomincia da zero
{
  const box = $('#scelta');
  if (PARTITA) {
    box.innerHTML = `<button class="go" id="sCont">CONTINUA<small>${esc(riassunto(PARTITA))}</small></button><button class="go2" id="sNew">NUOVA PARTITA</button>`;
    $('#sCont').addEventListener('click', () => { const imp = PARTITA.tipo === 'v1'; continua(); avvia(); if (imp) setTimeout(() => annuncia('PARTITA IMPORTATA', 'Livello, soldi, varietà, vasi, potenziamenti e habitué dalla versione precedente'), 900); });
    let arm = false; $('#sNew').addEventListener('click', e => { if (!arm) { arm = true; e.currentTarget.innerHTML = 'SICURO?<small>La partita salvata verrà sostituita</small>'; e.currentTarget.classList.add('warn'); return; } nuovaPartita(); avvia(); });
  } else { box.innerHTML = '<button class="go" id="sNew">GIOCA</button>'; $('#sNew').addEventListener('click', () => { nuovaPartita(); avvia(); }); }
}

// installabile e offline (solo da https o localhost)
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
