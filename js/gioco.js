/* ================= PARTICELLE ================= */
const PGeo=new THREE.IcosahedronGeometry(.075,0),parts=[];
for(let i=0;i<170;i++){const m=new THREE.Mesh(PGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);parts.push({m,v:new THREE.Vector3(),life:0,max:1,gr:0,fly:null})}
const free=()=>parts.find(p=>p.life<=0);
function emit(pos,col,n,spd=3,gr=-9,life=.8,size=1,vy=null){for(let k=0;k<n;k++){const p=free();if(!p)return;p.m.position.copy(pos);p.v.set(R(-1,1),vy===null?R(.5,1.3):vy*R(.6,1.2),R(-1,1)).multiplyScalar(spd);p.life=p.max=life*R(.7,1.2);p.gr=gr;p.fly=null;p.m.material.color.set(Array.isArray(col)?pick(col):col).multiplyScalar(1.7);p.m.scale.setScalar(size*R(.6,1.3));p.m.visible=true}}
function fly(a,b,col,n){for(let k=0;k<n;k++){const p=free();if(!p)return;const A=a.clone().add(new THREE.Vector3(R(-.3,.3),R(0,.4),R(-.3,.3)));p.fly={a:A,b:b.clone(),c:A.clone().lerp(b,.5).add(new THREE.Vector3(0,R(2,3.5),0)),t:-k*.05};p.life=p.max=1;p.m.material.color.set(col).multiplyScalar(1.7);p.m.scale.setScalar(1.5);p.m.visible=false}}
function partStep(dt){parts.forEach(p=>{if(p.life<=0)return;
 if(p.fly){const f=p.fly;f.t+=dt*1.5;if(f.t<0)return;p.m.visible=true;if(f.t>=1){p.life=0;p.m.visible=false;return}const t=f.t,u=1-t;p.m.position.set(u*u*f.a.x+2*u*t*f.c.x+t*t*f.b.x,u*u*f.a.y+2*u*t*f.c.y+t*t*f.b.y,u*u*f.a.z+2*u*t*f.c.z+t*t*f.b.z);p.m.material.opacity=1;return}
 p.v.y+=p.gr*dt;p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.08){p.m.position.y=.08;p.v.y*=-.3;p.v.x*=.6;p.v.z*=.6}
 p.life-=dt;p.m.material.opacity=clamp(p.life/p.max*1.5,0,1);if(p.life<=0)p.m.visible=false})}

/* ================= UI helpers ================= */
const _v=new THREE.Vector3();
function scr(p,dy=0){_v.set(p.x,p.y+dy,p.z).project(camera);return[(_v.x+1)/2*W,(1-_v.y)/2*H]}
function ft(x,y,t,cls=''){const e=document.createElement('div');e.className='ft '+cls;e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';document.body.appendChild(e);setTimeout(()=>e.remove(),1200)}
const moneyEl=$('#money'),moneyV=$('#money .v');
function coinFly(x,y,n){const r=moneyEl.getBoundingClientRect(),tx=r.left+22,ty=r.top+r.height/2;for(let i=0;i<n;i++){const e=document.createElement('div');e.className='cf';e.style.transform=`translate(${x+R(-20,20)}px,${y+R(-20,20)}px)`;document.body.appendChild(e);setTimeout(()=>{e.style.transform=`translate(${tx}px,${ty}px) scale(.6)`},30+i*45);setTimeout(()=>{e.remove();moneyEl.classList.add('bump');setTimeout(()=>moneyEl.classList.remove('bump'),110)},680+i*45)}}
let flashT=0;
function flash(t,s){const f=$('#flash');f.querySelector('b').textContent=t;f.querySelector('small').textContent=s||'';f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
let hintTxt='';function hint(t){if(t===hintTxt)return;hintTxt=t;const h=$('#hint');if(t){h.textContent=t;h.classList.add('on')}else h.classList.remove('on')}
function modal(t,p,btn,cb){const m=$('#modal');m.querySelector('h3').textContent=t;m.querySelector('p').textContent=p;const b=$('#mOk');b.textContent=btn||'OK';b.onclick=()=>{m.classList.remove('on');cb&&cb()};m.classList.add('on')}

/* ================= ECONOMIA ================= */
let combo=0,comboT=0,winEarn=0;
function earn(v,x,y,big){v=Math.round(v);S.money+=v;S.total+=v;winEarn+=v;prog('earn',v);if(x!==undefined){ft(x,y,'+€'+fmt(v),big?'':'');coinFly(x,y,Math.min(8,2+Math.floor(Math.log10(v+1)*2)))}SFX.coin()}
function addXP(n){S.xp+=n;while(S.xp>=xpNeed(S.level)){S.xp-=xpNeed(S.level);S.level++;const b=Math.round(40*S.level*pmul());S.money+=b;flash('LIVELLO '+S.level,'Bonus €'+fmt(b)+(S.level===12?' · Franchising sbloccato':''));SFX.level();buzz([30,40,30]);emit(new THREE.Vector3(5.5,2.5,1),['#5dff9b','#ff4fd8','#ffd84a','#3ee9ff'],45,5,-6,1.6,1.3);while(S.ms.length<3)S.ms.push(newMission())}}
function spend(c){if(S.money<c)return false;S.money-=c;return true}

/* ---- missioni ---- */
const MT={harvest:m=>`Raccogli ${m.need} piante`,sell:m=>`Vendi ${m.need}g di ${SM[m.s].n}`,earn:m=>`Guadagna €${fmt(m.need)}`,combo:m=>`Fai una combo x${m.need}`,serve:m=>`Servi ${m.need} clienti`,bugs:m=>`Schiaccia ${m.need} parassiti`,vip:m=>`Servi ${m.need} clienti VIP`};
function newMission(){const L=S.level;let types=['harvest','sell','earn','combo','serve','bugs'];if(L>=3)types.push('vip');const ex=S.ms.filter(m=>!m.done).map(m=>m.t);const av=types.filter(t=>!ex.includes(t));const t=pick(av.length?av:types);
 const m={t,have:0,done:false,rew:Math.round(60*Math.pow(1.42,L)*pmul()),xp:4+L*2};
 if(t==='harvest')m.need=3+L;if(t==='sell'){m.s=pick(S.unl);m.need=8+L*3}if(t==='earn')m.need=Math.round(150*Math.pow(1.45,L));if(t==='combo')m.need=Math.min(10,3+Math.floor(L/2));if(t==='serve')m.need=4+L;if(t==='bugs')m.need=2+Math.floor(L/3);if(t==='vip')m.need=1+Math.floor(L/6);
 return m}
while(S.ms.length<3)S.ms.push(newMission());
function prog(t,amt,s){S.ms.forEach(m=>{if(m.done||m.t!==t)return;if(t==='sell'&&m.s!==s)return;if(t==='combo')m.have=Math.max(m.have,amt);else m.have+=amt;if(m.have>=m.need){m.have=m.need;m.done=true;SFX.up();const r=$('#mis').getBoundingClientRect();ft(r.left+r.width/2,r.bottom+10,'Missione completata!','p s')}})}
function claim(i){const m=S.ms[i];if(!m||!m.done)return;S.ms.splice(i,1);const r=$('#mis').getBoundingClientRect();earn(m.rew,r.left+60,r.top+20,true);addXP(m.xp);S.ms.push(newMission());renderPanel()}

/* ---- azioni ---- */
let blackout=false;
function water(i,by){const p=S.pots[i],o=P[i];p.w=1;o.pulse=1;o.rus=1;if(!by)toolFx('can',i);const top=o.root.position.clone().add(new THREE.Vector3(0,2.4,0));emit(top,['#4db8ff','#9fdcff'],14,1.4,-12,.9,1,-.5);SFX.water();buzz(8);S.tf.w=1}
function squash(i,by){const p=S.pots[i],o=P[i];p.bug=false;o.pulse=1;o.rus=1.3;emit(o.root.position.clone().add(new THREE.Vector3(0,1.6,0)),['#ff2d2d','#5a1010','#8dff6a'],16,3,-9,.7);SFX.squash();buzz(20);prog('bugs',1);const[x,y]=scr(o.root.position,2.2);ft(x,y,'Via!','r s')}
function plantSel(i,sid){const p=S.pots[i],s=SM[sid];if(!spend(s.seed)){const[x,y]=scr(P[i].root.position,2);ft(x,y,'Servono €'+s.seed,'r s');SFX.err();return false}p.s=s.id;p.g=0;p.q=1;p.bug=false;p.w=Math.max(p.w,.7);P[i].pulse=1;P[i].rus=1;emit(P[i].root.position.clone().add(new THREE.Vector3(0,.9,0)),['#3b2618',s.c],10,2,-9,.6);SFX.plant();{const[x,y]=scr(P[i].root.position,1.4);ft(x-30,y,'🌱 '+s.n.split(' ')[0]+' −€'+s.seed,'g s')}return true}
function harvest(i,byDrone){const p=S.pots[i],o=P[i],s=SM[p.s];let g=Math.round(s.y*p.q*yieldMul()*10)/10;const have=S.stock[s.id]||0,space=Math.max(0,cap()-have),got=Math.min(g,space);
 S.stock[s.id]=Math.round((have+got)*10)/10;o.pulse=1;o.rus=1;if(!byDrone)toolFx('sci',i);const pos=o.root.position.clone().add(new THREE.Vector3(0,1.8,0));
 emit(pos,[s.c,'#ffffff','#5dff9b'],20,3.5,-8,.9,1.1);fly(pos,jarPos(s).clone().add(new THREE.Vector3(0,.6,0)),s.c,Math.min(10,4+Math.round(g/2)));jarPulse(s);
 const[x,y]=scr(o.root.position,2.4);ft(x,y,'+'+got.toFixed(1).replace('.',',')+'g','g');if(got<g)setTimeout(()=>ft(x,y+20,'Barattolo pieno!','r s'),250);
 SFX.harvest();buzz(15);prog('harvest',1);addXP(1);S.tf.h=1;
 const ns=byDrone?s:SM[S.sel];p.s=null;p.g=0;p.q=1;p.bug=false;
 if(!plantSel(i,ns.id)&&ns!==s)plantSel(i,s.id);
}
function potAction(i,tap){if(i>=S.open)return;const p=S.pots[i];
 if(!p.s){if(tap)apriSemi(i);else plantSel(i,S.sel);return}
 if(p.bug){squash(i);return}
 if(p.g>=1){harvest(i,false);return}
 if(p.w<.85)water(i);
}
function buyPot(){const c=potCost();if(!spend(c)){SFX.err();const[x,y]=scr(P[S.open].root.position,1.5);ft(x,y,'Servono €'+fmt(c),'r s');return}const i=S.open;S.open++;P[i].pulse=1.5;emit(P[i].root.position.clone().add(new THREE.Vector3(0,.5,0)),['#5dff9b','#ffd84a'],26,4,-8,1);SFX.up();buzz(25);plantSel(i,S.sel)}
function fixFuse(){if(!blackout)return;blackout=false;if(ev&&ev.type==='blackout')ev.t=0;emit(fuse.position.clone().add(new THREE.Vector3(0,0,.4)),['#ffffff','#3ee9ff','#ffd84a'],24,4,-6,.7);SFX.zap();buzz(40);const[x,y]=scr(fuse.position,.8);ft(x,y,'Luce!','g')}
function serve(c,auto){if(c.state!=='q'||c.idx>2||!c.arr)return false;
 let s=c.s?SM[c.s]:null;
 if(c.tag){s=S.unl.map(id=>SM[id]).filter(x=>x.tags.includes(c.tag)&&(S.stock[x.id]||0)>=c.grams).sort((a,b)=>b.p-a.p)[0]||null}
 if(!s||(S.stock[s.id]||0)<c.grams){if(!auto){c.el.classList.remove('no');void c.el.offsetWidth;c.el.classList.add('no');SFX.err();const[x,y]=scr(c.pm.g.position,2.6);ft(x,y,'Non basta!','r s');menteNonBasta(c)}return false}
 S.stock[s.id]=Math.round((S.stock[s.id]-c.grams)*10)/10;
 combo=comboT>0?Math.min(10,combo+1):1;comboT=4.5;const cm=1+.15*(combo-1);
 const tm=c.type==='vip'?3:c.type==='infl'?5:c.type==='turista'?1.2:1;
 const em=ev&&ev.type==='rush'?1.5:1;
 const pay=c.grams*s.p*tm*cm*em*pmul();let tip=0;const tipP=.18+.06*lv('decor')+(c.tr.includes('generoso')?.3:0)+(c.reg?clamp(c.reg.aff,0,100)/400:0)+c.u*.1;
 if(c.type==='nonna'||Math.random()<tipP)tip=pay*R(.1,.25+.03*lv('decor'))*(ev&&ev.type==='festa'?2:1);
 const waitF=1-c.pat/c.patMax,nuova=!!(c.reg&&!(c.reg.fv||{})[s.id]);
 const gusto=(s.ef===c.ge?1:0)+(c.ga&&s.ar.includes(c.ga)?1:0);tip+=pay*.12*gusto;
 const reqOk=c.req?richiestaOk(c.req,s):null;
 const[x,y]=scr(c.pm.g.position,2.4);earn(pay+tip,x,y);if(tip>0)setTimeout(()=>ft(x+30,y+18,'mancia €'+fmt(tip),'p s'),180);
 fly(jarPos(s).clone().add(new THREE.Vector3(0,.7,0)),c.pm.g.position.clone().add(new THREE.Vector3(0,1.3,0)),s.c,4);jarPulse(s);
 if(combo>=2){const t=$('#combo .t');t.textContent='COMBO x'+combo;t.classList.remove('hit');void t.offsetWidth;t.classList.add('hit')}
 addXP(c.grams+(c.type==='vip'?5:0));S.rating=Math.min(5,S.rating+(5-S.rating)*.05);S.served++;
 prog('sell',c.grams,s.id);prog('serve',1);prog('combo',combo);if(c.type==='vip')prog('vip',1);
 if(c.type==='infl'){S.rating=Math.min(5,S.rating+.5);startEv('viral')}
 emit(c.pm.g.position.clone().add(new THREE.Vector3(0,2,0)),['#ff4fd8','#ffd84a'],10,2,-4,.8);
 consegna(c,s);if(waitF<.35||gusto>=1)c.hop=1.2;c.happy=1;S.tf.s=1;if(auto)clerkAnim=1;else buzz(12);if(!vaInLounge(c))leave(c,false);menteServito(c,{wait:waitF,tip,s,combo,nuova,gusto,reqOk,pay});return true}

/* ---- eventi ---- */
let ev=null,evT=55;
const EVD={rush:['Ora di punta!','Clienti x3 · guadagni x1,5'],viral:['Sei virale!','L\'influencer ti ha recensito: clienti x2'],blackout:['Blackout!','Tocca il quadro elettrico in fondo alla grow room'],pests:['Invasione di parassiti!','Passa il dito sulle piante infestate'],infl:['Arriva un influencer','Servilo in fretta: paga x5'],festa:['Serata a tema!','Musica e festa: mance x2'],pioggia:['Diluvio fuori','Arriva meno gente, ma più paziente']};
function startEv(t){ev={type:t,t:t==='rush'?25:t==='viral'?20:t==='blackout'?40:t==='festa'?25:t==='pioggia'?30:8};menteEvento(t);if(t==='festa')custs.forEach(c=>c.u=clamp(c.u+.25,-1,1));const e=$('#ev');e.querySelector('b').textContent=EVD[t][0];e.querySelector('span').textContent=EVD[t][1];e.classList.add('on');SFX.up();
 if(t==='blackout'){blackout=true;SFX.zap()}
 if(t==='pests'){let n=0;S.pots.forEach((p,i)=>{if(i<S.open&&p.s&&p.g<1&&n<4&&Math.random()<.7){p.bug=true;n++}})}
 if(t==='infl')spawnCust('infl')}
function endEv(){if(ev&&ev.type==='blackout')blackout=false;ev=null;$('#ev').classList.remove('on');evT=R(45,80)}

