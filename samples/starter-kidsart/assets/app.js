
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const won=n=>n.toLocaleString('ko-KR');
(()=>{const hd=$('header');if(!hd)return;const f=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',f,{passive:true});f();})();
(()=>{const b=$('.menu');if(!b)return;b.addEventListener('click',()=>{document.documentElement.style.setProperty('--mtop',$('header').getBoundingClientRect().bottom+'px');const o=document.body.classList.toggle('mopen');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')});$$('#mnav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');b.setAttribute('aria-expanded','false')}));})();
(()=>{const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));})();
const dlg=$('#dlg');let dlgBack=null;
function say(t,p){if(!dlg)return;dlgBack=document.activeElement;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;dlg.classList.add('on');setTimeout(()=>$('[data-x]',dlg).focus(),30)}
function unsay(){dlg.classList.remove('on');dlgBack&&dlgBack.focus&&dlgBack.focus()}
if(dlg){dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))unsay()});addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))unsay()});}
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();say('샘플 사이트 안내',a.dataset.demo||'샘플 사이트라 실제로 연결되지 않아요.<br>실제 제작 시에는 원하는 기능으로 연결됩니다.')}));
(()=>{const t=$('.totop');if(!t)return;addEventListener('scroll',()=>t.classList.toggle('on',scrollY>700),{passive:true});t.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));})();
/* 영업시간: window.HOURS = {0:null,1:[9,18],...} (24h, 소수 가능) */
function hoursState(H){const d=new Date(),w=d.getDay(),h=d.getHours()+d.getMinutes()/60,r=H[w];
 const f=x=>{const hh=Math.floor(x),mm=Math.round((x-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
 if(r&&h>=r[0]&&h<r[1])return{open:true,text:'지금 영업 중 · '+f(r[1])+'까지'};
 if(r&&h<r[0])return{open:false,text:'오늘 '+f(r[0])+' 오픈'};
 for(let i=1;i<8;i++){const n=H[(w+i)%7];if(n){return{open:false,text:'영업 종료 · '+(i===1?'내일':['일','월','화','수','목','금','토'][(w+i)%7]+'요일')+' '+f(n[0])+' 오픈'}}}
 return{open:false,text:'휴무'}}
if(window.HOURS){const s=hoursState(window.HOURS);$$('[data-open]').forEach(e=>{e.classList.toggle('is-open',s.open);e.querySelector('b')?e.querySelector('b').textContent=s.text:e.textContent=s.text});
 const w=new Date().getDay();$$('[data-day]').forEach(r=>{if(+r.dataset.day===w){r.classList.add('today');r.insertAdjacentHTML('beforeend','')}})}
/* 아코디언 */
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
/* 연락처 입력: 숫자만 + 하이픈 */
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DN=['일','월','화','수','목','금','토'];
const fmtD=s=>{const d=new Date(s+'T12:00:00');return `${d.getMonth()+1}월 ${d.getDate()}일 (${DN[d.getDay()]})`};
/* 탭: role=tablist 안의 [data-k] 버튼 */
function tabs(root,cb){if(!root)return;const B=()=>$$('[data-k]',root);const set=k=>{B().forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});cb(k)};
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)set(b.dataset.k)});
 root.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const L=B(),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];set(n.dataset.k);n.focus()});
 const first=B().find(b=>b.getAttribute('aria-selected')==='true')||B()[0];if(first)set(first.dataset.k);return set}
/* 달력: mkCal(el,{days:60,closed:[0],onPick}) */
function mkCal(el,o){const t=new Date();t.setHours(12,0,0,0);const min=new Date(t);min.setDate(min.getDate()+(o.from??1));const max=new Date(t);max.setDate(max.getDate()+(o.days||60));
 let view=new Date(min.getFullYear(),min.getMonth(),1,12),pick=null;
 const draw=()=>{const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h=`<div class="cal-h"><button type="button" class="cal-p" aria-label="이전 달">‹</button><b>${y}년 ${m+1}월</b><button type="button" class="cal-n" aria-label="다음 달">›</button></div><div class="cal-g">`+DN.map((d,i)=>`<span class="cal-w ${i===0?'su':''}">${d}</span>`).join('');
  for(let i=0;i<f;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}">${d}<span class="sr">일, ${m+1}월 ${DN[x.getDay()]}요일${dis?', 예약 불가':''}</span></button>`}
  el.innerHTML=h+'</div>';$('.cal-p',el).disabled=view<=new Date(min.getFullYear(),min.getMonth(),1,12);$('.cal-n',el).disabled=new Date(y,m+1,1,12)>max};
 el.addEventListener('click',e=>{if(e.target.closest('.cal-p')){view.setMonth(view.getMonth()-1);draw();return}if(e.target.closest('.cal-n')){view.setMonth(view.getMonth()+1);draw();return}
  const b=e.target.closest('[data-d]');if(!b||b.disabled)return;pick=b.dataset.d;draw();o.onPick&&o.onPick(pick)});draw();return{reset(){pick=null;draw()},get:()=>pick}}
/* 시간 슬롯: 날짜별로 일부 마감(예시) */
function slots(day,list){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))%997;return list.map((t,i)=>[t,(h>>i)%4===0])}
/* 사진 확대: [data-lb] 이미지 묶음 */
(()=>{const L=$$('[data-lb]');if(!L.length)return;const box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','사진 크게 보기');
 box.innerHTML='<button type="button" class="lb-x" aria-label="닫기">×</button><button type="button" class="lb-p" aria-label="이전 사진">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-n" aria-label="다음 사진">›</button>';document.body.appendChild(box);
 let i=0,G=[],back=null;const show=()=>{const a=G[i];$('img',box).src=a.dataset.lb;$('img',box).alt=a.querySelector('img')?.alt||'';$('figcaption',box).textContent=(a.dataset.cap||a.querySelector('img')?.alt||'')+`  ${i+1} / ${G.length}`};
 const open=a=>{G=$$('[data-lb]').filter(x=>x.offsetParent!==null);i=G.indexOf(a);back=a;show();box.classList.add('on');$('.lb-x',box).focus()};const close=()=>{box.classList.remove('on');back&&back.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(a){e.preventDefault();open(a)}});
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-p')){i=(i+G.length-1)%G.length;show()}else if(e.target.closest('.lb-n')){i=(i+1)%G.length;show()}});
 addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'){i=(i+G.length-1)%G.length;show()}if(e.key==='ArrowRight'){i=(i+1)%G.length;show()}})})();

$$('form.vform').forEach(F=>F.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 $$('[data-req]',F).forEach(el=>{const v=el.value.trim();let good=v.length>0;if(good&&el.matches('[data-tel]'))good=/^01\d-\d{3,4}-\d{4}$/.test(v);if(good&&el.type==='email')good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);if(good&&el.type==='date'&&el.min)good=v>=el.min&&(!el.max||v<=el.max);if(good&&el.dataset.min)good=v.length>=+el.dataset.min;ok=vField(el,good,el.dataset.req)&&ok});
 if(!ok){$('.bad input,.bad select,.bad textarea',F)?.focus();return}
 const ag=$('[data-agree]',F);if(ag&&!ag.checked){say('동의가 필요해요','안내를 위한 연락처 수집에 동의해 주세요.');return}
 if(F.dataset.check&&window[F.dataset.check]&&!window[F.dataset.check](F))return;
 const sum=$$('[data-req]',F).filter(el=>!el.matches('[data-tel],[type=email]')&&el.tagName!=='TEXTAREA').slice(0,4).map(el=>esc(el.value.trim())).join(' · ');
 say(F.dataset.ok+' (샘플)',(sum?sum+'<br>':'')+'샘플 사이트라 실제로 접수되지 않아요.');F.reset();F.dispatchEvent(new Event('done'))}));
$$('input[type=date][data-days]').forEach(i=>{const t=new Date();i.min=iso(new Date(t.getTime()+864e5*(+i.dataset.from||0)));i.max=iso(new Date(t.getTime()+864e5*+i.dataset.days))});
/* 숫자 올라가기 */
(()=>{const N=$$('[data-n]');if(!N.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=el.dataset.n,n=parseFloat(t.replace(/,/g,'')),dec=(t.split('.')[1]||'').length,st=performance.now();const f=now=>{const p=Math.min(1,(now-st)/1200),v=n*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toLocaleString('ko-KR');if(p<1)requestAnimationFrame(f);else el.textContent=t};requestAnimationFrame(f)}),{threshold:.4});N.forEach(x=>io.observe(x))})();

const CLS={"s": ["새싹반", "5 – 6세", "화 · 목 15:00 – 16:00", "오감 놀이 · 손 힘 기르기 · 큰 붓으로 마음껏", "110,000원", "주 2회 · 재료비 포함"], "n": ["나무반", "7세 – 초1", "월 · 수 · 금 16:00 – 17:20", "관찰 그리기 · 색 섞기 · 만들기 기초", "140,000원", "주 3회 · 재료비 포함"], "h": ["하늘반", "초2 – 초4", "화 · 목 17:00 – 18:30 / 토 10:00", "명암 · 원근 · 생각을 그림으로 표현하기", "150,000원", "주 2회 + 토요 특강 선택"], "b": ["별빛반", "초5 – 초6", "월 · 수 18:00 – 19:30", "드로잉 심화 · 디지털 드로잉 맛보기 · 포트폴리오", "160,000원", "주 2회 · 재료비 포함"]};
tabs($('.ctab'),k=>{const c=CLS[k];$('#cPan').innerHTML=`<dl><dt>대상</dt><dd>${c[1]}</dd><dt style="margin-top:14px">수업 내용</dt><dd>${c[3]}</dd></dl><dl><dt>시간표</dt><dd>${c[2]}</dd></dl><dl><dt>월 수강료 (예시)</dt><dd class="pr">${c[4]}</dd><dd style="font-size:14px;color:var(--mut)">${c[5]}</dd></dl>`});
/* 반 찾기 (2027년 기준 한국 나이 → 만 나이 대략) */
const fY=$('#fY');for(let y=2022;y>=2014;y--)fY.insertAdjacentHTML('beforeend',`<option value="${y}">${y}년생</option>`);fY.value='2020';
function find(){const age=2027-+fY.value;let k=age<=6?'s':age<=8?'n':age<=11?'h':'b';if(age<5){$('#fR').innerHTML='<b>조금 더 자라면 만나요</b>5세부터 수업해요. 대기 등록은 문의로 받아요.';return}
 const c=CLS[k];$('#fR').innerHTML=`<span class="note">2027년 기준 ${age}세</span><b>${c[0]}</b>${c[2]} · ${c[3]}<br><a href="#trial" data-pick="${k}">${c[0]} 체험 신청하기</a>`}
fY.addEventListener('change',find);find();
document.addEventListener('click',e=>{const a=e.target.closest('[data-pick]');if(!a)return;const t=$('#tA');t.selectedIndex={s:1,n:2,h:3,b:4}[a.dataset.pick]});
/* 낙서판 */
(()=>{const cv=$('#cv'),x=cv.getContext('2d');const C=[['빨강','#e2492f'],['주황','#f39a2b'],['노랑','#ffcf3f'],['연두','#7cc35b'],['하늘','#4fb3e8'],['남색','#1f2a5c'],['보라','#8a5ad1'],['분홍','#f27aa8'],['갈색','#8a5a3a'],['검정','#222']];let col=C[0][1],sz=10,er=false,down=false,last=null,dirty=false;
 $('#cray').innerHTML=C.map(([n,c],i)=>`<button type="button" style="--c:${c}" aria-pressed="${i===0}" data-c="${c}"><span class="sr">${n}</span></button>`).join('');
 const clear=()=>{x.fillStyle='#fffdf7';x.fillRect(0,0,cv.width,cv.height);dirty=false};clear();
 $('#cray').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;col=b.dataset.c;er=false;$('#er').setAttribute('aria-pressed','false');$$('#cray button').forEach(z=>z.setAttribute('aria-pressed',z===b))});
 $('.sz').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sz=+b.dataset.s;$$('.sz button').forEach(z=>z.setAttribute('aria-pressed',z===b))});
 $('#er').onclick=()=>{er=!er;$('#er').setAttribute('aria-pressed',er)};$('#cl').onclick=clear;
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 const line=(a,b)=>{x.strokeStyle=er?'#fffdf7':col;x.lineWidth=er?sz*2.4:sz;x.lineCap=x.lineJoin='round';x.globalAlpha=er?1:.88;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();
  if(!er){x.globalAlpha=.25;x.lineWidth=sz*.5;x.beginPath();x.moveTo(a[0]+sz*.3,a[1]+sz*.2);x.lineTo(b[0]+sz*.3,b[1]+sz*.2);x.stroke()}x.globalAlpha=1;dirty=true};
 cv.addEventListener('pointerdown',e=>{down=true;last=pos(e);cv.setPointerCapture(e.pointerId);line(last,[last[0]+.1,last[1]+.1])});
 cv.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);line(last,p);last=p});['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>down=false));
 const TP=['우리 집 강아지','하늘을 나는 자동차','내가 좋아하는 음식','바닷속 친구들','미래의 내 방','비 오는 날 우산','무지개 공룡','엄마 아빠 얼굴'];let ti=Math.floor(Math.random()*TP.length);const st=()=>$('#topic').textContent=TP[ti];st();$('#nt').onclick=()=>{ti=(ti+1)%TP.length;st()};
 let n=0;$('#hang').onclick=()=>{if(!dirty){say('아직 빈 종이예요','크레파스로 무언가 그린 뒤 벽에 걸어 보세요.');return}const li=document.createElement('li');li.style.setProperty('--r',(Math.random()*8-4).toFixed(1)+'deg');li.innerHTML=`<img src="${cv.toDataURL('image/png')}" alt="방금 그린 그림 ${++n}" width="1100" height="520"><small>${esc(TP[ti])} · 오늘</small>`;$('#wall').prepend(li);$$('#wall li').slice(6).forEach(z=>z.remove());clear()}})();
/* 이달의 수업 표시 */
const m=new Date().getMonth()+1;$(`#mon [data-m="${m}"]`)?.classList.add('now');$(`#mon [data-m="${m}"] b`)?.insertAdjacentHTML('beforeend',' <span class="sr">이번 달</span>');
