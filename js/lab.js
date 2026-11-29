/* ================= LABORATORIO DI INCROCI =================
   Una schermata a parte: due genitori, scelte su effetto, aromi, obiettivo, colore, nome e additivo,
   poi il mix animato (provette, reattore, DNA). Il tempo è reale: il mix finisce anche a gioco chiuso.
   Le varietà nuove si coltivano, si vendono e hanno il loro barattolo sul ripiano basso. */
const NOMI_A=['Lemon','Cherry','Blue','Moon','Haze','Cookie','Sour','Mint','Velvet','Neon','Cosmic','Frost','Wild','Royal','Bubble','Space','Tiger','Pink','Golden','Mango','Purple','Diesel'];
const NOMI_B=['Dream','Breeze','Lunare','Nebula','Dusk','Express','Fizz','Sorbetto','Tempesta','Aurora','Bomba','Crema','Galassia','Kush','Haze','Drift','Glow','Punch','Cake','Storm','Cosmico','Neon'];
const LAB_COL=['mix','#ff4fd8','#5dff9b','#3ee9ff','#ffd84a','#ff7a3c','#b77bff','#ff3b5c','#f4f1e8'];
const OBIETTIVI={bil:{n:'Bilanciata',d:'Niente di estremo',p:1,g:1,y:1,i:0},resa:{n:'Resa',d:'+30% grammi, prezzo un po\' più basso',p:.94,g:1.05,y:1.3,i:0},
 pot:{n:'Potenza',d:'+30% prezzo, cresce più lenta',p:1.3,g:1.15,y:.95,i:1},vel:{n:'Velocità',d:'Cresce il 28% più in fretta',p:.95,g:.72,y:.95,i:0}};
const ADDITIVI={none:{n:'Nessuno',d:'Rischio mutazione 15%',m:.15,k:1},stab:{n:'Stabilizzatore',d:'Niente mutazioni: esce esattamente come scegli',m:0,k:1.4},mut:{n:'Mutageno',d:'Mutazione al 50%: aroma nuovo e +15% prezzo',m:.5,k:1.6}};
const FASI=['Estrazione dei terpeni','Fusione del DNA','Selezione del fenotipo','Stabilizzazione','Ultimi ritocchi'];
function nomeIncrocio(a,b){const used=new Set(ST.map(s=>s.n));
 for(let k=0;k<40;k++){const x=Math.random()<.45?a.n.split(' ')[0]:pick(NOMI_A),y=Math.random()<.3&&b.n.split(' ')[1]?b.n.split(' ')[1]:pick(NOMI_B);const n=x+' '+y;if(x!==y&&!used.has(n))return n}
 return pick(NOMI_A)+' '+pick(NOMI_B)+' '+RI(2,99)}
const labDurS=()=>Math.round(45/(1+.5*(Math.max(1,lv('lab'))-1)));
// la scelta in corso (non salvata) e il mix (salvato in S.lab, con orario reale)
let LC=null;
function labReset(){const u=S.unl.map(id=>SM[id]);const a=u[0],b=u[1]||u[0];LC={a:a.id,b:b.id,ef:a.ef,ar:[a.ar[0],b.ar[0]===a.ar[0]?b.ar[1]:b.ar[0]],ob:'bil',col:'mix',add:'none',n:'',nAuto:''};labAutoNome()}
function labAutoNome(){const a=SM[LC.a],b=SM[LC.b];if(!a||!b)return;if(!LC.n||LC.n===LC.nAuto){LC.nAuto=nomeIncrocio(a,b);LC.n=LC.nAuto}}
function labFix(){if(!LC)labReset();const a=SM[LC.a],b=SM[LC.b];if(!a||!b){labReset();return}
 const efs=[a.ef,b.ef,'?'];if(!efs.includes(LC.ef))LC.ef=a.ef;const ars=[...new Set(a.ar.concat(b.ar))];LC.ar=LC.ar.filter(x=>x==='?'||ars.includes(x));while(LC.ar.length<2)LC.ar.push(ars.find(x=>!LC.ar.includes(x))||'?')}
function labCostCfg(){const a=SM[LC.a],b=SM[LC.b];return Math.round(((a.seed+b.seed)*6+150*(1+S.bred.length*.4))*ADDITIVI[LC.add].k)}
function labPreview(){const a=SM[LC.a],b=SM[LC.b],o=OBIETTIVI[LC.ob];
 return{p:Math.round((a.p+b.p)/2*1.12*o.p*(LC.add==='mut'?1.07:1)),g:Math.round((a.g+b.g)/2*.95*o.g),y:Math.round((a.y+b.y)/2*1.02*o.y),in:clamp(Math.round((a.in+b.in)/2+.25+o.i),1,5)}}
function creaVarieta(cfg){const a=SM[cfg.a]||ST[0],b=SM[cfg.b]||ST[1],o=OBIETTIVI[cfg.ob]||OBIETTIVI.bil,ad=ADDITIVI[cfg.add]||ADDITIVI.none;
 let ef=cfg.ef==='?'?(Math.random()<.4?pick(EF_K.filter(x=>x!==a.ef&&x!==b.ef)):pick([a.ef,b.ef])):cfg.ef;
 const pool=[...new Set(a.ar.concat(b.ar))];let ar=cfg.ar.map(x=>x==='?'?null:x);ar=ar.map((x,k)=>x||pick(AR_K.filter(y=>!ar.includes(y))));
 let mut='';if(Math.random()<ad.m){const k=RI(0,1);ar[k]=pick(AR_K.filter(x=>!ar.includes(x)&&!pool.includes(x)).concat(AR_K.filter(x=>!ar.includes(x))).slice(0,6));mut='aroma'}
 if(cfg.ef==='?'&&ef!==a.ef&&ef!==b.ef)mut=mut?'doppia':'effetto';
 let col;if(cfg.col==='mix'){const c=new THREE.Color(a.c).lerp(new THREE.Color(b.c),R(.35,.65));c.offsetHSL(R(-.05,.05),R(0,.1),0);col='#'+c.getHexString()}else col=cfg.col;
 const n=(cfg.n||'').trim().slice(0,24)||nomeIncrocio(a,b);
 return{id:'x'+uid(),n:ST.some(s=>s.n===n)?n+' II':n,c:col,p:Math.round((a.p+b.p)/2*R(1.05,1.2)*o.p*(cfg.add==='mut'&&mut?1.15:1)),g:Math.round((a.g+b.g)/2*R(.88,1)*o.g),y:Math.round((a.y+b.y)/2*R(.95,1.1)*o.y),u:0,ef,ar,
  in:clamp(Math.round((a.in+b.in)/2+R(-.2,.7)+o.i),1,5),gen:[a.n,b.n],mut,lab:1,ob:cfg.ob}}
function labStart(){if(!lv('lab')||S.lab||S.bred.length>=labMax())return false;labFix();const a=SM[LC.a],b=SM[LC.b];
 if(!a||!b||a===b){SFX.err();return false}
 const c=labCostCfg();if(!spend(c)){SFX.err();labMsg('Servono €'+fmt(c));return false}
 S.lab={cfg:Object.assign({},LC,{ar:LC.ar.slice()}),start:Date.now(),dur:labDurS()*1000,paid:c};S.labNew=null;SFX.up();save();labRender();return true}
function labLeft(){return S.lab?Math.max(0,(S.lab.start+S.lab.dur-Date.now())/1000):0}
function labAccCost(){const l=labLeft();const c=S.lab&&S.lab.cfg;const a=c&&SM[c.a],b=c&&SM[c.b];return Math.ceil(l*((a?a.seed:5)+(b?b.seed:5))*.9+15)}
function labAccelera(){if(!S.lab)return;const c=labAccCost();if(!spend(c)){SFX.err();labMsg('Servono €'+fmt(c));return}S.lab.start-=labLeft()*1000;SFX.zap()}
function labTick(){if(!S.lab||!S.lab.cfg)return;if(Date.now()<S.lab.start+S.lab.dur)return;
 const d=creaVarieta(S.lab.cfg);S.lab=null;S.bred.push(d);regStrain(Object.assign({},d));S.unl.push(d.id);S.stock[d.id]=0;S.labNew=d.id;syncLabJars(true);
 flash('NUOVA VARIETÀ',d.n+' · '+EF_IC[d.ef]+' '+EFN[d.ef]+(d.mut?' · mutazione!':''));SFX.level();buzz([30,40,30]);
 emit(LAB.position.clone().add(new THREE.Vector3(0,1.3,0)),[d.c,'#ffffff','#5dff9b'],40,4,-6,1.4,1.2);strSig='';labBurst=1;save();labRender();renderPanel(true)}
function labScarta(id){const i=S.bred.findIndex(d=>d.id===id);if(i<0)return;S.bred.splice(i,1);
 const s=SM[id];ST.splice(ST.indexOf(s),1);ST.forEach((x,k)=>x.i=k);delete SM[id];S.unl=S.unl.filter(x=>x!==id);delete S.stock[id];
 if(S.sel===id)S.sel='kush';S.pots.forEach(p=>{if(p.s===id){p.s=null;p.g=0}});custs.forEach(c=>{if(c.s===id)c.s=S.unl[0]});
 (S.regs||[]).forEach(r=>{if(r.fav===id)r.fav=null;if(r.fv)delete r.fv[id];if(r.req&&r.req.s===id)r.req=null});if(S.labNew===id)S.labNew=null;syncLabJars(false);strSig='';labRender();renderPanel(true)}
function labRinomina(id,n){n=(n||'').trim().slice(0,24);const d=S.bred.find(x=>x.id===id);if(!d||!n)return;d.n=n;SM[id].n=n;const j=LABJARS[id];if(j){scene.remove(j.g);delete LABJARS[id];syncLabJars(false)}strSig='';labRender()}
const pipsI=n=>'●'.repeat(n)+'○'.repeat(5-n);
function strainInfo(s){return`${EF_IC[s.ef]} ${EFN[s.ef]} · ${s.ar.map(a=>AR_IC[a]+' '+ARN[a]).join(' · ')} · <span class="ints">${pipsI(s.in)}</span>`}
// la scheda Lab del pannello rimanda alla schermata del laboratorio
function labHTML(){const st=!lv('lab')?'Ancora da costruire':S.lab?'Mix in corso · '+Math.ceil(labLeft())+'s':S.labNew?'Nuova varietà pronta!':'Pronto per un nuovo mix';
 return`<p class="note">Nel laboratorio mescoli due varietà e ne crei una nuova: scegli effetto, aromi, obiettivo, colore e nome.</p><div class="card"><div class="ico">${ICONS.lab}</div><div class="tx"><h4>Laboratorio</h4><p>${st} · ${S.bred.length}/${labMax()} creazioni</p></div><button class="btn pink" data-a="labopen">APRI</button></div>`}

/* ---------- la schermata ---------- */
const LV=document.createElement('div');LV.id='labv';LV.innerHTML=`<div class="lvtop"><b>LABORATORIO</b><span class="lvm"></span><button class="ib" id="lvX" aria-label="Chiudi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="lvbody"><canvas id="lvc"></canvas><div class="lvside" id="lvs"></div></div><div class="lvmsg" id="lvmsg"></div>`;
document.body.appendChild(LV);
const lvc=LV.querySelector('#lvc'),lvs=LV.querySelector('#lvs');let labOpen=false,labBurst=0,lvRaf=0;
function labApri(){if(!LC)labReset();labFix();labOpen=true;LV.classList.add('on');closePanel();labRender();cancelAnimationFrame(lvRaf);let lt=performance.now();
 const loop=now=>{if(!labOpen)return;lvRaf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-lt)/1000);lt=now;labDraw(dt);if(Math.floor(now/500)!==Math.floor((now-dt*1000)/500))labLive()};lvRaf=requestAnimationFrame(loop);SFX.tap()}
function labChiudi(){labOpen=false;LV.classList.remove('on');if(S.labNew)S.labNew=null}
LV.querySelector('#lvX').addEventListener('click',labChiudi);
function labMsg(t){const m=LV.querySelector('#lvmsg');m.textContent=t;m.classList.remove('on');void m.offsetWidth;m.classList.add('on')}
const chipS=(s,on,k)=>`<button class="lch${on?' on':''}" data-l="${k}" data-v="${s.id}" style="--c:${s.c}"><i></i>${esc(s.n)}</button>`;
function labRender(){if(!labOpen)return;LV.querySelector('.lvm').textContent='€'+fmt(S.money);let h='';
 if(!lv('lab')){const u=UPS.find(x=>x.id==='lab'),c=upCost(u);h=`<div class="lsec"><h5>Laboratorio da costruire</h5><p class="note">Qui mescoli due varietà per crearne una nuova, scegliendo tu effetto, aromi, obiettivo, colore e nome.</p><button class="btn big${S.money>=c?' pink':' no'}" data-l="build">COSTRUISCI · €${fmt(c)}</button></div>`}
 else if(S.lab){const c=S.lab.cfg,a=SM[c.a],b=SM[c.b],l=labLeft(),f=1-l/(S.lab.dur/1000);
  h=`<div class="lsec"><h5>Mix in corso</h5><p class="lbig">${esc(a?a.n:'?')} <span>×</span> ${esc(b?b.n:'?')}</p><p class="note">Nome: <b>${esc(c.n||'a sorpresa')}</b> · ${OBIETTIVI[c.ob].n} · ${ADDITIVI[c.add].n}</p>
  <div class="lbar big"><i id="lvbar" style="width:${f*100}%"></i></div><p class="note" id="lvfase">${FASI[Math.min(FASI.length-1,Math.floor(f*FASI.length))]} · ${Math.ceil(l)}s</p>
  <button class="btn${S.money>=labAccCost()?'':' no'}" data-l="acc" id="lvacc">ACCELERA · €${fmt(labAccCost())}</button><p class="note">Il mix continua anche se chiudi il laboratorio o il gioco.</p></div>`}
 else if(S.labNew&&SM[S.labNew]){const d=SM[S.labNew];
  h=`<div class="lsec res"><h5>Nuova varietà!</h5><div class="rcard" style="--c:${d.c}"><div class="rdot"></div><div><p class="lbig">${esc(d.n)}${d.mut?' <small class="mut">mutazione!</small>':''}</p><p>${strainInfo(d)}</p><p>€${d.p}/g · ${d.y}g a pianta · cresce in ${Math.round(d.g/growMul())}s</p><p class="note">da ${esc(d.gen.join(' × '))}</p></div></div>
  <div class="lrow"><button class="btn gold" data-l="pianta" data-v="${d.id}">PIANTA SUBITO</button><button class="btn" data-l="nuovo">NUOVO MIX</button></div></div>`}
 else if(S.bred.length>=labMax())h=`<div class="lsec"><h5>Spazio pieno</h5><p class="note">Hai ${S.bred.length}/${labMax()} creazioni: scartane una qui sotto o migliora il laboratorio da Potenzia.</p></div>`;
 else{labFix();const a=SM[LC.a],b=SM[LC.b],u=S.unl.map(id=>SM[id]),pv=a&&b&&a!==b?labPreview():null,cost=a&&b?labCostCfg():0;
  const efs=[...new Set([a.ef,b.ef])],ars=[...new Set(a.ar.concat(b.ar))];
  h=`<div class="lsec"><h5>1 · Genitori</h5><div class="lgen"><div><small>Provetta A</small><div class="lchs">${u.map(s=>chipS(s,s.id===LC.a,'a')).join('')}</div></div><div><small>Provetta B</small><div class="lchs">${u.map(s=>chipS(s,s.id===LC.b,'b')).join('')}</div></div></div>${a===b?'<p class="warn">Scegli due varietà diverse</p>':''}</div>
  <div class="lsec"><h5>2 · Effetto</h5><div class="lchs">${efs.map(e=>`<button class="lch${LC.ef===e?' on':''}" data-l="ef" data-v="${e}">${EF_IC[e]} ${EFN[e]}</button>`).join('')}<button class="lch${LC.ef==='?'?' on':''}" data-l="ef" data-v="?">🎲 Sorpresa <small>40% effetto nuovo</small></button></div></div>
  <div class="lsec"><h5>3 · Aromi <small>(scegline 2)</small></h5><div class="lchs">${ars.map(x=>`<button class="lch${LC.ar.includes(x)?' on':''}" data-l="ar" data-v="${x}">${AR_IC[x]} ${ARN[x]}</button>`).join('')}<button class="lch${LC.ar.includes('?')?' on':''}" data-l="ar" data-v="?">🎲 A caso</button></div></div>
  <div class="lsec"><h5>4 · Obiettivo</h5><div class="lchs">${Object.entries(OBIETTIVI).map(([k,o])=>`<button class="lch${LC.ob===k?' on':''}" data-l="ob" data-v="${k}" title="${o.d}">${o.n}</button>`).join('')}</div><p class="note">${OBIETTIVI[LC.ob].d}</p></div>
  <div class="lsec"><h5>5 · Colore delle cime</h5><div class="lcols">${LAB_COL.map(c=>`<button class="lcol${LC.col===c?' on':''}" data-l="col" data-v="${c}" style="background:${c==='mix'?`linear-gradient(135deg,${a.c} 50%,${b.c} 50%)`:c}">${c==='mix'?'mix':''}</button>`).join('')}</div></div>
  <div class="lsec"><h5>6 · Nome</h5><div class="lrow"><input id="lvn" maxlength="24" value="${esc(LC.n)}" placeholder="Nome della varietà"><button class="btn" data-l="dado">🎲</button></div></div>
  <div class="lsec"><h5>7 · Additivo</h5><div class="lchs">${Object.entries(ADDITIVI).map(([k,o])=>`<button class="lch${LC.add===k?' on':''}" data-l="add" data-v="${k}">${o.n}</button>`).join('')}</div><p class="note">${ADDITIVI[LC.add].d}</p></div>
  ${pv?`<div class="lsec pv"><h5>Previsione</h5><p>~€${pv.p}/g · ~${pv.y}g a pianta · ~${Math.round(pv.g/growMul())}s · intensità <span class="ints">${pipsI(pv.in)}</span></p><p class="note">Durata del mix: ${labDurS()}s</p>
  <button class="btn big${S.money>=cost?' pink':' no'}" data-l="go">AVVIA IL MIX · €${fmt(cost)}</button></div>`:''}`}
 if(S.bred.length)h+=`<div class="lsec"><h5>Le tue creazioni ${S.bred.length}/${labMax()}</h5>${S.bred.map(d=>`<div class="card"><div class="ico" style="background:${d.c}">${ICONS.leaf}</div><div class="tx"><h4>${esc(d.n)}</h4><p>${strainInfo(d)}</p><p>€${d.p}/g · ${d.y}g · ${Math.round(d.g/growMul())}s · ${Math.floor(S.stock[d.id]||0)}g in barattolo</p></div><div class="lcol2"><button class="btn sm" data-l="ren" data-v="${d.id}">NOME</button><button class="btn sm" data-l="del" data-v="${d.id}">SCARTA</button></div></div>`).join('')}</div>`;
 const sc=lvs.scrollTop;lvs.innerHTML=h;lvs.scrollTop=sc}
// aggiornamenti leggeri ogni mezzo secondo (barra, tempo, soldi)
function labLive(){if(!labOpen)return;LV.querySelector('.lvm').textContent='€'+fmt(S.money);if(!S.lab)return;const l=labLeft(),f=1-l/(S.lab.dur/1000);
 const bar=LV.querySelector('#lvbar'),fa=LV.querySelector('#lvfase'),ac=LV.querySelector('#lvacc');if(bar)bar.style.width=f*100+'%';if(fa)fa.textContent=FASI[Math.min(FASI.length-1,Math.floor(f*FASI.length))]+' · '+Math.ceil(l)+'s';
 if(ac){ac.textContent='ACCELERA · €'+fmt(labAccCost());ac.classList.toggle('no',S.money<labAccCost())}}
lvs.addEventListener('input',e=>{if(e.target.id==='lvn')LC.n=e.target.value});
lvs.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l,v=b.dataset.v;
 if(k==='a'||k==='b'){LC[k]=v;labFix();labAutoNome();SFX.tap()}
 else if(k==='ef'){LC.ef=v;SFX.tap()}
 else if(k==='ar'){const i=LC.ar.indexOf(v);if(i>=0&&v!=='?'){LC.ar.splice(i,1);LC.ar.push('?')}else{LC.ar.shift();LC.ar.push(v)}if(LC.ar[0]==='?'&&LC.ar[1]==='?')LC.ar=['?','?'];SFX.tap()}
 else if(k==='ob'||k==='col'||k==='add'){LC[k==='ob'?'ob':k==='col'?'col':'add']=v;SFX.tap()}
 else if(k==='dado'){LC.n='';labAutoNome();SFX.tap()}
 else if(k==='go'){if(!labStart())return}
 else if(k==='acc')labAccelera();
 else if(k==='build'){const u=UPS.find(x=>x.id==='lab');if(spend(upCost(u))){S.up.lab++;SFX.level();labReset()}else SFX.err()}
 else if(k==='pianta'){S.sel=v;strSig='';S.labNew=null;const i=S.pots.findIndex((p,i)=>i<S.open&&!p.s);if(i>=0)plantSel(i,v);labChiudi();return}
 else if(k==='nuovo'){S.labNew=null;labReset()}
 else if(k==='del'){if(b.dataset.arm){labScarta(v);SFX.squash();return}b.dataset.arm=1;b.textContent='SICURO?';return}
 else if(k==='ren'){const d=S.bred.find(x=>x.id===v);const n=prompt('Nuovo nome della varietà',d?d.n:'');if(n)labRinomina(v,n);return}
 labRender()});
// il disegno: provette A e B, tubi, reattore con il DNA che gira
const lvx=lvc.getContext('2d');let lvT=0;const lvBub=[];
function labDraw(dt){lvT+=dt;labBurst=Math.max(0,labBurst-dt*.6);
 const r=lvc.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(10,r.width),h=Math.max(10,r.height);
 if(lvc.width!==Math.round(w*dpr)||lvc.height!==Math.round(h*dpr)){lvc.width=Math.round(w*dpr);lvc.height=Math.round(h*dpr)}
 const x=lvx;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
 const run=!!S.lab,cfg=run?S.lab.cfg:LC||{},a=SM[cfg.a],b=SM[cfg.b],ca=a?a.c:'#555',cb=b?b.c:'#555',f=run?1-labLeft()/(S.lab.dur/1000):0;
 // sfondo: piastrelle e banco
 const bg=x.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#1a1030');bg.addColorStop(1,'#0c0818');x.fillStyle=bg;x.fillRect(0,0,w,h);
 x.strokeStyle='#ffffff08';x.lineWidth=1;for(let i=0;i<w;i+=28){x.beginPath();x.moveTo(i,0);x.lineTo(i,h*.72);x.stroke()}for(let j=0;j<h*.72;j+=28){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
 x.fillStyle='#2a1c44';x.fillRect(0,h*.8,w,h*.2);x.fillStyle='#3ee9ff';x.globalAlpha=.5;x.fillRect(0,h*.8,w,2);x.globalAlpha=1;
 const cx=w/2,base=h*.8,s=Math.min(w/520,h/400);
 // tubi con il liquido che scorre
 const fl=(x0,col,dir)=>{x.strokeStyle='#ffffff30';x.lineWidth=10*s;x.lineCap='round';x.beginPath();x.moveTo(x0,base-120*s);x.quadraticCurveTo(x0,base-200*s,cx+dir*30*s,base-215*s);x.stroke();
  if(run){x.strokeStyle=col;x.lineWidth=5*s;x.setLineDash([8*s,10*s]);x.lineDashOffset=-lvT*60;x.beginPath();x.moveTo(x0,base-120*s);x.quadraticCurveTo(x0,base-200*s,cx+dir*30*s,base-215*s);x.stroke();x.setLineDash([])}};
 const lx=cx-150*s,rx=cx+150*s;fl(lx,ca,-1);fl(rx,cb,1);
 // provette (beute)
 const beuta=(px,col,lvl,lab)=>{x.save();x.translate(px,base);x.beginPath();x.moveTo(-14*s,-120*s);x.lineTo(-14*s,-80*s);x.lineTo(-55*s,-6*s);x.quadraticCurveTo(-58*s,0,-50*s,0);x.lineTo(50*s,0);x.quadraticCurveTo(58*s,0,55*s,-6*s);x.lineTo(14*s,-80*s);x.lineTo(14*s,-120*s);x.closePath();
  x.fillStyle='#ffffff10';x.fill();x.save();x.clip();const top=-80*s*lvl;x.fillStyle=col;x.globalAlpha=.85;x.fillRect(-60*s,top,120*s,-top);x.globalAlpha=.35;x.fillStyle='#fff';x.fillRect(-60*s,top,120*s,3*s);x.restore();
  x.strokeStyle='#ffffffaa';x.lineWidth=2.5*s;x.stroke();x.fillStyle='#fff';x.font=`bold ${13*s}px Rubik, sans-serif`;x.textAlign='center';x.fillText(lab,0,22*s);x.restore()};
 beuta(lx,ca,run?1-f*.7:.9,a?a.n:'Provetta A');beuta(rx,cb,run?1-f*.7:.9,b?b.n:'Provetta B');
 // reattore
 const rw=70*s,rh=230*s,ry=base-rh-10*s;x.fillStyle='#3a2a55';x.fillRect(cx-rw*.75,base-14*s,rw*1.5,14*s);x.fillRect(cx-rw*.75,ry-14*s,rw*1.5,14*s);
 x.save();x.beginPath();x.rect(cx-rw/2,ry,rw,rh);x.clip();x.fillStyle='#ffffff0c';x.fillRect(cx-rw/2,ry,rw,rh);
 const lvlR=run?.15+f*.75:labBurst>0?.9:.12,ly=ry+rh*(1-lvlR),g=x.createLinearGradient(cx-rw/2,0,cx+rw/2,0);g.addColorStop(0,ca);g.addColorStop(.5+Math.sin(lvT*2)*.25*(run?1:0),'#ffffff');g.addColorStop(1,cb);
 x.fillStyle=g;x.globalAlpha=.75;x.beginPath();x.moveTo(cx-rw/2,ly);for(let i=0;i<=20;i++){const xx=cx-rw/2+rw*i/20;x.lineTo(xx,ly+Math.sin(i*.8+lvT*(run?6:1.5))*3*s)}x.lineTo(cx+rw/2,ry+rh);x.lineTo(cx-rw/2,ry+rh);x.fill();x.globalAlpha=1;
 // DNA che gira
 const hy0=ry+18*s,hy1=ry+rh-18*s,sp=run?5:labBurst>0?8:1.2;for(let i=0;i<=26;i++){const t=i/26,yy=hy0+(hy1-hy0)*t,ph=t*Math.PI*4+lvT*sp,x1=cx+Math.sin(ph)*rw*.32,x2=cx-Math.sin(ph)*rw*.32,z=Math.cos(ph);
  if(i%2===0){x.strokeStyle='#ffffff55';x.lineWidth=1.5*s;x.beginPath();x.moveTo(x1,yy);x.lineTo(x2,yy);x.stroke()}
  x.fillStyle=z>0?ca:cb;x.globalAlpha=.5+.5*Math.abs(z);x.beginPath();x.arc(x1,yy,4*s,0,7);x.fill();x.fillStyle=z>0?cb:ca;x.beginPath();x.arc(x2,yy,4*s,0,7);x.fill();x.globalAlpha=1}
 x.restore();x.strokeStyle='#ffffffbb';x.lineWidth=3*s;x.strokeRect(cx-rw/2,ry,rw,rh);
 // bolle
 if(run&&Math.random()<dt*25)lvBub.push({x:cx+R(-rw*.4,rw*.4),y:ry+rh-6*s,v:R(30,70)*s,r:R(2,5)*s});
 for(let i=lvBub.length-1;i>=0;i--){const q=lvBub[i];q.y-=q.v*dt;q.x+=Math.sin(lvT*4+i)*.3;if(q.y<ly){lvBub.splice(i,1);continue}x.strokeStyle='#ffffffcc';x.lineWidth=1.2;x.beginPath();x.arc(q.x,q.y,q.r,0,7);x.stroke()}
 // anello di avanzamento
 if(run){x.strokeStyle='#ffffff22';x.lineWidth=7*s;x.beginPath();x.arc(cx,ry-48*s,26*s,0,Math.PI*2);x.stroke();x.strokeStyle='#5dff9b';x.beginPath();x.arc(cx,ry-48*s,26*s,-Math.PI/2,-Math.PI/2+f*Math.PI*2);x.stroke();
  x.fillStyle='#fff';x.font=`bold ${15*s}px Bungee, Impact, sans-serif`;x.textAlign='center';x.fillText(Math.round(f*100)+'%',cx,ry-42*s)}
 // nuova varietà: bagliore e cima che sale
 const nd=S.labNew&&SM[S.labNew];if(nd&&!run){const gl=x.createRadialGradient(cx,ry-40*s,0,cx,ry-40*s,90*s);gl.addColorStop(0,nd.c);gl.addColorStop(1,'transparent');x.globalAlpha=.55+.25*Math.sin(lvT*3);x.fillStyle=gl;x.fillRect(cx-90*s,ry-130*s,180*s,180*s);x.globalAlpha=1;
  x.save();x.translate(cx,ry-40*s+Math.sin(lvT*2)*4*s);for(let i=0;i<7;i++){x.fillStyle=nd.c;x.beginPath();x.ellipse(R(-1,1)*0+Math.sin(i*2.3)*10*s,(i-3)*7*s,13*s*(1-Math.abs(i-3)/5),9*s,0,0,7);x.fill()}
  x.fillStyle='#ff9a3c';for(let i=0;i<9;i++){x.fillRect(Math.sin(i*1.7)*14*s,(Math.cos(i*2.1)*20-2)*s,2*s,5*s)}x.restore();
  x.fillStyle='#fff';x.font=`bold ${16*s}px Bungee, Impact, sans-serif`;x.textAlign='center';x.fillText(nd.n.toUpperCase(),cx,ry-95*s)}
 else if(!run&&!lv('lab')){x.fillStyle='#ffffff88';x.font=`bold ${16*s}px Rubik, sans-serif`;x.textAlign='center';x.fillText('Laboratorio da costruire',cx,ry-30*s)}}

// il banco del laboratorio nella grow room, con un'etichetta che mostra il mix in corso
const LAB=new THREE.Group();LAB.position.set(-1.15,0,4.15);LAB.rotation.y=-Math.PI/2;scene.add(LAB);
box(1.5,.08,.75,M(0xe8e8f0,{roughness:.4,metalness:.3}),0,.92,0,LAB);[[-.68,-.3],[.68,-.3],[-.68,.3],[.68,.3]].forEach(([x,z])=>box(.06,.9,.06,metalM,x,.45,z,LAB));
const scrL=box(.5,.32,.04,B(0x3ee9ff),.45,1.25,-.3,LAB,false);box(.06,.2,.06,M(0x222),.45,1.02,-.3,LAB);
cyl(.09,.11,.05,M(0x222233),-.45,.985,0,LAB);cyl(.03,.03,.36,M(0x222233),-.5,1.16,-.05,LAB).rotation.z=.2;cyl(.05,.04,.16,M(0x333344),-.42,1.33,.02,LAB).rotation.z=-.5;
const TUBES=[0,1,2].map(k=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.26,10),glassM(0xffffff,.35));t.position.set(-.05+k*.13,1.09,.15);LAB.add(t);
 const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.14,10),new THREE.MeshBasicMaterial({color:0x5dff9b}));l.position.set(-.05+k*.13,1.03,.15);LAB.add(l);return l});
box(.42,.04,.12,M(0x555566),.08,.98,.15,LAB);
const labLbl=document.createElement('div');labLbl.className='lablbl';document.body.appendChild(labLbl);labLbl.addEventListener('click',()=>{if(started)labApri()});
function labVis(){labTick();LAB.visible=true;const busy=S.lab&&S.lab.cfg;
 TUBES.forEach((l,k)=>{const s=busy?SM[k===1?busy.b:busy.a]:null;l.material.color.set(s?s.c:['#5dff9b','#ff4fd8','#3ee9ff'][k]).multiplyScalar(busy?1.6+.6*Math.sin(T*6+k):lv('lab')?1:.3);l.scale.y=busy?.6+.4*Math.abs(Math.sin(T*2+k)):1});
 scrL.material.color.setHSL(busy?(T*.2)%1:.5,1,.55).multiplyScalar(busy?2:lv('lab')?1.4:.3);if(busy&&Math.random()<.05)puff(LAB.position.clone().add(new THREE.Vector3(.1,1.25,0)),1,.3,0xb8fff0);
 const[x,y]=scr(LAB.position,1.75);labLbl.style.transform=`translate3d(${x|0}px,${y|0}px,0)`;
 const txt=!lv('lab')?'🧪 LAB':busy?'🧪 '+Math.ceil(labLeft())+'s':S.labNew?'✨ NUOVA!':'🧪 MIX';if(labLbl.textContent!==txt)labLbl.textContent=txt;labLbl.classList.toggle('new',!!S.labNew);labLbl.classList.toggle('busy',!!busy);labLbl.style.display=started?'block':'none'}
// vecchi salvataggi: il mix in corso del vecchio laboratorio diventa un mix nuovo, senza perdere i soldi
if(S.lab&&!S.lab.cfg){const o=S.lab;S.lab={cfg:{a:o.a,b:o.b,ef:'?',ar:['?','?'],ob:'bil',col:'mix',add:'none',n:''},start:Date.now(),dur:5000,paid:0}}
