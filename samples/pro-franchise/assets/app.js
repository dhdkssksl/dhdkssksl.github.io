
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
const DT={"stores": [{"id": "s1", "r": "서울", "n": "강남역점", "ad": "서울 ○○구 ○○대로 00", "h": [10, 23], "f": ["배달", "키오스크"]}, {"id": "s2", "r": "서울", "n": "홍대입구점", "ad": "서울 ○○구 ○○로 00", "h": [11, 24], "f": ["배달", "심야"]}, {"id": "s3", "r": "서울", "n": "여의도점", "ad": "서울 ○○구 ○○로 00", "h": [10, 21], "f": ["오피스", "단체 주문"]}, {"id": "s4", "r": "서울", "n": "성수점", "ad": "서울 ○○구 ○○길 00", "h": [11, 22], "f": ["반려견 동반 테라스"]}, {"id": "s5", "r": "경기 · 인천", "n": "판교점", "ad": "경기 ○○시 ○○로 00", "h": [10, 22], "f": ["주차", "배달"]}, {"id": "s6", "r": "경기 · 인천", "n": "수원역점", "ad": "경기 ○○시 ○○로 00", "h": [10, 23], "f": ["배달"]}, {"id": "s7", "r": "경기 · 인천", "n": "송도점", "ad": "인천 ○○구 ○○대로 00", "h": [10, 22], "f": ["주차", "드라이브스루"]}, {"id": "s8", "r": "충청", "n": "대전 둔산점", "ad": "대전 ○○구 ○○로 00", "h": [11, 22], "f": ["주차"]}, {"id": "s9", "r": "영남", "n": "부산 서면점", "ad": "부산 ○○구 ○○로 00", "h": [10, 24], "f": ["배달", "심야"]}, {"id": "s10", "r": "영남", "n": "대구 동성로점", "ad": "대구 ○○구 ○○길 00", "h": [11, 22], "f": ["배달"]}, {"id": "s11", "r": "호남", "n": "광주 상무점", "ad": "광주 ○○구 ○○로 00", "h": [10, 22], "f": ["주차"]}, {"id": "s12", "r": "강원 · 제주", "n": "제주 연동점", "ad": "제주 ○○시 ○○로 00", "h": [10, 21], "f": ["주차", "포장 특화"]}]};const NEWS=[{"id": "n1", "c": "가맹", "d": "2026.12.20", "t": "2027년 상반기 가맹 사업 설명회 일정 안내 (예시)"}, {"id": "n2", "c": "브랜드", "d": "2026.12.10", "t": "겨울 한정 메뉴 \"트리플 그릴\" 출시 (예시)"}, {"id": "n3", "c": "공지", "d": "2026.12.01", "t": "연말 매장 운영 시간 변경 안내 (예시)"}, {"id": "n4", "c": "브랜드", "d": "2026.11.18", "t": "포장 용기 친환경 소재로 교체 (예시)"}, {"id": "n5", "c": "가맹", "d": "2026.11.05", "t": "소형 매장 모델 \"익스프레스\" 가맹 조건 안내 (예시)"}, {"id": "n6", "c": "공지", "d": "2026.10.22", "t": "모바일 주문 앱 점검 안내 (예시)"}, {"id": "n7", "c": "브랜드", "d": "2026.10.02", "t": "알레르기 정보 표기 강화 (예시)"}, {"id": "n8", "c": "가맹", "d": "2026.09.15", "t": "우수 매장 시상식 개최 (예시)"}, {"id": "n9", "c": "공지", "d": "2026.09.01", "t": "개인정보 처리방침 개정 안내 (예시)"}];
const Q=new URLSearchParams(location.search);const num=s=>+String(s).replace(/[^\d]/g,'')||0;
/* 숫자 카운터 */
$$('[data-to]').forEach(b=>{const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();const to=+b.dataset.to,t0=performance.now();if(matchMedia('(prefers-reduced-motion: reduce)').matches){b.textContent=to;return}const f=t=>{const k=Math.min(1,(t-t0)/1100);b.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});io.observe(b)});
/* 뉴스 */
const nItem=n=>`<li><a href="news.html#${n.id}" id="${n.id}"><span class="tg">${n.c}</span><time>${n.d}</time><b>${esc(n.t)}</b></a></li>`;
$$('[data-news]').forEach(u=>u.innerHTML=NEWS.slice(0,+u.dataset.news).map(nItem).join(''));
if($('#nL')){let c='',pg=1;const per=4;const run=()=>{const L=NEWS.filter(n=>!c||n.c===c),pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#nL').innerHTML=L.slice((pg-1)*per,pg*per).map(n=>nItem(n).replace(`href="news.html#${n.id}"`,'href="#'+n.id+'" data-demo="샘플 사이트라 본문이 없어요."')).join('');
  $('#nP').innerHTML=Array.from({length:pages},(_,i)=>`<button type="button" data-pg="${i+1}" ${i+1===pg?'aria-current="page"':''}>${i+1}<span class="sr">페이지</span></button>`).join('');
  $$('#nC .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))};
 $('#nC').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){c=b.dataset.c;pg=1;run()}});$('#nP').addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(b){pg=+b.dataset.pg;run();$('#nL').scrollIntoView({block:'start'})}});
 const h=location.hash.slice(1),k=NEWS.findIndex(n=>n.id===h);if(k>=0)pg=Math.floor(k/per)+1;run()}
/* 빠른 상담 바 */
if($('#cbar')){$('#cbar').addEventListener('submit',e=>{e.preventDefault();const n=$('#qbN'),p=$('#qbP'),r=$('#qbR');[n,p,r].forEach(x=>x.classList.remove('bad'));const bad=[];
  if(n.value.trim().length<2)bad.push(n);if(!/^01\d-\d{3,4}-\d{4}$/.test(p.value))bad.push(p);if(!r.value)bad.push(r);bad.forEach(x=>x.classList.add('bad'));
  if(bad.length){say('입력 내용을 확인해 주세요','이름 (2자 이상), 연락처 (010-0000-0000), 희망 지역을 모두 입력해 주세요.');return}
  if(!$('#qbA').checked&&getComputedStyle($('#cbar .qa')).display!=='none'){say('동의가 필요해요','개인정보 수집에 동의해 주세요.');return}
  say('상담 신청을 받았어요 (샘플)',`${esc(n.value.trim())}님 · ${esc(r.value)}<br>샘플 사이트라 실제로 접수되지 않아요.`);e.target.reset()})}
/* 메뉴 */
if($('#mT')){tabs($('#mT'),k=>$$('#mL li').forEach(l=>l.hidden=k!=='all'&&l.dataset.c!==k));$('#mA').onchange=()=>$$('.al').forEach(a=>a.hidden=!$('#mA').checked)}
/* 매장 찾기 */
if($('#sL')){const POS={'서울':[44,22],'경기 · 인천':[38,30],'충청':[45,45],'영남':[70,62],'호남':[35,70],'강원 · 제주':[62,22]};let sel=null;
 const isOpen=h=>{const n=new Date(),x=n.getHours()+n.getMinutes()/60;return x>=h[0]&&x<h[1]};
 const run=()=>{const r=$('#sR').value,q=$('#sQ').value.trim(),o=$('#sO').checked,F=$$('.sF:checked').map(x=>x.value);
  const L=DT.stores.filter(s=>(!r||s.r===r)&&(!q||(s.n+s.ad).includes(q))&&(!o||isOpen(s.h))&&F.every(f=>s.f.includes(f)));
  $('#sL').innerHTML=L.map(s=>`<li><button type="button" data-s="${s.id}" aria-pressed="${s.id===sel}"><b>${esc(s.n)}</b><em class="op ${isOpen(s.h)?'':'x'}">${isOpen(s.h)?'영업 중':'영업 종료'}</em><span>${esc(s.ad)} (가상) · ${s.h[0]}:00 – ${s.h[1]}:00</span><span class="fs">${s.f.map(f=>`<i>${f}</i>`).join('')}</span></button></li>`).join('');
  $('#sE').hidden=L.length>0;$('#sN').textContent=`${L.length}개 매장`;
  $('#sD').innerHTML=L.map((s,i)=>{const [x,y]=POS[s.r];const k=DT.stores.filter(t=>t.r===s.r).indexOf(s);return `<i data-dot="${s.id}" class="${s.id===sel?'on':''}" style="left:${x+(k%2)*6-(k>1?3:0)}%;top:${y+Math.floor(k/2)*5}%" title="${esc(s.n)}"></i>`}).join('')};
 $('#sL').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sel=b.dataset.s;run()});
 ['#sR','#sO'].forEach(s=>$(s).addEventListener('change',run));$('#sQ').addEventListener('input',run);$$('.sF').forEach(x=>x.addEventListener('change',run));run()}
/* 창업 비용 */
if($('#cF')){let ty='std';const TY={std:['스탠다드',1],cafe:['카페형',1.1],exp:['익스프레스',.9]};
 $('#cT').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;ty=b.dataset.v;$$('#cT button').forEach(x=>x.setAttribute('aria-pressed',x===b));calc()});
 ['#mS','#mR','#mL'].forEach(s=>$(s).addEventListener('input',()=>{const el=$(s),v=num(el.value);el.value=v?won(v):'';calc()}));
 function calc(){const a=+$('#cA').value;$('#cAo').textContent=a+'평';const f=TY[ty][1];
  const L=[['가맹비',5000000],['교육비',2000000],['이행 보증금 (계약 종료 시 반환 · 예시)',3000000],['인테리어',Math.round(1800000*a*f)],['주방 설비',22000000+300000*a],['간판 · 사인',6000000],['초도 물품',5000000]];
  if($('#cK').checked)L.push(['키오스크 2대',7000000]);if($('#cS').checked)L.push(['외부 테라스',8000000]);if($('#cB').checked)L.push(['철거',Math.round(150000*a)]);
  const t=L.reduce((s,x)=>s+x[1],0);$('#cR').textContent=won(Math.round(t/10000))+'만원';$('#cL').innerHTML=L.map(([n,v])=>`<li><span>${n}</span><b>${won(Math.round(v/10000))}만</b></li>`).join('');
  const sales=num($('#mS').value)*Math.min(31,Math.max(1,+$('#mD').value||0)),rent=num($('#mR').value),lab=num($('#mL').value);
  const M=[['월 매출 (가정)',sales],['재료비 36%',-sales*.36],['로열티 3%',-sales*.03],['기타 운영비 8%',-sales*.08],['임대료 (가정)',-rent],['인건비 (가정)',-lab]];const pl=M.reduce((s,x)=>s+x[1],0);
  $('#mP').textContent=(pl<0?'−':'')+won(Math.abs(Math.round(pl/10000)))+'만원';$('#mP').classList.toggle('neg',pl<0);
  $('#mLst').innerHTML=M.map(([n,v])=>`<li><span>${n}</span><b>${v<0?'−':''}${won(Math.abs(Math.round(v/10000)))}만</b></li>`).join('');
  $('#cGo').href=`inquiry.html?ty=${ty}&a=${a}&b=${Math.round(t/100000)}`}
 $('#cF').addEventListener('input',calc);$('#cF').addEventListener('change',calc);calc()}
/* 가맹 문의 */
if($('#iF')){const ty={std:'스탠다드',cafe:'카페형',exp:'익스프레스'}[Q.get('ty')],a=+Q.get('a'),b=+Q.get('b');
 if(ty&&a>=10&&a<=45&&b>0&&b<10000){$('#iPre').hidden=false;$('#iPre').innerHTML=`창업 비용 계산에서 넘어왔어요: <b>${ty} · ${a}평 · 초기 비용 약 ${won(b*10)}만원 (예시)</b>`;$('#iB').value=b<1000?'1억 미만':b<1500?'1억 – 1억 5천':b<2000?'1억 5천 – 2억':'2억 이상'}
 $('#iF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#iN'),$('#iN').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#iP'),/^01\d-\d{3,4}-\d{4}$/.test($('#iP').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#iR'),!!$('#iR').value,'희망 지역을 골라 주세요.'),vField($('#iS'),!!$('#iS').value,'점포 보유 여부를 골라 주세요.'),vField($('#iB'),!!$('#iB').value,'예산을 골라 주세요.')].every(Boolean);
  if(!ok){$('#iF .bad input,#iF .bad select')?.focus();return}if(!$('#iA').checked){say('동의가 필요해요','개인정보 수집에 동의해 주세요.');return}
  say('가맹 문의를 받았어요 (샘플)',`<b>${esc($('#iN').value.trim())}</b>님 · ${esc($('#iR').value)} · ${esc($('#iB').value)}<br>샘플 사이트라 실제로 접수되지 않아요.`);e.target.reset();$('#iPre').hidden=true})}
