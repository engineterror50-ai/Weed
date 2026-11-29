/* ================= SCELTA DEI SEMI =================
   Toccando un vaso vuoto si apre il menu: scegli cosa piantare. La scelta diventa anche la varietà
   del ripianto automatico (quella evidenziata in basso). Passando il dito sui vasi vuoti si pianta quella. */
const SEMI=document.createElement('div');SEMI.id='semi';document.body.appendChild(SEMI);let semiPot=-1;
function apriSemi(i){semiPot=i;const ss=S.unl.map(id=>SM[id]);
 SEMI.innerHTML=`<h6>COSA PIANTI QUI?</h6><div class="sl">${ss.map(s=>`<button data-s="${s.id}" class="${s.id===S.sel?'on':''} ${S.money<s.seed?'no':''}" style="--c:${s.c}"><i></i><span>${esc(s.n)}<br><em>${EF_IC[s.ef]} ${EFN[s.ef]} · ${Math.round(s.g/growMul())}s</em></span><em>€${s.seed}</em></button>`).join('')}</div><small class="nt">Diventa anche la varietà che si ripianta dopo ogni raccolto.</small>`;
 const[x,y]=scr(P[i].root.position,1.3);SEMI.classList.add('on');const w=236,h=SEMI.offsetHeight||220;
 SEMI.style.left=clamp(x-w/2,8,W-w-8)+'px';SEMI.style.top=clamp(y-h-10,8,H-h-8)+'px';SFX.tap()}
function chiudiSemi(){SEMI.classList.remove('on');semiPot=-1}
SEMI.addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;const i=semiPot,s=SM[b.dataset.s];if(i<0||!s)return;
 S.sel=s.id;strSig='';if(!S.pots[i].s)plantSel(i,s.id);chiudiSemi()});
addEventListener('pointerdown',e=>{if(SEMI.classList.contains('on')&&!SEMI.contains(e.target))chiudiSemi()},true);
