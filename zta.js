(function(){
var $=function(id){return document.getElementById(id)};
function done(){try{return JSON.parse(localStorage.getItem('af_game')||'{}').done||{}}catch(e){return {}}}
function nd(){return Object.keys(done()).length}
function cur(){var d=done();for(var i=1;i<=30;i++)if(!d[i])return i;return 30}
function pick(i){var b=document.querySelector('.nd[data-i="'+i+'"]');if(b&&!b.disabled)b.click()}
function prog(){var n=nd(),h='<div class="zbar"><i style="width:'+(n/30*100)+'%"></i></div><small>'+n+' of 30 lessons done</small>';var z=$('zprog');if(z&&z.dataset.n!=n){z.innerHTML=h;z.dataset.n=n}
 var b=$('zstart');if(b)b.textContent=(n?'Continue Lesson ':'Start Lesson ')+cur()}
function hud(){var h=$('hud');if(!h||h.querySelector('.zp'))return;var n=nd(),d=document.createElement('div');d.className='zp';d.innerHTML='<b>'+n+' of 30 lessons done</b><div class="zbar"><i style="width:'+(n/30*100)+'%"></i></div>';h.appendChild(d)}
function panel(){var p=$('panel');if(!p||p.querySelector('.znav')||!p.querySelector('h3'))return;
 var t=p.querySelector('.tag'),m=t&&t.textContent.match(/\d+/);if(!m)return;var i=+m[0];
 var c=cur();var tag=i==c&&!done()[i]?'Your current lesson':'Lesson '+i+' of 30';t.textContent=tag;
 var k=0;p.querySelectorAll('.mat > b').forEach(function(b){k++;var s=document.createElement('span');s.className='sn';s.textContent=k;b.insertBefore(s,b.firstChild)});
 var nav=document.createElement('div');nav.className='znav';
 nav.innerHTML='<button class="lock" data-z="-1"'+(i<2?' disabled':'')+'>&larr; Back</button><button class="btn" data-z="1"'+(i>29||!(done()[i]||document.querySelector('.nd[data-i="'+(i+1)+'"]:not([disabled])'))?' disabled':'')+'>Next lesson &rarr;</button>';
 p.appendChild(nav);nav.onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled)return;pick(i+ +b.dataset.z);setTimeout(function(){p.scrollIntoView({behavior:'smooth',block:'start'})},60)}}
function all(){prog();hud();panel()}
var go=false;function sched(){if(go)return;go=true;setTimeout(function(){go=false;all()},30)}
function init(){var mo=new MutationObserver(sched);['panel','hud'].forEach(function(id){var e=$(id);if(e)mo.observe(e,{childList:true})});
 pick(cur());all();
 var s=$('zstart');if(s)s.onclick=function(e){e.preventDefault();pick(cur());var t=document.querySelector('.gt button[data-t="map"]');if(t)t.click();setTimeout(function(){pick(cur());var p=$('panel');p&&p.scrollIntoView({behavior:'smooth',block:'start'})},60)}}
if(document.readyState!='loading')setTimeout(init,50);else document.addEventListener('DOMContentLoaded',function(){setTimeout(init,50)});
window.addEventListener('load',function(){setTimeout(all,100)});
})();
