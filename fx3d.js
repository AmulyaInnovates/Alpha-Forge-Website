(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;if(RM)return;
const fine=matchMedia('(pointer:fine)').matches;
/* tilt */
const SEL='.c,.shot:not(.dragd),.rec,.mat,.hudw,.chips span,.gt button,.wt,.mbub,.lvc,#panel,.pagehead .mail,.join .btn,.about,.rc,.ev';
function base(el){const t=getComputedStyle(el).transform;return t==='none'?'':t}
function tilt(el){if(el.dataset.t3)return;el.dataset.t3=1;let raf=0,b='';
 const mv=e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!b)b=base(el);el.style.transition='transform .08s linear';el.style.transform=`${b} perspective(700px) rotateX(${(-y*12).toFixed(2)}deg) rotateY(${(x*14).toFixed(2)}deg) translateZ(0)`})};
 const lv=()=>{cancelAnimationFrame(raf);el.style.transition='transform .5s cubic-bezier(.2,1.4,.4,1)';el.style.transform='';b='';setTimeout(()=>{el.style.transition=''},520)};
 el.addEventListener('pointermove',mv);el.addEventListener('pointerleave',lv);el.addEventListener('pointercancel',lv);}
function scan(){document.querySelectorAll(SEL).forEach(el=>{if(el.closest('.drag,.dragd')||el.matches('button:disabled'))return;tilt(el)})}
scan();new MutationObserver(()=>{clearTimeout(scan.t);scan.t=setTimeout(scan,120)}).observe(document.body,{childList:true,subtree:true});
/* scroll reveal with 3D */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rv-in');io.unobserve(e.target)}}),{threshold:.12});
function rv(){document.querySelectorAll('.sec h2,.proof h2,.pw h2,.how>*,.duo>*,.join,.card,.ec,.pagehead').forEach(el=>{if(!el.dataset.rv){el.dataset.rv=1;el.classList.add('rv');io.observe(el)}})}
function rvo(){document.querySelectorAll('.cards .c,.shots .shot').forEach(el=>{if(!el.dataset.rv){el.dataset.rv=1;el.classList.add('rvo');io.observe(el)}})}
rv();rvo();setTimeout(()=>{rv();rvo()},600);
/* parallax */
const P=[...document.querySelectorAll('.fl,.mas,.zhero h1')];let tk=0;
function par(){tk=0;const y=scrollY;P.forEach((el,i)=>{const k=el.classList.contains('fl')?(i%2?.12:-.1):el.classList.contains('mas')?.06:-.04;el.style.translate=`0 ${(y*k).toFixed(1)}px`})}
if(P.length&&innerWidth>800)addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(par)},{passive:true});
const hero=document.querySelector('.zhero');if(hero&&fine)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--mx',(x*24).toFixed(1)+'px');hero.style.setProperty('--my',(y*14).toFixed(1)+'px')});
})();
