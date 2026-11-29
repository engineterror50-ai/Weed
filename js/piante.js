/* ================= PIANTE ================= */
function leafGeo(){const shapes=[];for(let i=0;i<7;i++){const k=i-3,L=1-Math.abs(k)*.2,w=L*.16,a=-k*.42,N=12,pts=[];
 for(let j=0;j<=N;j++){const t=j/N,s=j%2?1:.78;pts.push([w*Math.sin(Math.PI*Math.pow(t,.8))*s,L*t])}
 for(let j=N-1;j>=1;j--){const t=j/N,s=j%2?1:.78;pts.push([-w*Math.sin(Math.PI*Math.pow(t,.8))*s,L*t])}
 const sh=new THREE.Shape();sh.moveTo(0,0);pts.forEach(([x,y])=>sh.lineTo(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)));sh.lineTo(0,0);shapes.push(sh)}
 return new THREE.ShapeGeometry(shapes)}
const BRG=new THREE.CylinderGeometry(.016,.022,.26,5),LG=leafGeo(),STEMG=new THREE.CylinderGeometry(.035,.065,1.6,6),BUDG=new THREE.IcosahedronGeometry(.11,0),BUGG=new THREE.SphereGeometry(.075,8,6);
const potM=M(0x4b3f66,{roughness:.6}),soilM=M(0x3b2618),padM=M(0x55496e,{roughness:.6,metalness:.2}),stemM=M(0x4c8a3a),bugM=M(0xff2d2d,{emissive:0x550000});
const LEAFG=new THREE.Color(0x3fb24a),LEAFY=new THREE.Color(0xb8a63a);
const POTPOS=[];ROWZ.forEach(z=>COLX.forEach(x=>POTPOS.push(new THREE.Vector3(x,0,z))));
const hits=[];
const P=POTPOS.map((pos,i)=>{
 const root=new THREE.Group();root.position.copy(pos);scene.add(root);
 const pad=cyl(.82,.88,.12,padM,0,.06,0,root,28);
 const ringM=new THREE.MeshBasicMaterial({color:0x5dff9b,transparent:true,opacity:.5,depthWrite:false});
 const ring=new THREE.Mesh(new THREE.RingGeometry(.86,.98,40),ringM);ring.rotation.x=-Math.PI/2;ring.position.y=.135;root.add(ring);
 const body=new THREE.Group();root.add(body);
 const pot=cyl(.55,.42,.68,potM,0,.46,0,body,18);
 const soil=cyl(.5,.5,.04,soilM,0,.79,0,body,18);
 {const rim=new THREE.Mesh(new THREE.TorusGeometry(.55,.055,8,24),M(0x7a6aa3,{roughness:.5}));rim.rotation.x=Math.PI/2;rim.position.y=.8;body.add(rim)}
 const plant=new THREE.Group();plant.position.y=.8;body.add(plant);
 const leafC=new THREE.Color().setHSL(R(.26,.34),R(.45,.62),R(.27,.36));
 const lm=M(leafC.getHex(),{side:THREE.DoubleSide,roughness:.6,emissive:0x061a06});
 const stem=new THREE.Mesh(STEMG,stemM);stem.position.y=.8;stem.castShadow=true;plant.add(stem);
 const bm=M(0x8dff6a,{roughness:.8,flatShading:true,emissive:0x000000});
 const nodes=[],buds=[];
 for(let k=0;k<6;k++){const nd=new THREE.Group();nd.position.y=.12+k*.24;plant.add(nd);
  for(let s=0;s<2;s++){const pv=new THREE.Group();pv.rotation.y=k*1.1+s*Math.PI+R(-.2,.2);const lf=new THREE.Mesh(LG,lm);lf.rotation.x=-Math.PI/2+.45+k*.06;lf.scale.setScalar((.98-k*.11)*R(.9,1.1));lf.castShadow=true;pv.add(lf);
   if(k>=1&&k<=4){const br=new THREE.Mesh(BRG,stemM);br.rotation.z=-.9;br.position.set(.1,.08,0);pv.add(br);const sc=mkCola(pick(SIDEC),bm,(.95-k*.08)*(s?.8:1));sc.position.set(.2,.16,0);pv.add(sc);buds.push(sc)}
   nd.add(pv)}
  nodes.push(nd)}
 const tp=new THREE.Group();tp.position.y=1.6;plant.add(tp);
 for(let s=0;s<4;s++){const lf=new THREE.Mesh(LG,lm);lf.scale.setScalar(.3);lf.rotation.set(-.55,s*1.57,0);tp.add(lf)}
 const topC=mkCola(pick(TOPC),bm,1);topC.position.y=1.12;plant.add(topC);buds.push(topC);
 const bugs=[];for(let b=0;b<3;b++){const m=new THREE.Mesh(BUGG,bugM);m.visible=false;plant.add(m);bugs.push(m)}
 const hit=new THREE.Mesh(new THREE.BoxGeometry(1.9,3.2,1.9),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=1.5;hit.userData={k:'pot',i};root.add(hit);hits.push(hit);
 const lbl=document.createElement('div');lbl.className='lbl';lbl.innerHTML='<div class="ring"></div><div class="ic"></div><div class="g"></div><div class="sn"></div>';document.body.appendChild(lbl);
 const buy=document.createElement('div');buy.className='buy';buy.style.display='none';document.body.appendChild(buy);
 return{root,pad,ring,ringM,body,pot,soil,plant,nodes,buds,bm,lm,bugs,hit,lbl,ic:lbl.querySelector('.ic'),gl:lbl.querySelector('.g'),sn:lbl.querySelector('.sn'),buy,st:'',pulse:0,sway:R(0,6),leafC,vs:R(.92,1.1)};
});

