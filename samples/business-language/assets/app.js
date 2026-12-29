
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

const C={k1:['파닉스 · 리딩 첫걸음','A1','kids'],k2:['스토리 스피킹','A2','kids'],t1:['중등 문법 · 독해','B1','teen'],t2:['고등 내신 · 수능 독해','B2','teen'],a1:['왕초보 회화 (4–6인)','A1','adult'],a2:['비즈니스 회화','B1','adult'],a3:['토론 · 프리토킹','B2','adult'],j1:['일본어 기초','A1','jp'],j2:['중국어 기초 회화','A1','jp']};
if($('#hot')){$('#hot').textContent='비즈니스 회화 (평일 07:00) · 잔여 6석 · 예시'}
/* 홈 탭 */
if($('#hT'))tabs($('#hT'),k=>$$('#hP .cc').forEach(c=>c.hidden=c.dataset.g!==k));
/* 과정 필터 */
if($('#fP')){let g='all';const groups=['kids','teen','adult','jp'];
 const run=()=>{const lv=$('#fL').value,s=$('#fS').checked;let n=0;$$('#fP .cc').forEach(c=>{const ok=(g==='all'||c.dataset.g===g)&&(!lv||c.dataset.lv===lv)&&(!s||!c.querySelector('.full'));c.hidden=!ok;if(ok)n++});
  $('#fC').textContent=`${n}개 반`;$('#fE').hidden=n>0;$$('#fG .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g))};
 $('#fG').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){g=b.dataset.g;history.replaceState(null,'',location.pathname+location.search+(g==='all'?'':'#'+g));run()}});
 const syncGroup=()=>{
  const hash=location.hash.slice(1);
  g=groups.includes(hash)?hash:'all';run();
  if(g!=='all')$('#fG').scrollIntoView({block:'center'});
 };
 window.addEventListener('hashchange',syncGroup);
 document.querySelectorAll('a[href^="courses.html#"]').forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)syncGroup()}));
 $('#fL').onchange=run;$('#fS').onchange=run;syncGroup()}
/* 레벨 테스트 */
if($('#qz')){const Q=[
 ['빈칸에 알맞은 말은? — "She ___ a student."',['is','are','am'],0],
 ['"How are you?"에 가장 자연스러운 대답은?',['I\'m 20 years old.','I\'m good, thanks.','Yes, I am.'],1],
 ['"I ___ to the park yesterday."',['go','went','going'],1],
 ['"주말에 뭐 했어?"를 영어로 하면?',['What did you do on the weekend?','What do you do weekend?','What you did weekend?'],0],
 ['"If I ___ more time, I would travel."',['have','had','will have'],1],
 ['"I\'m looking forward ___ you."',['to see','seeing','to seeing'],2],
 ['"Hardly ___ the meeting started when the fire alarm went off."',['had','did','was'],0],
 ['"그 결정이 성급했다"에 가장 가까운 표현은?',['The decision was premature.','The decision was premium.','The decision was prepared.'],0]];
 let i=0;const A=Array(Q.length).fill(null);
 const draw=()=>{const [q,o]=Q[i];$('#qN').textContent=`${i+1} / ${Q.length}`;$('#qQ').textContent=q;
  $('#qO').innerHTML=o.concat(['잘 모르겠어요']).map((t,j)=>`<button type="button" role="radio" aria-checked="${A[i]===j}" data-j="${j}">${esc(t)}</button>`).join('');
  $('#qB').style.width=(A.filter(x=>x!==null).length/Q.length*100)+'%';$('.bar').setAttribute('aria-valuenow',A.filter(x=>x!==null).length);
  $('#qPv').disabled=i===0;$('#qNx').disabled=A[i]===null;$('#qNx').textContent=i===Q.length-1?'결과 보기':'다음'};
 $('#qO').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;A[i]=+b.dataset.j;draw();$(`#qO [data-j="${A[i]}"]`).focus()});
 $('#qO').addEventListener('keydown',e=>{if(!/Arrow(Up|Down)/.test(e.key))return;e.preventDefault();const L=$$('#qO button'),c=L.indexOf(document.activeElement),n=(c+(e.key==='ArrowDown'?1:L.length-1))%L.length;L[n].click()});
 $('#qPv').onclick=()=>{if(i>0){i--;draw();$('#qQ').focus()}};
 $('#qNx').onclick=()=>{if(A[i]===null)return;if(i<Q.length-1){i++;draw();$('#qQ').focus();return}
  const sc=A.reduce((s,a,k)=>s+(a===Q[k][2]?1:0),0),lv=sc<=2?'A1':sc<=4?'A2':sc<=6?'B1':'B2';
  const D={A1:'기초 문장부터 차근차근 시작하면 좋아요.',A2:'짧은 문장은 익숙해요. 말하기 연습을 늘려 보세요.',B1:'기본기는 탄탄해요. 표현의 폭을 넓힐 때예요.',B2:'복잡한 문장도 잘 다뤄요. 토론 · 프리토킹을 추천해요.'};
  $('#rL').textContent=lv;$('#rS').textContent=`${Q.length}문항 중 ${sc}개 정답`;$('#rD').textContent=D[lv];
  const rec=Object.entries(C).filter(([k,v])=>v[1]===lv&&v[2]!=='jp');
  $('#rC').innerHTML=rec.map(([k,v])=>`<li class="cc"><div class="ct"><span class="lv">${v[1]}</span></div><h3>${v[0]}</h3><a class="btn b-ac" href="apply.html?c=${k}&lv=${lv}">이 반 상담 신청</a></li>`).join('');
  $('#rA').href='apply.html?lv='+lv;$('#qz').hidden=true;$('#res').hidden=false;$('#res').focus()};
 $('#rR').onclick=()=>{A.fill(null);i=0;$('#res').hidden=true;$('#qz').hidden=false;draw();$('#qQ').focus()};draw()}
/* 상담 신청 */
if($('#aF')){const q=new URLSearchParams(location.search);const c=q.get('c'),lv=q.get('lv');if(c&&C[c])$('#aC').value=c;if(/^(A1|A2|B1|B2)$/.test(lv||''))$('#aL').value=lv+' (레벨 테스트 결과 · 참고용)';
 let w='상담';$('#aW').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;w=b.dataset.w;$$('#aW button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 const aD=$('#aD'),t=new Date();t.setDate(t.getDate()+1);aD.min=iso(t);const m=new Date();m.setDate(m.getDate()+30);aD.max=iso(m);
 $('#aF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#aN'),$('#aN').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#aG'),!!$('#aG').value,'학년 · 구분을 골라 주세요.'),vField($('#aP'),/^01\d-\d{3,4}-\d{4}$/.test($('#aP').value),'010-0000-0000 형식으로 적어 주세요.'),vField(aD,!aD.value||(aD.value>=aD.min&&aD.value<=aD.max),'내일부터 30일 안의 날짜를 골라 주세요.')].every(Boolean);
  if(!ok){$('#aF .bad input,#aF .bad select')?.focus();return}if(!$('#aA').checked){say('동의가 필요해요','상담 안내를 위한 정보 수집에 동의해 주세요.');return}
  const cn=$('#aC').value?C[$('#aC').value][0]:'상담 후 결정';say(`${w} 신청을 받았어요 (샘플)`,`<b>${esc($('#aN').value.trim())}</b> (${esc($('#aG').value)}) · ${esc(cn)}${aD.value?'<br>희망일 '+fmtD(aD.value):''}<br>샘플 사이트라 실제로 접수되지 않아요.`);e.target.reset()})}
