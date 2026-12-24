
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

/* 전후 비교 */
if($('#cmp')){const r=$('#cmpR');const f=()=>$('#cmp').style.setProperty('--p',r.value+'%');r.addEventListener('input',f);f()}
/* 사례 필터 */
if($('#pG')){let t='';const run=()=>{const s=$('#pS').value,[a,b]=($('#pP').value||'0-999').split('-').map(Number);let n=0;
  $$('#pG .pc').forEach(c=>{const py=+c.dataset.py,ok=(!t||c.dataset.t===t)&&(!s||c.dataset.s===s)&&py>=a&&py<b;c.hidden=!ok;if(ok)n++});
  $('#pC').textContent=`${n}개 사례`;$('#pE').hidden=n>0;$$('#pT .chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===t))};
 $('#pT').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){t=b.dataset.v;run()}});$('#pS').onchange=run;$('#pP').onchange=run;run()}
/* 예상 견적 */
if($('#eF')){const U={demo:9,floor:14,wall:10,light:8,window:22,storage:12};const N={demo:'철거 · 폐기물',floor:'바닥',wall:'도배 · 도장',light:'전기 · 조명',window:'창호 (샷시)',storage:'붙박이 수납'};
 const TF={apt:1,villa:1.05,officetel:.95,house:1.2};let ty='apt',gr=1;
 const pick=(id,cb)=>$(id).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v);calc()});
 pick('#eT',v=>ty=v);pick('#eG',v=>gr=+v);
 function calc(){const py=+$('#eP').value;$('#ePo').textContent=py+'평';const L=[];
  $$('.scp input:checked').forEach(c=>{if(U[c.value])L.push([N[c.value],U[c.value]*py*10000])});
  const k=+$('#eK').value;if(k)L.push(['주방',k*10000]);const bn=+$('#eB').value;if(bn)L.push([`욕실 ${bn}개`,bn*550*10000]);
  const f=TF[ty]*gr,sum=L.reduce((s,x)=>s+x[1],0)*f,lo=Math.round(sum*.9/100000)*100000,hi=Math.round(sum*1.1/100000)*100000;
  if(!L.length){$('#eR').textContent='범위를 골라 주세요';$('#ePer').textContent='';$('#eL').innerHTML='';$('#eW').textContent='';$('#eGo').href='contact.html';return}
  $('#eR').textContent=`${won(lo/10000)}만 – ${won(hi/10000)}만원`;$('#ePer').textContent=`평당 약 ${won(Math.round(sum/py/10000))}만원 · ${$('#eT [aria-pressed=true]').textContent} ${py}평 · ${$('#eG [aria-pressed=true]').textContent}`;
  $('#eL').innerHTML=L.map(([n,v])=>`<li><span>${n}</span><b>${won(Math.round(v*f/10000))}만원</b></li>`).join('');
  const wk=Math.max(1,Math.round(L.length*.8+py/25));$('#eW').textContent=`예상 공사 기간 약 ${wk}–${wk+2}주 (예시)`;
  $('#eGo').href=`contact.html?py=${py}&t=${ty}&lo=${lo/10000}&hi=${hi/10000}`}
 $('#eF').addEventListener('input',calc);$('#eF').addEventListener('change',calc);calc()}
/* 상담 신청 */
if($('#cF')){const q=new URLSearchParams(location.search);const py=+q.get('py'),lo=+q.get('lo'),hi=+q.get('hi'),T={apt:'아파트',villa:'빌라',officetel:'오피스텔',house:'단독주택'};
 if(py>=10&&py<=60&&lo>0&&hi>=lo&&T[q.get('t')]){$('#cPre').hidden=false;$('#cPre').innerHTML=`예상 견적에서 넘어왔어요: <b>${T[q.get('t')]} ${py}평 · ${won(lo)}만 – ${won(hi)}만원</b> (예시)`}
 $('#cF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#cN'),$('#cN').value.trim().length>=2,'성함을 2자 이상 적어 주세요.'),vField($('#cP'),/^01\d-\d{3,4}-\d{4}$/.test($('#cP').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#cA'),$('#cA').value.trim().length>=2,'지역을 적어 주세요.'),vField($('#cM'),!!$('#cM').value,'희망 시기를 골라 주세요.')].every(Boolean);
  if(!ok){$('#cF .bad input,#cF .bad select')?.focus();return}if(!$('#cAg').checked){say('동의가 필요해요','상담을 위한 정보 수집에 동의해 주세요.');return}
  say('상담 신청을 받았어요 (샘플)',`<b>${esc($('#cN').value.trim())}</b>님 · ${esc($('#cA').value.trim())} · ${esc($('#cM').value)}<br>샘플 사이트라 실제로 접수되지 않아요.`);e.target.reset()})}
