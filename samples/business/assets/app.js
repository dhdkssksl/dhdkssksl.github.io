(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// header shadow + top button
const hd=$('header'),top=$('.totop');
const onScroll=()=>{const y=scrollY>20;hd.classList.toggle('scrolled',y);top&&top.classList.toggle('show',scrollY>600)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
top&&top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));

// mobile menu
const mb=$('.menu'),mn=$('.mnav');
if(mb){const set=o=>{mb.setAttribute('aria-expanded',o);mn.classList.toggle('open',o)};
 mb.addEventListener('click',()=>set(mb.getAttribute('aria-expanded')!=='true'));
 mn.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});}

// count up
const count=el=>{const end=+el.dataset.count,dec=(el.dataset.count.split('.')[1]||'').length;
 if(reduce){el.textContent=end.toLocaleString('ko-KR',{minimumFractionDigits:dec});return}
 const t0=performance.now(),d=1400;const step=t=>{const p=Math.min((t-t0)/d,1),v=end*(1-Math.pow(1-p,3));
 el.textContent=v.toLocaleString('ko-KR',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};

// reveal
const els=$$('.rv');
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
  $$('[data-count]',e.target).forEach(c=>{if(!c.dataset.done){c.dataset.done=1;count(c)}});io.unobserve(e.target)}),{threshold:.12,rootMargin:'0px 0px -30px 0px'});
 els.forEach(el=>{const p=el.parentElement;if(p&&p.dataset.stagger!==undefined)el.style.transitionDelay=([...p.children].indexOf(el)%4)*.09+'s';io.observe(el)});
}else{els.forEach(el=>el.classList.add('in'));$$('[data-count]').forEach(count)}

// tabs (business)
const tl=$('[role=tablist]');
if(tl){const tabs=$$('[role=tab]',tl);
 const sel=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});history.replaceState(null,'','#'+t.dataset.key)};
 tl.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');t&&sel(t)});
 tl.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;let n=null;
  if(e.key==='ArrowRight')n=tabs[(i+1)%tabs.length];if(e.key==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];if(n){e.preventDefault();n.focus();sel(n)}});
 const h=location.hash.slice(1),init=tabs.find(t=>t.dataset.key===h);if(init)sel(init);
 $$('a[href^="business.html#"]').forEach(a=>a.addEventListener('click',e=>{const k=a.hash.slice(1),t=tabs.find(x=>x.dataset.key===k);if(t){e.preventDefault();sel(t);tl.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}}));}

// filters (projects)
const fl=$('.filters');
if(fl){fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 $$('button',fl).forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.f;
 $$('[data-cat]').forEach(card=>{card.hidden=!(c==='all'||card.dataset.cat===c);card.classList.add('in')})});}

// demo dialog
const dlg=$('#dlg');
if(dlg){let last;const close=()=>{dlg.classList.remove('open');last&&last.focus()};
 $$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();last=a;dlg.classList.add('open');$('[data-x]',dlg).focus()}));
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('open'))close()});}

// contact form
const f=$('#inq');
if(f){const q=new URLSearchParams(location.search).get('type');if(q){const r=$(`input[name=type][value="${q}"]`,f);if(r)r.checked=true}
 const rules={company:v=>v.trim()?'':'회사명을 입력해 주세요.',name:v=>v.trim()?'':'담당자 성함을 입력해 주세요.',
  tel:v=>/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim())?'':'연락처를 정확히 입력해 주세요. (예: 010-1234-5678)',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?'':'이메일 형식을 확인해 주세요.',msg:v=>v.trim().length>=10?'':'문의 내용을 10자 이상 적어 주세요.'};
 const check=n=>{const el=f.elements[n],m=rules[n](el.value),er=$(`#e-${n}`);el.classList.toggle('bad',!!m);el.setAttribute('aria-invalid',!!m);er.textContent=m;return !m};
 Object.keys(rules).forEach(n=>f.elements[n].addEventListener('blur',()=>check(n)));
 f.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(n=>!check(n));
  const ag=f.elements.agree,ae=$('#e-agree');ae.textContent=ag.checked?'':'개인정보 수집 · 이용에 동의해 주세요.';
  if(bad.length||!ag.checked){(bad.length?f.elements[bad[0]]:ag).focus();return}
  f.outerHTML=`<div class="done" role="status" tabindex="-1" id="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg><b>문의가 접수되었습니다 (예시)</b><p>샘플 사이트라 실제로 전송되지는 않습니다.<br>실제 제작 시에는 담당자 이메일이나 문자로 바로 받아보실 수 있어요.</p><a class="btn b-pri" href="../../contact.html" style="margin-top:20px">오안나니에 제작 문의</a></div>`;
  $('#done').focus()});}
})();

/* 생산 라인 패널 (예시 수치) */
(()=>{const S=document.getElementById('lnS');if(!S)return;
const D=['고객사 사양을 받아 회로와 부품 목록을 확정해요. 보통 1 – 2주 (예시).','시제품 10 – 50장을 만들어 기능을 확인해요. 보통 1주 (예시).','자동화 라인에서 부품을 실장해요. 하루 최대 2만 장 (예시).','AOI · 기능 검사를 거쳐 포장 · 출하해요. 검사 기록은 고객 포털에서 확인 (예시).'];
const d=document.getElementById('lnD');let cur=0,user=false;
const show=i=>{cur=i;S.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));d.textContent=D[i]};
S.addEventListener('click',e=>{const b=e.target.closest('button');if(b){user=true;show(+b.dataset.i)}});show(0);
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!rm)setInterval(()=>{if(!user&&!document.hidden)show((cur+1)%4)},3200);
const n=document.getElementById('lnN');const now=new Date();const base=Math.round(((now.getHours()*60+now.getMinutes())/1440)*18000);let v=base;
const fmt=x=>x.toLocaleString('ko-KR');n.textContent=fmt(v);
if(!rm)setInterval(()=>{if(!document.hidden){v+=Math.floor(Math.random()*4)+1;n.textContent=fmt(v)}},1400)})();
