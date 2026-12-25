// 홈 전시실: ① 마우스·스크롤을 따라 시선이 조금 움직여 책의 두께가 보인다 ② 지금 서 있는 방의 연도를 표시한다.
// 움직임을 꺼 둔 사용자에겐 ①을 하지 않는다.
(function(){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ledge=document.querySelector('.ledge'),hall=document.querySelector('.hall');
  if(ledge&&hall&&!still){
    var goal=0,now=0,run=false;
    var step=function(){
      now+=(goal-now)*.07;
      ledge.style.setProperty('--look',now.toFixed(4));
      if(Math.abs(goal-now)>.002)requestAnimationFrame(step);else run=false;
    };
    var look=function(v){goal=Math.max(-1,Math.min(1,v));if(!run){run=true;requestAnimationFrame(step)}};
    if(matchMedia('(hover:hover)').matches)
      hall.addEventListener('pointermove',function(e){look(e.clientX/innerWidth*2-1)},{passive:true});
    else addEventListener('scroll',function(){if(scrollY<innerHeight)look(scrollY/innerHeight*1.6)},{passive:true});
  }
  var links=[].slice.call(document.querySelectorAll('.rail a'));
  if(links.length&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;
      links.forEach(function(a){
        if(a.getAttribute('href')==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
      });
    })},{rootMargin:'-50% 0px -50% 0px'});
    document.querySelectorAll('.room').forEach(function(r){io.observe(r)});
  }
})();
