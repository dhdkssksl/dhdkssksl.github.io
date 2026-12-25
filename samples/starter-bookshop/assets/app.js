window.HOURS={0:[12,21],1:null,2:null,3:[12,21],4:[12,21],5:[12,21],6:[12,21]};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const won=n=>n.toLocaleString('ko-KR');
(()=>{const hd=$('header');if(!hd)return;const f=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',f,{passive:true});f();})();
(()=>{const b=$('.menu');if(!b)return;b.addEventListener('click',()=>{document.documentElement.style.setProperty('--mtop',$('header').getBoundingClientRect().bottom+'px');const o=document.body.classList.toggle('mopen');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')});$$('#mnav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');b.setAttribute('aria-expanded','false')}));})();
(()=>{const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));})();
const dlg=$('#dlg');let dlgBack=null;
function say(t,p){if(!dlg)return;dlgBack=document.activeElement;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;dlg.classList.add('on');setTimeout(()=>$('[data-x]',dlg).focus(),30)}
function unsay(){dlg.classList.remove('on');dlgBack&&dlgBack.focus&&dlgBack.focus()}
if(dlg){dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))unsay()});addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))unsay()});}
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();say('샘플 사이트 안내',a.dataset.demo||'샘플 사이트라 실제로 연결되지 않아요.<br>실제 제작 시에는 원하는 기능으로 연결됩니다.')}));
(()=>{const t=$('.totop');if(!t)return;addEventListener('scroll',()=>t.classList.toggle('on',scrollY>700),{passive:true});t.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));})();
/* 영업시간: window.HOURS = {0:null,1:[9,18],...} (24h, 소수 가능) */
function hoursState(H){const d=new Date(),w=d.getDay(),h=d.getHours()+d.getMinutes()/60,r=H[w];
 const f=x=>{const hh=Math.floor(x),mm=Math.round((x-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
 if(r&&h>=r[0]&&h<r[1])return{open:true,text:'지금 영업 중 · '+f(r[1])+'까지'};
 if(r&&h<r[0])return{open:false,text:'오늘 '+f(r[0])+' 오픈'};
 for(let i=1;i<8;i++){const n=H[(w+i)%7];if(n){return{open:false,text:'영업 종료 · '+(i===1?'내일':['일','월','화','수','목','금','토'][(w+i)%7]+'요일')+' '+f(n[0])+' 오픈'}}}
 return{open:false,text:'휴무'}}
if(window.HOURS){const s=hoursState(window.HOURS);$$('[data-open]').forEach(e=>{e.classList.toggle('is-open',s.open);e.querySelector('b')?e.querySelector('b').textContent=s.text:e.textContent=s.text});
 const w=new Date().getDay();$$('[data-day]').forEach(r=>{if(+r.dataset.day===w){r.classList.add('today');r.insertAdjacentHTML('beforeend','')}})}
/* 아코디언 */
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
/* 연락처 입력: 숫자만 + 하이픈 */
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DN=['일','월','화','수','목','금','토'];
const fmtD=s=>{const d=new Date(s+'T12:00:00');return `${d.getMonth()+1}월 ${d.getDate()}일 (${DN[d.getDay()]})`};
/* 탭: role=tablist 안의 [data-k] 버튼 */
function tabs(root,cb){if(!root)return;const B=()=>$$('[data-k]',root);const set=k=>{B().forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});cb(k)};
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)set(b.dataset.k)});
 root.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const L=B(),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];set(n.dataset.k);n.focus()});
 const first=B().find(b=>b.getAttribute('aria-selected')==='true')||B()[0];if(first)set(first.dataset.k);return set}
/* 달력: mkCal(el,{days:60,closed:[0],onPick}) */
function mkCal(el,o){const t=new Date();t.setHours(12,0,0,0);const min=new Date(t);min.setDate(min.getDate()+(o.from??1));const max=new Date(t);max.setDate(max.getDate()+(o.days||60));
 let view=new Date(min.getFullYear(),min.getMonth(),1,12),pick=null;
 const draw=()=>{const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h=`<div class="cal-h"><button type="button" class="cal-p" aria-label="이전 달">‹</button><b>${y}년 ${m+1}월</b><button type="button" class="cal-n" aria-label="다음 달">›</button></div><div class="cal-g">`+DN.map((d,i)=>`<span class="cal-w ${i===0?'su':''}">${d}</span>`).join('');
  for(let i=0;i<f;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}">${d}<span class="sr">일, ${m+1}월 ${DN[x.getDay()]}요일${dis?', 예약 불가':''}</span></button>`}
  el.innerHTML=h+'</div>';$('.cal-p',el).disabled=view<=new Date(min.getFullYear(),min.getMonth(),1,12);$('.cal-n',el).disabled=new Date(y,m+1,1,12)>max};
 el.addEventListener('click',e=>{if(e.target.closest('.cal-p')){view.setMonth(view.getMonth()-1);draw();return}if(e.target.closest('.cal-n')){view.setMonth(view.getMonth()+1);draw();return}
  const b=e.target.closest('[data-d]');if(!b||b.disabled)return;pick=b.dataset.d;draw();o.onPick&&o.onPick(pick)});draw();return{reset(){pick=null;draw()},get:()=>pick}}
/* 시간 슬롯: 날짜별로 일부 마감(예시) */
function slots(day,list){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))%997;return list.map((t,i)=>[t,(h>>i)%4===0])}
/* 사진 확대: [data-lb] 이미지 묶음 */
(()=>{const L=$$('[data-lb]');if(!L.length)return;const box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','사진 크게 보기');
 box.innerHTML='<button type="button" class="lb-x" aria-label="닫기">×</button><button type="button" class="lb-p" aria-label="이전 사진">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-n" aria-label="다음 사진">›</button>';document.body.appendChild(box);
 let i=0,G=[],back=null;const show=()=>{const a=G[i];$('img',box).src=a.dataset.lb;$('img',box).alt=a.querySelector('img')?.alt||'';$('figcaption',box).textContent=(a.dataset.cap||a.querySelector('img')?.alt||'')+`  ${i+1} / ${G.length}`};
 const open=a=>{G=$$('[data-lb]').filter(x=>x.offsetParent!==null);i=G.indexOf(a);back=a;show();box.classList.add('on');$('.lb-x',box).focus()};const close=()=>{box.classList.remove('on');back&&back.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(a){e.preventDefault();open(a)}});
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-p')){i=(i+G.length-1)%G.length;show()}else if(e.target.closest('.lb-n')){i=(i+1)%G.length;show()}});
 addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'){i=(i+G.length-1)%G.length;show()}if(e.key==='ArrowRight'){i=(i+1)%G.length;show()}})})();

$$('form.vform').forEach(F=>F.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 $$('[data-req]',F).forEach(el=>{const v=el.value.trim();let good=v.length>0;if(good&&el.matches('[data-tel]'))good=/^01\d-\d{3,4}-\d{4}$/.test(v);if(good&&el.type==='email')good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);if(good&&el.type==='date'&&el.min)good=v>=el.min&&(!el.max||v<=el.max);if(good&&el.dataset.min)good=v.length>=+el.dataset.min;ok=vField(el,good,el.dataset.req)&&ok});
 if(!ok){$('.bad input,.bad select,.bad textarea',F)?.focus();return}
 const ag=$('[data-agree]',F);if(ag&&!ag.checked){say('동의가 필요해요','안내를 위한 연락처 수집에 동의해 주세요.');return}
 if(F.dataset.check&&window[F.dataset.check]&&!window[F.dataset.check](F))return;
 const sum=$$('[data-req]',F).filter(el=>!el.matches('[data-tel],[type=email]')&&el.tagName!=='TEXTAREA').slice(0,4).map(el=>esc(el.value.trim())).join(' · ');
 say(F.dataset.ok+' (샘플)',(sum?sum+'<br>':'')+'샘플 사이트라 실제로 접수되지 않아요.');F.reset();F.dispatchEvent(new Event('done'))}));
$$('input[type=date][data-days]').forEach(i=>{const t=new Date();i.min=iso(new Date(t.getTime()+864e5*(+i.dataset.from||0)));i.max=iso(new Date(t.getTime()+864e5*+i.dataset.days))});
/* 숫자 올라가기 */
(()=>{const N=$$('[data-n]');if(!N.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=el.dataset.n,n=parseFloat(t.replace(/,/g,'')),dec=(t.split('.')[1]||'').length,st=performance.now();const f=now=>{const p=Math.min(1,(now-st)/1200),v=n*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toLocaleString('ko-KR');if(p<1)requestAnimationFrame(f);else el.textContent=t};requestAnimationFrame(f)}),{threshold:.4});N.forEach(x=>io.observe(x))})();

const BOOKS=[["lit", "느린 우편의 계절", "한○○ 소설", 16800, "#a54a2a", "편지로만 이어진 두 사람의 열두 달. 겨울밤에 한 장씩 아껴 읽기 좋아요."], ["lit", "파도 아래 도서관", "윤○○ 소설", 15000, "#2f5d7c", "물에 잠긴 마을의 마지막 사서 이야기. 책방지기가 올해 가장 많이 권한 책."], ["ess", "혼자 먹는 저녁의 기술", "서○○ 산문", 14000, "#86651a", "1인분 요리와 일상의 작은 의식들. 짧은 글이라 출퇴근길에 좋아요."], ["ess", "걷는 사람의 지도", "박○○ 산문", 17500, "#4a6339", "동네를 걸으며 그린 손 지도와 메모. 산책을 좋아한다면."], ["pic", "고양이의 이사", "김○○ 그림책", 13500, "#6e4582", "새집에 적응하는 고양이의 일주일. 아이와 어른이 함께 보는 그림책."], ["pic", "밤의 색깔", "이○○ 그림책", 18000, "#22314f", "글자 없이 색으로만 흐르는 밤. 선물용으로 많이 찾아요."], ["sci", "작은 것들의 과학", "정○○ 교양", 19800, "#2d6b66", "먼지 · 이끼 · 소금 결정처럼 작은 것에 숨은 과학 이야기."], ["sci", "별을 세는 법", "최○○ 교양", 16500, "#47407a", "도시에서 별 보는 법부터 우주의 크기까지. 입문서로 추천."]];
$('#gF').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;$$('#gF [data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#bks li').forEach(li=>li.hidden=!(b.dataset.f==='all'||li.dataset.g===b.dataset.f))});
/* 책장 */
(()=>{const sh=$('#shelf');const deco=['#6b4f3a','#a7895f','#3d3a33','#8c3f2f','#2e4b44','#b9a37a'];let h='';const W=[34,40,30,44,36,38,32,42];
 BOOKS.forEach((B,i)=>{h+=`<button type="button" aria-pressed="false" data-b="${i}" style="--c:${B[4]};--w:${W[i]}px;--h:${210+((i*37)%80)}px">${B[1]}<small>${B[2].split(' ')[0]}</small></button>`;if(i%3===1)h+=`<i aria-hidden="true" style="--c:${deco[i%6]};--w:${22+i*2}px;--h:${190+i*9}px"></i>`});
 h+=`<i class="lean" aria-hidden="true" style="--c:#c9b48a;--w:30px;--h:230px"></i>`;sh.innerHTML=h;
 sh.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';$$('#shelf button').forEach(x=>x.setAttribute('aria-pressed','false'));if(!on){$('#memo').innerHTML='<span class="note">메모</span><strong>어떤 책이 궁금하세요?</strong><p>위 책장에서 책등 하나를 눌러 보세요.</p>';return}
  b.setAttribute('aria-pressed','true');const B=BOOKS[+b.dataset.b];$('#memo').innerHTML=`<span class="note">책방지기 메모 · ${B[2]} · ${won(B[3])}원</span><strong>${B[1]}</strong><p>“${B[5]}”</p><button type="button" class="btn b-ln sm" data-add="${B[1]}">주문서에 담기</button>`;drawCart()})})();
/* 주문서 담기 */
const cart=[];function drawCart(){$('#cart').innerHTML=cart.length?cart.map((t,i)=>`<li><span>${esc(t)}</span><button type="button" data-rm="${i}">빼기<span class="sr"> ${esc(t)}</span></button></li>`).join(''):'<li class="note">아직 없어요. 위에서 "주문서에 담기"를 눌러 보세요.</li>';$('#oB').value=cart.join(', ');
 $$('[data-add]').forEach(b=>{const on=cart.includes(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'담았어요 ✓':'주문서에 담기'})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){const t=a.dataset.add,i=cart.indexOf(t);i<0?cart.push(t):cart.splice(i,1);drawCart();return}const r=e.target.closest('[data-rm]');if(r){cart.splice(+r.dataset.rm,1);drawCart()}});
$('#oF').addEventListener('done',()=>{cart.length=0;drawCart()});
/* 취향 퀴즈 */
$('#qz').addEventListener('submit',e=>{e.preventDefault();const v=k=>($(`input[name=${k}]:checked`)||{}).value;const a=v('q1'),b=v('q2'),c=v('q3');
 if(!a||!b||!c){say('세 문항에 모두 답해 주세요','고른 답에 맞춰 한 권을 골라 드려요.');return}
 let i=c==='kid'?4:c==='gift'?5:a==='know'?(b==='short'?7:6):a==='far'?1:(b==='short'?2:3);if(a==='calm'&&b==='long'&&c==='me')i=0;const B=BOOKS[i];
 const r=$('#qR');r.hidden=false;r.innerHTML=`<div class="cv" style="--c:${B[4]}"><b>${B[1]}</b><small>${B[2]}</small></div><div><span class="note">당신을 위한 한 권</span><strong>${B[1]}</strong><p>${B[5]}</p><button type="button" class="btn b-ln sm" data-add="${B[1]}" style="margin-top:10px">주문서에 담기</button></div>`;drawCart()});
