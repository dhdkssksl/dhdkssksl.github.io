/* 오안나니 공통 스크립트 — 가격 · FAQ · 포트폴리오 등 내용은 assets/content.js에 있어요 (관리자 페이지 /admin/ 에서 수정). */
(function oaBoot(){
if(!window.OA_CONTENT){const t=document.createElement('script');t.src='assets/content.js?v='+Date.now();t.onload=oaBoot;document.head.append(t);return;} // 이전 HTML이 캐시되어 content.js가 없을 때 대비
const OA=window.OA_CONTENT;
{
const $=s=>document.querySelector(s);
const hd=$('#hd');const onS=()=>hd.classList.toggle('on',scrollY>10);addEventListener('scroll',onS,{passive:true});onS();
const mb=$('#menu'),mn=$('#mnav');
const setMenu=o=>{mn.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o);};
mb.addEventListener('click',()=>setMenu(!mn.classList.contains('open')));
mn.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
matchMedia('(min-width:861px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});
const ck=l=>`<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;

const samples=(window.oaGroups||[]).flatMap(([plan,,,items])=>items.map(([key,industry,name])=>[key,plan,name,industry]));
const tk=['템플릿 홈페이지 '+OA.plans[5][2]+'원',OA.plans[0][2]+'원부터 맞춤 제작','모바일 반응형 기본','네이버 · 구글 검색 등록 지원','수정 범위 사전 확정','랜딩페이지','기업 홈페이지','쇼핑몰'];
if($('#tick'))$('#tick').innerHTML=[...tk,...tk,...tk,...tk].map(x=>`<span>${x}</span><i></i>`).join('');

/* portfolio */
function refreshHours(now=new Date()){
 const active=(now.getUTCHours()+9)%24>=7;
 const badge=document.getElementById('hours');if(!badge)return;
 badge.classList.toggle('closed',!active);
 badge.querySelector('b').textContent=active?'문자 상담 · 답변까지 1~2시간 소요 가능':'문자 접수 · 07시부터 순차 답변';
}
refreshHours();setInterval(refreshHours,30000);document.addEventListener('visibilitychange',()=>refreshHours());
const works=OA.works;
function planLabel(name){
 const item=OA.plans.find(row=>row[1]===name);
 if(!item)return '별도 견적';
 const amount=Number(item[2].replaceAll(',',''));
 return amount ? amount/10000+'만원~' : '별도 견적';
}
if($('#workl')){
 document.querySelectorAll('[data-start]').forEach(el=>{
  const fee=planLabel(el.dataset.start);
  el.textContent=el.hasAttribute('data-from') ? fee.replace('~','부터') : fee;
 });
 document.querySelectorAll('[data-samples]').forEach(el=>el.textContent=samples.length);
 $('#catalogCount').dataset.count=samples.length;
}
(()=>{
 if(!document.getElementById('showLink'))return;
 const slides=[['pro-dining','다이닝'],['pro-architects','건축'],['business-stay','숙박'],['starter-cafe','카페'],['pro-bio','바이오'],['shop','쇼핑몰']];
 const link=document.getElementById('showLink'),panel=link.parentElement,ctrl=panel.querySelectorAll('button'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let pos=0,paused=reduce.matches,hover=false,visible=true,timer,start;
 function schedule(){
  clearInterval(timer);ctrl[0].textContent=paused?'▶':'Ⅱ';ctrl[0].setAttribute('aria-label',paused?'자동 전환 재생':'자동 전환 정지');
  if(!paused&&!hover&&visible&&!document.hidden&&!panel.contains(document.activeElement))timer=setInterval(()=>move(1),5000);
 }
 function move(step){
  pos=(pos+step+slides.length)%slides.length;const [dir,name]=slides[pos];
  link.href='samples/'+dir+'/';
  link.querySelectorAll('img').forEach((img,k)=>{img.src=link.href+(k?'m':'thumb')+'.jpg';if(!reduce.matches&&img.animate)img.animate([{opacity:.3},{opacity:1}],{duration:380})});
  document.getElementById('showName').textContent=name+' 샘플 ↗';document.getElementById('showCount').textContent=(pos+1)+' / '+slides.length;
 }
 ctrl[0].onclick=()=>{paused=!paused;if(!paused){hover=false;ctrl[0].blur()}schedule()};
 function step(n){paused=true;move(n);schedule()}
 ctrl[1].onclick=()=>step(-1);ctrl[2].onclick=()=>step(1);
 panel.onmouseenter=()=>{hover=true;schedule()};panel.onmouseleave=()=>{hover=false;schedule()};
 panel.onfocusin=schedule;panel.onfocusout=()=>setTimeout(schedule,0);
 document.addEventListener('visibilitychange',schedule);reduce.onchange=()=>{paused=reduce.matches;schedule()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(panel);
 link.ontouchstart=e=>{start=e.touches[0];clearInterval(timer)};
 link.ontouchend=e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.clientX;if(Math.abs(dx)>Math.max(50,Math.abs(t.clientY-start.clientY)))step(dx<0?1:-1);else schedule();start=null};
 link.ontouchcancel=schedule;schedule();
})();
if($('#workl')){$('#workl').innerHTML=works.map(([d,ind,p,n,f])=>`<article class="wk rv"><a href="samples/${d}/"><div class="stage"><span class="own">자체 제작 샘플</span><div class="pc"><img src="samples/${d}/thumb.jpg" alt="${n} PC 화면" width="800" height="500" loading="lazy"></div><div class="ph"><img src="samples/${d}/m.jpg" alt="${n} 모바일 화면" width="300" height="600" loading="lazy"></div></div><div class="bd"><span class="ind">${ind}<b>${p} · ${planLabel(p)}</b></span><h3>${n}</h3><p>반응형 · ${f}</p><span class="go">사이트 직접 보기<i aria-hidden="true">→</i></span></div></a><a class="btn b-ln similar" href="contact.html?sample=${d}" data-plan="${p}" data-example="${d}">이런 사이트 의뢰하기</a></article>`).join('');
{const cnt={};samples.forEach(s=>cnt[s[1]]=(cnt[s[1]]||0)+1);
$('#workl').insertAdjacentHTML('beforeend',`<article class="wk wk-all rv"><a href="samples/"><span class="own">전체 샘플</span><div class="all-n"><b>${samples.length}</b><span>개의 자체 제작 샘플</span></div><p>업종과 플랜별로 더 많은 샘플을 직접 둘러보세요. PC와 모바일 화면 모두 확인할 수 있어요.</p><ul>${Object.entries(cnt).map(([k,v])=>`<li><span>${k}</span><b>${v}개</b></li>`).join('')}</ul><span class="go">샘플 전체 보기<i aria-hidden="true">→</i></span></a></article>`);}}

const steps=[
 ['상담 및 자료 전달',['주요 서비스와 고객층 확인','참고 사이트와 원하는 분위기 공유','필요한 자료와 기능 범위 안내']],
 ['키워드 · 구조 기획',['고객이 검색할 핵심 키워드 선정','페이지 · 정보 구조 기획','문의 전환 동선 설계']],
 ['디자인 · 개발',['PC · 태블릿 · 모바일 반응형','기본 수정 1~4회 · 쇼핑몰과 맞춤 개발은 협의','플랜별 예상 기간 1~30영업일']],
 ['검색엔진 등록',['네이버 · 구글 검색 도구 등록 지원','제목 · 설명 · 메타 정보 설정','사이트맵과 노출 상태 확인']]
];
if($('#steps'))$('#steps').innerHTML=steps.map(([t,l],i)=>`<article class="rv"><div class="dot">${i+1}</div><h3>${t}</h3>${ck(l)}</article>`).join('');

const plans=OA.plans;
// LITE는 공유된 견적 링크(plan=1~5)가 바뀌지 않도록 목록 끝에 두고, 화면에서만 맨 앞에 보여줍니다.
const LITE=5, planOrder=[LITE,0,1,2,3,4];
const includedIn=(i,k)=>k>0 && i<4 && i>=(k<=3?1:2);
const optionFee=(i,k)=>i===LITE?'STARTER부터':i===4 && k>0?'협의':includedIn(i,k)?'기본 포함':OA.addons[k][2];

const days=OA.days;
const inds=OA.inds;
if($('#plans'))$('#plans').innerHTML=planOrder.map(i=>plans[i]).map(([no,n,a,u,d,f,w,c,sp],pos)=>`<article class="plan ${c} rv">${c==='hot'?'<span class="tag">기업·매장 추천</span>':''}<span class="no">0${pos+1}</span><h3>${n}</h3><p class="amt">${a}<small>${u}</small></p><p class="ds">${d}</p><div class="quickFacts"><b>${["1페이지","최대 5페이지","최대 10페이지","페이지 수 협의","페이지 수 협의","1페이지"][Number(no)-1]}</b> · ${days[n]}<br>${f[f.length-1]}</div>${ck(f.slice(Number(no)<4?1:0,-1))}<p class="for"><b>추천 업종</b>${inds[n]}</p><div class="meta"><span><b>오픈 후</b>30일 무상 지원</span><span><b>도메인 · 호스팅</b>별도</span></div><a class="btn ${c==='hot'?'b-or':'b-ln'}" href="${document.getElementById('estimate')?'#quoteStart':'pricing.html?plan='+no+'#quoteStart'}" data-quote="${no}" aria-label="${n} 내 견적 계산하기">내 견적 계산하기</a>${sp?`<a class="smp" href="${sp}">${n==='LITE'?'템플릿 100종 보기':'샘플 사이트 보기'}</a>`:''}</article>`).join('');
/* comparison table */
const cmpRows=[["시작 가격",plans.map(p=>/\d/.test(p[2])?Number(p[2].replace(/\D/g,""))/10000+"만원~":p[2])],["추천 대상",["간단한 홍보","기업 · 매장","전문 · 성장 기업","온라인 판매","대규모 · 맞춤 개발","빠른 시작"]],["페이지 수",["1페이지","최대 5페이지","최대 10페이지","협의","협의","1페이지"]],["디자인",["맞춤형","맞춤형","맞춤형","맞춤형","맞춤형","템플릿 선택"]],["기본 애니메이션",[1,1,1,1,1,"—"]],["모바일 반응형",[1,1,1,1,1,1]],["검색 등록 지원",[1,1,1,1,1,1]],["문의 양식",["문의 버튼",1,1,1,1,"문의 버튼"]],["지도 연동",[0,1,1,"선택",1,"지도 링크"]],["로고 · 컬러 가이드",[1,1,1,1,1,"—"]],["관리자 페이지",[1,1,1,1,1,"—"]],["QR코드 제작",[1,1,1,1,1,"—"]],...OA.addons.slice(1).map(([label],k)=>[k===1?'다국어 지원 (4개 국어)':label,plans.map((_,i)=>optionFee(i,k+1))]),["게시판",["—","—",1,1,"협의","—"]],["방문자 분석",["—","—",1,1,"협의","—"]],["상품·재고 관리",["—","—","—",1,"협의","—"]],["장바구니·주문·결제",["—","—","—",1,"협의","—"]],["예상 제작 기간",plans.map(p=>days[p[1]])],["기본 수정",["2회","3회","4회","협의","협의","1회"]],["오픈 후 무상 지원",["30일","30일","30일","30일","30일","30일"]],["도메인 · 호스팅",["별도","별도","별도","별도","별도","별도"]]];
const cell=v=>v===1?'<td class="y">✓</td>':v===0?'<td class="n">추가 가능</td>':`<td>${v}</td>`;
if($('#cmp'))$('#cmp').innerHTML=`<table><caption style="position:absolute;left:-9999px">플랜별 비교표</caption><thead><tr><th scope="col">항목</th>${planOrder.map(i=>plans[i]).map(p=>`<th scope="col"${p[7]==='hot'?' class="hot"':''}>${p[1]}</th>`).join('')}</tr></thead><tbody>${cmpRows.map(([k,v])=>`<tr><th scope="row">${k}</th>${planOrder.map(i=>cell(v[i])).join('')}</tr>`).join('')}</tbody></table>`;
const cb=$('#cmpbtn'),cm=$('#cmp');if(cb)cb.addEventListener('click',()=>{const o=cm.hidden;cm.hidden=!o;cb.setAttribute('aria-expanded',o);cb.textContent=o?'비교표 접기 ↑':'전체 플랜 비교표 보기 ↓';});
const addons=OA.addons;
if($('#opts'))$('#opts').innerHTML=addons.map(([a,s,b],k)=>`<div><span style="margin:0;color:var(--ink);font-size:14.5px">${a}<span>${s}${k===0?'':k<=3?' · BUSINESS부터 포함':' · PROFESSIONAL부터 포함'}</span></span><b>${b}</b></div>`).join('');
if($('#care'))$('#care').innerHTML=OA.care.map(([t,p,l])=>`<div><p class="t">${t}<span>${p}</span></p>${ck(l)}</div>`).join('');
if($('#policy'))$('#policy').innerHTML=OA.policy.map(x=>`<li>${x}</li>`).join('');

const planAt=()=>{const v=goal.selectedOptions[0]?.getAttribute('value');return v===null?goal.selectedIndex:Number(v)}, setPlan=i=>{goal.value=String(i);if(goal.selectedIndex<0)goal.selectedIndex=i};
const goal=$('#goal'), money=n=>n.toLocaleString('ko-KR')+'원', asNum=v=>Number(v.replace(/\D/g,'')), formPlan=$('#f-opt');
let estimateNote='',attachedNote='';
let pages=0;
const selectedExtras=new Set();
// Only public plan and option numbers travel with the quote. Recompute on arrival.
function quoteText(i,count,options){
 if(i===LITE){count=0;options=[]}
 const [,name,fee]=plans[i],base=asNum(fee);
 const labels=count?['추가 페이지 '+count+'개']:[];
 let total=base+count*asNum(addons[0][2]),unknown=false;
 for(const k of options){
  const fee=optionFee(i,k);labels.push(addons[k][0]);total+=asNum(fee);
  if(fee==='별도 견적')unknown=true;
 }
 return name+(i===LITE?' · 템플릿 제작 · ':' · 로고·관리자 페이지 포함 · ')+(labels.join(', ')||'기본 구성')+' · 예상 '+(base?money(total)+'~':'별도 견적')+(unknown?' (별도 견적 항목 제외)':'');
}
function calculate(){
 const i=planAt(), [,name,fee]=plans[i],base=asNum(fee), chosen=[...$('#extraList').querySelectorAll('input:checked')].map(el=>el.value==='0'?['추가 페이지 '+pages+'개','',money(pages*asNum(addons[0][2]))]:[addons[el.value][0],addons[el.value][1],optionFee(i,Number(el.value))]);
 const extra=chosen.reduce((sum,item)=>sum+asNum(item[2]),0),total=base+extra,unknown=chosen.some(item=>item[2]==='별도 견적');
 const line=(l,r)=>`<div class="billrow">${l}<b>${r}</b></div>`;
 const half=Math.round(total/2);
 const split=line('계약 시 50%',money(half))+line('최종 검수 후 공개 전 50%',money(total-half));
 const amount=base?money(total)+'~':'별도 견적';
 $('#miniBill').innerHTML=base?'<span>견적 내역 ↓</span><b>'+amount+(unknown?' + 별도 비용':'')+'</b>':'';
 $('#summaryBill').innerHTML=line(name,base?money(base)+'~':'별도 견적') + chosen.map(item=>line(item[0],item[2])).join('')+`<p>${unknown?'별도 견적 항목 제외 · ':''}예상 총액</p><strong>${amount}</strong>`+(base?'<p>계좌이체 · 예상 분할 금액</p>'+split:'<p>상담 후 금액과 일정을 확정해요. 계약 시 50%, 최종 검수 후 공개 전 50%입니다.</p>')+line('기본 제작 기간',days[name]);
 const allowance=[1,5,10,0,0,1][i];
 const pageScope=allowance?'최대 '+(allowance+pages)+'페이지':'기본 수량 협의';
 $('#summaryBill').insertAdjacentHTML('beforeend',line('제작 범위',pageScope)+line('제작 중 수정',plans[i][5].at(-1).replace('기본 수정 ','')));
 const info=$('#scopeOptions');
 if(info){
  const included=addons.slice(1).filter((_,k)=>includedIn(i,k+1)).map(a=>a[0]);
  const hints=[i===LITE?'템플릿의 배치를 그대로 쓰고 상호, 색상, 문구, 사진, 가격표를 바꿔요. 로고 제작, 관리자 페이지, QR코드와 추가 기능은 STARTER부터 선택할 수 있어요.':i===4?'맞춤 개발은 페이지 수와 기능별 비용을 상담 후 정해요.':included.length?'추가 제작비 없이 선택 가능 · '+included.join(', ')+'.':'추가 기능은 위 옵션에서 선택하면 제작비에 반영돼요.'];
  if(selectedExtras.has(2))hints.push('한국어·영어·일본어·중국어 전환을 지원해요. 번역과 감수 범위는 상담 시 정해요.');
  if(selectedExtras.has(3))hints.push('예약 가능 시간과 확정 방식, 알림 발송 비용을 확인해 주세요.');
  if(selectedExtras.has(4))hints.push('회원 등급과 접근 권한, 개인정보 보관 범위를 정해 주세요.');
  if(selectedExtras.has(5))hints.push('연동할 서비스와 별도로 부과되는 이용료를 확인해 주세요.');
  info.textContent=hints.join('\n\n');
 }
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#summaryBill strong').animate?.([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
 const opt=[...selectedExtras].sort((a,b)=>a-b);
 estimateNote=quoteText(i,pages,opt);
 $('#useBill').href='contact.html?'+new URLSearchParams({quote:'1',plan:String(i+1),pages:String(pages),extras:opt.join(',')});
 const tip=$('#upgrade');
 tip.hidden=true;tip.replaceChildren();
 // 같은 총 페이지 수를 유지하며 상위 플랜 비용 비교
 const limits=[1,5,10];
 if(i<2 && base && !unknown){
  let best=null;
  for(let j=i+1;j<limits.length;j++){
   const count=Math.max(0,limits[i]+pages-limits[j]);
   const fees=[...selectedExtras].map(k=>optionFee(j,k));
   const start=asNum(plans[j][2]);
   if(!start||fees.includes('별도 견적'))continue;
   const cost=start+count*asNum(addons[0][2])+fees.reduce((sum,f)=>sum+asNum(f),0);
   if(cost<=total && (!best||cost<best.cost))best={j,cost,count};
  }
  if(best){
   const {j,cost,count}=best;
   const note=document.createElement('p'),change=document.createElement('button');
   note.textContent=plans[j][1]+' 기본 '+limits[j]+'페이지까지 · '+(count?'추가 '+count+'개 포함 · ':'')+money(cost)+'~. '+(cost===total?'현재 견적과 같은 가격이에요.':money(total-cost)+' 절약할 수 있어요.');
   change.type='button';change.className='btn b-ln';change.textContent=plans[j][1]+'로 변경';
   change.onclick=()=>{pages=count;setPlan(j);recommend();goal.focus()};
   tip.append(note,change);tip.hidden=false;
  }
 }
 $('#useBill').dataset.plan=name;$('#useBill').dataset.note=estimateNote;
}
if(goal){
$('#quotePrint').onclick=()=>{
 const paper=document.createElement('div');paper.id='carePaper';paper.hidden=true;
 const lines=['오안나니  ·  예상 견적서',new Date().toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'}),estimateNote,...Array.from($('#summaryBill').children,x=>x.innerText.replace(/\n/g,'  ')),'선택한 기본 구성의 예상 금액입니다. 도메인·호스팅과 외부 서비스 비용은 별도이며, 실제 기능과 금액은 계약 전에 확정합니다.'];
 lines.forEach((line,i)=>{const el=document.createElement(i?'p':'h1');el.textContent=line;paper.append(el)});
 document.body.append(paper);try{window.print()}finally{paper.remove()}
};
function recommend(){
 const i=planAt(), [,name,, ,desc]=plans[i];
 if(i===LITE){pages=0;selectedExtras.clear()}
 $('#suggest').innerHTML=`<b style="color:var(--or)">${name} 추천</b><p>${desc}</p>`;
 $('#extras').hidden=i===LITE;
 if($('#common'))$('#common').textContent=i===LITE?'LITE 기본 구성 · 반응형 디자인, 브랜드 색상, 문구·사진 교체, 문의 버튼, 기본 SEO 설정, 수정 1회':'STARTER부터 공통 · 반응형 디자인, 기본 애니메이션, 검색 최적화, 로고·컬러 가이드, 관리자 페이지, QR코드 제작';
 if($('#scopeBase'))$('#scopeBase').textContent=i===LITE?'가지고 계신 로고가 있으면 넣어 드리고, 없으면 상호를 글자로 표시해요. 로고 제작과 관리자 페이지는 포함되지 않아요.':'로고와 관리자 페이지를 포함해요. 직접 바꿀 메뉴와 관리 권한, 로고 시안 수는 계약 전에 정해요.';
 $('#extraList').innerHTML=addons.map(([title,,price],k)=>{
 price=optionFee(i,k);
 const checked=(k===0?pages>0:selectedExtras.has(k));
 return `<label><input type="checkbox" value="${k}" ${checked?'checked':''}><span>${title}<em>${addons[k][1]}</em></span><small>${price}</small></label>`+(k===0?`<div class="qty"><button type="button" data-step="-1" aria-label="추가 페이지 줄이기">−</button><output></output><button type="button" data-step="1" aria-label="추가 페이지 늘리기">+</button></div>`:'');
 }).join('');
 syncPages();calculate();
}
function syncPages(){
 const row=$('#extraList .qty');
 if(!row)return;
 $('#extraList input').checked=pages>0;
 row.querySelector('output').textContent=pages+'개';
 row.querySelector('button').disabled=!pages;
}
$('#extraList').onclick=e=>{
 if(!e.target.dataset.step)return;
 pages=Math.max(0,pages+Number(e.target.dataset.step));syncPages();calculate();
};
$('#extraList').onchange=e=>{
 const k=Number(e.target.value);
 if(k===0)pages=e.target.checked?1:0;
 else if(e.target.checked)selectedExtras.add(k);
 else selectedExtras.delete(k);
 syncPages();calculate();
};
goal.onchange=recommend;
if ($('#rateGrid')) {
 const restore = query => {
  const params=new URLSearchParams(query), plan=Number(params.get('plan')), count=Number(params.get('pages'));
  const options=(params.get('extras')||'').split(',').filter(Boolean).map(Number);
  if(!Number.isInteger(plan)||!plans[plan-1]||!Number.isSafeInteger(count)||count<0||
    !Number.isSafeInteger(count*asNum(addons[0][2])+10000000)||
    options.some(k=>!Number.isInteger(k)||k<1||!addons[k]))return;
  setPlan(plan-1); pages=count; selectedExtras.clear();
  options.forEach(k=>selectedExtras.add(k));recommend();
 };
 if(new URLSearchParams(location.search).has('pages')) restore(location.search);
 $('#rateGrid').addEventListener('loadquote',e=>restore(e.detail));
}
$('#clearQuote').onclick=()=>{pages=0;selectedExtras.clear();setPlan(0);recommend()};
document.querySelectorAll('[data-quote]').forEach(a=>a.onclick=()=>{setPlan(Number(a.dataset.quote)-1);recommend()});
{const qp=Number(new URLSearchParams(location.search).get('plan'));if(Number.isInteger(qp)&&qp>=1&&qp<=plans.length)setPlan(qp-1);}
recommend();
}
if($('#form')){
document.getElementById('f-ref').addEventListener('invalid',()=>document.getElementById('moreFields').open=true);
function attach(note){
 attachedNote=note;const box=$('#attached');box.textContent=note;
 if(note){const btn=document.createElement('button');btn.type='button';btn.textContent='선택 내역 삭제';btn.onclick=()=>{clearSelection();attach('')};box.append(btn)}
}
function clearSelection(){
 const url=new URL(location.href);
 for(const key of [...url.searchParams.keys()]){
  if(['sample','template','plan','extras','pages','quote','interest','need'].includes(key)||/^(need|opt)_/.test(key))url.searchParams.delete(key);
 }
 history.replaceState(history.state,'',url);
 try{sessionStorage.removeItem('oa-quote')}catch{}
}
$('#form').addEventListener('reset',()=>{clearSelection();attach('')});
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-plan]');if(!a)return;
 formPlan.value=a.dataset.plan;
 document.querySelector('#moreFields').open=true;
 const example=a.dataset.example;
 attach(example?'참고 샘플 · '+new URL('samples/'+example+'/',document.baseURI).href:a.id==='useBill'?estimateNote:'');
 const kind=document.querySelectorAll('input[name=type]')[[1,0,0,2,3,1][plans.findIndex(p=>p[1]===formPlan.value)]];
 if(kind)kind.checked=true;
});

}

const qa=OA.qa;
if($('#qa'))$('#qa').innerHTML=qa.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

if($('#form')){
const radios=(id,name,l)=>{$(id).innerHTML=l.map((k,i)=>`<label><input type="radio" name="${name}" value="${k}"${i===l.length-1?' checked':''}><span>${k}</span></label>`).join('');};
radios('#type-opt','type',['기업 홈페이지','랜딩페이지','쇼핑몰','기타 · 상담 후 결정']);
const refs=[...new Set(new URLSearchParams(location.search).getAll('sample'))].map(key=>samples.find(s=>s[0]===key)).filter(Boolean).slice(0,3);
const params=new URLSearchParams(location.search);
const quote=params.get('quote')==='1';
const options=[...new Set((params.get('extras')||'').split(',').map(Number).filter(k=>Number.isInteger(k)&&k>0&&k<addons.length))];
const count=Number(params.get('pages'));
const validCount=Number.isSafeInteger(count)&&count>=0&&Number.isSafeInteger(count*asNum(addons[0][2])+10000000);
const pageLabel=v=>({'1':'1페이지','5':'2~5페이지','10':'6~10페이지','11':'11페이지 이상'})[Number(v)]||'';
const perSample=refs.map(([key,plan,name])=>{
 const extras=params.has('opt_'+key)?[2,3].filter(k=>params.get('opt_'+key).split(',').includes(String(k))):options;
 const need=pageLabel(params.get('need_'+key));
 const price=quoteText(plans.findIndex(p=>p[1]===plan),0,extras);
 return {extras,need,text:[name,need?'희망 '+need:'',price,new URL('samples/'+key+'/',document.baseURI).href].filter(Boolean).join(' · ')};
});
const sampleNote=perSample.map((row,j)=>(j?'참고 샘플 ':'기준 샘플 ')+row.text).join('\n');
const liteNames={hair:'미용실',nail:'네일샵',skin:'피부관리 · 에스테틱',cafe:'카페',food:'음식점',bakery:'베이커리',gym:'PT · 헬스장',pilates:'필라테스 · 요가',academy:'학원 · 교습소',flower:'꽃집',pet:'반려동물 미용',clean:'청소 · 홈케어',fix:'집수리 · 설비',stay:'펜션 · 민박',car:'세차 · 자동차 관리',barber:'바버샵',lash:'속눈썹 · 반영구',scalp:'두피 관리',massage:'마사지 · 체형관리',makeup:'메이크업 · 웨딩',pasta:'파스타 · 피자',sushi:'초밥 · 일식',grill:'고깃집 · 숯불구이',burger:'수제버거 · 분식',wine:'와인바 · 펍',cake:'케이크 · 디저트',golf:'골프 연습장',boxing:'복싱 · 격투기',dance:'댄스 학원',climb:'클라이밍 · 볼더링',craft:'공방 · 원데이 클래스',farm:'농장 · 체험 · 직거래',english:'영어 · 외국어',piano:'피아노 · 음악 학원',art:'미술 학원 · 화실',study:'스터디카페 · 독서실',laundry:'세탁소 · 옷수선',moving:'이사 · 용달',interior:'인테리어 · 시공',garage:'자동차 정비',realty:'공인중개사무소',tax:'세무 · 행정 · 법무',photo:'사진관 · 스튜디오',camp:'캠핑장 · 글램핑',vet:'동물병원',asian:'쌀국수 · 아시안 음식',salad:'샐러드 · 포케',brunch:'브런치 카페',teahouse:'찻집 · 다도',fruit:'과일가게 · 과일 선물',butcher:'정육점',grocery:'동네 슈퍼 · 식료품점',cocktail:'칵테일바 · 위스키바',bunsik:'분식 · 김밥',noodle:'국수 · 칼국수',gelato:'젤라또 · 아이스크림',ricecake:'떡집 · 답례떡',glasses:'안경점',shoefix:'구두 · 가방 수선',books:'서점 · 독립 책방',scent:'향수 · 향초 공방',pen:'문구점 · 손글씨 수업',clothes:'옷가게 · 편집숍',plant:'화분 · 식물 가게',watch:'시계 수리',jewel:'금은방 · 예물',record:'음반점 · 레코드',dental:'치과',clinic:'의원 · 내과',hanui:'한의원',physio:'재활 운동 · 체형 교정 운동',counsel:'심리상담',pharmacy:'약국',newborn:'산후도우미 · 아기 돌봄',homecare:'방문요양 · 어르신 돌봄',kids:'어린이집 · 놀이학교',coding:'코딩 학원',vocal:'보컬 · 실용음악',drive:'운전연수',yoga:'요가',swim:'수영장 · 수영 교실',surf:'서핑 · 해양 레저',taekwondo:'태권도장',tennis:'테니스장 · 테니스 강습',sign:'간판 · 사인물',print:'인쇄소 · 명함',truck:'용달 · 화물',aircon:'에어컨 청소 · 설치',lock:'열쇠 · 도어록',computer:'컴퓨터 수리',dogschool:'강아지 훈련 · 유치원',cathotel:'고양이 호텔',office:'공유오피스 · 작업실',wedding:'웨딩 플래너 · 스몰웨딩',gallery:'갤러리 · 전시',theater:'소극장 · 공연장',travel:'여행사 · 소규모 여행',law:'법률사무소 · 법무사',video:'영상 제작 · 촬영',tarot:'타로 · 사주'};
const liteKey=params.get('template'), liteNote=Object.hasOwn(liteNames,liteKey)?'LITE 템플릿 · '+liteNames[liteKey]+' · '+new URL('lite/'+liteKey+'/',document.baseURI).href:'';
function choosePlan(i,changed=false){
 const valid=!!plans[i];
 formPlan.value=valid?plans[i][1]:formPlan.options[0].text;
 const kind=document.querySelectorAll('input[name=type]')[valid?[1,0,0,2,3,1][i]:3];
 if(kind)kind.checked=true;
 const url=new URL(location.href);
 if(changed){
  if(quote&&url.searchParams.has('quote')&&valid)url.searchParams.set('plan',i+1);

  url.searchParams.set('interest',valid?i+1:0);
  history.replaceState(history.state,'',url);
 }
 const hasSamples=url.searchParams.has('sample')&&refs.length;
 const hasQuote=url.searchParams.has('quote')&&quote&&validCount;
 const selected=hasSamples?perSample[0].extras:options;
 const need=pageLabel(url.searchParams.get('need'));
 let note='';
 if(hasQuote||hasSamples){
  const index=valid?i:hasQuote?Number(url.searchParams.get('plan'))-1:plans.findIndex(p=>p[1]===refs[0][1]);
  if(plans[index]&&(hasQuote||!valid||plans[index][1]!==refs[0][1])){
   note=(valid?'선택 플랜 견적 · ':'상담 후 결정 · 이전 견적 참고 · ')+quoteText(index,hasQuote?count:0,selected);
  }
 }
 attach([valid&&i===LITE&&url.searchParams.has('template')?liteNote:'',hasSamples?sampleNote:'',need?'희망 '+need:'',note].filter(Boolean).join('\n'));
}
formPlan.addEventListener('change',()=>choosePlan(plans.findIndex(p=>p[1]===formPlan.value),true));
if(params.has('interest')||refs.length||quote){
 $('#moreFields').open=true;
 const id=params.has('interest')?Number(params.get('interest'))-1:refs.length?plans.findIndex(p=>p[1]===refs[0][1]):Number(params.get('plan'))-1;
 choosePlan(id);
 if(quote&&!params.has('plan')&&!refs.length&&!params.has('interest')){
  try{const q=JSON.parse(sessionStorage.getItem('oa-quote'));if(q?.note){choosePlan(plans.findIndex(p=>p[1]===q.plan));attach(q.note)}}catch{}
 }
}
radios('#bud-opt','bud',['10만원 미만','10만~20만원 미만','20만~50만원 미만','50만~100만원 미만','100만~200만원 미만','200만~300만원 미만','300만~500만원 미만','500만원 이상','상담 후 결정']);
}

/* reveal + count */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
 const sib=[...el.parentElement.children].filter(c=>c.classList.contains('rv'));const d=Math.min(sib.indexOf(el),6)*50;
 setTimeout(()=>el.classList.add('in'),d);
 el.querySelectorAll('[data-count]').forEach(c=>{const n=+c.dataset.count,t0=performance.now();const f=t=>{const p=Math.min((t-t0)/1300,1);c.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
}),{threshold:.1,rootMargin:'0px 0px -30px 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('[data-count]').forEach(c=>c.textContent=matchMedia('(prefers-reduced-motion:reduce)').matches?c.dataset.count:0);

const WEB3FORMS_KEY='28cf87ba-ac61-4dcc-834c-b04270101da9'; // web3forms.com Access Key
const FORM_ENDPOINT='https://formsubmit.co/ajax/dhdkssksl555@gmail.com';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mobileNumber(raw){
 const compact=raw.trim().replace(/[\s().-]/g,'').replace(/^\+820?10/,'010');
 if(!/^\+?\d{8,15}$/.test(compact))return '';
 if(!compact.startsWith('010'))return compact;
 return /^010\d{8}$/.test(compact)?compact.replace(/^(010)(\d{4})(\d{4})$/,'$1-$2-$3'):'';
}
function clearPhoneError(){
 $('#f-tel').removeAttribute('aria-invalid');
 $('#telError').textContent='';
}
$('#f-tel')?.addEventListener('input',clearPhoneError);
if($('#keepText')){
 const keep=$('#keepText'),msg=$('#f-msg'),status=$('#draftState'),discard=$('#discardText'),key='oa-contact-text';
 function draft(){
  try{
   if(keep.checked&&msg.value)sessionStorage.setItem(key,msg.value);
   else sessionStorage.removeItem(key);
   discard.hidden=!keep.checked;
   status.textContent=keep.checked?'문의 내용만 이 탭에 저장해요. 개인정보는 적지 마세요.':'임시 저장을 껐어요. 저장본은 남지 않아요.';
  }catch{status.textContent='이 브라우저에서 저장 상태를 확인할 수 없어요.'}
 }
 try{
  const text=sessionStorage.getItem(key);
  if(text&&!msg.value){msg.value=text;keep.checked=true;discard.hidden=false;status.textContent='이 탭에서 작성한 문의 내용을 복원했어요.'}
 }catch{}
 keep.onchange=draft;
 msg.addEventListener('input',()=>{if(keep.checked)draft()});
 discard.onclick=()=>{keep.checked=false;draft();keep.focus()};
 function progress(){
  const pending=[!$('#f-name').value.trim()&&'이름 또는 상호',!mobileNumber($('#f-tel').value)&&'연락처',$('#f-agree').checked?false:'개인정보 동의'].filter(Boolean);
  $('#formProgress').textContent=pending.length?'필수 '+(3-pending.length)+'/3 · 남은 항목 '+pending.join(', '):'필수 3/3 · 문의를 보낼 준비가 됐어요.';
 }
 $('#form').addEventListener('input',progress);
 $('#form').addEventListener('reset',()=>{keep.checked=false;draft();setTimeout(progress,0)});
 progress();
}
if($('#form'))$('#form').addEventListener('submit',async e=>{
 e.preventDefault();const ok=$('#ok'),btn=$('#f-send');ok.classList.add('show');
 if(btn.disabled)return;
 const nameField=$('#f-name'),phone=$('#f-tel'),n=nameField.value.trim(),t=mobileNumber(phone.value);
 ok.textContent='';
 clearPhoneError();
 if(!n){ok.textContent='이름 또는 상호를 입력해 주세요.';nameField.focus();return;}
 if(!t){
  ok.classList.remove('show');
  phone.setAttribute('aria-invalid','true');
  $('#telError').textContent='연락처는 숫자 8~15자리로 입력해 주세요. 010 번호는 11자리예요.';
  phone.focus();return;
 }
 phone.value=t;
 if(!$('#f-agree').checked){ok.textContent='개인정보 수집 및 이용에 동의해 주세요.';$('#f-agree').focus();return;}
 const typ=document.querySelector('input[name=type]:checked').value,bud=document.querySelector('input[name=bud]:checked').value,when=$('#f-when').value.trim()||'-',ref=$('#f-ref').value.trim()||'-',opt=$('#f-opt').value,msg=[attachedNote,$('#f-msg').value.trim()].filter(Boolean).join('\n')||'-';

 btn.disabled=true;btn.textContent='보내는 중…';ok.textContent='상담 신청을 보내고 있습니다…';
 try{
  const fields={'이름/상호':n,'연락처':t,'홈페이지 종류':typ,'예산':bud,'희망 일정':when,'참고 사이트':ref,'관심 플랜':opt,'문의 내용':msg},subj=`[오안나니] 새 견적 문의 - ${n}`;
  const r=WEB3FORMS_KEY
   ?await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
     body:JSON.stringify({access_key:WEB3FORMS_KEY,subject:subj,from_name:'오안나니 홈페이지',...fields})})
   :await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
     body:JSON.stringify({_subject:subj,_template:'table',...fields})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||String(d.success)!=='true')throw new Error(d.message||r.status);
  ok.innerHTML=`<b>${esc(n)}</b>님, 견적 문의가 접수되었습니다. <b>${esc(t)}</b>로 문자 드리겠습니다. 운영 시간에도 답변까지 1~2시간이 걸릴 수 있어요. 자정 이후 접수한 문의는 오전 7시부터 순서대로 답변드려요.`;
  $('#form').reset();
 }catch(err){
  ok.innerHTML=`전송하지 못했습니다. <a href="sms:01053084833"><b>문자로 문의하기</b></a>를 이용해 주세요.`;
 }finally{btn.disabled=false;btn.textContent='무료 견적 문의하기';}
});

document.querySelectorAll('.carePrint').forEach(btn=>btn.onclick=()=>{
 const doc=btn.closest('details'), copy=doc.cloneNode(true);
 copy.querySelector('button').remove();
 const box=document.createElement('div');box.id='carePaper';box.hidden=true;
 const title=document.createElement('h1');title.textContent='오안나니 | '+copy.querySelector('summary').textContent;
 copy.querySelector('summary').remove();box.append(title,...copy.childNodes);document.body.append(box);
 window.print();box.remove();
});
}
})();
