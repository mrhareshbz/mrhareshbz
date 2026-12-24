/* Module pages. Reads the progress that rewards.js saves and stores nothing new.
   To add a lesson: give it a picture in the page's HBZModule list (and add it to rewards.js and path.js as before). */
(function(){
'use strict';
var M=window.HBZModule,R=window.HBZRewards,PATH=window.HBZPath;
/* each lesson: [number, title, picture]; a lesson with no picture is shown as locked */
var L=M.lessons;
function steps(n){var s=R.lessonState(R.NUMS.indexOf(n)+1);return [s.watched?1:0].concat([0,1,2].map(function(i){return s.best[i]===null||s.best[i]===undefined?0:1}))}
var NAMES=['Video','Quiz 1','Quiz 2','Quiz 3'],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(i){return document.getElementById(i)};
var LOCK='<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2.500" fill="currentColor"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>',TICK='<svg viewBox="0 0 24 24" width="42" height="42" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function man(t){return '<div class="man" aria-hidden="true"><svg viewBox="-170 -470 270 480" width="186" height="330"><ellipse cy="4" rx="90" ry="11" fill="#7A4322" opacity=".18"/><use href="#legs"/><path d="M62 -312C88 -270 92 -228 84 -186" stroke="#2E3D55" stroke-width="34" fill="none" stroke-linecap="round"/><circle cx="84" cy="-176" r="15" fill="#F1C7A5"/><use href="#torso"/><use href="#head"/><g><animateTransform attributeName="transform" type="rotate" values="0 -58 -312;-6 -58 -312;0 -58 -312" dur="1.8s" repeatCount="indefinite"/><path d="M-58 -312C-84 -300 -104 -300 -124 -310" stroke="#2E3D55" stroke-width="32" fill="none" stroke-linecap="round"/><circle cx="-134" cy="-315" r="15" fill="#F1C7A5"/><path d="M-142 -319L-164 -324" stroke="#F1C7A5" stroke-width="9" stroke-linecap="round"/></g></svg><div class="bub">'+t+'</div></div>'}
function build(){
  var ready=L.filter(function(l){return l[2]}),pick=PATH.current(ready.map(function(l){return l[0]})),count=function(l){return steps(l[0]).reduce(function(a,b){return a+b},0)};
  var cur=pick&&ready.filter(function(l){return l[0]===pick.n})[0],any=ready.some(count),st0=PATH.stream(),go=function(l){return ' href="lesson-'+l[0]+'.html#'+st0+'"'+(count(l)<4?' data-go="'+l[0]+':'+steps(l[0]).indexOf(0)+'"':'')},firstLock=L[ready.length];
  $('stops').innerHTML=L.map(function(l){
    var c=l[2]?count(l):0,done=c===4,on=l===cur||!cur&&l===firstLock,st=steps(l[0]);
    var name=l[0]?'Lesson '+l[0]:'Review';
    return '<li class="stop'+(l[2]?'':' lock')+(done?' done':'')+(on?' on':'')+'"><div class="node" style="--p:'+c*25+'%"><b>'+(!l[2]?LOCK:done?TICK:l[0])+'</b></div>'+
      '<div class="box" data-sc-in>'+(l[2]?'<a class="card"'+go(l)+'><img src="assets/'+l[2]+'.webp" width="696" height="348" alt="" loading="lazy"><div class="t"><h3>'+l[0]+' '+l[1]+'</h3><ul class="steps">'+NAMES.map(function(n,i){return '<li'+(st[i]?' class="ok"':'')+'>'+n+(st[i]?' ✓':'')+'</li>'}).join('')+'</ul><span class="btn">'+(done?'Open again':c?'Carry on':'Start')+'</span></div></a>':'<div class="wait">'+(l[0]?l[0]+' ':'')+l[1]+'<small>Not added yet</small></div>')+'</div>'+
      (on?man(cur?(any?'Do this one next!':'Start here!'):'You are up to date!'):'')+'</li>'}).join('');
  $('next').innerHTML=cur?'<h2>'+cur[0]+' '+cur[1]+'</h2><p>Next step: '+['watch the video','Quiz 1','Quiz 2','Quiz 3'][steps(cur[0]).indexOf(0)]+'</p><a class="btn"'+go(cur)+'>'+(any?'Carry on':'Start')+'</a>':'<h2>'+(firstLock?'You are up to date!':'Module finished!')+'</h2><p>All '+ready.length+' lessons are finished.</p><a class="btn" href="my-stars.html">My stars</a>';
  document.querySelectorAll('[data-class]').forEach(function(a){a.setAttribute('href','grade-8.html#'+st0)});
  if(built)document.querySelectorAll('.box').forEach(function(x){x.removeAttribute('data-sc-in')});built=true;
}
var built=false;
/* the lines: two that cross at every lesson, or one that goes through every lesson */
var path=$('path'),svg=path.querySelector('svg'),gh=svg.querySelectorAll('.gh'),ln=svg.querySelectorAll('.ln'),tip=svg.querySelectorAll('.tip'),tab=[[],[]],len=[0,0],ys=[],stops=[];
function measure(){
  var o=path.getBoundingClientRect(),phone=innerWidth<=860,amp=phone?20:Math.min(innerWidth*.05,66)*(gh.length>1?1:1.25);
  stops=[].slice.call(path.querySelectorAll('.stop'));
  var P=stops.map(function(s){var n=s.querySelector('.node'),x=0,y=0,e=n;while(e&&e!==path){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return [x+n.offsetWidth/2,y+n.offsetHeight/2]});
  ys=P.map(function(p){return p[1]});
  [1,-1].slice(0,gh.length).forEach(function(s,i){
    var a=s,d='M'+(P[0][0]-s*amp*1.6)+' -20 L'+P[0][0]+' '+P[0][1];
    for(var j=0;j<P.length-1;j++){var A=P[j],B=P[j+1],mx=A[0]+a*amp*1.25,my=(A[1]+B[1])/2,r=.3;
      d+=' L'+(mx+(A[0]-mx)*r)+' '+(my+(A[1]-my)*r)+' Q'+mx+' '+my+' '+(mx+(B[0]-mx)*r)+' '+(my+(B[1]-my)*r)+' L'+B[0]+' '+B[1];a=-a}
    gh[i].setAttribute('d',d);ln[i].setAttribute('d',d);len[i]=ln[i].getTotalLength();tab[i]=[];
    for(var q=0;q<=300;q++){var pt=ln[i].getPointAtLength(len[i]*q/300);tab[i].push(pt.y)}
    ln[i].style.strokeDasharray=len[i]+' '+(len[i]+20);
  });
}
var cur=0,goal=0,run=false;
function draw(y){
  tab.slice(0,gh.length).forEach(function(t,i){var q=0;while(q<300&&t[q+1]<y)q++;
    var f=q>=300?300:q+Math.max(0,Math.min(1,(y-t[q])/Math.max(t[q+1]-t[q],.01))),l=len[i]*f/300;
    ln[i].style.strokeDashoffset=len[i]-l;var p=ln[i].getPointAtLength(l);tip[i].setAttribute('cx',p.x);tip[i].setAttribute('cy',p.y);tip[i].style.opacity=f>=300?0:1});
  stops.forEach(function(s,i){s.classList.toggle('hit',y>=ys[i]-6)});
}
function aim(){var r=path.getBoundingClientRect(),h=innerHeight,end=scrollY+h>=document.documentElement.scrollHeight-4;goal=reduce||end?1e5:h*.66-r.top}
function frame(){var g=Math.min(goal,(ys[ys.length-1]||0)+30);cur+=(g-cur)*(reduce?1:.16);if(Math.abs(g-cur)<.4)cur=g;draw(cur);if(cur!==g)requestAnimationFrame(frame);else run=false}
function go(){aim();if(!run){run=true;requestAnimationFrame(frame)}}
addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){measure();go()});
document.documentElement.classList.add('js');
build();ScrollCraft.mount(document.body);measure();go();document.fonts.ready.then(function(){measure();go()});addEventListener('load',function(){measure();go()});

/* the graph draws once */
var gl=document.querySelectorAll('.gl'),gd=$('gdot');
if(!reduce&&gd.animate){gl.forEach(function(p,i){var n=p.getTotalLength();p.style.strokeDasharray=n+' '+(n+20);p.animate([{strokeDashoffset:n},{strokeDashoffset:0}],{duration:900,delay:200+i*350,fill:'backwards',easing:'cubic-bezier(.4,0,.2,1)'})});
  gd.style.transformBox='fill-box';gd.style.transformOrigin='20% 20%';gd.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:420,delay:1350,fill:'backwards',easing:'ease-out'})}
if(reduce)document.querySelectorAll('svg').forEach(function(s){s.pauseAnimations&&s.pauseAnimations()});

function again(){build();measure();go()}
addEventListener('hashchange',again);
addEventListener('pageshow',function(e){if(e.persisted)again()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(again,0)});
})();
