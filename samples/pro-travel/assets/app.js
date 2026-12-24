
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
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}" aria-label="${m+1}월 ${d}일 ${DN[x.getDay()]}요일${dis?' 예약 불가':''}">${d}</button>`}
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
const P=[{"id": "kyo4", "r": "jp", "c": "교토 · 오사카", "t": "교토 골목 산책과 오사카 미식 4일", "img": "kyoto", "n": 3, "d": 4, "p": 789000, "tags": ["자유", "가족"], "deal": 0}, {"id": "bal5", "r": "sea", "c": "발리", "t": "발리 우붓 풀빌라 휴양 5일", "img": "bali", "n": 3, "d": 5, "p": 1090000, "tags": ["허니문", "휴양"], "deal": 15}, {"id": "hal4", "r": "sea", "c": "하노이 · 하롱베이", "t": "하롱베이 크루즈 1박 포함 4일", "img": "halong", "n": 2, "d": 4, "p": 649000, "tags": ["가족", "관광"], "deal": 0}, {"id": "chg5", "r": "sea", "c": "치앙마이", "t": "치앙마이 사원 · 야시장 5일", "img": "chiang", "n": 3, "d": 5, "p": 799000, "tags": ["자유", "관광"], "deal": 10}, {"id": "mal6", "r": "far", "c": "몰디브", "t": "몰디브 워터빌라 6일", "img": "maldives", "n": 4, "d": 6, "p": 3290000, "tags": ["허니문", "휴양"], "deal": 0}, {"id": "par8", "r": "eu", "c": "파리", "t": "파리 집중 자유여행 8일", "img": "paris", "n": 6, "d": 8, "p": 2190000, "tags": ["자유", "관광"], "deal": 0}, {"id": "eu10", "r": "eu", "c": "런던 · 파리", "t": "런던 · 파리 두 도시 10일", "img": "london", "n": 8, "d": 10, "p": 2890000, "tags": ["관광", "가족"], "deal": 8}, {"id": "tur9", "r": "eu", "c": "튀르키예", "t": "카파도키아 열기구 포함 9일", "img": "capp", "n": 7, "d": 9, "p": 1990000, "tags": ["관광"], "deal": 0}, {"id": "dol7", "r": "eu", "c": "이탈리아 북부", "t": "돌로미티 호수 · 트레킹 7일", "img": "lake", "n": 5, "d": 7, "p": 2590000, "tags": ["자유", "트레킹"], "deal": 0}, {"id": "ind8", "r": "far", "c": "인도", "t": "타지마할과 황금 삼각지대 8일", "img": "taj", "n": 6, "d": 8, "p": 1690000, "tags": ["관광"], "deal": 12}, {"id": "usa9", "r": "far", "c": "미국 서부", "t": "미국 서부 캐니언 로드트립 9일", "img": "canyon", "n": 7, "d": 9, "p": 3190000, "tags": ["자유", "가족"], "deal": 0}, {"id": "cbu5", "r": "sea", "c": "세부", "t": "세부 리조트 올인클루시브 5일", "img": "resort", "n": 3, "d": 5, "p": 899000, "tags": ["가족", "휴양"], "deal": 20}];
const RN={jp:'일본',sea:'동남아',eu:'유럽',far:'장거리'};const byId=id=>P.find(p=>p.id===id);
const fin=(p)=>p.deal?Math.round(p.p*(1-p.deal/100)/1000)*1000:p.p;
const seat=id=>{let h=0;for(const c of id)h=(h*17+c.charCodeAt(0))%23;return h%9+1};
const card=p=>`<li><a class="pc" href="product.html?id=${p.id}"><figure><img src="img/${p.img}.webp" alt="${esc(p.c)} 여행 이미지" loading="lazy" width="1200" height="800">${p.deal?`<span class="off">${p.deal}%</span><span class="seat">잔여 ${seat(p.id)}석 · 예시</span>`:''}</figure><div><small>${RN[p.r]} · ${esc(p.c)}</small><h3>${esc(p.t)}</h3><span class="du">${p.n}박 ${p.d}일 · ${p.tags.map(t=>'#'+t).join(' ')}</span><p class="pr">${p.deal?`<s>${won(p.p)}원</s>`:''}${won(fin(p))}원<span>~</span></p></div></a></li>`;
/* 검색 폼: 다가오는 6개월 */
$$('#sM').forEach(s=>{const d=new Date();s.innerHTML='<option value="">언제든</option>'+Array.from({length:6},(_,i)=>{const x=new Date(d.getFullYear(),d.getMonth()+i+1,1);return `<option value="${x.getFullYear()}-${x.getMonth()+1}">${x.getFullYear()}년 ${x.getMonth()+1}월</option>`}).join('')});
const Q=new URLSearchParams(location.search);
if($('.srch')){['r','m','q'].forEach(k=>{const el=$('.srch [name='+k+']');if(el&&Q.get(k)){el.value=Q.get(k);if(el.value!==Q.get(k))el.value=''}})}
/* 남은 시간 (오늘 자정) */
const cds=$$('[data-cd]');if(cds.length){const tick=()=>{const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.max(0,Math.floor((m-n)/1000));const t=[s/3600|0,(s/60|0)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');cds.forEach(c=>c.textContent=t)};tick();setInterval(tick,1000)}
/* 목록 렌더 */
$$('[data-list="deal"]').forEach(u=>{const L=P.filter(p=>p.deal).sort((a,b)=>b.deal-a.deal);u.innerHTML=L.slice(0,+u.dataset.max||99).map(card).join('')});
if($('#thT'))tabs($('#thT'),k=>{$('#thP').innerHTML=P.filter(p=>p.tags.includes(k)).slice(0,4).map(card).join('')});
/* 상품 목록 */
if($('#lP')){$('.ftg').onclick=e=>{const o=$('#flt').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};const fP=$('#fP');const run=()=>{const r=$('#sR').value,q=$('#sQ').value.trim(),m=$('#sM').value,max=+fP.value,du=$$('[name=du]:checked').map(x=>+x.value),tg=$$('[name=tg]:checked').map(x=>x.value),so=$('#lS').value;
  $('#fPo').textContent=max>=3500000?'제한 없음':won(max)+'원 이하';
  let L=P.filter(p=>(!r||p.r===r)&&(!q||(p.t+p.c+p.tags.join()+RN[p.r]).includes(q))&&fin(p)<=max&&(!du.length||du.some(d=>d===4?p.d<=4:d===6?p.d>=5&&p.d<=6:d===9?p.d>=7&&p.d<=9:p.d>=10))&&(!tg.length||tg.some(t=>p.tags.includes(t))));
  if(so==='low')L.sort((a,b)=>fin(a)-fin(b));if(so==='high')L.sort((a,b)=>fin(b)-fin(a));if(so==='short')L.sort((a,b)=>a.d-b.d);
  $('#lP').innerHTML=L.map(card).join('');$('#lE').hidden=L.length>0;$('#lC').innerHTML=`${r?RN[r]+' · ':''}${q?'"'+esc(q)+'" · ':''}${m?m.replace('-','년 ')+'월 출발 · ':''}<b>${L.length}개</b> 상품`};
 $('.ls').addEventListener('change',run);fP.addEventListener('input',run);$('#fX').onclick=()=>{$$('.flt input[type=checkbox]').forEach(x=>x.checked=false);fP.value=3500000;run()};run()}
/* 상품 상세 */
const priceOn=(p,d)=>{const x=new Date(d+'T12:00:00'),w=x.getDay(),h=[...d].reduce((s,c)=>(s*7+c.charCodeAt(0))%101,0);let v=fin(p)+((w===5||w===6)?Math.round(p.p*.12/10000)*10000:0)+(h%5)*20000;return v};
const fullOn=d=>{const h=[...d].reduce((s,c)=>(s*13+c.charCodeAt(0))%97,0);return h%7===0};
if($('#pdCal')){const p=byId(Q.get('id'))||P[0];document.title=p.t+document.title.replace(/^[^|]*/,' ');
 $('#pdI').src=`img/${p.img}.webp`;$('#pdI').alt=p.c+' 여행 이미지';$('#pdN').textContent=p.t;$('#pdC').textContent=p.c;$('#pdR').textContent=RN[p.r];$('#pdR').href='list.html?r='+p.r;
 $('#pdM').textContent=`${p.n}박 ${p.d}일 · 인천 출발 · 최소 출발 6명 (예시)`;$('#pdT').innerHTML=p.tags.map(t=>`<span>#${t}</span>`).join('');$('#pdP').textContent=won(fin(p))+'원';
 const DAY=['인천 출발 → 도착 후 호텔 체크인 · 자유 저녁','시내 핵심 명소 관광 · 현지식 점심','근교 일일 투어 (선택 관광 안내)','전일 자유 일정 · 맛집 지도 제공','쇼핑 거리 · 전통 시장','휴양 · 호텔 부대시설 이용','체크아웃 후 공항 이동','인천 도착'];
 $('#pdIt').innerHTML=Array.from({length:p.d},(_,i)=>`<li><b>${i+1}일차</b><div><h3>${i===0?'출발':i===p.d-1?'귀국':esc(p.c)+' 일정'}</h3><p>${i===p.d-1?'공항 이동 후 귀국 · 인천 도착':DAY[Math.min(i,DAY.length-2)]}</p><small>숙박: ${i===p.d-1?'-':'4성급 호텔 또는 동급 (예시)'}</small></div></li>`).join('');
 tabs($('#pdTab'),k=>{$('#pdIt').hidden=k!=='it';$('#pdIn').hidden=k!=='in';$('#pdCa').hidden=k!=='ca'});
 const px={a:2,c:0,i:0};let day=null;const S=()=>{['a','c','i'].forEach(k=>$('#px'+k).textContent=px[k]);
  $$('[data-px]').forEach(b=>{const k=b.dataset.px,d=+b.dataset.d;b.disabled=d<0?(k==='a'?px.a<=1:px[k]<=0):(px.a+px.c+px.i>=9||(k==='i'&&px.i>=px.a))});
  if(!day){$('#pdSum').textContent='-';$('#pdGo').disabled=true;return}const u=priceOn(p,day),t=u*px.a+Math.round(u*.8/1000)*1000*px.c+Math.round(u*.1/1000)*1000*px.i;
  $('#pdSel').textContent=`${fmtD(day)} 출발 · 성인 ${px.a}${px.c?' · 아동 '+px.c:''}${px.i?' · 유아 '+px.i:''}`;$('#pdSum').textContent=won(t)+'원';$('#pdGo').disabled=false};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-px]');if(!b||b.disabled)return;px[b.dataset.px]+=+b.dataset.d;S()});
 const decor=()=>{const B=$$('#pdCal [data-d]').filter(b=>!b.disabled);let min=Infinity;B.forEach(b=>{if(fullOn(b.dataset.d)){b.disabled=true;b.setAttribute('aria-label',b.getAttribute('aria-label')+' 마감');b.insertAdjacentHTML('beforeend','<small>마감</small>');return}const v=priceOn(p,b.dataset.d);b.dataset.v=v;min=Math.min(min,v)});
  B.filter(b=>!b.disabled).forEach(b=>{const v=+b.dataset.v;if(v===min)b.classList.add('lo');b.insertAdjacentHTML('beforeend',`<small>${Math.round(v/10000)}만</small>`);b.setAttribute('aria-label',b.getAttribute('aria-label')+` ${won(v)}원`)})};
 const cal=mkCal($('#pdCal'),{from:14,days:120,onPick:d=>{day=d;S();decor()}});decor();
 $('#pdCal').addEventListener('click',e=>{if(e.target.closest('.cal-p,.cal-n'))decor()});
 $('#pdGo').onclick=()=>{if(!day)return;location.href=`booking.html?id=${p.id}&d=${day}&a=${px.a}&c=${px.c}&i=${px.i}`};S()}
/* 예약 입력 */
if($('#bF')){const p=byId(Q.get('id'));const d=Q.get('d')||'';const a=Math.min(9,Math.max(1,+Q.get('a')||0)),c=Math.max(0,+Q.get('c')||0),i=Math.max(0,+Q.get('i')||0);
 const okD=/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(new Date(d+'T12:00:00'));
 if(!p||!okD){$('#bF').innerHTML='<div class="msg">상품과 출발일이 선택되지 않았어요. <a href="list.html" style="color:var(--ac);text-decoration:underline">여행 상품</a>에서 골라 주세요.</div>';$('#bSum').hidden=true}
 else{const u=priceOn(p,d),tot=u*a+Math.round(u*.8/1000)*1000*c+Math.round(u*.1/1000)*1000*i;
  $('#bSum').innerHTML=`<img src="img/${p.img}.webp" alt="" width="1200" height="800"><div><h2>${esc(p.t)}</h2><ul><li><span>출발</span><b>${fmtD(d)}</b></li><li><span>성인 ${a}</span><b>${won(u*a)}원</b></li>${c?`<li><span>아동 ${c}</span><b>${won(Math.round(u*.8/1000)*1000*c)}원</b></li>`:''}${i?`<li><span>유아 ${i}</span><b>${won(Math.round(u*.1/1000)*1000*i)}원</b></li>`:''}<li class="t"><span>총 금액 (예시)</span><b>${won(tot)}원</b></li></ul></div>`;
  const st=n=>{['bS1','bS2','bS3'].forEach((s,k)=>$('#'+s).hidden=k!==n-1);$$('.stp li').forEach((l,k)=>l.classList.toggle('on',k===n-1));if(n>1)$('#bS'+n).focus()};
  $('#bF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#bN'),$('#bN').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#bP'),/^01\d-\d{3,4}-\d{4}$/.test($('#bP').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#bE'),/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#bE').value),'이메일 형식을 확인해 주세요.')].every(Boolean);
   if(!ok){$('#bF .bad input')?.focus();return}if(!$('#bA1').checked||!$('#bA2').checked){say('동의가 필요해요','약관 확인과 개인정보 수집 동의를 모두 체크해 주세요.');return}
   const nm=$('#bN').value.trim();$('#bCf').innerHTML=`<dt>상품</dt><dd>${esc(p.t)}</dd><dt>출발일</dt><dd>${fmtD(d)}</dd><dt>인원</dt><dd>성인 ${a}${c?' · 아동 '+c:''}${i?' · 유아 '+i:''}</dd><dt>예약자</dt><dd>${esc(nm)} · ${esc($('#bP').value)}</dd><dt>총 금액</dt><dd>${won(tot)}원 (예시)</dd>`;st(2)});
  $('#bBk').onclick=()=>st(1);
  $('#bOk').onclick=()=>{const no='BG-'+String(Math.floor(100000+Math.random()*900000));const nm=$('#bN').value.trim();
   try{sessionStorage.setItem('bg-rsv',JSON.stringify({no,id:p.id,d,a,c,i,tot,p4:$('#bP').value.slice(-4),nm:nm[0]+'*'.repeat(Math.max(1,nm.length-1))}))}catch(_){}
   $('#bNo').textContent=no;$('#bF').reset();st(3)}}}
/* 예약 조회 */
if($('#kF')){$('#kF').addEventListener('submit',e=>{e.preventDefault();const no=$('#kN').value.trim().toUpperCase(),p4=$('#kP').value.trim();
  const a=vField($('#kN'),/^BG-\d{6}$/.test(no),'BG-000000 형식으로 입력해 주세요.'),b=vField($('#kP'),/^\d{4}$/.test(p4),'숫자 4자리를 입력해 주세요.');if(!a||!b)return;
  let r=null;try{r=JSON.parse(sessionStorage.getItem('bg-rsv')||'null')}catch(_){}
  if(!r||r.no!==no||r.p4!==p4){$('#kR').innerHTML='<div class="msg">일치하는 예약이 없어요. 샘플에서는 이 탭에서 방금 한 예약만 조회돼요.</div>';return}
  const p=byId(r.id);$('#kR').innerHTML=`<div class="rc"><span class="st">예약 요청 접수 · 샘플</span><h2>${esc(p.t)}</h2><dl class="cf"><dt>예약 번호</dt><dd>${esc(r.no)}</dd><dt>출발일</dt><dd>${fmtD(r.d)}</dd><dt>인원</dt><dd>성인 ${r.a}${r.c?' · 아동 '+r.c:''}${r.i?' · 유아 '+r.i:''}</dd><dt>예약자</dt><dd>${esc(r.nm)}</dd><dt>총 금액</dt><dd>${won(r.tot)}원 (예시)</dd></dl></div>`})}
/* FAQ 분류 */
if($('#qC'))$('#qC').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;$$('#qC .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#qL .acc-i').forEach(i=>i.hidden=b.dataset.q&&i.dataset.q!==b.dataset.q)});
if(location.hash&&$(location.hash+' details'))$(location.hash+' details').open=true;
