(()=>{
 const $=id=>document.getElementById(id);
 const {plans,days,addons}=window.OA_CONTENT;
 const grid=$('rateGrid'), goal=$('goal');
 const types=['한 페이지 홍보','기업·매장 추천','콘텐츠 운영','온라인 쇼핑몰','맞춤 개발','템플릿으로 빠르게'];
 const limits=['1페이지','최대 5페이지','최대 10페이지','페이지 수 협의','페이지 수 협의','1페이지'];
 const features=['소개·지도·문의','예약·다국어 포함','회원·외부 API 포함','상품·재고·결제','사내 시스템 연동','업종별 템플릿 100종']
 , order=[5,0,1,2,3,4], planAt=()=>Number(goal.value), setPlan=i=>{goal.value=String(i)};
 const amount=p=>p[3]?Number(p[2].replace(/,/g,''))/10000+'만원~':p[2];
 grid.innerHTML=order.map(i=>[plans[i],i]).map(([p,i])=>`<article><a href="#quoteStart" data-p="${i}"><span>${types[i]}<small>${p[1]}</small></span><b>${amount(p)}</b><div>${limits[i]} · ${days[p[1]]}<br>${features[i]}<br>${p[5].at(-1)}</div><strong>견적 계산 →</strong></a>${p[8]?'<a class="rateSample" href="'+p[8]+'">'+(i===5?'템플릿':'샘플')+' 보기 ↗</a>':''}</article>`).join('');
 grid.onclick=e=>{
  const a=e.target.closest('[data-p]');
  if(a){setPlan(Number(a.dataset.p));goal.onchange()}
 };
 const load=detail=>grid.dispatchEvent(new CustomEvent('loadquote',{detail}));
 for(const [title,path,i,extra] of [['카페 소개','starter-cafe',0],['네일숍 + 예약','starter-nail',0,3],['치과 안내','business-dental',1],['법률 사무소','pro-law',2],['의류 쇼핑몰','shop-mono',3]]){
  const row=document.createElement('div');
  const price=(parseInt(plans[i][2].replace(/,/g,''))+(extra?parseInt(addons[extra][2].replace(/,/g,'')):0))/10000;
  row.innerHTML=`<a href="samples/${path}/">${title} ↗</a><a href="#quoteStart">${price}만원~ 계산 →</a>`;
  row.lastChild.onclick=()=>load('plan='+(i+1)+'&extras='+(extra||''));
  $('rateExamples').append(row);
 }
 const query=()=>new URL($('useBill').href).search;
 const key='oa.price.v1', last=$('lastRate');
 let saved;
 try{saved=localStorage.getItem(key)}catch{}
 if(saved && /^\?quote=1&plan=[1-6]&pages=\d+&extras=[0-9%Cc,]*$/.test(saved)){
  last.hidden=false;
  last.onclick=()=>{load(saved);location.hash='quoteStart';last.hidden=true};
 }
 function schedule(){
  const date=$('readyDate').valueAsDate;
  const range=days[plans[planAt()][1]].match(/\d+/g);
  const end=n=>{
   const d=new Date(date);
   while(n>0){d.setUTCDate(d.getUTCDate()+1);if(d.getUTCDay()%6)n--}
   return d.toLocaleDateString('ko-KR',{timeZone:'UTC'});
  };
  $('dateRange').textContent=!date?'':range?range.map(end).join(' ~ '):'일정 별도 협의';
 }
 $('readyDate').oninput=schedule;
 $('shareRate').onclick=async()=>{
  const url=location.origin+location.pathname+query()+'#quoteStart';
  try{await navigator.clipboard.writeText(url);$('shareRate').textContent='링크 복사 완료 ✓'}
  catch{prompt('견적 링크를 복사해 주세요',url)}
 };
 function reflect(){
  grid.querySelectorAll('article').forEach(el=>el.firstChild.setAttribute('aria-current',String(Number(el.firstChild.dataset.p)===planAt())));
  $('shareRate').textContent='견적 링크 복사';
  schedule();
  const sample=plans[planAt()][8];
  if(sample&&!$('suggest').querySelector('a'))$('suggest').insertAdjacentHTML('beforeend','<a href="'+sample+'">이 플랜 '+(planAt()===5?'템플릿':'샘플')+' 보기 ↗</a>');
 }
 reflect();
 new MutationObserver(()=>{
  reflect();
  try{localStorage.setItem(key,query())}catch{}
 }).observe($('summaryBill'),{childList:true});
 $('clearQuote').addEventListener('click',()=>{
  $('readyDate').value='';last.hidden=true;
  history.replaceState(null,'',location.pathname+'#quoteStart');
  queueMicrotask(()=>{try{localStorage.removeItem(key)}catch{}});
 });
 function reveal(){
  const el=$(location.hash.slice(1));
  if(!el)return;
  const fold=el.closest('.rateFold');
  if(fold){fold.open=true;el.scrollIntoView()}
 }
 addEventListener('hashchange',reveal);reveal();
})();
