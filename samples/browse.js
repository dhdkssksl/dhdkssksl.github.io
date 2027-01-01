(()=>{
new ResizeObserver(()=>document.documentElement.style.setProperty("--navH",document.getElementById("hd").offsetHeight+"px")).observe(document.getElementById("hd"));
const categories={'전체':[],'기업·전문직':['business','business-advisory','business-realty','business-motors','business-tax','pro-bio','pro-ai','pro-law','pro-agency','pro-fintech','starter-tire','pro-construct','pro-franchise','pro-energy','pro-logistics','ent-lift','ent-ice','pro-translate','pro-tile','business-press','pro-robot','ent-rocket','pro-digger'],'외식·숙박':['starter-cafe','business-stay','pro-dining','pro-travel','pro-franchise','business-glamping','starter-pudding','starter-roll','starter-bungeo','starter-cotton','business-cake'],'공간·문화':['pro-architects','starter-space','starter','pro-arts','starter-flower','starter-photo','business-cowork','pro-label','business-interior','business-wedding','starter-bookshop','business-surf','pro-observatory','business-fan','starter-dop','business-cine','pro-orgel','business-marble','pro-catpost','starter-neon','business-kart','pro-drone','starter-spider','business-dark','pro-midnight','pro-butterfly'],'뷰티·생활':['starter-hair','starter-pilates','skin','starter-pet','business-moving','starter-gym','starter-nail','business-golf','starter-shoe','business-surf','business-run','pro-nap','pro-bloom','business-doll','business-puppy','starter-blade','business-dive','starter-charm','business-yes','starter-razor','business-punch','pro-throttle'],'교육·의료':['starter-academy','business-clinic','starter-vet','business-dental','business-language','starter-kidsart','business-hanbang','business-studycafe','pro-acorn','starter-tutu'],'쇼핑몰':['shop','market','skin','shop-street','shop-scent','shop-mono','shop-tea','shop-ink','shop-knot','shop-speaker','shop-candle','business-fan','shop-lens','shop-nacre','shop-ridge','shop-duck','shop-succulent','shop-sock','shop-watch','shop-synth','shop-mineral','shop-eye','shop-balloon','shop-meat']};
const $=id=>document.getElementById(id), groups=window.oaGroups;
const menu=$('sampleMenu');
document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{
 if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
matchMedia('(min-width:981px)').addEventListener('change',()=>menu.open=false);
const picks=['starter-cafe','business-stay','pro-dining','shop-mono','starter-photo','business-clinic'];
// 한국어 홈의 시각 효과 기준. 폼·예약·장바구니 유무는 사용하지 않는다.
// 신규 샘플은 검수 후 해당 그룹에 등록한다.
const modes=new Map();
[
 'pro-travel'
].forEach(k=>modes.set(k,'static'));
[
 'starter-cafe','starter-academy','starter-hair','starter-pilates','starter-space',
 'starter-flower','starter-pet','starter','starter-gym','starter-tire',
 'starter-vet','starter-nail','starter-bookshop','starter-shoe','business-clinic',
 'business-stay','business-motors','business-realty','business-advisory','business-tax',
 'business-moving','business-cowork','business','business-dental','business-language',
 'business-interior','business-wedding','business-hanbang','business-glamping','business-studycafe',
 'business-golf','pro-arts','pro-bio','pro-fintech','pro-dining',
 'pro-construct','pro-franchise','pro-energy','pro-logistics','shop-street',
 'shop-scent','shop-mono','shop-tea','shop-ink'
].forEach(k=>modes.set(k,'basic'));
[
 'starter-photo','starter-kidsart','starter-dop','starter-pudding','starter-roll',
 'starter-bungeo','starter-cotton','business-surf','business-run','business-fan',
 'business-cine','business-press','business-doll','business-puppy','business-marble',
 'pro-ai','pro-architects','pro-law','pro-agency','pro-label',
 'pro-observatory','pro-nap','pro-translate','pro-tile','pro-orgel',
 'pro-bloom','pro-catpost','pro-acorn','shop','market',
 'skin','shop-knot','shop-speaker','shop-candle','shop-lens',
 'shop-nacre','shop-ridge','shop-duck','shop-succulent','shop-sock',
 'ent-lift','ent-ice','starter-blade','starter-neon','business-kart','business-dive','pro-drone',
 'pro-robot','shop-watch','shop-synth','shop-mineral','ent-rocket',
 'starter-spider','starter-charm','starter-tutu','starter-razor','business-dark',
 'business-yes','business-cake','business-punch','pro-midnight','pro-butterfly',
 'pro-throttle','pro-digger','shop-eye','shop-balloon','shop-meat'
].forEach(k=>modes.set(k,'advanced'));
const modeLabel={static:'STATIC · 정적형',basic:'DYNAMIC · 기본 동적형',advanced:'INTERACTIVE · 고급 동적형'};
const modeHelp={
 '':$('modeHint').textContent,
 static:'움직임을 최소화해 글과 사진에 집중할 수 있어요. 버튼에 마우스를 올리면 색이 바뀔 수 있어요.',
 basic:'스크롤에 맞춰 내용이 나타나거나 이미지가 슬라이드로 전환돼요.',
 advanced:'3D, 스크롤에 따라 깊이감이 달라지는 배경, 마우스나 터치에 반응하는 연출 등을 볼 수 있어요.'
};
const all=groups.flatMap(([plan,price,,items],i)=>items.map(([key,industry,name,desc])=>{
 const tags=['4개 국어',(/예약|날짜 · 시간/.test(desc)||['business-stay','business-clinic','pro-dining'].includes(key))&&'예약',i===3&&'쇼핑몰'].filter(Boolean);
 return {mode:modes.get(key),key,industry,name,desc,plan,price,tags,i};
}));
const get=k=>all.find(a=>a.key===k);
function read(k){try{return JSON.parse(localStorage.getItem('oa-'+k)||'[]').filter(get)}catch{return []}}
function write(k,v){try{localStorage.setItem('oa-'+k,JSON.stringify(v))}catch{$('found').textContent='이 브라우저에서는 목록이 임시로만 저장돼요.'}}
let saved=read('saved'), recent=read('recent'), chosen=readComparison(), mobile=false, view='전체';
let suggesting=false;
// 넓은 화면은 조건을 펼쳐 두고, 휴대폰은 접어 둔다.
{const narrow=matchMedia('(max-width:760px)'),fold=()=>$('moreFilters').open=!narrow.matches;fold();narrow.addEventListener('change',fold)}
const help=$('fitHelp').textContent;
function requested(){
 const text=$('feature').value+' '+$('search').value;
 return [/다국어|4개\s*국어/.test(text)&&2,/예약/.test(text)&&3].filter(Boolean);
}
// Keep each item's requirements separate from the current search.
const pageLabels={'1':'1페이지','5':'2~5페이지','10':'6~10페이지','11':'11페이지 이상'};
function snapshot(key){
 return {key,extras:requested(),need:$('pageNeed').value};
}
function readComparison(){
 try{
  const rows=JSON.parse(localStorage.getItem('oa-compare')||'[]');
  const items=[];
  for(const row of rows){
   const key=typeof row==='string'?row:row?.key;
   if(!get(key)||items.some(x=>x.key===key))continue;
   items.push({key,extras:[2,3].filter(k=>Array.isArray(row.extras)&&row.extras.includes(k)),
    need:['1','5','10','11'].includes(row.need)?row.need:''});
   if(items.length===3)break;
  }
  return items;
 }catch{return []}
}
const selectedLabels=a=>(a.extras||requested()).map(k=>k===2?'4개 국어':'예약').join(' + ');
const extra=k=>Number(window.OA_CONTENT.addons[k][2].replace(/\D/g,''));
const cost=a=>base(a)+(a.i===0?(a.extras||requested()).reduce((sum,k)=>sum+extra(k),0):0);
const format=v=>v.toLocaleString('ko-KR')+'원';
const display=a=>Number.isFinite(cost(a))?format(cost(a))+'~':a.price;
const breakdown=a=>!(a.extras||requested()).length?'':a.i===4?'기능 별도 협의':a.i===0?'기본 '+format(base(a))+' + '+selectedLabels(a)+' '+format(cost(a)-base(a)):selectedLabels(a)+' 포함';
function ask(items){
 const params=new URLSearchParams();
 for(const entry of items){
  const item=typeof entry==='string'?snapshot(entry):entry;
  params.append('sample',item.key);
  if(item.extras.length)params.set('opt_'+item.key,item.extras.join(','));
  if(item.need)params.set('need_'+item.key,item.need);
 }
 return '../contact.html?'+params;
}
const controls=['search','mode','sector','tier','feature','budget','pageNeed'];
const base=a=>parseInt(a.price.replaceAll(',',''),10)||Infinity; // 별도 견적은 예산 이하 검색에서 제외
for(const fee of [...new Set([...all.map(base),...[2,3].map(k=>base(all[0])+extra(k)),base(all[0])+extra(2)+extra(3)])].filter(isFinite).sort((a,b)=>a-b)){
 $('budget').add(new Option(fee/10000+'만원 이하',fee));
}
let shown=history.state?.shown||8;
let filterKey=history.state?.filterKey;

$('total').textContent=all.length;
$('sector').add(new Option('전체 업종',''));
for(const key of Object.keys(categories).slice(1))$('sector').add(new Option(key,key));
const more=document.createElement('optgroup');more.label='세부 업종';
for(const t of [...new Set(all.map(a=>a.industry))].sort((a,b)=>a.localeCompare(b,'ko')))more.append(new Option(t,t));
$('sector').append(more);
$('tier').add(new Option('전체 가격',''));
groups.forEach(([n,p])=>$('tier').add(new Option(n+' · '+p,n)));
const dialog=$('galleryDialog');
const planInfo=a=>['1페이지','최대 5페이지','최대 10페이지','페이지 협의','페이지 협의'][a.i]+' · '+(window.OA_CONTENT?.days[a.plan]||'일정 협의');
function remember(k){recent=[k,...recent.filter(x=>x!==k)].slice(0,all.length);write('recent',recent)}
function storeState(){
 const data=Object.fromEntries(controls.map(k=>[k,$(k).value]));
 const url=new URL(location.href);url.hash='';
 for(const [k,v] of Object.entries({...data,view:view==='추천'?view:'',mobile:mobile?'1':'',fit:suggesting?'1':''})){
  if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
 }
 history.replaceState({...data,view,mobile,shown,filterKey,suggesting},'',url);

}
function reset(plan=''){
 suggesting=false;controls.forEach(k=>$(k).value='');$('tier').value=plan;view='전체';render()
}
function sync(){
 $('compare').textContent='비교하기 ('+chosen.length+'/3)';
 document.querySelectorAll('#cards [data-save],#cards [data-add]').forEach(b=>{
 const k=b.dataset.save||b.dataset.add, save=!!b.dataset.save,on=save?saved.includes(k):chosen.some(x=>x.key===k);
 b.setAttribute('aria-pressed',String(on));b.textContent=save?(on?'♥':'♡'):(on?'✓ 비교 중':'+ 비교');
 });
}
const preview=a=>a.key+'/'+(mobile?'m':'thumb')+(a.key==='shop-scent'?'.svg':'.jpg');
function render(){
 const on=['mode','sector','tier','feature','pageNeed'].filter(k=>$(k).value).length;$('filterCount').textContent=on?on+'개 선택':'';
 const mode=$('mode').value;
 $('modeHint').textContent=mode?modeLabel[mode]+' — '+modeHelp[mode]:modeHelp[''];
 const raw=$('search').value.toLowerCase().trim();
 const limits=[];
 const words=raw.replace(/(?<![\d.,-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*(만\s*원?|원)\s*(이하|미만|이상|초과)/g,
  (_,amount,fraction,unit,op)=>{
   const value=Number(amount.replaceAll(',','')+(fraction||''));
   limits.push([Math.round(value*(unit.startsWith('만')?10000:1)),op]);
   return ' ';
  });
 const budget=a=>{
  const price=cost(a);
  if($('budget').value && price>Number($('budget').value))return false;
  if(!limits.length)return true;
  return Number.isFinite(price)&&limits.every(([v,op])=>({
   이하:price<=v,미만:price<v,이상:price>=v,초과:price>v
  })[op]);
 };
 const shop=$('feature').value==='쇼핑몰'||$('tier').value==='E-COMMERCE'||$('sector').value==='쇼핑몰'||raw.includes('쇼핑몰')||raw.includes('이커머스');
 const need=Number($('pageNeed').value);
 const q=words.replace(/4개\s*국어/g,'4개국어').trim().split(/\s+/),t=$('tier').value,s=$('sector').value,f=$('feature').value;
 let list=(view==='최근 본'?recent.map(get):view==='저장'?saved.map(get):view==='추천'?picks.map(get).filter(Boolean):all);
 list=list.filter(a=>(!mode||a.mode===mode)&&budget(a)&&(!t||a.plan===t)&&(!s||categories[s]?.includes(a.key)||a.industry===s)&&(!f||f.split(' + ').every(tag=>a.tags.includes(tag)))&&(!need||(a.i===3?shop:[1,5,10,0,Infinity][a.i]>=need))&&q.every(x=>[modeLabel[a.mode],a.name,a.industry,a.desc,a.plan,['스타터','비즈니스','프로페셔널','이커머스 쇼핑몰','엔터프라이즈'][a.i],a.tags.includes('4개 국어')?'다국어 4개국어':'',...a.tags,a.price,isFinite(base(a))?base(a)/10000+'만원':''].join(' ').toLowerCase().includes(x)));
 $('pc').setAttribute('aria-pressed',String(!mobile));$('phone').setAttribute('aria-pressed',String(mobile));
 for(const b of $('views').children)b.setAttribute('aria-pressed',String(b.textContent===view));
 const key=JSON.stringify([view,...controls.map(k=>$(k).value)]);
 if(filterKey!==key){shown=8;filterKey=key}
 const match=view==='전체' && !!(mode||s||raw||t||f||$('budget').value||$('pageNeed').value);
 $('suggest').setAttribute('aria-pressed',String(suggesting));
 $('suggest').textContent=suggesting?'추천 해제':'맞춤 추천';
 $('copyState').textContent='';
 $('linkFilters').disabled=['저장','최근 본'].includes(view);

 const rec=suggesting||match||view==='추천';
 if(view==='전체'){
  const priority=a=>picks.includes(a.key)?picks.indexOf(a.key):picks.length;
  list.sort((a,b)=>priority(a)-priority(b));
  if(!match){
   const first=[...picks,'business-tax','pro-architects'];
   list=[...first.map(get).filter(Boolean),...list.filter(a=>!first.includes(a.key))];
  }
 }
 if(suggesting){
  if(!shop)list=list.filter(a=>a.i!==3);
  const target=shop?3:({'5':1,'10':2,'11':4})[$('pageNeed').value]??0;
  const rank=a=>a.i===target?0:1;
  list.sort((a,b)=>rank(a)-rank(b)||cost(a)-cost(b));
  list=list.slice(0,3);
 }
 $('fitHelp').textContent=(suggesting?(list.length?list[0].plan+' 우선 추천 · 선택 조건과 기본 제공 페이지 수, 시작가를 기준으로 골랐어요.':'조건에 맞는 추천이 없어요. 예산이나 업종을 넓혀 보세요.'):help)+(requested().length?' 선택한 기능을 포함한 시작가예요.':'');
 if(need===11&&!shop)$('fitHelp').textContent='ENTERPRISE · 11페이지 이상은 별도 견적이에요. 예산 제한이 있으면 맞춤 상담을 신청하세요.';
 const count=list.length;
 const size=count;
 list=list.slice(0,size);
 $('found').textContent=count+'개'+(rec&&count?' · 추천순':'');
 $('cards').innerHTML=list.map((a,index)=>`<article class="tile">
 <a class="shot ${mobile?'portrait':''}" data-visit="${a.key}" href="${a.key}/" aria-label="${a.name} 사이트 열기"><img src="${preview(a)}" loading="${index<2?'eager':'lazy'}" decoding="async" width="${mobile?300:800}" height="${mobile?600:500}" alt="${a.name}"></a>
 <button class="fav" data-save="${a.key}" aria-label="${a.name} 저장"></button>
 <div class="copy"><div class="planline">${rec&&index<3?'<strong>추천</strong> · ':''}${a.plan}${a.mode?'<br>'+modeLabel[a.mode]:''}</div><h2>${a.name}</h2><div class="sub">${a.industry}</div>
 <div class="tags">${a.tags.map(t=>'<span>'+t+'</span>').join('')}</div>
 <div class="sub timing">${planInfo(a)}</div>
 ${breakdown(a)?'<p class="fitCost">'+breakdown(a)+'</p>':''}<div class="priceLine"><b>${display(a)}</b><button data-add="${a.key}" aria-label="${a.name} 비교"></button></div></div>
 <div class="actions"><button data-detail="${a.key}">상세 보기</button><a href="${ask([a.key])}" data-visit="${a.key}">제작 문의</a></div></article>`).join('')||'<div class="empty">조건에 맞는 샘플이 없어요. <a href="../contact.html?interest=5&amp;need=11" id="customAsk">11페이지 이상 상담</a> <button id="again">전체 보기</button></div>';
 if($('customAsk'))$('customAsk').hidden=need!==11||shop;
 sync();
}
function popup(keys,compare){
 const rows=keys.map(k=>typeof k==='string'?{...get(k),...snapshot(k)}:{...get(k.key),...k});
 const min=Math.min(...rows.map(cost));
 $('gtitle').textContent=compare?'샘플 비교':rows[0].name;
 $('detail').innerHTML=rows.map(a=>`<section class="review"><img src="${preview(a)}" alt="${a.name}"><div><b>${a.name} · ${display(a)}</b><p>${breakdown(a)} ${compare&&Number.isFinite(cost(a))?(cost(a)===min?'최저 시작가':'최저가보다 '+format(cost(a)-min)+' 높음'):''}</p><p>${a.plan} · ${planInfo(a)}${a.need?' · 희망 '+pageLabels[a.need]:''}</p>
 <p>${a.mode?modeLabel[a.mode]+' · ':''}${compare?a.industry:a.desc}</p><p>${a.i===0?'4개 국어 추가 '+format(extra(2))+' · 예약 추가 '+format(extra(3)):a.i===4?'4개 국어 · 예약은 별도 협의':'4개 국어 · 예약 기본 포함'}</p>
 <a data-visit="${a.key}" href="${a.key}/">사이트 열기 ↗</a> <button data-share="${a.key}">링크 복사</button>
 ${compare?'<button data-remove="'+a.key+'">제외</button>':''}</div></section>`).join('')+
 '<p class="notice">표시 가격은 플랜 시작가예요. 샘플의 일부 기능은 추가 옵션이며 외부 서비스 이용료는 별도예요.</p>'+
 (compare?'<p class="notice">각 샘플을 담을 때 고른 조건을 유지해요. 첫 번째 샘플 기준으로 견적을 내고 나머지는 참고용으로 첨부해요.</p>':'')+
 '<a class="request" href="'+ask(keys)+'">이 스타일로 문의하기</a>';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('gallery').addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const {save,add,detail,visit,share,remove}=b.dataset;
 if(visit){remember(visit);storeState();return}
 if(share){const url=new URL(share+'/',location.href).href;try{await navigator.clipboard.writeText(url);b.textContent='복사 완료'}catch{prompt('주소 복사',url)}return}
 if(remove){chosen=chosen.filter(x=>x.key!==remove);write('compare',chosen);sync();if(chosen.length)popup(chosen,true);else dialog.close();return}
 if(detail){remember(detail);popup([detail],false);return}
 if(b.id==='closeGallery'){dialog.close();return}
 if(save){saved=saved.includes(save)?saved.filter(x=>x!==save):[save,...saved];write('saved',saved);if(view==='저장')render();else sync();return}
 if(add){if(chosen.length===3&&!chosen.some(x=>x.key===add)){popup(chosen,true);return}
 chosen=chosen.some(x=>x.key===add)?chosen.filter(x=>x.key!==add):[...chosen,snapshot(add)];write('compare',chosen);sync();return}
 if(b.id==='compare'){if(chosen.length)popup(chosen,true);else $('found').textContent='카드에서 + 비교를 눌러 주세요';return}
 if(b.id==='linkFilters'){
  storeState();
  try{await navigator.clipboard.writeText(location.href);$('copyState').textContent='검색 조건 링크를 복사했어요.'}
  catch{prompt('검색 조건 링크 복사',location.href)}
  return
 }
 if(b.id==='suggest'){suggesting=!suggesting;view='전체';render()}
 else if(b.id==='clearAll'||b.id==='again')reset();
 else if(b.parentElement.id==='views'){suggesting=false;view=b.textContent;render()}
 else if(['pc','phone'].includes(b.id)){mobile=b.id==='phone';render()}
 else return;
 storeState()
});
controls.forEach(k=>$(k).addEventListener(k==='search'?'input':'change',()=>{
 const top=$('gallery').querySelector('.gintro').getBoundingClientRect().bottom;
 if(top<$('hd').offsetHeight)window.scrollBy({top:top-$('hd').offsetHeight,behavior:'instant'});
 render();storeState()
}));
function hashPlan(){
 const plan=groups.find(g=>g[0].toLowerCase()===location.hash.slice(1));
 if(plan){reset(plan[0]);window.scrollTo(0,0)}
 else render();
}
window.addEventListener('hashchange',hashPlan);
document.querySelectorAll('#hd a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)hashPlan()});
const query=new URLSearchParams(location.search);
for(const k of controls){$(k).value=query.get(k)||'';if($(k).selectedIndex===-1)$(k).value=''}

view=history.state?.view||(query.get('view')==='추천'?'추천':'전체');
mobile=query.get('mobile')==='1';
suggesting=query.get('fit')==='1';
function refreshLists(key){
 if(!key||key==='oa-compare'){
  chosen=readComparison();
  if(dialog.open&&dialog.querySelector('[data-remove]')){
   if(chosen.length)popup(chosen,true);else dialog.close();
  }
 }
 if(!key||key==='oa-saved')saved=read('saved');
 if(!key||key==='oa-recent')recent=read('recent');
 if((view==='저장'&&key==='oa-saved')||(view==='최근 본'&&key==='oa-recent')||!key)render();
 else sync();
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshLists()});
window.addEventListener('storage',e=>{
 if(e.key===null||['oa-saved','oa-recent','oa-compare'].includes(e.key))refreshLists(e.key);
});
hashPlan();
})();

