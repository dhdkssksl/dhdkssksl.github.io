window.HOURS={0:null,1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19],6:[9,15]};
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
/* 타이어 견적 (예시 단가) */
const W=[185,195,205,215,225,235,245,255,265,275],R=[35,40,45,50,55,60,65],IN=[15,16,17,18,19,20,21];
const fill=(el,a,v,suf)=>{el.innerHTML=a.map(x=>`<option value="${x}" ${x===v?'selected':''}>${x}${suf}</option>`).join('')};
fill($('#tW'),W,225,'');fill($('#tR'),R,45,'');fill($('#tI'),IN,18,'″');
const G=[['실속형','국산 표준 · 사계절 · 소음 보통',.78,''],['균형형','국산 프리미엄 · 사계절 · 정숙성 강화',1,'가장 많이 선택'],['프리미엄','수입 브랜드급 · 고속 주행 안정성',1.42,'']];
function tq(){const w=+$('#tW').value,r=+$('#tR').value,i=+$('#tI').value,q=+$('#tQ').value;$('#szShow').textContent=`${w}/${r}R${i}`;
 const unit=Math.round((52000+(w-185)*820+(i-15)*14500+(60-r)*700)/1000)*1000,lab=(i>=20?20000:10000);
 $('#tG').innerHTML=G.map(([n,d,k,bd],j)=>{const u=Math.round(unit*k/1000)*1000,t=(u+lab)*q;return `<div class="gr ${bd?'best':''}"><b>${n}${bd?`<span class="bd">${bd}</span>`:''}</b><p>${d}</p><div class="pr"><strong>${won(t)}원</strong><small>${q}본 · 본당 ${won(u+lab)}원</small></div></div>`}).join('')}
['#tW','#tR','#tI','#tQ'].forEach(s=>$(s).addEventListener('change',tq));tq();
/* 가격표 */
const M={'타이어':[['타이어 위치 교환','20분',30000,40000,'4본 · 밸런스 포함'],['휠 얼라인먼트','40분',50000,70000,'3D 측정 · 조정 결과표 제공'],['펑크 수리','20분',15000,20000,'지렁이 · 패치 방식 안내']],'오일 · 소모품':[['엔진오일 교체','30분',69000,129000,'합성유 · 필터 포함'],['에어컨 필터','10분',20000,35000,'항균 필터'],['와이퍼 블레이드','10분',25000,45000,'1쌍']],'제동 · 하부':[['브레이크 패드 (앞)','50분',90000,180000,'디스크 상태 점검 포함'],['브레이크 오일','40분',50000,80000,'수분 측정 후 권장'],['하부 점검','15분',0,0,'무료 · 예약 시 함께']]};
let mk=Object.keys(M)[0];
$('#mT').innerHTML=Object.keys(M).map(k=>`<button class="chip" type="button" role="tab" aria-selected="${k===mk}" tabindex="${k===mk?0:-1}" data-k="${k}">${k}</button>`).join('');
function mt(){$('#mB').innerHTML=M[mk].map(([n,t,a,b,s])=>`<tr><th scope="row">${n}<small>${s}</small></th><td>${t}</td><td>${a?won(a)+'원':'무료'}</td><td>${b?won(b)+'원':'무료'}</td></tr>`).join('');$$('#mT .chip').forEach(c=>{const on=c.dataset.k===mk;c.setAttribute('aria-selected',on);c.tabIndex=on?0:-1})}
$('#mT').addEventListener('click',e=>{const c=e.target.closest('.chip');if(c){mk=c.dataset.k;mt()}});
$('#mT').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const K=Object.keys(M),i=K.indexOf(mk);mk=K[(i+(e.key==='ArrowRight'?1:K.length-1))%K.length];mt();$(`#mT [data-k="${mk}"]`).focus()});mt();
/* 예약 */
const JOBS=['타이어 교체','얼라인먼트','엔진오일','브레이크','기타 점검'],DN=['일','월','화','수','목','금','토'];let jobs=new Set(),day=null,time=null;
$('#bJ').innerHTML=JOBS.map(j=>`<button class="chip" type="button" aria-pressed="false" data-j="${j}">${j}</button>`).join('');
$('#bJ').addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;const j=c.dataset.j;jobs.has(j)?jobs.delete(j):jobs.add(j);c.setAttribute('aria-pressed',jobs.has(j));sum()});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D14=[...Array(14)].map((_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+1+i);return d});
$('#bD').innerHTML=D14.map(d=>`<button type="button" data-d="${iso(d)}" aria-pressed="false" ${d.getDay()===0?'disabled':''} aria-label="${d.getMonth()+1}월 ${d.getDate()}일 ${DN[d.getDay()]}요일${d.getDay()===0?' 휴무':''}"><small>${DN[d.getDay()]}</small>${d.getDate()}</button>`).join('');
const slots=d=>{const sat=new Date(d+'T12:00:00').getDay()===6,L=sat?['09:00','10:00','11:00','13:00','14:00']:['09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00','18:00'];let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))%997;return L.map((t,i)=>[t,(h>>i)%4===0])};
$('#bD').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;day=b.dataset.d;time=null;$$('#bD button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('#bT').innerHTML=slots(day).map(([t,full])=>`<button type="button" data-t="${t}" aria-pressed="false" ${full?'disabled':''} aria-label="${t}${full?' 마감':''}">${t}</button>`).join('');sum()});
$('#bT').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;time=b.dataset.t;$$('#bT button').forEach(x=>x.setAttribute('aria-pressed',x===b));sum()});
function fmt(d){const x=new Date(d+'T12:00:00');return `${x.getMonth()+1}월 ${x.getDate()}일 (${DN[x.getDay()]})`}
function sum(){const v=[jobs.size?[...jobs].join(', '):'-',day?fmt(day):'-',time||'-'];$$('#bSum b').forEach((b,i)=>b.textContent=v[i])}
$('#bF').addEventListener('submit',e=>{e.preventDefault();const err=[];if(!jobs.size)err.push('작업을 하나 이상 골라 주세요.');if(!day||!time)err.push('날짜와 시간을 골라 주세요.');
 const okC=vField($('#bC'),$('#bC').value.trim().length>=2,'차종을 적어 주세요.'),okP=vField($('#bP'),/^01\d-\d{3,4}-\d{4}$/.test($('#bP').value),'010-0000-0000 형식으로 적어 주세요.');
 if(!okC||!okP)err.push('입력 내용을 확인해 주세요.');if(!$('#bA').checked)err.push('연락처 수집에 동의해 주세요.');
 if(err.length){say('예약 내용을 확인해 주세요',err.join('<br>'));return}
 say('예약 요청을 보냈어요 (샘플)',`<b>${fmt(day)} ${time}</b><br>${esc([...jobs].join(', '))} · ${esc($('#bC').value.trim())}<br>샘플 사이트라 실제로 예약되지 않아요.`);
 e.target.reset();jobs.clear();day=time=null;$$('#bJ .chip,#bD button').forEach(x=>x.setAttribute('aria-pressed','false'));$('#bT').innerHTML='<p class="note">날짜를 먼저 골라 주세요.</p>';sum()});
