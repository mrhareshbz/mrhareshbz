/* The dunes shift a little with the mouse, and with scrolling on phones. */
(function(){
var s=document.querySelector('.scene');if(!s)return;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){document.querySelectorAll('svg').forEach(function(v){v.pauseAnimations&&v.pauseAnimations()});return}
var x=0,gx=0,on=false;
function f(){x+=(gx-x)*.09;s.style.setProperty('--px',x.toFixed(3));if(Math.abs(gx-x)>.004)requestAnimationFrame(f);else on=false}
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',function(e){gx=1-2*e.clientX/innerWidth;if(!on){on=true;requestAnimationFrame(f)}},{passive:true});
if(s.classList.contains('stay'))addEventListener('scroll',function(){s.style.setProperty('--sy',Math.min(scrollY/40,8).toFixed(2))},{passive:true});
})();
