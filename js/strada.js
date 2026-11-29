/* ================= LA STRADA ================= */
// marciapiede davanti all'ingresso: i clienti arrivano e se ne vanno a piedi, e passa gente
const SIDEX=11.35,SIDE_END=5.6;
box(1.9,.7,10.8,M(0x2b1c42),11.4,-.35,0,scene,false);
box(1.95,.12,10.9,new THREE.MeshBasicMaterial({color:0x2d8f5a}),11.4,-.68,0,scene,false);
{const sw=ctex(128,128,(x,w,h)=>{x.fillStyle='#4a4458';x.fillRect(0,0,w,h);x.fillStyle='#3d3849';for(let i=0;i<2;i++)for(let j=0;j<2;j++)x.fillRect(i*64+2,j*64+2,60,60);x.fillStyle='#00000030';x.fillRect(0,0,w,2);x.fillRect(0,0,2,h)},2,12);
 box(1.8,.06,10.8,M(0xffffff,{map:sw,roughness:.9}),11.4,.0,0,scene,false).receiveShadow=true;
 box(.14,.12,10.8,M(0x8a8499),12.33,.03,0,scene,false)}
// lampione
const lamp=new THREE.Group();lamp.position.set(12.05,0,-2.4);scene.add(lamp);
cyl(.06,.08,3.1,M(0x1a1a24,{metalness:.6,roughness:.4}),0,1.55,0,lamp,8);box(.5,.05,.06,M(0x1a1a24),-.22,3.08,0,lamp,false);
const lampBulb=box(.26,.12,.22,B(0xffd28a),-.42,3.0,0,lamp,false);
const streetL=new THREE.PointLight(0xffc27a,.65,6,2);streetL.position.set(11.6,2.7,-2.4);scene.add(streetL);
// cestino e lavagnetta con la varietà del giorno
cyl(.2,.17,.55,M(0x2e6b4f,{roughness:.6}),12.05,.28,-4.6,scene,12);
const chalkT=document.createElement('canvas');chalkT.width=256;chalkT.height=320;const chalkTex=new THREE.CanvasTexture(chalkT);
function drawChalk(){const x=chalkT.getContext('2d'),s=SM[S.sel]||ST[0];x.fillStyle='#1d2a24';x.fillRect(0,0,256,320);x.strokeStyle='#8a5a3c';x.lineWidth=14;x.strokeRect(0,0,256,320);
 x.fillStyle='#f4f1e8';x.textAlign='center';x.font='bold 34px Rubik, Arial';x.fillText('OGGI',128,62);x.fillStyle=s.c;x.font='bold 30px Rubik, Arial';const w=s.n.split(' ');x.fillText(w[0],128,130);x.fillText(w.slice(1).join(' '),128,166);
 x.fillStyle='#f4f1e8';x.font='26px Rubik, Arial';x.fillText(EF_IC[s.ef]+' '+EFN[s.ef],128,220);x.font='bold 30px Rubik, Arial';x.fillText('€'+s.p+'/g',128,278);chalkTex.needsUpdate=true}
const chalk=new THREE.Group();chalk.position.set(10.95,0,1.75);chalk.rotation.y=Math.PI/2-.35;scene.add(chalk);
[[.18,-.2],[-.18,.2]].forEach(([z,r])=>{const b=box(.6,.85,.04,M(0xffffff,{map:chalkTex,roughness:.9}),0,.45,z,chalk);b.rotation.x=r});
let chalkSel='';
// passanti
const walkers=[];let walkT=3;
function stepStreet(dt){
 if(chalkSel!==S.sel){chalkSel=S.sel;drawChalk()}
 lampBulb.material.color.setRGB(2.2,1.75,1.1);
 walkT-=dt;if(walkT<=0&&walkers.length<2){walkT=R(4,10)*(ev&&ev.type==='pioggia'?2:1);
  const pm=person('normal',{look:makeLook('normal',Math.random()<.5)}),d=Math.random()<.5?1:-1;pm.g.position.set(SIDEX+.45,0,-SIDE_END*d);pm.g.rotation.y=d>0?0:Math.PI;scene.add(pm.g);
  walkers.push({pm,d,v:R(1.5,2.4),w:R(0,6)})}
 walkers.slice().forEach(k=>{const g=k.pm.g;g.position.z+=k.d*k.v*dt;k.w+=dt*k.v*4;const sw=Math.sin(k.w)*.5;k.pm.legs[0].rotation.x=sw;k.pm.legs[1].rotation.x=-sw;k.pm.arms[0].rotation.x=-sw*.8;k.pm.arms[1].rotation.x=sw*.8;g.position.y=Math.abs(Math.sin(k.w))*.06;
  const e=SIDE_END-Math.abs(g.position.z);g.scale.setScalar(clamp(e/.5+.05,0,1));
  if(k.d*g.position.z>SIDE_END){scene.remove(g);walkers.splice(walkers.indexOf(k),1)}})}
const outPath=()=>[ENTRY.slice(),[SIDEX,3.4],[SIDEX,pick([-1,1])*SIDE_END]];
