/* ================= PERSONAGGI ================= */
const SKIN=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0xffdbac,0x6b4226,0xf6d5b8,0x4a2f1d],SHIRT=[0xff5d73,0x4dd2ff,0xffd166,0x7bf1a8,0xb388ff,0xff9f43,0xf4f4f4,0x2ec4b6,0xef476f,0x22223a,0x9b5de5,0x00bbf9,0xf15bb5,0x8ac926,0x6a4c93,0xe76f51],HAIR=[0x1b1b1b,0x4a2c1a,0xd9a441,0x8b3a1a,0x2a2a40,0xe86a92,0x5dd0ff,0xc0c0c0,0x7a3cff],PANTS=[0x2b3a67,0x222222,0x3d405b,0x5c4033,0x6b705c,0x1d3557,0x7f5539,0xa3a3a3];
const HAIRS_F=['lungo','lungo','coda','ricci','chignon','corto','rasta','caschetto'],HAIRS_M=['corto','corto','ricci','cresta','calvo','rasta','lungo','coda','rasato'];
function makeLook(type,f){
 const L={skin:pick(SKIN),shirt:pick(SHIRT),pants:pick(PANTS),hair:Math.random()<.8?pick(HAIR.slice(0,5)):pick(HAIR),hs:pick(f?HAIRS_F:HAIRS_M),
  hat:Math.random()<.35?pick(['berretto','cappellino','cuffia','cuffie','bandana']):'',hatC:pick(SHIRT),gl:Math.random()<.25?pick(['tondi','sole','nerd']):'',
  beard:!f&&Math.random()<.35?pick(['barba','baffi','pizzetto']):'',bag:Math.random()<.25?pick(['zaino','borsa']):'',sc:R(.9,1.1),wd:R(.88,1.15),jk:Math.random()<.3?pick(SHIRT):0};
 if(type==='nonna'){L.hair=0xdcdcdc;L.hs='chignon';L.hat='';L.gl='tondi';L.shirt=0x9b6bd6;L.pants=0x5b4a6b;L.sc=.9}
 if(type==='vip'){L.shirt=0xffcc33;L.gl='sole';L.hat=''}
 if(type==='infl'){L.shirt=0xff4fd8;L.hair=0xff8fe3;L.hat=''}
 if(type==='turista'){L.hat='';L.gl=Math.random()<.5?'sole':''}
 return L}
const CAPG=new THREE.CapsuleGeometry(.3,.5,4,10),ARMG=new THREE.CapsuleGeometry(.075,.38,3,6),LEGG=new THREE.CylinderGeometry(.09,.08,.62,8),HEADG=new THREE.SphereGeometry(.26,16,12),EYEG=new THREE.SphereGeometry(.035,6,4),HAIRG=new THREE.SphereGeometry(.275,16,8,0,Math.PI*2,0,Math.PI/2),BALLG=new THREE.SphereGeometry(.1,8,6);
function person(type,o={}){
 const L=o.look||makeLook(type,Math.random()<.5);
 const g=new THREE.Group(),body=new THREE.Group();body.scale.set(L.wd||1,L.sc||1,L.wd||1);g.add(body);const skinM=M(L.skin);
 const shirt=o.shirt??L.shirt;
 const shM=M(shirt,type==='vip'?{metalness:.6,roughness:.35}:{}),pantM=M(L.pants),hM=M(L.hair,{roughness:.7});
 const legs=[-.13,.13].map(x=>{const p=new THREE.Group();p.position.set(x,.62,0);const l=new THREE.Mesh(LEGG,pantM);l.position.y=-.31;l.castShadow=true;p.add(l);body.add(p);return p});
 const bd=new THREE.Mesh(CAPG,shM);bd.position.y=1.06;bd.castShadow=true;body.add(bd);
 if(L.jk){const j=M(L.jk);box(.16,.62,.5,j,-.24,1.05,.05,body,false);box(.16,.62,.5,j,.24,1.05,.05,body,false)}
 const arms=[-.38,.38].map(x=>{const p=new THREE.Group();p.position.set(x,1.38,0);const a=new THREE.Mesh(ARMG,L.jk?M(L.jk):shM);a.position.y=-.24;a.castShadow=true;p.add(a);body.add(p);return p});
 const hd=new THREE.Mesh(HEADG,skinM);hd.position.y=1.72;hd.castShadow=true;body.add(hd);
 [-.09,.09].forEach(x=>{const e=new THREE.Mesh(EYEG,B(0x111111));e.position.set(x,1.76,.235);body.add(e)});
 // capelli
 const hs=L.hs||'corto';
 if(hs!=='calvo'&&hs!=='rasato'){const hr=new THREE.Mesh(HAIRG,hM);hr.position.y=1.75;hr.rotation.x=-.25;body.add(hr)}
 if(hs==='rasato'){const hr=new THREE.Mesh(HAIRG,hM);hr.scale.set(.98,.5,.98);hr.position.y=1.8;body.add(hr)}
 if(hs==='lungo'||hs==='caschetto'){box(.5,hs==='lungo'?.5:.25,.22,hM,0,hs==='lungo'?1.55:1.68,-.14,body)}
 if(hs==='coda'){const b=new THREE.Mesh(BALLG,hM);b.scale.set(.9,1.6,.9);b.position.set(0,1.62,-.32);body.add(b)}
 if(hs==='chignon'){const b=new THREE.Mesh(BALLG,hM);b.scale.setScalar(1.2);b.position.set(0,1.98,-.12);body.add(b)}
 if(hs==='ricci'){for(let k=0;k<7;k++){const b=new THREE.Mesh(BALLG,hM);const a=k/7*Math.PI*2;b.position.set(Math.cos(a)*.2,1.9+Math.sin(k*2)*.04,Math.sin(a)*.2-.03);body.add(b)}}
 if(hs==='cresta'){box(.07,.18,.4,hM,0,2.02,-.02,body)}
 if(hs==='rasta'){for(let k=0;k<6;k++){const a=Math.PI*.15+k/5*Math.PI*.7;cyl(.03,.03,.45,hM,Math.cos(a)*.24,1.58,-Math.sin(a)*.2,body,5)}}
 // cappelli
 const hc=M(L.hatC||0x333333);
 if(L.hat==='berretto'){cyl(.27,.28,.2,hc,0,1.93,0,body)}
 if(L.hat==='cappellino'){cyl(.27,.28,.14,hc,0,1.92,0,body);box(.3,.03,.2,hc,0,1.88,.3,body,false)}
 if(L.hat==='cuffia'){const h=new THREE.Mesh(HAIRG,hc);h.scale.set(1.05,1.1,1.05);h.position.y=1.77;body.add(h);const p=new THREE.Mesh(BALLG,M(0xffffff));p.position.y=2.1;body.add(p)}
 if(L.hat==='cuffie'){const t=new THREE.Mesh(new THREE.TorusGeometry(.29,.035,6,16,Math.PI),hc);t.position.y=1.74;body.add(t);[-.29,.29].forEach(x=>cyl(.08,.08,.08,hc,x,1.72,0,body).rotation.z=Math.PI/2)}
 if(L.hat==='bandana'){cyl(.275,.275,.08,hc,0,1.86,0,body)}
 if(L.gl){const gm=L.gl==='sole'?M(0x050505,{metalness:.9,roughness:.1}):M(L.gl==='nerd'?0x111111:0xc98a00);[-.1,.1].forEach(x=>box(.14,L.gl==='sole'?.08:.1,.03,gm,x,1.77,.25,body,false));box(.06,.02,.02,gm,0,1.78,.25,body,false)}
 if(L.beard==='barba'){box(.36,.2,.12,hM,0,1.56,.17,body,false)}
 if(L.beard==='baffi'){box(.18,.04,.05,hM,0,1.66,.25,body,false)}
 if(L.beard==='pizzetto'){box(.1,.1,.06,hM,0,1.52,.22,body,false)}
 if(L.bag==='zaino'){box(.42,.5,.2,M(L.hatC||0x444444),0,1.15,-.34,body)}
 if(L.bag==='borsa'){box(.08,.3,.26,M(0x7f5539),.36,1.0,0,body)}
 if(type==='vip'){const t=new THREE.Mesh(new THREE.TorusGeometry(.2,.025,6,16),M(0xffd84a,{metalness:1,roughness:.2}));t.position.set(0,1.38,.12);t.rotation.x=1.2;body.add(t)}
 if(type==='turista'){cyl(.44,.44,.04,M(0xf2e2b0),0,2,0,body);cyl(.25,.27,.22,M(0xf2e2b0),0,2.1,0,body);box(.22,.15,.1,M(0x222),0,1.22,.3,body)}
 if(type==='infl'){const ph=box(.13,.24,.03,B(0xffffff),.28,1.75,.38,body,false);ph.rotation.y=-.4}
 if(o.apron){box(.5,.6,.05,M(0x1fbf72),0,1.02,.3,body,false)}
 // la testa diventa un gruppo con perno sul collo: può girarsi, annuire, sbattere le palpebre
 const head=new THREE.Group();head.position.y=1.45;body.add(head);const eyes=[];
 body.children.slice().forEach(ch=>{if(ch===head||legs.includes(ch)||arms.includes(ch)||ch===bd)return;if(ch.position.y>1.44){ch.position.y-=1.45;head.add(ch);if(ch.geometry===EYEG)eyes.push(ch)}});
 return{g,legs,arms,h:(L.sc||1),head,eyes,body,phase:R(0,9)}}
const COUNTER=[[3.2,-.7],[5.5,-.7],[7.8,-.7]],WAIT=[[8.7,1.5],[7.3,2.3],[5.8,2.8],[4.3,3.2]],ENTRY=[9.4,3.4],EXIT=[12.5,3.4];
const custs=[];
let friendNext=null;
function spawnCust(force){
 let type='normal';const r=Math.random(),vipC=.05+.02*lv('mkt');let reg=null;
 if(!force){if(friendNext){reg=friendNext;friendNext=null;if(custs.some(c=>c.id===reg.id))reg=null}
  else{reg=richiestaPronta();if(!reg&&(S.regs||[]).length&&Math.random()<Math.min(.6,.1*S.regs.length))reg=scegliHabitue()}}
 if(reg){gustiDi(reg);type=reg.type||'normal';if(type==='normal'&&S.level>=2&&Math.random()<.15&&!reg.req)type='indeciso'}
 else if(force)type=force;else if(r<vipC&&S.level>=2)type='vip';else if(r<vipC+.12)type='turista';else if(r<vipC+.22)type='nonna';else if(r<vipC+.36&&S.level>=2)type='indeciso';
 const id=reg?{id:reg.id,n:reg.n,f:reg.f,tr:reg.tr,int:reg.int,look:reg.look,type:reg.type||'normal',ge:reg.ge,ga:reg.ga}:nuovaIdentita(type);
 const pm=person(type==='indeciso'?'normal':type,{look:id.look});{const d=pick([-1,1]);pm.g.position.set(SIDEX,0,d*SIDE_END);pm.g.rotation.y=d>0?Math.PI:0}scene.add(pm.g);
 const hit=new THREE.Mesh(new THREE.BoxGeometry(1.1,2.8,1.1),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=1.3;pm.g.add(hit);hits.push(hit);
 const c={type,pm,hit,state:'in',wp:[[SIDEX,3.4],ENTRY.slice()],idx:9,arr:false,walk:R(0,6),pat:0,patMax:type==='vip'?20:type==='nonna'?48:type==='infl'?22:32,grams:1,id:id.id,name:id.n,f:id.f,tr:id.tr,int:id.int,look:id.look,baseType:id.type,ge:id.ge,ga:id.ga,reg,u:reg?(reg.u||0)*.6:R(-.3,.4),ud:reg?(reg.ud=reg.ud||[]):[],talkCd:R(1,4)};
 {const pp=pers(c);c.patMax*=(.75+.5*pp.cal)*(1+Math.max(0,reg?reg.aff:0)/400)*(ev&&ev.type==='pioggia'?1.3:1)}
 if(reg){const fr=amicoDi(reg);if(fr&&Math.random()<.4){friendNext=fr;spawnT=Math.min(spawnT,1.3)}}
 hit.userData={k:'cust',c};
 const unl=S.unl.map(id=>SM[id]);
 let g=RI(1,2+Math.floor(S.level/3));g=Math.min(g,3+S.level);if(type==='turista')g*=2;if(type==='infl')g=Math.max(3,g);g=Math.max(1,Math.round(g*(1+.1*lv('mkt'))));c.grams=g;
 if(reg&&reg.req&&S.pt>=reg.req.due){c.req=reg.req;g=c.grams=reg.req.g;c.patMax*=1.6;if(reg.req.s)c.s=SM[reg.req.s]?reg.req.s:S.unl[0];else c.tag=reg.req.ef||reg.req.ar}
 else if(type==='indeciso'){const own=[c.ge,c.ga].filter(t=>unl.some(s=>s.tags.includes(t)));c.tag=own.length&&Math.random()<.7?pick(own):pick([...new Set(unl.flatMap(s=>s.tags))])}
 else if(Math.random()<.3&&unl.some(s=>s.ef===c.ge))c.s=pick(unl.filter(s=>s.ef===c.ge)).id
 else if(reg&&reg.fav&&S.unl.includes(reg.fav)&&Math.random()<.6)c.s=reg.fav;
 else{const stocked=unl.filter(s=>(S.stock[s.id]||0)>=g);c.s=(Math.random()<.3?unl[unl.length-1]:stocked.length&&Math.random()<.65?pick(stocked):pick(unl)).id}
 c.pat=c.patMax;
 const el=document.createElement('div');el.className='bub'+(type==='vip'?' vip':type==='infl'?' infl':'');
 const s=c.s?SM[c.s]:null;
 el.innerHTML=`<div><div class="rq">${type==='vip'?ICONS.crown:type==='infl'?ICONS.cam:''}${c.req?'<span class="rqs">⭐</span>':''}<span class="d" style="background:${s?s.c:'conic-gradient(#ff4fd8,#ffd84a,#5dff9b,#3ee9ff,#ff4fd8)'}"></span><span class="gr">${g}g</span></div><small>${reg&&reg.v>=1?'<b class="nm">'+esc(c.name)+'</b> · ':''}${esc(s?s.n.split(' ')[0]:(EF_IC[c.tag]||AR_IC[c.tag]||'')+' '+TAGS_N[c.tag])}</small><div class="pb"><u></u></div></div>`;
 document.body.appendChild(el);c.el=el;c.bar=el.querySelector('u');
 custs.push(c);return c;
}
function removeCust(c){scene.remove(c.pm.g);c.el.remove();if(c.sayEl)c.sayEl.remove();const h=hits.indexOf(c.hit);if(h>=0)hits.splice(h,1);custs.splice(custs.indexOf(c),1)}
function leave(c,angry){c.state='out';c.angry=angry;c.wp=outPath();c.el.style.display='none';
 if(angry){S.rating=Math.max(1,S.rating-(c.reg?.4:.3));SFX.angry();menteVia(c)}}

// commesso
const clerk=person('normal',{shirt:0xf4f4f4,apron:true});clerk.g.position.set(5.5,0,-3.25);scene.add(clerk.g);let cashT=3,clerkAnim=0;
// drone
const drone=new THREE.Group();scene.add(drone);
box(.5,.18,.5,M(0x2a2a38,{metalness:.7,roughness:.3}),0,0,0,drone);
const droneEye=box(.18,.08,.05,B(0x3ee9ff),0,0,.26,drone,false);
const rotors=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{box(.32,.04,.04,M(0x444),x*.18,.04,z*.18,drone,false);const r=box(.36,.015,.06,M(0xcccccc),x*.34,.12,z*.34,drone,false);return r});
const droneHome=new THREE.Vector3(-1.4,2.7,3.6);drone.position.copy(droneHome);const DR={task:null,cd:1};

// arredamento
const DEC=[];
function decor(){
 let g=new THREE.Group();scene.add(g);DEC.push(g);
 const rug=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.6),M(0xffffff,{map:ctex(256,128,(x,w,h)=>{x.fillStyle='#5c2b6b';x.fillRect(0,0,w,h);x.strokeStyle='#ff4fd8';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#5dff9b';for(let i=0;i<6;i++){x.beginPath();x.arc(28+i*40,h/2,8,0,7);x.fill()}})}));
 rug.rotation.x=-Math.PI/2;rug.position.set(5.5,.065,1.6);rug.receiveShadow=true;g.add(rug);box(9.6,.05,.05,B(0x3ee9ff),5,1.15,-4.95,g,false);
 g=new THREE.Group();scene.add(g);DEC.push(g);g.position.set(1.9,0,3.7);
 const sm=M(0xe0604f);box(2.1,.45,.9,sm,0,.35,0,g);box(2.1,.7,.25,sm,0,.75,-.35,g);box(.25,.6,.9,sm,-1.05,.5,0,g);box(.25,.6,.9,sm,1.05,.5,0,g);
 g=new THREE.Group();scene.add(g);DEC.push(g);
 [[9.3,-4.3],[1,-4.3]].forEach(([x,z])=>{cyl(.35,.28,.6,M(0xf4f4f4),x,.3,z,g);for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.6-i*.14,.8,7),M(0x2f9e44));c.position.set(x,.9+i*.45,z);c.castShadow=true;g.add(c)}});
 g=new THREE.Group();scene.add(g);DEC.push(g);g.position.set(1.05,0,.9);g.rotation.y=Math.PI/2;
 box(.9,1.9,.8,M(0x1a1036),0,.95,0,g);const scr2=box(.7,.5,.05,B(0xff4fd8),0,1.45,.38,g,false);scr2.rotation.x=-.2;box(.9,.12,.4,M(0x3ee9ff),0,1.05,.5,g);box(.92,.2,.82,B(0x5dff9b),0,1.95,0,g,false);
 g=new THREE.Group();scene.add(g);DEC.push(g);
 const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.38,1),M(0xffffff,{metalness:1,roughness:.15,flatShading:true}));ball.position.set(5.5,3.05,1.4);g.add(ball);box(.02,.5,.02,M(0x111),5.5,3.5,1.4,g,false);
 const discoL=new THREE.PointLight(0xff4fd8,0,9,2);discoL.position.set(5.5,2.6,1.4);g.add(discoL);g.userData={ball,discoL};
 g=new THREE.Group();scene.add(g);DEC.push(g);g.position.set(1.1,0,-2.4);
 box(.9,.7,1.7,M(0x222),0,.35,0,g);const aq=new THREE.Mesh(new THREE.BoxGeometry(.85,.8,1.65),new THREE.MeshStandardMaterial({color:0x3ee9ff,emissive:0x0a6b80,transparent:true,opacity:.55}));aq.position.y=1.1;g.add(aq);
 const fish=[];for(let i=0;i<3;i++){const f=box(.18,.1,.06,B([0xffab3d,0xff4fd8,0xffd84a][i]),0,1+i*.15,0,g,false);fish.push(f)}g.userData.fish=fish;
 DEC.forEach(d=>{d.visible=false;d.userData.pop=0});
}
decor();
