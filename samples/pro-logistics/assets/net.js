/* 허브를 고르면 이어진 간선만 밝히고, 오른쪽 목록에 거리를 펼칩니다. */
(()=>{
 const nw=document.getElementById('nw'),pins=[...nw.querySelectorAll('.hb')],rows=[...document.querySelectorAll('.nl>li')];
 const pick=k=>{
  nw.classList.add('pick');
  nw.querySelectorAll('.rt').forEach(r=>r.classList.toggle('on',r.dataset.r.split('-').includes(k)));
  pins.forEach(p=>{const on=p.dataset.h===k;p.classList.toggle('on',on);p.setAttribute('aria-pressed',on)});
  rows.forEach(l=>{const on=l.dataset.h===k;l.classList.toggle('on',on);l.firstElementChild.setAttribute('aria-expanded',on);l.lastElementChild.hidden=!on});
 };
 pins.forEach(p=>p.addEventListener('click',()=>pick(p.dataset.h)));
 rows.forEach(l=>l.firstElementChild.addEventListener('click',()=>pick(l.dataset.h)));
 pick('PYT');
 // 화면 밖에서는 움직임을 멈춤
 if('IntersectionObserver' in window)new IntersectionObserver(e=>nw.classList.toggle('off',!e[0].isIntersecting)).observe(nw);
})();
