/* Front page: the five "Why learn maths?" videos (why-1.mp4 to why-5.mp4, pictures in assets/).
   The calculator on the floor opens a big one that plays the first video not watched yet; its keys 1 to 5 change video.
   Which ones were watched is remembered on this device only (the ticks). */
(function(){
'use strict';
var box=document.getElementById('why'),cal=document.getElementById('cal');if(!box||!cal)return;
var all=function(p,s){return [].slice.call(p.querySelectorAll(s))};
var film=box.querySelector('.film'),scr=box.querySelector('.scr'),title=document.getElementById('whyT');
var slides=all(film,'button'),keys=all(box,'.keys button'),names=keys.map(function(b){return b.getAttribute('aria-label')});
var vid=null,at=0,seen=[];
try{seen=JSON.parse(localStorage.getItem('mhml-why')||'[]')}catch(e){}
function ticks(){names.forEach(function(n,i){var s=seen.indexOf(i)>=0,w=s?' (watched)':'';
  keys[i].classList.toggle('seen',s);
  keys[i].setAttribute('aria-label','Video '+(i+1)+': '+n+w)})}
function stop(){if(!vid)return;var v=vid;vid=null;v.pause();v.removeAttribute('src');v.load();v.remove()}
function show(i){
  stop();at=i;title.textContent=names[i];film.style.transform='translate3d('+(-i*100)+'%,0,0)';
  slides.forEach(function(s,j){s.tabIndex=j===i?0:-1;s.setAttribute('aria-hidden',j!==i)});
  keys.forEach(function(k,j){k.setAttribute('aria-pressed',j===i)});
}
function play(i){
  show(i);var v=document.createElement('video');vid=v;v.controls=true;v.playsInline=true;v.preload='auto';v.poster='assets/why-'+(i+1)+'.webp';v.src='why-'+(i+1)+'.mp4';v.setAttribute('aria-label',names[i]);
  v.addEventListener('timeupdate',function(){if(v.duration&&v.currentTime>v.duration*.9&&seen.indexOf(i)<0){seen.push(i);try{localStorage.setItem('mhml-why',JSON.stringify(seen))}catch(e){}ticks()}});
  /* when one ends, the next slides in and waits for a tap */
  v.addEventListener('ended',function(){if(vid!==v)return;if(document.fullscreenElement)document.exitFullscreen();if(i<names.length-1)show(i+1);else show(i);slides[at].focus({preventScroll:true})});
  scr.appendChild(v);var q=v.play();if(q&&q.catch)q.catch(function(){});
}
cal.addEventListener('click',function(){var i=0;while(i<names.length-1&&seen.indexOf(i)>=0)i++;if(seen.length>=names.length)i=0;film.style.transition='none';if(!box.open)box.showModal();play(i);film.offsetWidth;film.style.transition=''});
keys.forEach(function(b,i){b.addEventListener('click',function(){play(i)})});
slides.forEach(function(b,i){b.addEventListener('click',function(){play(i)})});
box.querySelector('.x').addEventListener('click',function(){box.close()});
box.addEventListener('click',function(e){if(e.target===box)box.close()});
box.addEventListener('close',function(){stop();cal.focus({preventScroll:true})});
ticks();
})();
