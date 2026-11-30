// LABORATORIO DI INCROCI (livello 8): due varietà genitrici, scegli effetto, aromi, obiettivo, colore e nome,
// e dopo il mix nasce una varietà nuova da coltivare e vendere. Il tempo è reale: finisce anche a gioco chiuso.
// Le novità vanno a ruba: le prime vendite di una varietà nuova si pagano di più.
'use strict';
const LAB_MAX = 3;
const OBIET = { bil: { n: 'Bilanciata', d: 'Niente di estremo', p: 1, g: 1, y: 1 }, resa: { n: 'Resa', d: '+30% grammi, prezzo un po\' più basso', p: 0.92, g: 1.05, y: 1.3 }, pot: { n: 'Potenza', d: '+30% prezzo, cresce più lenta', p: 1.3, g: 1.15, y: 0.95 }, vel: { n: 'Velocità', d: 'Cresce il 30% più in fretta', p: 0.95, g: 0.7, y: 0.95 } };
const LAB_COL = ['mix', '#ff4fd8', '#5dff9b', '#3ee9ff', '#ffd84a', '#ff7a3c', '#b98cff', '#ff3b5c', '#f4f1e8'];
const AROMI = ['terroso', 'pino', 'tropicale', 'dolce', 'frutti rossi', 'agrumi', 'spezie', 'menta'];
const labDur = () => [45, 45, 30, 18][lv('laboratorio')] * 1000;
const labAperto = () => lv('laboratorio') > 0;
function registraVarieta(d) { if (SM[d.id]) return; const s = Object.assign({}, d); s.i = STRAINS.length; STRAINS.push(s); SM[s.id] = s; }
(S.bred || []).forEach(registraVarieta);
function nomeLab(a, b) { const A = ['Lemon', 'Cherry', 'Blue', 'Moon', 'Haze', 'Cookie', 'Velvet', 'Neon', 'Cosmic', 'Frost', 'Royal', 'Space'], B = ['Dream', 'Breeze', 'Nebula', 'Dusk', 'Fizz', 'Sorbetto', 'Aurora', 'Crema', 'Galassia', 'Punch', 'Storm'];
  const used = new Set(STRAINS.map(s => s.n)); for (let k = 0; k < 30; k++) { const n = (Math.random() < 0.4 ? a.n.split(' ')[0] : pick(A)) + ' ' + (Math.random() < 0.3 ? b.n.split(' ')[1] || pick(B) : pick(B)); if (!used.has(n)) return n; } return pick(A) + ' ' + pick(B) + ' ' + ri(2, 99); }
let LC = null;
function labReset() { const u = S.unl.filter(id => !SM[id].bred); const a = SM[u[0]], b = SM[u[1] || u[0]]; LC = { a: a.id, b: b.id, ef: a.ef, ar: [a.ar[0], b.ar[1] || b.ar[0]], ob: 'bil', col: 'mix', n: '' }; LC.n = nomeLab(a, b); }
function labCosto() { const a = SM[LC.a], b = SM[LC.b]; return Math.round((a.seed + b.seed) * 40 + 500 * (1 + S.bred.length)); }
function labPrev() { const a = SM[LC.a], b = SM[LC.b], o = OBIET[LC.ob]; return { p: Math.round(((a.p + b.p) / 2) * 1.1 * o.p), g: Math.round(((a.g + b.g) / 2) * 0.95 * o.g), y: Math.round(((a.y + b.y) / 2) * 1.05 * o.y) }; }
function labAvvia() {
  if (S.lab || S.bred.length >= LAB_MAX) return; const a = SM[LC.a], b = SM[LC.b]; if (a === b) { toast('Servono due varietà diverse'); SFX.err(); return; }
  const c = labCosto(); if (!spend(c)) { toast('Servono €' + fmt(c)); SFX.err(); return; }
  S.lab = { cfg: Object.assign({}, LC, { ar: LC.ar.slice() }), start: Date.now(), dur: labDur() }; SFX.up(); save(); labRender();
}
const labLeft = () => (S.lab ? Math.max(0, (S.lab.start + S.lab.dur - Date.now()) / 1000) : 0);
function labTick() {
  if (!S.lab || labLeft() > 0) return; const c = S.lab.cfg, a = SM[c.a], b = SM[c.b], o = OBIET[c.ob]; S.lab = null;
  const ef = c.ef === '?' ? pick([a.ef, b.ef, pick(Object.keys(EF_IC))]) : c.ef;
  const col = c.col === 'mix' ? mixc(a.c, b.c, rnd(0.35, 0.65)) : c.col;
  const d = { id: 'x' + uid(), n: (c.n || '').trim().slice(0, 22) || nomeLab(a, b), c: col, l: mixc(a.l, b.l, 0.5), p: Math.round(((a.p + b.p) / 2) * rnd(1.05, 1.18) * o.p), g: Math.round(((a.g + b.g) / 2) * rnd(0.88, 1) * o.g), y: Math.round(((a.y + b.y) / 2) * rnd(0.98, 1.12) * o.y), lv: 1, cost: 0, ef, ar: c.ar.map(x => (x === '?' ? pick(AROMI) : x)), bred: 1, gen: [a.n, b.n], nov: 10 };
  d.seed = Math.max(3, Math.round(d.p * 0.6));
  S.bred.push(d); registraVarieta(d); S.unl.push(d.id); S.stock[d.id] = 0; S.labNew = d.id; magLayout();
  annuncia('NUOVA VARIETÀ', d.n + ' · ' + EF_IC[d.ef] + ' ' + d.ef); SFX.level(); scossa(0.6); notizia('lab', null, null, d.n); save(); labRender();
}
// le novità: le prime 10 vendite di una varietà del laboratorio valgono il 50% in più
function novita(s) { const d = S.bred.find(x => x.id === s.id); if (!d || !(d.nov > 0)) return 1; d.nov--; SM[s.id].nov = d.nov; return 1.5; }

/* ---------- la schermata ---------- */
const LV = document.createElement('div'); LV.id = 'labv';
LV.innerHTML = `<div class="lvtop"><b>🧪 LABORATORIO</b><span class="lvm"></span><button class="ib" id="lvX">✕</button></div><div class="lvbody"><canvas id="lvc"></canvas><div class="lvside" id="lvs"></div></div>`;
document.body.appendChild(LV);
const lvc = $('#lvc'), lvs = $('#lvs'), lvx = lvc.getContext('2d'); let labOpen = false, lvRaf = 0, lvT = 0;
function labApri() { if (!labAperto()) { toast(S.level >= 8 ? 'Costruisci il laboratorio da POTENZIA' : 'Il laboratorio si apre al livello 8'); return; } if (!LC) labReset(); labOpen = true; LV.classList.add('on'); chiudiPanel(); labRender(); let lt = performance.now();
  const loop = now => { if (!labOpen) return; lvRaf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - lt) / 1000); lt = now; lvT += dt; labDraw(); if (Math.floor(lvT * 2) !== Math.floor((lvT - dt) * 2)) labLive(); }; cancelAnimationFrame(lvRaf); lvRaf = requestAnimationFrame(loop); SFX.tap(); }
function labChiudi() { labOpen = false; LV.classList.remove('on'); S.labNew = null; }
$('#lvX').addEventListener('click', labChiudi);
const lch = (on, k, v, txt, col) => `<button class="lch${on ? ' on' : ''}" data-l="${k}" data-v="${v}"${col ? ` style="--c:${col}"` : ''}>${col ? '<i></i>' : ''}${txt}</button>`;
function labRender() {
  if (!labOpen) return; $('.lvm').textContent = '€' + fmt(S.money); let h = '';
  if (S.lab) { const c = S.lab.cfg; h = `<div class="lsec"><h5>Mix in corso</h5><p class="lbig">${esc(SM[c.a].n)} × ${esc(SM[c.b].n)}</p><p class="note">Nascerà «${esc(c.n)}» · ${OBIET[c.ob].n}</p><div class="pb big"><i id="lvbar"></i></div><p class="note" id="lvt"></p><p class="note">Il mix continua anche se chiudi il gioco.</p></div>`; }
  else if (S.labNew && SM[S.labNew]) { const d = SM[S.labNew]; h = `<div class="lsec res" style="--c:${d.c}"><h5>È nata una varietà!</h5><p class="lbig">${esc(d.n)}</p><p>${EF_IC[d.ef]} ${d.ef} · ${d.ar.join(', ')}</p><p>€${d.p}/g · ${d.y}g a pianta · ${Math.round(d.g / growMul())}s · seme €${d.seed}</p><p class="note">Le prime 10 vendite valgono il 50% in più: è una novità!</p><div class="lrow"><button class="btn gold" data-l="pianta">PIANTALA</button><button class="btn" data-l="nuovo">NUOVO MIX</button></div></div>`; }
  else if (S.bred.length >= LAB_MAX) h = `<div class="lsec"><h5>Laboratorio pieno</h5><p class="note">Hai già ${LAB_MAX} varietà create: scartane una qui sotto per crearne un'altra.</p></div>`;
  else { if (!LC) labReset(); const u = S.unl.map(id => SM[id]), a = SM[LC.a], b = SM[LC.b], ars = [...new Set(a.ar.concat(b.ar))], pv = labPrev(), c = labCosto();
    h = `<div class="lsec"><h5>1 · Genitori</h5><small>Provetta A</small><div class="lchs">${u.map(s => lch(s.id === LC.a, 'a', s.id, esc(s.n), s.c)).join('')}</div><small>Provetta B</small><div class="lchs">${u.map(s => lch(s.id === LC.b, 'b', s.id, esc(s.n), s.c)).join('')}</div></div>
    <div class="lsec"><h5>2 · Effetto</h5><div class="lchs">${[...new Set([a.ef, b.ef])].map(e => lch(LC.ef === e, 'ef', e, EF_IC[e] + ' ' + e)).join('')}${lch(LC.ef === '?', 'ef', '?', '🎲 Sorpresa')}</div></div>
    <div class="lsec"><h5>3 · Aromi (2)</h5><div class="lchs">${ars.map(x => lch(LC.ar.includes(x), 'ar', x, x)).join('')}${lch(LC.ar.includes('?'), 'ar', '?', '🎲 Uno nuovo')}</div></div>
    <div class="lsec"><h5>4 · Obiettivo</h5><div class="lchs">${Object.entries(OBIET).map(([k, o]) => lch(LC.ob === k, 'ob', k, o.n)).join('')}</div><p class="note">${OBIET[LC.ob].d}</p></div>
    <div class="lsec"><h5>5 · Colore delle cime</h5><div class="lchs">${LAB_COL.map(col => `<button class="lcol${LC.col === col ? ' on' : ''}" data-l="col" data-v="${col}" style="background:${col === 'mix' ? `linear-gradient(135deg,${a.c} 50%,${b.c} 50%)` : col}"></button>`).join('')}</div></div>
    <div class="lsec"><h5>6 · Nome</h5><div class="lrow"><input id="lvn" maxlength="22" value="${esc(LC.n)}"><button class="btn sm" data-l="dado">🎲</button></div></div>
    <div class="lsec"><h5>Previsione</h5><p>~€${pv.p}/g · ~${pv.y}g a pianta · ~${Math.round(pv.g / growMul())}s · mix di ${labDur() / 1000}s</p><button class="btn big ${S.money >= c && a !== b ? 'pink' : 'no'}" data-l="go">AVVIA IL MIX · €${fmt(c)}</button></div>`; }
  if (S.bred.length) h += `<div class="lsec"><h5>Le tue creazioni ${S.bred.length}/${LAB_MAX}</h5>${S.bred.map(d => `<div class="card"><div class="ic sw" style="--c:${d.c}"></div><div class="tx"><h4>${esc(d.n)}</h4><p>${EF_IC[d.ef]} ${d.ef} · €${d.p}/g · ${d.y}g · da ${esc(d.gen.join(' × '))}${d.nov > 0 ? ' · novità ' + d.nov : ''}</p></div><button class="btn sm" data-l="del" data-v="${d.id}">SCARTA</button></div>`).join('')}</div>`;
  const st = lvs.scrollTop; lvs.innerHTML = h; lvs.scrollTop = st; labLive();
}
function labLive() { $('.lvm').textContent = '€' + fmt(S.money); if (!S.lab) return; const f = 1 - labLeft() / (S.lab.dur / 1000), b = $('#lvbar'), t = $('#lvt'); if (b) b.style.width = f * 100 + '%'; if (t) t.textContent = ['Estrazione dei terpeni', 'Fusione del DNA', 'Selezione', 'Stabilizzazione'][Math.min(3, Math.floor(f * 4))] + ' · ' + Math.ceil(labLeft()) + 's'; }
lvs.addEventListener('input', e => { if (e.target.id === 'lvn') LC.n = e.target.value; });
lvs.addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l, v = b.dataset.v;
  if (k === 'a' || k === 'b') { LC[k] = v; const a = SM[LC.a], bb = SM[LC.b]; LC.ef = a.ef; LC.ar = [a.ar[0], bb.ar[1] || bb.ar[0]]; LC.n = nomeLab(a, bb); }
  else if (k === 'ef' || k === 'ob' || k === 'col') LC[k] = v;
  else if (k === 'ar') { if (LC.ar.includes(v) && v !== '?') LC.ar = LC.ar.filter(x => x !== v).concat(['?']).slice(0, 2); else LC.ar = [LC.ar[1], v]; }
  else if (k === 'dado') LC.n = nomeLab(SM[LC.a], SM[LC.b]);
  else if (k === 'go') { labAvvia(); return; }
  else if (k === 'pianta') { S.sel = S.labNew; S.labNew = null; const i = S.plants.findIndex((p, j) => j < S.pots && !p); if (i >= 0) pianta(i, S.sel); labChiudi(); vaiA('serra'); return; }
  else if (k === 'nuovo') { S.labNew = null; labReset(); }
  else if (k === 'del') { if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = 'SICURO?'; return; } scartaVarieta(v); }
  SFX.tap(); labRender();
});
function scartaVarieta(id) { S.bred = S.bred.filter(d => d.id !== id); S.unl = S.unl.filter(x => x !== id); delete S.stock[id]; delete S.mag[id]; if (S.sel === id) S.sel = 'kush'; S.plants.forEach((p, i) => { if (p && p.s === id) S.plants[i] = null; }); custs.forEach(c => { if (c.s === id) c.s = 'kush'; }); S.regs.forEach(r => { if (r.fav === id) r.fav = null; if (r.req && r.req.s === id) r.req = null; }); const i = STRAINS.findIndex(s => s.id === id); if (i >= 0) STRAINS.splice(i, 1); STRAINS.forEach((s, k) => (s.i = k)); delete SM[id]; magLayout(); }
// la scena del laboratorio in pixel: due beute, i tubi e il reattore con il DNA che gira
const LW = 160, LH = 100, llo = document.createElement('canvas'); llo.width = LW; llo.height = LH;
function labDraw() {
  const r = lvc.getBoundingClientRect(); if (lvc.width !== LW * 4) { lvc.width = LW * 4; lvc.height = LH * 4; }
  const old = g; g = llo.getContext('2d'); const run = !!S.lab, c = run ? S.lab.cfg : LC || {}, a = SM[c.a], b = SM[c.b], ca = a ? a.c : '#555', cb = b ? b.c : '#555', f = run ? 1 - labLeft() / (S.lab.dur / 1000) : 0;
  R_(0, 0, LW, LH, '#1a1030'); for (let x = 0; x < LW; x += 10) R_(x, 0, 1, 74, '#22183a'); for (let y = 0; y < 74; y += 10) R_(0, y, LW, 1, '#22183a'); R_(0, 74, LW, 26, '#2a1c44'); R_(0, 74, LW, 1, '#3ee9ff');
  const beuta = (x, col, lvl) => { for (let j = 0; j < 22; j++) { const w = j < 8 ? 3 : 3 + Math.round((j - 8) * 0.9); R_(x - w, 74 - 22 + j, w * 2 + 1, 1, j > 22 - 14 * lvl ? col : 'rgba(255,255,255,.08)'); P_(x - w, 74 - 22 + j, '#ddd'); P_(x + w, 74 - 22 + j, '#ddd'); } };
  beuta(32, ca, run ? 1 - f * 0.7 : 0.9); beuta(128, cb, run ? 1 - f * 0.7 : 0.9);
  line(32, 51, 32, 30, '#666'); line(32, 30, 70, 22, '#666'); line(128, 51, 128, 30, '#666'); line(128, 30, 90, 22, '#666');
  if (run) for (let k = 0; k < 6; k++) { const t = ((lvT * 0.8 + k / 6) % 1); P_(lerp(32, 70, t), lerp(30, 22, t), ca); P_(lerp(128, 90, t), lerp(30, 22, t), cb); }
  const rx = 68, rw = 24, ry = 18, rh = 54; R_(rx - 2, ry - 3, rw + 4, 3, '#3a2a55'); R_(rx - 2, ry + rh, rw + 4, 3, '#3a2a55'); R_(rx, ry, rw, rh, 'rgba(255,255,255,.06)');
  const lvl = run ? 0.15 + f * 0.75 : S.labNew ? 0.9 : 0.12; for (let j = 0; j < rh * lvl; j++) R_(rx, ry + rh - j, rw, 1, mixc(ca, cb, 0.5 + 0.5 * Math.sin(j * 0.3 + lvT * 3)));
  for (let i = 0; i < 20; i++) { const yy = ry + 3 + i * 2.5, ph = i * 0.5 + lvT * (run ? 5 : 1.2), x1 = rx + rw / 2 + Math.sin(ph) * 8, x2 = rx + rw / 2 - Math.sin(ph) * 8; P_(x1, yy, Math.cos(ph) > 0 ? ca : cb); P_(x2, yy, Math.cos(ph) > 0 ? cb : ca); if (i % 3 === 0) line(x1, yy, x2, yy, 'rgba(255,255,255,.25)'); }
  R_(rx, ry, 1, rh, '#ddd'); R_(rx + rw - 1, ry, 1, rh, '#ddd');
  if (run) { R_(56, 8, 48, 4, '#0a0614'); R_(57, 9, Math.round(46 * f), 2, '#5dff9b'); if (Math.random() < 0.5) P_(rx + rnd(2, rw - 2), ry + rh - rnd(0, rh * lvl), '#fff'); }
  const nd = S.labNew && SM[S.labNew]; if (nd && !run) { glow(80, 10, 20, rgbs(nd.c), 0.5 + 0.3 * Math.sin(lvT * 3)); for (let k = 0; k < 6; k++) disc(80 + Math.sin(k * 2) * 3, 4 + k * 2, 2, k % 2 ? nd.c : shade(nd.c, 0.8)); }
  ptext(a ? a.n.split(' ')[0] : '?', 32 - ptw(a ? a.n.split(' ')[0] : '?') / 2, 80, '#fff'); ptext(b ? b.n.split(' ')[0] : '?', 128 - ptw(b ? b.n.split(' ')[0] : '?') / 2, 80, '#fff');
  g = old; lvx.imageSmoothingEnabled = false; lvx.drawImage(llo, 0, 0, LW * 4, LH * 4);
}
// il banco del laboratorio nel magazzino
const LABX = () => Math.min(VW - 30, 250);
function drawBancoLab(T) { if (S.level < 8) return; const x = LABX(), y = ML.fy + 4; R_(x - 14, y - 6, 28, 3, '#e8e8f0'); R_(x - 12, y - 3, 2, 10, '#8a8aa0'); R_(x + 10, y - 3, 2, 10, '#8a8aa0'); [-8, -3, 2].forEach((dx, k) => { R_(x + dx, y - 12, 3, 6, 'rgba(255,255,255,.4)'); R_(x + dx, y - 9, 3, 3, S.lab ? (Math.sin(T * 6 + k) > 0 ? '#ff4fd8' : '#5dff9b') : ['#5dff9b', '#ff4fd8', '#3ee9ff'][k]); }); R_(x + 6, y - 14, 6, 8, '#2a2a36'); R_(x + 7, y - 13, 4, 3, S.lab ? '#ffd84a' : '#3ee9ff'); ptext(labAperto() ? (S.lab ? Math.ceil(labLeft()) + 'S' : 'LAB') : 'LV8', x - 7, y + 10, '#3ee9ff'); }
const bancoLabHit = (ax, ay) => S.level >= 8 && Math.abs(ax - LABX()) < 18 && ay > ML.fy - 16 && ay < ML.fy + 18;
