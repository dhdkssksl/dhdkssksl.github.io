(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hd=$('header'),top=$('.totop');
const onScroll=()=>{hd.classList.toggle('scrolled',scrollY>10);top&&top.classList.toggle('show',scrollY>600)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
top&&top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
// mobile menu
const mb=$('.menu'),mn=$('.mnav');
const setM=o=>{mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');mn.classList.toggle('open',o)};
mb.addEventListener('click',()=>setM(mb.getAttribute('aria-expanded')!=='true'));
mn.addEventListener('click',e=>{if(e.target.closest('a'))setM(false)});
matchMedia('(min-width:1081px)').addEventListener('change',e=>{if(e.matches)setM(false)});
// reveal
const els=$$('.rv');
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target)}),{threshold:.1,rootMargin:'0px 0px -30px 0px'});
 els.forEach(el=>{const p=el.parentElement;if(p&&p.dataset.stagger!==undefined)el.style.transitionDelay=([...p.children].indexOf(el)%4)*.08+'s';io.observe(el)});
}else els.forEach(el=>el.classList.add('in'));
// hours: today + open now (example schedule)
const H={1:[9,19],2:[9,19],3:[9,21],4:[9,19],5:[9,19],6:[9,14],0:null};
const now=new Date(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60;
$$('tr[data-d]').forEach(tr=>{if(tr.dataset.d.split(',').includes(String(d)))tr.classList.add('today')});
const st=$('#open');
if(st){const t=H[d];let open=t&&h>=t[0]&&h<t[1]&&!(d!==6&&h>=13&&h<14);
 st.classList.toggle('off',!open);
 st.innerHTML=`<i></i>${open?'지금 진료 중':(t&&h>=13&&h<14&&d!==6?'점심시간 13:00–14:00':'진료 시간이 아닙니다')}`;}
// dialogs
const modal=el=>{let last;const close=()=>{el.classList.remove('open');document.body.style.overflow='';last&&last.focus()};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('open'))close()});
 return src=>{last=src;el.classList.add('open');document.body.style.overflow='hidden';const x=$('[data-x]',el);x&&x.focus()}};
const dlg=$('#dlg');if(dlg){const o=modal(dlg);$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();o(a)}))}
addEventListener('keydown',e=>{if(e.key==='Escape')setM(false)});
// facility lightbox
const lb=$('#lb');
if(lb){const o=modal(lb);$$('.fac button').forEach(b=>b.addEventListener('click',()=>{const im=$('img',b);$('img',lb).src=im.src;$('img',lb).alt=im.alt;$('#lb-c').textContent=b.dataset.cap;o(b)}))}
// clinic tabs
const tabs=$('.tabs');
if(tabs){const bs=$$('[role=tab]',tabs);
 const show=(id,push)=>{const b=bs.find(x=>x.dataset.t===id)||bs[0];bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});
  if(push)history.replaceState(null,'','#'+b.dataset.t)};
 bs.forEach((b,i)=>{b.addEventListener('click',()=>{show(b.dataset.t,true);const y=tabs.getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo({top:y,behavior:reduce?'auto':'smooth'})});
  b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const n=bs[(i+k+bs.length)%bs.length];n.focus();n.click()})});
 show(location.hash.slice(1));
 addEventListener('hashchange',()=>show(location.hash.slice(1)));}
// symptom self-check
$$('.sym').forEach(s=>{const out=$('#'+s.dataset.out);const upd=()=>{const n=$$('input:checked',s).length;
 out.querySelector('p').innerHTML=n===0?'해당하는 증상을 선택해 보세요.':n<3?`<b>${n}개</b> 선택 — 증상이 계속된다면 진료를 받아 보시는 것을 권해 드립니다.`:`<b>${n}개</b> 선택 — 여러 증상이 함께 있다면 가까운 시일 내 진료 상담을 권해 드립니다.`};
 s.addEventListener('change',upd);upd()});
// reservation form (multi step)
const f=$('#rsv');
if(f){
 const pages=$$('.fpage',f),bars=$$('.fstep span');let cur=0;
 const q=new URLSearchParams(location.search).get('dept');if(q){const r=$(`input[name=dept][value="${q}"]`,f);if(r)r.checked=true}
 const date=f.elements.date;const pad=n=>String(n).padStart(2,'0');const iso=x=>`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`;
 date.min=iso(now);const mx=new Date(now);mx.setDate(mx.getDate()+60);date.max=iso(mx);
 const slots=()=>{const v=date.value;const dd=v?new Date(v+'T00:00'):null;const wd=dd?dd.getDay():-1;const today=v===iso(now);
  $$('input[name=time]',f).forEach(r=>{const t=+r.value.split(':')[0];let off=!dd||wd===0||(wd===6&&t>=14)||(wd!==3&&t>=19)||(today&&t<=now.getHours());
   r.disabled=off;if(off&&r.checked)r.checked=false});
  $('#e-date').textContent=wd===0?'일요일 · 공휴일은 휴진입니다. 다른 날짜를 골라 주세요.':''};
 date.addEventListener('change',slots);slots();
 const err=(id,m)=>{$('#e-'+id).textContent=m;return !m};
 const rules=[
  ()=>err('dept',f.elements.dept.value?'':'진료 항목을 선택해 주세요.'),
  ()=>{let ok=err('date',!date.value?'희망 날짜를 선택해 주세요.':new Date(date.value+'T00:00').getDay()===0?'일요일 · 공휴일은 휴진입니다.':'');
   return err('time',f.elements.time.value?'':'희망 시간을 선택해 주세요.')&&ok},
  ()=>{const n=f.elements.name,t=f.elements.tel;const a=err('name',n.value.trim()?'':'성함을 입력해 주세요.');
   const b=err('tel',/^01\d-?\d{3,4}-?\d{4}$/.test(t.value.trim())?'':'휴대폰 번호를 정확히 입력해 주세요. (예: 010-1234-5678)');
   n.classList.toggle('bad',!a);t.classList.toggle('bad',!b);
   const c=err('agree',f.elements.agree.checked?'':'개인정보 수집 · 이용에 동의해 주세요.');return a&&b&&c}];
 const go=(i,init)=>{cur=i;pages.forEach((p,k)=>p.hidden=k!==i);bars.forEach((b,k)=>b.classList.toggle('on',k<=i));
  if(i===2){const lab=n=>{const r=$(`input[name=${n}]:checked`,f);return r?r.nextElementSibling.textContent:''};
   const dd=new Date(date.value+'T00:00');
   $('#sum').innerHTML=`<div><dt>진료 항목</dt><dd>${lab('dept')}</dd></div><div><dt>희망 일시</dt><dd>${dd.getMonth()+1}월 ${dd.getDate()}일 (${'일월화수목금토'[dd.getDay()]}) ${lab('time')}</dd></div><div><dt>방문 구분</dt><dd>${lab('visit')||'초진'}</dd></div>`}
  if(init)return;const fp=pages[i];const y=f.getBoundingClientRect().top+scrollY-100;if(scrollY>y)scrollTo({top:y,behavior:reduce?'auto':'smooth'});
  const fo=$('input,select,textarea',fp);fo&&setTimeout(()=>fo.focus({preventScroll:true}),50)};
 f.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const n=+b.dataset.go;
  if(n>cur&&!rules[cur]())return;go(n)});
 f.addEventListener('submit',e=>{e.preventDefault();if(!rules[2]())return;
  f.outerHTML=`<div class="done" role="status" tabindex="-1" id="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg><b>예약 신청이 접수되었습니다 (예시)</b><p>샘플 사이트라 실제로 전송되지는 않습니다.<br>실제 제작 시에는 병원 담당자 이메일이나 문자로 바로 받아보실 수 있어요.</p><a class="btn b-tl" href="../../contact.html" style="margin-top:24px">오안나니에 제작 문의</a></div>`;
  $('#done').focus()});
 go(0,true);
}
})();
