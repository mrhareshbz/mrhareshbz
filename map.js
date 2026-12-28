/* The trail on the class page (each stop is a module) and on the module pages (each stop is a lesson).
   Reads the progress that rewards.js saves and stores nothing new.
   To add a lesson: give it a picture in the page's HBZModule list, and add it to rewards.js and path.js as before.
   To open a new module: add its lessons to rewards.js and path.js; its tent opens by itself. */
(function(){
'use strict';
var R=window.HBZRewards,PATH=window.HBZPath,M=window.HBZModule,MODS=window.HBZModules,$=function(i){return document.getElementById(i)},reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var map=$('map'),svg=map.querySelector('svg'),P=svg.querySelectorAll('path'),bed=P[0],gone=P[1],dots=P[2],camel=$('camel'),list=$('stops');
var LOCK='<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
function tent(a,b,c){return '<svg class="tent" viewBox="-112 -128 224 130" aria-hidden="true"><path d="M0 -96L-110 0H110Z" fill="'+a+'"/><path d="M0 -96L-62 0H-22ZM0 -96L22 0H62Z" fill="'+b+'"/><path d="M0 -96L-22 0H22Z" fill="#4A2411"/><path d="M0 -96V-124" stroke="'+a+'" stroke-width="5"/><path class="flag" d="M1 -124L34 -112L1 -101Z" fill="'+c+'"/></svg>'}
/* where the stops go on a wide screen, for each number of stops: [across, down] */
var AT={4:[[.14,.80],[.47,.66],[.83,.72],[.62,.27]],6:[[.1,.84],[.40,.75],[.74,.80],[.86,.47],[.50,.45],[.24,.24]],7:[[.1,.85],[.355,.75],[.656,.80],[.86,.58],[.575,.49],[.29,.43],[.60,.23]]};
var NEXT=['watch the video','try Quiz 1','try Quiz 2','try Quiz 3'],PARTS=['Video','Quiz 1','Quiz 2','Quiz 3'];
function steps(n){var s=R.lessonState(R.NUMS.indexOf(n)+1);return [!!s.watched].concat([0,1,2].map(function(i){return s.best[i]!==null&&s.best[i]!==undefined}))}
var here=0,pts=[],at=[],len=0,pos=0,first=true;

function card(cur,any,total,left){
  var st=PATH.stream();
  $('next').innerHTML=cur?'<img src="assets/art-'+cur.n+'.svg" alt=""><div class="t"><h2>'+cur.t+'</h2><p>Next: '+NEXT[cur.next]+'.</p><ul class="steps">'+steps(cur.n).map(function(o,i){return '<li'+(o?' class="ok"':'')+'>'+PARTS[i]+(o?' ✓':'')+'</li>'}).join('')+'</ul><a class="btn" data-keep data-go="'+cur.n+':'+cur.next+'" href="lesson-'+cur.n+'.html#'+st+'">'+(any?'Continue':'Start')+' lesson '+cur.n+'</a></div>'
    :'<div class="t"><h2>'+(left?'You are up to date!':'Module finished!')+'</h2><p>You have finished all '+total+' lessons. New ones are added each week.</p><a class="btn" href="my-stars.html">See my stars</a></div>';
}
function build(){
  var st=PATH.stream(),html,cur,any;
  if(M){
    var L=M.lessons,ready=L.filter(function(l){return l[2]}),nums=ready.map(function(l){return l[0]}),c=PATH.current(nums);
    any=nums.some(function(n){return PATH.info(n).count});var d=nums.filter(function(n){return PATH.info(n).done}).length;
    cur=c&&{n:c.n,next:c.next,t:ready[nums.indexOf(c.n)][1]};here=c?nums.indexOf(c.n):Math.min(ready.length,L.length-1);
    card(cur,any,ready.length,L.length>ready.length);
    $('say').textContent='Module '+M.n+'. '+(d?'You have finished '+d+' of '+ready.length+' lessons.':ready.length+' lessons are ready for you.');
    html=L.map(function(l,i){
      var x=l[2]?PATH.info(l[0]):null,nm=l[3]||l[1],on=c&&c.n===l[0]&&x;
      if(!l[0])return '<li><div class="stop camp lock" style="--n:'+i+'"><i>'+tent('#F3CF9B','#B9713F','#F2B33D')+LOCK+'</i><em>'+nm+'<small>Not added yet</small></em></div></li>';
      if(!x)return '<li><div class="stop lock" style="--n:'+i+'"><i><b>'+LOCK+'</b></i><em>'+l[0]+' '+nm+'<small>Not added yet</small></em></div></li>';
      return '<li><a class="stop'+(x.done?' done':'')+(on?' now':'')+'" style="--n:'+i+';--p:'+x.count*25+'%" data-keep'+(x.done?'':' data-go="'+l[0]+':'+x.next+'"')+' href="lesson-'+l[0]+'.html#'+st+'" aria-label="Lesson '+l[0]+' '+nm+', '+x.count+' of 4 steps done"><i><b>'+l[0]+'</b></i><em>'+nm+'</em></a></li>'}).join('');
  }else{
    var name=st==='general'?'Grade 8 General':'Grade 8 Advanced',k=PATH.current(R.NUMS.slice());
    any=R.NUMS.some(function(n){return PATH.info(n).count});
    $('nm').textContent=name;document.title=name+' · Hamdan Bin Zayed School';
    document.querySelectorAll('.switch a').forEach(function(a){a.classList.toggle('on',a.dataset.s2===st)});
    cur=k&&{n:k.n,next:k.next,t:R.LESSONS[R.NUMS.indexOf(k.n)]};card(cur,any,R.NUMS.length,true);here=0;
    html=MODS.map(function(m,i){
      var ls=R.NUMS.filter(function(n){return n.split('-')[0]===String(m[0])}),d=ls.filter(function(n){return PATH.info(n).done}).length,s=ls.reduce(function(t,n){return t+PATH.info(n).count},0),on=cur&&cur.n.split('-')[0]===String(m[0]);
      if(on||(!cur&&ls.length))here=i;
      return ls.length?'<li><a class="stop camp big'+(on?' now':'')+'" style="--n:'+i+'" data-keep href="module-'+m[0]+'.html#'+st+'"><i>'+tent('#FFF1D8',i%2?'#1F6F78':'#B4472A','#F2B33D')+'</i><em><small>Module '+m[0]+'</small>'+m[1]+'<span class="mt"><s style="width:'+Math.round(s/ls.length*25)+'%"></s></span><small>'+(d===ls.length?'All finished ✓':d+' of '+ls.length+' lessons finished')+'</small></em></a></li>'
        :'<li><div class="stop camp lock" style="--n:'+i+'"><i>'+tent('#F3CF9B','#B9713F','#E9BE8C')+LOCK+'</i><em><small>Module '+m[0]+'</small>'+m[1]+'<small>Not added yet</small></em></div></li>'}).join('');
  }
  list.innerHTML=html;map.style.setProperty('--cnt',list.children.length);
  if(!first)list.querySelectorAll('i,em').forEach(function(e){e.style.animation='none'});
  document.querySelectorAll('[data-class]').forEach(function(a){a.setAttribute('href','grade-8.html#'+st)});
  measure();
}
/* a smooth trail through every stop */
function measure(){
  var w=map.clientWidth,h=map.clientHeight,n=list.children.length,phone=innerWidth<=860,A=AT[n];
  pts=[].map.call(list.children,function(li,i){
    var p=phone||!A?[i%2?.71:.29,(i+.35)/n]:A[i],x=p[0]*w,y=p[1]*h,hw=phone?85:97;x=Math.max(hw-(phone?0:14),Math.min(w-hw,x));
    li.firstChild.style.left=x+'px';li.firstChild.style.top=y+'px';return [x,y]});
  var a=[phone?[w*.72,-50]:[-w*.09,h*1.03]].concat(pts),d='M'+a[0],i,p0,p1,p2,p3,K=6;
  at=[];
  for(i=0;i<a.length-1;i++){p0=a[i-1]||a[i];p1=a[i];p2=a[i+1];p3=a[i+2]||p2;
    d+=' C'+[p1[0]+(p2[0]-p0[0])/K,p1[1]+(p2[1]-p0[1])/K,p2[0]-(p3[0]-p1[0])/K,p2[1]-(p3[1]-p1[1])/K,p2[0],p2[1]].map(function(v){return v.toFixed(1)}).join(' ');
    gone.setAttribute('d',d);at.push(gone.getTotalLength())}
  [bed,gone,dots].forEach(function(p){p.setAttribute('d',d)});len=bed.getTotalLength();
  gone.style.strokeDasharray=len+' '+(len+40);
  if(!raf)place(rest(here));
}
/* the camel stops just before the stop, so it never hides it */
function rest(i){return Math.max(0,at[i]-(list.children[i].firstChild.classList.contains('camp')?(innerWidth<=860?96:128):innerWidth<=860?74:92))}
var face=1,raf=0;
function place(l){
  pos=l;var p=bed.getPointAtLength(l),q=bed.getPointAtLength(Math.min(len,l+6)),b=bed.getPointAtLength(Math.max(0,l-6)),dx=q.x-b.x;
  if(Math.abs(dx)>1.5)face=(dx<0?-1:1)*dir;
  camel.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) scaleX('+face+')';
  gone.style.strokeDashoffset=len-l;
}
var dir=1;
function walk(to,ms,then){
  cancelAnimationFrame(raf);var from=pos,t0=0;dir=to<from-1?-1:1;camel.classList.add('walk');
  function f(t){t0=t0||t;var k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;place(from+(to-from)*e);
    if(k<1)raf=requestAnimationFrame(f);else{raf=0;dir=1;camel.classList.remove('walk');place(to);then&&then()}}
  raf=requestAnimationFrame(f);
}
/* tapping a stop: the camel walks there, then the page opens */
list.addEventListener('click',function(e){
  var s=e.target.closest('.stop');if(!s)return;
  if(!s.href){s.classList.remove('no');void s.offsetWidth;s.classList.add('no');return}
  if(reduce||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
  e.preventDefault();if(list.dataset.busy)return;list.dataset.busy=1;
  var i=[].indexOf.call(list.children,s.parentNode),to=rest(i),far=Math.abs(to-pos);
  if(far<20)to=Math.min(at[i],pos+34);
  walk(to,Math.max(240,Math.min(680,far*1.2)),function(){s.classList.add('hit');setTimeout(function(){HBZGo(s.href)},140)});
});
function again(){delete list.dataset.busy;first=false;build()}
build();
if(!reduce){place(here?rest(here-1):0);setTimeout(function(){first=false;walk(rest(here),1100)},document.documentElement.classList.contains('arrive')?650:750)}else first=false;
addEventListener('resize',measure);document.fonts&&document.fonts.ready.then(function(){if(!raf&&!first)measure()});
addEventListener('hashchange',again);addEventListener('pageshow',function(e){if(e.persisted)again()});
/* rewards.js may set the student's own class just after this runs */
var st0=PATH.stream();document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){if(PATH.stream()!==st0)again()},0)});
})();
