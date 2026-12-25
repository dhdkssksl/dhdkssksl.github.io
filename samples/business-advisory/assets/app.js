(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hd=$('header'),top=$('.totop');
const onScroll=()=>{hd.classList.toggle('scrolled',scrollY>10);top.classList.toggle('show',scrollY>600)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
// mobile menu
const mb=$('.menu'),mn=$('.mnav');
const setM=o=>{mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');mn.classList.toggle('open',o)};
mb.addEventListener('click',()=>setM(mb.getAttribute('aria-expanded')!=='true'));
mn.addEventListener('click',e=>{if(e.target.closest('a'))setM(false)});
// count up
const count=el=>{const end=+el.dataset.count;if(reduce){el.textContent=end;return}
 const t0=performance.now(),d=1400;const step=t=>{const p=Math.min((t-t0)/d,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
// reveal
const els=$$('.rv');
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
  $$('[data-count]',e.target).forEach(c=>{if(!c.dataset.done){c.dataset.done=1;count(c)}});io.unobserve(e.target)}),{threshold:.12,rootMargin:'0px 0px -30px 0px'});
 els.forEach(el=>{const p=el.parentElement;if(p&&p.dataset.stagger!==undefined)el.style.transitionDelay=([...p.children].indexOf(el)%3)*.1+'s';io.observe(el)});
}else{els.forEach(el=>el.classList.add('in'))}
// filters
const fl=$('.filters');
if(fl)fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 $$('button',fl).forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.f;
 $$('[data-cat]').forEach(card=>{card.hidden=!(c==='all'||card.dataset.cat===c);card.classList.add('in')})});
// modal helper
const modal=(el,closeSel)=>{let last;const close=()=>{el.classList.remove('open');document.body.style.overflow='';last&&last.focus()};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest(closeSel))close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('open')){close();setM(false)}});
 return src=>{last=src;el.classList.add('open');document.body.style.overflow='hidden';$(closeSel,el).focus()}};
const dlg=$('#dlg');const openD=modal(dlg,'[data-x]');
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openD(a)}));
// project modal
const pd=$('#pdlg');
if(pd){const openP=modal(pd,'[data-px]');
 $$('[data-pj]').forEach(b=>b.addEventListener('click',()=>{const p=window.PJ[+b.dataset.pj];
  $('#pd-img').src='img/'+p.img;$('#pd-img').alt=p.t+' 관련 이미지';$('#pd-c').textContent=`${p.c} · ${p.cl} · ${p.y}`;
  $('#pd-t').textContent=p.t;$('#pd-d').textContent=p.d;$('#pd-m').innerHTML=p.m.map(x=>`<span>${x}</span>`).join('');openP(b)}));}
else $$('[data-pj]').forEach(b=>b.addEventListener('click',()=>{location.href='portfolio.html#pj'+b.dataset.pj}));
if(pd&&/^#pj\d+$/.test(location.hash)){const b=$(`[data-pj="${location.hash.slice(3)}"]`);b&&setTimeout(()=>b.click(),300)}
// contact form
const f=$('#inq');
if(f){const q=new URLSearchParams(location.search).get('type');if(q){const r=$(`input[name=type][value="${q}"]`,f);if(r)r.checked=true}
 const rules={company:v=>v.trim()?'':'회사명을 입력해 주세요.',name:v=>v.trim()?'':'담당자 성함을 입력해 주세요.',
  tel:v=>/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim())?'':'연락처를 정확히 입력해 주세요. (예: 010-1234-5678)',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?'':'이메일 형식을 확인해 주세요.',msg:v=>v.trim().length>=10?'':'문의 내용을 10자 이상 적어 주세요.'};
 const check=n=>{const el=f.elements[n],m=rules[n](el.value);el.classList.toggle('bad',!!m);el.setAttribute('aria-invalid',!!m);$(`#e-${n}`).textContent=m;return !m};
 Object.keys(rules).forEach(n=>f.elements[n].addEventListener('blur',()=>check(n)));
 f.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(n=>!check(n));
  const ag=f.elements.agree;$('#e-agree').textContent=ag.checked?'':'개인정보 수집 · 이용에 동의해 주세요.';
  if(bad.length||!ag.checked){(bad.length?f.elements[bad[0]]:ag).focus();return}
  f.outerHTML=`<div class="done" role="status" tabindex="-1" id="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg><b>상담 문의가 접수되었습니다 (예시)</b><p>샘플 사이트라 실제로 전송되지는 않습니다.<br>실제 제작 시에는 담당자 이메일이나 문자로 바로 받아보실 수 있어요.</p><a class="btn b-dark" href="../../contact.html" style="margin-top:22px">오안나니에 제작 문의</a></div>`;
  $('#done').focus()});}
})();

/* 성장 단계 진단 (예시) */
(()=>{const t=document.querySelector('.dx-t');if(!t)return;
const D=[['사업 모델을 다듬는 단계',['고객과 시장 규모 다시 보기','수익 구조와 가격 정리','첫 1년 실행 계획'],'6 – 8주'],
['조직과 공간을 키우는 단계',['신규 거점 · 사옥 입지 검토','팀 구조와 의사결정 체계','브랜드 일관성 점검'],'10 – 14주'],
['다음 사업으로 옮겨 가는 단계',['기존 사업 포트폴리오 진단','신사업 타당성 검토','전환 로드맵과 공간 재배치'],'12 – 16주']];
const show=i=>{t.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-selected',String(i===j)));const d=D[i];
 document.getElementById('dxT').textContent=d[0];document.getElementById('dxL').innerHTML=d[1].map(x=>`<li>${x}</li>`).join('');document.getElementById('dxW').textContent=d[2]};
t.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});show(0)})();
