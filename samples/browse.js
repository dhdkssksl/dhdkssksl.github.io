(()=>{
new ResizeObserver(()=>document.documentElement.style.setProperty("--navH",document.getElementById("hd").offsetHeight+"px")).observe(document.getElementById("hd"));
const categories={'전체':[],'기업·전문직':['business','business-advisory','business-realty','business-motors','business-tax','pro-bio','pro-ai','pro-law','pro-agency','pro-fintech','starter-tire','pro-construct','pro-franchise','pro-energy','pro-logistics','ent-lift','ent-ice','pro-translate','pro-tile','business-press'],'외식·숙박':['starter-cafe','business-stay','pro-dining','pro-travel','pro-franchise','business-glamping','starter-pudding','starter-roll','starter-bungeo','starter-cotton'],'공간·문화':['pro-architects','starter-space','starter','pro-arts','starter-flower','starter-photo','business-cowork','pro-label','business-interior','business-wedding','starter-bookshop','business-surf','pro-observatory','business-fan','starter-dop','business-cine','pro-orgel','business-marble','pro-catpost'],'뷰티·생활':['starter-hair','starter-pilates','skin','starter-pet','business-moving','starter-gym','starter-nail','business-golf','starter-shoe','business-surf','business-run','pro-nap','pro-bloom','business-doll','business-puppy'],'교육·의료':['starter-academy','business-clinic','starter-vet','business-dental','business-language','starter-kidsart','business-hanbang','business-studycafe','pro-acorn'],'쇼핑몰':['shop','market','skin','shop-street','shop-scent','shop-mono','shop-tea','shop-ink','shop-knot','shop-speaker','shop-candle','business-fan','shop-lens','shop-nacre','shop-ridge','shop-duck','shop-succulent','shop-sock']};
const $=id=>document.getElementById(id), groups=window.oaGroups;
const menu=$('sampleMenu');
document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{
 if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
matchMedia('(min-width:981px)').addEventListener('change',()=>menu.open=false);
const picks=['starter-cafe','business-stay','pro-dining','shop-mono','starter-photo','business-clinic'];
const all=groups.flatMap(([plan,price,,items],i)=>items.map(([key,industry,name,desc])=>{
 const tags=['4개 국어',(/예약|날짜 · 시간/.test(desc)||['business-stay','business-clinic','pro-dining'].includes(key))&&'예약',i===3&&'쇼핑몰'].filter(Boolean);
 return {key,industry,name,desc,plan,price,tags,i};
}));
const get=k=>all.find(a=>a.key===k);
function read(k){try{return JSON.parse(localStorage.getItem('oa-'+k)||'[]').filter(get)}catch{return []}}
function write(k,v){try{localStorage.setItem('oa-'+k,JSON.stringify(v))}catch{$('found').textContent='이 브라우저에서는 목록이 임시로만 저장돼요.'}}
let saved=read('saved'), recent=read('recent'), chosen=read('compare').slice(0,3), mobile=false, view='전체';
const ask=keys=>'../contact.html?'+keys.map(k=>'sample='+encodeURIComponent(k)).join('&');
const controls=['search','sector','tier','feature','budget'];
const base=a=>parseInt(a.price.replaceAll(',',''),10)||Infinity; // 별도 견적은 예산 이하 검색에서 제외
for(const fee of [...new Set(all.map(base))].filter(isFinite).sort((a,b)=>a-b)){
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
 history.replaceState({...data,view,mobile,shown,filterKey},'',location.pathname+location.search);
}
function reset(plan=''){
 controls.forEach(k=>$(k).value='');$('tier').value=plan;view='전체';render()
}
function sync(){
 $('compare').textContent='비교하기 ('+chosen.length+'/3)';
 document.querySelectorAll('#cards [data-save],#cards [data-add]').forEach(b=>{
 const k=b.dataset.save||b.dataset.add, save=!!b.dataset.save,on=(save?saved:chosen).includes(k);
 b.setAttribute('aria-pressed',String(on));b.textContent=save?(on?'♥':'♡'):(on?'✓ 비교 중':'+ 비교');
 });
}
const preview=a=>a.key+'/'+(mobile?'m':'thumb')+(a.key==='shop-scent'?'.svg':'.jpg');
function render(){
 const raw=$('search').value.toLowerCase().trim();
 const limits=[];
 const words=raw.replace(/(?<![\d.,-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*(만\s*원?|원)\s*(이하|미만|이상|초과)/g,
  (_,amount,fraction,unit,op)=>{
   const value=Number(amount.replaceAll(',','')+(fraction||''));
   limits.push([Math.round(value*(unit.startsWith('만')?10000:1)),op]);
   return ' ';
  });
 const budget=a=>{
  const price=base(a);
  if($('budget').value && price>Number($('budget').value))return false;
  if(!limits.length)return true;
  return Number.isFinite(price)&&limits.every(([v,op])=>({
   이하:price<=v,미만:price<v,이상:price>=v,초과:price>v
  })[op]);
 };
 const q=words.trim().split(/\s+/),t=$('tier').value,s=$('sector').value,f=$('feature').value;
 let list=(view==='최근 본'?recent.map(get):view==='저장'?saved.map(get):view==='추천'?picks.map(get).filter(Boolean):all);
 list=list.filter(a=>budget(a)&&(!t||a.plan===t)&&(!s||categories[s]?.includes(a.key)||a.industry===s)&&(!f||a.tags.includes(f))&&q.every(x=>[a.name,a.industry,a.desc,a.plan,['스타터','비즈니스','프로페셔널','이커머스 쇼핑몰','엔터프라이즈'][a.i],a.tags.includes('4개 국어')?'다국어 4개국어':'',...a.tags,a.price,isFinite(base(a))?base(a)/10000+'만원':''].join(' ').toLowerCase().includes(x)));
 $('pc').setAttribute('aria-pressed',String(!mobile));$('phone').setAttribute('aria-pressed',String(mobile));
 for(const b of $('views').children)b.setAttribute('aria-pressed',String(b.textContent===view));
 const key=JSON.stringify([view,...controls.map(k=>$(k).value)]);
 if(filterKey!==key){shown=8;filterKey=key}
 const match=view==='전체' && !!(s||raw||t||f||$('budget').value);
 const rec=match||view==='추천';
 if(view==='전체'){
  const priority=a=>picks.includes(a.key)?picks.indexOf(a.key):picks.length;
  list.sort((a,b)=>priority(a)-priority(b));
  if(!match){
   const first=[...picks,'business-tax','pro-architects'];
   list=[...first.map(get).filter(Boolean),...list.filter(a=>!first.includes(a.key))];
  }
 }
 const count=list.length;
 const size=count;
 list=list.slice(0,size);
 $('found').textContent=count+'개'+(rec&&count?' · 추천순':'');
 $('cards').innerHTML=list.map((a,index)=>`<article class="tile">
 <a class="shot ${mobile?'portrait':''}" data-visit="${a.key}" href="${a.key}/" aria-label="${a.name} 사이트 열기"><img src="${preview(a)}" loading="${index<2?'eager':'lazy'}" decoding="async" width="${mobile?300:800}" height="${mobile?600:500}" alt="${a.name}"></a>
 <button class="fav" data-save="${a.key}" aria-label="${a.name} 저장"></button>
 <div class="copy"><div class="planline">${rec&&index<3?'<strong>추천</strong> · ':''}${a.plan}</div><h2>${a.name}</h2><div class="sub">${a.industry}</div>
 <div class="tags">${a.tags.map(t=>'<span>'+t+'</span>').join('')}</div>
 <div class="sub timing">${planInfo(a)}</div>
 <div class="priceLine"><b>${a.price}</b><button data-add="${a.key}" aria-label="${a.name} 비교"></button></div></div>
 <div class="actions"><button data-detail="${a.key}">상세 보기</button><a href="${ask([a.key])}" data-visit="${a.key}">제작 문의</a></div></article>`).join('')||'<div class="empty">조건에 맞는 샘플이 없어요. <button id="again">전체 보기</button></div>';
 sync();
}
function popup(keys,compare){
 const rows=keys.map(get);
 $('gtitle').textContent=compare?'샘플 비교':rows[0].name;
 $('detail').innerHTML=rows.map(a=>`<section class="review"><img src="${preview(a)}" alt="${a.name}"><div><b>${a.name} · ${a.price}</b><p>${a.plan} · ${planInfo(a)}</p>
 <p>${compare?a.industry:a.desc}</p><p>${a.i===0?'4개 국어 추가 3만원 · 예약 추가 5만원':a.i===4?'4개 국어 · 예약은 별도 협의':'4개 국어 · 예약 기본 포함'}</p>
 <a data-visit="${a.key}" href="${a.key}/">사이트 열기 ↗</a> <button data-share="${a.key}">링크 복사</button>
 ${compare?'<button data-remove="'+a.key+'">제외</button>':''}</div></section>`).join('')+
 '<p class="notice">표시 가격은 플랜 시작가예요. 샘플의 일부 기능은 추가 옵션이며 외부 서비스 이용료는 별도예요.</p>'+
 (compare?'<p class="notice">첫 번째 샘플의 플랜을 기준으로 모두 첨부해요.</p>':'')+
 '<a class="request" href="'+ask(keys)+'">이 스타일로 문의하기</a>';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('gallery').addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const {save,add,detail,visit,share,remove}=b.dataset;
 if(visit){remember(visit);storeState();return}
 if(share){const url=new URL(share+'/',location.href).href;try{await navigator.clipboard.writeText(url);b.textContent='복사 완료'}catch{prompt('주소 복사',url)}return}
 if(remove){chosen=chosen.filter(x=>x!==remove);write('compare',chosen);sync();if(chosen.length)popup(chosen,true);else dialog.close();return}
 if(detail){remember(detail);popup([detail],false);return}
 if(b.id==='closeGallery'){dialog.close();return}
 if(save){saved=saved.includes(save)?saved.filter(x=>x!==save):[save,...saved];write('saved',saved);if(view==='저장')render();else sync();return}
 if(add){if(chosen.length===3&&!chosen.includes(add)){popup(chosen,true);return}
 chosen=chosen.includes(add)?chosen.filter(x=>x!==add):[...chosen,add];write('compare',chosen);sync();return}
 if(b.id==='compare'){if(chosen.length)popup(chosen,true);else $('found').textContent='카드에서 + 비교를 눌러 주세요';return}
 if(b.id==='clearAll'||b.id==='again')reset();
 else if(b.parentElement.id==='views'){view=b.textContent;render()}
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
if(history.state?.view){const v=history.state;controls.forEach(k=>$(k).value=v[k]||'');view=v.view;mobile=v.mobile}
function refreshLists(key){
 if(!key||key==='oa-compare'){
  chosen=read('compare').slice(0,3);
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
