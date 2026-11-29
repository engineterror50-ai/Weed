/* ================= INPUT ================= */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=false,lx=0,ly=0,gest=new Set(),started=false;
// tocco: vince l'oggetto più vicino sullo schermo (pianta, icona sopra la pianta, cliente o il suo fumetto), non la prima scatola invisibile
function pickAt(x,y,swipe){
 const u=W/(camera.right-camera.left),rad=swipe?Math.max(18,.6*u):Math.max(28,1*u);let best=null,bd=rad;
 const seg=(a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy||1,t=clamp(((x-a[0])*vx+(y-a[1])*vy)/l,0,1);return Math.hypot(a[0]+vx*t-x,a[1]+vy*t-y)};
 const pt=(a,k=1)=>Math.hypot(a[0]-x,a[1]-y)*k;
 P.forEach((o,i)=>{if(i>S.open||i>=12)return;const p=o.root.position,ps=S.pots[i];
  const top=i<S.open&&ps.s?.9+1.9*(.35+.65*ps.g)*1.15*.75:.7;let d=seg(scr(p,.2),scr(p,top));
  if(o.lbl.style.display!=='none')d=Math.min(d,pt(scr(p,o.st==='em'?1.2:2.9),.75));
  if(i===S.open){const b=scr(p,.6);d=Math.abs(b[0]-x)<52&&Math.abs(b[1]-y)<18?0:1e9}
  if(d<bd){bd=d;best=o.hit.userData}});
 custs.forEach(c=>{if(c.state==='out'||c.state==='lng')return;const p=c.pm.g.position;let d=seg(scr(p,.2),scr(p,1.9*c.pm.h));
  if(c.bxy&&c.el.style.display!=='none')d=Math.min(d,Math.hypot(c.bxy[0]-x,c.bxy[1]-28-y)*.7);
  if(d<bd){bd=d;best=c.hit.userData}});
 {const d=pt(scr(fuse.position,0),.8);if(d<bd){bd=d;best=fuseHit.userData}}
 if(LAB.visible){const d=pt(scr(LAB.position,1.1),.7);if(d<bd){bd=d;best={k:'lab'}}}
 if(!swipe){ // oggetti del mondo: pesano un po' meno di piante e clienti
  allJars().forEach(j=>{const d=pt(scr(j.g.position,.45*j.sc),1.2);if(d<bd){bd=d;best={k:'jar',j}}});
  PROPS.forEach(p=>{if(p.on&&!p.on())return;const d=pt(scr(p.obj.getWorldPosition(_pv),p.y),1.2/p.r);if(d<bd){bd=d;best={k:'prop',p}}});
  walkers.forEach(k=>{const d=seg(scr(k.pm.g.position,.2),scr(k.pm.g.position,1.8));if(d*1.1<bd){bd=d*1.1;best={k:'walker',w:k}}})}
 return best}
function act(u,tap){if(!u)return;const key=u.k==='pot'?'p'+u.i:u.k==='cust'?u.c:u.k;if(gest.has(key))return;gest.add(key);
 if(u.k==='pot'){if(u.i>=S.open){if(tap&&u.i===S.open)buyPot();return}potAction(u.i,tap)}
 else if(u.k==='cust'){if(u.c.state==='q'&&u.c.idx<=2&&u.c.arr)serve(u.c,false);else if(tap&&(u.c.state==='q'||u.c.state==='in'||u.c.state==='sit'))menteTocco(u.c)}
 else if(u.k==='fuse'&&tap)fixFuse()
 else if(u.k==='lab'&&tap)openPanel('lab')
 else if(u.k==='jar'&&tap)tapJar(u.j)
 else if(u.k==='prop'&&tap)u.p.tap(u.p)
 else if(u.k==='walker'&&tap)invita(u.w)}
const cv=renderer.domElement;
const PTS=new Map();let pinch=null;
function pinchState(){const a=[...PTS.values()];return{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}}
cv.addEventListener('pointerdown',e=>{PTS.set(e.pointerId,{x:e.clientX,y:e.clientY})},true);
cv.addEventListener('pointermove',e=>{if(!PTS.has(e.pointerId))return;PTS.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PTS.size===2){const n=pinchState();if(pinch){const u=FR.w/zoom/W;panX-=(n.x-pinch.x)*u;panY+=(n.y-pinch.y)*u;zoomAt(n.d/Math.max(1,pinch.d),n.x,n.y)}pinch=n;down=false;e.stopImmediatePropagation()}},true);
const pEnd=e=>{PTS.delete(e.pointerId);if(PTS.size<2)pinch=null};cv.addEventListener('pointerup',pEnd,true);cv.addEventListener('pointercancel',pEnd,true);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
cv.addEventListener('dblclick',()=>{zoom=1;panX=panY=0;applyCam()});
let panDrag=false;
cv.addEventListener('pointerdown',e=>{if(!started||PTS.size>1)return;lx=e.clientX;ly=e.clientY;gest=new Set();const u0=pickAt(lx,ly);
 if(!u0&&zoom>1.02){panDrag=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 down=true;act(u0,true);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(panDrag&&PTS.size<2){const u=FR.w/zoom/W;panX-=(e.clientX-lx)*u;panY+=(e.clientY-ly)*u;applyCam();lx=e.clientX;ly=e.clientY;return}
 if(!down)return;const dx=e.clientX-lx,dy=e.clientY-ly,d=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(d/16));for(let k=1;k<=n;k++)act(pickAt(lx+dx*k/n,ly+dy*k/n,true),false);lx=e.clientX;ly=e.clientY});
const up=()=>{down=false;panDrag=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.addEventListener('contextmenu',e=>e.preventDefault());

/* ================= HUD ================= */
const strEl=$('#strains');let strSig='';
function renderStrains(){const sig=S.unl.join()+S.sel+S.unl.map(id=>Math.floor(S.stock[id]||0)).join()+cap();if(sig===strSig)return;strSig=sig;
 strEl.innerHTML=S.unl.map(id=>{const s=SM[id],st=Math.floor(S.stock[id]||0);return`<button class="chip${id===S.sel?' on':''}" data-s="${id}" style="--c:${s.c}"><i>${ICONS.leaf}</i><span><b>${esc(s.n)}</b><small class="${st<3?'low':''}">${st}/${cap()}g · seme €${s.seed}</small></span></button>`}).join('')}
strEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.sel=b.dataset.s;strSig='';renderStrains();SFX.tap();const s=SM[S.sel];ft(b.getBoundingClientRect().left+60,b.getBoundingClientRect().top-10,s.n+': si pianta al prossimo raccolto','s')});
let shownMoney=S.money;
function hud(dt){
 shownMoney+=(S.money-shownMoney)*Math.min(1,dt*10);if(Math.abs(S.money-shownMoney)<1)shownMoney=S.money;moneyV.textContent=fmt(shownMoney);
 $('#money .r').textContent=S.rate>0.5?'€'+fmt(S.rate*60)+'/min':'';
 $('#lvl .b').textContent='LV '+S.level;$('#lvl .xb i').style.width=(S.xp/xpNeed(S.level)*100)+'%';$('#lvl .st').textContent='★ '+S.rating.toFixed(1).replace('.',',');
 const mi=S.ms.findIndex(m=>m.done),m=S.ms[mi>=0?mi:0],me=$('#mis');
 if(m){const html='<span class="mt">'+(m.done?'Riscatta: ':'')+esc(MT[m.t](m))+` · €${fmt(m.rew)}</span><div class="mb"><i style="width:${m.have/m.need*100}%"></i></div>`;if(me.dataset.h!==html){me.innerHTML=html;me.dataset.h=html}me.classList.toggle('done',m.done)}
 const cb=$('#combo');cb.style.opacity=combo>=2&&comboT>0?1:0;$('#combo .cb i').style.width=(comboT/4.5*100)+'%';
 const n=UPS.filter(u=>lv(u.id)<u.max&&S.money>=upCost(u)).length+S.ms.filter(m=>m.done).length,bd=$('#bdg');bd.textContent=n;bd.classList.toggle('on',n>0);
 renderStrains();
 if(ev){$('#ev span').textContent=EVD[ev.type][1]+(ev.type!=='pests'?` · ${Math.ceil(ev.t)}s`:'')}
}
$('#mis').addEventListener('click',()=>{const i=S.ms.findIndex(m=>m.done);if(i>=0)claim(i);else openPanel('mis')});

/* ---- pannello ---- */
let tab='up',panelOpen=false,prestigeArm=false,resetArm=false;
const TABS=[['up','Potenzia'],['str','Varietà'],['lab','Lab'],['cl','Clienti'],['mis','Missioni'],['fr','Franchising'],['opt','Opzioni']];
function openPanel(t){if(t)tab=t;panelOpen=true;$('#panel').classList.add('open');S.tf.p=1;renderPanel();SFX.tap()}
function closePanel(){panelOpen=false;$('#panel').classList.remove('open');prestigeArm=resetArm=false}
$('#bShop').addEventListener('click',()=>panelOpen?closePanel():openPanel());$('#bClose').addEventListener('click',closePanel);
function pips(l,max){let h='<div class="pips">';for(let i=0;i<max;i++)h+=`<i class="${i<l?'on':''}"></i>`;return h+'</div>'}
let pSig='';
function renderPanel(force){if(!panelOpen)return;
 $('#tabs').innerHTML=TABS.map(([k,n])=>`<button class="tab${k===tab?' on':''}" data-t="${k}">${n}</button>`).join('');
 let h='';
 if(tab==='up'){
  h+=`<div class="card"><div class="ico">${ICONS.plus}</div><div class="tx"><h4>Nuovo vaso</h4><p>${S.open}/12 vasi · più piante, più raccolto</p>${pips(S.open,12)}</div>${S.open<12?`<button class="btn${S.money>=potCost()?'':' no'}" data-a="pot">€${fmt(potCost())}</button>`:'<button class="btn no">MAX</button>'}</div>`;
  h+=UPS.map(u=>{const l=lv(u.id),mx=l>=u.max,c=upCost(u);return`<div class="card"><div class="ico">${ICONS[u.ic]}</div><div class="tx"><h4>${u.n}</h4><p>${mx?u.d(l):(l?u.d(l)+' → ':'')+u.d(l+1)}</p>${pips(l,u.max)}</div>${mx?'<button class="btn no">MAX</button>':`<button class="btn${S.money>=c?'':' no'}" data-a="up" data-u="${u.id}">€${fmt(c)}</button>`}</div>`}).join('');
 }
 if(tab==='str'){h+='<p class="note">La varietà selezionata in basso viene piantata a ogni raccolto. Le varietà rare valgono molto di più al grammo ma crescono più lente.</p>';
  h+=ST.map(s=>{const un=S.unl.includes(s.id);return`<div class="card"><div class="ico" style="background:${s.c}">${ICONS.leaf}</div><div class="tx"><h4>${esc(s.n)}${s.lab?' <small class="mut">🧪 lab</small>':''}</h4><p>${strainInfo(s)}</p><p>€${s.p}/g · ${s.y}g a pianta · ${Math.round(s.g/growMul())}s</p></div>${un?`<button class="btn${S.sel===s.id?' gold':''}" data-a="sel" data-s="${s.id}">${S.sel===s.id?'IN USO':'USA'}</button>`:`<button class="btn${S.money>=s.u?' pink':' no'}" data-a="unl" data-s="${s.id}">€${fmt(s.u)}</button>`}</div>`}).join('')}
 if(tab==='cl')h+=clientiHTML();
 if(tab==='lab')h+=labHTML();
 if(tab==='mis'){h+='<p class="note">Completa le missioni per soldi ed esperienza. Ne arrivano sempre di nuove.</p>';
  h+=S.ms.map((m,i)=>`<div class="card"><div class="ico">${ICONS.star}</div><div class="tx"><h4>${esc(MT[m.t](m))}</h4><p>${fmt(m.have)}/${fmt(m.need)} · premio €${fmt(m.rew)} + ${m.xp} XP</p><div class="pips" style="display:block;height:5px;background:#ffffff1c;border-radius:4px;overflow:hidden"><i class="on" style="display:block;height:100%;width:${m.have/m.need*100}%"></i></div></div>${m.done?`<button class="btn gold" data-a="claim" data-i="${i}">RISCATTA</button>`:'<button class="btn no">...</button>'}</div>`).join('')}
 if(tab==='fr'){const g=Math.max(1,Math.floor(S.level/4)),ok=S.level>=12;
  h+=`<p class="note">Vendi il negozio e aprine uno nuovo: perdi soldi, vasi e potenziamenti, ma guadagni Semi d'Oro. Ogni Seme d'Oro dà +30% su tutti i guadagni, per sempre.</p>
  <div class="card"><div class="ico">${ICONS.star}</div><div class="tx"><h4>Semi d'Oro: ${S.gold}</h4><p>Moltiplicatore attuale x${pmul().toFixed(1).replace('.',',')} · totale guadagnato €${fmt(S.total)}</p></div></div>
  <div class="card"><div class="ico">${ICONS.mega}</div><div class="tx"><h4>Apri un nuovo negozio</h4><p>${ok?`Ottieni ${g} Semi d'Oro`:'Serve il livello 12 (ora '+S.level+')'}</p></div><button class="btn${ok?' gold':' no'}" data-a="pres">${prestigeArm?'CONFERMA':'APRI'}</button></div>`}
 if(tab==='opt'){h+=`<div class="card"><div class="ico">${ICONS.sun}</div><div class="tx"><h4>Grafica</h4><p>${S.hq?'Alta: bagliore neon e ombre':'Leggera: più fluida su telefoni vecchi'}</p></div><button class="btn" data-a="hq">${S.hq?'ALTA':'LEGGERA'}</button></div>
  <div class="card"><div class="ico">${ICONS.mega}</div><div class="tx"><h4>Musica</h4><p>Lo-fi generata dal vivo</p></div><button class="btn" data-a="mus">${S.music?'ON':'OFF'}</button></div>
  <div class="card"><div class="ico">${ICONS.bug}</div><div class="tx"><h4>Ricomincia da zero</h4><p>Cancella tutti i progressi su questo dispositivo</p></div><button class="btn pink" data-a="reset">${resetArm?'SICURO?':'RESET'}</button></div>
  <p class="note">Come si gioca: scorri il dito sulle piante per annaffiarle, raccoglierle e scacciare i parassiti. Tocca o scorri sui clienti al bancone per vendere. Vendite rapide di fila fanno salire la combo. I progressi si salvano da soli.</p>`}
 const pc=$('#pc');if(force||h!==pSig){const st=pc.scrollTop;pc.innerHTML=h;pc.scrollTop=st;pSig=h}
}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;tab=b.dataset.t;prestigeArm=resetArm=false;SFX.tap();renderPanel()});
$('#pc').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='lp'){labSel[b.dataset.k]=b.dataset.s;SFX.tap();renderPanel(true);return}
 if(a==='labgo'){labStart();return}
 if(a==='labdel'){if(b.dataset.arm){labScarta(b.dataset.s);SFX.squash()}else{b.dataset.arm=1;b.textContent='SICURO?'}return}
 if(a==='tab'){tab=b.dataset.t;renderPanel(true);return}
 if(a==='pot'&&S.open<12)buyPot();
 if(a==='up'){const u=UPS.find(x=>x.id===b.dataset.u);if(lv(u.id)<u.max&&spend(upCost(u))){S.up[u.id]++;SFX.up();buzz(20);upFx(u.id)}else SFX.err()}
 if(a==='unl'){const s=SM[b.dataset.s];if(spend(s.u)){S.unl.push(s.id);S.sel=s.id;S.stock[s.id]=S.stock[s.id]||0;SFX.level();flash(s.n.toUpperCase(),'Nuova varietà sbloccata');JARS[s.i].pulse=2}else SFX.err()}
 if(a==='sel'){S.sel=b.dataset.s;SFX.tap()}
 if(a==='claim')claim(+b.dataset.i);
 if(a==='pres'&&S.level>=12){if(!prestigeArm)prestigeArm=true;else{const g=Math.max(1,Math.floor(S.level/4)),keep={hq:S.hq,music:S.music,tf:S.tf,regs:S.regs,rel:S.rel,bred:S.bred,pt:S.pt};S=fresh(S.gold+g);Object.assign(S,keep);S.bred.forEach(d=>S.unl.push(d.id));S.ms=[];while(S.ms.length<3)S.ms.push(newMission());custs.slice().forEach(removeCust);save();closePanel();flash('NUOVO NEGOZIO','+'+g+' Semi d\'Oro · guadagni x'+pmul().toFixed(1).replace('.',','));SFX.level()}}
 if(a==='hq'){S.hq=!S.hq;applyQ()}
 if(a==='mus'){S.music=!S.music;if(musG)musG.gain.value=S.music?.2:0}
 if(a==='reset'){if(!resetArm)resetArm=true;else{try{localStorage.removeItem(KEY)}catch(_){}S=fresh();while(S.ms.length<3)S.ms.push(newMission());custs.slice().forEach(removeCust);closePanel();flash('SI RICOMINCIA','')}}
 renderPanel(true)});
function upFx(id){if(id==='decor'){const d=DEC[lv('decor')-1];if(d){d.visible=true;d.userData.pop=1}}if(id==='lamp')emit(new THREE.Vector3(-5.4,3.1,0),'#ff4fd8',30,3,-2,1);if(id==='cash'||id==='drone')emit(new THREE.Vector3(id==='cash'?5.5:-1.4,2,id==='cash'?-3:3.6),['#5dff9b','#ffffff'],24,3,-5,1)}
$('#bMus').addEventListener('click',()=>{S.music=!S.music;if(musG)musG.gain.value=S.music?.2:0;$('#bMus').style.opacity=S.music?1:.45});
$('#bMus').style.opacity=S.music?1:.45;
function goFS(){const d=document.documentElement;try{const r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
$('#bFs').addEventListener('click',goFS);

/* ================= QUALITÀ ================= */
let useBloom=false;
function applyQ(){PR=S.hq?Math.min(devicePixelRatio||1,2.5):Math.min(devicePixelRatio||1,1.75);useBloom=S.hq&&!!composer;sun.castShadow=S.hq;resize()}
applyQ();addEventListener('resize',resize);

