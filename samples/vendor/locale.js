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
 .sample #oaLocale{position:relative;inset:auto;display:inline-flex;vertical-align:middle;height:34px;flex:none;white-space:nowrap;border:1px solid #ffffff60;border-radius:20px;padding:0 9px;margin-left:8px;background:#131416;color:white;box-shadow:none}
 .sample:has(#oaLocale){white-space:normal!important;flex-wrap:wrap;align-items:center}
 @media(max-width:760px){
  .sample:has(#oaLocale){text-align:center;line-height:1.5;max-width:100%;padding-block:5px!important}
  .sample #oaLocale{font-size:11px;margin-left:4px;padding:0 7px}
  .sample:has(#oaLocale)>a{font-size:11px;margin-left:4px!important}
  .sample[role=note]:has(#oaLocale)>b{display:none}
  .sample[role=note]:has(#oaLocale){gap:5px}
  .sample[role=note]:has(#oaLocale)>span{display:none}
  .sample:not([role=note]):has(#oaLocale) .s-t{display:none!important}
  .sample:not([role=note]):has(#oaLocale) .s-m{display:inline!important}
 }
 html.oaIntl :is(.cta,.look-sum){flex-wrap:wrap}
 html.oaIntl .btn{white-space:normal;text-align:center;line-height:1.35;min-height:44px;height:auto;padding-block:12px}
 html.oaIntl .btn span{white-space:normal}
 html.oaIntl .gnb a{white-space:normal;line-height:1.25;text-align:center}
 html.oaIntl .look-sum .btn span{color:inherit}
 @media(max-width:600px){
  html.oaIntl header .logo,html.oaIntl header .logo :is(b,span){white-space:normal;line-height:1.1}
  html.oaIntl header .logo b{font-size:14px!important}
  html.oaIntl header .nav .btn{max-width:33vw;padding:6px 8px!important;font-size:12px}
  html.oaIntl .look-sum .btn{flex:1 0 100%}
  html.oaIntl .cta>.btn{flex:1 0 100%;width:100%}
 }
 #oaLocale:focus-within{outline:3px solid #409aff}
 #oaLocale select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;padding:0;margin:0}
 #oaLocale select,#oaLocale option{color:#15181d;background-color:#fff}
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
 const banner=document.querySelector('.sample');
 if(banner&&getComputedStyle(banner).display!=='none'){
  const close=banner.querySelector('button');
  banner.insertBefore(el,close);
  close?.addEventListener('click',()=>{
   const foot=document.querySelector('footer')||document.body;
   el.style.cssText='position:relative;inset:auto;display:inline-flex;margin:12px 20px;border-radius:20px';
   foot.prepend(el);
  },{once:true});
 }else document.body.append(el);
 const select=el.querySelector('select');select.value=lang;
 select.onchange=()=>{try{sessionStorage.setItem(key,select.value)}catch{}let u=new URL(location.href);u.searchParams.set('lang',select.value);location.assign(u)};
 if(lang==='ko'){window.oaReady=true;return}
 const hits=/[가-힣]/, attrs=['alt','placeholder','aria-label','title','aria-description'];
 fetch('../vendor/locales/'+site+'.json?v=20261230a').then(r=>r.json()).then(table=>{
  const j=allowed.indexOf(lang)-1;
  const dict=new Map(Object.entries(table).map(([k,v])=>[k,v[j]]));
  const common={
   '오안나니에 제작 문의':['Contact Oannani','制作のお問い合わせ','联系 Oannani'],
   '진료 예약':['Book a visit','診療予約','预约就诊'],
   '진료 예약하기 →':['Book a visit →','診療予約 →','预约就诊 →'],
   '진료과목 보기':['Specialties','診療科目','诊疗科目'],
   '로그인 상태 유지':['Stay signed in','ログイン状態を保持','保持登录'],
   '비밀번호 찾기':['Forgot password?','パスワード再設定','找回密码'],
   '레벨 테스트 신청':['Level test','レベル診断','水平测试'],
   '오안나니로':['Oannani','Oannani','Oannani'],
   '재료 한 번에 담기':['Add ingredients','材料をまとめて追加','一键加入食材'],
   '전체 담기':['Add all','すべて追加','全部加入'],
   '찜 목록':['Wishlist','お気に入り','收藏夹'],
   '출고 예정':['dispatch scheduled','発送予定','预计发货'],
   '다음 영업일':['Next business day','翌営業日','下一个工作日'],
   '수량 줄이기':['Decrease quantity','数量を減らす','减少数量'],
   '수량 늘리기':['Increase quantity','数量を増やす','增加数量'],
   '장바구니 보기':['View cart','カートを見る','查看购物车'],
   '장바구니에 담았어요':['Added to cart','カートに追加しました','已加入购物车'],
   '주문 취소':['Cancel order','注文をキャンセル','取消订单'],
   '로그인 상태가 바뀌었어요':['Sign-in status changed','ログイン状態が変わりました','登录状态已更改'],
   '삭제':['Remove','削除','删除'],'건':[' items','件','条'],'명':[' people','名','人']
  };
  for(const [k,v] of Object.entries(common))dict.set(k,v[j]);
  /* 여러 샘플이 함께 쓰는 짧은 말. 샘플 사전에 있으면 그쪽을 먼저 써요 */
  const base={'#개':['#','#個','#个'],'#분':['# min','#分','#分钟'],'#시간':['# h','#時間','#小时'],'#시간 #분':['# h # min','#時間#分','#小时#分'],'#일':['# days','#日','#天'],'#명':['# people','#人','#人'],
   '#평':['# pyeong','#坪','#坪'],'#층':['Floor #','#階','#层'],'#년':['#','#年','#年'],'#월':['Month #','#月','#月'],'#년 #월':['#-#','#年#月','#年#月'],'#년 #월 #일':['#-#-#','#年#月#日','#年#月#日'],
   '메뉴 닫기':['Close menu','メニューを閉じる','关闭菜单'],'메뉴 열기':['Open menu','メニューを開く','打开菜单']};
  for(const [k,v] of Object.entries(base))if(!dict.has(k))dict.set(k,v[j]);
  /* 숫자만 다른 문장은 '#' 자리로 한 번만 번역해요: '남은 자리 #석' → '# seats left'. 순서를 바꿀 때는 #1, #2. '#만'처럼 단위가 붙으면 영어는 '#0,000'으로 적어요 */
  const NUM=/\d+(?:[.,:]\d+)*/g, W='월화수목금토일';
  const units=v=>v
   .replace(/(약 )?([\d,.]+)억(?: ?([\d,]+)만?)? ?(?:원|\(만원\))/g,(_,a,x,y)=>(a?['about ','約','约'][j]:'')+Math.round(parseFloat(x.replaceAll(',',''))*1e8+(y?+y.replaceAll(',','')*1e4:0)).toLocaleString('en')+[' KRW','ウォン','韩元'][j])
   .replace(/(약 )?([\d,.]+)만 ?원/g,(_,a,n)=>(a?['about ','約','约'][j]:'')+Math.round(+n.replaceAll(',','')*1e4).toLocaleString('en')+[' KRW','ウォン','韩元'][j])
   .replace(/([\d,]+)원/g,(_,n)=>n+[' KRW','ウォン','韩元'][j])
   .replace(/(\d+)월 (\d+)일/g,(_,m,d)=>j?m+'月'+d+'日':['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]+' '+d)
   .replace(/([월화수목금토일])요일/g,(_,d)=>[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],[...'月火水木金土日'].map(v=>v+'曜日'),[...'一二三四五六日'].map(v=>'星期'+v)][j][W.indexOf(d)])
   .replace(/\(([월화수목금토일])\)/g,(_,d)=>'('+[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],[...'月火水木金土日'],[...'一二三四五六日']][j][W.indexOf(d)]+')');
  const UNIT={'0,000':1e4,'00M':100,',000':1e3};
  const fill=(v,n,i=0)=>v.replace(/#([1-9])?(0,000|00M|,000)?/g,(_,x,u)=>{
   const d=n[x?x-1:i++]??'';
   return u?Math.round(parseFloat(d.replaceAll(',',''))*UNIT[u]).toLocaleString('en')+(u==='00M'?'M':''):d;
  });
  const one=k=>{
   if(!hits.test(k))return k;
   let v=dict.get(k);if(v!==undefined)return v;
   const n=k.match(NUM);
   if(n){v=dict.get(k.replace(NUM,'#'));if(v!==undefined)return fill(v,n)}
   v=units(k);
   return hits.test(v)?(v!==k?dict.get(v):undefined):v;
  };
  const seen=new Map();
  const find=k=>{if(!seen.has(k))seen.set(k,seek(k));return seen.get(k)};
  const seek=k=>{
   const v=one(k);if(v!==undefined)return v;
   for(const sep of [' | ',' — ',' · ',' / ',': ',', ',' (']){
    if(!k.includes(sep))continue;
    const parts=k.split(sep).map((p,i)=>find(sep===' ('&&i&&p.endsWith(')')?p.slice(0,-1):p));
    if(parts.every(p=>p!==undefined))return sep===' ('?parts[0]+parts.slice(1).map(p=>' ('+p+')').join(''):parts.join(sep);
   }
   return form(k);
  };
  /* '{x} 대표 이미지'처럼 이름이 끼는 문장. {x}는 번역이 있어야 바꾸고, {n}(손님 이름, 검색어)은 적은 그대로 둬요 */
  const forms=[...dict].filter(([k])=>/\{[xn]\}/.test(k)).map(([k,v])=>[new RegExp('^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{([xn])\}/g,'(?<$1>.+)').replaceAll('#','('+NUM.source+')')+'$'),v]);
  const form=k=>{
   for(const [re,v] of forms){
    const m=k.match(re);if(!m)continue;
    const g=m.groups,x=g.x&&find(g.x);if(g.x&&x===undefined)continue;
    return fill(v,m.slice(1).filter(p=>p!==g.x&&p!==g.n)).replace('{x}',()=>x).replace('{n}',()=>g.n);
   }
  };
  const tr=s=>{
   if(!s||!hits.test(s))return s;
   const k=s.trim().replace(/\s+/g,' ');
   if(k.endsWith('출고 예정 · 5만원 이상 무료배송 (예시)')){
    const today=k.startsWith('오늘');
    return [(today?'Ships today':'Ships next business day')+' · Free shipping from KRW 50,000 (demo)',(today?'本日':'翌営業日')+'発送予定 · 50,000ウォン以上で送料無料（例）',(today?'今天':'下一工作日')+'发货 · 满50,000韩元免运费（示例）'][j]
   }
   const text=find(k);
   if(text===undefined){(window.oaMiss||=new Set()).add(k);return s} // 낱말만 바꾸면 한국어와 섞이므로 문장 전체를 그대로 둬요
   return s.replace(s.trim(),()=>text);
  };
  const skip='script,style,noscript,textarea,[translate=no],[contenteditable=true]';
  /* 한국어는 숫자나 굵은 글자 뒤에 조사를 붙여 쓰지만 영어는 띄어 써야 해서, 같은 줄 바로 앞 글자를 확인해요 */
  const inline=e=>e.nodeType===3||e.nodeType===1&&getComputedStyle(e).display==='inline';
  const before=n=>{
   while(!n.previousSibling&&n.parentElement&&inline(n.parentElement))n=n.parentElement;
   const p=n.previousSibling;return p&&inline(p)?p.textContent:'';
  };
  const text=n=>{
   const e=n.parentElement;
   if(!e||!hits.test(n.data)||e.closest(skip))return;
   if(n.data.trim()==='보기'&&e.closest('.sample'))return void(n.data=''); // '다른 샘플 보기'는 앞말 번역에 이미 들어 있어요
   if(e.tagName==='OPTION'&&!e.hasAttribute('value'))e.value=e.value;
   const v=tr(n.data);
   if(v!==n.data)n.data=((!j&&/^[a-z(]/i.test(v)||/^·/.test(v))&&/[^\s·]$/.test(before(n))?' ':'')+v;
  };
  function attr(e,k){const v=e.getAttribute(k),t=tr(v);if(t!==v)e.setAttribute(k,t)}
  function scan(e){
   if(e.nodeType===3)return text(e);
   if(e.nodeType!==1||e.closest(skip))return;
   const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode())text(w.currentNode);
   for(const a of [e,...e.querySelectorAll('[alt],[placeholder],[aria-label],[title],[aria-description]')])if(!a.closest(skip))for(const k of attrs)if(a.hasAttribute(k))attr(a,k)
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
