/* Moving between pages: dunes rise over the screen, then sink on the next page.
   Load this in the <head> of every page, without defer, so the next page starts behind the dunes. */
(function(){
'use strict';
var d=document,h=d.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,K='hbz-dune',busy=false;
var C=['#D9793F','#B4552A','#7A3318'],R=['M0 70C180 10 380 0 620 44S1120 118 1440 40V121H0Z','M0 40C260 110 480 96 760 50S1240 10 1440 74V121H0Z','M0 84C240 30 520 20 780 62S1220 104 1440 36V121H0Z'];
function make(y){
  var w=d.createElement('div');w.setAttribute('aria-hidden','true');w.className='hbz-dunes';
  w.style.cssText='position:fixed;inset:0;z-index:99999;overflow:hidden;pointer-events:'+(y==='-130px'?'none':'auto');
  C.forEach(function(c,i){
    var s=d.createElement('div'),u="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="'+R[i]+'" fill="'+c+'"/></svg>');
    s.style.cssText='position:absolute;left:0;right:0;top:0;height:calc(100% + 135px);will-change:transform;transform:translateY('+y+');background:url("'+u+'") 0 0/100% 121px no-repeat,linear-gradient('+c+','+c+') 0 120px/100% 100% no-repeat';
    w.appendChild(s);
  });
  (d.body||h).appendChild(w);return w;
}
function leave(url,swap){
  function go(){try{sessionStorage.setItem(K,Date.now())}catch(e){}swap?location.replace(url):location.href=url}
  if(reduce||!h.animate){go();return}
  if(busy)return;busy=true;var w=make('100%');
  [].forEach.call(w.children,function(s,i){s.animate([{transform:'translateY(100%)'},{transform:'translateY(-130px)'}],{duration:430,delay:i*75,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'})});
  setTimeout(go,590);setTimeout(function(){w.remove();busy=false},5000);
}
var t=0;try{t=+sessionStorage.getItem(K);sessionStorage.removeItem(K)}catch(e){}
if(!reduce&&h.animate&&t&&Date.now()-t<12000){
  h.classList.add('arrive');
  var w=make('-130px'),done=false;
  var open=function(){if(done)return;done=true;requestAnimationFrame(function(){
    [].forEach.call(w.children,function(s,i){s.animate([{transform:'translateY(-130px)'},{transform:'translateY(100%)'}],{duration:560,delay:(2-i)*80,easing:'cubic-bezier(.5,0,.25,1)',fill:'both'})});
    h.classList.add('open');setTimeout(function(){w.remove()},760)})};
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(open,60)});else open();
  setTimeout(open,1400);
}else h.classList.add('open');
/* ordinary links to our own pages; a page can stop this with preventDefault */
window.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!e.target.closest)return;
  var a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download')||a.origin!==location.origin||!/\.html$/.test(a.pathname)||a.pathname===location.pathname)return;
  if(reduce)return;e.preventDefault();leave(a.href);
});
addEventListener('pageshow',function(e){if(e.persisted){busy=false;d.querySelectorAll('.hbz-dunes').forEach(function(x){x.remove()})}});
window.HBZGo=leave;
/* a little puff of sand wherever a button or link is tapped */
if(!reduce&&h.animate)d.addEventListener('pointerdown',function(e){
  var b=e.target.closest&&e.target.closest('a[href],button:not([disabled]),.stop');if(!b||e.button)return;
  var host=b.closest('dialog')||d.body;
  for(var i=0;i<8;i++){
    var p=d.createElement('i'),a=-Math.PI*(.08+.84*i/7),r=26+Math.random()*26,z=5+Math.random()*6;
    p.style.cssText='position:fixed;z-index:99998;pointer-events:none;border-radius:50%;left:'+(e.clientX-z/2)+'px;top:'+(e.clientY-z/2)+'px;width:'+z+'px;height:'+z+'px;background:'+['#F2B33D','#F9C977','#FFE3A6'][i%3];
    host.appendChild(p);
    p.animate([{transform:'none',opacity:1},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px)',opacity:1,offset:.55},{transform:'translate('+Math.cos(a)*r*1.25+'px,'+(Math.sin(a)*r+24)+'px) scale(.3)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=(function(q){return function(){q.remove()}})(p);
  }
},{passive:true});
})();
