/* Class page. Reads the progress that rewards.js saves and stores nothing new.
   To open a new module: add its lessons to rewards.js and path.js; its door unlocks by itself. */
(function(){
'use strict';
var R=window.HBZRewards,PATH=window.HBZPath,MODS=window.HBZModules,$=function(i){return document.getElementById(i)},reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function clamp(v,a,b){return v<a?a:v>b?b:v}
var PAD='<svg class="pad" viewBox="0 0 60 72" aria-hidden="true"><path d="M15 34V22a15 15 0 0 1 30 0v12" fill="none" stroke="#7A4322" stroke-width="8"/><rect x="4" y="30" width="52" height="40" rx="9" fill="#F0C27A" stroke="#7A4322" stroke-width="4"/><circle cx="30" cy="47" r="5" fill="#7A4322"/><path d="M30 48v11" stroke="#7A4322" stroke-width="5" stroke-linecap="round"/></svg>';
/* what you see through each door */
var IN={5:'<path d="M52 158L128 62" stroke="#A55F34" stroke-width="6" stroke-linecap="round"/><g fill="#2F6286"><circle cx="66" cy="140" r="6"/><circle cx="90" cy="110" r="6"/><circle cx="114" cy="80" r="6"/></g>',
 6:'<g stroke-width="6" stroke-linecap="round"><path d="M50 156L132 66" stroke="#A55F34"/><path d="M48 76L134 128" stroke="#2F6286"/></g><circle cx="98.500" cy="105" r="8" fill="#4F7143" stroke="#FFFBF3" stroke-width="3"/>',
 7:'',8:''};
function room(n){return '<svg class="in-room" viewBox="0 0 180 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="180" height="300" fill="#F6DDB4"/><path d="M0 0H180V300H0Z" fill="#FFF1D6"/><path d="M0 218H180V300H0Z" fill="#C98A5A"/><path d="M0 218L-30 300M60 218L46 300M120 218L134 300M180 218L210 300" stroke="#B4703F" stroke-width="3"/><rect y="213" width="180" height="6" fill="#A55F34"/><g transform="translate(66 28) scale(.68)"><rect x="28" y="40" width="124" height="138" rx="7" fill="#5A3218"/><rect x="35" y="47" width="110" height="124" rx="3" fill="#FFFBF3"/><path d="M90 53v112M41 109h98" stroke="#D8B898" stroke-width="3" stroke-linecap="round"/>'+(IN[n]||'')+'</g><g transform="translate(28 0)"><rect x="46" y="236" width="88" height="9" rx="3" fill="#7A4322"/><path d="M56 245l-7 45M124 245l7 45" stroke="#7A4322" stroke-width="6" stroke-linecap="round"/><rect x="62" y="225" width="36" height="11" rx="2" fill="#2F6286"/><rect x="66" y="215" width="30" height="10" rx="2" fill="#F0C27A"/><circle cx="114" cy="229" r="7" fill="#C24B36"/></g></svg>'}
function build(){
  var st=PATH.stream(),cur=PATH.current(R.NUMS.slice()),name=st==='general'?'Grade 8 General':'Grade 8 Advanced',any=R.NUMS.some(function(n){return PATH.info(n).count});
  $('nm').textContent=name;document.title=name+' · Hamdan Bin Zayed School';
  document.querySelectorAll('.switch a').forEach(function(a){a.classList.toggle('on',a.dataset.s2===st)});
  $('next').innerHTML=cur?'<h2>'+cur.n+' '+R.LESSONS[R.NUMS.indexOf(cur.n)]+'</h2><p>Next step: '+['watch the video','Quiz 1','Quiz 2','Quiz 3'][cur.next]+'</p><a class="btn" data-keep data-go="'+cur.n+':'+cur.next+'" href="lesson-'+cur.n+'.html#'+st+'">'+(any?'Carry on':'Start')+'</a>':'<h2>You are up to date!</h2><p>All '+R.NUMS.length+' lessons are finished.</p><a class="btn" href="my-stars.html">My stars</a>';
  $('doors').innerHTML=MODS.map(function(m){
    var ls=R.NUMS.filter(function(n){return n.split('-')[0]===String(m[0])}),d=ls.filter(function(n){return PATH.info(n).done}).length,steps=ls.reduce(function(t,n){return t+PATH.info(n).count},0),on=cur&&cur.n.split('-')[0]===String(m[0]),all=ls.length&&d===ls.length;
    var head='<div class="frame">'+(ls.length?room(m[0]):'')+'<div class="leaf"><b>'+m[0]+'</b><i></i><span class="shade"></span></div>'+(ls.length?'':PAD)+(all?'<span class="tag ok">Finished ✓</span>':on?'<span class="tag">'+(any?'You are here':'Start here')+'</span>':'')+'</div><h3><small>Module '+m[0]+'</small>'+m[1]+'</h3>';
    return ls.length?'<li><a class="dr" data-keep href="module-'+m[0]+'.html#'+st+'">'+head+'<div class="mt"><s style="width:'+Math.round(steps/ls.length*25)+'%"></s></div><p>'+d+' of '+ls.length+' lessons finished</p><span class="btn">Open</span></a></li>':'<li><div class="dr lock">'+head+'<p>Not added yet</p></div></li>';
  }).join('');
  measure();
}
/* doors swing open as you scroll; locked ones only shake their padlock */
var D=[],run=false;
function measure(){D=[].map.call($('doors').children,function(li,i){var f=li.querySelector('.frame');return{el:li.firstChild,f:f,lock:li.firstChild.classList.contains('lock'),leaf:li.querySelector('.leaf'),pad:li.querySelector('.pad'),i:i,o:li._o||0}})}
function frame(){
  var h=innerHeight,cols=innerWidth<=860?2:4,busy=false,end=scrollY+h>=document.documentElement.scrollHeight-4;
  D.forEach(function(d){
    var r=d.f.getBoundingClientRect(),t=reduce||end?1:clamp((h*.93-r.top-(d.i%cols)*h*.05)/(h*.5),0,1),e=t*t*(3-2*t);
    d.o+=(e-d.o)*(reduce?1:.14);if(Math.abs(e-d.o)<.002)d.o=e;else busy=true;
    if(d.lock)d.pad.style.transform='rotate('+(reduce?0:Math.sin(d.o*Math.PI*5)*13*(1-d.o)).toFixed(2)+'deg)';
    else d.leaf.style.setProperty('--o',(d.o*70).toFixed(2));
  });
  if(busy)requestAnimationFrame(frame);else run=false;
}
function go(){if(!run){run=true;requestAnimationFrame(frame)}}
function again(){build();go()}
window.HBZClass=again;
ScrollCraft.mount(document.body);again();
addEventListener('scroll',go,{passive:true});addEventListener('resize',go);addEventListener('hashchange',again);
addEventListener('pageshow',function(e){if(e.persisted)again()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(again,0)});
if(reduce)document.querySelectorAll('svg').forEach(function(s){s.pauseAnimations&&s.pauseAnimations()});
})();
