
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

/* 세무 일정 데이터 (예시) */
const TAX=[[1,10,'원천세 신고 · 납부',0],[1,25,'부가가치세 확정신고 (2기)',1],[2,10,'원천세 신고 · 납부',0],[2,10,'면세사업자 사업장현황신고',1],[3,10,'원천세 · 지급명세서 제출',0],[3,31,'법인세 신고 (12월 결산)',1],[4,10,'원천세 신고 · 납부',0],[4,25,'부가가치세 예정신고 (법인)',1],[5,10,'원천세 신고 · 납부',0],[5,31,'종합소득세 신고 · 납부',1],[6,10,'원천세 신고 · 납부',0],[6,30,'성실신고확인 대상 종합소득세',1],
 [7,10,'원천세 신고 · 납부',0],[7,25,'부가가치세 확정신고 (1기)',1],[8,10,'원천세 신고 · 납부',0],[8,31,'법인세 중간예납',1],[9,10,'원천세 신고 · 납부',0],[10,10,'원천세 신고 · 납부',0],[10,25,'부가가치세 예정신고 (법인)',1],[11,10,'원천세 신고 · 납부',0],[11,30,'종합소득세 중간예납',1],[12,10,'원천세 신고 · 납부',0]];
function upcoming(n){const t=new Date();t.setHours(0,0,0,0);const out=[];for(let y=t.getFullYear();y<=t.getFullYear()+1;y++)TAX.forEach(x=>{const d=new Date(y,x[0]-1,x[1]);if(d>=t)out.push({d,name:x[2],big:x[3],left:Math.round((d-t)/864e5)})});return out.sort((a,b)=>a.d-b.d).slice(0,n)}
const up=$('#up');if(up){up.innerHTML=upcoming(4).map(u=>`<div class="li"><span class="dd">${u.d.getMonth()+1}월<b>${u.d.getDate()}</b></span><p>${u.name}<small>${u.d.getMonth()+1}월 ${u.d.getDate()}일까지</small></p><span class="tg ${u.left>14?'ok':''}">${u.left===0?'오늘 마감':'D-'+u.left}</span></div>`).join('')}
/* 숫자 올라가기 */
$$('[data-count]').forEach(el=>{const to=+el.dataset.count;if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=won(to);return}
 const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();const t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);el.textContent=won(Math.round(to*e));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)});io.observe(el)});
/* 기장료 견적 */
const Q=$('#quote');
if(Q){const S={type:'개인',ind:'도소매',rev:1,emp:0};
 const RV=['4,800만원 미만','1억원 미만','3억원 미만','10억원 미만','10억원 이상'],EM=['없음','1~4명','5~9명','10명 이상'],IND=['도소매','음식 · 숙박','서비스','제조 · 건설','IT · 콘텐츠'];
 const seg=(k,arr)=>`<div class="seg" role="group" data-k="${k}">${arr.map((v,i)=>`<button type="button" data-v="${typeof S[k]==='number'?i:v}" aria-pressed="${(typeof S[k]==='number'?i:v)==S[k]}">${v}</button>`).join('')}</div>`;
 Q.innerHTML=`<div><p class="qt" id="q1">사업 형태</p>${seg('type',['개인','법인'])}</div><div><p class="qt">업종</p>${seg('ind',IND)}</div><div><p class="qt">연 매출</p>${seg('rev',RV)}</div><div><p class="qt">직원 수 (4대보험)</p>${seg('emp',EM)}</div>`;
 $$('.seg',Q).forEach(g=>g.setAttribute('aria-label',g.parentElement.querySelector('.qt').textContent));
 Q.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=b.parentElement.dataset.k;S[k]=typeof S[k]==='number'?+b.dataset.v:b.dataset.v;$$('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===b));calc()});
 function calc(){const base=S.type==='개인'?[50000,90000,130000,180000,250000][S.rev]:[120000,150000,200000,280000,380000][S.rev];
  const indAdd={'도소매':0,'음식 · 숙박':10000,'서비스':0,'제조 · 건설':30000,'IT · 콘텐츠':10000}[S.ind];const empAdd=[0,20000,50000,90000][S.emp];const tot=base+indAdd+empAdd;
  $('#qv').textContent=won(tot);$('#ql').innerHTML=`<li><span>${S.type} · ${RV[S.rev]}</span><span>${won(base)}원</span></li>`+(indAdd?`<li><span>${S.ind} 업종</span><span>+${won(indAdd)}원</span></li>`:'')+(empAdd?`<li><span>급여 · 4대보험 (${EM[S.emp]})</span><span>+${won(empAdd)}원</span></li>`:'');
  const go=$('#qgo');go.href=`contact.html?type=${encodeURIComponent(S.type)}&ind=${encodeURIComponent(S.ind)}&rev=${S.rev}&emp=${S.emp}`}
 calc()}
/* 세무 달력 */
const ms=$('#months');if(ms){const m=new Date().getMonth()+1;ms.innerHTML=Array.from({length:12},(_,i)=>i+1).map(k=>`<div class="mo${k===m?' now':''}"><h3>${k}월${k===m?'<span>이번 달</span>':''}</h3><ul>${TAX.filter(x=>x[0]===k).map(x=>`<li class="${x[3]?'big':''}"><b>${x[1]}일</b>${x[2]}</li>`).join('')}</ul></div>`).join('');
 const n=upcoming(10).find(u=>u.big);if(n){$('#ddv').textContent=n.left===0?'D-day':'D-'+n.left;$('#ddn').textContent=n.name;$('#ddd').textContent=`${n.d.getFullYear()}년 ${n.d.getMonth()+1}월 ${n.d.getDate()}일까지 · 준비 서류를 아래에서 확인하세요`}}
/* 서류 체크리스트 (이 기기에만 저장) */
$$('.doc').forEach(d=>{const key='bsTax:'+d.dataset.k;let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
 const box=$$('input',d),upd=()=>{const n=box.filter(b=>b.checked).length;$('.bar i',d).style.width=(n/box.length*100)+'%';$('h3 span',d).textContent=n+'/'+box.length};
 box.forEach((b,i)=>{b.checked=!!saved[i];b.addEventListener('change',()=>{saved[i]=b.checked;try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}upd()})});upd()});
/* 상담 폼 */
const fm=$('#form');if(fm){const p=new URLSearchParams(location.search);const RV=['4,800만원 미만','1억원 미만','3억원 미만','10억원 미만','10억원 이상'],EM=['없음','1~4명','5~9명','10명 이상'];
 if(p.get('type')){$('#c-type').value=p.get('type');$('#c-ind').value=p.get('ind')||'';$('#c-rev').value=RV[+p.get('rev')]||'';$('#c-msg').value=`직원 ${EM[+p.get('emp')]||'없음'} · 홈페이지 기장료 계산기에서 왔어요.`;$('#fromq').hidden=false}
 fm.addEventListener('submit',e=>{e.preventDefault();const r=[vField($('#c-name'),$('#c-name').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#c-tel'),/^01\d-\d{3,4}-\d{4}$/.test($('#c-tel').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#c-type'),!!$('#c-type').value,'사업 형태를 골라 주세요.'),vField($('#c-topic'),!!$('#c-topic').value,'상담 내용을 골라 주세요.')];
  if(!r.every(Boolean)){$('.f.bad input,.f.bad select').focus();return}
  if(!$('#c-ok').checked){say('동의가 필요해요','상담 연락을 위해 개인정보 수집에 동의해 주세요.');return}
  say('상담 신청을 받았어요 (샘플)',`실제 사이트에서는 영업일 기준 하루 안에 담당 세무사가 연락드려요.<br>샘플이라 실제로 접수되지는 않았어요.`);fm.reset();$('#fromq').hidden=true})}

/* 세무 달력 (예시 일정) */
(()=>{const box=document.getElementById('tcMonths');if(!box)return;
const D=[[1,25,'부가세 2기 확정신고'],[2,10,'면세사업자 사업장현황신고'],[3,31,'법인세 신고 (12월 결산)'],[4,25,'부가세 1기 예정신고 (법인)'],[5,31,'종합소득세 신고'],[7,25,'부가세 1기 확정신고'],[10,25,'부가세 2기 예정신고 (법인)'],[11,30,'종합소득세 중간예납']];
const today=new Date();today.setHours(0,0,0,0);const Y=today.getFullYear();
const list=m=>{const a=[[m,10,'원천세 신고 · 납부']];D.forEach(d=>{if(d[0]===m)a.push(d)});return a.sort((x,y)=>x[1]-y[1])};
const dd=(m,d,y)=>new Date(y,m-1,d);
// 다음 마감
let nx=null;for(let k=0;k<14&&!nx;k++){const m=((today.getMonth()+k)%12)+1,y=Y+Math.floor((today.getMonth()+k)/12);for(const e of list(m)){const t=dd(m,e[1],y);if(t>=today){nx=[t,e[2]];break}}}
const W='일월화수목금토';
if(nx){const n=Math.round((nx[0]-today)/864e5);document.getElementById('tcName').textContent=nx[1];document.getElementById('tcD').textContent=n===0?'D-DAY':'D-'+n;document.getElementById('tcDate').textContent=`${nx[0].getMonth()+1}월 ${nx[0].getDate()}일 (${W[nx[0].getDay()]}) 마감`}
const cur=today.getMonth()+1;const head=document.getElementById('tcHead'),ul=document.getElementById('tcList');
const show=m=>{box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.m===m)));head.textContent=(m===cur?'이번 달':m+'월')+' 일정';
 ul.innerHTML=list(m).map(e=>{const past=m===cur&&e[1]<today.getDate();return`<li class="${past?'past':''}"><b>${m}.${String(e[1]).padStart(2,'0')}</b><span>${e[2]}</span></li>`}).join('')};
box.innerHTML=Array.from({length:12},(_,i)=>{const m=i+1,n=list(m).length;return`<button type="button" data-m="${m}" class="${m===cur?'now':''}" aria-label="${m}월 · 일정 ${n}건">${m}월<i aria-hidden="true">${'<b></b>'.repeat(Math.min(n,3))}</i></button>`}).join('');
box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.m)});show(cur)})();
