/* ================= FUMO ================= */
const smokeTex=ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const SMK=[];for(let i=0;i<90;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0xc9c1dc,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);SMK.push({m,life:0,max:1,v:new THREE.Vector3(),s0:.2,s1:1,ph:R(0,9)})}
function puff(pos,n=4,big=1,col=0xe2dcf2,dir){for(let k=0;k<n;k++){const p=SMK.find(p=>p.life<=0);if(!p)return;p.m.position.copy(pos);p.m.position.x+=R(-.05,.05);p.m.position.z+=R(-.05,.05);
 p.v.set(R(-.12,.12),R(.22,.45),R(-.12,.12));if(dir)p.v.addScaledVector(dir,R(.3,.6)*big);p.life=p.max=R(2.6,4.6)*Math.sqrt(big);p.s0=R(.14,.26)*big;p.s1=R(.9,1.5)*big;p.m.material.color.setHex(col);p.m.material.rotation=R(0,6);p.m.visible=true}}
function smokeStep(dt){SMK.forEach(p=>{if(p.life<=0)return;p.life-=dt;const t=1-p.life/p.max;p.m.position.addScaledVector(p.v,dt);p.v.x+=Math.sin(T*.8+p.ph)*.04*dt;p.v.multiplyScalar(1-dt*.35);p.v.y=Math.max(p.v.y,.12);
 p.m.scale.setScalar(p.s0+(p.s1-p.s0)*Math.sqrt(t));p.m.material.opacity=Math.min(1,t*5)*(1-t)*.68;p.m.material.rotation+=dt*.25;if(p.life<=0)p.m.visible=false})}

/* ================= CHILL ZONE ================= */
const TABLE=[2.1,2.6];
const lng=new THREE.Group();scene.add(lng);
cyl(.52,.46,.07,M(0x3a2350,{roughness:.4}),TABLE[0],.44,TABLE[1],lng,24);cyl(.07,.1,.42,M(0x1a1030),TABLE[0],.21,TABLE[1],lng,10);
const BIGB=makeBong(0x5dff9b,1.25,0x3ee9ff);BIGB.position.set(TABLE[0]-.08,.475,TABLE[1]-.05);BIGB.scale.setScalar(1.25);lng.add(BIGB);
const ash=cyl(.13,.11,.05,M(0x2a2a33,{metalness:.4,roughness:.4}),TABLE[0]+.3,.5,TABLE[1]+.22,lng,14);
box(.1,.01,.02,M(0xf2efe6),TABLE[0]+.3,.53,TABLE[1]+.22,lng,false);
const ashEmber=box(.02,.02,.02,B(0xff5a1f),TABLE[0]+.35,.535,TABLE[1]+.22,lng,false);
const SEATS=[
 {x:1.2,z:1.85,y:-.14,need:0,bb:1,path:[[3.7,1.25],[2.1,1.25]],col:0xff4fd8},
 {x:3.05,z:1.95,y:-.14,need:0,bb:1,path:[[3.7,1.3]],col:0x5dff9b},
 {x:1.5,z:3.55,y:-.06,need:2,path:[[3.7,1.3],[3.45,3.05],[2.6,3.1]]},
 {x:2.4,z:3.55,y:-.06,need:2,path:[[3.7,1.3],[3.45,3.05]]}];
SEATS.forEach(s=>{s.a=Math.atan2(TABLE[0]-s.x,TABLE[1]-s.z);s.who=null;
 if(s.bb){const b=new THREE.Mesh(new THREE.SphereGeometry(.5,20,14),M(s.col,{roughness:.95}));b.scale.set(1,.5,1);b.position.set(s.x,.25,s.z);b.castShadow=b.receiveShadow=true;lng.add(b);
  const d=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),M(s.col,{roughness:.95}));d.scale.set(1.15,.85,.45);d.rotation.y=s.a;d.position.set(s.x-Math.sin(s.a)*.36,.52,s.z-Math.cos(s.a)*.36);lng.add(d)}});
// insegne sul vetro della grow room, lato negozio
function leafTex(col){return ctex(256,256,(x,w,h)=>{x.translate(w/2,h*.82);x.shadowColor=col;x.shadowBlur=22;x.strokeStyle=col;x.lineWidth=9;x.lineJoin='round';
 const leaf=(a,s)=>{x.save();x.rotate(a);x.scale(s,s);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-26,-60,-18,-130,0,-175);x.bezierCurveTo(18,-130,26,-60,0,0);x.stroke();x.restore()};
 [[0,1],[-.5,.85],[.5,.85],[-1,.62],[1,.62],[-1.45,.42],[1.45,.42]].forEach(([a,s])=>leaf(a,s));x.beginPath();x.moveTo(0,0);x.lineTo(0,34);x.stroke()})}
const leafM=new THREE.MeshBasicMaterial({map:leafTex('#5dff9b'),transparent:true,depthWrite:false});leafM.color.setRGB(2,2,2);
const leafS=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),leafM);leafS.position.set(1.25,2.15,-4.96);scene.add(leafS);
const chillM=new THREE.MeshBasicMaterial({map:signTex('CHILL ZONE','#ff4fd8',1024,200,120),transparent:true,depthWrite:false});chillM.color.setRGB(2,2,2);
const chillS=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.46),chillM);chillS.position.set(1.25,3.05,-4.96);scene.add(chillS);chillS.scale.setScalar(.75);
{const rugT=ctex(512,384,(x,w,h)=>{x.fillStyle='#2a1446';x.fillRect(0,0,w,h);x.strokeStyle='#5dff9b';x.lineWidth=10;x.strokeRect(14,14,w-28,h-28);x.strokeStyle='#ff4fd8';x.lineWidth=4;x.strokeRect(34,34,w-68,h-68);
 x.fillStyle='#ff4fd8';x.font='bold 56px Bungee, Impact, sans-serif';x.textAlign='center';x.fillText('CHILL',w/2,h-70);x.fillStyle='#5dff9b';x.fillText('ZONE',w/2,h-18-4)});
 const rug=new THREE.Mesh(new THREE.PlaneGeometry(2.7,2.1),M(0xffffff,{map:rugT,roughness:.95}));rug.rotation.x=-Math.PI/2;rug.position.set(TABLE[0],.07,TABLE[1]-.05);rug.receiveShadow=true;lng.add(rug)}
const lngL=new THREE.PointLight(0xff4fd8,.7,5,2);lngL.position.set(2.1,2.2,2.6);scene.add(lngL);

/* ---- chi si ferma a fumare ---- */
let bongBusy=null;
const seatFree=()=>SEATS.filter(s=>!s.who&&lv('decor')>=s.need);
function vaInLounge(c){
 const fr=seatFree();if(!fr.length||c.type==='infl')return false;
 let p=.38+c.u*.15;(c.tr||[]).forEach(t=>{if(['nottambulo','filosofo','allegro','artista','chiacchierone'].includes(t))p+=.18;if(['impaziente','ansioso'].includes(t))p-=.25});
 if(ev&&(ev.type==='festa'||ev.type==='pioggia'))p+=.25;if(Math.random()>p)return false;
 const s=c.reg&&c.reg.seat!=null&&fr.includes(SEATS[c.reg.seat])?SEATS[c.reg.seat]:pick(fr);s.who=c;c.seat=s;
 c.state='lng';c.wp=s.path.map(p=>p.slice()).concat([[s.x,s.z]]);c.el.style.display='none';
 c.lt=R(18,30)+((c.tr||[]).some(t=>t==='nottambulo'||t==='filosofo')?8:0);c.smk=R(1.5,3);c.hitT=0;c.snT=R(8,14);c.puffT=0;
 if(!c.joint){const arm=c.pm.arms[1];c.joint=new THREE.Mesh(new THREE.CylinderGeometry(.014,.02,.15,6),M(0xf2efe6));c.joint.rotation.x=Math.PI/2;c.joint.position.set(0,-.5,.08);arm.add(c.joint);
  c.ember=new THREE.Mesh(new THREE.SphereGeometry(.024,6,4),new THREE.MeshBasicMaterial({color:0xff5a1f}));c.ember.position.set(0,-.5,.16);arm.add(c.ember)}
 c.joint.visible=c.ember.visible=true;
 if(c.reg){c.reg.seat=SEATS.indexOf(s);memo(c.reg,'lounge')}
 return true}
const _v3=new THREE.Vector3(),_v4=new THREE.Vector3();
function mouthPos(c,out){const g=c.pm.g,h=c.pm.h;return out.set(g.position.x+Math.sin(g.rotation.y)*.24*h,g.position.y+1.66*h,g.position.z+Math.cos(g.rotation.y)*.24*h)}
function stepLounger(c,dt){
 const g=c.pm.g,s=c.seat,body=g.children[0];
 // seduto: gambe in avanti, corpo più basso, guarda il tavolino
 g.position.y+=(s.y-g.position.y)*Math.min(1,dt*8);let da=s.a-g.rotation.y;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;g.rotation.y+=da*Math.min(1,dt*6);
 c.pm.legs.forEach(l=>l.rotation.x+=(-1.45-l.rotation.x)*Math.min(1,dt*8));
 c.lt-=dt;c.smk-=dt;c.snT-=dt;
 // fumata: braccio alla bocca, brace accesa, poi nuvola
 let armT=-.35,lean=0;
 if(c.bongT>0){c.bongT-=dt;lean=.45;armT=-.9;if(Math.random()<dt*14)emit(BIGB.getWorldPosition(_v3).add(_v4.set(0,.2,0)),['#bff3ff','#ffffff'],1,.25,3,.5,.45,1);
  if(c.bongT<=0){bongBusy=null;puff(mouthPos(c,_v3),8,1.5,0xe9e4f7,_v4.set(Math.sin(g.rotation.y),.2,Math.cos(g.rotation.y)));if(Math.random()<.35)say(c,fillT(scegli(GRAM.bong,'g:bong',c),c),1)}}
 else if(c.hitT>0){const was=c.hitT;c.hitT-=dt;armT=c.hitT>.55?-2.25:-.35;c.ember.material.color.setHex(c.hitT>.6&&c.hitT<1.3?0xffd04a:0xff5a1f);
  if(was>.45&&c.hitT<=.45){const s=SM[c.s]||ST[0],col=new THREE.Color(0xe2dcf2).lerp(new THREE.Color(s.c),.18).getHex();_v4.set(Math.sin(g.rotation.y),.1,Math.cos(g.rotation.y));
   if(Math.random()<.25+(c.tr.includes('filosofo')||c.tr.includes('ironico')?.3:0)){ringPuff(mouthPos(c,_v3),_v4);setTimeout(()=>ringPuff(mouthPos(c,_v3),_v4),350);if(Math.random()<.3)say(c,'*soffia due anelli perfetti*',1)}
   else puff(mouthPos(c,_v3),4,1,col,_v4)}}
 else if(c.smk<=0){c.smk=R(2.8,5.5);
  if(s.bb&&!bongBusy&&Math.random()<.28){bongBusy=c;c.bongT=2.4;SFX.bong()}else{c.hitT=1.6;SFX.lighter()}}
 c.pm.arms[1].rotation.x+=(armT-c.pm.arms[1].rotation.x)*Math.min(1,dt*7);body.rotation.x+=(lean-body.rotation.x)*Math.min(1,dt*5);
 c.puffT-=dt;if(c.puffT<=0&&c.ember.visible){c.puffT=R(.5,.9);c.ember.getWorldPosition(_v3);puff(_v3,1,.32,0xd8d2e8)}
 if(c.snT<=0){c.snT=R(9,15);if(Math.random()<.5){const v=Math.max(2,Math.round(SM[c.s||'kush'].p*R(.4,.9)*pmul()));const[x,y]=scr(g.position,2);earn(v,x,y);ft(x+20,y-16,'snack','p s');if(Math.random()<.5)say(c,fillT(scegli(GRAM.snack,'g:snack',c),c),1)}}
 if(c.lt<=0)leaveLounge(c)}
function leaveLounge(c){const s=c.seat;if(s)s.who=null;if(bongBusy===c)bongBusy=null;c.seat=null;c.bongT=0;
 c.state='out';c.wp=[[3.7,1.3]].concat(outPath());c.pm.g.children[0].rotation.x=0;
 if(Math.random()<.5)say(c,fillT(scegli(GRAM.via_lounge,'g:vl',c),c),1);
 if(c.reg){c.reg.aff=clamp(c.reg.aff+3,-50,100);c.reg.u=clamp(c.u+.15,-1,1)}S.rating=Math.min(5,S.rating+.02)}


