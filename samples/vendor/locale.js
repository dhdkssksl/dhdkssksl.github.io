/* Static sample copy only. Never send user input to a translation provider. */
(()=>{
 const root=document.documentElement, site=location.pathname.split('/')[2];
 if(!site||document.querySelector('link[hreflang="en"]')||window.oaSelector)return;
 window.oaSelector=true;
 const key='oa.language.'+site,allowed=['ko','en','ja','zh'];
 let lang=new URLSearchParams(location.search).get('lang');
 try{lang=lang||sessionStorage.getItem(key)}catch{}
 if(!allowed.includes(lang))lang='ko';
 try{sessionStorage.setItem(key,lang)}catch{}
 const css=document.createElement('style');
 css.textContent=`
 #oaLocale{position:absolute;inset:clamp(115px,19vh,188px) 0 auto auto;z-index:65;background:#17181af2;color:white;border:1px solid #fff5;border-right:none;border-radius:20px 0 0 20px;box-shadow:0 3px 15px #0002;display:flex;align-items:center;gap:5px;font:600 12px/1 system-ui;padding:0 9px 0 11px;height:40px;letter-spacing:.04em}
 #oaLocale:focus-within{outline:3px solid #409aff}
 #oaLocale select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;padding:0;margin:0}
 html.oaIntl body :is(p,li,h1,h2,h3,h4,button,a,td,th,label,dd,dt,span){overflow-wrap:anywhere;word-break:normal}
 html.oaIntl .qna summary{flex-wrap:wrap;word-break:normal;overflow-wrap:anywhere}
 html.oaIntl .qz-in>*,html.oaIntl .qz-opts>*,html.oaIntl .qz-opts small{min-width:0;white-space:normal;overflow-wrap:anywhere}
 @media(max-width:600px){html.oaIntl .qz-opts{grid-template-columns:minmax(0,1fr)}html.oaIntl .qna summary small{flex-basis:85%}}
 html.oaIntl .acc-box,html.oaIntl .af,html.oaIntl .af input{min-width:0;max-width:100%}
 html.oaIntl .af-row,html.oaIntl .rv-list li>div{flex-wrap:wrap}
 html.oaIntl .pd-tabs .wrap{gap:10px;justify-content:space-around;overflow-x:auto}
 html.oaIntl .pd-tabs a{padding-inline:3px;font-size:13px}
 html.oaIntl .acc-wrap{grid-template-columns:repeat(2,minmax(0,1fr))}
 @media(max-width:960px){html.oaIntl .acc-wrap{grid-template-columns:minmax(0,1fr)}html.oaIntl .tabs.big button{margin-right:14px}}
 html.oaIntl .sample{max-width:100%;white-space:normal;line-height:1.35}
 html.oaIntl .sample[role=note]{flex-wrap:wrap}
 html.oaIntl .sample a{white-space:nowrap}
 @media(max-width:800px){html.oaIntl .sample .s-t{display:none!important}html.oaIntl .sample{font-size:11px!important;gap:6px}}
 `;
 document.head.append(css);
 const el=document.createElement('label');el.id='oaLocale';el.translate=false;
 el.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>'+lang.toUpperCase()+' ▾<select aria-label="언어 / Language / 言語 / 语言"><option value="ko">한국어</option><option value="en">English</option><option value="ja">日本語</option><option value="zh">简体中文</option></select>';
 document.body.append(el);
 const select=el.querySelector('select');select.value=lang;
 select.onchange=()=>{try{sessionStorage.setItem(key,select.value)}catch{}let u=new URL(location.href);u.searchParams.set('lang',select.value);location.assign(u)};
 if(lang==='ko'){window.oaReady=true;return}
 const hits=/[가-힣]/, attrs=['alt','placeholder','aria-label','title','aria-description'];
 fetch('../vendor/locales/'+site+'.json').then(r=>r.json()).then(table=>{
  const j=allowed.indexOf(lang)-1;
  const dict=new Map(Object.entries(table).map(([k,v])=>[k,v[j]]));
  const common={
   '출고 예정':['dispatch scheduled','発送予定','预计发货'],
   '다음 영업일':['Next business day','翌営業日','下一个工作日'],
   '수량 줄이기':['Decrease quantity','数量を減らす','减少数量'],
   '수량 늘리기':['Increase quantity','数量を増やす','增加数量'],
   '장바구니 보기':['View cart','カートを見る','查看购物车'],
   '장바구니에 담았어요':['Added to cart','カートに追加しました','已加入购物车'],
   '주문 취소':['Cancel order','注文をキャンセル','取消订单'],
   '로그인 상태가 바뀌었어요':['Sign-in status changed','ログイン状態が変わりました','登录状态已更改'],
   '삭제':['Remove','削除','删除'],'건':[' entries','件','条'],'명':[' people','名','人']
  };
  for(const [k,v] of Object.entries(common))dict.set(k,v[j]);
  const tr=s=>{
   if(!s||!hits.test(s))return s;
   const k=s.trim().replace(/\s+/g,' ');
   if(k.endsWith('출고 예정 · 5만원 이상 무료배송 (예시)')){
    const today=k.startsWith('오늘');
    return [(today?'Ships today':'Ships next business day')+' · Free shipping from KRW 50,000 (demo)',(today?'本日':'翌営業日')+'発送予定 · 50,000ウォン以上で送料無料（例）',(today?'今天':'下一工作日')+'发货 · 满50,000韩元免运费（示例）'][j]
   }
   const text=dict.get(k)||k
    .replace(/아침 7시 전/g,['before 7 AM','朝7時まで','早上7点前'][j])
    .replace(/(\d+)년 이상/g,(_,n)=>n+['+ years','年以上','年以上'][j])
    .replace(/([월화수목금토일])요일/g,(_,day)=>[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],'月火水木金土日'.split('').map(v=>v+'曜日'),'一二三四五六日'.split('').map(v=>'星期'+v)][j]['월화수목금토일'.indexOf(day)])
    .replace(/([\d,]+)만원/g,(_,n)=>(+n.replaceAll(',','')*10000).toLocaleString('en')+[' KRW','ウォン','韩元'][j])
    .replace(/([\d,]+)원/g,(_,n)=>n+[' KRW','ウォン','韩元'][j]).replace(/[가-힣]+(?: [가-힣]+)*/g,t=>dict.get(t)||t.split(' ').map(w=>dict.get(w)||w).join(' '));
   return s.replace(s.trim(),()=>text);
  };
  const skip='script,style,noscript,textarea,[translate=no],[contenteditable=true]';
  const text=n=>{
   const e=n.parentElement;
   if(!e||!hits.test(n.data)||e.closest(skip))return;
   if(e.tagName==='OPTION'&&!e.hasAttribute('value'))e.value=e.value;
   const v=tr(n.data);
   if(v!==n.data)n.data=v;
  };
  function attr(e,k){const v=e.getAttribute(k),t=tr(v);if(t!==v)e.setAttribute(k,t)}
  function scan(e){
   if(e.nodeType===3)return text(e);
   if(e.nodeType!==1||e.closest(skip))return;
   const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode())text(w.currentNode);
   for(const a of [e,...e.querySelectorAll('[alt],[placeholder],[aria-label],[title],[aria-description]')])for(const k of attrs)if(a.hasAttribute(k))attr(a,k)
  }
  root.lang=lang==='zh'?'zh-Hans':lang;root.classList.add('oaIntl');
  document.title=tr(document.title);
  scan(document.body);
  new MutationObserver(ms=>{for(const m of ms){
   if(m.type==='attributes')attr(m.target,m.attributeName);
   else if(m.type==='characterData')text(m.target);
   else m.addedNodes.forEach(scan)
  }}).observe(document.body,{childList:true,subtree:true,characterData:true,attributeFilter:attrs});
  window.oaReady=true;requestAnimationFrame(()=>window.ScrollTrigger?.refresh())
 }).catch(()=>{el.firstChild.after('KO · ');select.value='ko';console.warn('Sample translations unavailable')})
})();
