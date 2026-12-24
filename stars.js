/* My Stars page. All numbers come from rewards.js; nothing new is stored. */
(function(){
'use strict';
var R=window.HBZRewards,PATH=window.HBZPath,$=function(i){return document.getElementById(i)},reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var STAR='M0 -1L.26 -.36L.95 -.31L.42 .14L.59 .81L0 .45L-.59 .81L-.42 .14L-.95 -.31L-.26 -.36Z';
function clamp(v,a,b){return v<a?a:v>b?b:v}
function render(){
  var r=R.rw(),t=R.total(r),lv=R.lvl(t),e=R.earned(r),me=R.student(),st=PATH.stream();
  $('who').textContent=me?me.code:'';$('lo').hidden=!me;
  $('tn').innerHTML=t+'<small>'+(t===1?'star':'stars')+'</small>';
  $('tx').textContent=(lv.cur?lv.cur.n+' reached. ':'')+(lv.next?lv.txt+'.':'That is the top level!');
  $('tb').style.width=lv.pct+'%';
  var c=PATH.current(R.NUMS.slice()),go=$('go');
  go.textContent=c?(t?'Get more stars':'Get my first star'):'My class';go.setAttribute('href',c?'lesson-'+c.n+'.html#'+st:'grade-8.html#'+st);
  if(c)go.dataset.go=c.n+':'+c.next;else delete go.dataset.go;
  document.querySelectorAll('[data-class]').forEach(function(a){a.setAttribute('href','grade-8.html#'+st)});
  /* badges */
  $('bn').textContent=R.BADGES.filter(function(b){return e[b.id]}).length+' of '+R.BADGES.length;
  $('bl').innerHTML=R.BADGES.slice().sort(function(a,b){return !!e[b.id]-!!e[a.id]}).map(function(b){return '<li class="'+(e[b.id]?'got':'no')+'"><div>'+R.badgeSVG(b,!e[b.id],150).replace(/#DDD6CC/g,'#D8B898').replace(/#C2B9AD/g,'#C39F7A').replace(/#F7F4EF/g,'#FFFBF3')+'</div><h3>'+b.name+'</h3><p>'+b.how+'</p><em>'+(e[b.id]?'Unlocked':'Not yet')+'</em></li>'}).join('');
  /* tickets for lessons that are started, short list for the rest */
  var on='',off=[];
  R.LESSONS.forEach(function(name,i){
    var L=i+1,s=R.lessonState(L),any=s.best.some(function(b){return b!==null&&b!==undefined}),link='<a href="lesson-'+R.NUMS[i]+'.html#'+st+'">'+R.NUMS[i]+' '+name+'</a>';
    if(!any&&!s.watched){off.push(link);return}
    var n=R.lessonStars(s);
    on+='<article class="tk"><div><h3>'+link+'</h3><small>'+n+(n===1?' star':' stars')+(s.watched?'':'<br>Video not watched yet')+'</small></div><div>'+[0,1,2].map(function(k){var b=s.best[k],c=r.codes[L+'-'+k];return '<div class="q">Quiz '+(k+1)+(b===null||b===undefined?'<b>Not yet</b>':'<b>'+b+' / 5</b>'+(c?'<code>'+R.encode(L,k,c.s,c.d)+'</code>':''))+'</div>'}).join('')+'</div></article>';
  });
  $('ctx').textContent=Object.keys(r.codes).length?'Show these codes to Mr Hares in class to get your rewards.':'You get a code each time you finish a quiz.';
  $('tk').innerHTML=on;$('todo').innerHTML=off.length?(on?'Still to start: ':'Start with a lesson: ')+off.join(' · '):'';$('todo').hidden=!off.length;
  $('bonusN').textContent=r.bonus||0;
  jars(t);
}

/* ---------- jars: one for each level, filled in order as you scroll ---------- */
var cols0=3,LB=20,shelves=[];
var cv=$('jars'),cx=cv.getContext('2d'),J=[],T=0,W,H,D;
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function jars(t){
  T=t;var at=0;J=R.LEVELS.map(function(l){var j={n:l.n,cap:l.at-at,from:at,c:l.c};at=l.at;return j});
  if(t>at)J.push({n:'Extra stars',cap:Math.max(t-at,50),from:at,c:'#2F6286',extra:1});
  cv.setAttribute('aria-label',J.map(function(j){return j.n+' jar: '+clamp(t-j.from,0,j.cap)+(j.extra?'':' of '+j.cap)}).join(', ')+'.');
  size();
}
function size(){
  D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;
  cols0=W<600?2:J.length;var rn=Math.ceil(J.length/cols0),cw=W/cols0,ch=H/rn;LB=W<600?18:Math.min(27,W*.024);var foot=26+LB*2.9,jw=Math.min(cw*.8,(ch-foot-44)*.77,300),jh=jw*1.3;
  seed=7;
  shelves=[];
  J.forEach(function(j,k){
    var row0=Math.floor(k/cols0),inRow=Math.min(cols0,J.length-row0*cols0);j.b=ch*(row0+1)-foot+26;if(k%cols0===0)shelves.push(j.b);
    j.x=W/2+((k%cols0)-(inRow-1)/2)*cw-jw/2;j.w=jw;j.h=jh;j.y=j.b-26-jh;
    var iw=jw-26,ih=jh*.8,s=iw/2,cols,rows;
    for(;s>3;s-=.5){cols=Math.floor((iw-s*.3)/(s*.92));rows=Math.ceil(j.cap/Math.max(cols-.5,1));if(cols>0&&rows*s*.8+s*.2<=ih)break}
    j.s=s;j.p=[];
    for(var i=0,row=0,c=0;i<j.cap;i++){var n=cols-(row%2);if(n<1)n=1;j.p.push([j.x+jw/2+(c-(n-1)/2)*s*.92+(rnd()-.5)*s*.14,j.y+jh-10-s*.5-row*s*.8+(rnd()-.5)*s*.1,(rnd()-.5)*1.3]);if(++c>=n){c=0;row++}}
    j.img=sprite(s);
  });
}
var P2=new Path2D(STAR);
function sprite(s){var c=document.createElement('canvas'),d=Math.ceil(s*1.3*D);c.width=c.height=d;var g=c.getContext('2d');g.translate(d/2,d/2);g.scale(s*.53*D,s*.53*D);g.lineJoin='round';g.lineWidth=.3;g.strokeStyle='#C9892B';g.fillStyle='#F4BE45';g.stroke(P2);g.fill(P2);g.globalAlpha=.5;g.fillStyle='#FFE4A3';g.beginPath();g.ellipse(-.2,-.25,.2,.3,.6,0,7);g.fill();return c}
function round(x,y,w,h,r){cx.beginPath();cx.roundRect(x,y,w,h,r)}
function drawJars(p){
  cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);
  /* shelf */
  shelves.forEach(function(b){cx.fillStyle='#7A4322';round(0,b-26,W,18,6);cx.fill();cx.fillStyle='#A55F34';round(0,b-26,W,8,[6,6,0,0]);cx.fill()});
  var fl=Math.max(5,T*.16),head=p*(T+fl);
  J.forEach(function(j,k){
    var r=j.w*.13,nk=j.h*.13,q=clamp((head-fl-j.from-j.cap+1.5)/3,0,1),full=!j.extra&&T>=j.from+j.cap;if(!full)q=0;
    cx.fillStyle='rgba(90,50,24,.16)';cx.beginPath();cx.ellipse(j.x+j.w/2,j.b-25,j.w*.52,6,0,0,7);cx.fill();
    cx.fillStyle='rgba(216,184,152,.2)';round(j.x,j.y+nk,j.w,j.h-nk,[r,r,r*1.2,r*1.2]);cx.fill();
    var here=0;
    for(var i=0;i<j.cap;i++){
      var g=j.from+i;if(g>=T)break;var u=(head-g)/fl;if(u<=0)break;
      var a=j.p[i],d=j.s*1.3,y,rot=a[2],al=1;
      if(u>=1){y=a[1];here++}
      else{var v=u/.8,y0=j.y-46;y=v<1?y0+(a[1]-y0)*v*v:a[1]-Math.sin((u-.8)/.2*Math.PI)*j.s*.35;rot+=(1-Math.min(v,1))*5;al=clamp(u*7,0,1)}
      cx.globalAlpha=al;cx.save();cx.translate(a[0],y);cx.rotate(rot);cx.drawImage(j.img,-d/2,-d/2,d,d);cx.restore();cx.globalAlpha=1;
    }
    /* glass in front */
    cx.lineWidth=4;cx.strokeStyle='#C49A70';round(j.x,j.y+nk,j.w,j.h-nk,[r,r,r*1.2,r*1.2]);cx.stroke();
    round(j.x+j.w*.12,j.y+nk*.35,j.w*.76,nk*.75,5);cx.fillStyle='rgba(255,251,243,.75)';cx.fill();cx.stroke();
    cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=Math.max(4,j.w*.03);cx.lineCap='round';cx.beginPath();cx.moveTo(j.x+j.w*.1,j.y+nk+r*1.3);cx.lineTo(j.x+j.w*.1,j.y+j.h*.62);cx.stroke();
    /* lid lands when a jar is full */
    if(q>0){var e=1-Math.pow(1-q,3),ly=j.y-j.h*.02-(1-e)*60;cx.globalAlpha=clamp(q*3,0,1);cx.fillStyle=j.c;round(j.x+j.w*.07,ly,j.w*.86,nk*.95,7);cx.fill();cx.fillStyle='rgba(58,32,15,.18)';round(j.x+j.w*.07,ly+nk*.62,j.w*.86,nk*.33,[0,0,7,7]);cx.fill();
      var ss=j.w*.2*(.4+.6*e);cx.save();cx.translate(j.x+j.w/2,j.y+j.h*.6);cx.fillStyle='#FFFBF3';cx.beginPath();cx.arc(0,0,ss*1.45,0,7);cx.fill();cx.lineWidth=4;cx.strokeStyle=j.c;cx.stroke();cx.scale(ss,ss);cx.fillStyle=j.c;cx.fill(P2);cx.restore();cx.globalAlpha=1}
    var ok=full&&here>=j.cap;cx.textAlign='center';cx.textBaseline='top';cx.fillStyle='#7A4322';cx.font='700 '+LB+'px "Josefin Sans",sans-serif';cx.fillText(j.n,j.x+j.w/2,j.b+LB*.35);
    cx.fillStyle=ok?'#3E5B34':'#6A4A34';cx.font=(ok?'700 ':'600 ')+Math.max(15,LB*.72)+'px "Josefin Sans",sans-serif';cx.fillText(j.extra?'+'+here:ok?'Full!':here+' of '+j.cap,j.x+j.w/2,j.b+LB*1.6);
  });
}
/* ---------- one loop that follows the scroll ---------- */
var pin=$('pin'),cur=0,goal=0,run=false,stuck=0;
function read(){var r=pin.getBoundingClientRect();goal=reduce?1:clamp((innerHeight*.45-r.top)/Math.max(r.height-innerHeight*.75,1),0,1)}
function spin(){if(reduce)return;var h=innerHeight;[].forEach.call($('bl').children,function(li,i){var top=li.getBoundingClientRect().top,q=clamp((h*1.0-top-(i%4)*h*.035)/(h*.42),0,1),e=1-Math.pow(1-q,2.2),d=li.firstChild;d.style.transform=li.className==='got'?'rotateY('+((e-1)*540)+'deg) scale('+(.55+.45*e)+')':'scale('+(.8+.2*e)+')'})}
function frame(){cur+=(goal-cur)*(reduce?1:.13);if(Math.abs(goal-cur)<.0008)cur=goal;drawJars(cur);if(cur!==goal)requestAnimationFrame(frame);else run=false}
function go(){read();spin();if(!run){run=true;requestAnimationFrame(frame)}}
addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){size();go()});
function again(){render();go()}
window.HBZStars=again;
ScrollCraft.mount(document.body);render();cur=reduce?1:0;go();document.fonts.ready.then(function(){size();go()});
if(reduce)document.querySelectorAll('svg').forEach(function(s){s.pauseAnimations&&s.pauseAnimations()});
addEventListener('pageshow',function(e){if(e.persisted)again()});

/* log out, and the box for Mr Hares */
$('lo').addEventListener('click',function(e){e.target.disabled=true;e.target.textContent='Logging out…';R.logout()});
var open=false;
$('unlock').addEventListener('click',function(){if(R.fnv('pin:'+$('pin2').value.trim().toLowerCase())===R.PIN_HASH){open=true;$('tlock').hidden=true;$('tbox').hidden=false}else $('pmsg').textContent='That password is not right.'});
$('pin2').addEventListener('keydown',function(e){if(e.key==='Enter')$('unlock').click()});
$('tbox').addEventListener('click',function(e){
  var g=e.target.closest('[data-give]'),b=e.target.closest('[data-bonus]');if(!open||!g&&!b)return;
  var r=R.rw();if(g)r.given[g.dataset.give]=true;
  if(b){r.bonus=(r.bonus||0)+(+b.dataset.bonus);R.toast('+'+b.dataset.bonus+' bonus star'+(b.dataset.bonus==='1'?'':'s'),'From Mr Hares')}
  var nb=R.newBadges(r);R.saveRw(r);R.badgeToasts(nb);again();
  R.sync({what:g?'Badge from Mr Hares: '+g.dataset.give:'Bonus stars from Mr Hares: +'+b.dataset.bonus});
});
})();
