/* 오안나니 E-COMMERCE 샘플 공용 스크립트 (장바구니 · 주문 · 회원 · 관리자 데모 — 모든 데이터는 이 브라우저에만 저장) */
window.HOME=SH=>{const {$,$$,P,card,syncWish}=SH;
 const rk=c=>{$('#rank').innerHTML=P.filter(p=>!c||p.cat===c).sort((a,b)=>b.sold-a.sold).slice(0,10).map((p,i)=>card(p,{rank:i+1})).join('');syncWish()};
 const tabs=$$('#rkTabs button');tabs.forEach(b=>b.addEventListener('click',()=>{tabs.forEach(x=>{x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});rk(b.dataset.c)}));
 $('#rkTabs').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true');const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.click();n.focus()});
 const d=new Date();$('#rkUpd').textContent=`${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:00 기준`;rk('');
 $('#tsG').innerHTML=P.filter(p=>p.orig>p.price&&p.stock>0).slice(0,4).map(p=>card(p)).join('');
 $('#newG').innerHTML=P.filter(p=>p.badge==='NEW').concat(P.filter(p=>p.badge!=='NEW')).slice(0,10).map(p=>card(p)).join('');
 const t=()=>{const n=new Date(),e=new Date(n);e.setHours(24,0,0,0);let s=Math.floor((e-n)/1000);const h=s/3600|0;s%=3600;$('#cdH').textContent=String(h).padStart(2,'0');$('#cdM').textContent=String(s/60|0).padStart(2,'0');$('#cdS').textContent=String(s%60).padStart(2,'0')};t();setInterval(t,1000)};

(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const S=window.S,K=S.key;const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={get:(k,d)=>{try{const v=localStorage.getItem(K+':'+k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(K+':'+k,JSON.stringify(v))}catch(e){}}};
const IC=window.IC;
/* 저장값이 손상돼도 화면이 멈추지 않도록 형식을 검사해요 */
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const arr=k=>{const v=st.get(k,[]);return Array.isArray(v)?v:[]};
const obj=k=>{const v=st.get(k,{});return isO(v)?v:{}};
/* 관리자에서 바꾼 재고 반영 (판매 시 차감 · 취소 시 복원) */
const stockOf=(id,o=obj('adminP'))=>{const b=S.products.find(x=>x.id===id);const e=o[id];return isO(e)&&Number.isFinite(+e.stock)?Math.max(0,Math.floor(+e.stock)):(b?b.stock:0)};
const ovP=obj('adminP');
const P=S.products.map((p,i)=>Object.assign({order:i},p,{stock:stockOf(p.id,ovP)}));
const byId=id=>P.find(p=>p.id===id);
const CAT=Object.fromEntries(S.cats.map(c=>[c.id,c]));
const pct=p=>p.orig>p.price?Math.round((1-p.price/p.orig)*100):0;
window.SH={$,$$,won,esc,st,P,byId,CAT,pct,arr,obj,isO,stockOf};
/* toast · dialog */
const toast=(m,link)=>{const t=document.createElement('div');t.className='toast';t.innerHTML=IC.check+'<span>'+m+'</span>'+(link?`<a href="${link[1]}">${link[0]}</a>`:'');$('#toasts').append(t);setTimeout(()=>{t.style.transition='opacity .3s';t.style.opacity=0;setTimeout(()=>t.remove(),300)},2600)};
let lastF=null;
const say=(t,m,acts)=>{const d=$('#dlg');lastF=document.activeElement;$('#dlg-t').innerHTML=t;$('#dlg-m').innerHTML=m;$('.acts',d).innerHTML=(acts||'')+'<button class="btn b-ink" type="button" data-x>확인</button>';d.classList.add('on');d.setAttribute('aria-hidden','false');setTimeout(()=>$('[data-x]',d).focus(),30)};
const closeDlg=()=>{const d=$('#dlg');d.classList.remove('on');d.setAttribute('aria-hidden','true');lastF&&lastF.focus&&lastF.focus()};
document.addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target.id==='dlg')closeDlg();const dm=e.target.closest('[data-demo]');if(dm){e.preventDefault();say('샘플 사이트의 예시 기능이에요',dm.dataset.demo||'실제 제작 시 카카오톡 상담, 결제, 배송 조회 등 원하시는 기능으로 연결해 드려요.')}});
window.SH.toast=toast;window.SH.say=say;
/* announcement */
const an=$$('.ann p');if(an.length>1&&!RM){let i=0;setInterval(()=>{an[i].classList.remove('on');an[i].classList.add('out');const o=an[i];setTimeout(()=>o.classList.remove('out'),600);i=(i+1)%an.length;an[i].classList.add('on')},3600)}
/* header hide on scroll down */
const hd=$('.hd');let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(hd&&!document.body.classList.contains('noh'))hd.classList.toggle('hide',y>300&&y>ly);ly=y;$('.totop')&&$('.totop').classList.toggle('on',y>700)},{passive:true});
$('.totop')&&$('.totop').addEventListener('click',()=>scrollTo({top:0,behavior:RM?'auto':'smooth'}));
/* overlay helpers */
const openO=(el,focus)=>{lastF=document.activeElement;el.classList.add('on');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>(focus||$('button,input,a',el))?.focus(),60)};
const closeO=el=>{el.classList.remove('on');el.setAttribute('aria-hidden','true');document.body.style.overflow='';if(el.id==='mm')$('.burger')?.setAttribute('aria-expanded','false');lastF&&lastF.focus&&lastF.focus()};
const mm=$('#mm');$('.burger')?.addEventListener('click',()=>{openO(mm);$('.burger').setAttribute('aria-expanded','true')});
mm?.addEventListener('click',e=>{if(e.target.closest('.dim,[data-close]'))closeO(mm)});
const sr=$('#srch');$$('[data-open-search]').forEach(b=>b.addEventListener('click',()=>openO(sr,$('#sq'))));
sr?.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeO(sr)});
const match=(p,q)=>!q||[p.name,p.en,p.brand,(p.tags||[]).join(' '),CAT[p.cat]?.ko].join(' ').toLowerCase().includes(q.toLowerCase());
$('#sq')?.addEventListener('input',e=>{const q=e.target.value.trim();const l=q?P.filter(p=>match(p,q)).slice(0,10):[];$('#sres').innerHTML=q?(l.length?l.map(p=>`<a href="product.html?id=${p.id}"><img src="${p.img[0]}" alt="" loading="lazy"><span>${esc(p.name)}</span><b class="en">${won(p.price)}</b></a>`).join(''):'<p class="empty" style="grid-column:1/-1">검색 결과가 없어요.</p>'):''});
const dr=$('#drawer');
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#dlg.on'))return closeDlg();[sr,mm,dr,$('.flt.on')].forEach(x=>x&&x.classList.contains('on')&&(x.classList.contains('flt')?(x.classList.remove('on'),$('.fbtn')?.focus()):closeO(x)))});
/* cart */
const cleanItem=i=>isO(i)&&typeof i.id==='string'&&byId(i.id)?{id:i.id,c:String(i.c||''),s:String(i.s||''),q:Math.max(1,Math.min(99,parseInt(i.q,10)||1))}:null;
const cleanList=l=>(Array.isArray(l)?l:[]).map(cleanItem).filter(Boolean);
let cart=cleanList(st.get('cart',[]));
const key=i=>i.id+'|'+(i.c||'')+'|'+(i.s||'');
/* 주문 가능 여부: 품절 · 품절 사이즈 · 재고보다 많은 수량 */
const totalFor=(rows,id)=>rows.reduce((n,i)=>n+(i.id===id?i.q:0),0);
const remaining=(id,row)=>Math.min(99,stockOf(id)-totalFor(cart,id)+(row?.q||0));
const why=(i,stock,rows=cart)=>{const p=byId(i.id);if(!p)return '판매하지 않는 상품';const n=stock==null?p.stock:stock;if(n<=0)return '품절';if((p.soldSizes||[]).includes(i.s))return '품절된 '+(S.sizeLabel||'사이즈');if(Math.max(i.q,totalFor(rows,i.id))>n)return `재고 ${n}개 남음`;return ''};
const optTxt=i=>[i.c,i.s].filter(Boolean).join(' / ')||'단일 옵션';
const subtotal=(l=cart)=>l.reduce((a,i)=>{const p=byId(i.id);return a+(p?p.price*i.q:0)},0);
const shipFee=s=>s===0||s>=S.free?0:S.fee;
/* 숫자 배지가 보이면 버튼 이름에도 숫자를 넣어요 (화면 글자와 읽히는 이름 일치) */
const cntLbl=(b,n)=>{const h=b.closest('button[aria-label],a[aria-label]');if(!h)return;h.dataset.lb=h.dataset.lb||h.getAttribute('aria-label');h.setAttribute('aria-label',h.dataset.lb+(n?`, 담긴 개수 ${n}`:''))};
const saveCart=()=>{st.set('cart',cart);syncCart()};
const syncCart=()=>{const n=cart.reduce((a,i)=>a+i.q,0);$$('[data-cart-count]').forEach(b=>{b.textContent=n;b.hidden=!n;cntLbl(b,n)});
 const s=subtotal();$$('.shipbar').forEach(sb=>{const left=S.free-s;$('p',sb).innerHTML=s===0?`${won(S.free)} 이상 주문하면 무료배송이에요`:(left>0?`<b>${won(left)}</b> 더 담으면 무료배송이에요`:'무료배송 조건을 채웠어요');$('i',sb).style.width=Math.min(100,s/S.free*100)+'%'});
 const dl=$('#drlist');if(dl){dl.innerHTML=cart.length?cart.map(i=>{const p=byId(i.id);if(!p)return'';return `<div class="ci" data-k="${esc(key(i))}"><img src="${p.img[0]}" alt=""><div><b>${esc(p.name)}</b><small>${esc(optTxt(i))}</small><span class="pr">${won(p.price*i.q)}</span><br><span class="qtyc"><button type="button" data-q="-1" aria-label="수량 줄이기">${IC.minus}</button><output>${i.q}</output><button type="button" data-q="1" aria-label="수량 늘리기">${IC.plus}</button></span></div><button class="rm" type="button" data-rm aria-label="${esc(p.name)} 삭제">${IC.x}</button></div>`}).join(''):'<p class="empty">장바구니가 비어 있어요.</p>';
  $('#drsum').textContent=won(s);$('#drgo').toggleAttribute('disabled',!cart.length)}
 document.dispatchEvent(new CustomEvent('cart'))};
const addCart=(id,c,s,q=1,silent)=>{const p=byId(id);if(!p)return;if(stockOf(id)<=0){say('품절된 상품이에요','지금은 담을 수 없어요.');return}const k=key({id,c,s});const f=cart.find(i=>key(i)===k);const want=(f?f.q:0)+q,max=remaining(id,f);if(max<=(f?.q||0)){toast("다른 옵션을 포함해 더 담을 수 없어요");return}if(f)f.q=Math.min(want,max);else cart.push({id,c,s,q:Math.min(q,max)});saveCart();if(want>max)toast(`재고가 ${max}개라 ${max}개까지만 담았어요`);else if(!silent)toast(`${esc(p.name)}을(를) 담았어요`,['장바구니 보기','cart.html'])};
const chgCart=(k,d)=>{const f=cart.find(i=>key(i)===k);if(!f)return;const max=remaining(f.id,f);if(d>0&&f.q>=max){toast("다른 옵션을 포함해 재고 한도에 도달했어요");return}f.q=Math.max(1,Math.min(max,f.q+d));saveCart()};
const rmCart=k=>{cart=cart.filter(i=>key(i)!==k);saveCart()};
window.SH.cart=()=>cart;window.SH.why=why;window.SH.addCart=addCart;window.SH.setCart=c=>{cart=c;saveCart()};window.SH.subtotal=subtotal;window.SH.shipFee=shipFee;window.SH.optTxt=optTxt;window.SH.key=key;
document.addEventListener('click',e=>{const box=e.target.closest('[data-k]');if(!box)return;const k=box.dataset.k;const q=e.target.closest('[data-q]');if(q){chgCart(k,+q.dataset.q);return}if(e.target.closest('[data-rm]'))rmCart(k)});
$$('[data-open-cart]').forEach(b=>b.addEventListener('click',()=>openO(dr)));
dr?.addEventListener('click',e=>{if(e.target.closest('.dim,[data-close]'))closeO(dr)});
/* wish */
let wish=arr('wish').filter(x=>typeof x==='string'&&byId(x));
const syncWish=()=>{$$('[data-wish-count]').forEach(b=>{b.textContent=wish.length;b.hidden=!wish.length;cntLbl(b,wish.length)});$$('[data-wish]').forEach(b=>{const on=wish.includes(b.dataset.wish);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'찜 해제: ':'찜하기: ')+(b.dataset.nm||''))})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-wish]');if(!b)return;e.preventDefault();const id=b.dataset.wish;const on=wish.includes(id);wish=on?wish.filter(x=>x!==id):[...wish,id];st.set('wish',wish);syncWish();toast(on?'찜 목록에서 뺐어요':'찜 목록에 담았어요',on?null:['찜 목록','mypage.html#wish']);document.dispatchEvent(new CustomEvent('wish'))});
window.SH.wish=()=>wish;window.SH.syncWish=syncWish;
/* card */
const card=(p,o={})=>{const d=pct(p);const so=p.stock<=0;const badges=[p.badge==='NEW'?'<span class="bdg new">NEW</span>':'',d?`<span class="bdg sale">${d}%</span>`:'',p.badge==='BEST'?'<span class="bdg">BEST</span>':'',so?'<span class="bdg so">품절</span>':''].join('');
 return `<article class="pc">${o.rank?`<span class="rk" aria-label="${o.rank}위">${o.rank}</span>`:''}<a class="im" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" width="1000" height="1250">${p.img[1]&&S.hover!==false?`<img src="${p.img[1]}" alt="" loading="lazy" width="1000" height="1250">`:''}</a><span class="bd">${badges}</span>
 <button class="wish" type="button" data-wish="${p.id}" data-nm="${esc(p.name)}" aria-pressed="false" aria-label="찜하기: ${esc(p.name)}">${IC.heart}</button>
 <div class="tx"><span class="br">${esc(p.brand)}</span><a class="nm" href="product.html?id=${p.id}">${esc(p.name)}</a><span class="pr">${d?`<em>${d}%</em>`:''}${won(p.price)}${d?`<s>${won(p.orig)}</s>`:''}</span>${p.colors&&p.colors.length>1?`<span class="dots" aria-hidden="true">${p.colors.map(c=>`<i style="background:${c.hex}"></i>`).join('')}</span><span class="sr">색상 ${p.colors.length}가지</span>`:''}${S.cardMeta?S.cardMeta(p):''}</div></article>`};
window.SH.card=card;
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
const reveal=r=>$$('.rv:not(.in)',r).forEach(el=>RM||!io?el.classList.add('in'):io.observe(el));window.SH.reveal=reveal;
/* tel */
document.addEventListener('input',e=>{if(!e.target.matches('[data-tel]'))return;const d=e.target.value.replace(/\D/g,'').slice(0,11);e.target.value=d.length<4?d:d.length<8?d.slice(0,3)+'-'+d.slice(3):d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7)});
const vF=(el,ok,msg)=>{const f=el.closest('.f');let er=$('.err',f);if(!er){er=document.createElement('span');er.className='err';er.id=el.id+'-err';f.append(er)}f.classList.toggle('bad',!ok);er.textContent=ok?'':msg;el.setAttribute('aria-invalid',!ok);if(!ok)el.setAttribute('aria-describedby',er.id);return ok};
window.SH.vF=vF;
const user=()=>{const u=st.get('user',null);return isO(u)&&typeof u.email==='string'&&u.email?{name:String(u.name||'고객'),email:u.email}:null};window.SH.user=user;
/* 주문: 계정(이메일)별로 구분해 저장 · 상태는 이 목록 하나만 기준으로 써요 */
const getOrders=()=>arr('orders').filter(o=>isO(o)&&typeof o.no==='string'&&Array.isArray(o.items)).map(o=>Object.assign(o,{items:cleanList(o.items),t:+o.t||0}));
const PTS0=3000;const ptsOf=u=>{if(!u)return 0;const m=obj('pts');return Number.isFinite(+m[u.email])?Math.max(0,+m[u.email]):PTS0};
const addPts=(email,d)=>{if(!email)return;const m=obj('pts');const cur=Number.isFinite(+m[email])?+m[email]:PTS0;m[email]=Math.max(0,cur+d);st.set('pts',m)};
const moveStock=(items,sign)=>{const o=obj('adminP');items.forEach(i=>{const n=stockOf(i.id,o)+sign*i.q;o[i.id]=Object.assign(isO(o[i.id])?o[i.id]:{},{stock:Math.max(0,n)})});st.set('adminP',o)};
// 같은 브라우저의 탭끼리 주문과 재고 변경을 순서대로 처리한다.
const exclusive=fn=>navigator.locks?navigator.locks.request(K+':orders',fn):fn();
const epoch=()=>st.get('stockEpoch',0);
const cancelOrder=(no,admin=false)=>{const L=getOrders();const o=L.find(x=>x.no===no);if(!o||o.status==='취소')return false;
 if(!admin&&(!o.uid||o.uid!==user()?.email||o.status!=='결제완료'))return false;
 o.status='취소';st.set('orders',L);if((o.stockEpoch??0)===epoch())moveStock(o.items,1);if(o.pts)addPts(o.uid,o.pts);return true};
Object.assign(window.SH,{getOrders,ptsOf,cancelOrder});
$$('[data-acc]').forEach(a=>{if(user())a.setAttribute('aria-label','마이페이지 ('+user().name+'님)')});
const page=document.body.dataset.page,qs=new URLSearchParams(location.search);
const cur=location.pathname.split('/').pop()||'index.html';$$('.gnb a').forEach(a=>{const h=a.getAttribute('href');if(h===cur+location.search||(cur==='shop.html'&&h==='shop.html'&&!location.search))a.setAttribute('aria-current','page')});

/* ===== SHOP ===== */
if(page==='shop'){
 const f={cat:qs.get('cat')||'',q:qs.get('q')||'',sort:qs.get('sort')||'rec',sale:qs.get('sale')==='1',stock:false,price:'',sizes:new Set(),colors:new Set(),tags:new Set(),shown:S.per||12};
 if(f.cat&&!CAT[f.cat])f.cat='';
 const allC=[...new Map(P.flatMap(p=>p.colors||[]).map(c=>[c.n,c.hex])).entries()],allS=[...new Set(P.flatMap(p=>p.sizes||[]))];
 if($('#fColor'))$('#fColor').innerHTML=allC.map(([n,h])=>`<button type="button" class="sw" data-c="${esc(n)}" style="background:${h}" aria-pressed="false" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join('');
 if($('#fSize'))$('#fSize').innerHTML=allS.map(s=>`<button type="button" class="sz" data-s="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('');
 if($('#fTag')&&S.tagList)$('#fTag').innerHTML=S.tagList.map(t=>`<button type="button" class="chip" data-t="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('');
 $('#sort').value=f.sort;$('#fSale').checked=f.sale;
 const head=()=>{const c=CAT[f.cat];$('#sTitle').textContent=c?c.ko:(f.q?`‘${f.q}’ 검색 결과`:'전체 상품');$('#sCrumb').textContent=c?c.ko:(f.q?'검색':'전체 상품');document.title=$('#sTitle').textContent+' — '+S.name+' (E-COMMERCE 샘플)';$$('#cchips a').forEach(a=>{const on=a.dataset.c===f.cat;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})};
 const list=()=>{let l=P.filter(p=>(!f.cat||p.cat===f.cat)&&match(p,f.q)&&(!f.sale||p.orig>p.price)&&(!f.stock||p.stock>0)&&(!f.sizes.size||(p.sizes||[]).some(s=>f.sizes.has(s)))&&(!f.colors.size||(p.colors||[]).some(c=>f.colors.has(c.n)))&&(!f.tags.size||(p.tags||[]).some(t=>f.tags.has(t))));
  if(f.price){const [a,b]=f.price.split('-').map(Number);l=l.filter(p=>p.price>=a&&p.price<=b)}
  const s={rec:(a,b)=>a.order-b.order,new:(a,b)=>(b.badge==='NEW')-(a.badge==='NEW')||b.order-a.order,best:(a,b)=>b.sold-a.sold,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,sale:(a,b)=>pct(b)-pct(a)}[f.sort];return l.sort(s)};
 const url=()=>{const u=new URLSearchParams();f.cat&&u.set('cat',f.cat);f.q&&u.set('q',f.q);f.sort!=='rec'&&u.set('sort',f.sort);f.sale&&u.set('sale','1');history.replaceState(null,'','shop.html'+(u+''?'?'+u:''))};
 const render=()=>{const l=list(),n=Math.min(l.length,f.shown);$('#grid').innerHTML=l.slice(0,n).map(p=>card(p)).join('');$('#cnt').textContent=l.length;$('#sEmpty').hidden=!!l.length;$('#more').hidden=!l.length;$('#moreT').textContent=`${l.length}개 중 ${n}개`;$('#moreBar').style.width=(l.length?n/l.length*100:0)+'%';$('#moreB').hidden=n>=l.length;syncWish()};
 const re=()=>{f.shown=S.per||12;url();head();render()};
 $('#cchips').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();f.cat=a.dataset.c;re()});
 $('#sort').addEventListener('change',e=>{f.sort=e.target.value;re()});
 $('#fSale').addEventListener('change',e=>{f.sale=e.target.checked;re()});$('#fStock').addEventListener('change',e=>{f.stock=e.target.checked;re()});
 $$('[name=fp]').forEach(r=>r.addEventListener('change',()=>{f.price=r.value;re()}));
 const tog=(sel,set,attr)=>$(sel)?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset[attr];set.has(v)?set.delete(v):set.add(v);b.setAttribute('aria-pressed',set.has(v));re()});
 tog('#fColor',f.colors,'c');tog('#fSize',f.sizes,'s');tog('#fTag',f.tags,'t');
 $('#fReset').addEventListener('click',()=>{f.sale=f.stock=false;f.price='';f.sizes.clear();f.colors.clear();f.tags.clear();f.q='';$('#fSale').checked=$('#fStock').checked=false;$$('[name=fp]')[0].checked=true;$$('.flt [aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));re()});
 $('#moreB').addEventListener('click',()=>{f.shown+=S.per||12;render()});
 $('.fbtn').addEventListener('click',()=>{$('.flt').classList.add('on');$('.flt button,.flt input')?.focus()});$('#fClose').addEventListener('click',()=>{$('.flt').classList.remove('on');$('.fbtn').focus()});
 head();render()}

/* ===== PRODUCT ===== */
if(page==='product'){
 const p=byId(qs.get('id'))||P[0];document.title=p.name+' — '+S.name+' (E-COMMERCE 샘플)';
 let rec=arr('recent').filter(x=>typeof x==='string'&&x!==p.id);rec.unshift(p.id);st.set('recent',rec.slice(0,12));
 const d=pct(p);let gi=0,sc=p.colors&&p.colors.length===1?p.colors[0].n:'',ss=p.sizes&&p.sizes.length===1?p.sizes[0]:'',q=1;
 $('#pCrumb').innerHTML=`<a href="index.html">홈</a><span aria-hidden="true">/</span><a href="shop.html?cat=${p.cat}">${esc(CAT[p.cat].ko)}</a>`;
 $('#pBr').textContent=p.brand;$('#pNm').textContent=p.name;$('#pEn').textContent=p.en||'';
 $('#pPr').innerHTML=(d?`<em>${d}%</em>`:'')+`<b>${won(p.price)}</b>`+(d?`<s>${won(p.orig)}</s>`:'');
 $('#pDesc').textContent=p.desc;$('#pMeta').innerHTML=(S.metaRows||[]).map(([k,f])=>`<dt>${k}</dt><dd>${f(p)}</dd>`).join('');
 const imgs=p.img;const show=i=>{gi=(i+imgs.length)%imgs.length;const m=$('#gMain');m.src=imgs[gi];m.alt=`${p.name} 이미지 ${gi+1}/${imgs.length}`;$$('#gTh button').forEach((b,k)=>b.setAttribute('aria-current',k===gi))};
 $('#gTh').innerHTML=imgs.map((s,i)=>`<button type="button" aria-label="이미지 ${i+1} 보기"><img src="${s}" alt=""></button>`).join('');
 $$('#gTh button').forEach((b,i)=>b.addEventListener('click',()=>show(i)));$('#gPrev').onclick=()=>show(gi-1);$('#gNext').onclick=()=>show(gi+1);
 let tx=0;$('#gBox').addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});$('#gBox').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>40)show(gi+(dx<0?1:-1))});show(0);
 const soS=p.soldSizes||[];
 const oc=$('#oColor'),os=$('#oSize');
 if(p.colors&&p.colors.length){oc.innerHTML=p.colors.map(c=>`<button type="button" data-v="${esc(c.n)}" aria-pressed="${c.n===sc}"><i style="background:${c.hex}"></i>${esc(c.n)}</button>`).join('');$('#oColorV').textContent=sc}else $('#optC').hidden=true;
 if(p.sizes&&p.sizes.length){os.innerHTML=p.sizes.map(s=>`<button type="button" data-v="${esc(s)}" aria-pressed="${s===ss}" ${soS.includes(s)?'class="so" aria-disabled="true"':''}>${esc(s)}${soS.includes(s)?'<span class="sr"> (품절)</span>':''}</button>`).join('');$('#oSizeV').textContent=ss}else $('#optS').hidden=true;
 $('#optSLabel').textContent=S.sizeLabel||'사이즈';
 const upd=()=>{$('#oColorV').textContent=sc;$('#oSizeV').textContent=ss;const ready=(!p.colors?.length||sc)&&(!p.sizes?.length||ss);$('#sel').hidden=!ready;$('#selT').textContent=optTxt({c:sc,s:ss});$('#qv').textContent=q;$('#tot').textContent=won(p.price*q)};
 oc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sc=b.dataset.v;$$('button',oc).forEach(x=>x.setAttribute('aria-pressed',x===b));upd()});
 os.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('so')){say('품절된 사이즈예요','재입고 알림을 신청하면 입고 시 문자로 알려 드려요. (샘플)','<button class="btn b-ln" type="button" data-x data-demo="재입고 알림이 신청됐어요. (샘플이라 실제 알림은 가지 않아요)">재입고 알림 신청</button>');return}ss=b.dataset.v;$$('button',os).forEach(x=>x.setAttribute('aria-pressed',x===b));upd()});
 $('#qm').onclick=()=>{q=Math.max(1,q-1);upd()};$('#qp').onclick=()=>{const mx=Math.max(1,Math.min(10,p.stock));if(q>=mx&&p.stock<10)toast(`재고가 ${p.stock}개 남아 있어요`);q=Math.min(mx,q+1);upd()};
 const so=p.stock<=0;if(so){$('#addB').textContent='품절';$('#addB').setAttribute('disabled','');$('#buyB').textContent='재입고 알림 신청';$('#buyB').dataset.alarm='1'}
 else if(p.stock<=5)$('#stockN').textContent=`남은 수량 ${p.stock}개 — 서둘러 주세요`;$('#stockN').hidden=!(p.stock>0&&p.stock<=5);
 const need=()=>{if(p.colors?.length&&!sc){say('색상을 골라 주세요','원하는 색상을 먼저 선택해 주세요.');return false}if(p.sizes?.length&&!ss){say((S.sizeLabel||'사이즈')+'를 골라 주세요',`원하는 ${S.sizeLabel||'사이즈'}를 먼저 선택해 주세요.`);return false}return true};
 $('#addB').onclick=()=>{if(!need())return;addCart(p.id,sc,ss,q)};
 $('#buyB').onclick=()=>{if($('#buyB').dataset.alarm){say('재입고 알림 신청 (샘플)','입고되면 문자로 알려 드릴게요. 실제로 저장되지는 않아요.');return}if(!need())return;st.set('coBuy',{id:p.id,c:sc,s:ss,q:Math.min(q,p.stock)});location.href='checkout.html?buy=1'};
 $('#pWish').dataset.wish=p.id;$('#pWish').dataset.nm=p.name;
 $('#shipD').textContent=S.shipText(p);
 const rel=P.filter(x=>x.cat===p.cat&&x.id!==p.id).concat(P.filter(x=>x.cat!==p.cat)).slice(0,8);$('#rel').innerHTML=rel.map(x=>card(x)).join('');
 const rv=rec.slice(1).map(byId).filter(Boolean);$('#recW').hidden=!rv.length;$('#rec').innerHTML=rv.slice(0,8).map(x=>card(x)).join('');
 $('#qnaF').addEventListener('submit',e=>{e.preventDefault();const t=$('#qnaT');if(!vF(t,t.value.trim().length>=5,'5자 이상 적어 주세요.'))return;const L=arr('qna').filter(isO);L.unshift({id:p.id,t:t.value.trim(),d:new Date().toLocaleDateString('ko-KR')});st.set('qna',L);t.value='';drawQ();toast('문의를 남겼어요 (이 브라우저에만 저장)')});
 const drawQ=()=>{const L=arr('qna').filter(x=>isO(x)&&x.id===p.id);$('#qnaL').innerHTML=L.length?L.map(x=>`<li style="padding:12px 0;border-bottom:1px solid var(--line)"><small style="color:var(--mut)">${x.d} · 답변 대기</small><p>${esc(x.t)}</p></li>`).join(''):'<li class="note">아직 문의가 없어요.</li>'};drawQ();
 upd()}

/* ===== CART ===== */
const sumHTML=(l,disc=0,pts=0)=>{const s=subtotal(l),sh=shipFee(s);return {s,sh,t:Math.max(0,s+sh-disc-pts)}};
if(page==='cart'){
 let sel=new Set(cart.filter(i=>!why(i)).map(key));
 const draw=()=>{const L=cart;$('#cEmpty').hidden=!!L.length;$('#cFull').hidden=!L.length;
  $('#cRows').innerHTML=L.map(i=>{const p=byId(i.id);if(!p)return'';const k=key(i);return `<div class="row" data-k="${esc(k)}">${why(i)?`<input type="checkbox" aria-label="${esc(p.name)} 선택 (${why(i)} · 주문할 수 없어요)" disabled data-sel>`:`<input type="checkbox" aria-label="${esc(p.name)} 선택" ${sel.has(k)?'checked':''} data-sel>`}<a href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.img[0]}" alt=""></a><div><small>${esc(p.brand)}</small><b><a href="product.html?id=${p.id}">${esc(p.name)}</a></b><small>${esc(optTxt(i))}</small>${why(i)?`<small class="nogo">${why(i)} · 주문할 수 없어요</small>`:''}</div><span class="qtyc"><button type="button" data-q="-1" aria-label="수량 줄이기">${IC.minus}</button><output aria-label="수량">${i.q}</output><button type="button" data-q="1" aria-label="수량 늘리기">${IC.plus}</button></span><span class="p">${won(p.price*i.q)}</span><button class="rm" type="button" data-rm aria-label="${esc(p.name)} 삭제">${IC.x}</button></div>`}).join('');
  const SL=L.filter(i=>sel.has(key(i))&&!why(i));const r=sumHTML(SL);$('#sS').textContent=won(r.s);$('#sSh').textContent=r.s?(r.sh?won(r.sh):'무료'):'0원';$('#sT').textContent=won(r.t);$('#sN').textContent=SL.reduce((a,i)=>a+i.q,0);$('#cAll').checked=SL.length===L.filter(i=>!why(i)).length&&SL.length>0;$('#goCo').toggleAttribute('disabled',!SL.length);
  const left=S.free-r.s;$('#sFree').textContent=r.s&&left>0?`${won(left)} 더 담으면 무료배송`:'';
  const rc=P.filter(p=>!L.some(i=>i.id===p.id)).sort((a,b)=>b.sold-a.sold).slice(0,8);$('#cRec').innerHTML=rc.map(x=>card(x)).join('');syncWish()};
 $('#cRows').addEventListener('change',e=>{if(!e.target.matches('[data-sel]'))return;const k=e.target.closest('[data-k]').dataset.k;e.target.checked?sel.add(k):sel.delete(k);draw()});
 $('#cAll').addEventListener('change',e=>{sel=e.target.checked?new Set(cart.filter(i=>!why(i)).map(key)):new Set();draw()});
 $('#cDelSel').addEventListener('click',()=>{if(!sel.size)return;SH.setCart(cart.filter(i=>!sel.has(key(i))));sel=new Set(cart.map(key))});
 $('#goCo').addEventListener('click',()=>{st.set('coSel',[...sel].filter(k=>cart.some(i=>key(i)===k&&!why(i))));location.href='checkout.html'});
 document.addEventListener('cart',()=>{cart=SH.cart();sel=new Set([...sel].filter(k=>cart.some(i=>key(i)===k)));draw()});draw()}

/* ===== CHECKOUT ===== */
if(page==='checkout'){
 const BUY=qs.get('buy')==='1';const buyI=BUY?cleanItem(st.get('coBuy',null)):null;
 const selK=st.get('coSel',null);let items=BUY?(buyI?[buyI]:[]):cart.filter(i=>!Array.isArray(selK)||selK.includes(key(i)));if(!BUY&&!items.length)items=cart;
 const warn=()=>{const bad=items.map(i=>[i,why(i,stockOf(i.id),items)]).filter(x=>x[1]);const w=$('#coWarn');w.hidden=!bad.length;w.innerHTML=bad.length?`<b>주문할 수 없는 상품이 있어요</b><ul>${bad.map(([i,r])=>`<li>${esc(byId(i.id).name)} (${esc(optTxt(i))}) — ${esc(r)}</li>`).join('')}</ul><a class="tlink" href="cart.html">장바구니에서 확인하기</a>`:'';return bad};
 if(!items.length){$('#coEmpty').hidden=false;$('#coForm').hidden=true}
 const u=user();if(u){$('#oN').value=u.name;$('#oE').value=u.email;const lk=$('.cos h2 a[href^="account.html"]');if(lk)lk.hidden=true}
 const coupons=S.coupons;$('#cpn').innerHTML='<option value="">쿠폰 선택 안 함</option>'+coupons.map((c,i)=>`<option value="${i}">${c.n} (${c.min?won(c.min)+' 이상':'조건 없음'})</option>`).join('');
 const PTS=ptsOf(u);$('#ptHave').textContent=won(PTS);if(!u){$('#ptIn').disabled=true;$('#ptAll').disabled=true;$('#ptHint').textContent='로그인하면 적립금을 쓸 수 있어요'}
 const calc=()=>{const s=subtotal(items);let disc=0;const c=coupons[$('#cpn').value];$('#cpnMsg').textContent='';
  if(c){if(s<c.min){$('#cpnMsg').textContent=`${won(c.min)} 이상 주문 시 쓸 수 있어요`;}else disc=c.rate?Math.floor(s*c.rate/100/10)*10:c.amt}
  let pts=Math.min(+$('#ptIn').value.replace(/\D/g,'')||0,PTS,s-disc);$('#ptIn').value=pts?pts.toLocaleString('ko-KR'):'';
  const sh=shipFee(s),t=Math.max(0,s+sh-disc-pts);$('#oS').textContent=won(s);$('#oSh').textContent=sh?won(sh):'무료';$('#oD').textContent=disc?'-'+won(disc):'0원';$('#oP').textContent=pts?'-'+won(pts):'0원';$('#oT').textContent=won(t);$('#payT').textContent=won(t);return {s,sh,disc,pts,t}};
 $('#oItems').innerHTML=items.map(i=>{const p=byId(i.id);return p?`<li><img src="${p.img[0]}" alt=""><div><b>${esc(p.name)}</b><small>${esc(optTxt(i))} · ${i.q}개</small></div><b class="en">${won(p.price*i.q)}</b></li>`:''}).join('');$('#oCnt').textContent=items.reduce((a,i)=>a+i.q,0);
 $('#cpn').addEventListener('change',calc);$('#ptIn').addEventListener('input',calc);$('#ptAll').addEventListener('click',()=>{$('#ptIn').value=PTS;calc()});
 $('#sameB').addEventListener('change',e=>{if(e.target.checked){$('#rN').value=$('#oN').value;$('#rP').value=$('#oP2').value}});
 $('#coFill').addEventListener('click',()=>{$('#oN').value=u?u.name:'홍길동';$('#oP2').value='010-0000-0000';$('#oE').value=u?u.email:'sample@example.com';$('#sameB').checked=true;$('#rN').value=$('#oN').value;$('#rP').value='010-0000-0000';$('#zip').value='04000';$('#ad1').value='서울특별시 ○○구 ○○로 00 (가상 주소)';$('#ad2').value='101동 1001호 (가상)';toast('샘플 정보를 넣었어요')});
 $('#addrB').addEventListener('click',()=>{$('#zip').value='04000';$('#ad1').value='서울특별시 ○○구 ○○로 00 (가상 주소)';$('#ad2').focus();toast('샘플 주소를 넣었어요. 실제 사이트에서는 주소 검색 창이 열려요')});
 $('#coForm').addEventListener('submit',e=>{e.preventDefault();const ok=[vF($('#oN'),$('#oN').value.trim().length>=2,'이름을 적어 주세요.'),vF($('#oP2'),/^010-\d{4}-\d{4}$/.test($('#oP2').value),'010-0000-0000 형식으로 적어 주세요.'),vF($('#oE'),/^\S+@\S+\.\S+$/.test($('#oE').value),'이메일 형식을 확인해 주세요.'),vF($('#rN'),$('#rN').value.trim().length>=2,'받는 분 이름을 적어 주세요.'),vF($('#rP'),/^010-\d{4}-\d{4}$/.test($('#rP').value),'010-0000-0000 형식으로 적어 주세요.'),vF($('#ad1'),!!$('#ad1').value,'주소 검색 버튼을 눌러 주소를 넣어 주세요.'),vF($('#ad2'),$('#ad2').value.trim().length>=1,'상세 주소를 적어 주세요.')].every(Boolean);
  if(!ok){$('.f.bad input')?.focus();return}
  exclusive(()=>{
  if($('#payBtn').disabled)return;
  const current=user();
  if(current?.email!==u?.email){say('로그인 상태가 바뀌었어요','새로고침 후 다시 주문해 주세요.');return}
  const bad=warn();if(bad.length){say('주문할 수 없는 상품이 있어요','방금 확인한 최신 재고 기준으로 '+bad.map(([i,r])=>esc(byId(i.id).name)+' ('+esc(r)+')').join(', ')+' 상품을 주문할 수 없어요. 장바구니에서 빼거나 수량을 줄여 주세요.','<a class="btn b-ln" href="cart.html">장바구니로</a>');return}if(!$('#agAll').checked){say('약관 동의가 필요해요','주문 내용 확인 및 결제 진행에 동의해 주세요.');return}
  const r=calc(),pay=$('[name=pay]:checked').value;const d=new Date();const no=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(Math.floor(Math.random()*900000)+100000)}`;
  if(r.pts>ptsOf(current)){say('적립금이 부족해요','잔액이 변경됐어요. 새로고침 후 다시 주문해 주세요.');return}
  const O={no,stockEpoch:epoch(),date:d.toISOString(),items,s:r.s,sh:r.sh,disc:r.disc,pts:r.pts,t:r.t,pay,name:$('#oN').value.trim(),rname:$('#rN').value.trim(),addr:$('#ad1').value+' '+$('#ad2').value.trim(),memo:$('#memo').value,status:'결제완료',uid:u?u.email:null};
  const L=getOrders();L.unshift(O);st.set('orders',L);moveStock(items,-1);if(u&&r.pts)addPts(u.email,-r.pts);if(BUY)st.set('coBuy',null);else SH.setCart(cart.filter(i=>!items.some(x=>key(x)===key(i))));st.set('coSel',null);
  const b=$('#payBtn');b.setAttribute('disabled','');b.textContent='결제 진행 중 (데모)…';setTimeout(()=>location.href='order.html?no='+no,900)});});
 calc();warn()}

/* ===== ORDER DONE ===== */
if(page==='order'){const L=getOrders();const owner=user()?.email??null;
 const O=L.find(o=>o.no===qs.get('no')&&o.uid===owner);
 const checkOwner=()=>{if((user()?.email??null)!==owner)$('#odBox').textContent='로그인 상태가 바뀌었어요. 주문 내역을 다시 확인해 주세요.'};
 addEventListener('storage',checkOwner);addEventListener('pageshow',checkOwner);
 if(!O){$('#odBox').innerHTML='<h1>주문을 찾을 수 없어요</h1><p class="note" style="margin:14px 0 26px">주문번호를 다시 확인하거나 마이페이지에서 주문 내역을 확인해 주세요.</p><div class="acts"><a class="btn b-ink" href="mypage.html#orders">주문 내역 보기</a><a class="btn b-ln" href="shop.html">쇼핑하러 가기</a></div>';}
 else{$('#odNo').textContent=O.no;$('#odT').textContent=won(O.t);$('#odPay').textContent=O.pay;$('#odR').textContent=O.rname;$('#odA').textContent=O.addr;$('#odI').textContent=O.items.map(i=>(byId(i.id)||{}).name+' × '+i.q).join(', ');$('#odArr').textContent=S.arrive()}}

/* ===== ACCOUNT ===== */
if(page==='account'){
 const tabs=$$('.tabs button');const sw=t=>{tabs.forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!on})};
 tabs.forEach(b=>b.addEventListener('click',()=>sw(b.dataset.t)));$('.tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true');const n=tabs[(i+1)%2];sw(n.dataset.t);n.focus()}});
 if(qs.get('t')==='join')sw('join');
 const back=()=>location.href=qs.get('r')||'mypage.html';
 $('#lgF').addEventListener('submit',e=>{e.preventDefault();const ok=[vF($('#lE'),/^\S+@\S+\.\S+$/.test($('#lE').value),'이메일 형식을 확인해 주세요.'),vF($('#lP'),$('#lP').value.length>=6,'비밀번호는 6자 이상이에요.')].every(Boolean);if(!ok)return;st.set('user',{name:$('#lE').value.split('@')[0],email:$('#lE').value});toast('로그인했어요 (데모)');setTimeout(back,500)});
 $('#jnF').addEventListener('submit',e=>{e.preventDefault();const ok=[vF($('#jN'),$('#jN').value.trim().length>=2,'이름을 적어 주세요.'),vF($('#jE'),/^\S+@\S+\.\S+$/.test($('#jE').value),'이메일 형식을 확인해 주세요.'),vF($('#jP'),/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test($('#jP').value),'영문과 숫자를 섞어 8자 이상 적어 주세요.'),vF($('#jP2'),$('#jP2').value===$('#jP').value&&!!$('#jP2').value,'비밀번호가 서로 달라요.')].every(Boolean);if(!ok)return;if(!$('#jA1').checked||!$('#jA2').checked){say('필수 약관 동의가 필요해요','이용약관과 개인정보 수집 · 이용에 동의해 주세요.');return}st.set('user',{name:$('#jN').value.trim(),email:$('#jE').value});say('가입을 환영해요 (데모)','신규 회원 쿠폰이 발급됐어요. 실제로 계정이 만들어지지는 않아요.','<a class="btn b-ln" href="mypage.html">마이페이지로</a>')});
 $('#demoLg').addEventListener('click',()=>{st.set('user',{name:'샘플고객',email:'sample@example.com'});back()})}

/* ===== MYPAGE ===== */
if(page==='mypage'){
 const u=user();
 const demoOrders=()=>{const d=new Date();const mk=(days,ids,status)=>{const t=new Date(d);t.setDate(d.getDate()-days);const items=ids.map(id=>({id,c:(byId(id).colors||[])[0]?.n||'',s:(byId(id).sizes||[])[1]||(byId(id).sizes||[])[0]||'',q:1}));const s=items.reduce((a,i)=>a+byId(i.id).price,0);return {no:'DEMO-'+String(days).padStart(3,'0'),date:t.toISOString(),items,s,sh:shipFee(s),t:s+shipFee(s),pay:'카드',status,demo:1}};return [mk(2,[P[2].id],'배송중'),mk(9,[P[5].id,P[8].id],'배송완료')]};
 const draw=()=>{const u=user();$('#gate').hidden=!!u;$('#myC').hidden=!u;if(!u)return;
  const L=getOrders().filter(o=>o.uid===u.email).concat(demoOrders());$('#mName').textContent=u.name;$('#mOrd').textContent=L.length;$('#mCp').textContent=S.coupons.length;$('#mPt').textContent=ptsOf(u).toLocaleString('ko-KR');
  const STEPS=['결제완료','상품준비','배송중','배송완료'];
  $('#mOrders').innerHTML=L.map(o=>{const si=o.status==='취소'?-1:STEPS.indexOf(o.status);return `<div class="ord"><div class="oh"><span><b>${esc(o.no)}</b> · ${new Date(o.date).toLocaleDateString('ko-KR')}${o.demo?' · <small class="note">예시 주문</small>':''}</span><b>${won(o.t)}</b></div>${o.status==='취소'?'<p style="color:var(--sale);font-weight:700">주문 취소됨</p>':`<div class="steps" aria-label="배송 단계: ${o.status}">${STEPS.map((s,k)=>`<span class="${k<=si?'on':''}">${s}</span>`).join('')}</div>`}<div class="its">${o.items.map(i=>{const p=byId(i.id);return p?`<a href="product.html?id=${p.id}"><img src="${p.img[0]}" alt="${esc(p.name)}"></a>`:''}).join('')}</div><div class="oa">${o.status==='결제완료'&&!o.demo?`<button type="button" data-cancel="${esc(o.no)}">주문 취소</button>`:''}${o.status==='배송중'?`<button type="button" data-demo="배송 조회 화면은 택배사 연동 후 실제 위치가 표시돼요. (샘플)">배송 조회</button>`:''}${o.status==='배송완료'?`<button type="button" data-demo="교환 · 반품 신청은 실제 운영 시 사유 선택과 수거 예약까지 이어져요. (샘플)">교환 · 반품</button>`:''}</div></div>`}).join('');
  const W=SH.wish().map(byId).filter(Boolean);$('#mWish').innerHTML=W.length?W.map(x=>card(x)).join(''):'<p class="empty" style="grid-column:1/-1">찜한 상품이 없어요.</p>';
  const R=arr('recent').map(byId).filter(Boolean);$('#mRec').innerHTML=R.length?R.slice(0,8).map(x=>card(x)).join(''):'<p class="empty" style="grid-column:1/-1">최근 본 상품이 없어요.</p>';
  $('#mCps').innerHTML=S.coupons.map(c=>`<div class="cp"><b>${c.rate?c.rate+'%':won(c.amt)}</b><p>${c.n}</p><small>${c.min?won(c.min)+' 이상 구매 시':'조건 없음'} · 2027.01.31까지 (예시)</small></div>`).join('');
  $('#pfN').value=u.name;$('#pfE').value=u.email;syncWish()};
 document.addEventListener('click',e=>{const c=e.target.closest('[data-cancel]');if(!c)return;say('주문을 취소할까요?','결제 완료 상태라 바로 취소할 수 있어요. (데모)',`<button class="btn b-ln" type="button" id="cfCancel">주문 취소</button>`);$('#cfCancel').onclick=()=>exclusive(()=>{const done=cancelOrder(c.dataset.cancel);closeDlg();draw();toast(done?'주문을 취소했어요':'취소할 수 없어요. 계정과 주문 상태를 확인해 주세요.')})});
 document.addEventListener('wish',draw);
 $('#demoIn').addEventListener('click',()=>{st.set('user',{name:'샘플고객',email:'sample@example.com'});draw()});
 $('#logout').addEventListener('click',()=>{st.set('user',null);['#mOrders','#mWish','#mRec','#mCps'].forEach(s=>$(s).innerHTML='');$('#pfN').value=$('#pfE').value='';toast('로그아웃했어요');draw()});
 $('#pfF').addEventListener('submit',e=>{e.preventDefault();if(!vF($('#pfN'),$('#pfN').value.trim().length>=2,'이름을 적어 주세요.'))return;const u=user();u.name=$('#pfN').value.trim();st.set('user',u);draw();toast('회원 정보를 저장했어요 (이 브라우저에만)')});
 $$('.mynav a').forEach(a=>a.addEventListener('click',()=>{$$('.mynav a').forEach(x=>x.classList.toggle('on',x===a))}));
 draw()}

/* ===== ADMIN ===== */
if(page==='admin'){
 const tabs=$$('.adw aside [role=tab]');const sw=t=>{tabs.forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!on});$('#adT').textContent=tabs.find(b=>b.dataset.t===t).textContent.trim()};
 tabs.forEach(b=>b.addEventListener('click',()=>sw(b.dataset.t)));
 const r=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const names=['김○○','이○○','박○○','최○○','정○○','강○○','윤○○','장○○'];const STS=['결제완료','상품준비','배송중','배송완료'];
 const seed=Array.from({length:12},(_,k)=>{const p=P[Math.floor(r()*P.length)];const d=new Date();d.setHours(d.getHours()-k*5-1);return {no:'S'+(240100+k*37),date:d.toISOString(),items:[{id:p.id,q:1+Math.floor(r()*2)}],t:p.price*(1+Math.floor(r()*2)),name:names[k%8],status:STS[Math.min(3,Math.floor(k/3))],seed:1}});
 const ostat=obj('adminO');/* 예시 주문 상태만 따로 저장 · 이 브라우저 주문은 주문 목록 하나를 기준으로 */
 const orders=()=>getOrders().map(o=>Object.assign({},o,{name:o.name||'고객'})).concat(seed.map(o=>Object.assign({},o,typeof ostat[o.no]==='string'?{status:ostat[o.no]}:{})));
 const drawK=()=>{const L=orders();const isT=o=>new Date(o.date).toDateString()===new Date().toDateString();const today=L.filter(o=>isT(o)&&o.status!=='취소'),cx=L.filter(o=>isT(o)&&o.status==='취소');const mine=getOrders().length;
  $('#k1').textContent=won(today.reduce((a,o)=>a+o.t,0));$('#k2').textContent=today.length+'건';$('#k1n').textContent=cx.length?`취소 ${cx.length}건 · ${won(cx.reduce((a,o)=>a+o.t,0))} 제외한 순매출`:'취소 주문은 빼고 계산해요';$('#k3').textContent=L.filter(o=>o.status==='결제완료'||o.status==='상품준비').length+'건';$('#k4').textContent=P.filter(p=>p.stock<=5).length+'개';$('#kMine').textContent=mine?`이 브라우저에서 넣은 주문 ${mine}건 포함`:'샘플 주문을 넣으면 여기에 함께 집계돼요';
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});const vals=days.map((d,i)=>Math.round((900000+r()*1600000)/1000)*1000+(i===6?today.reduce((a,o)=>a+o.t,0):0));
  const mx=Math.max(...vals)*1.15,W=600,H=200;const pts=vals.map((v,i)=>[30+i*(W-50)/6,H-20-(v/mx)*(H-40)]);
  $('#chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="최근 7일 매출 (예시): ${vals.map((v,i)=>`${days[i].getMonth()+1}/${days[i].getDate()} ${won(v)}`).join(', ')}"><defs><linearGradient id="gA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".25"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3].map(k=>`<line x1="30" x2="${W-20}" y1="${20+k*(H-40)/3}" y2="${20+k*(H-40)/3}" stroke="#eef0f3"/>`).join('')}<path d="M${pts.map(p=>p.join(',')).join(' L')} L${pts[6][0]},${H-20} L30,${H-20}Z" fill="url(#gA)"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#3b82f6" stroke-width="2.5"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="#3b82f6" stroke-width="2"/><text x="${p[0]}" y="${H-4}" text-anchor="middle" font-size="11" fill="#5d6470">${days[i].getMonth()+1}/${days[i].getDate()}</text>`).join('')}</svg>`;
  const best=[...P].sort((a,b)=>b.sold-a.sold).slice(0,5);$('#best').innerHTML=best.map((p,i)=>`<li><span>${i+1}. ${esc(p.name)}</span><b class="en">${p.sold.toLocaleString('ko-KR')}개</b></li>`).join('');
  $('#lowL').innerHTML=P.filter(p=>p.stock<=5).map(p=>`<li><span>${esc(p.name)}</span><span class="st low">${p.stock<=0?'품절':'재고 '+p.stock}</span></li>`).join('')||'<li>재고가 부족한 상품이 없어요.</li>'};
 const drawO=()=>{const f=$('#oF').value;const L=orders().filter(o=>!f||o.status===f);$('#oRows').innerHTML=L.map(o=>`<tr><td class="en">${esc(o.no)}${o.seed?'':' <span class="st ok">내 주문</span>'}</td><td>${new Date(o.date).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</td><td>${esc(o.name)}</td><td>${o.items.map(i=>esc((byId(i.id)||{}).name||'')).join(', ')}</td><td class="en">${won(o.t)}</td><td><label class="sr" for="os-${esc(o.no)}">${esc(o.no)} 상태</label><select id="os-${esc(o.no)}" data-os="${esc(o.no)}" ${!o.seed&&o.status==='취소'?'disabled':''}>${[...STS,'취소'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')};
 $('#oF').addEventListener('change',drawO);
 $('#oRows').addEventListener('change',e=>{const s=e.target.closest('[data-os]');if(!s)return;const no=s.dataset.os,v=s.value;exclusive(()=>{const my=getOrders();const m=my.find(o=>o.no===no);
  if(m){if(m.status==='취소'){drawO();return}if(v==='취소'){cancelOrder(no,true);toast(`${no} 주문을 취소했어요`)}else{m.status=v;st.set('orders',my);toast(`${no} → ${v}`)}}else{ostat[no]=v;st.set('adminO',ostat);toast(`${no} → ${v}`)}drawK();drawO();drawP()})});
 const drawP=()=>{const q=$('#pQ').value.trim();const so=obj('adminP');P.forEach(p=>p.stock=stockOf(p.id,so));$('#pRows').innerHTML=P.filter(p=>match(p,q)).map(p=>`<tr><td><img src="${p.img[0]}" alt=""></td><td><b>${esc(p.name)}</b><br><small style="color:#5d6470">${esc(CAT[p.cat].ko)} · ${esc(p.brand)}</small></td><td class="en">${won(p.price)}</td><td><label class="sr" for="ps-${p.id}">${esc(p.name)} 재고</label><input id="ps-${p.id}" type="number" min="0" value="${p.stock}" data-ps="${p.id}"></td><td><span class="st ${p.stock<=0?'low':p.stock<=5?'low':'ok'}">${p.stock<=0?'품절':p.stock<=5?'재고 부족':'판매중'}</span></td><td class="en">${p.sold.toLocaleString('ko-KR')}</td></tr>`).join('')};
 $('#pQ').addEventListener('input',drawP);
 $('#pRows').addEventListener('change',e=>{const i=e.target.closest('[data-ps]');if(!i)return;const p=byId(i.dataset.ps);p.stock=Math.max(0,+i.value||0);const o=st.get('adminP',{});o[p.id]=Object.assign(o[p.id]||{},{stock:p.stock});st.set('adminP',o);drawP();drawK();toast(`${p.name} 재고를 ${p.stock}개로 바꿨어요 (쇼핑몰 화면에도 반영)`)});
 $('#pReset').addEventListener('click',()=>exclusive(()=>{st.set('stockEpoch',epoch()+1);st.set('adminP',{});st.set('adminO',{});location.reload()}));
 $('#allReset')?.addEventListener('click',()=>{say('샘플 데이터를 모두 지울까요?','이 브라우저에 저장된 장바구니 · 주문 · 찜 · 로그인 · 재고 변경 내용을 모두 지우고 처음 상태로 돌려요.','<button class="btn b-ln" type="button" id="allResetGo">모두 지우기</button>');$('#allResetGo').onclick=()=>{Object.keys(localStorage).filter(k=>k.startsWith(K+':')).forEach(k=>localStorage.removeItem(k));location.reload()}});
 const M=[['VIP','12명'],['신규 (이번 주)','38명'],['휴면 예정','7명']];$('#mem').innerHTML=M.map(m=>`<div class="kpi"><small>${m[0]}</small><b>${m[1]}</b><em>예시 수치</em></div>`).join('');
 drawK();drawO();drawP()}

if(window.HOME&&page==='home')window.HOME(SH);
syncCart();syncWish();reveal(document);
})();
