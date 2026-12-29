/* 소엘 스킨 — 쇼핑몰 기능 (리필 파우치 · 피부 타입 테스트 · 루틴 포함) (장바구니 · 찜 · 검색 · 주문 · 관리자 데모). 데이터는 브라우저 localStorage 에만 저장됩니다. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const G=window.gsap,PM=window.PM||{ready:[]},S=window.SHOP;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem('os-'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('os-'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('os-'+k)}catch(e){}}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원',num=n=>Math.round(n).toLocaleString('ko-KR');
const SV=(p,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={heart:SV('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>'),bag:SV('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
 plus:SV('<path d="M12 5v14M5 12h14"/>'),minus:SV('<path d="M5 12h14"/>'),x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),check:SV('<path d="m5 12 5 5 9-10"/>'),
 star:SV('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>'),edit:SV('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>'),trash:SV('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')};
const FREE=30000,SHIP=3000;
const CAT=Object.fromEntries(S.cats.map(c=>[c.id,c]));
const LIFE={cleanse:['img/e-pump.webp','img/e-jar.webp'],toner:['img/e-dropper.webp','img/e-hands.webp'],serum:['img/e-amber.webp','img/e-oil.webp'],cream:['img/e-balm.webp','img/e-jar.webp'],sun:['img/e-hands.webp','img/e-dropper.webp'],body:['img/e-massage.webp','img/e-oil.webp']};

/* ---------- products (관리자 수정 반영) ---------- */
const ov=LS.get('pov',{}),added=LS.get('padd',[]);
const ALL=[...S.products,...added].map(p=>Object.assign({},p,ov[p.id]||{})).filter(p=>!p.deleted);
const PRODUCTS=ALL.filter(p=>!p.hidden);
const byId=id=>ALL.find(p=>p.id===id);
const disc=p=>p.orig>p.price?Math.round((1-p.price/p.orig)*100):0;
const sizeAdd=(p,s)=>((p.sizes||[]).find(x=>x.n===s)||{add:0}).add;

/* ---------- toast ---------- */
const toast=(msg,o={})=>{const t=document.createElement('div');t.className='toast';
 t.innerHTML=(o.img?`<img src="${o.img}" alt="">`:`<span class="ti">${o.icon||IC.check}</span>`)+`<span>${msg}</span>`+(o.link?`<a href="${o.link[1]}">${o.link[0]}</a>`:'');
 $('#toasts').appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),450)},o.ms||2600)};
const lock=on=>{const l=PM.lenis;if(l)on?l.stop():l.start();document.documentElement.style.overflow=on&&!l?'hidden':''};

/* ---------- cart / wish ---------- */
const cart=()=>LS.get('cart',[]);
const wish=()=>LS.get('wish',[]);
const subP=v=>Math.round(v*.8/100)*100;
const itemPrice=it=>{const p=byId(it.id);if(!p)return 0;const v=p.price+sizeAdd(p,it.size);return it.sub?subP(v):v};
const itemOrig=it=>{const p=byId(it.id);return p?(p.orig>p.price?p.orig:p.price)+sizeAdd(p,it.size):0};
const optText=it=>[it.size,it.sub?'리필 파우치':''].filter(Boolean).join(' · ');
const setCart=(c,bump)=>{LS.set('cart',c.filter(it=>byId(it.id)));syncBadges(bump);renderDrawer();document.dispatchEvent(new CustomEvent('cart'))};
const cartCount=()=>cart().reduce((a,b)=>a+b.qty,0);
const cartTotal=(list=cart())=>list.reduce((a,it)=>a+itemPrice(it)*it.qty,0);
function syncBadges(bump){
 const n=cartCount(),w=wish().length;
 $$('[data-cart-count]').forEach(b=>{b.textContent=n;b.hidden=!n;if(bump){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}});
 $$('[data-cart-count2]').forEach(b=>b.textContent=n);
 $$('[data-wish-count]').forEach(b=>{b.textContent=w;b.hidden=!w});
 $$('[data-cart-total]').forEach(b=>b.textContent=won(cartTotal()));
 $$('[data-shipbar]').forEach(sb=>{const t=cartTotal(),left=FREE-t;
  sb.querySelector('p').innerHTML=!t?`<b>${num(FREE)}원</b> 이상 담으면 무료배송이에요`:left>0?`<b>${num(left)}원</b>만 더 담으면 무료배송!`:`축하해요! <b>무료배송</b> 혜택이 적용됐어요`;
  sb.querySelector('i').style.width=Math.min(100,t/FREE*100)+'%'});
}
function fly(img){
 const target=$('[data-open-cart]');if(!img||!target||!G||RM)return;
 const a=img.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width)return;
 const c=document.createElement('img');c.src=img.currentSrc||img.src;c.className='fly';
 Object.assign(c.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});document.body.appendChild(c);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 G.timeline({onComplete:()=>c.remove()}).to(c,{x:dx,duration:.85,ease:'power2.inOut'},0).to(c,{y:dy,duration:.85,ease:'back.in(1.4)'},0)
  .to(c,{scale:.08,borderRadius:'50%',opacity:.6,duration:.85,ease:'power2.in'},0);
}
function addToCart(id,o={}){
 const p=byId(id);if(!p)return false;
 if(p.stock<=0){toast('품절된 상품이에요. 재입고 알림을 신청해 주세요.',{icon:IC.x});return false}
 const color='',size=o.size||(p.sizes[0]||{}).n||'',sub=o.sub||'',qty=Math.max(1,o.qty||1);
 const key=[id,size,sub].join('|');
 const apply=()=>{const c=cart(),f=c.find(it=>it.key===key);if(f)f.qty=Math.min(99,f.qty+qty);else c.unshift({key,id,color,size,sub,qty});setCart(c,true)};
 fly(o.img);setTimeout(apply,RM?0:700);
 if(!o.silent)toast(sub?'리필 파우치로 담았어요':'장바구니에 담았어요',{img:p.img,link:['보기','cart.html']});
 return true;
}
function toggleWish(id,btn){
 let w=wish();const on=!w.includes(id);w=on?[id,...w]:w.filter(x=>x!==id);LS.set('wish',w);syncBadges();
 $$(`[data-wish="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 if(btn){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
 toast(on?'찜 목록에 담았어요':'찜을 해제했어요',{icon:IC.heart,link:on?['찜 목록','mypage.html#wish']:null});
 return on;
}

/* ---------- card ---------- */
function card(p,o={}){
 const d=disc(p),w=wish().includes(p.id);
 return `<article class="pc" data-id="${p.id}">
 <div class="pc-media"><a class="pc-img" href="product.html?id=${p.id}" data-cursor="View" tabindex="-1"><img class="i1" src="${p.img}" alt="${esc(p.name)}" loading="lazy"><img class="i2" src="${p.img2||p.img}" alt="" loading="lazy">${p.badge?`<span class="badge ${p.badge}">${p.badge}</span>`:''}${o.rank?`<span class="rank">${o.rank}</span>`:''}${p.sub?'<span class="subtag">리필 가능</span>':''}${p.stock<=0?'<span class="soldout">SOLD OUT</span>':''}</a>
 <button type="button" class="pc-wish${w?' on':''}" data-wish="${p.id}" aria-pressed="${w}" aria-label="${esc(p.name)} 찜하기">${IC.heart}</button>
 ${p.stock>0?`<button type="button" class="pc-add" data-add="${p.id}">${IC.bag}<span>장바구니 담기</span></button>`:''}</div>
 <div class="pc-info"><small>${esc(p.brand)}</small><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
 <p class="pc-price">${d?`<em>${d}%</em>`:''}<b>${won(p.price)}</b>${d?`<s>${num(p.orig)}</s>`:''}</p>
 <p class="pc-rate">${IC.star}${p.rating} <span>(${num(p.reviews)})</span></p>
 <p class="pc-org">${esc(p.skin||'')}${p.sizes&&p.sizes[0]?` · ${esc(p.sizes[0].n)}`:''}</p>${o.deal?`<div class="deal"><div><i style="width:${o.deal}%"></i></div><span>${o.deal}% 판매</span></div>`:''}</div></article>`;
}
const animIn=(els)=>{if(G&&!RM&&els.length)G.fromTo(els,{y:36,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:'expo.out',stagger:.05,clearProps:'transform'})};

/* ---------- global events ---------- */
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){e.preventDefault();const pc=a.closest('.pc');addToCart(a.dataset.add,{img:pc&&pc.querySelector('.i1')});return}
 const w=e.target.closest('[data-wish]');if(w){e.preventDefault();toggleWish(w.dataset.wish,w);return}
 if(e.target.closest('[data-open-cart]')){openDrawer(true);return}
 if(e.target.closest('[data-close-cart]')||e.target.id==='dim'){openDrawer(false);closeFilter();return}
 if(e.target.closest('[data-open-search]')){openSearch(true);return}
 if(e.target.closest('[data-close-search]')){openSearch(false);return}
 const go=e.target.closest('[data-go-checkout]');if(go){if(!cart().length){e.preventDefault();toast('장바구니가 비어 있어요',{icon:IC.bag});return}LS.set('checkout',cart())}
});
addEventListener('keydown',e=>{if(e.key==='Escape'){openDrawer(false);openSearch(false);closeFilter();$$('.modal.open').forEach(m=>closeModal(m))}});

/* announcement */
(()=>{const ps=$$('.ann p');if(ps.length<2||RM)return;let i=0;setInterval(()=>{const cur=ps[i];cur.classList.remove('on');cur.classList.add('out');setTimeout(()=>cur.classList.remove('out'),800);i=(i+1)%ps.length;ps[i].classList.add('on')},3600)})();
/* active nav */
(()=>{const q=new URLSearchParams(location.search),page=location.pathname.split('/').pop()||'index.html';
 $$('.g').forEach(a=>{const h=a.getAttribute('href'),u=new URL(h,location.href);const cat=u.searchParams.get('cat');
  if(page==='shop.html'&&((cat&&cat===q.get('cat'))||(!cat&&!q.get('cat'))))a.classList.add('on')})})();
/* mega menu */
(()=>{const hd=$('header.hd'),gnb=$('.gnb');if(!gnb||!FINE)return;let t;
 gnb.addEventListener('mouseenter',()=>{clearTimeout(t);document.body.classList.add('mega-open')});
 hd.addEventListener('mouseleave',()=>{t=setTimeout(()=>document.body.classList.remove('mega-open'),180)});
 $('.mega').addEventListener('mouseenter',()=>clearTimeout(t));
 $$('.hicons, .logo').forEach(el=>el.addEventListener('mouseenter',()=>document.body.classList.remove('mega-open')))})();
/* account icon */
$$('[data-acc]').forEach(a=>{if(!LS.get('user'))a.href='account.html'});

/* drawer */
const drawer=$('#drawer'),dim=$('#dim');
function openDrawer(on){if(!drawer)return;drawer.classList.toggle('open',on);dim.classList.toggle('on',on);drawer.setAttribute('aria-hidden',!on);drawer.inert=!on;lock(on);
 if(on){renderDrawer();setTimeout(()=>$('[data-close-cart]').focus(),100)}}
function renderDrawer(){const el=$('#drlist');if(!el)return;const c=cart();
 el.innerHTML=c.length?c.map(it=>{const p=byId(it.id);return `<div class="dr-item" data-key="${esc(it.key)}"><a href="product.html?id=${p.id}"><img src="${p.img}" alt="" loading="lazy"></a><div><h3>${esc(p.name)}</h3><p>${esc(optText(it))}</p>
  <div class="qty"><button type="button" data-dq="-1" aria-label="수량 줄이기">${IC.minus}</button><input value="${it.qty}" aria-label="수량" readonly><button type="button" data-dq="1" aria-label="수량 늘리기">${IC.plus}</button></div></div>
  <div style="text-align:right"><button type="button" class="rm" data-drm aria-label="삭제">${IC.x}</button><p class="pr">${won(itemPrice(it)*it.qty)}</p></div></div>`}).join('')
 :`<div class="dr-empty">${IC.bag}<b>장바구니가 비어 있어요</b>마음에 드는 물건을 담아 보세요.<br><a href="shop.html">쇼핑하러 가기</a></div>`;
}
if(drawer)drawer.addEventListener('click',e=>{const row=e.target.closest('.dr-item');if(!row)return;const key=row.dataset.key,c=cart(),it=c.find(x=>x.key===key);if(!it)return;
 const q=e.target.closest('[data-dq]');if(q){it.qty=Math.max(1,Math.min(99,it.qty+ +q.dataset.dq));setCart(c)}
 if(e.target.closest('[data-drm]')){setCart(c.filter(x=>x.key!==key));toast('장바구니에서 뺐어요',{icon:IC.trash})}});

/* search */
const srch=$('#srch');
function openSearch(on){if(!srch)return;srch.classList.toggle('open',on);lock(on);if(on){setTimeout(()=>$('#sq').focus(),80);liveSearch()}}
const match=(p,q)=>{q=q.trim().toLowerCase();if(!q)return true;return [p.name,p.en,p.brand,(CAT[p.cat]||{}).ko,p.skin,(p.ing||[]).join(' '),p.sub?'리필':''].join(' ').toLowerCase().includes(q)};
function liveSearch(){const q=($('#sq')||{}).value||'',box=$('#sres');if(!box)return;
 const list=(q.trim()?PRODUCTS.filter(p=>match(p,q)):[...PRODUCTS].sort((a,b)=>b.sold-a.sold)).slice(0,8);
 const hl=s=>{const t=esc(s);if(!q.trim())return t;const i=s.toLowerCase().indexOf(q.trim().toLowerCase());return i<0?t:esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.trim().length))+'</mark>'+esc(s.slice(i+q.trim().length))};
 box.innerHTML=(q.trim()?'':'<p class="s-none" style="grid-column:1/-1">지금 많이 찾는 상품</p>')+(list.length?list.map(p=>`<a class="s-item" href="product.html?id=${p.id}"><img src="${p.img}" alt="" loading="lazy"><div><b>${hl(p.name)}</b><span>${won(p.price)}</span></div></a>`).join(''):`<p class="s-none">‘${esc(q)}’에 맞는 상품이 없어요.</p>`)}
if(srch){$('#sq').addEventListener('input',liveSearch);srch.addEventListener('click',e=>{if(e.target===srch)openSearch(false)})}

/* newsletter */
$$('[data-newsletter]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const i=f.querySelector('input');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)){f.classList.add('bad');i.focus();toast('이메일 주소를 확인해 주세요',{icon:IC.x});return}
 f.classList.remove('bad');i.value='';toast('구독 완료! 10% 쿠폰을 보내 드렸어요 (데모)',{icon:IC.check})}));

/* modal helpers */
let lastFocus;
function openModal(m){lastFocus=document.activeElement;m.classList.add('open');lock(true);const f=m.querySelector('input,textarea,select,button:not([data-mx])');setTimeout(()=>f&&f.focus(),80)}
function closeModal(m){m.classList.remove('open');lock(false);lastFocus&&lastFocus.focus&&lastFocus.focus()}
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-mx]'))closeModal(m)}));

/* filter drawer (shop) */
function closeFilter(){const f=$('#filters');if(f&&f.classList.contains('open')){f.classList.remove('open');dim.classList.remove('on');lock(false)}}

/* number tween */
function tween(el,to,fmt=won,dur=.7){if(!el)return;const from=+(el.dataset.v||0);el.dataset.v=to;if(!G||RM||from===to){el.textContent=fmt(to);return}
 const o={v:from};G.to(o,{v:to,duration:dur,ease:'power2.out',onUpdate:()=>el.textContent=fmt(o.v)})}

/* deterministic random */
const rng=seed=>{let s=0;for(const ch of seed)s=(s*31+ch.charCodeAt(0))>>>0;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296};
const dayStr=(d,o)=>`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`+(o?` ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`:'');
const W=['일','월','화','수','목','금','토'];
const arrive=()=>{const d=new Date();let add=d.getHours()<14?1:2;while(add>0){d.setDate(d.getDate()+1);if(d.getDay()&&d.getDay()<6)add--}return `${d.getMonth()+1}/${d.getDate()}(${W[d.getDay()]})`};

const page=document.body.dataset.page;
const params=new URLSearchParams(location.search);

/* ================= HOME ================= */
if(page==='home'){
 PM.ready.push(()=>{if(RM)return;
  G.fromTo('.sh-img',{clipPath:'inset(10% 10% 0% 10% round 999px 999px 36px 36px)'},{clipPath:'inset(0% 0% 0% 0% round 999px 999px 36px 36px)',duration:1.8,ease:'expo.out',delay:.2});
  G.fromTo('.sh-img img',{scale:1.25},{scale:1,duration:2.4,ease:'expo.out',delay:.2});
  G.from('.sh-tag',{y:50,autoAlpha:0,duration:1.1,ease:'expo.out',delay:1});
  G.from('.sh-stamp',{scale:0,rotate:-120,duration:1.2,ease:'back.out(1.6)',delay:1.2});
  G.to('.sh-img img',{yPercent:6,ease:'none',scrollTrigger:{trigger:'.s-hero',start:'top top',end:'bottom top',scrub:true}});
 });
 const mini=(p,i,tag)=>`<li data-l="${p.id}"><em>${tag||('0'+(i+1))}</em><img src="${p.img}" alt="" loading="lazy"><div><small>${esc((CAT[p.cat]||{}).ko)}</small><b><a href="product.html?id=${p.id}">${esc(p.name)}</a></b><span>${esc(p.sizes[0].n)} · ${won(p.price)}</span></div><button type="button" data-add-one="${p.id}" aria-label="${esc(p.name)} 담기">${IC.plus}</button></li>`;
 const addAll=(ids,sel,msg)=>{ids=ids.filter(id=>{const p=byId(id);return p&&p.stock>0});ids.forEach((id,i)=>setTimeout(()=>addToCart(id,{img:$(`${sel} li[data-l="${id}"] img`),silent:true}),i*140));setTimeout(()=>toast(msg.replace('N',ids.length),{icon:IC.bag,link:['장바구니','cart.html']}),ids.length*140+300)};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-add-one]');if(b)addToCart(b.dataset.addOne,{img:b.closest('li').querySelector('img')})});
 // 피부 타입 테스트
 const steps=$$('.qz-step'),ans={},T={dry:'건성',oily:'지성',combi:'복합성',sens:'민감성'},C={hydra:'수분',calm:'편안함',bright:'생기',fresh:'산뜻함'};
 let qi=0;
 const showQ=i=>{qi=i;steps.forEach((f,k)=>f.hidden=k!==i);$('#qzRes').hidden=true;$('#qzNum').textContent=`${i+1} / ${steps.length}`;$('#qzBar').style.width=(i/steps.length*100)+'%';$('#qzBack').hidden=!i;
  $$('button',steps[i]).forEach(b=>b.classList.toggle('on',ans[steps[i].dataset.q]===b.dataset.v));if(G&&!RM)G.from($$('legend,button',steps[i]),{y:16,autoAlpha:0,stagger:.05,duration:.6,ease:'expo.out'})};
 const pick=()=>{ans.type=ans.type||'combi';ans.care=ans.care||'hydra';ans.steps=ans.steps||'5';const t=ans.type,c=ans.care;
  const cl=t==='dry'?'p02':'p01',tn=t==='dry'?'p04':'p03',se=c==='bright'?'p06':(c==='calm'&&t!=='oily'?'p07':'p05'),cr=(t==='oily'||t==='combi'||c==='fresh')?'p09':'p08',sn=(t==='sens'||c==='calm')?'p12':'p13';
  return ans.steps==='3'?[tn,se,cr]:[cl,tn,se,cr,sn]};
 const showRes=save=>{const ids=pick();steps.forEach(f=>f.hidden=true);$('#qzRes').hidden=false;$('#qzBack').hidden=false;$('#qzNum').textContent='결과';$('#qzBar').style.width='100%';
  $('#qzTitle').innerHTML=`<b>${T[ans.type]}</b> · ${C[ans.care]}${((C[ans.care].charCodeAt(C[ans.care].length-1)-0xac00)%28)?'을':'를'} 원하는 피부를 위한 <b>${ids.length}단계</b> 루틴`;
  $('#qzList').innerHTML=ids.map((id,i)=>mini(byId(id),i)).join('');$('#qzTotal').textContent=won(ids.reduce((a,id)=>a+byId(id).price,0));
  if(save)LS.set('skin',{...ans,ids,date:new Date().toISOString()});animIn($$('#qzList li'))};
 $('#qzBox').addEventListener('click',e=>{const b=e.target.closest('.qz-opts button');if(!b)return;const k=b.closest('.qz-step').dataset.q;ans[k]=b.dataset.v;$$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));
  setTimeout(()=>qi<steps.length-1?showQ(qi+1):showRes(true),RM?0:260)});
 $('#qzBack').addEventListener('click',()=>showQ($('#qzRes').hidden?Math.max(0,qi-1):steps.length-1));
 $('#qzAgain').addEventListener('click',()=>{Object.keys(ans).forEach(k=>delete ans[k]);showQ(0)});
 $('#qzAll').addEventListener('click',()=>addAll(pick(),'#qzList','추천 루틴 N개를 모두 담았어요'));
 const saved=LS.get('skin');if(saved&&saved.type){Object.assign(ans,{type:saved.type,care:saved.care,steps:saved.steps});showRes(false)}else showQ(0);
 // 베스트
 const renderBest=cat=>{$('#bestGrid').innerHTML=PRODUCTS.filter(p=>cat==='all'||p.cat===cat).sort((a,b)=>b.sold-a.sold).slice(0,8).map((p,i)=>card(p,{rank:i+1})).join('');animIn($$('#bestGrid .pc'))};
 $('#bestTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#bestTabs button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});renderBest(b.dataset.cat)});
 renderBest('all');
 // 성분으로 고르기
 const ING=window.ING||{};const showIng=k=>{$$('#ingTabs button').forEach(b=>{const on=b.dataset.ing===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  $('#ingDesc').innerHTML=`<b>${esc(k)}</b> <small>${esc((ING[k]||[])[0]||'')}</small><br>${esc((ING[k]||[])[1]||'')}`;
  $('#ingGrid').innerHTML=PRODUCTS.filter(p=>(p.ing||[]).includes(k)).slice(0,3).map(p=>card(p)).join('')+`<a class="ing-more" href="shop.html?ing=${encodeURIComponent(k)}">${esc(k)} 제품 모두 보기 →</a>`;animIn($$('#ingGrid .pc'))};
 $('#ingTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showIng(b.dataset.ing)});
 const firstIng=$('#ingTabs button');if(firstIng)showIng(firstIng.dataset.ing);
 // 아침 · 저녁 루틴
 const RT={am:{ids:['p01','p03','p05','p12'],tags:['세안','정돈','세럼','자외선 차단'],tip:'아침에는 가볍게, 마지막은 꼭 선크림으로.'},pm:{ids:['p02','p03','p07','p08'],tags:['클렌징','정돈','앰플','보습'],tip:'저녁에는 꼼꼼히 지우고 촉촉하게 마무리.'}};
 let rt='am';const showRt=k=>{rt=k;const R=RT[k];$$('#rtTabs button').forEach(b=>{const on=b.dataset.rt===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  $('#rtList').innerHTML=R.ids.map((id,i)=>mini(byId(id),i,`STEP ${i+1} · ${R.tags[i]}`)).join('');$('#rtTip').textContent=R.tip;$('#rtTotal').textContent=won(R.ids.reduce((a,id)=>a+byId(id).price,0));animIn($$('#rtList li'))};
 $('#rtTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showRt(b.dataset.rt)});showRt('am');
 $('#rtAll').addEventListener('click',()=>addAll(RT[rt].ids,'#rtList',(rt==='am'?'아침':'저녁')+' 루틴 N개를 모두 담았어요'));
 // 후기 (예시)
 const TY=['건성','지성','복합성','민감성'];
 const rv=(i)=>{const p=PRODUCTS[(i*5)%PRODUCTS.length];return `<div class="rv-card"><img src="${p.img}" alt="" loading="lazy"><div><span class="stars" style="--r:${i%4?5:4.5}"></span><p>${esc(S.rv.t[i%S.rv.t.length])}</p><small>${S.rv.n[i%S.rv.n.length]} · ${TY[i%4]} · ${esc(p.name)} · 예시 후기</small></div></div>`};
 $('#rvRow1').innerHTML=[0,1,2,3,4,5].map(rv).join('');$('#rvRow2').innerHTML=[6,7,8,9,10,11].map(rv).join('');
}

/* ================= SHOP ================= */
if(page==='shop'){
 const st={cat:params.get('cat')||'',q:params.get('q')||'',sort:params.get('sort')||'rec',sale:params.get('sale')==='1',stock:false,price:'',colors:new Set(),sub:false,shown:8};
 if(st.cat&&!CAT[st.cat])st.cat='';
 const grid=$('#shopGrid'),colorsAll=[...new Set(PRODUCTS.flatMap(p=>p.ing||[]))];
 $('#fColor').innerHTML=colorsAll.map(n=>`<button type="button" data-c="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('');
 $('#sort').value=st.sort;$('#fSale').checked=st.sale;
 if(params.get('refill')==='1'){st.sub=true;$('#fSub').checked=true}
 const ig=params.get('ing');if(ig&&colorsAll.includes(ig)){st.colors.add(ig);const b=$(`#fColor button[data-c="${CSS.escape(ig)}"]`);if(b){b.classList.add('on');b.setAttribute('aria-pressed','true')}}
 const head=()=>{const c=CAT[st.cat];$('#shopTitle').textContent=c?c.en:(st.q?'Search':'Shop All');$('#shopLead').textContent=c?`${c.ko} — 소엘 스킨 ${c.ko} 라인업`:(st.q?`‘${st.q}’ 검색 결과`:'소엘 스킨의 모든 제품');
  $('#crumbCat').textContent=c?c.ko:(st.q?'검색':'전체 상품');document.title=(c?c.ko:(st.q?`‘${st.q}’ 검색`:'전체 상품'))+' — 소엘 스킨 (E-COMMERCE 샘플)';
  $$('#catChips a').forEach(a=>a.classList.toggle('on',a.dataset.c===st.cat))};
 head();
 const list=()=>{let l=PRODUCTS.filter(p=>(!st.cat||p.cat===st.cat)&&match(p,st.q)&&(!st.sale||p.orig>p.price)&&(!st.stock||p.stock>0)&&(!st.colors.size||(p.ing||[]).some(i=>st.colors.has(i)))&&(!st.sub||p.sub));
  if(st.price){const [a,b]=st.price.split('-').map(Number);l=l.filter(p=>p.price>=a&&p.price<=b)}
  const f={rec:(a,b)=>a.order-b.order,new:(a,b)=>(b.badge==='NEW')-(a.badge==='NEW')||b.order-a.order,best:(a,b)=>b.sold-a.sold,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,review:(a,b)=>b.reviews-a.reviews}[st.sort]||(()=>0);
  return l.sort(f)};
 const syncURL=()=>{const u=new URLSearchParams();if(st.cat)u.set('cat',st.cat);if(st.q)u.set('q',st.q);if(st.sort!=='rec')u.set('sort',st.sort);if(st.sale)u.set('sale','1');history.replaceState(null,'','shop.html'+(u.toString()?'?'+u:''))};
 const render=(keep)=>{const l=list(),n=Math.min(l.length,st.shown);const prevN=keep?grid.children.length:0;
  if(!keep)grid.innerHTML=l.slice(0,n).map(p=>card(p)).join('');else grid.insertAdjacentHTML('beforeend',l.slice(prevN,n).map(p=>card(p)).join(''));
  $('#resCount').textContent=l.length;$('#resQ').textContent=st.q?`‘${st.q}’`:'';$('#resQ').hidden=!st.q;
  $('#shopEmpty').hidden=!!l.length;$('.more').hidden=!l.length;
  $('#moreTxt').textContent=`${l.length}개 중 ${n}개를 보고 있어요`;$('#moreBar').style.width=(l.length?n/l.length*100:0)+'%';$('#moreBtn').hidden=n>=l.length;
  animIn([...grid.children].slice(prevN));if(window.ScrollTrigger)ScrollTrigger.refresh()};
 const rerender=()=>{st.shown=8;syncURL();render()};
 // skeleton
 grid.innerHTML=Array.from({length:8},()=>'<div class="pc skel"><div class="pc-img"></div><div class="pc-info"><i></i><i></i></div></div>').join('');
 setTimeout(()=>render(),RM?0:450);
 $('#catChips').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();st.cat=a.dataset.c;head();rerender()});
 $('#sort').addEventListener('change',e=>{st.sort=e.target.value;rerender()});
 $('#fPrice').addEventListener('change',e=>{st.price=e.target.value;rerender()});
 $('#fColor').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;st.colors.has(c)?st.colors.delete(c):st.colors.add(c);b.classList.toggle('on');b.setAttribute('aria-pressed',st.colors.has(c));rerender()});
 $('#fSale').addEventListener('change',e=>{st.sale=e.target.checked;rerender()});
 $('#fStock').addEventListener('change',e=>{st.stock=e.target.checked;rerender()});
 $('#fSub').addEventListener('change',e=>{st.sub=e.target.checked;rerender()});
 const reset=()=>{st.price='';st.colors.clear();st.sale=false;st.sub=false;$('#fSub').checked=false;st.stock=false;st.q='';$('#fSale').checked=false;$('#fStock').checked=false;$('#fPrice input').checked=true;$$('#fColor button').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')});head();rerender()};
 $('#fReset').addEventListener('click',reset);$('[data-reset2]').addEventListener('click',reset);
 $('#moreBtn').addEventListener('click',()=>{st.shown+=8;render(true)});
 $$('[data-cols]').forEach(b=>b.addEventListener('click',()=>{$$('[data-cols]').forEach(x=>x.classList.toggle('on',x===b));grid.classList.toggle('g3',b.dataset.cols==='3');grid.classList.toggle('g4',b.dataset.cols==='4');if(window.ScrollTrigger)ScrollTrigger.refresh()}));
 $('[data-open-filter]').addEventListener('click',()=>{$('#filters').classList.add('open');dim.classList.add('on');lock(true)});
 $('[data-close-filter]').addEventListener('click',closeFilter);
 if(st.q)$('#sq').value=st.q;
}

/* ================= PRODUCT ================= */
if(page==='product'){
 const p=byId(params.get('id'))||PRODUCTS[0];
 const c=CAT[p.cat]||{ko:'',en:''};
 const imgs=[p.img,p.img2,...(LIFE[p.cat]||[])];
 let sel={color:'',size:(p.sizes[0]||{}).n,sub:'',qty:1},gi=0;
 document.title=`${p.name} — 소엘 스킨 (E-COMMERCE 샘플)`;
 $('#pdCatLink').textContent=c.ko;$('#pdCatLink').href='shop.html?cat='+p.cat;$('#pdCrumb').textContent=p.name;
 $('#pdBrand').textContent=p.brand;$('#pdBrand').href='shop.html?q='+encodeURIComponent(p.brand);
 $('#pdName').textContent=p.name;$('#pdEn').textContent=p.en;
 const myRv=()=>(LS.get('rv',{})[p.id]||[]);
 const rvTotal=()=>p.reviews+myRv().length;
 $('#pdRate').innerHTML=`<span class="stars" style="--r:${p.rating}"></span><b>${p.rating}</b><span>리뷰 ${num(rvTotal())}개</span>`;
 const d=disc(p);$('#pdPrice').innerHTML=`${d?`<em>${d}%</em>`:''}<b>${won(p.price)}</b>${d?`<s>${won(p.orig)}</s>`:''}`;
 $('#pdCoupon').textContent=won(p.price-Math.min(p.price*.1,30000));
 $('#pdShip').textContent=p.price>=FREE?'무료배송':'3,000원 (3만원 이상 무료)';$('#pdArrive').textContent=p.stock>0?`지금 주문하면 ${arrive(p)} 도착 예정`:'재입고 예정';$('#pdOrigin').textContent=p.skin||'';$('#pdKeep').textContent=(p.ing||[]).join(' · ');
 $('#pdPoint').textContent=`최대 ${won(p.price*.05)} 적립 (회원 등급별)`;
 $('#pdNotice').innerHTML=[['내용물의 용량 또는 중량',p.sizes.map(x=>x.n).join(' / ')],['제품 주요 사양',`추천 피부: ${p.skin||'모든 피부'}`],['사용기한 또는 개봉 후 사용기간','제조일로부터 24개월 · 개봉 후 12개월 (예시)'],['사용방법','상세 정보 참고'],['화장품제조업자 및 책임판매업자','○○코스메틱 / (주)소엘스킨 (가상)'],['제조국','대한민국 (예시)'],['주요 성분',`${(p.ing||[]).join(', ')} 등 · 전성분은 상세 이미지 참고`],['기능성 화장품 심사 여부',p.cat==='sun'?'자외선 차단 기능성 (예시)':'해당 없음 (예시)'],['사용할 때의 주의사항','이상이 있는 경우 사용을 중지하고 전문의 등과 상담하세요.'],['품질보증기준','관련 법 및 소비자분쟁해결기준에 따름'],['소비자 상담','소엘 스킨 고객센터 1600-0000 (예시)']].map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('');
 // gallery
 const gImg=$('#gImg');
 $('#gThumbs').innerHTML=imgs.map((s,i)=>`<button type="button" role="tab" class="${i?'':'on'}" data-g="${i}" aria-label="이미지 ${i+1}" aria-selected="${!i}"><img src="${s}" alt=""></button>`).join('');
 $('#gDots').innerHTML=imgs.map((s,i)=>`<button type="button" class="${i?'':'on'}" data-g="${i}" aria-label="이미지 ${i+1}"></button>`).join('');
 const showG=i=>{gi=(i+imgs.length)%imgs.length;$$('[data-g]').forEach(b=>{const on=+b.dataset.g===gi;b.classList.toggle('on',on);if(b.closest('#gThumbs'))b.setAttribute('aria-selected',on)});
  if(G&&!RM){G.to(gImg,{opacity:0,duration:.2,onComplete:()=>{gImg.src=imgs[gi];G.fromTo(gImg,{opacity:0,scale:1.04},{opacity:1,scale:1,duration:.6,ease:'expo.out'})}})}else gImg.src=imgs[gi];
  $('#gLens').style.backgroundImage=`url(${imgs[gi]})`};
 gImg.src=imgs[0];gImg.alt=p.name;$('#gLens').style.backgroundImage=`url(${imgs[0]})`;
 if(p.badge){$('#gBadge').hidden=false;$('#gBadge').textContent=p.badge;$('#gBadge').className='badge g-badge '+p.badge}
 $('.gal').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)showG(+b.dataset.g)});
 const gm=$('#gMain');
 if(FINE){gm.addEventListener('mousemove',e=>{const r=gm.getBoundingClientRect();gm.classList.add('zoom');$('#gLens').style.backgroundPosition=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`});gm.addEventListener('mouseleave',()=>gm.classList.remove('zoom'))}
 let tx=0;gm.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});gm.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>40)showG(gi+(dx<0?1:-1))});
 // options
 const so=$('#pdSubOpt');so.hidden=!p.sub;
 $('#pdSizes').innerHTML=p.sizes.map((x,i)=>`<button type="button" role="radio" class="${i?'':'on'}" data-size="${esc(x.n)}" aria-checked="${!i}">${esc(x.n)}${x.add?`<small>+${num(x.add)}원</small>`:''}</button>`).join('');
 const unit=()=>{const v=p.price+sizeAdd(p,sel.size);return sel.sub?subP(v):v};
 const upTotal=()=>{tween($('#pdTotal'),unit()*sel.qty);$('#pdQty').value=sel.qty;const v=p.price+sizeAdd(p,sel.size);$('#pdOncePrice').textContent=won(v);$('#pdSubPrice').textContent=won(subP(v))};
 so.addEventListener('click',e=>{const m=e.target.closest('[data-mode]'),c=e.target.closest('[data-cyc]');
  if(m){const on=m.dataset.mode==='sub';$$('[data-mode]',so).forEach(x=>{x.classList.toggle('on',x===m);x.setAttribute('aria-checked',x===m)});sel.sub=on?'리필':'';upTotal()}});
 $('#pdSizes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel.size=b.dataset.size;$$('#pdSizes button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)});upTotal()});
 $('[data-qty]').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;sel.qty=Math.max(1,Math.min(99,sel.qty+ +b.dataset.q));upTotal()});
 $('#pdQty').addEventListener('change',e=>{sel.qty=Math.max(1,Math.min(99,parseInt(e.target.value)||1));upTotal()});
 const stockEl=$('#pdStock');
 if(p.stock<=0){stockEl.textContent='일시 품절';stockEl.className='stock low';$('#pdCart').disabled=true;$('#pdBuy').innerHTML='<span>재입고 알림 신청</span>';$('[data-mbuy]').textContent='재입고 알림'}
 else if(p.stock<=10){stockEl.textContent=`품절 임박 · 남은 수량 ${p.stock}개`;stockEl.className='stock low'}else stockEl.textContent='재고 있음';
 upTotal();
 const add=()=>addToCart(p.id,{size:sel.size,sub:sel.sub,qty:sel.qty,img:gImg});
 const buy=()=>{if(p.stock<=0){toast('재입고되면 알려 드릴게요 (데모)',{icon:IC.check});return}
  LS.set('checkout',[{key:[p.id,sel.size,sel.sub].join('|'),id:p.id,color:'',size:sel.size,sub:sel.sub,qty:sel.qty}]);location.href='checkout.html'};
 $('#pdCart').addEventListener('click',add);$('#pdBuy').addEventListener('click',buy);$('[data-mcart]').addEventListener('click',add);$('[data-mbuy]').addEventListener('click',buy);
 const wb=[$('#pdWish'),$('[data-mwish]')];wb.forEach(b=>{b.dataset.wish=p.id;const on=wish().includes(p.id);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 // detail
 $('#dtTitle').innerHTML=`${esc(p.en)},<br><em>${esc(p.name)}</em>`;$('#dtLead').textContent=p.desc;
 $('#dtImg1').src=(LIFE[p.cat]||[p.img])[0];$('#dtImg2').src=p.img2;$('#dtImg3').src=(LIFE[p.cat]||[p.img])[1]||p.img;
 // tabs scrollspy
 $('#tabRv').textContent=num(rvTotal());
 const tabs=$$('#pdTabs a');const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)tabs.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
 ['detail','reviews','qna','related'].forEach(id=>io.observe($('#'+id)));
 // reviews
 const r=rng(p.id);const p5=Math.min(.95,Math.max(.4,(p.rating-4)*.95)),rest=1-p5;const dist=[p5,rest*.72,rest*.18,rest*.07,rest*.03];
 $('#rvAvg').textContent=p.rating;$('#rvStars').style.setProperty('--r',p.rating);$('#rvCnt').textContent=`${num(rvTotal())}개의 후기 (예시)`;
 $('#rvDist').innerHTML=dist.map((v,i)=>`<li><span>${5-i}점</span><div><i data-w="${(v*100).toFixed(1)}"></i></div><span>${Math.round(v*100)}%</span></li>`).join('');
 const distIO=new IntersectionObserver(es=>{if(es[0].isIntersecting){$$('#rvDist i').forEach(i=>i.style.width=i.dataset.w+'%');distIO.disconnect()}});distIO.observe($('#rvDist'));
 const ph=[p.img,p.img2,...(LIFE[p.cat]||[])].slice(0,4);$('#rvPhotos').innerHTML=ph.map((s,i)=>`<span ${i===3?`data-more="+${Math.round(p.reviews*.3)}"`:''}><img src="${s}" alt="" loading="lazy"></span>`).join('');
 const now=Date.now();
 const gen=Array.from({length:30},(_,i)=>{const sc=r()<p5?5:(r()<.8?4:3);return{n:S.rv.n[Math.floor(r()*8)],d:new Date(now-(i*2+r()*2)*864e5),s:sc,t:S.rv.t[Math.floor(r()*S.rv.t.length)],img:r()<.35?ph[Math.floor(r()*ph.length)]:'',h:Math.floor(r()*40),opt:p.sizes[Math.floor(r()*p.sizes.length)].n}});
 let rvSort='best',rvShown=5;const helped=new Set(LS.get('helped',[]));
 const rvList=()=>{let l=[...myRv().map(x=>({...x,d:new Date(x.d),mine:1})),...gen];if(rvSort==='new')l.sort((a,b)=>b.d-a.d);else if(rvSort==='photo')l=l.filter(x=>x.img);else l.sort((a,b)=>(b.mine||0)-(a.mine||0)||b.h-a.h);return l};
 const renderRv=()=>{const l=rvList();$('#rvList').innerHTML=l.slice(0,rvShown).map((x,i)=>{const k=p.id+'-'+x.n+x.d.getTime();return `<li><div class="rv-who"><b>${esc(x.n)}${x.mine?'<span class="rv-mine">내 리뷰</span>':''}</b><small>${dayStr(x.d)}</small></div>
  <div class="rv-body"><span class="stars" style="--r:${x.s}"></span><p class="opt-t">옵션: ${esc(x.opt)}</p><p>${esc(x.t)}</p><button type="button" class="rv-help${helped.has(k)?' on':''}" data-help="${esc(k)}">도움돼요 ${x.h+(helped.has(k)?1:0)}</button></div>${x.img?`<img src="${x.img}" alt="리뷰 사진" loading="lazy">`:'<span></span>'}</li>`}).join('');
  $('#rvMore').hidden=rvShown>=l.length};
 renderRv();
 $('#rvSort').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#rvSort button').forEach(x=>x.classList.toggle('on',x===b));rvSort=b.dataset.s;rvShown=5;renderRv();animIn($$('#rvList li'))});
 $('#rvMore').addEventListener('click',()=>{const n=rvShown;rvShown+=5;renderRv();animIn($$('#rvList li').slice(n))});
 $('#rvList').addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(!b)return;const k=b.dataset.help;helped.has(k)?helped.delete(k):helped.add(k);LS.set('helped',[...helped]);renderRv()});
 // write review
 const rm=$('#rvModal');let star=0;$('#rvmProd').textContent=`${p.name} · ${p.brand}`;
 const setStar=v=>{star=v;$$('#starIn button').forEach(b=>b.classList.toggle('on',+b.dataset.v<=v));$('#starTxt').textContent=['별점을 선택해 주세요','별로예요','그저 그래요','괜찮아요','좋아요','최고예요!'][v]};
 $('#starIn').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setStar(+b.dataset.v)});
 $('#rvText').addEventListener('input',e=>$('#rvLen').textContent=e.target.value.length);
 $('#rvWrite').addEventListener('click',()=>{setStar(0);$('#rvText').value='';$('#rvLen').textContent=0;openModal(rm)});
 $('#rvForm').addEventListener('submit',e=>{e.preventDefault();const t=$('#rvText').value.trim();
  if(!star){toast('별점을 선택해 주세요',{icon:IC.star});return}
  if(t.length<10){const f=$('#rvText').closest('.fld');f.classList.remove('bad');void f.offsetWidth;f.classList.add('bad');$('#rvText').focus();return}
  const u=LS.get('user');const all=LS.get('rv',{});(all[p.id]=all[p.id]||[]).unshift({n:u?u.name.slice(0,1)+'○○':'나',d:new Date().toISOString(),s:star,t,img:'',h:0,opt:optText(sel)});LS.set('rv',all);
  closeModal(rm);rvSort='best';rvShown=5;$$('#rvSort button').forEach((x,i)=>x.classList.toggle('on',!i));renderRv();$('#tabRv').textContent=num(rvTotal());$('#rvCnt').textContent=`${num(rvTotal())}개의 후기 (예시)`;
  toast('리뷰를 등록했어요. 적립금 500원 지급 (데모)',{icon:IC.check});animIn([$('#rvList li')])});
 // related + recent
 $('#relGrid').innerHTML=[...PRODUCTS.filter(x=>x.cat===p.cat&&x.id!==p.id),...PRODUCTS.filter(x=>x.cat!==p.cat).sort((a,b)=>b.sold-a.sold)].slice(0,4).map(x=>card(x)).join('');
 $('#relGrid').setAttribute('data-stagger','');
 let rec=LS.get('recent',[]).filter(id=>id!==p.id&&byId(id));if(rec.length){$('#recentWrap').hidden=false;$('#recent').innerHTML=rec.slice(0,8).map(id=>{const x=byId(id);return `<a href="product.html?id=${x.id}"><img src="${x.img}" alt="" loading="lazy"><span>${esc(x.name)}</span></a>`}).join('')}
 LS.set('recent',[p.id,...rec].slice(0,12));
 PM.ready.push(()=>{if(RM)return;G.from('.info>*',{y:30,autoAlpha:0,duration:1,ease:'expo.out',stagger:.05,delay:.3});G.from('#gMain',{clipPath:'inset(10% 10% 10% 10% round 22px)',duration:1.5,ease:'expo.out',delay:.2});G.from('#gThumbs button',{x:-20,autoAlpha:0,stagger:.08,duration:.8,ease:'expo.out',delay:.5})});
}

/* ================= CART ================= */
if(page==='cart'){
 const sel=new Set(cart().map(it=>it.key));
 const render=()=>{const c=cart();$('#cartWrap').hidden=!c.length;$('#cartEmpty').hidden=!!c.length;[...sel].forEach(k=>{if(!c.find(it=>it.key===k))sel.delete(k)});
  $('#cList').innerHTML=c.map(it=>{const p=byId(it.id),o=itemOrig(it),pr=itemPrice(it);return `<li class="c-item" data-key="${esc(it.key)}"><label class="chk"><input type="checkbox" ${sel.has(it.key)?'checked':''} data-sel aria-label="${esc(p.name)} 선택"><span></span></label>
   <a href="product.html?id=${p.id}"><img src="${p.img}" alt="" loading="lazy"></a><div><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3><p>${esc(optText(it))}</p><p>${it.sub?'<em class="subtag in">리필 −20%</em> ':''}${arrive(p)} 도착 예정</p></div>
   <div class="qty"><button type="button" data-cq="-1" aria-label="수량 줄이기">${IC.minus}</button><input value="${it.qty}" aria-label="수량" readonly><button type="button" data-cq="1" aria-label="수량 늘리기">${IC.plus}</button></div>
   <div class="pr"><b>${won(pr*it.qty)}</b>${o>pr?`<s>${won(o*it.qty)}</s>`:''}</div><button type="button" class="rm" data-crm aria-label="삭제">${IC.x}</button></li>`}).join('');
  $('#cAll').checked=c.length&&sel.size===c.length;$('#cSel').textContent=`(${sel.size}/${c.length})`;sum()};
 const sum=()=>{const l=cart().filter(it=>sel.has(it.key));const og=l.reduce((a,it)=>a+itemOrig(it)*it.qty,0),g=l.reduce((a,it)=>a+itemPrice(it)*it.qty,0),sh=!l.length||g>=FREE?0:SHIP;
  tween($('#sGoods'),og);tween($('#sDisc'),og-g,v=>(v?'-':'')+won(v));tween($('#sShip'),sh,v=>v?won(v):'무료');tween($('#sTotal'),g+sh);$('#sArrive').textContent=arrive();
  $('#cGo').classList.toggle('dis',!l.length);$('#cGo span').textContent=l.length?`${l.reduce((a,b)=>a+b.qty,0)}개 상품 주문하기`:'상품을 선택해 주세요'};
 $('#cList').addEventListener('click',e=>{const row=e.target.closest('.c-item');if(!row)return;const key=row.dataset.key,c=cart(),it=c.find(x=>x.key===key);
  const q=e.target.closest('[data-cq]');if(q){it.qty=Math.max(1,Math.min(99,it.qty+ +q.dataset.cq));setCart(c);render()}
  if(e.target.closest('[data-crm]')){row.classList.add('gone');setTimeout(()=>{setCart(c.filter(x=>x.key!==key));render()},RM?0:420)}});
 $('#cList').addEventListener('change',e=>{if(!e.target.matches('[data-sel]'))return;const k=e.target.closest('.c-item').dataset.key;e.target.checked?sel.add(k):sel.delete(k);$('#cAll').checked=sel.size===cart().length;$('#cSel').textContent=`(${sel.size}/${cart().length})`;sum()});
 $('#cAll').addEventListener('change',e=>{cart().forEach(it=>e.target.checked?sel.add(it.key):sel.delete(it.key));render()});
 $('#cDelSel').addEventListener('click',()=>{if(!sel.size){toast('삭제할 상품을 선택해 주세요',{icon:IC.x});return}setCart(cart().filter(it=>!sel.has(it.key)));render();toast('선택한 상품을 삭제했어요',{icon:IC.trash})});
 $('#cGo').addEventListener('click',e=>{const l=cart().filter(it=>sel.has(it.key));if(!l.length){e.preventDefault();toast('주문할 상품을 선택해 주세요',{icon:IC.bag});return}LS.set('checkout',l)});
 document.addEventListener('cart',()=>{cart().forEach(it=>{if(!$(`.c-item[data-key="${CSS.escape(it.key)}"]`))sel.add(it.key)});render()});
 const inCart=new Set(cart().map(it=>it.id));$('#cRec').innerHTML=[...PRODUCTS].filter(p=>!inCart.has(p.id)&&p.stock>0).sort((a,b)=>b.sold-a.sold).slice(0,4).map(p=>card(p)).join('');
 render();
}

/* ================= CHECKOUT ================= */
if(page==='checkout'){
 const items=(LS.get('checkout',null)||cart()).filter(it=>byId(it.id));
 if(!items.length){$('#coForm').innerHTML=`<div class="empty big" style="grid-column:1/-1">${IC.bag}<h3>주문할 상품이 없어요</h3><p>장바구니에 상품을 담은 뒤 주문해 주세요.</p><a class="btn b-dark" href="shop.html"><span>쇼핑하러 가기</span></a></div>`}
 else{
 const u=LS.get('user');const have=u?(u.points??3000):3000;$('#ptHave').textContent=num(have);
 $('#coCnt').textContent=items.reduce((a,b)=>a+b.qty,0)+'개';
 $('#coItems').innerHTML=items.map(it=>{const p=byId(it.id);return `<li><img src="${p.img}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><span>${esc(optText(it))} · ${it.qty}개</span></div><em>${won(itemPrice(it)*it.qty)}</em></li>`}).join('');
 if(u){$('#oName').value=u.name||'';$('#oMail').value=u.email||''}
 const same=()=>{if($('#sameOrd').checked){$('#rName').value=$('#oName').value;$('#rTel').value=$('#oTel').value}};
 ['oName','oTel'].forEach(id=>$('#'+id).addEventListener('input',same));$('#sameOrd').addEventListener('change',same);same();
 $('#oTel').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,11);e.target.value=v.length>7?`${v.slice(0,3)}-${v.slice(3,v.length-4)}-${v.slice(-4)}`:v.length>3?`${v.slice(0,3)}-${v.slice(3)}`:v;same()});
 const am=$('#addrModal');$('#findAddr').addEventListener('click',()=>openModal(am));
 am.addEventListener('click',e=>{const b=e.target.closest('[data-zip]');if(!b)return;$('#zip').value=b.dataset.zip;$('#addr1').value=b.dataset.a;closeModal(am);$('#addr2').focus()});
 const og=items.reduce((a,it)=>a+itemOrig(it)*it.qty,0),g=items.reduce((a,it)=>a+itemPrice(it)*it.qty,0);
 let calc={};
 const recalc=()=>{const cp=$('#coupon').value;let c=0;if(cp==='r10')c=Math.min(Math.floor(g*.1/10)*10,30000);if(cp==='f5'){if(g>=50000)c=5000;else{toast('5만원 이상 주문 시 사용할 수 있어요',{icon:IC.x});$('#coupon').value='0'}}
  let pt=Math.max(0,Math.min(have,parseInt(($('#pt').value||'0').replace(/\D/g,''))||0,g-c));$('#pt').value=num(pt);
  const sh=g>=FREE?0:SHIP,total=Math.max(0,g-c-pt+sh);calc={og,g,c,pt,sh,total};
  tween($('#kGoods'),og);tween($('#kDisc'),og-g,v=>(v?'-':'')+won(v));tween($('#kCoupon'),c,v=>(v?'-':'')+won(v));tween($('#kPt'),pt,v=>(v?'-':'')+won(v));tween($('#kShip'),sh,v=>v?won(v):'무료');tween($('#kTotal'),total);
  $('#payBtn span').textContent=`${won(total)} 결제하기`};
 $('#coupon').addEventListener('change',recalc);$('#pt').addEventListener('change',recalc);$('#ptAll').addEventListener('click',()=>{$('#pt').value=have;recalc()});
 const notes={card:'모든 카드사 일시불 · 할부 결제가 가능합니다. 5만원 이상 2–6개월 무이자 할부 (예시)',easy:'카카오페이 · 네이버페이 · 토스페이 등 간편결제로 빠르게 결제하세요. (실제 제작 시 연동)',bank:'은행 앱 인증으로 실시간 이체됩니다.',vbank:'주문 후 안내되는 계좌로 24시간 안에 입금해 주세요. 입금 확인 후 출고됩니다.',phone:'휴대폰 소액결제 (월 한도는 통신사 정책에 따릅니다)'};
 const pn=()=>{const v=$('input[name=pay]:checked').value;$('#payNote').textContent=notes[v]};
 $$('input[name=pay]').forEach(r=>r.addEventListener('change',pn));pn();
 $('#agAll').addEventListener('change',e=>$$('.ag').forEach(a=>a.checked=e.target.checked));
 $$('.ag').forEach(a=>a.addEventListener('change',()=>$('#agAll').checked=$$('.ag').every(x=>x.checked)));
 recalc();
 const pg=$('#pgModal');
 $('#coForm').addEventListener('submit',e=>{e.preventDefault();$('#coErr').textContent='';$$('.fld.bad').forEach(f=>f.classList.remove('bad'));
  const req=[['oName',v=>v.trim()],['oTel',v=>/^01\d-\d{3,4}-\d{4}$/.test(v)],['oMail',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)],['rName',v=>v.trim()],['rTel',v=>v.replace(/\D/g,'').length>=10],['zip',v=>v],['addr2',v=>v.trim()]];
  const bad=req.filter(([id,f])=>!f($('#'+id).value));
  if(bad.length){bad.forEach(([id])=>{const f=$('#'+id).closest('.fld');void f.offsetWidth;f.classList.add('bad')});$('#coErr').textContent=bad[0][0]==='zip'?'주소 검색으로 배송지를 입력해 주세요.':'필수 정보를 확인해 주세요.';const el=$('#'+bad[0][0]);PM.scrollTo?PM.scrollTo(el.closest('.box'),{offset:-120}):el.scrollIntoView();setTimeout(()=>el.focus({preventScroll:true}),400);return}
  if(!$$('.ag').every(a=>a.checked)){$('#coErr').textContent='필수 약관에 동의해 주세요.';return}
  const m=$('input[name=pay]:checked');$('#pgAmt').textContent=won(calc.total);$('#pgMethod').textContent=m.parentNode.textContent.trim()+' · '+items.length+'건';
  $('#pgStep1').hidden=false;$('#pgStep2').hidden=true;openModal(pg)});
 $('#pgOk').addEventListener('click',()=>{$('#pgStep1').hidden=true;$('#pgStep2').hidden=false;const li=$$('.pg-steps li');li.forEach(l=>l.classList.remove('on'));
  li.forEach((l,i)=>setTimeout(()=>l.classList.add('on'),450+i*550));
  setTimeout(()=>{const d=new Date(),no='OS'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(Math.floor(Math.random()*9000)+1000);
   const pay=$('input[name=pay]:checked');
   const order={no,date:d.toISOString(),items:items.map(it=>{const p=byId(it.id);return{id:it.id,name:p.name,img:p.img,opt:optText(it),sub:it.sub||'',qty:it.qty,price:itemPrice(it)}}),...calc,pay:pay.value,payName:pay.parentNode.textContent.trim(),
    name:$('#oName').value,rname:$('#rName').value,addr:`(${$('#zip').value}) ${$('#addr1').value} ${$('#addr2').value}`,memo:$('#memo').value,arrive:arrive(byId(items[0].id))};
   LS.set('orders',[order,...LS.get('orders',[])]);
   const keys=new Set(items.map(it=>it.key));LS.set('cart',cart().filter(it=>!keys.has(it.key)));LS.del('checkout');
   if(u){u.points=have-calc.pt+Math.round(calc.total*.01);LS.set('user',u)}
   location.href='order.html?no='+encodeURIComponent(no)},450+3*550+300)});
 }
}

/* ================= ORDER ================= */
if(page==='order'){
 const o=LS.get('orders',[]).find(x=>x.no===params.get('no'));
 if(!o){$('#doneT').textContent='주문 정보를 찾을 수 없어요';$('#doneP').textContent='주문 내역은 마이페이지에서 확인할 수 있어요.';$('.ck').style.display='none';$('#doneCard').style.display='none';$('#done .kick').style.display='none'}
 else{$('#doneP').innerHTML=`${esc(o.name)}님, 주문해 주셔서 감사합니다.<br>${esc(o.arrive)} 도착 예정이에요.<br>미니 샘플 2종을 함께 넣어 드릴게요.`;
  $('#doneCard').innerHTML=`<dl><div><dt>주문 번호</dt><dd>${esc(o.no)}</dd></div><div><dt>주문 상품</dt><dd>${esc(o.items[0].name)}${o.items.length>1?` 외 ${o.items.length-1}건`:''}</dd></div><div><dt>결제 수단</dt><dd>${esc(o.payName)}</dd></div><div><dt>배송지</dt><dd>${esc(o.rname)} · ${esc(o.addr)}</dd></div><div><dt>결제 금액</dt><dd style="font-size:20px">${won(o.total)}</dd></div></dl>`+
   (o.pay==='vbank'?`<div class="vb"><b>입금 계좌 안내 (예시)</b><br>○○은행 000-000000-00-000 · 예금주 (주)소엘스킨<br>${dayStr(new Date(Date.parse(o.date)+864e5),true)}까지 입금해 주세요.</div>`:'')}
}

/* ================= ACCOUNT ================= */
if(page==='account'){
 const tabs=$$('.tabs.big button'),forms={login:$('#loginF'),signup:$('#signF')};
 const show=t=>{tabs.forEach(b=>{const on=b.dataset.tab===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});Object.entries(forms).forEach(([k,f])=>f.hidden=k!==t);if(G&&!RM)G.from(forms[t].children,{y:24,autoAlpha:0,stagger:.04,duration:.7,ease:'expo.out'})};
 tabs.forEach(b=>b.addEventListener('click',()=>{show(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab)}));
 if(location.hash==='#signup')show('signup');
 $$('.pw-t').forEach(b=>b.addEventListener('click',()=>{const i=b.parentNode.querySelector('input');const on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'숨기기':'보기'}));
 const next=params.get('next')||'mypage.html';
 const bad=(f,id,msg)=>{const fl=$('#'+id).closest('.fld');fl.classList.remove('bad');void fl.offsetWidth;fl.classList.add('bad');f.querySelector('.err').textContent=msg;$('#'+id).focus();return false};
 forms.login.addEventListener('submit',e=>{e.preventDefault();const f=forms.login;f.querySelector('.err').textContent='';const m=$('#lMail').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return bad(f,'lMail','이메일 형식을 확인해 주세요.');if($('#lPw').value.length<4)return bad(f,'lPw','비밀번호를 4자 이상 입력해 주세요.');
  const old=LS.get('user');LS.set('user',{name:old&&old.email===m?old.name:m.split('@')[0],email:m,points:old?old.points:3000,since:new Date().toISOString()});
  toast('로그인했어요 (데모)',{icon:IC.check});setTimeout(()=>location.href=next,700)});
 const pw=$('#sPw'),meter=$('#pwMeter');pw.addEventListener('input',()=>{const v=pw.value;let s=0;if(v.length>=8)s++;if(/[a-zA-Z]/.test(v)&&/\d/.test(v))s++;if(/[^a-zA-Z0-9]/.test(v)&&v.length>=10)s++;if(v&&!s)s=1;meter.dataset.s=v?s:0;meter.querySelector('span').textContent=v?['','약함','보통','강함'][s]:''});
 $('#sAll').addEventListener('change',e=>$$('.sa').forEach(a=>a.checked=e.target.checked));$$('.sa').forEach(a=>a.addEventListener('change',()=>$('#sAll').checked=$$('.sa').every(x=>x.checked)));
 forms.signup.addEventListener('submit',e=>{e.preventDefault();const f=forms.signup;f.querySelector('.err').textContent='';
  if(!$('#sName').value.trim())return bad(f,'sName','이름을 입력해 주세요.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#sMail').value))return bad(f,'sMail','이메일 형식을 확인해 주세요.');
  if(pw.value.length<8||!/[a-zA-Z]/.test(pw.value)||!/\d/.test(pw.value))return bad(f,'sPw','비밀번호는 8자 이상, 영문과 숫자를 포함해 주세요.');
  if(pw.value!==$('#sPw2').value)return bad(f,'sPw2','비밀번호가 서로 달라요.');
  if(!$$('.sa[required]').every(a=>a.checked)){f.querySelector('.err').textContent='필수 약관에 동의해 주세요.';return}
  LS.set('user',{name:$('#sName').value.trim(),email:$('#sMail').value.trim(),points:3000,since:new Date().toISOString()});
  toast('가입을 환영해요! 10% 쿠폰과 3,000원을 드렸어요',{icon:IC.check,ms:3000});setTimeout(()=>location.href=next,900)});
}

/* ================= MYPAGE ================= */
const SAMPLE_ORD=()=>{const d=Date.now();return[{no:'OS20261205-4821',date:new Date(d-14*864e5).toISOString(),items:[{id:'p05',name:'히알루 워터 세럼',img:'img/p-hyalu.webp',opt:'30mL',qty:1,price:32000},{id:'p12',name:'마일드 무기자차 선크림',img:'img/p-sun.webp',opt:'50mL',qty:1,price:23000}],total:55000,payName:'신용 · 체크카드',sample:1},
 {no:'OS20261110-1290',date:new Date(d-39*864e5).toISOString(),items:[{id:'p08',name:'세라 배리어 크림',img:'img/p-barrier.webp',opt:'50mL · 리필 파우치',sub:'리필',qty:1,price:27200}],total:30200,payName:'간편결제',sample:1}]};
const STEPS=['결제완료','상품준비','배송중','배송완료'];
const ordStatus=o=>{const ov=LS.get('ostat',{})[o.no];if(ov)return ov;const m=(Date.now()-Date.parse(o.date))/6e4;return m<3?'결제완료':m<10?'상품준비':m<30?'배송중':'배송완료'};
if(page==='mypage'){
 let u=LS.get('user');
 if(!u){$('.my-s').hidden=true;$('#myGuest').hidden=false;
  const b=document.createElement('button');b.type='button';b.className='btn b-line';b.style.marginLeft='8px';b.innerHTML='<span>데모 계정으로 둘러보기</span>';
  b.addEventListener('click',()=>{LS.set('user',{name:'샘플회원',email:'demo@example.com',points:3000,since:new Date().toISOString()});location.reload()});$('#myGuest .empty').appendChild(b)}
 else{
  $('#myHi').textContent=`${u.name}님, 안녕하세요`;
  const orders=[...LS.get('orders',[]),...SAMPLE_ORD()];const spent=orders.reduce((a,o)=>a+o.total,0);
  $('#myGrade').innerHTML=`<b>${spent>=300000?'FAMILY':'FRIENDS'}</b>${spent>=300000?'최고 등급 혜택을 받고 있어요':`다음 등급까지 ${won(300000-spent)} 남았어요`}`;
  $('#mOrd').textContent=orders.length;
  const sk=LS.get('skin'),T={dry:'건성',oily:'지성',combi:'복합성',sens:'민감성'},C={hydra:'수분',calm:'편안함',bright:'생기',fresh:'산뜻함'};
  const skIds=sk&&sk.ids?sk.ids.filter(byId):[];$('#mSub').textContent=skIds.length?skIds.length+'단계':'-';
  $('#subList').innerHTML=skIds.length?`<li class="sk-head"><div><b>${T[sk.type]} · ${C[sk.care]}</b><span>${dayStr(new Date(sk.date))} 테스트 결과 · 예시 추천</span></div><a class="btn b-line sm" href="index.html#quiz"><span>다시 테스트</span></a></li>`+skIds.map((id,i)=>{const p=byId(id);return `<li class="sub-it"><img src="${p.img}" alt="" loading="lazy"><div><b>STEP ${i+1} · ${esc(p.name)}</b><span>${esc(p.sizes[0].n)} · ${won(p.price)}</span><small>${esc(p.skin||'')}</small></div><div class="btns"><a class="btn b-line sm" href="product.html?id=${p.id}"><span>상세 보기</span></a><button type="button" class="btn b-dark sm" data-add="${p.id}"><span>담기</span></button></div></li>`}).join('')
   :`<li class="empty">${IC.bag}<h3>아직 피부 타입 테스트를 하지 않았어요</h3><p>세 가지 질문에 답하면 루틴을 추천해 드려요.</p><a class="btn b-dark" href="index.html#quiz"><span>테스트하러 가기</span></a></li>`;$('#mPt').textContent=num(u.points??3000);$('#mWish').textContent=wish().length;
  $('#orders').innerHTML=orders.map(o=>{const s=ordStatus(o),si=STEPS.indexOf(s);return `<li class="ord"><div class="ord-h"><div><b>${esc(o.no)}</b><span>${dayStr(new Date(o.date),true)}${o.sample?' · 예시 주문':''}</span></div><span class="ord-st">${s}</span></div>
   <ol class="track"><span class="fill" style="width:0" data-w="${si/3*75}"></span>${STEPS.map((t,i)=>`<li class="${i<=si?'on':''}">${t}</li>`).join('')}</ol>
   <div class="ord-items">${o.items.map(it=>`<a href="product.html?id=${it.id}"><img src="${it.img}" alt="">${esc(it.name)} · ${it.qty}개</a>`).join('')}</div>
   <div class="ord-f"><b>${won(o.total)}</b><div class="btns"><a class="btn b-line sm" href="#" data-demo><span>배송 조회</span></a><a class="btn b-dark sm" href="product.html?id=${o.items[0].id}#reviews"><span>리뷰 쓰기</span></a></div></div></li>`}).join('');
  setTimeout(()=>$$('.track .fill').forEach(f=>f.style.width=f.dataset.w+'%'),500);
  const renderWish=()=>{const w=wish().map(byId).filter(Boolean);$('#wishGrid').innerHTML=w.length?w.map(p=>card(p)).join(''):`<div class="empty" style="grid-column:1/-1">${IC.heart}<h3>찜한 상품이 없어요</h3><p>마음에 드는 상품의 하트를 눌러 보세요.</p><a class="btn b-dark" href="shop.html"><span>상품 보러 가기</span></a></div>`};
  renderWish();document.addEventListener('click',e=>{if(e.target.closest('#wishGrid [data-wish]'))setTimeout(()=>{renderWish();$('#mWish').textContent=wish().length},50)});
  const show=t=>{$$('#myTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('.my-pane').forEach(p=>p.hidden=p.dataset.p!==t);animIn($$(`.my-pane[data-p="${t}"] .grid>*, .my-pane[data-p="${t}"] .orders>*, .my-pane[data-p="${t}"] .cps>*, .my-pane[data-p="${t}"] .subs>*`))};
  $('#myTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(b.dataset.t);history.replaceState(null,'','#'+b.dataset.t)}});
  if(['subs','wish','coupons','profile'].includes(location.hash.slice(1)))show(location.hash.slice(1));
  $('#pName').value=u.name;$('#pMail').value=u.email;
  $('#profF').addEventListener('submit',e=>{e.preventDefault();u.name=$('#pName').value.trim()||u.name;u.email=$('#pMail').value.trim()||u.email;LS.set('user',u);$('#myHi').textContent=`${u.name}님, 안녕하세요`;toast('회원 정보를 저장했어요',{icon:IC.check})});
  $('#logout').addEventListener('click',()=>{LS.del('user');toast('로그아웃했어요',{icon:IC.check});setTimeout(()=>location.href='index.html',600)});
 }
}

/* ================= ADMIN ================= */
if(page==='admin'){
 const r=rng('admin');const names=['김○○','이○○','박○○','최○○','정○○','강○○','조○○','윤○○','장○○','임○○'];
 const sample=Array.from({length:14},(_,i)=>{const p=S.products[Math.floor(r()*S.products.length)],q=1+Math.floor(r()*2);return{no:`OS202612${String(15-Math.floor(i/3)).padStart(2,'0')}-${1000+Math.floor(r()*8999)}`,date:new Date(Date.now()-(i*5+r()*5)*36e5).toISOString(),name:names[i%10],items:[{id:p.id,name:p.name,img:p.img,qty:q,price:p.price}],total:p.price*q+(p.price*q>=FREE?0:SHIP),payName:['신용 · 체크카드','간편결제','무통장 입금'][i%3],sample:1,fixed:STEPS[Math.min(3,Math.floor(i/3))]}});
 const allOrders=()=>[...LS.get('orders',[]).map(o=>({...o,mine:1})),...sample];
 const stOf=o=>LS.get('ostat',{})[o.no]||(o.fixed||ordStatus(o));
 const titles={dash:'대시보드',orders:'주문 관리',products:'상품 관리',members:'회원 관리'};
 const go=a=>{$$('.anav button').forEach(b=>{const on=b.dataset.a===a;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});$$('.apane').forEach(p=>p.hidden=p.dataset.pane!==a);$('#aTitle').textContent=titles[a];
  if(G&&!RM)G.from($$(`.apane[data-pane="${a}"] .card, .apane[data-pane="${a}"] .kpis li`),{y:24,autoAlpha:0,stagger:.06,duration:.7,ease:'expo.out'});if(a==='dash')drawChart()};
 $('.anav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.a)});$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
 // KPIs
 const today=LS.get('orders',[]).filter(o=>new Date(o.date).toDateString()===new Date().toDateString());
 const K={sales:3860000+today.reduce((a,o)=>a+o.total,0),orders:96+today.length,visit:412,cvr:18.4};
 $$('[data-k]').forEach(el=>{const k=el.dataset.k,to=K[k],f=k==='sales'?won:k==='cvr'?(v=>v.toFixed(1)+'%'):(v=>num(v)+'건');const o={v:0};if(G&&!RM)G.to(o,{v:to,duration:1.6,ease:'power3.out',delay:.3,onUpdate:()=>el.textContent=f(o.v)});else el.textContent=f(to)});
 // chart
 const days=Array.from({length:14},(_,i)=>{const d=new Date(Date.now()-(13-i)*864e5);const base=2400000+Math.sin(i*.8)*600000+r()*800000+(d.getDay()%6===0?700000:0);return{l:`${d.getMonth()+1}/${d.getDate()}`,sales:i===13?K.sales:base,orders:Math.round((i===13?K.sales:base)/42000)}});
 let mode='sales';
 const drawChart=()=>{const max=Math.max(...days.map(d=>d[mode]));$('#chart').innerHTML=days.map(d=>`<div><i style="height:0" data-h="${d[mode]/max*100}"><span>${mode==='sales'?num(d[mode]/10000)+'만':d[mode]+'건'}</span></i><small>${d.l}</small></div>`).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$('#chart i').forEach((i,k)=>{i.style.transitionDelay=k*30+'ms';i.style.height=i.dataset.h+'%'})))};
 $('#chartTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#chartTabs button').forEach(x=>x.classList.toggle('on',x===b));mode=b.dataset.r;drawChart()});
 drawChart();
 // donut
 const cols=['#a4566a','#d98f9f','#f2c4c8','#7d8f86','#c9b29a','#5c5256'];const tot={};S.cats.forEach(c=>tot[c.id]=0);ALL.forEach(p=>tot[p.cat]=(tot[p.cat]||0)+p.sold*p.price);
 const sumT=Object.values(tot).reduce((a,b)=>a+b,0);let off=0;
 $('#donut').innerHTML='<circle cx="21" cy="21" r="15.9" stroke="#efece6"/>'+S.cats.map((c,i)=>{const v=tot[c.id]/sumT*100;const s=`<circle cx="21" cy="21" r="15.9" stroke="${cols[i]}" stroke-dasharray="0 100" data-d="${v} ${100-v}" stroke-dashoffset="${-off}" pathLength="100"/>`;off+=v;return s}).join('');
 setTimeout(()=>$$('#donut circle[data-d]').forEach(c=>c.setAttribute('stroke-dasharray',c.dataset.d)),400);
 $('#legend').innerHTML=S.cats.map((c,i)=>`<li><i style="background:${cols[i]}"></i>${c.ko}<b>${Math.round(tot[c.id]/sumT*100)}%</b></li>`).join('');
 // orders
 const ordRow=o=>{const s=stOf(o);return `<tr><td class="num">${esc(o.no)}${o.mine?'<span class="st new">NEW</span>':''}</td><td>${dayStr(new Date(o.date),true)}</td><td>${esc(o.name||'-')}</td><td>${esc(o.items[0].name)}${o.items.length>1?` 외 ${o.items.length-1}`:''}</td><td class="num">${won(o.total)}</td><td>${esc(o.payName||'')}</td>
  <td><label class="sr" for="s-${esc(o.no)}">주문 상태</label><select id="s-${esc(o.no)}" data-ost="${esc(o.no)}">${STEPS.map(t=>`<option ${t===s?'selected':''}>${t}</option>`).join('')}</select></td></tr>`};
 const head='<thead><tr><th>주문번호</th><th>주문일시</th><th>주문자</th><th>상품</th><th>결제금액</th><th>결제수단</th><th>상태</th></tr></thead>';
 let of='';const renderOrd=()=>{const l=allOrders().filter(o=>!of||stOf(o)===of);$('#ordTable').innerHTML=head+'<tbody>'+(l.map(ordRow).join('')||'<tr><td colspan="7" style="text-align:center;color:#8e897f;padding:30px">해당 주문이 없어요</td></tr>')+'</tbody>';
  $('#recentOrders').innerHTML='<thead><tr><th>주문번호</th><th>주문자</th><th>상품</th><th>금액</th><th>상태</th></tr></thead><tbody>'+allOrders().slice(0,6).map(o=>`<tr><td class="num">${esc(o.no)}${o.mine?'<span class="st new">NEW</span>':''}</td><td>${esc(o.name||'-')}</td><td>${esc(o.items[0].name)}</td><td class="num">${won(o.total)}</td><td><span class="st ${stOf(o)}">${stOf(o)}</span></td></tr>`).join('')+'</tbody>';
  $('#aOrdBadge').textContent=allOrders().filter(o=>stOf(o)==='결제완료').length};
 renderOrd();
 $('#ordFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#ordFilter button').forEach(x=>x.classList.toggle('on',x===b));of=b.dataset.f;renderOrd()});
 document.addEventListener('change',e=>{const s=e.target.closest('[data-ost]');if(!s)return;const m=LS.get('ostat',{});m[s.dataset.ost]=s.value;LS.set('ostat',m);renderOrd();toast(`주문 상태를 ‘${s.value}’(으)로 바꿨어요`,{icon:IC.check})});
 // stock alerts
 $('#stockAl').innerHTML=[...ALL].sort((a,b)=>a.stock-b.stock).slice(0,5).map(p=>`<li><img src="${p.img}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><span>${p.stock<=0?'품절':'재고 '+p.stock+'개'}</span></div><em class="num">${won(p.price)}</em></li>`).join('');
 // products
 const pov=()=>LS.get('pov',{});const padd=()=>LS.get('padd',[]);
 const cur=()=>[...S.products,...padd()].map(p=>Object.assign({},p,pov()[p.id]||{})).filter(p=>!p.deleted);
 let pq='';const renderProd=()=>{const l=cur().filter(p=>!pq||p.name.includes(pq));$('#pCount').textContent=`${l.length}개`;
  $('#prodTable').innerHTML='<thead><tr><th>상품</th><th>카테고리</th><th>판매가</th><th>재고</th><th>판매</th><th>관리</th></tr></thead><tbody>'+l.map(p=>`<tr><td><div class="pn"><img src="${p.img}" alt="" loading="lazy">${esc(p.name)}${p.badge?` <span class="st">${p.badge}</span>`:''}</div></td><td>${(CAT[p.cat]||{}).ko||''}</td><td class="num">${won(p.price)}</td><td class="num" style="color:${p.stock<=10?'var(--sale)':''}">${p.stock}</td>
   <td><button type="button" class="tg${p.hidden?'':' on'}" data-tg="${p.id}" aria-pressed="${!p.hidden}" aria-label="${esc(p.name)} 판매 상태"></button></td><td><button type="button" class="ib" data-pe="${p.id}" aria-label="수정">${IC.edit}</button><button type="button" class="ib" data-pd="${p.id}" aria-label="삭제">${IC.trash}</button></td></tr>`).join('')+'</tbody>'};
 renderProd();$('#pSearch').addEventListener('input',e=>{pq=e.target.value.trim();renderProd()});
 const setOv=(id,patch)=>{if(padd().some(p=>p.id===id)){LS.set('padd',padd().map(p=>p.id===id?{...p,...patch}:p))}else{const m=pov();m[id]={...(m[id]||{}),...patch};LS.set('pov',m)}};
 const pm=$('#pModal');let editing=null;
 $('#fImg').innerHTML=S.products.map(p=>`<option value="${p.img}">${p.img.replace('img/','')}</option>`).join('');
 const openEdit=id=>{editing=id;const p=id?cur().find(x=>x.id===id):{name:'',cat:'serum',badge:'NEW',price:'',orig:'',stock:10,img:S.products[0].img};
  $('#pm-t').textContent=id?'상품 수정':'상품 등록';$('#fName').value=p.name;$('#fCat').value=p.cat;$('#fBadge').value=p.badge||'';$('#fPrice').value=p.price;$('#fOrig').value=p.orig||'';$('#fStock').value=p.stock;$('#fImg').value=p.img;pm.querySelector('.err').textContent='';openModal(pm)};
 $('#prodTable').addEventListener('click',e=>{const t=e.target.closest('[data-tg]'),ed=e.target.closest('[data-pe]'),dl=e.target.closest('[data-pd]');
  if(t){const on=!t.classList.contains('on');setOv(t.dataset.tg,{hidden:!on});renderProd();toast(on?'판매를 시작했어요':'판매를 중지했어요 (쇼핑몰에서 숨김)',{icon:IC.check})}
  if(ed)openEdit(ed.dataset.pe);
  if(dl&&confirm('이 상품을 삭제할까요? (데모 · 이 브라우저에서만)')){setOv(dl.dataset.pd,{deleted:true});renderProd();toast('상품을 삭제했어요',{icon:IC.trash})}});
 $('#pAdd').addEventListener('click',()=>openEdit(null));
 $('#pForm').addEventListener('submit',e=>{e.preventDefault();const n=$('#fName').value.trim(),pr=parseInt($('#fPrice').value.replace(/\D/g,'')),og=parseInt(($('#fOrig').value||'0').replace(/\D/g,''))||0,stk=parseInt($('#fStock').value.replace(/\D/g,''));
  if(!n||!pr||isNaN(stk)){pm.querySelector('.err').textContent='상품명, 판매가, 재고를 확인해 주세요.';return}
  if(og&&og<=pr){pm.querySelector('.err').textContent='정가는 판매가보다 커야 해요.';return}
  const img=$('#fImg').value,patch={name:n,cat:$('#fCat').value,badge:$('#fBadge').value,price:pr,orig:og,stock:stk,img,img2:img.replace('.webp','-2.webp')};
  if(editing)setOv(editing,patch);else{const src=S.products.find(p=>p.img===img)||S.products[0];LS.set('padd',[...padd(),{...src,...patch,id:'n'+Date.now().toString(36),brand:'Daily Line',rating:5,reviews:0,sold:0,order:99,en:'New Item',desc:'관리자 페이지에서 새로 등록한 상품입니다.'}])}
  closeModal(pm);renderProd();toast(editing?'상품 정보를 저장했어요 · 쇼핑몰에 바로 반영돼요':'새 상품을 등록했어요 · 쇼핑몰에서 확인해 보세요',{icon:IC.check,link:['쇼핑몰 보기','shop.html']})});
 // members
 const u=LS.get('user');const mem=[...(u?[{n:u.name,m:u.email,d:dayStr(new Date(u.since||Date.now())),g:'FRIENDS',o:LS.get('orders',[]).length,mine:1}]:[]),...names.map((n,i)=>({n,m:`user${i+1}@example.com`,d:dayStr(new Date(Date.now()-(i*9+3)*864e5)),g:i%3?'FRIENDS':'FAMILY',o:1+Math.floor(r()*12)}))];
 $('#memTable').innerHTML='<thead><tr><th>이름</th><th>이메일</th><th>가입일</th><th>등급</th><th>주문 수</th></tr></thead><tbody>'+mem.map(x=>`<tr><td>${esc(x.n)}${x.mine?'<span class="st new">나</span>':''}</td><td>${esc(x.m)}</td><td>${x.d}</td><td><span class="st">${x.g}</span></td><td class="num">${x.o}건</td></tr>`).join('')+'</tbody>';
}

syncBadges();renderDrawer();
})();
