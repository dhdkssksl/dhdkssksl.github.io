window.HOURS={0:[8,20],1:[6,24],2:[6,24],3:[6,24],4:[6,24],5:[6,24],6:[8,20]};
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

const DAYS=['일','월','화','수','목','금','토'];
/* 시간대별 혼잡도 (예시): 0~100 */
const base=[0,0,0,0,0,0,22,38,30,18,14,16,24,20,16,18,26,44,70,82,74,52,30,14];
const wkend=[0,0,0,0,0,0,0,0,30,46,58,62,56,48,44,40,34,26,0,0,0,0,0,0];
const crowd=d=>(d===0||d===6?wkend:base).map((v,h)=>Math.round(v*(d===1||d===3?1.08:d===5?.82:1)));
const lv=v=>v>=65?['붐빔',3]:v>=35?['보통',2]:['여유',1];
let cd=new Date().getDay();
const cwDays=$('#cwDays');cwDays.innerHTML=[1,2,3,4,5,6,0].map(d=>`<button type="button" data-d="${d}" aria-pressed="${d===cd}">${DAYS[d]}</button>`).join('');
function drawCrowd(){const c=crowd(cd),now=new Date(),h=now.getHours(),isToday=cd===now.getDay(),H=window.HOURS[cd];
 $('#cwBars').innerHTML=c.map((v,i)=>i<H[0]||i>=H[1]?'':`<div class="${isToday&&i===h?'now':''}"><i style="height:${Math.max(4,v)}%" title="${i}시 ${lv(v)[0]}"></i><small>${i}</small></div>`).join('');
 const open=c.map((v,i)=>[v,i]).filter(([v,i])=>i>=H[0]&&i<H[1]);const q=open.reduce((a,b)=>b[0]<a[0]?b:a);const p=open.reduce((a,b)=>b[0]>a[0]?b:a);
 $('#cwSum').textContent=`${DAYS[cd]}요일은 ${q[1]}시 전후가 가장 여유롭고, ${p[1]}시 전후가 가장 붐벼요.`;
 $$('#cwDays button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===cd))}
cwDays.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cd=+b.dataset.d;drawCrowd()});drawCrowd();
(()=>{const n=new Date(),H=window.HOURS[n.getDay()],h=n.getHours(),el=$('[data-crowd]');if(h<H[0]||h>=H[1]){el.querySelector('b').textContent='지금은 운영 시간이 아니에요';return}
 const v=crowd(n.getDay())[h],[t,k]=lv(v);el.classList.add('lv'+k);el.querySelector('b').textContent=`지금 혼잡도 ${t} · 예시`})();
/* 회원권 계산 */
const MON=[[1,99000],[3,249000],[6,429000],[12,690000]],PT=[[0,0],[10,550000],[20,990000],[30,1350000]];
let mi=1,pi=0;
$('#pMon').innerHTML=MON.map(([m],i)=>`<button type="button" data-i="${i}" aria-pressed="${i===mi}">${m}개월</button>`).join('');
$('#pPt').innerHTML=PT.map(([n],i)=>`<button type="button" data-i="${i}" aria-pressed="${i===pi}">${n?n+'회':'안 함'}</button>`).join('');
function calc(){const [m,mp]=MON[mi],[n,pp]=PT[pi],lock=$('#pLock').checked?10000*m:0,wear=$('#pWear').checked?10000*m:0,t=mp+pp+lock+wear;
 $('#pTot').textContent=won(t)+'원';$('#pMonthly').textContent=`한 달에 약 ${won(Math.round(t/m/100)*100)}원 · 헬스 ${m}개월${n?` + PT ${n}회`:''}`;
 $('#pLines').innerHTML=[[`헬스 ${m}개월`,mp],n?[`PT ${n}회 (회당 ${won(pp/n)}원)`,pp]:null,lock?['개인 락커',lock]:null,wear?['운동복 · 수건',wear]:null].filter(Boolean).map(([k,v])=>`<li><span>${k}</span><b>${won(v)}원</b></li>`).join('');
 $$('#pMon button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mi));$$('#pPt button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pi))}
$('#pMon').addEventListener('click',e=>{const b=e.target.closest('button');if(b){mi=+b.dataset.i;calc()}});
$('#pPt').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pi=+b.dataset.i;calc()}});
$('#pLock').onchange=calc;$('#pWear').onchange=calc;calc();
/* GX */
const GX={1:[['07:00','모닝 스트레칭','가동성 · 30분','입문'],['19:30','서킷 트레이닝','전신 · 45분','중급'],['21:00','코어 집중','복근 · 30분','입문']],2:[['12:10','점심 30분 인터벌','유산소 · 30분','중급'],['20:00','바벨 기초','스쿼트 · 데드 · 50분','입문']],3:[['07:00','모닝 스트레칭','가동성 · 30분','입문'],['19:30','서킷 트레이닝','전신 · 45분','중급']],4:[['12:10','점심 30분 인터벌','유산소 · 30분','중급'],['20:00','케틀벨','전신 · 45분','중급'],['21:00','코어 집중','복근 · 30분','입문']],5:[['19:00','금요 챌린지','팀 서킷 · 50분','상급']],6:[['10:00','주말 전신','전신 · 50분','입문'],['14:00','바벨 기초','스쿼트 · 데드 · 50분','입문']],0:[['10:00','회복 요가','스트레칭 · 50분','입문']]};
let gd=new Date().getDay();
$('#gxDays').innerHTML=[1,2,3,4,5,6,0].map(d=>`<button class="chip" type="button" role="tab" data-d="${d}" aria-selected="${d===gd}" tabindex="${d===gd?0:-1}">${DAYS[d]}요일</button>`).join('');
function gx(){$('#gxList').setAttribute('aria-label',DAYS[gd]+'요일 수업');$('#gxList').innerHTML=(GX[gd]||[]).map(([t,n,d,l])=>`<article><time>${t}</time><b>${n}</b><p>${d}</p><span class="lv">${l}</span></article>`).join('')||'<p class="note">수업이 없는 날이에요.</p>';
 $$('#gxDays .chip').forEach(b=>{const on=+b.dataset.d===gd;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1})}
$('#gxDays').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){gd=+b.dataset.d;gx()}});
$('#gxDays').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const L=$$('#gxDays .chip'),i=L.findIndex(b=>+b.dataset.d===gd),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];gd=+n.dataset.d;gx();n.focus()});gx();
/* 목표 선택 → 폼 */
$$('[data-goal]').forEach(a=>a.addEventListener('click',()=>{$('#tG').value=a.dataset.goal}));
/* 체험 신청 */
const td=$('#tD');const t1=new Date();t1.setDate(t1.getDate()+1);const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');td.min=iso(new Date());const t30=new Date();t30.setDate(t30.getDate()+30);td.max=iso(t30);
$('#trF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#tN'),$('#tN').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#tP'),/^01\d-\d{3,4}-\d{4}$/.test($('#tP').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#tG'),!!$('#tG').value,'운동 목표를 골라 주세요.'),vField(td,!!td.value&&td.value>=td.min&&td.value<=td.max,'오늘부터 30일 안의 날짜를 골라 주세요.')].every(Boolean);
 const ag=$('#tA').checked;$('#tA').closest('.agree').classList.toggle('bad',!ag);if(!ok){$('#trF .bad input,#trF .bad select')?.focus();return}if(!ag){say('동의가 필요해요','체험 예약 안내를 위한 정보 수집에 동의해 주세요.');return}
 const d=new Date(td.value+'T00:00:00');say('체험 신청이 접수됐어요 (샘플)',`<b>${d.getMonth()+1}월 ${d.getDate()}일 (${DAYS[d.getDay()]})</b> · ${esc($('#tG').value)}<br>${esc($('#tN').value.trim())}님, 실제 사이트라면 확인 문자가 발송돼요.<br>샘플이라 정보는 저장되지 않아요.`);e.target.reset()});
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
