(()=>{
 const bar=document.querySelector('.sample');
 const key=location.pathname.split('/')[2];
 const entry=bar?.querySelector('a[href="../../pricing.html"],a[href="../../#price"]');
 if(!entry||!key)return;
 const style=document.createElement('link');
 style.rel='stylesheet';style.href='../vendor/tour.css?v=20270101a';document.head.append(style);
 document.documentElement.dataset.oaTheme=key;
 const language=()=>document.documentElement.lang.split('-')[0];
 const copy={
 ko:['샘플 정보','이 디자인으로 문의','견적 계산','저장하기','저장됨 ✓','다른 샘플','닫기','이 브라우저에서 저장할 수 없어요','가상 업체의 제작 예시입니다. 실제 주문·예약은 접수되지 않아요.','샘플 정보 및 문의'],
 en:['Details','Request this design','Estimate','Save','Saved ✓','All samples','Close','Storage unavailable','Demo only. No real bookings or orders.','Sample details and inquiry'],
 ja:['詳細','このデザインで相談','見積もり','保存','保存済み ✓','一覧','閉じる','保存できません','サンプルです。実際の注文・予約はできません。','詳細・お問い合わせ'],
 zh:['详情','咨询此设计','估价','收藏','已收藏 ✓','所有示例','关闭','无法保存','仅供演示，不接受真实订单或预约。','示例详情与咨询']
 };
 const words=()=>copy[language()]||copy.ko;
 const fixed=getComputedStyle(bar).position==='fixed';
 bar.classList.add(fixed?'oa-float':'oa-strip');
 const picker=document.querySelector('body > details.oa-lang');
 if(picker&&!fixed){
  bar.append(picker);
  document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false});
  picker.addEventListener('keydown',e=>{if(e.key==='Escape'){picker.open=false;picker.querySelector('summary').focus()}});
 }
 if(fixed){
  let last=scrollY;
  addEventListener('scroll',()=>{
   if(Math.abs(scrollY-last)<7)return;
   bar.classList.toggle('oa-tucked',scrollY>140&&scrollY>last);
   last=scrollY;
  },{passive:true});
 }
 const contact='../../contact.html?sample='+encodeURIComponent(key);
 entry.translate=false;entry.classList.add('oa-open');entry.href=contact;
 entry.setAttribute('aria-haspopup','dialog');
 function update(){entry.textContent=words()[0]+' ↗';entry.setAttribute('aria-label',words()[9])}
 update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 const list=k=>{try{const a=JSON.parse(localStorage.getItem('oa-'+k));return Array.isArray(a)?a.filter(v=>typeof v==='string'):[]}catch{return []}};
 const put=(k,a)=>localStorage.setItem('oa-'+k,JSON.stringify(a));
 try{put('recent',[key,...list('recent').filter(k=>k!==key)].slice(0,58))}catch{}
 let loading=false;
 entry.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||!window.HTMLDialogElement)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(loading)return;
  if(window.oaGroups)return open();
  loading=true;
  const script=document.createElement('script');
  script.src='../../assets/catalog.js?v=27b';
  script.onload=()=>{loading=false;open()};
  script.onerror=()=>location.assign(contact);
  document.head.append(script);
 },true);
 function open(){
  const groups=window.oaGroups||[];
  const i=groups.findIndex(g=>g[3].some(item=>item[0]===key));
  if(i<0)return location.assign(contact);
  const [plan,price,,items]=groups[i];
  const [,industry,name,desc]=items.find(a=>a[0]===key);
  const t=words();
  const d=document.createElement('dialog');
  d.setAttribute('data-lenis-prevent','');d.id='oa-tour';d.translate=false;d.setAttribute('aria-labelledby','oa-design');
  d.innerHTML='<div class="oa-tools"><b></b><button type="button" autofocus>×</button></div><h2 id="oa-design"></h2><div class="oa-cost"></div><p></p><small></small><div class="oa-actions"><a></a><a></a><button type="button" aria-live="polite"></button><a></a></div>';
  const el=q=>d.querySelector(q);
  el('b').textContent='OANNANI   /   '+plan;
  el('h2').textContent=name;
  el('.oa-cost').textContent=language()==='ko'?price:i===4?({en:'Custom quote',ja:'個別見積もり',zh:'单独报价'}[language()]||price):'₩'+price.replace('원','');
  const translated={en:'Your inquiry will include this sample and its plan. The quote and contact pages are in Korean.',ja:'このサンプルとプランが相談フォームに反映されます。見積もりとお問い合わせは韓国語です。',zh:'咨询时会自动附上此示例和套餐。报价与咨询页面使用韩语。'};
  el('p').textContent=translated[language()]||industry+' · '+desc;
  el('small').textContent=t[8];
  const [ask,estimate,back]=d.querySelectorAll('a');
  ask.href=contact;ask.textContent=t[1]+' →';
  estimate.href='../../pricing.html?plan='+(i+1)+'#quoteStart';estimate.textContent=t[2];
  back.href='../';back.textContent=t[5];
  const save=el('.oa-actions button');
  function sync(){const active=list('saved').includes(key);save.textContent=t[active?4:3];save.setAttribute('aria-pressed',String(active))}
  sync();save.onclick=()=>{
   const ids=list('saved');
   try{put('saved',ids.includes(key)?ids.filter(k=>k!==key):[key,...ids]);sync()}
   catch{save.textContent=t[7]}
  };
  el('button').setAttribute('aria-label',t[6]);el('button').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
  d.onclose=()=>{d.remove();entry.focus({preventScroll:true})};
  if(items.length>1){
   const nav=document.createElement('div');
   nav.className='oa-browse';
   const title=document.createElement('strong');
   title.textContent=({ko:'같은 플랜의 다른 디자인',ja:'同じプランのデザイン',zh:'同套餐的其他设计',en:'More designs on this plan'})[language()]||plan;
   nav.append(title);
   const pos=items.findIndex(a=>a[0]===key);
   for(const offset of new Set([1,items.length-1])){
    const [slug,,brand]=items[(pos+offset)%items.length];
    const link=document.createElement('a'), preview=new Image();
    link.href='../'+slug+'/';
    preview.src='../'+slug+'/thumb.jpg';
    preview.alt='';preview.loading='lazy';
    link.append(preview,brand+' ↗');nav.append(link);
   }
   d.append(nav);
  }
  document.body.append(d);d.showModal();
 }
})();
