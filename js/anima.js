/* ================= ANIMAZIONI E MONDO INTERATTIVO =================
   Clienti vivi (palpebre, sguardi, gesti, impazienza, balli, telefono, sacchetto), attrezzi sulle piante,
   bilancia e cassa al bancone, fumo più ricco (anelli, foschia, ventilatore, bong che si riempie),
   il gatto del negozio, e gli oggetti che si toccano. */
const _pv=new THREE.Vector3(),_pw=new THREE.Vector3();

/* ---------- clienti ---------- */
function animCust(c,dt,moving){const pm=c.pm;if(!pm.head)return;const t=T+pm.phase,g=pm.g;
 // palpebre
 c.bk=(c.bk==null?R(1,4):c.bk)-dt;if(c.bk<0){const shut=c.bk>-.13;pm.eyes.forEach(e=>e.scale.y=shut?.12:1);if(!shut)c.bk=R(2,5.5)}
 // sguardo: si guarda intorno, guarda chi parla con lui, annuisce mentre parla
 c.lookT=(c.lookT||0)-dt;if(c.lookT<=0){c.lookT=R(1.4,4);c.look=Math.random()<.35?0:R(-.75,.75);c.lookUp=R(-.15,.22)}
 let ly=c.look||0,lx=c.lookUp||0;
 if(conv&&(conv.a===c||conv.b===c)){const o=conv.a===c?conv.b:conv.a,a=Math.atan2(o.pm.g.position.x-g.position.x,o.pm.g.position.z-g.position.z)-g.rotation.y;ly=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1);lx=0}
 else if(cat.near===c){const a=Math.atan2(cat.g.position.x-g.position.x,cat.g.position.z-g.position.z)-g.rotation.y;ly=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1,1);lx=.45}
 if(c.sayT>0)lx+=Math.sin(t*9)*.08;
 if(moving){ly*=.25;lx=.04}
 if(c.state==='out'&&c.angry){lx=.38;ly=Math.sin(t*13)*.12}
 pm.head.rotation.y+=(ly-pm.head.rotation.y)*Math.min(1,dt*5);pm.head.rotation.x+=(lx-pm.head.rotation.x)*Math.min(1,dt*5);
 if(c.state==='sit'){pm.head.rotation.z=Math.sin(t*2.2)*.06;return}
 const body=pm.body,party=(ev&&ev.type==='festa')||(DEC[4]&&DEC[4].visible),imp=(c.state==='q'||c.state==='in')&&c.patMax&&c.pat/c.patMax<.3;
 let az0=0,az1=0;
 if(!moving&&c.state==='q'){
  body.rotation.z=Math.sin(t*1.2)*.035;
  if(imp){pm.legs[1].rotation.x=-Math.abs(Math.sin(t*11))*.3;pm.arms.forEach(a=>{a.rotation.x=-.25;});az0=-.5;az1=.5}
  else if(party){const b=Math.abs(Math.sin(t*6));g.position.y=b*.07;az0=-.35-b*.7;az1=.35+(1-b)*.7}
  else{c.phT=(c.phT==null?R(5,14):c.phT)-dt;
   if(c.phT<0){if(!c.phone){c.phone=new THREE.Mesh(new THREE.BoxGeometry(.09,.16,.02),new THREE.MeshBasicMaterial({color:0x9fe6ff}));c.phone.position.set(0,-.52,.07);c.phone.rotation.x=1.2;pm.arms[0].add(c.phone)}
    c.phone.visible=true;pm.arms[0].rotation.x=-1.75;az0=.45;pm.head.rotation.x+=(.35-pm.head.rotation.x)*Math.min(1,dt*6);if(c.phT<-3){c.phT=R(7,16);c.phone.visible=false}}
   else if(c.sayT>0){pm.arms[1].rotation.x=-.6+Math.sin(t*5)*.45;az1=.15+Math.abs(Math.sin(t*3))*.3}}}
 else body.rotation.z*=.85;
 if(c.phone&&(moving||c.state!=='q'))c.phone.visible=false;
 if(!c.happy){pm.arms[0].rotation.z+=(az0-pm.arms[0].rotation.z)*Math.min(1,dt*8);pm.arms[1].rotation.z+=(az1-pm.arms[1].rotation.z)*Math.min(1,dt*8)}
 if(c.bag)pm.arms[0].rotation.x=-.12+(moving?Math.sin(c.walk)*.12:0);
 if(c.state==='out'){if(c.hop>0){c.hop-=dt;g.position.y+=Math.abs(Math.sin(c.hop*9))*.14}
  if(c.angry&&Math.random()<dt*2.5)emit(_pv.set(g.position.x,2.1*pm.h,g.position.z),['#ff3b3b','#ff8a3b'],2,.6,1,.6,.7,1)}}
// la vendita: bilancia, cassa e sacchetto in mano
function consegna(c,s){
 scaleShow(c.grams,s);drawerT=1.2;regS.material.color.setHex(0xffd84a).multiplyScalar(2.4);
 const bag=new THREE.Group();box(.2,.24,.13,M(0xc8a27a,{roughness:.9}),0,0,0,bag,false);box(.2,.04,.13,M(0xb08a62),0,.13,0,bag,false);
 const st=box(.205,.05,.135,new THREE.MeshBasicMaterial({color:s.hex}),0,-.02,0,bag,false);st.material.color.multiplyScalar(1.3);
 bag.position.set(0,-.62,.03);c.pm.arms[0].add(bag);c.bag=bag}
// bilancia digitale (dove prima c'era la scatola verde)
const SCALE=new THREE.Group();SCALE.position.set(3.05,1.145,-2.15);scene.add(SCALE);
box(.6,.1,.48,M(0x2a2a36,{metalness:.5,roughness:.35}),0,.05,0,SCALE);cyl(.2,.2,.025,metalM,-.06,.115,-.02,SCALE,24);
const scaleC=document.createElement('canvas');scaleC.width=128;scaleC.height=48;const scaleTex=new THREE.CanvasTexture(scaleC);
const scaleD=new THREE.Mesh(new THREE.PlaneGeometry(.26,.1),new THREE.MeshBasicMaterial({map:scaleTex}));scaleD.position.set(.13,.085,.242);SCALE.add(scaleD);
const scaleBud=mkCola(SIDEC[0],M(0x8dff6a,{flatShading:true,roughness:.8}));scaleBud.position.set(-.06,.13,-.02);scaleBud.scale.setScalar(.9);scaleBud.visible=false;SCALE.add(scaleBud);
let scaleT=0;
function scaleShow(g,s){const x=scaleC.getContext('2d');x.fillStyle='#0b1a10';x.fillRect(0,0,128,48);x.fillStyle='#7dffb0';x.font='bold 34px monospace';x.textAlign='right';x.fillText(g.toFixed(1),100,38);x.font='bold 18px monospace';x.fillText('g',122,38);scaleTex.needsUpdate=true;
 scaleBud.visible=true;scaleBud.children[0].material.color.copy(budC(s));scaleT=1.4}
scaleShow(0,ST[0]);scaleBud.visible=false;
// cassetto della cassa
const drawer=box(.56,.08,.42,M(0x33333f,{metalness:.5}),7.9,1.17,-1.98);let drawerT=0;

/* ---------- attrezzi sulle piante ---------- */
const CAN=new THREE.Group();scene.add(CAN);CAN.visible=false;
{const gm=M(0x2ec4b6,{metalness:.3,roughness:.4});cyl(.17,.19,.3,gm,0,0,0,CAN,16);const sp=cyl(.03,.045,.42,gm,.27,.08,0,CAN,8);sp.rotation.z=-1.05;cyl(.06,.04,.05,gm,.46,.19,0,CAN,8).rotation.z=-1.05;
 const h=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,14,Math.PI),gm);h.position.set(-.08,.15,0);h.rotation.z=.4;CAN.add(h)}
const SCI=new THREE.Group();scene.add(SCI);SCI.visible=false;const sciB=[0,1].map(k=>{const p=new THREE.Group();SCI.add(p);box(.36,.03,.012,metalM,.16,0,k?.012:-.012,p,false);
 const r=new THREE.Mesh(new THREE.TorusGeometry(.055,.018,6,12),M(0xff3b5c));r.position.set(-.07,0,k?.012:-.012);p.add(r);return p});
const tools={can:{o:CAN,t:0},sci:{o:SCI,t:0}};
function toolFx(k,i){const tl=tools[k],p=P[i].root.position;tl.o.position.set(p.x+.55,k==='can'?2.6:1.9,p.z+.35);tl.o.visible=true;tl.t=.75;P[i].rus=1}
function stepTools(dt){
 {const t=tools.can;if(t.t>0){t.t-=dt;const k=1-t.t/.75;CAN.rotation.z=-Math.sin(Math.min(1,k*2)*Math.PI/2)*.7;CAN.scale.setScalar(Math.min(1,k*6,t.t*6+.01));
  if(k>.25&&Math.random()<.6){CAN.updateMatrixWorld();_pv.set(.48,.18,0).applyMatrix4(CAN.matrixWorld);emit(_pv,['#4db8ff','#9fdcff'],1,.3,-14,.5,.6,-.2)}}else CAN.visible=false}
 {const t=tools.sci;if(t.t>0){t.t-=dt;const k=1-t.t/.75,a=Math.abs(Math.sin(k*Math.PI*3))*.5;sciB[0].rotation.z=a;sciB[1].rotation.z=-a;SCI.scale.setScalar(Math.min(1,k*6,t.t*6+.01));SCI.rotation.y=.6}else SCI.visible=false}}

/* ---------- fumo: anelli, foschia, ventilatore, bong che si riempie ---------- */
const ringTex=ctex(64,64,(x,w,h)=>{x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=7;x.shadowColor='#fff';x.shadowBlur=8;x.beginPath();x.arc(32,32,20,0,7);x.stroke()});
const RINGS=[0,1,2,3,4,5].map(()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ringTex,color:0xe6e0f5,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return{m,t:0,v:new THREE.Vector3()}});
function ringPuff(pos,dir){const r=RINGS.find(r=>r.t<=0);if(!r)return;r.m.position.copy(pos);r.v.copy(dir).multiplyScalar(.35).add(_pw.set(0,.18,0));r.t=2.6;r.m.visible=true}
const HAZE=[0,1,2,3,4].map(k=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0xcbc3de,transparent:true,opacity:0,depthWrite:false}));m.scale.setScalar(R(2.2,3));m.position.set(TABLE[0]+R(-1.4,1.4),R(2.1,2.9),TABLE[1]+R(-1.2,1.2));scene.add(m);return{m,ph:R(0,9),bx:m.position.x,bz:m.position.z}});
let haze=0;
const FAN=new THREE.Group();FAN.position.set(TABLE[0],3.35,TABLE[1]);scene.add(FAN);
cyl(.012,.012,.35,metalM,0,.17,0,FAN,6);cyl(.07,.09,.08,metalM,0,0,0,FAN,12);
const fanB=new THREE.Group();FAN.add(fanB);for(let k=0;k<4;k++){const b=box(.42,.012,.1,M(0xd9b38c,{roughness:.6}),.27,-.04,0,fanB,false);const p=new THREE.Group();p.rotation.y=k*Math.PI/2;fanB.remove(b);p.add(b);fanB.add(p)}
let fanBoost=0;
const bongFog=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0xeeeaf8,transparent:true,opacity:0,depthWrite:false}));bongFog.position.set(0,.55,0);bongFog.scale.set(.25,.6,1);BIGB.add(bongFog);
function stepSmokeFx(dt){
 RINGS.forEach(r=>{if(r.t<=0)return;r.t-=dt;const k=1-r.t/2.6;r.m.position.addScaledVector(r.v,dt);r.m.scale.setScalar(.12+k*.75);r.m.material.opacity=Math.min(1,k*8)*(1-k)*.8;if(r.t<=0)r.m.visible=false});
 const smokers=custs.filter(c=>c.state==='sit').length;haze+=((Math.min(.24,smokers*.06))*(fanBoost>0?.15:1)-haze)*Math.min(1,dt*(fanBoost>0?1.5:.15));
 HAZE.forEach(h=>{h.m.material.opacity=haze*(.7+.3*Math.sin(T*.3+h.ph));h.m.position.x=h.bx+Math.sin(T*.12+h.ph)*.5+(fanBoost>0?Math.sin(T*3+h.ph)*.3:0);h.m.position.z=h.bz+Math.cos(T*.1+h.ph)*.4;h.m.material.rotation+=dt*.03});
 fanBoost=Math.max(0,fanBoost-dt);fanB.rotation.y+=dt*(fanBoost>0?22:4.5);
 const tgt=bongBusy?clamp((2.4-bongBusy.bongT)/1.8,0,1):0;bongFog.material.opacity+=(tgt*.75-bongFog.material.opacity)*Math.min(1,dt*(tgt?3:6));
 BIGB.userData.water.scale.y=1+(bongBusy?Math.sin(T*30)*.06:0)}

/* ---------- il gatto del negozio ---------- */
const cat={g:new THREE.Group(),st:'idle',t:2,tgt:null,near:null,pet:0,sleep:0,walk:0,y:0};
{const fur=M(0xe8893a,{roughness:.9}),wh=M(0xf6efe0,{roughness:.9}),g=cat.g;g.position.set(6.5,0,3);scene.add(g);
 const bd=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.32,4,10),fur);bd.rotation.x=Math.PI/2;bd.position.y=.3;bd.castShadow=true;g.add(bd);cat.bd=bd;
 const belly=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.25,4,8),wh);belly.rotation.x=Math.PI/2;belly.position.set(0,.24,.02);g.add(belly);
 const hd=new THREE.Group();hd.position.set(0,.42,.27);g.add(hd);cat.hd=hd;
 const hs=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),fur);hs.castShadow=true;hd.add(hs);const mz=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),wh);mz.position.set(0,-.04,.1);hd.add(mz);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.ConeGeometry(.05,.1,4),fur);e.position.set(s*.075,.12,0);e.rotation.z=-s*.25;hd.add(e)});
 cat.eyes=[-1,1].map(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.022,6,4),B(0x8dff6a));e.position.set(s*.05,.02,.115);hd.add(e);return e});
 cat.legs=[[-.08,.15],[.08,.15],[-.08,-.15],[.08,-.15]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x,.22,z);const l=cyl(.03,.03,.22,fur,0,-.11,0,p,6);p.add(l);g.add(p);return p});
 cat.tail=[];let par=g;for(let k=0;k<5;k++){const p=new THREE.Group();p.position.set(0,k?0:.34,k?-.1:-.3);par.add(p);cyl(.03,.028,.11,fur,0,0,-.05,p,6).rotation.x=Math.PI/2;cat.tail.push(p);par=p}}
const CAT_SPOTS=[[5.5,1.6],[8.6,3.9],[4.2,-.9],[6.8,2.6],[3.4,3.8],[9.2,1.2],[7.6,-.95]];
function catGo(x,z,st){cat.tgt=[x,z];cat.st='walk';cat.next=st||'idle'}
function stepCat(dt){const g=cat.g;cat.t-=dt;cat.pet=Math.max(0,cat.pet-dt);
 const wag=cat.pet>0?1.6:cat.st==='walk'?.7:.35;cat.tail.forEach((p,k)=>{p.rotation.y=Math.sin(T*(cat.pet>0?9:3)+k*.6)*.25*wag;p.rotation.x=(cat.pet>0?-.35:cat.st==='sleep'?.05:-.18)})
 cat.eyes.forEach(e=>e.scale.y=cat.st==='sleep'?.1:(Math.sin(T*.7)>.985?.1:1));
 if(cat.st==='walk'){const[tx,tz]=cat.tgt,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
  if(d>.08){const s=Math.min(d,dt*1.3);g.position.x+=dx/d*s;g.position.z+=dz/d*s;let a=Math.atan2(dx,dz)-g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));g.rotation.y+=a*Math.min(1,dt*8);cat.walk+=dt*12;
   cat.legs.forEach((l,k)=>l.rotation.x=Math.sin(cat.walk+(k%3?Math.PI:0))*.5);g.position.y=cat.y+Math.abs(Math.sin(cat.walk))*.015}
  else{cat.st=cat.next;cat.t=cat.st==='sleep'?R(14,26):cat.st==='rub'?2.5:R(3,7);cat.legs.forEach(l=>l.rotation.x=0);
   if(cat.st==='rub'&&cat.near&&cat.near.state==='q'){if(Math.random()<.7)say(cat.near,fillT(scegli(GRAM.gatto,'g:gatto',cat.near),cat.near),1);cat.near.u=clamp(cat.near.u+.1,-1,1)}}}
 // seduto / dorme / si fa le fusa
 const sleep=cat.st==='sleep',sit=cat.st==='idle'||cat.st==='rub'||cat.pet>0;
 cat.bd.scale.y+=((sleep?.75:1)-cat.bd.scale.y)*Math.min(1,dt*4);cat.bd.rotation.x+=((sit&&!sleep?Math.PI/2-.5:Math.PI/2)-cat.bd.rotation.x)*Math.min(1,dt*5);
 cat.hd.position.y+=((sleep?.3:sit?.5:.42)-cat.hd.position.y)*Math.min(1,dt*5);cat.hd.rotation.x=sleep?.3:cat.st==='idle'&&Math.sin(T*.8)>.6?.4:0;
 cat.hd.rotation.y=cat.st==='rub'?Math.sin(T*4)*.3:sleep?0:Math.sin(T*.5)*.4;
 if(sleep&&Math.random()<dt*.5){const[x,y]=scr(g.position,.7);ft(x+8,y,'z','s')}
 if(cat.st==='rub'&&cat.near)g.rotation.y+=Math.sin(T*3)*dt*.6;
 if(cat.t<=0&&cat.st!=='walk'){cat.near=null;
  const q=custs.filter(c=>c.state==='q'&&c.arr===false&&c.idx>=3);
  const freeSeat=SEATS.find(s=>!s.who&&s.bb);
  const r=Math.random();
  if(r<.3&&q.length){const c=pick(q);cat.near=c;catGo(c.pm.g.position.x+.35,c.pm.g.position.z+.35,'rub')}
  else if(r<.5&&freeSeat){cat.seat=freeSeat;catGo(freeSeat.x,freeSeat.z,'sleep')}
  else{const p=pick(CAT_SPOTS);catGo(p[0]+R(-.3,.3),p[1]+R(-.3,.3),Math.random()<.35?'sleep':'idle')}}
 // sul pouf sta più in alto; se arriva un cliente, scende
 const onSeat=cat.seat&&Math.hypot(g.position.x-cat.seat.x,g.position.z-cat.seat.z)<.3;cat.y+=((onSeat?.42:0)-cat.y)*Math.min(1,dt*6);if(cat.st!=='walk')g.position.y=cat.y;
 if(cat.seat&&cat.seat.who&&cat.st!=='walk'){cat.seat=null;const p=pick(CAT_SPOTS);catGo(p[0],p[1],'idle')}
 if(cat.st==='walk'&&cat.seat&&cat.tgt[0]!==cat.seat.x)cat.seat=null}
function petCat(){const g=cat.g;cat.pet=2.2;if(cat.st==='walk'){cat.st='idle'}cat.t=Math.max(cat.t,3);if(cat.st==='sleep'){cat.st='idle'}
 emit(_pv.set(g.position.x,g.position.y+.75,g.position.z),['#ff6fcf','#ff9fe3'],6,.7,1.2,1,.9,1.2);SFX.purr();S.catP=(S.catP||0)+1;
 const[x,y]=scr(g.position,1);ft(x,y,pick(['♥ purr','♥ miao','♥♥','♥ fusa']),'p s');
 const c=custs.filter(c=>c.state==='q'||c.state==='sit').sort((a,b)=>a.pm.g.position.distanceTo(g.position)-b.pm.g.position.distanceTo(g.position))[0];
 if(c&&c.pm.g.position.distanceTo(g.position)<4){c.u=clamp(c.u+.15,-1,1);if(Math.random()<.5)say(c,fillT(scegli(GRAM.gatto_coccole,'g:gc',c),c),1)}}

/* ---------- oggetti che si toccano ---------- */
const PROPS=[];
function prop(obj,y,tap,r=1,on){PROPS.push({obj,y,tap,r,on,w:0,s0:obj.scale.x})}
const wob=p=>{p.w=1};
function toast(t){const[x,y]=[W/2,H*.28];ft(x-t.length*3.2,y,t,'s')}
SHELF.forEach(o=>prop(o,.35,p=>{wob(p);p.spin=1;tone(1568,.12,'sine',.08);tone(2093,.25,'sine',.06,0,sfxG,AC&&AC.currentTime+.06);toast(scegli(PROP_TXT[o.userData.kind]||PROP_TXT.bong,'g:pt'+o.userData.kind))},.8));
prop(BIGB,.7,p=>{wob(p);SFX.bong();emit(BIGB.getWorldPosition(_pv).add(_pw.set(0,.25,0)),['#bff3ff','#ffffff'],10,.4,3,.7,.5,1);
 const c=custs.find(c=>c.state==='sit'&&c.seat&&c.seat.bb&&!(c.bongT>0));if(c&&!bongBusy){bongBusy=c;c.bongT=2.4;c.smk=4}else toast('Glu glu glu...')},1.2);
prop(regS,0,p=>{wob(p);drawerT=1.2;SFX.coin();toast('Incasso totale €'+fmt(S.total)+' · '+fmt(S.served)+' clienti serviti')},1);
prop(sign,0,p=>{signParty=3;SFX.zap()},1.6);
prop(lampBulb,0,p=>{lampFlick=1.5;tone(110,.4,'sawtooth',.05,.7)},1);
prop(chalk,.6,p=>{wob(p);const s=SM[S.sel];toast(`Oggi: ${s.n} · ${EF_IC[s.ef]} ${EFN[s.ef]} · €${s.p}/g`)},1);
prop(drone,0,p=>{p.flip=1;tone(880,.15,'square',.05,1.5)},1,()=>drone.visible);
prop(FAN,0,p=>{fanBoost=6;tone(200,.6,'sawtooth',.04,2);toast('Ventilatore al massimo: aria pulita!')},1.2);
prop(leafS,0,p=>{leafParty=3;SFX.zap()},1.2);
prop(cat.g,.4,p=>petCat(),1.3);
prop(SCALE,.1,p=>{wob(p);toast('La bilancia: precisa al decimo di grammo')},.9);
let signParty=0,leafParty=0,lampFlick=0;
function tapJar(j){const s=j.s,un=S.unl.includes(s.id);j.open=1.6;j.pulse=1;
 if(!un){toast(`${s.n}: ancora da sbloccare (€${fmt(s.u)})`);return}
 puff(j.g.getWorldPosition(_pv).add(_pw.set(0,1,0)),3,.6,new THREE.Color(s.c).lerp(new THREE.Color(0xffffff),.55).getHex());
 tone(523,.1,'triangle',.06,1.5);toast(`${s.n} · ${EF_IC[s.ef]} ${EFN[s.ef]} · ${s.ar.map(a=>AR_IC[a]).join('')} · ${Math.floor(S.stock[s.id]||0)}g`);
 const c=custs.find(c=>c.state==='q'&&!(c.sayT>0));if(c&&Math.random()<.5)say(c,fillT(scegli(GRAM.annusa,'g:ann',c),c),1)}
function invita(k){if(custs.filter(c=>c.state==='in'||c.state==='q').length>=7){toast('Il negozio è pieno!');return}
 scene.remove(k.pm.g);walkers.splice(walkers.indexOf(k),1);const c=spawnCust();if(!c)return;c.pm.g.position.copy(k.pm.g.position);c.pm.g.position.y=0;
 SFX.tap();setTimeout(()=>say(c,fillT(scegli(GRAM.invitato,'g:inv',c),c),2),200)}
function stepProps(dt){
 PROPS.forEach(p=>{if(p.w>0){p.w=Math.max(0,p.w-dt*2.2);p.obj.scale.setScalar(p.s0*(1+Math.sin(p.w*16)*p.w*.15))}
  if(p.spin>0){p.spin=Math.max(0,p.spin-dt*1.6);p.obj.rotation.y=(1-p.spin)*Math.PI*2}
  if(p.flip>0){p.flip=Math.max(0,p.flip-dt*1.7);drone.rotation.x=(1-p.flip)*Math.PI*2}});
 signParty=Math.max(0,signParty-dt);if(signParty>0)signM.color.setHSL((T*1.5)%1,1,.5).multiplyScalar(2.2);else signM.color.setRGB(2.2,2.2,2.2);
 leafParty=Math.max(0,leafParty-dt);if(leafParty>0)leafM.color.setHSL((T*1.2)%1,1,.55).multiplyScalar(2);else leafM.color.setRGB(2,2,2);
 lampFlick=Math.max(0,lampFlick-dt);if(lampFlick>0){const on=Math.random()<.5;lampBulb.material.color.setRGB(on?2.2:.3,on?1.75:.2,on?1.1:.1);streetL.intensity=on?.65:0}else streetL.intensity=.65;
 drawerT=Math.max(0,drawerT-dt);drawer.position.z+=((drawerT>0?-1.72:-1.98)-drawer.position.z)*Math.min(1,dt*10);
 if(drawerT<=0)regS.material.color.setHex(0x3ee9ff).multiplyScalar(2.2);
 scaleT=Math.max(0,scaleT-dt);if(scaleT<=0&&scaleBud.visible){scaleBud.visible=false;scaleShow(0,ST[0]);scaleBud.visible=false}
 if(scaleBud.visible)scaleBud.scale.setScalar(.9*Math.min(1,scaleT*3))}
function animTick(dt){stepTools(dt);stepSmokeFx(dt);stepCat(dt);stepProps(dt)}
