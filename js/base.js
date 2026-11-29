const $=s=>document.querySelector(s);
const R=(a,b)=>a+Math.random()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fmt=n=>{n=Math.floor(n);if(n<10000)return n.toLocaleString('it-IT');const u=['k','M','B','T','Q'];let i=-1;while(n>=1000&&i<4){n/=1000;i++}return n.toFixed(n<10?2:n<100?1:0).replace('.',',')+u[i]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

if(!window.THREE){ $('#load').textContent='Caricamento del motore 3D non riuscito: controlla la connessione e ricarica.'; throw new Error('three missing'); }

/* ================= DATI ================= */
const ST=[
 {id:'kush',n:'Kush Lunare',c:'#8dff6a',p:10,g:18,y:6,u:0,ef:'rilassante',ar:['terroso','pino'],in:2},
 {id:'mango',n:'Mango Nebula',c:'#ffab3d',p:17,g:26,y:7,u:300,ef:'risate',ar:['tropicale','fruttato'],in:2},
 {id:'purple',n:'Purple Dusk',c:'#b77bff',p:28,g:34,y:8,u:1500,ef:'sonno',ar:['dolce','fruttato'],in:3},
 {id:'gelato',n:'Gelato Cosmico',c:'#ff6fcf',p:45,g:44,y:9,u:6000,ef:'creativo',ar:['dolce','agrumi'],in:3},
 {id:'diesel',n:'Diesel Neon',c:'#3ee9ff',p:75,g:56,y:10,u:25000,ef:'energico',ar:['diesel','agrumi'],in:4},
 {id:'oro',n:'Oro Nero',c:'#ffd84a',p:130,g:72,y:12,u:100000,ef:'focus',ar:['speziato','pino'],in:5}
];
const BASE_N=ST.length;
// effetti e aromi: i clienti hanno i loro gusti, le varietà li soddisfano (o no)
const EFN={rilassante:'rilassante',energico:'energico',creativo:'creativo',sonno:'per dormire',risate:'che fa ridere',focus:'per concentrarsi'};
const ARN={terroso:'terroso',pino:'pino',tropicale:'tropicale',fruttato:'fruttato',dolce:'dolce',agrumi:'agrumi',diesel:'diesel',speziato:'speziato'};
const AR_DI={terroso:'terra bagnata',pino:'pino',tropicale:'frutta tropicale',fruttato:'frutti rossi',dolce:'caramella',agrumi:'agrumi',diesel:'benzina',speziato:'spezie'};
const EF_K=Object.keys(EFN),AR_K=Object.keys(ARN);
const EF_IC={rilassante:'🛋️',energico:'⚡',creativo:'🎨',sonno:'🌙',risate:'😂',focus:'🎯'},AR_IC={terroso:'🌰',pino:'🌲',tropicale:'🥭',fruttato:'🍓',dolce:'🍬',agrumi:'🍋',diesel:'⛽',speziato:'🌶️'};
const SM={};
function regStrain(s){s.i=ST.indexOf(s);if(s.i<0){ST.push(s);s.i=ST.length-1}SM[s.id]=s;s.seed=Math.max(2,Math.round(s.p*s.y*.18));s.hex=parseInt(s.c.slice(1),16);s.tags=[s.ef].concat(s.ar);return s}
ST.slice().forEach(regStrain);
const UPS=[
 {id:'lamp',n:'Lampade LED',max:10,base:90,k:1.72,ic:'sun',d:l=>`Crescita +${25*l}%`},
 {id:'fert',n:'Fertilizzante',max:10,base:140,k:1.8,ic:'drop2',d:l=>`Raccolto +${20*l}%`},
 {id:'irr',n:'Irrigazione',max:4,base:220,k:2.7,ic:'drop',d:l=>l>=4?'Le piante non hanno più sete':`L'acqua dura +${Math.round(100/(1-.2*l)-100)}%`},
 {id:'jar',n:'Barattoli XL',max:10,base:120,k:1.65,ic:'jar',d:l=>`Capienza ${Math.round(30*(1+.5*l))}g per varietà`},
 {id:'decor',n:'Arredamento',max:6,base:300,k:2.3,ic:'sofa',d:l=>`Clienti +${12*l}% · mance più ricche`},
 {id:'mkt',n:'Marketing',max:8,base:400,k:2,ic:'mega',d:l=>`VIP +${2*l}% · ordini +${10*l}%`},
 {id:'cash',n:'Commesso',max:6,base:600,k:2.4,ic:'user',d:l=>l?`Vende da solo ogni ${cashInt(l).toFixed(1)}s`:'Assumi chi vende al bancone'},
 {id:'drone',n:'Drone giardiniere',max:6,base:900,k:2.4,ic:'drone',d:l=>l?`Cura le piante ogni ${droneInt(l).toFixed(1)}s`:'Annaffia, raccoglie e scaccia i parassiti'}
  ,{id:'lab',n:'Laboratorio incroci',max:4,base:2500,k:2.6,ic:'lab',d:l=>l?`Incroci in ${labDur(l)}s · fino a ${Math.min(7,3+l)} varietà create`:'Incrocia due varietà e creane di nuove'}
];
const labDur=l=>Math.round(150/(1+.5*(l-1)));
const labMax=()=>Math.min(7,3+lv('lab'));
const cashInt=l=>Math.max(1.1,6/(1+.45*(l-1)));
const droneInt=l=>Math.max(.3,2.4-.35*l);
const ICONS={
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff4fd8" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 drop:'<svg viewBox="0 0 24 24"><path d="M12 2C9 7 5.5 10.5 5.5 14.5a6.5 6.5 0 0013 0C18.5 10.5 15 7 12 2z" fill="#4db8ff"/><path d="M9 15a3 3 0 003 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
 drop2:'<svg viewBox="0 0 24 24" fill="none" stroke="#8dff6a" stroke-width="2.2" stroke-linecap="round"><path d="M6 21h12M8 21V10l4-7 4 7v11"/><path d="M10 14h4"/></svg>',
 jar:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffab3d" stroke-width="2.2"><rect x="6" y="3" width="12" height="4" rx="1"/><path d="M7 7v11a3 3 0 003 3h4a3 3 0 003-3V7"/><path d="M7 13h10" /></svg>',
 sofa:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff6fcf" stroke-width="2.2" stroke-linecap="round"><path d="M4 11V8a3 3 0 013-3h10a3 3 0 013 3v3"/><path d="M2 12a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2zM5 17v2M19 17v2"/></svg>',
 mega:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffd84a" stroke-width="2.2" stroke-linejoin="round"><path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18.5 9a4 4 0 010 6"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="#3ee9ff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>',
 drone:'<svg viewBox="0 0 24 24" fill="none" stroke="#b77bff" stroke-width="2.2" stroke-linecap="round"><rect x="8" y="10" width="8" height="5" rx="2"/><path d="M8 11L4 8M16 11l4-3M2 7h5M17 7h5"/></svg>',
 lab:'<svg viewBox="0 0 24 24" fill="none" stroke="#3ee9ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 006.2 21h11.6a2 2 0 001.7-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
 bug:'<svg viewBox="0 0 24 24"><path d="M7 11L3 9M7 15H3M7 18l-3 2M17 11l4-2M17 15h4M17 18l3 2" stroke="#111" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="12" cy="14.5" rx="5" ry="6" fill="#ff3b3b"/><circle cx="12" cy="7.5" r="3" fill="#222"/><circle cx="10" cy="13" r="1.2" fill="#111"/><circle cx="14" cy="16" r="1.2" fill="#111"/></svg>',
 star:'<svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.4H22l-6 4.6 2.3 7.4L12 16.4 5.7 20.9 8 13.5l-6-4.6h7.4z" fill="#ffd84a" stroke="#8a5d00" stroke-width="1"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#5dff9b"/><path d="M12 7v10M7 12h10" stroke="#0b2616" stroke-width="3" stroke-linecap="round"/></svg>',
 leaf:'<svg viewBox="-60 -66 120 100"><g fill="#0b2616" opacity=".55"><path id="lq" d="M0 0C-7-20-7-40 0-62C7-40 7-20 0 0z"/><use href="#lq" transform="rotate(-30)"/><use href="#lq" transform="rotate(30)"/><use href="#lq" transform="rotate(-62) scale(.75)"/><use href="#lq" transform="rotate(62) scale(.75)"/></g></svg>',
 crown:'<svg viewBox="0 0 24 24" width="14" height="14"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#c98a00"/></svg>',
 cam:'<svg viewBox="0 0 24 24" width="14" height="14" fill="#b0187e"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.5" fill="#fff"/></svg>'
};
const TAGN={rilassante:'qualcosa di rilassante',energico:'qualcosa che dia energia',creativo:'qualcosa per la creatività',sonno:'qualcosa per dormire',risate:'qualcosa che faccia ridere',focus:'qualcosa per concentrarmi',
 terroso:'qualcosa dal gusto terroso',pino:'qualcosa che sappia di pino',tropicale:'qualcosa di tropicale',fruttato:'qualcosa di fruttato',dolce:'qualcosa di dolce',agrumi:'qualcosa che sappia di agrumi',diesel:'qualcosa di forte, tipo diesel',speziato:'qualcosa di speziato'};
const TAGS_N={...EFN,...ARN};

/* ================= STATO ================= */
const KEY='erbavoglio_v1';
function fresh(gold=0){return{money:60,level:1,xp:0,gold,rating:4.2,open:3,sel:'kush',unl:['kush'],stock:{kush:8},
 up:{lamp:0,fert:0,irr:0,jar:0,decor:0,mkt:0,cash:0,drone:0,lab:0},
 pots:Array.from({length:12},(_,i)=>({s:i<3?'kush':null,g:[.62,.34,.08][i]||0,w:i<3?.7:1,bug:false,q:1})),
 ms:[],tf:{w:0,h:0,s:0,p:0},rate:0,total:0,t:Date.now(),hq:true,music:true,served:0,regs:[],rel:{},vu:{},bred:[],lab:null,pt:0}}
let S=null;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!Array.isArray(S.pots)||S.pots.length!==12)S=fresh();
else{const f=fresh();S=Object.assign(f,S);S.up=Object.assign(f.up,S.up);S.tf=Object.assign(f.tf,S.tf);S.stock=S.stock||{}}
// le varietà nate in laboratorio
(S.bred||[]).forEach(d=>regStrain(Object.assign({},d)));
S.unl=S.unl.filter(id=>SM[id]);S.pots.forEach(p=>{if(p.s&&!SM[p.s])p.s=null});if(!SM[S.sel])S.sel='kush';
const lv=id=>S.up[id]||0;
const growMul=()=>1+.25*lv('lamp');
const yieldMul=()=>1+.2*lv('fert');
const drainR=()=>lv('irr')>=4?0:.045*(1-.2*lv('irr'));
const cap=()=>Math.round(30*(1+.5*lv('jar')));
const pmul=()=>1+.3*S.gold;
const upCost=u=>Math.round(u.base*Math.pow(u.k,lv(u.id)));
const potCost=()=>Math.round(70*Math.pow(1.75,S.open-3));
const xpNeed=L=>Math.round(15*Math.pow(1.32,L-1));
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ================= AUDIO ================= */
let AC=null,sfxG,musG,noiseBuf,padF,nextBeat=0,beat=0;
function audioInit(){
 if(AC)return; try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const m=AC.createGain();m.gain.value=.8;m.connect(AC.destination);
 sfxG=AC.createGain();sfxG.gain.value=.55;sfxG.connect(m);
 musG=AC.createGain();musG.gain.value=S.music?.2:0;musG.connect(m);
 padF=AC.createBiquadFilter();padF.type='lowpass';padF.frequency.value=1100;padF.connect(musG);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 nextBeat=AC.currentTime+.1;
}
function tone(f,d,type='sine',v=.25,slide=0,dest=sfxG,when){if(!AC)return;when=when||AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,when);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,when+d);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(v,when+.012);g.gain.exponentialRampToValueAtTime(.0001,when+d);o.connect(g);g.connect(dest);o.start(when);o.stop(when+d+.05)}
function noise(d,v,freq,type='bandpass',dest=sfxG,when){if(!AC)return;when=when||AC.currentTime;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=AC.createGain();g.gain.setValueAtTime(v,when);g.gain.exponentialRampToValueAtTime(.0001,when+d);s.connect(f);f.connect(g);g.connect(dest);s.start(when);s.stop(when+d+.05)}
const SFX={
 coin(){tone(988,.08,'square',.12);tone(1319,.18,'square',.12,0,sfxG,AC&&AC.currentTime+.07)},
 water(){noise(.35,.35,900,'lowpass');tone(500,.15,'sine',.1,1.8)},
 harvest(){tone(392,.12,'triangle',.25,2);tone(784,.2,'triangle',.18,1.5,sfxG,AC&&AC.currentTime+.08)},
 squash(){noise(.12,.6,300,'lowpass');tone(140,.12,'square',.15,.5)},
 err(){tone(160,.18,'sawtooth',.12,.8)},
 plant(){tone(300,.1,'sine',.2,1.6)},
 up(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.18,0,sfxG,AC&&AC.currentTime+i*.08))},
 level(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,'square',.1,0,sfxG,AC&&AC.currentTime+i*.09))},
 tap(){tone(660,.05,'sine',.1)},
 angry(){tone(220,.3,'sawtooth',.08,.6)},
 purr(){if(!AC)return;for(let i=0;i<6;i++)noise(.16,.18,120,'lowpass',sfxG,AC.currentTime+i*.2)},
 lighter(){if(!AC)return;noise(.04,.25,5000,'highpass');noise(.5,.05,700,'bandpass',sfxG,AC.currentTime+.25)},
 bong(){if(!AC)return;for(let i=0;i<14;i++)tone(R(160,330),.07,'sine',.07,1.7,sfxG,AC.currentTime+.1+i*.11)},
 zap(){noise(.4,.5,3000,'highpass');tone(80,.4,'sawtooth',.15,3)}
};
const CH=[[45,57,60,64,67],[50,57,60,65,69],[43,55,59,62,66],[48,55,59,64,67]];
const mf=m=>440*Math.pow(2,(m-69)/12);
function music(){
 if(!AC||!S.music)return;
 const st=60/84/2;
 while(nextBeat<AC.currentTime+.25){
  const s=beat%16,c=CH[Math.floor(beat/16)%4],w=nextBeat;
  if(s===0){c.slice(1).forEach(n=>tone(mf(n),st*15,'triangle',.05,0,padF,w));}
  if(s===0||s===10)tone(mf(c[0]),st*5,'sine',.32,0,musG,w);
  if(s===0||s===7||s===8)tone(110,.25,'sine',.5,.35,musG,w);
  if(s===4||s===12)noise(.18,.22,1700,'bandpass',musG,w);
  if(s%2===1)noise(.04,.08,8000,'highpass',musG,w);
  if(s===6&&Math.random()<.5)tone(mf(c[3]+12),.4,'sine',.06,0,musG,w);
  nextBeat+=st;beat++;
 }
}
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

