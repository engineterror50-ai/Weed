/* ================= RENDERER / SCENA ================= */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.domElement.id='c';document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x140c24);
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);
const camTarget=new THREE.Vector3(.4,.5,.4),camOff=new THREE.Vector3(4.5,13,14);
let W=innerWidth,H=innerHeight,PR=1,composer=null,bloom=null;
if(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass){
 try{const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:renderer.capabilities.isWebGL2?4:0});composer=new THREE.EffectComposer(renderer,rt);composer.addPass(new THREE.RenderPass(scene,camera));bloom=new THREE.UnrealBloomPass(new THREE.Vector2(W/2,H/2),.5,.35,.98);composer.addPass(bloom)}catch(e){composer=null}
}
/* inquadratura: tutto il diorama sempre visibile, piante mai sotto l'HUD */
let zoom=1,panX=0,panY=0,FR=null;
function fitCam(){
 camera.position.copy(camTarget).add(camOff);camera.lookAt(camTarget);camera.updateMatrixWorld();
 const inv=camera.matrixWorldInverse,v=new THREE.Vector3(),pts=[];
 const add=(x,y,z,mt)=>{v.set(x,y,z).applyMatrix4(inv);pts.push([v.x,v.y,mt])};
 const tr=document.getElementById('tr'),tl=document.getElementById('tl');
 if(tr)document.documentElement.style.setProperty('--trw',(tr.offsetWidth+18)+'px');
 const hudT=Math.max(tr?tr.getBoundingClientRect().bottom:56,tl?tl.getBoundingClientRect().bottom:56,56)+6,ed=8;
 // pavimento e piante: sotto la riga HUD; muri: possono arrivare al bordo
 for(const z of[-5.45,5.45])add(12.35,0,z,ed);
 for(const x of[-10.45,10.45])for(const z of[-5.45,5.45]){add(x,-.7,z,ed);add(x,0,z,x<0?hudT:ed)}
 for(const x of[-10.3,10.3])add(x,3.5,-5.3,ed);
 for(const x of[-8.6,-2.2])for(const z of[-3.1,1.3])add(x,2.9,z,hudT+14);
 for(const x of[1,10])add(x,2,-1.5,ed);
 const mL=ed,mR=ed,mB=ed;let x0=1e9,x1=-1e9,y0=1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1])});
 let sc=(x1-x0)/Math.max(50,W-mL-mR);
 pts.forEach(p=>{sc=Math.max(sc,(p[1]-y0)/Math.max(50,H-mB-p[2]))});
 let lo=-1e9;pts.forEach(p=>{lo=Math.max(lo,p[1]+p[2]*sc)});const hi=y0+(H-mB)*sc,top=(lo+hi)/2;
 const left=x0-mL*sc-((W-mL-mR)*sc-(x1-x0))/2;
 FR={cx:left+W*sc/2,cy:top-H*sc/2,w:W*sc,h:H*sc};applyCam();
}
function zoomAt(f,x,y){if(!FR)return;const u0=FR.w/zoom/W;zoom=clamp(zoom*f,1,2.6);const u1=FR.w/zoom/W;panX+=(x-W/2)*(u0-u1);panY-=(y-H/2)*(u0-u1);applyCam()}
function applyCam(){if(!FR)return;zoom=clamp(zoom,1,2.6);const w=FR.w/zoom,h=FR.h/zoom,mx=(FR.w-w)/2,my=(FR.h-h)/2;
 panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);const cx=FR.cx+panX,cy=FR.cy+panY;
 camera.left=cx-w/2;camera.right=cx+w/2;camera.top=cy+h/2;camera.bottom=cy-h/2;camera.updateProjectionMatrix()}
function resize(){
 W=innerWidth;H=innerHeight;fitCam();
 renderer.setPixelRatio(PR);renderer.setSize(W,H);
 if(composer){composer.setPixelRatio(PR);composer.setSize(W,H)}
}
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o));
const B=c=>{const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(2.2);return m};
function box(w,h,d,m,x,y,z,par=scene,sh=true){const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=sh;me.receiveShadow=true;par.add(me);return me}
function cyl(rt,rb,h,m,x,y,z,par=scene,seg=16){const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;par.add(me);return me}
function ctex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
/* ---- cime vere: grappoli bitorzoluti, pistilli arancioni, tricomi bianchi ---- */
function mergeGeos(list){let n=0;const gs=list.map(g=>{const x=g.index?g.toNonIndexed():g;n+=x.attributes.position.count;return x});
 const col=gs.every(g=>g.attributes.color),pos=new Float32Array(n*3),ca=col?new Float32Array(n*3):null;let o=0;
 gs.forEach(g=>{pos.set(g.attributes.position.array,o*3);if(ca)ca.set(g.attributes.color.array,o*3);o+=g.attributes.position.count});
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(pos,3));if(ca)r.setAttribute('color',new THREE.BufferAttribute(ca,3));r.computeVertexNormals();return r}
function paint(g,hex){const c=new THREE.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_up=new THREE.Vector3(0,1,0);
function colaGeo(len,r,n,hairs=5,frost=7){
 const body=[],hair=[];const HB=new THREE.BoxGeometry(.013,.1,.013).toNonIndexed();HB.translate(0,.05,0);const FB=new THREE.OctahedronGeometry(.014,0);
 for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,rad=r*(1-.5*t)*R(.85,1.12),cx=R(-.22,.22)*r*(1-t),cz=R(-.22,.22)*r*(1-t),cy=t*len;
  const g=new THREE.IcosahedronGeometry(rad,1),p=g.attributes.position,ph=R(0,9);
  for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.24*Math.sin(x*47+y*29+ph)*Math.cos(z*41-y*13+ph);p.setXYZ(k,x*f,y*f*1.35,z*f)}
  g.translate(cx,cy,cz);body.push(g);
  for(let h=0;h<hairs;h++){const d=new THREE.Vector3(R(-1,1),R(-.3,1),R(-1,1)).normalize(),hg=HB.clone();_q.setFromUnitVectors(_up,d);
   _m4.compose(new THREE.Vector3(cx+d.x*rad*.85,cy+d.y*rad*1.15,cz+d.z*rad*.85),_q,new THREE.Vector3(1,R(.7,1.4),1));hg.applyMatrix4(_m4);hair.push(paint(hg,pick([0xff7a1a,0xff9a3c,0xe8601c,0xffb35c])))}
  for(let h=0;h<frost;h++){const d=new THREE.Vector3(R(-1,1),R(-.5,1),R(-1,1)).normalize(),fg=FB.clone();fg.translate(cx+d.x*rad*1.02,cy+d.y*rad*1.38,cz+d.z*rad*1.02);hair.push(paint(fg,0xf4fff0))}}
 return{body:mergeGeos(body),hair:mergeGeos(hair)}}
const TOPC=[0,1,2].map(()=>colaGeo(.62,.15,8,6,9)),SIDEC=[0,1,2].map(()=>colaGeo(.26,.085,4,4,5)),JARB=[0,1,2,3].map(()=>colaGeo(.14,.085,3,4,5));
const hairM=new THREE.MeshBasicMaterial({vertexColors:true});
function mkCola(geo,mat,s=1){const g=new THREE.Group(),b=new THREE.Mesh(geo.body,mat);b.castShadow=true;g.add(b);g.add(new THREE.Mesh(geo.hair,hairM));g.userData.s=s;return g}
const budC=s=>s._bc||(s._bc=new THREE.Color(0x5f9e34).lerp(new THREE.Color(s.hex),.5));

/* ---- vetro, bong e accessori ---- */
const glassM=(col,op=.4)=>new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:op,roughness:.06,metalness:.1,emissive:col,emissiveIntensity:.3,depthWrite:false,side:THREE.DoubleSide});
const metalM=M(0xcfd6e0,{metalness:.85,roughness:.25});
function makeBong(col,h=1,water=0x5fd3ff){const g=new THREE.Group(),gm=glassM(col,.45);
 const base=new THREE.Mesh(new THREE.SphereGeometry(.17,18,12),gm);base.scale.y=.85;base.position.y=.15;g.add(base);
 const wa=new THREE.Mesh(new THREE.SphereGeometry(.14,14,8,0,Math.PI*2,Math.PI*.5,Math.PI*.5),new THREE.MeshBasicMaterial({color:water,transparent:true,opacity:.6,depthWrite:false}));wa.position.y=.16;g.add(wa);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.62*h,16,1,true),gm);neck.position.y=.28+.31*h;g.add(neck);
 [.45,.7].forEach(k=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.068,.012,6,18),B(col));r.rotation.x=Math.PI/2;r.position.y=.28+.62*h*k;g.add(r)});
 const lip=new THREE.Mesh(new THREE.TorusGeometry(.064,.016,6,18),gm);lip.rotation.x=Math.PI/2;lip.position.y=.28+.62*h;g.add(lip);
 const ds=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.24,6),metalM);ds.position.set(.13,.27,0);ds.rotation.z=-.85;g.add(ds);
 const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.055,.028,.075,12),metalM);bowl.position.set(.22,.35,0);g.add(bowl);
 g.userData={water:wa,top:.28+.62*h};return g}
function makePipe(col){const g=new THREE.Group(),gm=glassM(col,.65);const b=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),gm);b.position.set(.1,.07,0);g.add(b);
 const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.26,8),gm);s.rotation.z=Math.PI/2;s.position.set(-.04,.05,0);g.add(s);return g}
function makeGrinder(col){const g=new THREE.Group();cyl(.11,.11,.07,metalM,0,.035,0,g,16);cyl(.11,.11,.06,M(col,{metalness:.7,roughness:.3}),0,.1,0,g,16);cyl(.09,.09,.015,metalM,0,.14,0,g,16);return g}
function makePapers(){const g=new THREE.Group();const t=ctex(64,32,(x,w,h)=>{x.fillStyle='#f2efe6';x.fillRect(0,0,w,h);x.fillStyle='#c0392b';x.fillRect(0,0,w,9);x.fillStyle='#1b1030';x.font='bold 12px sans-serif';x.fillText('KING SIZE',6,24)});
 [0,1,2].forEach(k=>{const b=box(.24,.04,.13,M(0xffffff,{map:t}),0,.02+k*.045,0,g,false);b.rotation.y=k*.25});return g}


// luci
scene.add(new THREE.HemisphereLight(0x9a8cff,0x2a1838,.62));
const sun=new THREE.DirectionalLight(0xfff0dd,.62);sun.position.set(6,14,9);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:11,bottom:-11,near:1,far:45});sun.shadow.bias=-.0015;sun.shadow.camera.updateProjectionMatrix();scene.add(sun);
const growL=new THREE.PointLight(0xff3fd2,1.35,15,1.4);growL.position.set(-5.4,3,0);scene.add(growL);
const shopL=new THREE.PointLight(0xffb870,.8,15,1.4);shopL.position.set(5.5,3.4,1.5);scene.add(shopL);
const signL=new THREE.PointLight(0x40ff90,.9,7,2);signL.position.set(5.5,3,-3.8);scene.add(signL);

// base diorama
const tileT=ctex(256,256,(x,w,h)=>{x.fillStyle='#a49cba';x.fillRect(0,0,w,h);x.fillStyle='#857d9e';for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillRect(i*128,j*128,128,4);x.fillRect(i*128,j*128,4,128)}x.fillStyle='#ffffff30';x.fillRect(10,10,40,8)},5,5);
const woodT=ctex(512,512,(x,w,h)=>{const cs=['#8a5a3c','#7a4e33','#946345','#6e452d'];for(let r=0;r<8;r++){let o=(r%2)*170;for(let k=-1;k<4;k++){x.fillStyle=cs[(r*3+k+4)%4];x.fillRect(o+k*256,r*64,256,64);x.fillStyle='#00000040';x.fillRect(o+k*256,r*64,3,64)}x.fillStyle='#00000055';x.fillRect(0,r*64,w,3);for(let g=0;g<6;g++){x.fillStyle='#ffffff10';x.fillRect(Math.random()*w,r*64+10+Math.random()*44,60+Math.random()*120,2)}}},2.5,2.5);
box(20.8,.7,10.8,M(0x2b1c42),0,-.35,0,scene,false);
box(20.9,.12,10.9,B(0x5dff9b),0,-.68,0,scene,false).material=new THREE.MeshBasicMaterial({color:0x2d8f5a});
const gf=box(10,.06,10,M(0xffffff,{map:tileT,roughness:.85,metalness:0}),-5,.03,0,scene,false);
const sf=box(10,.06,10,M(0xffffff,{map:woodT,roughness:.7}),5,.03,0,scene,false);
const mylar=M(0xd4d2e2,{metalness:.75,roughness:.32});
box(10,3.4,.3,mylar,-5,1.7,-5.15);box(.3,3.4,10.6,mylar,-10.15,1.7,0);
const wallT=ctex(256,256,(x,w,h)=>{x.fillStyle='#1d5a5a';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'#1a5252':'#206262';x.fillRect(i*32,0,32,h)}},3,1);
box(10,3.4,.3,M(0xffffff,{map:wallT}),5,1.7,-5.15);
box(10,1.1,.34,M(0x3b2550),5,.55,-5.1);
box(.3,.55,7.3,M(0x3b2550),10.15,.27,-1.45);box(.3,.55,.7,M(0x3b2550),10.15,.27,4.65);
box(.22,2.8,.22,M(0x3b2550),10.15,1.4,2.3);box(.22,2.8,.22,M(0x3b2550),10.15,1.4,4.4);
const doorN=box(.12,.12,2.3,B(0x5dff9b),10.15,2.86,3.35,scene,false);
box(.25,.55,10,M(0x3b2550),0,.27,0);
const glass=new THREE.Mesh(new THREE.BoxGeometry(.08,2.85,10),new THREE.MeshStandardMaterial({color:0xaee9ff,transparent:true,opacity:.1,roughness:.05,metalness:.2,depthWrite:false}));glass.position.set(0,1.98,0);scene.add(glass);
box(.12,.1,10,B(0xff4fd8),0,3.42,0,scene,false);

// lampade grow
const ROWZ=[-.9,1.3,-3.1],COLX=[-2.4,-4.4,-6.4,-8.4];
const lampMat=new THREE.MeshBasicMaterial({color:0xff4fe0});
lampMat.transparent=true;lampMat.opacity=.55;lampMat.depthWrite=false;
ROWZ.forEach(z=>{box(7.8,.04,.16,lampMat,-5.4,3.5,z,scene,false)});
// quadro elettrico
const fuse=new THREE.Group();fuse.position.set(-1.05,1.75,-4.93);scene.add(fuse);
box(.7,.9,.16,M(0x50505e,{metalness:.5,roughness:.4}),0,0,0,fuse);
const fuseLed=box(.12,.12,.05,B(0x5dff9b),0,.25,.1,fuse,false);
box(.4,.08,.05,M(0x222),0,-.1,.1,fuse,false);
const fuseHit=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.8,1.2),new THREE.MeshBasicMaterial({visible:false}));fuseHit.userData={k:'fuse'};fuse.add(fuseHit);

// bancone e scaffali
box(6.2,1.05,1.1,M(0x3a2350),5.5,.53,-2);
box(6.5,.09,1.3,M(0xa87a55,{roughness:.85}),5.5,1.1,-2);
box(6.2,.06,.03,B(0x5dff9b),5.5,.86,-1.44,scene,false);
box(.65,.42,.5,M(0x22222a,{metalness:.5}),7.9,1.35,-2.15);
const regS=box(.5,.26,.03,B(0x3ee9ff),7.9,1.45,-1.89,scene,false);regS.rotation.x=-.3;
const SHELF=[];
box(6.4,.09,.7,M(0xd9b38c),5.5,1.5,-4.62);box(6.4,.09,.7,M(0xd9b38c),5.5,2.45,-4.62);
box(6.3,.03,.03,B(0xff4fd8),5.5,1.44,-4.28,scene,false);
const JAR_SPOTS=[[-.12,.03,-.07],[.12,.03,.05],[-.01,.03,.13],[-.07,.2,.02],[.11,.2,-.08],[.01,.36,-.02],[-.11,.36,.1]];
function makeJar(s,x,y,z,sc=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(sc);scene.add(g);
 const bm=M(budC(s).getHex(),{roughness:.8,flatShading:true});
 const buds=JAR_SPOTS.map((p,k)=>{const b=mkCola(JARB[k%JARB.length],bm);b.position.set(p[0],p[1],p[2]);b.rotation.y=k*1.7;b.children[0].castShadow=false;g.add(b);return b});
 const gl=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.74,22,1,true),new THREE.MeshStandardMaterial({color:0xeaf6ff,transparent:true,opacity:.16,roughness:.03,metalness:.2,depthWrite:false,side:THREE.DoubleSide}));gl.position.y=.37;g.add(gl);
 const bot=cyl(.33,.33,.03,new THREE.MeshStandardMaterial({color:0xeaf6ff,transparent:true,opacity:.25,depthWrite:false}),0,.015,0,g,22);bot.castShadow=false;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.33,.02,6,24),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.5,roughness:.05}));rim.rotation.x=Math.PI/2;rim.position.y=.74;g.add(rim);
 const lidG=new THREE.Group();lidG.position.set(0,.8,-.34);g.add(lidG);
 const lid=cyl(.35,.35,.11,M(0x555566,{metalness:.6,roughness:.3}),0,0,.34,lidG,22);
 cyl(.08,.1,.07,M(0x222233,{metalness:.6,roughness:.3}),0,.09,.34,lidG,12);
 const lt=ctex(256,160,(x,w,h)=>{x.fillStyle='#f6efe0';x.fillRect(0,0,w,h);x.strokeStyle='#1b1030';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);x.fillStyle=s.c;x.fillRect(8,h-42,w-16,30);
  x.fillStyle='#1b1030';x.textAlign='center';const[a,...b]=s.n.split(' ');x.font='bold 46px Rubik, Arial, sans-serif';x.fillText(a.toUpperCase(),w/2,62);x.font='600 30px Rubik, Arial, sans-serif';x.fillText(b.join(' '),w/2,100);x.font='bold 20px Arial';x.fillStyle='#1b1030';x.fillText('€'+s.p+'/g',w/2,h-20)});
 const lblM=new THREE.MeshStandardMaterial({map:lt,roughness:.7});const lbl=new THREE.Mesh(new THREE.PlaneGeometry(.46,.29),lblM);lbl.position.set(0,.44,.335);g.add(lbl);
 return{s,g,buds,lid,lidG,lblM,pulse:0,open:0,pop:0,sc};
}
const JARS=ST.slice(0,BASE_N).map((s,i)=>makeJar(s,2.9+i*1.04,1.545,-4.6));
// ripiano basso: un barattolo per ogni varietà nata in laboratorio
box(6.5,.06,.66,M(0x8a6146,{roughness:.6}),5.55,.5,-4.64);box(6.4,.03,.03,B(0x3ee9ff),5.55,.47,-4.3,scene,false);
[2.35,5.55,8.75].forEach(x=>box(.06,.5,.5,M(0x6b4a35),x,.25,-4.7));
const LABJARS={};
function syncLabJars(fresh){const ids=new Set(S.bred.map(d=>d.id));
 Object.keys(LABJARS).forEach(id=>{if(!ids.has(id)){scene.remove(LABJARS[id].g);delete LABJARS[id]}});
 S.bred.forEach((d,k)=>{const s=SM[d.id];if(!s)return;let j=LABJARS[d.id];const x=2.62+k*.88;
  if(!j){j=LABJARS[d.id]=makeJar(s,x,.53,-4.62,.8);if(fresh){j.pop=1;j.g.scale.setScalar(.01)}}else j.g.position.x=x})}
syncLabJars(false);
const allJars=()=>JARS.concat(Object.values(LABJARS));
function updJars(dt){allJars().forEach(j=>{const s=j.s,un=S.unl.includes(s.id),f=un?clamp((S.stock[s.id]||0)/cap(),0,1):0,n=un?Math.ceil(f*j.buds.length-.01):0;
 j.buds.forEach((b,k)=>b.visible=k<n);j.lid.material.color.setHex(un?s.hex:0x444455);j.lblM.color.setHex(un?0xffffff:0x3a3448);
 j.pulse=Math.max(0,j.pulse-dt*3);j.open=Math.max(0,j.open-dt*.9);j.lidG.rotation.x+=(-Math.min(1,j.open*2.2)*1.15-j.lidG.rotation.x)*Math.min(1,dt*12);
 let sc=j.sc*(1+Math.sin(j.pulse*6)*j.pulse*.06);if(j.pop>0){j.pop=Math.max(0,j.pop-dt*.8);const t=1-j.pop;sc=j.sc*Math.max(.01,t+Math.sin(t*Math.PI)*.35)}j.g.scale.setScalar(sc)})}
const jarOf=s=>s.i<BASE_N?JARS[s.i]:LABJARS[s.id];
// scaffale alto: bong, pipe, grinder, cartine
{const sy=2.495,z=-4.6;
 const b1=makeBong(0xff4fd8,1);b1.position.set(3.0,sy,z);scene.add(b1);
 const p1=makePipe(0x3ee9ff);p1.position.set(4.05,sy,z+.05);p1.rotation.y=.6;scene.add(p1);
 const gr=makeGrinder(0x5dff9b);gr.position.set(4.55,sy,z);scene.add(gr);
 const b2=makeBong(0x3ee9ff,1.45,0x8dff6a);b2.position.set(5.55,sy,z);scene.add(b2);
 const pp=makePapers();pp.position.set(6.6,sy,z+.05);scene.add(pp);
 const gr2=makeGrinder(0xff4fd8);gr2.position.set(7.15,sy,z);scene.add(gr2);
 const b3=makeBong(0xffd84a,.85,0xff9a3c);b3.position.set(8.1,sy,z);scene.add(b3);
 [[b1,'bong'],[p1,'pipa'],[gr,'grinder'],[b2,'bong'],[pp,'cartine'],[gr2,'grinder'],[b3,'bong']].forEach(([o,k])=>{o.userData.kind=k;SHELF.push(o)})}
// vetrina sul bancone: pipe, grinder e cartine in mostra
{const top=1.145;const p2=makePipe(0xb77bff);p2.position.set(3.9,top,-1.75);p2.rotation.y=-.5;scene.add(p2);const p3=makePipe(0xffab3d);p3.position.set(4.4,top,-1.7);p3.rotation.y=.4;scene.add(p3);
 const g3=makeGrinder(0xffd84a);g3.position.set(6.7,top,-1.8);scene.add(g3);const pp2=makePapers();pp2.position.set(7.1,top,-1.7);pp2.rotation.y=.3;scene.add(pp2);
 [[p2,'pipa'],[p3,'pipa'],[g3,'grinder'],[pp2,'cartine']].forEach(([o,k])=>{o.userData.kind=k;SHELF.push(o)})}


// insegna neon
function signTex(text,col,w,h,size){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);
 const draw=()=>{const x=c.getContext('2d');x.clearRect(0,0,w,h);x.font=`${size}px Bungee, Impact, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.shadowColor=col;x.shadowBlur=size*.25;x.fillStyle=col;x.fillText(text,w/2,h/2+size*.06);x.fillText(text,w/2,h/2+size*.06);x.shadowBlur=size*.05;x.fillStyle='#ffffff';x.globalAlpha=.8;x.fillText(text,w/2,h/2+size*.06);t.needsUpdate=true};
 draw();try{document.fonts.load(`${size}px Bungee`).then(draw).catch(()=>{})}catch(e){}return t}
const signM=new THREE.MeshBasicMaterial({map:signTex('ERBA VOGLIO','#5dff9b',1024,220,150),transparent:true,depthWrite:false});
signM.color.setRGB(2.2,2.2,2.2);const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.2),signM);sign.position.set(5.5,3.15,-4.98);scene.add(sign);
const sign2M=new THREE.MeshBasicMaterial({map:signTex('GROW ROOM','#ff4fd8',1024,200,120),transparent:true,depthWrite:false});
sign2M.color.setRGB(2,2,2);const sign2=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.7),sign2M);sign2.position.set(-5.4,2.75,-4.98);scene.add(sign2);
const openM=new THREE.MeshBasicMaterial({map:signTex('OPEN','#ff4fd8',512,200,130),transparent:true,depthWrite:false});
openM.color.setRGB(2,2,2);const openS=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.55),openM);openS.position.set(10.3,2.3,1.4);openS.rotation.y=Math.PI/2;scene.add(openS);

// polvere luminosa
const DN=140,dArr=new Float32Array(DN*3);for(let i=0;i<DN;i++){dArr[i*3]=R(-9.8,-.3);dArr[i*3+1]=R(.2,3.2);dArr[i*3+2]=R(-4.8,4.8)}
const dGeo=new THREE.BufferGeometry();dGeo.setAttribute('position',new THREE.BufferAttribute(dArr,3));
const dMat=new THREE.PointsMaterial({color:0xffa8f0,size:2,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:false});
scene.add(new THREE.Points(dGeo,dMat));


// le varietà del laboratorio vanno nel barattolone sul bancone
const LABJAR=new THREE.Vector3(3,1.5,-2.2);
const jarPos=s=>{const j=jarOf(s);return j?j.g.position:LABJAR};
const jarPulse=s=>{const j=jarOf(s);if(j){j.pulse=1;j.open=1}};
