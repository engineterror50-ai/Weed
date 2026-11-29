/* ================= LOOP ================= */
let last=performance.now(),T=0,saveT=0,rateT=0,fpsAcc=0,fpsN=0,fpsChecked=false,playT=0;
const tmpC=new THREE.Color();
function stepPots(dt){
 const dr=drainR();
 S.pots.forEach((p,i)=>{const o=P[i],open=i<S.open;
  o.body.visible=open;
  if(open&&p.s){const s=SM[p.s];
   if(p.g<1){p.w=Math.max(0,p.w-dr*dt*(blackout?.3:1));
    if(p.bug)p.q=Math.max(.5,p.q-.01*dt);
    else if(!blackout&&p.w>.02)p.g=Math.min(1,p.g+dt*growMul()/s.g);
    if(p.w<.15)p.q=Math.max(.5,p.q-.015*dt);else if(p.w>.4)p.q=Math.min(1.3,p.q+.006*dt);
    if(!p.bug&&p.g>.1&&p.g<.95&&Math.random()<dt*.0035&&S.tf.h)p.bug=true}}
  // visual
  o.pulse=Math.max(0,o.pulse-dt*3);const ps=1+Math.sin(o.pulse*Math.PI*2)*o.pulse*.12;o.body.scale.set(ps,1/ps*(1+o.pulse*.05),ps);
  const pl=o.plant;
  if(open&&p.s){pl.visible=true;const g=p.g,s=SM[p.s];pl.scale.setScalar((.35+.65*g)*1.15*o.vs);
   o.nodes.forEach((nd,k)=>{const v=clamp((g-k*.14)/.2,0,1);nd.visible=v>0;nd.scale.setScalar(Math.max(.01,v))});
   const bs=clamp((g-.5)/.5,0,1);o.buds.forEach(b=>{b.visible=bs>0;b.scale.setScalar(Math.max(.01,bs*b.userData.s))});
   o.bm.color.copy(budC(s));
   if(g>=1){o.bm.emissive.setHex(s.hex);o.bm.emissiveIntensity=.12+.1*Math.sin(T*5+i)}else{o.bm.emissive.setHex(0);}
   const thirsty=p.w<.3&&g<1;o.lm.color.copy(o.leafC).lerp(LEAFY,thirsty?clamp((.3-p.w)/.3,0,1):0);
   pl.rotation.z=Math.sin(T*1.3+o.sway)*.03-(thirsty?.12*(1-p.w/.3):0);pl.rotation.x=Math.cos(T*1.1+o.sway)*.03;
   if(o.rus>0){o.rus=Math.max(0,o.rus-dt*1.4);pl.rotation.z+=Math.sin(T*26+i)*o.rus*.1;pl.rotation.x+=Math.cos(T*22+i)*o.rus*.06}pl.scale.y*=1+Math.sin(T*1.6+o.sway)*.018;
   if(g>=1&&Math.random()<dt*.9)emit(_pv.set(o.root.position.x+R(-.3,.3),o.root.position.y+R(1.4,2.4),o.root.position.z+R(-.3,.3)),['#ffffff','#fff6c2'],1,.15,.5,.45,.5,.3);
   o.bugs.forEach((b,k)=>{b.visible=p.bug;if(p.bug){const a=T*3+k*2.1;b.position.set(Math.cos(a)*.35,.6+k*.35+Math.sin(T*7+k)*.05,Math.sin(a)*.35)}});
  }else pl.visible=false;
  // ring
  let st='',col=0x5dff9b,op=.35;
  if(!open){if(i===S.open){st='buy';col=0x5dff9b;op=.4+.35*Math.sin(T*4)}else{st='lock';col=0x555566;op=.12}}
  else if(!p.s){st='em';col=0xffffff;op=.3+.2*Math.sin(T*3)}
  else if(p.bug){st='bg';col=0xff3b3b;op=.7+.3*Math.sin(T*8)}
  else if(p.g>=1){st='rd';col=0xffd84a;op=.7+.3*Math.sin(T*5)}
  else if(p.w<.3){st='th';col=0x3fa9ff;op=.6+.35*Math.sin(T*7)}
  else{st='gr';col=SM[p.s].hex;op=.35}
  o.ringM.color.setHex(col).multiplyScalar(st==='gr'||st==='lock'?1:1.8);o.ringM.opacity=op;o.pad.material=padM;
  // label
  if(st!==o.st){o.st=st;o.lbl.className='lbl '+st;o.ic.innerHTML=st==='th'?ICONS.drop:st==='bg'?ICONS.bug:st==='rd'?ICONS.star:st==='em'?ICONS.plus:'';o.lbl.style.display=(st==='lock'||st==='buy')?'none':'block';o.buy.style.display=st==='buy'?'block':'none'}
  const [x,y]=scr(o.root.position,st==='em'?1.2:2.9);
  if(o.lbl.style.display!=='none'){o.lbl.style.transform=`translate3d(${x|0}px,${y|0}px,0)`;{const nm=st==='em'?'tocca e pianta':p.s&&SM[p.s]?SM[p.s].n.split(' ')[0]:'';if(o.sn.textContent!==nm){o.sn.textContent=nm;o.sn.style.setProperty('--sc',p.s&&SM[p.s]?SM[p.s].c:'#fff')}}if(st==='gr'){o.lbl.style.setProperty('--p',(p.g*100|0)+'%');o.lbl.style.setProperty('--c',SM[p.s].c)}o.gl.textContent=st==='rd'?'+'+(SM[p.s].y*p.q*yieldMul()).toFixed(1).replace('.',',')+'g':''}
  if(st==='buy'){const[bx,by]=scr(o.root.position,.6);o.buy.textContent='+ vaso €'+fmt(potCost());o.buy.style.transform=`translate3d(${bx-48|0}px,${by-14|0}px,0)`}
 });
}
function walkTo(c,tx,tz,dt,spd){const g=c.pm.g,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
 if(d>.06){const s=Math.min(d,spd*dt);g.position.x+=dx/d*s;g.position.z+=dz/d*s;const a=Math.atan2(dx,dz);let da=a-g.rotation.y;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;g.rotation.y+=da*Math.min(1,dt*10);c.walk+=dt*11;return false}
 return true}
function stepCusts(dt){
 const rush=ev&&(ev.type==='rush'||ev.type==='viral');
 if(started){spawnT-=dt*(ev&&ev.type==='rush'?3:ev&&ev.type==='viral'?2:ev&&ev.type==='festa'?1.3:ev&&ev.type==='pioggia'?.6:1);
  const active=custs.filter(c=>c.state==='in'||c.state==='q').length;
  if(spawnT<=0&&active<7&&custs.length<12){spawnCust();spawnT=Math.max(1.6,8/(1+.12*lv('decor')+.04*S.level))*R(.7,1.3)*(1.4-.08*S.rating)}}
 const q=custs.filter(c=>c.state==='in'||c.state==='q');
 q.forEach((c,i)=>{c.idx=i});
 custs.slice().forEach(c=>{const g=c.pm.g;let moving=false;
  if(c.wp.length){if(walkTo(c,c.wp[0][0],c.wp[0][1],dt,c.state==='out'?(c.angry?4.4:3.4)*(.85+.3*pers(c).ene):3*(.85+.3*pers(c).ene))){c.wp.shift();if(!c.wp.length){if(c.state==='out'){removeCust(c);return}if(c.state==='lng'){c.state='sit'}else{c.state='q';menteArrivo(c)}}}else moving=true}
  else if(c.state==='q'){const sp=c.idx<3?COUNTER[c.idx]:WAIT[Math.min(c.idx-3,WAIT.length-1)];const ok=walkTo(c,sp[0],sp[1],dt,2.6);c.arr=ok&&c.idx<3;moving=!ok;if(c.arr&&!c.ord){c.ord=1;menteOrdine(c)}if(ok){let da=Math.PI-g.rotation.y;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;g.rotation.y+=da*Math.min(1,dt*8)}}
  // animazione
  if(c.state==='sit')stepLounger(c,dt);
  else{const sw=moving?Math.sin(c.walk)*.5:0;c.pm.legs[0].rotation.x=sw;c.pm.legs[1].rotation.x=-sw;c.pm.arms[0].rotation.x=-sw*.8;c.pm.arms[1].rotation.x=c.joint&&c.joint.visible?-.35+sw*.3:sw*.8;
  g.position.y=moving?Math.abs(Math.sin(c.walk))*.07:0;}
  if(c.happy){c.happy=Math.max(0,c.happy-dt*1.2);c.pm.arms[0].rotation.z=-2.4*c.happy;c.pm.arms[1].rotation.z=2.4*c.happy}
  animCust(c,dt,moving);
  if(c.state==='in'||c.state==='q'){
   c.pat-=dt*(c.idx<3&&c.arr?1:.35)*(ev&&ev.type==='pioggia'?.6:1)*(conv&&(conv.a===c||conv.b===c)?.5:1);if(c.pat<=0){leave(c,true);return}
   const[x,y]=scr(g.position,2.4*c.pm.h+(c.type==='turista'?.3:0)+(c.idx===1?.5:0));c.el.style.transform=`translate3d(${x|0}px,${y|0}px,0)`;c.bxy=[x,y];
   const f=c.pat/c.patMax;c.bar.style.width=(f*100)+'%';c.bar.style.background=f>.5?'#22c47a':f>.25?'#ffab3d':'#ff3b3b';
   c.el.classList.toggle('wait',!(c.idx<3&&c.arr));
   if(f<.25&&c.idx<3)g.position.x+=Math.sin(T*40)*.006;
  }
  if(c.sayEl&&c.sayT>0){const out=c.state!=='in'&&c.state!=='q';c.sayEl.classList.toggle('solo',out);const[x,y]=c.bxy&&!out?c.bxy:scr(g.position,(c.state==='sit'?1.95:2.15)*c.pm.h);c.sxy=[x,y,out?6:60]}
 });
}
// i fumetti non si coprono: chi sta più in alto sullo schermo sale sopra gli altri
function sayLayout(){const sv=custs.filter(c=>c.sayEl&&c.sayT>0&&c.sxy).sort((a,b)=>b.sxy[1]-b.sxy[2]-(a.sxy[1]-a.sxy[2]));
 sv.forEach((c,i)=>{const[x,y,dy]=c.sxy,d=c.sayEl.firstChild,w=d.offsetWidth||150,h=d.offsetHeight||34;let yb=y-dy;
  for(let k=0;k<3;k++)for(let j=0;j<i;j++){const o=sv[j];if(Math.abs(o.lx-x)<(w+o.lw)/2+6&&yb>o.lb-o.lh-4&&yb-h<o.lb+4)yb=o.lb-o.lh-6}
  c.lx=x;c.lb=yb;c.lw=w;c.lh=h;c.sayEl.style.transform=`translate3d(${x|0}px,${(yb+dy)|0}px,0)`})}
let spawnT=3;
function stepStaff(dt){
 clerk.g.visible=lv('cash')>0;
 if(lv('cash')>0){cashT-=dt;clerkAnim=Math.max(0,clerkAnim-dt*2.5);clerk.arms[1].rotation.x=-clerkAnim*1.6;clerk.g.position.y=Math.abs(Math.sin(T*2))*.02;
  if(cashT<=0){const c=custs.find(c=>c.state==='q'&&c.idx<3&&c.arr&&serveable(c));if(c)serve(c,true);cashT=cashInt(lv('cash'))}}
 const dl=lv('drone');drone.visible=dl>0;
 if(dl>0){rotors.forEach((r,k)=>r.rotation.y+=dt*40*(k%2?1:-1));droneEye.material.color.setHex(DR.task?0xff4fd8:0x3ee9ff);
  DR.cd-=dt;
  if(!DR.task&&DR.cd<=0){let best=null,bp=0;S.pots.forEach((p,i)=>{if(i>=S.open)return;let pr=0;if(!p.s){if(S.money>SM[S.sel].seed*3)pr=1}else if(p.bug)pr=4;else if(p.g>=1)pr=3;else if(p.w<.35&&drainR()>0)pr=2;if(pr>bp){bp=pr;best=i}});if(best!==null)DR.task=best;else DR.cd=.5}
  let tgt=droneHome;if(DR.task!==null)tgt=P[DR.task].root.position.clone().add(new THREE.Vector3(0,2.9,0));
  const d=drone.position.distanceTo(tgt),spd=3+1.2*dl;
  if(d>.08){const v=tgt.clone().sub(drone.position).normalize();drone.position.addScaledVector(v,Math.min(d,spd*dt));drone.rotation.z=-v.x*.3;drone.rotation.x=v.z*.3}
  else if(DR.task!==null){const i=DR.task,p=S.pots[i];if(!p.s){if(S.money>SM[S.sel].seed)plantSel(i,S.sel)}else if(p.bug)squash(i,1);else if(p.g>=1)harvest(i,true);else if(p.w<.6)water(i,1);DR.task=null;DR.cd=droneInt(dl)}
  drone.position.y+=Math.sin(T*3)*.004;
 }
}
function serveable(c){if(c.s)return(S.stock[c.s]||0)>=c.grams;return S.unl.some(id=>SM[id].tags.includes(c.tag)&&(S.stock[id]||0)>=c.grams)}
function stepWorld(dt){
 // lampade/blackout
 const lc=blackout?(Math.random()<.04?.5:.06):1;lampMat.color.setRGB(2.4*lc,.75*lc,2.1*lc);growL.intensity=1.35*lc;fuseLed.material.color.setHex(blackout?(Math.sin(T*12)>0?0xff2222:0x330000):0x5dff9b).multiplyScalar(2.2);
 signM.opacity=Math.random()<.008?.3:1;
 // polvere
 const a=dGeo.attributes.position.array;for(let i=0;i<DN;i++){a[i*3+1]+=dt*.12;a[i*3]+=Math.sin(T+i)*dt*.05;if(a[i*3+1]>3.3)a[i*3+1]=.2}dGeo.attributes.position.needsUpdate=true;dMat.opacity=blackout?.08:.45;
 // barattoli
 updJars(dt);
 labVis();animTick(dt);smokeStep(dt);stepStreet(dt);ashEmber.material.color.setRGB(2.2,.5+.3*Math.sin(T*3),.1);lngL.intensity=.55+.15*Math.sin(T*1.3)+(DEC[4]&&DEC[4].visible?.2:0);
 // arredo
 DEC.forEach((d,i)=>{const on=i<lv('decor');if(on&&!d.visible){d.visible=true}if(!on)d.visible=false;if(d.userData.pop>0){d.userData.pop=Math.max(0,d.userData.pop-dt*1.5);const s=1-d.userData.pop;d.scale.setScalar(.01+s*(1+Math.sin(s*Math.PI)*.2))}});
 const disco=DEC[4];if(disco.visible){disco.userData.ball.rotation.y+=dt*1.5;disco.userData.discoL.intensity=.9;disco.userData.discoL.color.setHSL((T*.15)%1,1,.55);DEC[3].userData.scr&&0}
 const aq=DEC[5];if(aq.visible)aq.userData.fish.forEach((f,k)=>{f.position.z=Math.sin(T*(.6+k*.2)+k)*.6;f.rotation.y=Math.cos(T*(.6+k*.2)+k)>0?Math.PI/2:-Math.PI/2});
 doorN.material.color.setHSL(.4,1,.5+.1*Math.sin(T*3)).multiplyScalar(2);
}
function tutorial(){
 if(S.tf.w&&S.tf.h&&S.tf.s&&S.tf.p){hint('');return}
 const thirsty=S.pots.some((p,i)=>i<S.open&&p.s&&p.g<1&&p.w<.3),ready=S.pots.some((p,i)=>i<S.open&&p.s&&p.g>=1),atC=custs.some(c=>c.state==='q'&&c.idx<3&&c.arr);
 if(!S.tf.s&&atC)hint('Tocca il cliente al bancone per vendergli l\'erba');
 else if(!S.tf.h&&ready)hint('Passa il dito sulle piante dorate per raccogliere');
 else if(!S.tf.w&&thirsty)hint('Scorri il dito sulle piante con la goccia per annaffiarle');
 else if(S.tf.w&&S.tf.h&&S.tf.s&&!S.tf.p&&S.money>=90)hint('Apri Potenzia, in alto a destra, per crescere');
 else hint('');
}
function step(dt){
 T+=dt;
 if(started){playT+=dt;
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(ev){ev.t-=dt;if(ev.t<=0||(ev.type==='blackout'&&!blackout))endEv()}else if(S.tf.s&&S.tf.h&&S.level>=2){evT-=dt;if(evT<=0)startEv(pick(['rush','pests','blackout','infl','rush','festa','pioggia']))}
  saveT+=dt;if(saveT>5){saveT=0;save()}
  rateT+=dt;if(rateT>=5){S.rate=S.rate*.75+winEarn/rateT*.25;winEarn=0;rateT=0}
  music();tutorial();mindTick(dt);labTick(dt);S.pt=(S.pt||0)+dt;
 }
 stepPots(started?dt:0);stepCusts(started?dt:0);sayLayout();if(started)stepStaff(dt);stepWorld(dt);partStep(dt);hud(dt);
 if(panelOpen&&Math.floor(T*2)!==Math.floor((T-dt)*2))renderPanel();
}
function render(){
  if(useBloom)composer.render();else renderer.render(scene,camera);
}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;const dt=Math.min(.05,raw);
 step(dt);render();
 if(started&&!fpsChecked&&playT>2){fpsAcc+=raw;fpsN++;if(fpsN>=150){fpsChecked=true;const fps=fpsN/fpsAcc;if(fps<28&&S.hq){S.hq=false;applyQ();const r=$('#tr').getBoundingClientRect();ft(r.left,r.bottom+20,'Grafica ottimizzata','s')}}}
}
resize();renderStrains();requestAnimationFrame(loop);
$('#load').textContent='';

// offline
function offline(){const away=Math.min(4*3600,(Date.now()-(S.t||Date.now()))/1000);if(away<60||(!lv('cash')&&!lv('drone'))||S.rate<=0)return;
 const g=Math.round(S.rate*away*.3*(lv('cash')?1:.35));if(g<1)return;
 modal('Bentornato!',`Mentre eri via (${Math.round(away/60)} min) lo staff ha mandato avanti il negozio e ha incassato €${fmt(g)}.`,'RISCUOTI',()=>{earn(g,W/2,H/2,true)})}

$('#start').addEventListener('click',()=>{if(started)return;goFS();audioInit();if(AC&&AC.state==='suspended')AC.resume();started=true;$('#start').style.display='none';last=performance.now();offline();SFX.up()});
addEventListener('visibilitychange',()=>{if(document.hidden)save();else if(AC&&AC.state==='suspended')AC.resume()});
addEventListener('pagehide',save);
window.__G={get S(){return S},custs,P,step:dt=>step(dt),serveC:c=>serve(c,false),pickAt:(x,y,s)=>pickAt(x,y,s),scr:(v,d)=>scr(v,d)};
