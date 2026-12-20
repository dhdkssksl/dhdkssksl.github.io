/* 오안나니 공통 스크립트 — 가격 데이터(plans, addons)를 바꾸면 이 파일 한 곳만 고치면 돼요. */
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

const samples=[
 ['starter','STARTER','오안나니 세라믹 스튜디오','공방 · 리빙 브랜드'],
 ['starter-space','STARTER','오안나니 스페이스','인테리어 · 공간 브랜딩'],
 ['starter-pilates','STARTER','오안나니 필라테스','필라테스 · 운동 스튜디오'],
 ['starter-hair','STARTER','오안나니 헤어','헤어 · 뷰티 살롱'],
 ['starter-cafe','STARTER','오안나니 스타터 카페','카페 · 베이커리'],
 ['starter-academy','STARTER','오안나니 스타터 아카데미','학원 · 교육'],
 ['business-clinic','BUSINESS','오안나니 메디컬','병원 · 의원'],
 ['business-advisory','BUSINESS','오안나니 어드바이저리','컨설팅 · 전문 서비스'],
 ['business','BUSINESS','오안나니 테크','제조 · B2B 기업'],
 ['business-stay','BUSINESS','오안나니 비즈니스 스테이','숙박 · 스테이'],
 ['business-motors','BUSINESS','오안나니 비즈니스 모터스','자동차 정비'],
 ['business-realty','BUSINESS','오안나니 비즈니스 리얼티','부동산 중개'],
 ['pro-ai','PROFESSIONAL','오안나니 AI 랩스','IT · AI 기업'],
 ['pro-architects','PROFESSIONAL','오안나니 아키텍츠','건축 · 인테리어'],
 ['pro-law','PROFESSIONAL','오안나니 법무법인','법무법인 · 전문직'],
 ['pro-arts','PROFESSIONAL','오안나니 아트센터','공연장 · 아트센터'],
 ['pro-bio','PROFESSIONAL','오안나니 바이오','바이오 · 제약'],
 ['pro-dining','PROFESSIONAL','오안나니 호텔 다이닝','호텔 · 다이닝'],
 ['shop','E-COMMERCE','오안나니 홈','리빙 쇼핑몰 · 9페이지'],
 ['market','E-COMMERCE','오안나니 마켓','신선식품 · 새벽배송 · 정기배송'],
 ['skin','E-COMMERCE','오안나니 스킨','스킨케어 · 피부 타입 테스트']
];
const tk=['39만원부터 제작','모바일 반응형 기본','네이버 · 구글 검색 등록 지원','수정 범위 사전 확정','랜딩페이지','기업 홈페이지','쇼핑몰'];
if($('#tick'))$('#tick').innerHTML=[...tk,...tk,...tk,...tk].map(x=>`<span>${x}</span><i></i>`).join('');

/* portfolio */
function refreshHours(now=new Date()){
 const active=(now.getUTCHours()+9)%24>=7;
 const badge=document.getElementById('hours');if(!badge)return;
 badge.classList.toggle('closed',!active);
 badge.querySelector('b').textContent=active?'문자 상담 · 답변까지 1~2시간 소요 가능':'문자 접수 · 07시부터 순차 답변';
}
refreshHours();setInterval(refreshHours,30000);document.addEventListener('visibilitychange',()=>refreshHours());
const works=[
 ['starter-cafe','카페 · 베이커리','STARTER','오안나니 스타터 카페','메뉴판 · 가격, 원두 소개, 영업시간 · 매장 위치 지도, 단체 주문 문의'],
 ['business-clinic','병원 · 의원','BUSINESS','오안나니 메디컬','진료과목 안내, 진료 시간, 3단계 온라인 예약, 오시는 길 지도'],
 ['pro-architects','건축 · 인테리어','PROFESSIONAL','오안나니 아키텍츠','시공 사례 갤러리, 프로젝트 필터 · 상세, 저널 게시판'],
 ['shop','리빙 쇼핑몰','E-COMMERCE','오안나니 홈','상품 목록 · 상세, 장바구니, 주문 · 결제 흐름, 관리자 페이지']
];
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
if($('#workl')){$('#workl').innerHTML=works.map(([d,ind,p,n,f])=>`<article class="wk rv"><a href="samples/${d}/"><div class="stage"><span class="own">자체 제작 샘플</span><div class="pc"><img src="samples/${d}/thumb.jpg" alt="${n} PC 화면" width="800" height="500" loading="lazy"></div><div class="ph"><img src="samples/${d}/m.jpg" alt="${n} 모바일 화면" width="300" height="600" loading="lazy"></div></div><div class="bd"><span class="ind">${ind}<b>${p} · ${({STARTER:39,BUSINESS:99,PROFESSIONAL:199,'E-COMMERCE':299})[p]}만원~</b></span><h3>${n}</h3><p>반응형 · ${f}</p><span class="go">사이트 직접 보기<i aria-hidden="true">→</i></span></div></a><a class="btn b-ln similar" href="contact.html?sample=${d}" data-plan="${p}" data-example="${d}">이런 사이트 의뢰하기</a></article>`).join('');
{const cnt={};samples.forEach(s=>cnt[s[1]]=(cnt[s[1]]||0)+1);
$('#workl').insertAdjacentHTML('beforeend',`<article class="wk wk-all rv"><a href="samples/"><span class="own">전체 샘플</span><div class="all-n"><b>${samples.length}</b><span>개의 자체 제작 샘플</span></div><p>업종과 플랜별로 더 많은 샘플을 직접 둘러보세요. PC와 모바일 화면 모두 확인할 수 있어요.</p><ul>${Object.entries(cnt).map(([k,v])=>`<li><span>${k}</span><b>${v}개</b></li>`).join('')}</ul><span class="go">샘플 전체 보기<i aria-hidden="true">→</i></span></a></article>`);}}

const steps=[
 ['상담 및 자료 전달',['주요 서비스와 고객층 확인','참고 사이트와 원하는 분위기 공유','필요한 자료와 기능 범위 안내']],
 ['키워드 · 구조 기획',['고객이 검색할 핵심 키워드 선정','페이지 · 정보 구조 기획','문의 전환 동선 설계']],
 ['디자인 · 개발',['PC · 태블릿 · 모바일 반응형','기본 수정 2~4회 · 쇼핑몰과 맞춤 개발은 협의','플랜별 예상 기간 3~30영업일']],
 ['검색엔진 등록',['네이버 · 구글 검색 도구 등록 지원','제목 · 설명 · 메타 정보 설정','사이트맵과 노출 상태 확인']]
];
if($('#steps'))$('#steps').innerHTML=steps.map(([t,l],i)=>`<article class="rv"><div class="dot">${i+1}</div><h3>${t}</h3>${ck(l)}</article>`).join('');

const plans=[
 ['01','STARTER','390,000','원~','가게나 브랜드를 한 페이지로 소개해요',['1페이지 랜딩페이지','기본 맞춤형 디자인','PC 및 모바일 반응형','기본 애니메이션','문의 버튼 연결','기본 SEO 설정','기본 수정 2회'],'개인사업자, 소상공인, 스타트업','','samples/#starter'],
 ['02','BUSINESS','990,000','원~','기업 소개부터 지도와 문의 접수까지 연결해요',['최대 5페이지','브랜드 맞춤형 디자인','PC 및 모바일 반응형','문의 양식 및 지도 연동','기본 SEO 설정','기본 애니메이션 및 인터랙션','기본 수정 3회'],'중소기업, 일반 기업, 전문 서비스 업체','hot','samples/#business'],
 ['03','PROFESSIONAL','1,990,000','원~','게시판과 콘텐츠를 직접 관리해요',['최대 10페이지','고급 맞춤형 UI/UX 디자인','고급 애니메이션 및 인터랙션','게시판 및 콘텐츠 관리 기능','관리자 기능','검색엔진 최적화 기본 작업','방문자 분석 도구 연동','기본 수정 4회'],'전문 기업, 브랜드, 성장 기업','','samples/#professional'],
 ['04','E-COMMERCE','2,990,000','원~','상품과 주문을 관리해요. 결제 연동 범위는 별도 협의해요',['쇼핑몰 UI/UX 디자인','상품 및 카테고리 관리','회원가입 및 로그인','장바구니 및 주문 기능','실제 결제 연동 범위 협의','관리자 페이지','반응형 쇼핑몰','기본 SEO 설정','기본 수정 협의'],'온라인 브랜드, 쇼핑몰, 유통 및 판매 기업','','samples/#e-commerce'],
 ['05','ENTERPRISE','별도 견적','','사내 시스템과 외부 서비스를 연결해요',['프로젝트 맞춤 기획 및 설계','대규모 웹사이트 개발','데이터베이스 구축 및 연동','외부 API 연동','다국어 웹사이트','맞춤형 관리자 시스템','보안 및 성능 최적화','프로젝트별 기술 지원','기본 수정 협의'],'중견기업, 대기업, 기관 및 대규모 프로젝트','']
];

const days={STARTER:'3~7영업일',BUSINESS:'7~14영업일',PROFESSIONAL:'14~21영업일',ENTERPRISE:'별도 협의','E-COMMERCE':'20~30영업일'};
const inds={STARTER:'카페 · 공방 · 1인 샵 · 개인 브랜드',BUSINESS:'병원 · 학원 · 매장 · 중소기업',PROFESSIONAL:'건축 · IT · 브랜드 · 성장 기업',ENTERPRISE:'중견기업 · 기관 · 대규모 프로젝트','E-COMMERCE':'온라인 브랜드 · 쇼핑몰 · 유통'};
if($('#plans'))$('#plans').innerHTML=plans.map(([no,n,a,u,d,f,w,c,sp])=>`<article class="plan ${c} rv">${c==='hot'?'<span class="tag">기업·매장 추천</span>':''}<span class="no">${no}</span><h3>${n}</h3><p class="amt">${a}<small>${u}</small></p><p class="ds">${d}</p><div class="quickFacts"><b>${["1페이지","최대 5페이지","최대 10페이지","페이지 수 협의","페이지 수 협의"][Number(no)-1]}</b> · ${days[n]}<br>${f[f.length-1]}</div>${ck(f.slice(Number(no)<4?1:0,-1))}<p class="for"><b>추천 업종</b>${inds[n]}</p><div class="meta"><span><b>오픈 후</b>30일 무상 지원</span><span><b>도메인 · 호스팅</b>별도</span></div><a class="btn ${c==='hot'?'b-or':'b-ln'}" href="${document.getElementById('estimate')?'#quoteStart':'pricing.html?plan='+no+'#quoteStart'}" data-quote="${no}" aria-label="${n} 견적 계산하기">내 견적 계산하기</a>${sp?`<a class="smp" href="${sp}">샘플 사이트 보기</a>`:''}</article>`).join('');
/* comparison table */
const cmpRows=[["시작 가격",["39만원~","99만원~","199만원~","299만원~","별도 견적"]],["추천 대상",["간단한 홍보","기업 · 매장","전문 · 성장 기업","온라인 판매","대규모 · 맞춤 개발"]],["페이지 수",["1페이지","최대 5페이지","최대 10페이지","협의","협의"]],["모바일 반응형",[1,1,1,1,1]],["검색 등록 지원",[1,1,1,1,1]],["문의 양식",["문의 버튼","✓","✓","✓","✓"]],["지도 연동",[0,1,1,"선택",1]],["게시판 · 관리자",[0,0,1,1,1]],["회원 · 장바구니 · 결제",[0,0,0,"연동 협의","선택"]],["방문자 분석 연동",[0,0,1,"선택",1]],["예상 제작 기간",["3~7영업일","7~14영업일","14~21영업일","20~30영업일","별도 협의"]],["기본 수정",["2회","3회","4회","협의","협의"]],["오픈 후 무상 지원",["30일","30일","30일","30일","30일"]],["도메인 · 호스팅",["별도","별도","별도","별도","별도"]]];
const cell=v=>v===1?'<td class="y">✓</td>':v===0?'<td class="n">추가 가능</td>':`<td>${v}</td>`;
if($('#cmp'))$('#cmp').innerHTML=`<table><caption style="position:absolute;left:-9999px">플랜별 비교표</caption><thead><tr><th scope="col">항목</th>${plans.map(p=>`<th scope="col"${p[7]==='hot'?' class="hot"':''}>${p[1]}</th>`).join('')}</tr></thead><tbody>${cmpRows.map(([k,v])=>`<tr><th scope="row">${k}</th>${v.map(cell).join('')}</tr>`).join('')}</tbody></table>`;
const cb=$('#cmpbtn'),cm=$('#cmp');if(cb)cb.addEventListener('click',()=>{const o=cm.hidden;cm.hidden=!o;cb.setAttribute('aria-expanded',o);cb.textContent=o?'비교표 접기 ↑':'전체 플랜 비교표 보기 ↓';});
const addons=[['추가 페이지','페이지 1개','100,000원~'],['고급 애니메이션','스크롤 인터랙션','200,000원~'],['다국어 지원','언어 전환','300,000원~'],['예약 시스템','날짜 · 시간 예약','500,000원~'],['회원가입 및 로그인','회원 관리','300,000원~'],['관리자 페이지','콘텐츠 직접 관리','500,000원~'],['외부 API 연동','결제 · 외부 서비스','별도 견적'],['로고 및 브랜드 디자인','로고 · 컬러 가이드','200,000원~']];
if($('#opts'))$('#opts').innerHTML=addons.map(([a,s,b])=>`<div><span style="margin:0;color:var(--ink);font-size:14.5px">${a}<span>${s}</span></span><b>${b}</b></div>`).join('');
if($('#care'))$('#care').innerHTML=[['Basic Care','월 50,000원',['기본 상태 점검','오류 확인','콘텐츠 수정 월 1회']],['Standard Care','월 100,000원',['정기 점검','텍스트 · 이미지 수정 월 3회','업데이트 · 백업 확인']],['Premium Care','월 200,000원',['정기 점검 · 백업 관리','콘텐츠 수정 월 5회','성능 점검','우선 기술 지원']]].map(([t,p,l])=>`<div><p class="t">${t}<span>${p}</span></p>${ck(l)}</div>`).join('');
if($('#policy'))$('#policy').innerHTML=['최종 제작 비용은 요구사항과 기능에 따라 달라질 수 있습니다.','도메인, 호스팅, 유료 플러그인 및 외부 서비스 비용은 별도입니다.','기본 수정 횟수를 초과하는 변경 및 추가 개발은 별도 비용이 발생합니다.','제작 기간은 자료 전달 및 기획 확정 후 영업일 기준이며, 피드백 지연이나 추가 요청 시 달라질 수 있습니다.','현재 계좌이체만 가능하며 카드 결제는 지원하지 않습니다. 입금 계좌는 계약 체결 후 개별 안내합니다.','결제는 계약금 50%(계약 시), 중도금 30%(디자인 시안 확정 후), 잔금 20%(최종 검수 후)입니다.','오픈 후 30일간 무상 지원(간단한 문구 · 이미지 수정 최대 3회, 제작상 오류는 무상 수정)을 제공합니다.','착수 전 취소는 전액 환불, 착수 후에는 완료된 작업 비용을 차감하고 관련 법령에 따라 환불합니다.','검색 등록은 지원하지만 검색 순위와 AI 답변 인용은 보장하지 않습니다.'].map(x=>`<li>${x}</li>`).join('');

const goal=$('#goal'), money=n=>n.toLocaleString('ko-KR')+'원', asNum=v=>Number(v.replace(/\D/g,'')), formPlan=$('#f-opt');
let estimateNote='',attachedNote='';
let pages=0;
const selectedExtras=new Set();
function calculate(){
 const i=goal.selectedIndex, [,name,fee]=plans[i],base=asNum(fee), chosen=[...$('#extraList').querySelectorAll('input:checked')].map(el=>el.value==='0'?['추가 페이지 '+pages+'개','',money(pages*asNum(addons[0][2]))+'~']:addons[Number(el.value)]);
 const extra=chosen.reduce((sum,item)=>sum+asNum(item[2]),0),total=base+extra,unknown=chosen.some(item=>!asNum(item[2]));
 const line=(l,r)=>`<div class="billrow">${l}<b>${r}</b></div>`;
 const split=['계약 시 50%','시안 확정 후 30%','최종 검수 후 20%'].map((l,k)=>line(l,money(total*[.5,.3,.2][k]))).join('');
 const amount=base?money(total)+'~':'별도 견적';
 $('#miniBill').innerHTML=base?'<span>견적 내역 ↓</span><b>'+amount+(unknown?' + 별도 비용':'')+'</b>':'';
 $('#summaryBill').innerHTML=line(name,base?money(base)+'~':'별도 견적')+(base?chosen.map(item=>line(item[0],item[2])).join(''):'')+`<p>${unknown?'외부 API 연동 비용 제외 · ':''}예상 총액</p><strong>${amount}</strong>`+(base?'<p>계좌이체 · 예상 분할 금액</p>'+split:'<p>상담 후 금액과 일정을 안내해요.</p>')+line('기본 제작 기간',days[name]);
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#summaryBill strong').animate?.([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
 estimateNote=`${name} · ${chosen.map(item=>item[0]).join(', ')||'기본 구성'} · 예상 ${amount}${unknown?' (API 비용 별도)':''}`;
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
 const i=goal.selectedIndex, [,name,, ,desc]=plans[i];
 $('#suggest').innerHTML=`<b style="color:var(--or)">${name} 추천</b><p>${desc}</p>`;
 $('#extras').hidden=i===4;
 $('#extraList').innerHTML=i===4?'':addons.map(([title,,price],k)=>{
 const included=(i===2&&[1,5].includes(k))||(i===3&&[4,5].includes(k));
 const checked=!included&&(k===0?pages>0:selectedExtras.has(k));
 return `<label><input type="checkbox" value="${k}" ${included?'disabled':checked?'checked':''}><span>${title}<em>${addons[k][1]}</em></span><small>${included?'기본 포함':price}</small></label>`+(k===0?`<div class="qty"><button type="button" data-step="-1" aria-label="추가 페이지 줄이기">−</button><output></output><button type="button" data-step="1" aria-label="추가 페이지 늘리기">+</button></div>`:'');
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
$('#clearQuote').onclick=()=>{pages=0;selectedExtras.clear();goal.selectedIndex=0;recommend()};
document.querySelectorAll('[data-quote]').forEach(a=>a.onclick=()=>{goal.selectedIndex=Number(a.dataset.quote)-1;recommend()});
{const qp=Number(new URLSearchParams(location.search).get('plan'));if(qp>=1&&qp<=plans.length)goal.selectedIndex=qp-1;}
$('#useBill').addEventListener('click',()=>{try{sessionStorage.setItem('oa-quote',JSON.stringify({plan:$('#useBill').dataset.plan,note:estimateNote}))}catch(e){}});
recommend();
}
if($('#form')){
document.getElementById('f-ref').addEventListener('invalid',()=>document.getElementById('moreFields').open=true);
function attach(note){
 attachedNote=note;const box=$('#attached');box.textContent=note;
 if(note){const btn=document.createElement('button');btn.type='button';btn.textContent='선택 내역 삭제';btn.onclick=()=>attach('');box.append(btn)}
}
formPlan.addEventListener('change',()=>attach(''));
$('#form').addEventListener('reset',()=>attach(''));
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-plan]');if(!a)return;
 formPlan.value=a.dataset.plan;
 document.querySelector('#moreFields').open=true;
 const example=a.dataset.example;
 attach(example?'참고 샘플 · '+new URL('samples/'+example+'/',document.baseURI).href:a.id==='useBill'?estimateNote:'');
 const kind=document.querySelectorAll('input[name=type]')[[1,0,0,2,3][plans.findIndex(p=>p[1]===formPlan.value)]];
 if(kind)kind.checked=true;
});

}

const qa=[
 ['처음이라 자료나 사진이 부족해도 되나요?','업종과 원하는 분위기부터 알려주세요. 필요한 자료를 정리해 드리고, 사진이 부족하면 상업적으로 사용 가능한 이미지도 제안해요.'],
 ['샘플의 예약과 결제도 그대로 사용할 수 있나요?','샘플은 화면과 이용 흐름을 보여주는 데모예요. 실제 예약 접수, 회원 인증, 결제대행사(PG) 연동과 관리자 기능은 계약 전 구현 범위와 추가 비용 여부를 확인해요.'],

 ['수정은 몇 번까지 가능한가요?','플랜에 따라 기본 수정 2~4회가 포함됩니다(STARTER 2회, BUSINESS 3회, PROFESSIONAL 4회). 쇼핑몰과 맞춤 개발의 수정 횟수는 계약 전에 협의해요. 기본 수정 횟수를 넘는 변경이나 추가 개발은 별도 비용이 발생합니다.'],
 ['랜딩페이지와 기업 홈페이지는 무엇이 다른가요?','랜딩페이지(STARTER)는 한 페이지에 소개와 문의를 담아 한 가지 행동에 집중합니다. 기업 홈페이지(BUSINESS 이상)는 회사소개, 서비스, 실적, 문의처럼 여러 페이지로 나눠 정보를 깊이 있게 전합니다.'],
 ['문의폼이나 게시판도 추가할 수 있나요?','가능합니다. 추가 페이지, 예약 시스템, 회원가입·로그인, 관리자 페이지, 다국어 등을 추가 서비스로 더할 수 있습니다. 비용은 <a href="pricing.html" style="text-decoration:underline">가격·계약 안내</a>에서 확인하세요.'],
 ['도메인과 호스팅도 포함되나요?','도메인, 호스팅, 유료 플러그인 및 외부 서비스 비용은 제작비와 별도입니다. 기존 도메인과 호스팅은 연결 가능 여부를 먼저 확인하고, 필요한 경우 운영 규모에 맞는 상품을 안내해 드려요.'],
 ['제작 기간은 얼마나 걸리나요?','자료 전달과 기획 확정 이후 영업일 기준으로 STARTER 3~7일, BUSINESS 7~14일, PROFESSIONAL 14~21일, E-COMMERCE 20~30일 정도 걸려요. ENTERPRISE는 별도 협의합니다. 피드백이 늦어지거나 추가 요청이 생기면 기간이 달라질 수 있어요.'],
 ['결제와 환불은 어떻게 되나요?','현재 계좌이체만 가능하며 카드 결제는 지원하지 않아요. 입금 계좌는 계약 체결 후 개별 안내해요. 계약금 50%(계약 체결 시), 중도금 30%(디자인 시안 확정 후), 잔금 20%(최종 검수 완료 후)로 나눠 결제해요. 작업 착수 전 취소는 전액 환불하고, 착수 후에는 실제 완료된 작업 비용을 차감한 뒤 관련 법령에 따라 환불합니다.'],
 ['오픈 후에 고칠 게 생기면요?','오픈 후 30일간 무상으로 지원해요. 오탈자 · 간단한 문구 수정과 기존 이미지 교체는 최대 3회, 모바일 화면 오류나 제작 과정에서 생긴 기능 오류는 횟수와 관계없이 무상으로 고칩니다. 새 페이지나 기능 추가는 별도 견적이에요.'],
 ['구글과 네이버에 검색되나요?','검색될 수 있습니다. 다만 검색 순위는 보장할 수 없습니다. 페이지 제목·설명·본문 구조를 정리하고 네이버 서치어드바이저와 구글 서치콘솔 등록을 지원해 검색에 필요한 기본을 갖춥니다.'],
 ['상담은 어떻게 하나요?','상담은 문자로만 가능해요. 매일 07시부터 24시까지 010-5308-4833으로 문자 주세요. 운영 시간에도 답변까지 1~2시간이 걸릴 수 있어요. 자정 이후 접수한 문의는 오전 7시부터 순서대로 답변드려요.']
];
if($('#qa'))$('#qa').innerHTML=qa.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

if($('#form')){
const radios=(id,name,l)=>{$(id).innerHTML=l.map((k,i)=>`<label><input type="radio" name="${name}" value="${k}"${i===l.length-1?' checked':''}><span>${k}</span></label>`).join('');};
radios('#type-opt','type',['기업 홈페이지','랜딩페이지','쇼핑몰','기타 · 상담 후 결정']);
const requestedSample=samples.find(s=>s[0]===new URLSearchParams(location.search).get('sample'));
if(requestedSample){
 formPlan.value=requestedSample[1];document.querySelector('#moreFields').open=true;
 attach('참고 샘플 · '+new URL('samples/'+requestedSample[0]+'/',document.baseURI).href);
 document.querySelectorAll('input[name=type]')[({STARTER:1,BUSINESS:0,PROFESSIONAL:0,'E-COMMERCE':2})[requestedSample[1]]].checked=true;
}
try{const q=new URLSearchParams(location.search).has('quote')&&JSON.parse(sessionStorage.getItem('oa-quote')||'null');
 if(q&&q.note){formPlan.value=q.plan;document.querySelector('#moreFields').open=true;attach(q.note);const k=document.querySelectorAll('input[name=type]')[[1,0,0,2,3][plans.findIndex(p=>p[1]===q.plan)]];if(k)k.checked=true}}catch(e){}
radios('#bud-opt','bud',['50만원 이하','50~100만원','100~200만원','200~300만원','300~500만원','500만원 이상','상담 후 결정']);
}

/* reveal + count */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
 const sib=[...el.parentElement.children].filter(c=>c.classList.contains('rv'));const d=Math.min(sib.indexOf(el),6)*50;
 setTimeout(()=>el.classList.add('in'),d);
 el.querySelectorAll('[data-count]').forEach(c=>{const n=+c.dataset.count,t0=performance.now();const f=t=>{const p=Math.min((t-t0)/1300,1);c.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
}),{threshold:.1,rootMargin:'0px 0px -30px 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
if(matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('[data-count]').forEach(c=>c.textContent=c.dataset.count);

const WEB3FORMS_KEY='28cf87ba-ac61-4dcc-834c-b04270101da9'; // web3forms.com Access Key
const FORM_ENDPOINT='https://formsubmit.co/ajax/dhdkssksl555@gmail.com';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if($('#form'))$('#form').addEventListener('submit',async e=>{
 e.preventDefault();const ok=$('#ok'),btn=$('#f-send');ok.classList.add('show');
 const n=$('#f-name').value.trim(),t=$('#f-tel').value.trim();
 if(!n||!t){ok.textContent='이름과 연락처를 입력해 주세요.';return;}
 if(!$('#f-agree').checked){ok.textContent='개인정보 수집 및 이용에 동의해 주세요.';return;}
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
