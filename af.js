(function(){
var root=document.documentElement,busy=false;
function isDark(){return root.getAttribute('data-theme')==='dark'}
function paint(){var m=document.querySelector('meta[name=theme-color]');if(m)m.content=isDark()?'#0a0a0b':'#fffdf8';var b=document.getElementById('tt');if(b){b.setAttribute('aria-pressed',isDark());var l=isDark()?'Switch to light theme':'Switch to dark theme';b.setAttribute('aria-label',l);b.title=l;b.innerHTML=isDark()?SUN:MOON}}
var MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14.2A8.5 8.5 0 0 1 9.8 3.4 8.7 8.7 0 1 0 20.6 14.2Z"/></svg>';
var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
function apply(t){if(t==='dark')root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');try{localStorage.setItem('af_theme',t)}catch(e){}paint()}
function toggle(){if(busy)return;var next=isDark()?'light':'dark';var svt=document.startViewTransition&&document.startViewTransition.bind(document);
 if(!svt||matchMedia('(prefers-reduced-motion: reduce)').matches){apply(next);return}
 busy=true;var w=innerWidth,h=Math.max(innerHeight,root.scrollHeight);
 function poly(a){var u=w+80-(w+h*.28+160)*a,c=[(w+20)+'px -20px',(w+20)+'px '+(h+20)+'px'];for(var d=32;d>=0;d--){var y=d/32*h,x=u+y*.28+Math.sin(d/32*Math.PI*3+a*5)*26*Math.sin(a*Math.PI);c.push(x+'px '+y+'px')}return 'polygon('+c.join(',')+')'}
 root.classList.add('af-pour');var t;
 try{t=svt(function(){apply(next)})}catch(e){busy=false;root.classList.remove('af-pour');apply(next);return}
 t.ready.then(function(){root.animate([0,.25,.5,.75,1].map(function(a){return{clipPath:poly(a)}}),{duration:900,easing:'cubic-bezier(.4,0,.2,1)',fill:'both',pseudoElement:'::view-transition-new(root)'})}).catch(function(){});
 var done=function(){busy=false;root.classList.remove('af-pour')};t.finished.catch(function(){}).then(done);setTimeout(done,2500)}
function mount(){var n=document.querySelector('.nav');if(!n||document.getElementById('tt'))return;var b=document.createElement('button');b.id='tt';b.className='tt';b.type='button';var j=n.querySelector('.btn');if(j)n.insertBefore(b,j);else n.appendChild(b);b.onclick=toggle;paint()}
mount();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(e){var s;try{s=localStorage.getItem('af_theme')}catch(x){}if(!s)apply(e.matches?'dark':'light')})}catch(e){}
})();
