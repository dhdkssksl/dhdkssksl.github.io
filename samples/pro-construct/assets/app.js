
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
const PJ=[{"id": "p1", "c": "build", "n": "○○ 복합 업무시설", "pl": "서울 ○○구", "y": 2025, "st": "준공", "sc": "지하 6층 · 지상 32층", "img": "sky"}, {"id": "p2", "c": "house", "n": "○○ 공동주택 1,120세대", "pl": "경기 ○○시", "y": 2027, "st": "시공 중", "sc": "지상 29층 · 12개 동", "img": "crane"}, {"id": "p3", "c": "civil", "n": "○○ 연결 도로 확장", "pl": "충남 ○○군", "y": 2026, "st": "시공 중", "sc": "연장 4.2km", "img": "earth"}, {"id": "p4", "c": "build", "n": "○○ 데이터 센터", "pl": "경기 ○○시", "y": 2024, "st": "준공", "sc": "연면적 38,000㎡", "img": "fog"}, {"id": "p5", "c": "plant", "n": "○○ 에너지 설비", "pl": "전남 ○○시", "y": 2026, "st": "시공 중", "sc": "설비 용량 예시", "img": "weld"}, {"id": "p6", "c": "house", "n": "○○ 타운하우스", "pl": "제주 ○○읍", "y": 2023, "st": "준공", "sc": "84세대", "img": "frame"}, {"id": "p7", "c": "civil", "n": "○○ 하천 정비", "pl": "경북 ○○시", "y": 2023, "st": "준공", "sc": "정비 구간 6.8km", "img": "site"}, {"id": "p8", "c": "build", "n": "○○ 대학 연구동", "pl": "대전 ○○구", "y": 2025, "st": "준공", "sc": "지상 12층", "img": "city"}];
const CN={build:'건축',house:'주택',civil:'토목',plant:'플랜트'};const Q=new URLSearchParams(location.search);
const pjc=p=>`<li><button type="button" data-p="${p.id}" aria-haspopup="dialog"><img src="img/${p.img}.webp" alt="${esc(p.n)} 현장 이미지 (연출)" loading="lazy" width="1400" height="900"><div class="m"><span>${CN[p.c]}</span><span class="${p.st==='시공 중'?'on':''}">${p.st}</span></div><b>${esc(p.n)}</b><small>${esc(p.pl)} · ${p.y}</small></button></li>`;
$$('[data-pj]').forEach(u=>u.innerHTML=PJ.slice(0,+u.dataset.pj).map(pjc).join(''));
/* KPI 카운터 */
if($('#kpi')){const run=()=>$$('#kpi [data-to]').forEach(b=>{const to=+b.dataset.to,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1200);b.textContent=won(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)};matchMedia('(prefers-reduced-motion: reduce)').matches?b.textContent=won(to):requestAnimationFrame(f)});
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){run();io.disconnect()}});io.observe($('#kpi'))}
/* 연혁 탭 */
if($('#hT'))tabs($('#hT'),k=>$$('.hs').forEach(o=>o.hidden=o.dataset.h!==k));
/* 프로젝트 필터 + 상세 */
if($('#pL')){let c=CN[Q.get('c')]?Q.get('c'):'';const run=()=>{const s=$('#pS').value,q=$('#pQ').value.trim();const L=PJ.filter(p=>(!c||p.c===c)&&(!s||p.st===s)&&(!q||(p.n+p.pl).includes(q)));
  $('#pL').innerHTML=L.map(pjc).join('');$('#pE').hidden=L.length>0;$('#pN').textContent=`${L.length}개 프로젝트`;$$('#pC .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))};
 $('#pC').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){c=b.dataset.c;run()}});$('#pS').onchange=run;$('#pQ').oninput=run;run()}
if($('#pm')){let back=null;const close=()=>{$('#pm').hidden=true;back&&back.focus()};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PJ.find(x=>x.id===b.dataset.p);back=b;
  $('#pmI').src=`img/${p.img}.webp`;$('#pmI').alt=p.n+' 현장 이미지 (연출)';$('#pmC').textContent=CN[p.c].toUpperCase?CN[p.c]:'';$('#pmT').textContent=p.n;
  $('#pmD').innerHTML=`<dt>위치</dt><dd>${esc(p.pl)}</dd><dt>규모</dt><dd>${esc(p.sc)}</dd><dt>${p.st==='준공'?'준공':'준공 예정'}</dt><dd>${p.y}년</dd><dt>상태</dt><dd>${p.st}</dd>`;$('#pm').hidden=false;$('.pmx').focus()});
 $('#pm').addEventListener('click',e=>{if(e.target.id==='pm'||e.target.closest('.pmx'))close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#pm').hidden)close()})}
if(!$('#pL')&&$$('[data-p]').length){$$('[data-p]').forEach(b=>b.addEventListener('click',()=>location.href='projects.html?c='+PJ.find(x=>x.id===b.dataset.p).c))}
/* 무재해 일수 (예시 기준일부터) */
if($('#zd')){const s=new Date(2023,5,20),d=Math.floor((Date.now()-s)/864e5);$('#zd').textContent=won(d)}
/* 안전 체크 */
if($('#ck')){const L=$$('#ck input');const f=()=>{const n=L.filter(x=>x.checked).length,v=Math.round(n/L.length*100);$('#ckR').style.setProperty('--v',v);$('#ckP').textContent=v+'%';$('#ckGo').disabled=v<100};L.forEach(x=>x.onchange=f);
 $('#ckGo').onclick=()=>say('작업 시작 (예시)','모든 항목이 확인됐어요. 실제 현장에서는 관리자 확인 후 작업을 시작해요.');f()}
/* IR 차트 */
if($('#ch')){const DT={rev:['매출액',[9820,10450,11230,11760,12480]],op:['영업이익',[512,580,601,688,742]],ord:['신규 수주',[11200,13400,12100,14800,15600]]},Y=[2021,2022,2023,2024,2025];
 $('#iT tbody').innerHTML=Object.values(DT).map(([n,v])=>`<tr><th>${n}</th>${v.map(x=>`<td>${won(x)}</td>`).join('')}</tr>`).join('');
 const draw=k=>{const v=DT[k][1],m=Math.max(...v)*1.1;$('#ch').setAttribute('aria-label',`${DT[k][0]} 연도별 막대 그래프 (예시): `+v.map((x,i)=>`${Y[i]}년 ${won(x)}억`).join(', '));
  if(!$('#ch').children.length)$('#ch').innerHTML=Y.map(y=>`<div><b></b><i style="height:0"></i><span>${y}</span></div>`).join('');
  $$('#ch div').forEach((d,i)=>{$('b',d).textContent=won(v[i]);requestAnimationFrame(()=>$('i',d).style.height=(v[i]/m*100*0.82)+'%')});$$('#iS button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))};
 $('#iS').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)draw(b.dataset.k)});draw('rev')}
/* 채용 */
if($('#jL')){$$('[data-dd]').forEach(e=>{const n=+e.dataset.dd,d=new Date();d.setDate(d.getDate()+n);e.textContent=`D-${n} · ${d.getMonth()+1}/${d.getDate()} 마감`});
 $('#jC').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;$$('#jC .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#jL li').forEach(l=>l.hidden=b.dataset.j&&l.dataset.j!==b.dataset.j)})}
/* 문의 */
if($('#cF')){const anon=()=>$('#cT').value.includes('제보');$('#cT').onchange=()=>{$('#cTn').hidden=!anon()};$('#cM').oninput=()=>{$('#cM').value=$('#cM').value.slice(0,1000);$('#cMc').textContent=$('#cM').value.length+' / 1000'};
 $('#cF').addEventListener('submit',e=>{e.preventDefault();const an=anon();const ok=[vField($('#cT'),!!$('#cT').value,'문의 유형을 골라 주세요.'),vField($('#cO'),an||$('#cO').value.trim().length>=2,'회사 또는 성함을 적어 주세요.'),vField($('#cP'),an&&!$('#cP').value||/^01\d-\d{3,4}-\d{4}$/.test($('#cP').value)||/^0\d{1,2}-\d{3,4}-\d{4}$/.test($('#cP').value),'연락처 형식을 확인해 주세요.'),vField($('#cE'),(an&&!$('#cE').value)||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#cE').value),'이메일 형식을 확인해 주세요.'),vField($('#cM'),$('#cM').value.trim().length>=10,'내용을 10자 이상 적어 주세요.')].every(Boolean);
  if(!ok){$('#cF .bad input,#cF .bad select,#cF .bad textarea')?.focus();return}if(!an&&!$('#cA').checked){say('동의가 필요해요','문의 처리를 위한 정보 수집에 동의해 주세요.');return}
  say('문의가 접수됐어요 (샘플)',`${esc($('#cT').value)}${an?' · 익명':''}<br>샘플 사이트라 실제로 전송되지 않아요.`);e.target.reset();$('#cTn').hidden=true;$('#cMc').textContent='0 / 1000'})}

/* 현장 공정 현황 (예시) */
(()=>{const t=document.querySelector('.st-t');if(!t)return;
const P=[['판교 업무시설 신축 (예시)',24,72,'2027년 9월','D+412 무재해'],['세종 공동주택 1단지 (예시)',29,41,'2028년 3월','D+268 무재해'],['평택 물류센터 (예시)',6,88,'2027년 4월','D+530 무재해']];
const g=document.getElementById('stF');const NS='http://www.w3.org/2000/svg';
const show=i=>{t.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-selected',String(i===j)));const [n,fl,pc,end,safe]=P[i];
 g.innerHTML='';const H=230,top=252-H,w=i===2?130:96,x=i===2?14:30,fh=H/fl,done=Math.round(fl*pc/100);
 for(let k=0;k<fl;k++){const r=document.createElementNS(NS,'rect');r.setAttribute('x',x);r.setAttribute('width',w);r.setAttribute('height',Math.max(fh-2,2));r.setAttribute('y',252-(k+1)*fh);r.setAttribute('fill',k<done?'#e8edf4':'none');r.setAttribute('stroke',k<done?'none':'#ffffff55');r.setAttribute('stroke-dasharray',k<done?'':'3 3');g.appendChild(r)}
 document.getElementById('stP').textContent=pc+'%';document.getElementById('stN').textContent=n;document.getElementById('stL').textContent=(i===2?'지상 ':'지상 ')+fl+'층';document.getElementById('stE').textContent=end;document.getElementById('stS').textContent=safe};
t.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});show(0)})();
