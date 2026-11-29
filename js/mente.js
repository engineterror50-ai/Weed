/* ================= MENTE DEI CLIENTI =================
   Stesso cervello di «Caffè sotto la pioggia», adattato al negozio: ogni cliente ha un nome, un carattere
   (8 manopole), uno stile di parola, un umore e una memoria. Gli habitué tornano, si ricordano di te e degli altri,
   chiacchierano in fila e fanno amicizia (o si stanno antipatici). Le frasi sono costruite a pezzi (GRAM) e
   nessuno ripete la stessa frase finché ne ha di nuove (scegli). */
const NOMI_M=['Luca','Marco','Davide','Matteo','Andrea','Simone','Tommaso','Pietro','Gabriele','Nicola','Samuele','Riccardo','Elia','Kevin','Omar','Yuri','Jonny','Bruno','Ettore','Franco','Gianni','Raffaele','Dario','Ivan','Leo','Mirko','Nando','Oscar','Paolo','Rocco','Sandro','Teo','Ugo','Walter','Zeno','Amir','Diego','Hiro','Malik','Fabio'];
const NOMI_F=['Giulia','Sara','Chiara','Martina','Elena','Alice','Federica','Bianca','Irene','Marta','Noemi','Ludovica','Greta','Aurora','Camilla','Viola','Asia','Nadia','Rita','Silvia','Tina','Vanessa','Zoe','Ada','Brigitte','Carla','Dalia','Emma','Fiamma','Gaia','Ines','Jasmine','Katia','Lara','Mia','Nina','Olga','Priya','Rosa','Yasmin'];
const TRATTI={
 chiacchierone:{p:{soc:1,ene:.7},n:['chiacchierone','chiacchierona'],i:['pettegolezzi']},
 timido:{p:{soc:0,cal:.7},n:['timido','timida'],i:[]},
 brontolone:{p:{bro:1,iro:.5,cal:.35},n:['brontolone','brontolona'],i:['calcio']},
 allegro:{p:{ene:.9,cal:.8,bro:0},n:['allegro','allegra'],i:['musica']},
 ironico:{p:{iro:1},n:['ironico','ironica'],i:['serie']},
 filosofo:{p:{ape:1,sens:.9,ene:.3},n:['filosofo','filosofa'],i:['universo','piante']},
 ansioso:{p:{cal:0,sens:.8},n:['ansioso','ansiosa'],i:['lavoro']},
 romantico:{p:{rom:1,sens:.8},n:['romantico','romantica'],i:['amore','musica']},
 sportivo:{p:{ene:1,soc:.6},n:['sportivo','sportiva'],i:['palestra','calcio']},
 artista:{p:{sens:1,ape:.9},n:['artista','artista'],i:['arte','musica']},
 nerd:{p:{ape:.8,soc:.3,iro:.7},n:['nerd','nerd'],i:['videogiochi','serie','universo']},
 nottambulo:{p:{ene:.4,cal:.8,ape:.7},n:['nottambulo','nottambula'],i:['musica','serie']},
 impaziente:{p:{cal:0,bro:.6},n:['impaziente','impaziente'],i:['lavoro']},
 generoso:{p:{soc:.8,rom:.6,cal:.8},n:['generoso','generosa'],i:['viaggi','cucina']},
 buongustaio:{p:{sens:.8,ape:.6},n:['buongustaio','buongustaia'],i:['cucina','viaggi']},
 gattaro:{p:{sens:.7,soc:.4},n:['gattaro','gattara'],i:['gatti']}
};
const TRK=Object.keys(TRATTI);
const TEMI_K=['musica','serie','calcio','cucina','viaggi','videogiochi','arte','piante','lavoro','universo','gatti','palestra','amore','pettegolezzi'];
const STILE_N={caldo:'cordiale',ironico:'battuta pronta',timido:'di poche parole',brontolone:'sempre da ridire',entusiasta:'esplosivo',filosofo:'pensieroso'};

/* ---------- niente ripetizioni ---------- */
function hT(t){let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return(h>>>0).toString(36)}
const HCACHE=new WeakMap();
function hashes(pool){let hs=HCACHE.get(pool);if(!hs||hs.length!==pool.length)HCACHE.set(pool,hs=pool.map(x=>hT(x)));return hs}
function scegli(pool,key,own){
 if(!pool||!pool.length)return'';if(pool.length===1)return pool[0];
 S.vu=S.vu||{};const rec=S.vu[key]||(S.vu[key]=[]),ud=own?(own.ud=own.ud||[]):null,hs=hashes(pool),idx=pool.map((_,i)=>i);
 const ua=i=>ud?ud.lastIndexOf(hs[i]):-1,ra=i=>rec.lastIndexOf(hs[i]);
 let ok=idx.filter(i=>ua(i)<0&&ra(i)<0);if(!ok.length)ok=idx.filter(i=>ua(i)<0);
 if(!ok.length){const m=Math.min(...idx.map(i=>Math.max(ua(i),ra(i)-1000)));ok=idx.filter(i=>Math.max(ua(i),ra(i)-1000)===m)}
 const i=pick(ok);rec.push(hs[i]);while(rec.length>Math.ceil(pool.length*.75))rec.shift();
 if(ud){ud.push(hs[i]);while(ud.length>50)ud.shift()}
 return pool[i]}

/* ---------- frasi a pezzi ---------- */
const maiusc=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const gramPool=(k,tags)=>(GRAM[k]||[]).concat(...(tags||[]).map(g=>GRAM[k+'@'+g]?GRAM[k+'@'+g].concat(GRAM[k+'@'+g]):[]));
function gramEspandi(t,own,d,tags){return t.replace(/\{([a-z_]+)\}/g,(m,k)=>{const cap=k.endsWith('_cap');if(cap)k=k.slice(0,-4);if(!GRAM[k]||d>6)return m;const x=gramEspandi(scegli(gramPool(k,tags),'g:'+k,own),own,d+1,tags);return cap?maiusc(x):x})}
// una frase intera: variante per stile (k_stile), e per circostanza (k@tag) che pesa il doppio; a volte la circostanza prende tutta la frase
function gram(k,own,sty,tags){
 tags=tags||[];const key=sty&&GRAM[k+'_'+sty]?k+'_'+sty:k;
 const strong=tags.filter(g=>GRAM[k+'@'+g]);
 if(strong.length&&Math.random()<.42){const g=pick(strong);return maiusc(gramEspandi(scegli(GRAM[k+'@'+g],'g:'+k+'@'+g,own),own,0,tags))}
 if(!GRAM[key])return'';return maiusc(gramEspandi(scegli(GRAM[key],'g:'+key,own),own,0,tags))}

/* ---------- carattere ---------- */
const P0={soc:.5,cal:.55,iro:.4,sens:.5,ape:.5,rom:.3,bro:.2,ene:.5};
function pers(o){if(o._p)return o._p;const p={};
 for(const k in P0){let s=P0[k],w=1;(o.tr||[]).forEach(t=>{const a=TRATTI[t]&&TRATTI[t].p;if(a&&a[k]!=null){s+=a[k]*1.6;w+=1.6}});
  const seed=parseInt(hT(String(o.id)+k),36)%1000;p[k]=clamp(s/w+(seed/1000-.5)*.16,0,1)}
 Object.defineProperty(o,'_p',{value:p,enumerable:false,configurable:true});return p}
function stileDi(o){const p=pers(o);if(p.bro>.5)return'brontolone';if(p.soc<.3)return'timido';if(p.iro>.6)return'ironico';if(p.ape>.62&&p.sens>.55)return'filosofo';if(p.ene>.62)return'entusiasta';return'caldo'}
function interessi(o){const s=new Set(o.int||[]);(o.tr||[]).forEach(t=>(TRATTI[t].i||[]).forEach(x=>s.add(x)));return[...s]}
const gO=o=>o.f?'a':'o';
function trattoN(o,t){return TRATTI[t].n[o.f?1:0]}

/* ---------- identità ---------- */
let uidN=0;const uid=()=>Date.now().toString(36)+(uidN++).toString(36);
function nuovaIdentita(type){
 const f=type==='nonna'?1:type==='vip'||type==='turista'?(Math.random()<.5?1:0):(Math.random()<.5?1:0);
 const used=new Set((S.regs||[]).map(r=>r.n).concat(custs.map(c=>c.name)));
 const pool=(f?NOMI_F:NOMI_M).filter(n=>!used.has(n));const n=pick(pool.length?pool:(f?NOMI_F:NOMI_M));
 const tr=[];while(tr.length<2){const t=pick(TRK);if(!tr.includes(t)&&!(t==='timido'&&tr.includes('chiacchierone'))&&!(t==='chiacchierone'&&tr.includes('timido')))tr.push(t)}
 if(type==='nonna'&&!tr.includes('generoso'))tr[1]='generoso';
 const int=[pick(TEMI_K)],o={id:uid(),n,f,tr,int,look:makeLook(type,f),type:type==='indeciso'?'normal':type};gustiDi(o);return o}
/* ---------- gusti: l'effetto che cerca e l'aroma che ama ---------- */
const TR_EF={ansioso:'rilassante',timido:'rilassante',impaziente:'rilassante',brontolone:'rilassante',sportivo:'energico',allegro:'risate',chiacchierone:'risate',ironico:'risate',generoso:'risate',artista:'creativo',filosofo:'creativo',buongustaio:'creativo',nerd:'focus',nottambulo:'sonno',romantico:'sonno',gattaro:'sonno'};
const TR_AR={buongustaio:'dolce',sportivo:'agrumi',romantico:'fruttato',artista:'tropicale',filosofo:'terroso',brontolone:'diesel',nottambulo:'speziato',gattaro:'pino'};
function gustiDi(o){if(!o.ge){const t=(o.tr||[]).find(t=>TR_EF[t]);o.ge=t&&Math.random()<.75?TR_EF[t]:pick(EF_K)}
 if(!o.ga){const t=(o.tr||[]).find(t=>TR_AR[t]);o.ga=t&&Math.random()<.6?TR_AR[t]:pick(AR_K)}return o}

/* ---------- richieste personali ---------- */
// un habitué ti chiede un favore, poi torna a ritirarlo: se lo accontenti è un premio grosso e un ricordo
const reqAttive=()=>(S.regs||[]).filter(r=>r.req);
function richiestaPronta(){const pres=new Set(custs.map(c=>c.id));return(S.regs||[]).find(r=>r.req&&S.pt>=r.req.due&&!pres.has(r.id))||null}
function richiestaOk(q,s){return q.s?s.id===q.s:q.ef?s.ef===q.ef:s.ar.includes(q.ar)}
function richiestaNuova(c){const r=c.reg;if(!r||r.req||r.v<2||reqAttive().length>=3)return false;
 const have=new Set(S.unl.flatMap(id=>SM[id].tags));
 let pool=RICHIESTE.filter(q=>q.s?r.fav&&SM[r.fav]:true);
 // di solito chiedono cose che hai, a volte cose che ancora non hai (per il laboratorio)
 const ok=pool.filter(q=>q.s||have.has(q.ef||q.ar)),no=pool.filter(q=>!q.s&&!have.has(q.ef||q.ar));
 pool=(no.length&&S.level>=4&&Math.random()<.35)?no:ok.length?ok:pool;
 const pref=pool.filter(q=>q.ef===r.ge||q.ar===r.ga);const t=pick(pref.length&&Math.random()<.6?pref:pool);
 const g=RI(3,6)+Math.floor(S.level/4);
 r.req={id:t.id,ef:t.ef||null,ar:t.ar||null,s:t.s?r.fav:null,g,due:(S.pt||0)+R(70,140),t0:S.pt||0};
 const txt=fillReq(t.ask,c,r.req);setTimeout(()=>say(c,txt,2,6.5),2800);
 setTimeout(()=>{const[x,y]=scr(c.pm.g.position,3.2);ft(x,y,'Richiesta di '+c.name+'!','p s');SFX.up()},2800);return true}
const reqCosa=q=>q.s&&SM[q.s]?SM[q.s].n:q.ef?TAGN[q.ef]:TAGN[q.ar];
const reqTpl=q=>RICHIESTE.find(t=>t.id===q.id)||RICHIESTE[0];
function fillReq(t,c,q){return fillT(t.replace(/\{V\}/g,q.s&&SM[q.s]?SM[q.s].n:'{V}').replace(/\{G\}/g,q.g),c)}

/* ---------- habitué ---------- */
const memo=(r,k,x)=>{if(!r)return;r.mem=r.mem||[];r.mem.push({k,x:x||'',t:Date.now()});while(r.mem.length>12)r.mem.shift()};
function regDi(c){return c.reg||null}
function diventaHabitue(c){
 if(c.reg)return c.reg;S.regs=S.regs||[];
 const r={id:c.id,n:c.name,f:c.f,tr:c.tr,int:c.int,ge:c.ge,ga:c.ga,look:c.look,type:c.baseType||'normal',v:0,aff:20,u:0,fav:null,mem:[],last:0,ud:c.ud||[]};
 S.regs.push(r);
 if(S.regs.length>40){S.regs.sort((a,b)=>(b.aff+b.v*2)-(a.aff+a.v*2));const out=S.regs.pop();Object.keys(S.rel||{}).forEach(k=>{if(k.split('|').includes(out.id))delete S.rel[k]})}
 c.reg=r;return r}
function scegliHabitue(){
 const pres=new Set(custs.map(c=>c.id)),now=S.pt||0;
 const av=(S.regs||[]).filter(r=>!pres.has(r.id)&&now-(r.last||0)>40);
 if(!av.length)return null;
 const w=av.map(r=>Math.max(.2,1+r.aff/25+Math.min(3,(now-(r.last||0))/300)));let t=Math.random()*w.reduce((a,b)=>a+b,0);
 for(let i=0;i<av.length;i++){t-=w[i];if(t<=0)return av[i]}return av[0]}
function relK(a,b){return a<b?a+'|'+b:b+'|'+a}
function relOf(a,b){S.rel=S.rel||{};return S.rel[relK(a.id,b.id)]||null}
function relLabel(R){if(!R)return'sconosciuti';if(R.a<=-25)return'si stanno antipatici';if(R.a>=75)return'migliori amici';if(R.a>=40)return'amici';return'conoscenti'}
function compat(a,b){let c=1;const sa=stileDi(a),sb=stileDi(b),ia=interessi(a),ib=interessi(b);
 if(ia.some(x=>ib.includes(x)))c+=.6;if(sa===sb)c+=.3;
 if((sa==='brontolone'&&sb==='entusiasta')||(sb==='brontolone'&&sa==='entusiasta'))c-=1.1;
 if((sa==='ironico'&&sb==='filosofo')||(sb==='ironico'&&sa==='filosofo'))c-=.5;
 if(sa==='brontolone'&&sb==='brontolone')c+=.4;
 return c}

/* ---------- fumetti ---------- */
function fillT(t,c,o){const s=c.s?SM[c.s]:SM[(c.reg&&c.reg.fav)||S.sel]||ST[0];
 return t.replace(/\{A\}/g,AR_DI[c.ga]||'').replace(/\{E\}/g,EFN[c.ge]||'').replace(/\{o\}/g,gO(c)).replace(/\{N\}/g,c.name).replace(/\{X\}/g,o?o.name:'').replace(/\{V\}/g,s.n).replace(/\{G\}/g,c.grams).replace(/\{T\}/g,c.tag?TAGN[c.tag]:s.n)}
const sayActive=()=>custs.filter(c=>c.sayT>0).length;
function say(c,text,prio=1,dur){
 if(!text||c.state==='gone')return false;
 if(prio<2&&sayActive()>=(W<700||H<520?2:3)&&!(c.sayT>0))return false;
 if(!c.sayEl){c.sayEl=document.createElement('div');c.sayEl.className='say';c.sayEl.innerHTML='<div></div>';document.body.appendChild(c.sayEl)}
 c.sayEl.firstChild.textContent=text;c.sayEl.classList.remove('on');void c.sayEl.offsetWidth;c.sayEl.classList.add('on');
 c.sayT=dur||clamp(1.8+text.length*.055,2.4,5.5);c.talkCd=R(5,9);return true}
function tags(c){const t=[];const h=new Date().getHours();t.push(h<6?'notte':h<12?'mattina':h<19?'pomeriggio':h<23?'sera':'notte');
 if(c){if(c.u>.4)t.push('felice');else if(c.u<-.3)t.push('giu');if(c.patMax&&c.pat/c.patMax<.45)t.push('attesa')}
 const q=custs.filter(x=>x.state==='q'||x.state==='in').length;if(q>=6)t.push('pieno');else if(q<=2)t.push('vuoto');
 if(ev&&(ev.type==='festa'||ev.type==='pioggia'))t.push(ev.type);if(c&&c.state==='sit')t.push('lounge');if(lv('drone'))t.push('drone');if(lv('decor')>=2)t.push('decor');
 return t}
function parla(c,k,prio,o,extra){const t=gram(k,c,stileDi(c),tags(c).concat(extra||[]));return say(c,fillT(t,c,o),prio)}

/* ---------- momenti ---------- */
// all'ingresso in fila
function menteArrivo(c){
 if(c.reg){const r=c.reg,m=r.mem&&r.mem[r.mem.length-1];
  if(m&&Math.random()<.6&&GRAM['ricordo_'+m.k]){const o={name:m.x};setTimeout(()=>{if(c.state==='q'||c.state==='in')say(c,fillT(gram('ricordo_'+m.k,c,stileDi(c),tags(c)),c,o),1)},300);return}
  parla(c,'saluto_reg',1)}
 else if(Math.random()<.55)parla(c,'saluto',1);
 // amici già in fila si salutano
 const fr=custs.find(o=>o!==c&&o.reg&&c.reg&&(o.state==='q'||o.state==='in')&&(relOf(c,o)||{}).a>=40);
 if(fr)setTimeout(()=>{if(c.state==='q')say(c,fillT(scegli(GRAM.saluta_amico,'g:sa',c),c,fr),2)},2600)}
// arrivato al bancone: ordina
function menteOrdine(c){
 if(c.req)return say(c,fillT(scegli(GRAM.ordine_richiesta,'g:or',c).replace('{T}',reqCosa(c.req)),c),2);
 if(c.tag)return parla(c,'ordine_tag',1);
 if(c.reg&&c.reg.fav===c.s&&c.reg.v>=2)return parla(c,'ordine_solito',1);
 parla(c,'ordine',1)}
function menteServito(c,info){
 const r=diventaHabitueForse(c);const fast=info.wait<.35,slow=info.wait>.7;
 const t=[];if(fast)t.push('veloce');if(slow)t.push('lento');if(info.tip>0)t.push('mancia');if(r&&r.fav===info.s.id&&r.v>=2)t.push('preferita');
 c.u=clamp(c.u+(fast?.25:slow?-.15:.08)+(info.combo>=3?.1:0),-1,1);
  if(info.gusto>=1&&Math.random()<.6)t.push('gusto');else if(info.gusto===0&&Math.random()<.3)t.push('nogusto');
 if(info.reqOk!=null)richiestaFine(c,r,info);
 else{say(c,fillT(gram('servito',c,stileDi(c),tags(c).concat(t)),c),2);
  if(r&&(t.includes('gusto')||t.includes('nogusto'))){r.kga=1;if(info.gusto>=1&&info.s.ef===c.ge)r.kge=1}
  if(r){r.aff=clamp(r.aff+info.gusto*2,-50,100);c.u=clamp(c.u+info.gusto*.1,-1,1)}
  if(r&&r.v>=1&&Math.random()<.2)richiestaNuova(c)}
 if(r){r.v++;r.last=S.pt||0;r.u=c.u;r.aff=clamp(r.aff+(fast?6:slow?1:3)+(info.combo>=3?2:0),-50,100);
  const fv=r.fv||(r.fv={});fv[info.s.id]=(fv[info.s.id]||0)+1;r.fav=Object.keys(fv).sort((a,b)=>fv[b]-fv[a])[0];
  memo(r,fast?'veloce':slow?'lento':info.nuova?'nuova':'servito',info.s.n);if(info.tip>0&&Math.random()<.5)memo(r,'mancia');
  if(r.v===3)ft(...scr(c.pm.g.position,3.2),c.name+' è un habitué!','p s')}}
function diventaHabitueForse(c){if(c.reg)return c.reg;if(c.type==='infl')return null;if(Math.random()<.4||S.served<4){const r=diventaHabitue(c);r.v=0;return r}return null}
function richiestaFine(c,r,info){const q=c.req,tp=reqTpl(q);if(!r)return;r.req=null;
 if(info.reqOk){const b=Math.round(info.pay*2+40*S.level);const[x,y]=scr(c.pm.g.position,2.8);setTimeout(()=>{earn(b,x,y,true);flash('RICHIESTA COMPLETATA',c.name+' · bonus €'+fmt(b))},400);
  say(c,fillReq(tp.ok,c,q),2,6);r.aff=clamp(r.aff+15,-50,100);c.u=clamp(c.u+.4,-1,1);memo(r,'favore',tp.id);addXP(5+S.level);S.reqF=(S.reqF||0)+1;prog('req',1)}
 else{say(c,fillReq(tp.ko,c,q),2,6);r.aff=clamp(r.aff-6,-50,100);memo(r,'delusione',tp.id)}}
function menteVia(c){const r=c.reg;if(c.req&&r){r.req=null;r.aff=clamp(r.aff-10,-50,100);memo(r,'delusione',c.req.id);say(c,fillReq(reqTpl(c.req).ko,c,c.req),2,5);c.u=clamp(c.u-.4,-1,1);r.u=c.u;r.last=S.pt||0;return}
 parla(c,'via',2);c.u=clamp(c.u-.4,-1,1);if(r){r.aff=clamp(r.aff-8,-50,100);r.u=c.u;r.last=S.pt||0;memo(r,'via')}}
function menteNonBasta(c){parla(c,'non_basta',2);c.u=clamp(c.u-.1,-1,1)}
function menteTocco(c){if(c.sayT>0)return;parla(c,'tocco',2);if(c.reg)c.reg.aff=clamp(c.reg.aff+.5,-50,100)}
function menteEvento(t){if(!GRAM['ev_'+t])return;const q=custs.filter(c=>c.state==='q'||c.state==='in');
 q.sort(()=>Math.random()-.5).slice(0,2).forEach((c,k)=>setTimeout(()=>{if(c.state==='q'||c.state==='in')say(c,fillT(scegli(GRAM['ev_'+t],'g:ev'+t,c),c),2)},400+k*900))}
// cose che il cliente nota nel negozio (e che aiutano a giocare)
function consiglio(c){
 const P_=S.pots.slice(0,S.open);
 if(blackout)return'buio';
 if(P_.some(p=>p.s&&p.bug))return'bug';
 if(P_.filter(p=>p.s&&p.g>=1).length>=2)return'oro';
 if(P_.some(p=>p.s&&p.g<1&&p.w<.2))return'sete';
 if(c.s&&(S.stock[c.s]||0)<c.grams)return'vuoto';
 if(UPS.some(u=>lv(u.id)<u.max&&S.money>=upCost(u)*1.5)&&Math.random()<.4)return'potenzia';
 return null}
let mindT=4,conv=null,consCd=8;
function mindTick(dt){
 consCd-=dt;custs.forEach(c=>{if(c.sayT>0){c.sayT-=dt;if(c.sayT<=0&&c.sayEl)c.sayEl.classList.remove('on')}c.talkCd=(c.talkCd||0)-dt});
 if(conv){conv.t-=dt;if(conv.t<=0){const l=conv.lines.shift();
   if(!l||[conv.a,conv.b].some(x=>x.state!=='q'&&x.state!=='sit')){finisciConv();}
   else{const[w,txt]=l;say(w,txt,2);conv.t=clamp(1.4+txt.length*.05,2.2,4.2);if(!conv.lines.length)finisciConv(true)}}
  return}
 mindT-=dt;if(mindT>0)return;
 const q=custs.filter(c=>(c.state==='q'||c.state==='sit')&&c.talkCd<=0&&!(c.sayT>0));
 mindT=R(3,6.5)*(q.length>3?.8:1.1);
 if(!q.length)return;
 // due vicini in fila chiacchierano
 if(Math.random()<.5){const pairs=[];q.forEach(a=>q.forEach(b=>{if(a!==b&&a.state==='q'&&b.state==='q'&&Math.abs(a.idx-b.idx)===1&&a.idx<b.idx)pairs.push([b,a]);if(a.state==='sit'&&b.state==='sit'&&a.id<b.id)pairs.push([a,b],[a,b])}));
  if(pairs.length){const[a,b]=pick(pairs);const pa=pers(a);if(Math.random()<.35+pa.soc*.6){iniziaConv(a,b);return}}}
 const w=q.map(c=>.4+pers(c).soc);let t=Math.random()*w.reduce((x,y)=>x+y,0),c=q[0];for(let i=0;i<q.length;i++){t-=w[i];if(t<=0){c=q[i];break}}
 const cs=consCd<=0?consiglio(c):null;
 if(cs&&Math.random()<.6){consCd=R(14,22);say(c,fillT(scegli(GRAM['cons_'+cs],'g:cons'+cs,c),c),1);return}
 if(c.patMax&&c.pat/c.patMax<.3&&!c.impD){c.impD=1;parla(c,'impaziente',1);return}
 parla(c,'pensiero',0)}
function iniziaConv(a,b){
 const R0=a.reg&&b.reg?relOf(a,b):null,lines=[],sa=stileDi(a),sb=stileDi(b),tg=tags(a);
 const g=(k,c,o,extra)=>fillT(gram(k,c,stileDi(c),tg.concat(extra||[])),c,o);
 if(R0&&R0.a<=-25){lines.push([a,fillT(scegli(GRAM.apri_rivale,'g:ar',a),a,b)],[b,fillT(scegli(GRAM.risp_rivale,'g:rr',b),b,a)])}
 else{
  lines.push([a,R0&&R0.a>=40?fillT(scegli(GRAM.apri_amico,'g:aa',a),a,b):g('apri',a,b)]);
  lines.push([b,R0&&R0.a>=40?fillT(scegli(GRAM.risp_amico,'g:ra',b),b,a):g('risposta',b,a)]);
  // un argomento: quello che interessa di più a chi apre, meglio se in comune
  const ia=interessi(a),ib=interessi(b),com=ia.filter(x=>ib.includes(x));const tema=pick(com.length?com:ia.length?ia:TEMI_K);
  if(Math.random()<.85&&TEMI[tema]){lines.push([a,fillT(scegli(TEMI[tema].d,'t:'+tema+'d',a),a,b)]);lines.push([b,fillT(scegli(TEMI[tema].r,'t:'+tema+'r',b),b,a)]);
   lines.push([a,g('reazione',a,b,com.length?['comune']:[])])}
 }
 conv={a,b,lines,t:.2};a.talkCd=b.talkCd=99}
function finisciConv(ok){const{a,b}=conv||{};conv=null;mindT=R(2,4);if(!a)return;a.talkCd=R(6,10);b.talkCd=R(6,10);if(!ok)return;
 // il legame cresce (solo tra habitué: gli altri lo diventano servendoli)
 if(a.type==='infl'||b.type==='infl')return;diventaHabitue(a);diventaHabitue(b);S.rel=S.rel||{};const k=relK(a.id,b.id),R0=S.rel[k]||(S.rel[k]={a:0,n:0});
 const prev=relLabel(R0);R0.n++;R0.a=clamp(R0.a+11*compat(a,b)*R(.6,1.4)-3,-60,100);const now=relLabel(R0);
 if(prev!==now&&now!=='conoscenti'){const[x,y]=scr(a.pm.g.position,3.4);
  const txt=now==='amici'?`${a.name} e ${b.name} sono diventati amici!`:now==='migliori amici'?`${a.name} e ${b.name}: migliori amici!`:`${a.name} e ${b.name} non si sopportano...`;
  ft(x,y,txt,now==='si stanno antipatici'?'r s':'p s');memo(a.reg,now==='si stanno antipatici'?'rivale':'amico',b.name);memo(b.reg,now==='si stanno antipatici'?'rivale':'amico',a.name);
  if(now!=='si stanno antipatici'){a.u=clamp(a.u+.2,-1,1);b.u=clamp(b.u+.2,-1,1)}}}
function amicoDi(r){const pres=new Set(custs.map(c=>c.id));let best=null,ba=39;Object.entries(S.rel||{}).forEach(([k,R0])=>{if(R0.a<=ba)return;const ids=k.split('|');if(!ids.includes(r.id))return;const o=ids[0]===r.id?ids[1]:ids[0];const ro=(S.regs||[]).find(x=>x.id===o);if(ro&&!pres.has(ro.id)){best=ro;ba=R0.a}});return best}
function umoreE(u){return u>.4?'😄':u>.05?'🙂':u>-.3?'😐':'😔'}
const MEM_T={favore:'Gli hai fatto un favore (richiesta)',delusione:'Non hai esaudito la sua richiesta',lounge:'Si è fermat{o} in Chill Zone',veloce:'Servit{o} al volo ({x})',lento:'Ha aspettato parecchio',nuova:'Ha provato il {x}',servito:'Ha preso il {x}',mancia:'Ti ha lasciato la mancia',via:'Se n\'è andat{o} arrabbiat{o}',amico:'Ha fatto amicizia con {x}',rivale:'Ha litigato con {x}'};
function memTxt(r,m){return(MEM_T[m.k]||m.k).replace(/\{o\}/g,gO(r)).replace(/\{x\}/g,m.x||'')}
function clientiHTML(){
 const rs=(S.regs||[]).slice().sort((a,b)=>b.aff-a.aff);
 let h=`<p class="note">Chi serve bene torna. Gli habitué hanno un carattere, un umore e una memoria: si ricordano come li hai trattati e fanno amicizia tra loro in fila. Tocca un cliente in fila per sentire cosa pensa.</p>`;
 if(!rs.length)return h+'<p class="note">Ancora nessun habitué: servi qualche cliente.</p>';
 const rq=reqAttive();
 if(rq.length){h+='<h5 class="sec">Richieste in sospeso</h5>'+rq.map(r=>{const q=r.req,have=S.unl.some(id=>richiestaOk(q,SM[id])),st=S.unl.filter(id=>richiestaOk(q,SM[id])).reduce((a,id)=>a+(S.stock[id]||0),0),t=Math.max(0,Math.ceil(q.due-(S.pt||0)));
  return`<div class="card rq"><div class="ico">⭐</div><div class="tx"><h4>${esc(r.n)}: ${esc(reqCosa(q))}</h4><p>${q.g}g · ${t>0?'torna tra '+t+'s':'sta arrivando'} · ${!have?'<b class="warn">non hai ancora una varietà così: prova il laboratorio</b>':st>=q.g?'<b class="okk">ce l\'hai</b>':'scorte: '+Math.floor(st)+'g, raccogline ancora'}</p></div></div>`}).join('')+'<h5 class="sec">Habitué</h5>'}
 h+=rs.map(r=>{const fr=Object.entries(S.rel||{}).filter(([k,R0])=>k.split('|').includes(r.id)&&(R0.a>=40||R0.a<=-25)).map(([k,R0])=>{const o=k.split('|').find(x=>x!==r.id),ro=(S.regs||[]).find(x=>x.id===o);return ro?(R0.a<0?'⚡':'♥')+' '+esc(ro.n):''}).filter(Boolean);
  const m=r.mem&&r.mem[r.mem.length-1],fav=r.fav&&SM[r.fav];
  return`<div class="card cl"><div class="ico" style="background:#${(r.look&&r.look.shirt||0x888888).toString(16).padStart(6,'0')}">${umoreE(r.u||0)}</div><div class="tx"><h4>${esc(r.n)} <small>${r.tr.map(t=>trattoN(r,t)).join(' · ')}</small></h4><p>${STILE_N[stileDi(r)]} · ${r.v} visite${fav?' · ama il '+esc(fav.n):''}</p><p>Cerca: ${r.kge?EF_IC[r.ge]+' '+EFN[r.ge]:'❔'} · Gusto: ${r.kga?AR_IC[r.ga]+' '+ARN[r.ga]:'❔ da scoprire'}</p>${m?`<p><i>${esc(memTxt(r,m))}</i></p>`:''}${fr.length?`<p>${fr.join(' &nbsp; ')}</p>`:''}<div class="pips" style="display:block;height:4px;background:#ffffff1c;border-radius:4px;overflow:hidden"><i class="on" style="display:block;height:100%;width:${clamp(r.aff,0,100)}%;background:var(--p)"></i></div></div></div>`}).join('');
 return h}

