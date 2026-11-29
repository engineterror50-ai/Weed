/* ================= LABORATORIO INCROCI =================
   Due varietà genitrici danno una varietà nuova: nome, colore, prezzo, crescita, resa, effetto e aromi ereditati
   (con qualche mutazione). Le varietà nuove si coltivano e si vendono come le altre, e soddisfano richieste nuove. */
const NOMI_A=['Lemon','Cherry','Blue','Moon','Haze','Cookie','Sour','Mint','Velvet','Neon','Cosmic','Frost','Wild','Royal','Bubble','Space','Tiger','Pink','Golden','Mango','Purple','Diesel'];
const NOMI_B=['Dream','Breeze','Lunare','Nebula','Dusk','Express','Fizz','Sorbetto','Tempesta','Aurora','Bomba','Crema','Galassia','Kush','Haze','Drift','Glow','Punch','Cake','Storm','Cosmico','Neon'];
function nomeIncrocio(a,b){const used=new Set(ST.map(s=>s.n));
 for(let k=0;k<40;k++){const x=Math.random()<.45?a.n.split(' ')[0]:pick(NOMI_A),y=Math.random()<.3&&b.n.split(' ')[1]?b.n.split(' ')[1]:pick(NOMI_B);const n=x+' '+y;if(x!==y&&!used.has(n))return n}
 return pick(NOMI_A)+' '+pick(NOMI_B)+' '+RI(2,99)}
function incrocia(a,b){
 let ar=[pick(a.ar),pick(b.ar)];if(ar[0]===ar[1])ar[1]=pick(AR_K.filter(x=>x!==ar[0]));
 let mut='';if(Math.random()<.22){const k=RI(0,1),nw=pick(AR_K.filter(x=>!ar.includes(x)));ar[k]=nw;mut='aroma'}
 let ef=pick([a.ef,b.ef]);if(Math.random()<.18){ef=pick(EF_K.filter(x=>x!==a.ef&&x!==b.ef));mut=mut?'doppia':'effetto'}
 const col=new THREE.Color(a.c).lerp(new THREE.Color(b.c),R(.3,.7));col.offsetHSL(R(-.07,.07),R(0,.12),R(-.03,.05));
 return{id:'x'+uid(),n:nomeIncrocio(a,b),c:'#'+col.getHexString(),p:Math.round((a.p+b.p)/2*R(1.08,1.35)),g:Math.round((a.g+b.g)/2*R(.82,1.04)),y:Math.round((a.y+b.y)/2*R(.95,1.2)),u:0,ef,ar,in:clamp(Math.round((a.in+b.in)/2+R(-.4,.9)),1,5),gen:[a.n,b.n],mut,lab:1}}
const labCost=(a,b)=>Math.round((a.seed+b.seed)*6+150*(1+S.bred.length*.4));
let labSel={a:null,b:null};
function labStart(){const a=SM[labSel.a],b=SM[labSel.b];if(!a||!b||a===b||S.lab||!lv('lab'))return;
 if(S.bred.length>=labMax()){SFX.err();return}
 if(!spend(labCost(a,b))){SFX.err();return}
 S.lab={a:a.id,b:b.id,t:0,dur:labDur(lv('lab'))};SFX.up();labSel={a:null,b:null};renderPanel(true)}
function labTick(dt){if(!S.lab)return;S.lab.t+=dt;
 if(S.lab.t>=S.lab.dur){const a=SM[S.lab.a]||ST[0],b=SM[S.lab.b]||ST[1],d=incrocia(a,b);S.lab=null;
  S.bred.push(d);regStrain(Object.assign({},d));S.unl.push(d.id);S.stock[d.id]=0;syncLabJars(true);
  flash('NUOVA VARIETÀ',d.n+' · '+EF_IC[d.ef]+' '+EFN[d.ef]+(d.mut?' · mutazione!':''));SFX.level();buzz([30,40,30]);
  emit(LAB.position.clone().add(new THREE.Vector3(0,1.3,0)),[d.c,'#ffffff','#5dff9b'],40,4,-6,1.4,1.2);strSig='';renderPanel(true)}}
function labScarta(id){const i=S.bred.findIndex(d=>d.id===id);if(i<0)return;S.bred.splice(i,1);
 const s=SM[id];ST.splice(ST.indexOf(s),1);ST.forEach((x,k)=>x.i=k);delete SM[id];S.unl=S.unl.filter(x=>x!==id);delete S.stock[id];
 if(S.sel===id)S.sel='kush';S.pots.forEach(p=>{if(p.s===id){p.s=null;p.g=0}});custs.forEach(c=>{if(c.s===id)c.s=S.unl[0]});
 (S.regs||[]).forEach(r=>{if(r.fav===id)r.fav=null;if(r.fv)delete r.fv[id];if(r.req&&r.req.s===id)r.req=null});syncLabJars(false);strSig='';renderPanel(true)}
const pipsI=n=>'●'.repeat(n)+'○'.repeat(5-n);
function strainInfo(s){return`${EF_IC[s.ef]} ${EFN[s.ef]} · ${s.ar.map(a=>AR_IC[a]+' '+ARN[a]).join(' · ')} · <span class="ints">${pipsI(s.in)}</span>`}
function labHTML(){
 if(!lv('lab'))return`<p class="note">Il laboratorio incrocia due varietà e ne crea una nuova, con aromi ed effetti ereditati (e qualche mutazione). Le varietà nuove servono anche per le richieste dei clienti che oggi non puoi accontentare.</p><div class="card"><div class="ico">${ICONS.lab}</div><div class="tx"><h4>Laboratorio chiuso</h4><p>Costruiscilo da Potenzia → Laboratorio incroci</p></div><button class="btn" data-a="tab" data-t="up">VAI</button></div>`;
 let h='';
 if(S.lab){const a=SM[S.lab.a],b=SM[S.lab.b],f=S.lab.t/S.lab.dur;
  h+=`<div class="card"><div class="ico">${ICONS.lab}</div><div class="tx"><h4>Incrocio in corso</h4><p>${esc(a?a.n:'?')} × ${esc(b?b.n:'?')} · ${Math.ceil(S.lab.dur-S.lab.t)}s</p><div class="lbar"><i style="width:${f*100}%"></i></div></div></div>`}
 else if(S.bred.length>=labMax())h+=`<p class="note">Spazio pieno (${S.bred.length}/${labMax()}): scarta una varietà creata o migliora il laboratorio.</p>`;
 else{const opts=k=>S.unl.map(id=>{const s=SM[id];return`<button class="pch${labSel[k]===id?' on':''}" data-a="lp" data-k="${k}" data-s="${id}" style="--c:${s.c}">${esc(s.n)}</button>`}).join('');
  h+=`<p class="note">Scegli due genitori. Il figlio prende l'effetto da uno dei due e un aroma da ciascuno, con un po' di fortuna (e di mutazione).</p><h5 class="sec">Genitore 1</h5><div class="pchs">${opts('a')}</div><h5 class="sec">Genitore 2</h5><div class="pchs">${opts('b')}</div>`;
  const a=SM[labSel.a],b=SM[labSel.b];
  if(a&&b&&a!==b){const c=labCost(a,b);h+=`<div class="card"><div class="ico" style="background:linear-gradient(135deg,${a.c},${b.c})">${ICONS.leaf}</div><div class="tx"><h4>${esc(a.n)} × ${esc(b.n)}</h4><p>Effetto: ${[...new Set([a.ef,b.ef])].map(e=>EF_IC[e]+' '+EFN[e]).join(' o ')} · Aromi: ${[...new Set(a.ar.concat(b.ar))].map(x=>AR_IC[x]).join(' ')} · ~€${Math.round((a.p+b.p)/2*1.2)}/g · ${labDur(lv('lab'))}s</p></div><button class="btn${S.money>=c?' pink':' no'}" data-a="labgo">€${fmt(c)}</button></div>`}
  else if(a&&a===b)h+='<p class="note">Servono due varietà diverse.</p>'}
 if(S.bred.length){h+=`<h5 class="sec">Le tue creazioni (${S.bred.length}/${labMax()})</h5>`+S.bred.map(d=>`<div class="card"><div class="ico" style="background:${d.c}">${ICONS.leaf}</div><div class="tx"><h4>${esc(d.n)}${d.mut?' <small class="mut">mutazione</small>':''}</h4><p>${strainInfo(d)}</p><p>€${d.p}/g · ${d.y}g a pianta · ${Math.round(d.g/growMul())}s · da ${esc(d.gen.join(' × '))}</p></div><button class="btn" data-a="labdel" data-s="${d.id}">SCARTA</button></div>`).join('')}
 return h}
// il banco del laboratorio, nell'angolo della grow room
const LAB=new THREE.Group();LAB.position.set(-1.15,0,4.15);LAB.rotation.y=-Math.PI/2;scene.add(LAB);
box(1.5,.08,.75,M(0xe8e8f0,{roughness:.4,metalness:.3}),0,.92,0,LAB);[[-.68,-.3],[.68,-.3],[-.68,.3],[.68,.3]].forEach(([x,z])=>box(.06,.9,.06,metalM,x,.45,z,LAB));
const scrL=box(.5,.32,.04,B(0x3ee9ff),.45,1.25,-.3,LAB,false);box(.06,.2,.06,M(0x222),.45,1.02,-.3,LAB);
cyl(.09,.11,.05,M(0x222233),-.45,.985,0,LAB);cyl(.03,.03,.36,M(0x222233),-.5,1.16,-.05,LAB).rotation.z=.2;cyl(.05,.04,.16,M(0x333344),-.42,1.33,.02,LAB).rotation.z=-.5;
const TUBES=[0,1,2].map(k=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.26,10),glassM(0xffffff,.35));t.position.set(-.05+k*.13,1.09,.15);LAB.add(t);
 const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.14,10),new THREE.MeshBasicMaterial({color:0x5dff9b}));l.position.set(-.05+k*.13,1.03,.15);LAB.add(l);return l});
box(.42,.04,.12,M(0x555566),.08,.98,.15,LAB);
function labVis(){LAB.visible=lv('lab')>0;if(!LAB.visible)return;const busy=S.lab;
 TUBES.forEach((l,k)=>{const s=busy?SM[k===1?busy.b:busy.a]:null;l.material.color.set(s?s.c:['#5dff9b','#ff4fd8','#3ee9ff'][k]).multiplyScalar(busy?1.6+.6*Math.sin(T*6+k):1);l.scale.y=busy?.6+.4*Math.abs(Math.sin(T*2+k)):1});
 scrL.material.color.setHSL(busy?(T*.2)%1:.5,1,.55).multiplyScalar(busy?2:1.4);if(busy&&Math.random()<.05)puff(LAB.position.clone().add(new THREE.Vector3(.1,1.25,0)),1,.3,0xb8fff0)}
