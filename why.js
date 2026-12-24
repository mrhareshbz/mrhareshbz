/* Front page: the five "Why learn maths?" videos (why-1.mp4 to why-5.mp4, pictures in assets/).
   Scrolling presses keys 1 to 5 and slides each video onto the calculator's screen; a tap plays it there.
   Which ones were watched is remembered on this device only (the ticks). */
(function(){
'use strict';
var act=document.getElementById('why');if(!act)return;
var $=function(s){return act.querySelector(s)},all=function(s){return [].slice.call(act.querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,film=$('.film'),calc=$('.calc'),scr=$('.scr'),slides=all('.film button'),keys=all('.keys button'),rs=all('.rsn span'),N=slides.length;
var pos=0,want=0,ent=0,entW=0,run=false,on=-1,vid=null,pick=0,seen=[];
try{seen=JSON.parse(localStorage.getItem('mhml-why')||'[]')}catch(e){}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function io(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function ticks(){keys.forEach(function(k,i){var s=seen.indexOf(i)>=0;k.classList.toggle('seen',s);k.setAttribute('aria-label',rs[i].textContent.replace(/\.$/,'')+(s?' (watched)':''))})}
/* each video rests on the screen for most of its turn, then the next one slides in */
var REST=.62;
function read(){
  var r=act.getBoundingClientRect(),h=innerHeight,p=clamp(-r.top/Math.max(r.height-h,1),0,1);
  if(reduce)want=pick;
  else{var x=p*(N-1+REST),i=Math.min(Math.floor(x),N-1);want=i>=N-1?N-1:i+io(clamp((x-i-REST)/(1-REST),0,1))}
  entW=reduce?1:clamp(1-r.top/(h*.9),0,1);
}
function draw(){
  film.style.transform='translate3d('+(-pos*100).toFixed(3)+'%,0,0)';
  var e=1-Math.pow(1-ent,3);calc.style.transform='translate3d(0,'+((1-e)*150).toFixed(1)+'px,0) rotate('+((1-e)*7).toFixed(2)+'deg)';
  var n=Math.round(pos);
  keys.forEach(function(k,i){var d=clamp(1-Math.abs(pos-i)*2.4,0,1);k.style.setProperty('--k',(d*d*(3-2*d)).toFixed(3))});
  rs.forEach(function(s,i){var d=pos-i,o=clamp(1-Math.abs(d)*2.6,0,1);s.style.opacity=o;s.style.transform='translate3d(0,'+(reduce?0:clamp(d,-1,1)*-46).toFixed(1)+'px,0)'});
  if(n!==on){on=n;slides.forEach(function(s,i){s.tabIndex=i===n?0:-1;s.setAttribute('aria-hidden',i!==n)});keys.forEach(function(k,i){k.setAttribute('aria-pressed',i===n)})}
  if(vid&&vid._i!==n)stop();
  if(vid&&vid._i===n)vid.style.transform='translate3d('+((vid._i-pos)*100).toFixed(3)+'%,0,0)';
}
/* same as the rest of the page: follows the scroll smoothly, then rests */
function frame(){
  var f=reduce?1:.16;pos+=(want-pos)*f;ent+=(entW-ent)*f;
  if(Math.abs(want-pos)<.0006)pos=want;if(Math.abs(entW-ent)<.001)ent=entW;
  draw();if(pos!==want||ent!==entW)requestAnimationFrame(frame);else run=false;
}
function go(){read();if(!run&&(pos!==want||ent!==entW)){run=true;requestAnimationFrame(frame)}}
function stop(){if(!vid)return;vid.pause();vid.removeAttribute('src');vid.load();vid.remove();vid=null}
function play(i){
  stop();var v=document.createElement('video');vid=v;v._i=i;v.controls=true;v.playsInline=true;v.preload='auto';v.poster='assets/why-'+(i+1)+'.webp';v.src='why-'+(i+1)+'.mp4';v.setAttribute('aria-label',rs[i].textContent);
  v.addEventListener('timeupdate',function(){if(v.duration&&v.currentTime>v.duration*.9&&seen.indexOf(i)<0){seen.push(i);try{localStorage.setItem('mhml-why',JSON.stringify(seen))}catch(e){}ticks()}});
  v.addEventListener('ended',function(){if(document.fullscreenElement)document.exitFullscreen();if(vid===v){stop();slides[i].focus({preventScroll:true})}});
  scr.appendChild(v);v.focus({preventScroll:true});var q=v.play();if(q&&q.catch)q.catch(function(){});
}
function show(i){
  if(reduce){pick=i;go();return}
  var top=act.getBoundingClientRect().top+scrollY;scrollTo({top:top+(i+REST*.5)/(N-1+REST)*(act.offsetHeight-innerHeight),behavior:'smooth'});
}
slides.forEach(function(s,i){s.addEventListener('click',function(){play(i)})});
keys.forEach(function(k,i){k.addEventListener('click',function(){show(i)})});
/* stop the sound when the calculator leaves the screen */
if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(!e[0].isIntersecting&&vid&&!document.fullscreenElement)vid.pause()},{threshold:0}).observe(scr);
addEventListener('scroll',go,{passive:true});addEventListener('resize',go);addEventListener('pageshow',go);
ticks();read();pos=want;ent=entW;draw();
})();
