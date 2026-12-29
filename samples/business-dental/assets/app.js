window.HOURS={0:null,1:[9.5,18.5],2:[9.5,18.5],3:[9.5,18.5],4:[9.5,20.5],5:[9.5,18.5],6:[9.5,14]};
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

/* 홈: 대기 예시 */
if($('#wait')){const h=new Date().getHours(),W=[['오전',9,13,15],['오후',14,18,25],['저녁',18,21,10]];
 $('#wait').innerHTML=W.map(([n,a,b,m])=>`<div class="${h>=a&&h<b?'on':''}"><small>${n} 평균 대기</small><b>${m}분</b></div>`).join('')}
/* 진료 안내 탭 */
if($('#tT')){const set=tabs($('#tT'),k=>{$$('.tpn').forEach(p=>p.hidden=p.dataset.p!==k)});const h=location.hash.slice(1);if(h&&$(`#tT [data-k="${h}"]`)){set(h);setTimeout(()=>$('#tT').scrollIntoView({block:'start'}),50)}}
/* 비용 계산 */
if($('#cN')){let n=1;const f=()=>{$('#cN').textContent=n;$('#cR').textContent=`임플란트 ${n}개 · 약 ${won(1200000*n)}원부터 (예시)`;$('#cM').disabled=n<=1;$('#cP').disabled=n>=8};$('#cM').onclick=()=>{n=Math.max(1,n-1);f()};$('#cP').onclick=()=>{n=Math.min(8,n+1);f()};f()}
/* 예약 */
if($('#rF')){const T=[['t-gen','일반 진료'],['t-imp','임플란트 상담'],['t-ort','교정 상담'],['t-kid','소아 치과'],['t-wht','스케일링 · 미백']];
 const q=new URLSearchParams(location.search).get('t');let tp=T.some(x=>x[0]===q)?q:'',day=null,tm=null;
 $('#rT').innerHTML=T.map(([k,n])=>`<button type="button" class="chip" data-t="${k}" aria-pressed="${k===tp}">${n}</button>`).join('');
 const S=()=>{$('#sT').textContent=tp?T.find(x=>x[0]===tp)[1]:'-';$('#sD').textContent=day?fmtD(day):'-';$('#sS').textContent=tm||'-'};
 $('#rT').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;tp=b.dataset.t;$$('#rT .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));S()});
 const LIST=d=>{const w=new Date(d+'T12:00:00').getDay();const a=['09:30','10:00','10:30','11:00','11:30','12:00','12:30'];return w===6?a.concat(['13:00','13:30']):a.concat(['14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'],w===4?['18:30','19:00','19:30']:[])};
 const cal=mkCal($('#rC'),{closed:[0],onPick:d=>{day=d;tm=null;$('#rS').innerHTML=slots(d,LIST(d)).map(([t,f])=>`<button type="button" data-s="${t}" aria-pressed="false" ${f?'disabled':''} aria-label="${t}${f?' 마감':''}">${t}</button>`).join('');S()}});
 $('#rS').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||b.disabled)return;tm=b.dataset.s;$$('#rS button').forEach(x=>x.setAttribute('aria-pressed',x===b));S()});
 $('#rF').addEventListener('submit',e=>{e.preventDefault();const err=[];if(!tp)err.push('진료 과목을 골라 주세요.');if(!day||!tm)err.push('날짜와 시간을 골라 주세요.');
  const a=vField($('#rN'),$('#rN').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),b=vField($('#rP'),/^01\d-\d{3,4}-\d{4}$/.test($('#rP').value),'010-0000-0000 형식으로 적어 주세요.');if(!a||!b)err.push('예약자 정보를 확인해 주세요.');if(!$('#rA').checked)err.push('정보 수집에 동의해 주세요.');
  if(err.length){say('예약 내용을 확인해 주세요',err.join('<br>'));return}
  say('예약 요청을 보냈어요 (샘플)',`<b>${fmtD(day)} ${tm}</b> · ${T.find(x=>x[0]===tp)[1]}<br>${esc($('#rN').value.trim())}님, 실제 사이트라면 확정 문자가 발송돼요.<br>샘플이라 예약되지 않아요.`);
  e.target.reset();tp='';day=tm=null;cal.reset();$$('#rT .chip').forEach(x=>x.setAttribute('aria-pressed','false'));$('#rS').innerHTML='<p class="note">날짜를 먼저 골라 주세요.</p>';S()});S()}

/* 치아 지도 (예시 안내) */
(()=>{const svg=document.getElementById('tmSvg');if(!svg)return;const NS='http://www.w3.org/2000/svg';
const T=['M','M','P','P','C','I','I','I','I','C','P','P','M','M'];
const INFO={I:['앞니','깨지거나 벌어진 앞니는 레진으로 메우거나 라미네이트를 상담해요. 색이 변했다면 신경 상태부터 확인해요.',['레진','라미네이트 상담'],['미백은 지켜봐도 돼요']],
C:['송곳니','잇몸이 내려가 시린 경우가 많아요. 시린이 처치와 칫솔질 방법부터 안내해요.',['시린이 처치'],['마모는 지켜봐도 돼요']],
P:['작은 어금니','치아 사이 충치가 잘 생기는 자리예요. 사진으로 크기를 보여 드리고 범위에 맞게 치료해요.',['충치 치료','인레이'],['초기 충치는 관찰 가능']],
M:['큰 어금니','씹는 힘을 가장 많이 받는 치아예요. 금이 갔거나 신경치료 후라면 크라운을 상담해요.',['신경치료','크라운','임플란트 상담'],[]]};
const cx=150,cy=140,rx=128,ry=118;const els=[];
T.forEach((t,i)=>{const a=Math.PI*(0.98-i*(0.96/13));const x=cx+rx*Math.cos(a),y=cy-ry*Math.sin(a);const w=t==='M'?26:t==='P'?20:t==='C'?17:18,h=t==='M'?24:t==='P'?21:t==='C'?22:24;
 const g=document.createElementNS(NS,'g');g.setAttribute('class','th');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-pressed','false');g.setAttribute('aria-label',INFO[t][0]+' ('+(i<7?'오른쪽':'왼쪽')+')');
 const rot=90-a*180/Math.PI;g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
 // 씹는 면에서 본 모양: 큰 어금니, 작은 어금니, 송곳니, 앞니
 const D={M:['M-11-9C-9-13-3-12 0-11C3-12 9-13 11-9C13-5 12 4 11 8C9 12 3 11 0 10C-3 11-9 12-11 8C-12 4-13-5-11-9Z','M-7-1C-4-3-2 1 0 0C2-1 4 2 7 0M0-7C1-4-1-2 0 0C1 3-1 5 0 7'],P:['M-8-8C-6-11 6-11 8-8C10-3 9 5 7 8C4 11-4 11-7 8C-9 5-10-3-8-8Z','M-5 0C-2 2 2-2 5 0'],C:['M0-12C6-10 8.5-3 7 3C5 9 3 10 0 10C-3 10-5 9-7 3C-8.5-3-6-10 0-12Z','M0-7V3'],I:['M-9.5-7C-6-11 6-11 9.5-7C10-2 6 7 0 8C-6 7-10-2-9.5-7Z','M-5-4C-2-2 2-2 5-4']}[t];
 D.forEach((d,k)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class',k?'gv':'bd');g.appendChild(p)});svg.appendChild(g);els.push([g,t])});
const show=k=>{els.forEach(([g],j)=>g.setAttribute('aria-pressed',String(j===k)));const d=INFO[els[k][1]];
 document.getElementById('tmN').textContent=d[0]+' ('+(k<7?'오른쪽':'왼쪽')+')';document.getElementById('tmD').textContent=d[1];
 document.getElementById('tmT').innerHTML=d[2].map(x=>`<span>${x}</span>`).join('')+d[3].map(x=>`<span class="w">${x}</span>`).join('')};
els.forEach(([g],k)=>{g.addEventListener('click',()=>show(k));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(k)}})})})();
