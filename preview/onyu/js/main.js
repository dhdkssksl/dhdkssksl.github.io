(function(){
 var hd=document.getElementById('hd');if(!hd)return;
 function onS(){hd.classList.toggle('solid',hd.hasAttribute('data-solid')||scrollY>40)}
 onS();addEventListener('scroll',onS,{passive:true});
 var els=document.querySelectorAll('[data-r]');
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(e){io.observe(e)});
 }else els.forEach(function(e){e.classList.add('in')});
 var m=document.getElementById('mnav'),b=document.getElementById('menuBtn'),c=document.getElementById('menuClose');
 function tog(o){m.classList.toggle("open",o);document.body.classList.toggle("lock",o);b.setAttribute('aria-expanded',o);
  // 메뉴가 열린 동안 뒤 화면을 비활성(inert): 키보드뿐 아니라 스크린리더 쓸기로도 배경에 들어가지 않게. 닫을 때 원래대로
  [].forEach.call(document.body.children,function(el){if(el!==m&&el.tagName!=='SCRIPT')el.inert=o});
  if(o)c.focus();else b.focus()} // 열 때 바로 보이게(CSS) 해야 닫기 버튼으로 포커스가 감
 b.onclick=function(){tog(true)};c.onclick=function(){tog(false)};
 m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){tog(false)})});
 addEventListener('keydown',function(e){if(!m.classList.contains('open'))return;if(e.key==='Escape')tog(false);
  if(e.key==='Tab'){var f=m.querySelectorAll('a,button');var a=f[0],z=f[f.length-1]; // 메뉴가 열린 동안 Tab이 뒤 화면으로 나가지 않게
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
})();
/* hero slides */
(function(){
 var sl=document.querySelectorAll('#heroSlides .hero-img');if(!sl.length)return;
 var dots=document.querySelectorAll('.hero-dots button'),i=0,t;
 var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function go(n){sl[i].classList.remove('on');sl[i].setAttribute('aria-hidden','true');dots[i].classList.remove('on');dots[i].setAttribute('aria-pressed','false');
  i=(n+sl.length)%sl.length;var im=sl[i].querySelector('img');im.loading='eager';
  sl[i].classList.add('on');sl[i].setAttribute('aria-hidden','false');dots[i].classList.add('on');dots[i].setAttribute('aria-pressed','true')}
 var paused=false,pb=document.querySelector('.hero-pause');
 function play(){clearInterval(t);if(reduce||paused)return;t=setInterval(function(){go(i+1)},6000)}
 dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);play()})});
 /* 자동 넘김 일시정지 (웹 접근성: 움직이는 콘텐츠는 멈출 수 있어야 함) */
 if(pb){if(reduce)pb.hidden=true;
  pb.addEventListener('click',function(){paused=!paused;pb.setAttribute('aria-pressed',paused);pb.setAttribute('aria-label',paused?'사진 자동 넘김 다시 재생':'사진 자동 넘김 일시정지');pb.classList.toggle('is-paused',paused);play()})}
 document.addEventListener('visibilitychange',function(){document.hidden?clearInterval(t):play()});
 play();
})();
/* gallery + lightbox */
(function(){
 var items=[].slice.call(document.querySelectorAll('.gal-item'));if(!items.length)return;
 var lb=document.getElementById('lb'),img=document.getElementById('lbImg'),cap=document.getElementById('lbCap'),num=document.getElementById('lbNum'),cur=0,last;
 function show(k){cur=(k+items.length)%items.length;var it=items[cur];img.src=it.dataset.src;img.alt=it.querySelector('img').alt;cap.textContent=it.dataset.cap;num.textContent=(cur+1)+' / '+items.length}
 function open(k){last=document.activeElement;show(k);lb.hidden=false;requestAnimationFrame(function(){lb.classList.add('open')});document.body.classList.add('lock');document.getElementById('lbX').focus()}
 function close(){lb.classList.remove('open');document.body.classList.remove('lock');setTimeout(function(){lb.hidden=true},300);if(last)last.focus()}
 items.forEach(function(it,k){it.addEventListener('click',function(){open(k)})});
 document.getElementById('lbX').onclick=close;
 document.getElementById('lbPrev').onclick=function(){show(cur-1)};
 document.getElementById('lbNext').onclick=function(){show(cur+1)};
 lb.addEventListener('click',function(e){if(e.target===lb)close()});
 addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);
  if(e.key==='Tab'){var f=lb.querySelectorAll('button');var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
 lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));sx=null});
 var tr=document.getElementById('galTrack'),now=document.getElementById('galNow');
 if(tr&&now){tr.addEventListener('scroll',function(){var w=items[0].offsetWidth+10;now.textContent=Math.min(items.length,Math.round(tr.scrollLeft/w)+1)},{passive:true})}
})();
/* 맨 위로 버튼 */
(function(){
 var b=document.createElement('button');b.className='totop';b.type='button';b.setAttribute('aria-label','맨 위로');
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';
 document.body.appendChild(b);
 function s(){b.classList.toggle('on',scrollY>600)}s();addEventListener('scroll',s,{passive:true});
 b.onclick=function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
})();
/* 주소 복사 */
(function(){
 document.querySelectorAll('[data-copy]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var t=btn.getAttribute('data-copy'),done=function(){var o=btn.textContent;btn.textContent='복사했어요 ✓';btn.classList.add('ok');setTimeout(function(){btn.textContent=o;btn.classList.remove('ok')},1800)};
   if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,fb);else fb();
   function fb(){var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()}
  });
 });
})();
