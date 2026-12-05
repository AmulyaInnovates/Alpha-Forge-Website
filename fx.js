(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=document.createElement('canvas');cv.id='cfx';document.body.appendChild(cv);const cx=cv.getContext('2d');let P=[],run=false;
function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}size();addEventListener('resize',size);
const COLS=['#ec3750','#ff8c37','#f1c40f','#33d6a6','#338eda','#a633d6'];
function tick(){cx.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>p.y<innerHeight+30&&p.l>0);P.forEach(p=>{p.vy+=.25;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l--;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);cx.restore()});if(P.length)requestAnimationFrame(tick);else{run=false;cx.clearRect(0,0,innerWidth,innerHeight)}}
function confetti(n,x,y){if(RM)return;n=Math.min(n,innerWidth<500?60:110);for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=6+Math.random()*9;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:7+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:COLS[i%6],l:110+Math.random()*50})}if(!run){run=true;requestAnimationFrame(tick)}}
function pop(txt,el){const r=(el||document.body).getBoundingClientRect();const d=document.createElement('div');d.className='xpop';d.textContent=txt;d.style.left=(r.left+r.width/2)+'px';d.style.top=(el?r.top:innerHeight/2)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
function banner(t,s,c){const d=document.createElement('div');d.className='lvb';d.innerHTML=`<b>${t}</b><small>${s}</small>`;if(c)d.style.background=c;document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function say(t){const b=document.getElementById('mbub'),m=document.getElementById('mas');if(b){b.textContent=t}if(m){m.classList.remove('hop');void m.offsetWidth;m.classList.add('hop')}}
const IDLE=['Pick a level and let us go!','Tiny steps make big flames.','Try the code playground!','Watch a session, earn XP.'];let ii=0;
setInterval(()=>{if(!document.hidden&&!document.querySelector('.lvb')){ii=(ii+1)%IDLE.length;const b=document.getElementById('mbub');if(b&&b.dataset.idle!=='0')b.textContent=IDLE[ii]}},6000);
window.FX={confetti,pop,banner,say,
 gain(el,xpGain,prev,now,badges){const r=(el||document.body).getBoundingClientRect();const x=r.left+r.width/2,y=el?r.top+r.height/2:innerHeight/2;pop('+'+xpGain+' XP',el);confetti(xpGain>=200?90:50,x,y);
  let said='Nice! +'+xpGain+' XP';
  if(now.l>prev.l){setTimeout(()=>{banner('LEVEL UP!','You are now level '+now.l+' · '+now.rank,'#ec3750');confetti(120,innerWidth/2,innerHeight*.4)},350);said='LEVEL UP! You are level '+now.l+'!'}
  if(badges.length){setTimeout(()=>{banner('NEW BADGE',badges.join(', '),'#338eda');confetti(80,innerWidth/2,innerHeight*.45)},now.l>prev.l?2700:350);said='Badge unlocked: '+badges[0]+'!'}
  say(said);const h=document.querySelector('.av');if(h){h.classList.remove('boing');void h.offsetWidth;h.classList.add('boing')}}};
})();
