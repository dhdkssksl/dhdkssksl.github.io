/* 오안나니 샘플 공통 모바일 보정: 아래로 스크롤할 때 하단 샘플 알약 숨기기 */
(function(){
  if(!matchMedia('(max-width:600px)').matches)return;
  var last=scrollY,tick=false;
  addEventListener('scroll',function(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){
      var y=scrollY,d=y-last;
      if(Math.abs(d)>6){document.body.classList.toggle('m-down',d>0&&y>200);last=y;}
      tick=false;
    });
  },{passive:true});
})();

;(()=>{
 const site=location.pathname.split('/')[2];
 if(!site||document.querySelector('link[hreflang="en"]')||window.oaLangLoading)return;
 window.oaLangLoading=true;
 const script=document.createElement('script');
 script.src='../vendor/locale.js?v=20261230a';document.head.append(script)
})();

// Shared sample controls. Some themes also load pro-motion.
;(()=>{
 if(window.oaTourLoaded || !document.querySelector('.sample'))return;
 window.oaTourLoaded=true;
 const script=document.createElement('script');
 script.src='../vendor/tour.js?v=20270101a';
 document.head.append(script);
})();
