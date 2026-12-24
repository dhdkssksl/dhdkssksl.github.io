window.HOURS={0:[10,15],1:[9.5,21],2:[9.5,21],3:[9.5,21],4:[9.5,21],5:[9.5,21],6:[9.5,17]};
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
/* 접종 일정 (일반적인 예시) */
const VAC={dog:[[6,'종합백신 1차','코로나 장염 함께'],[8,'종합백신 2차','코로나 장염 2차'],[10,'종합백신 3차','켄넬코프 1차'],[12,'종합백신 4차','켄넬코프 2차'],[14,'종합백신 5차','인플루엔자 1차'],[16,'광견병','인플루엔자 2차 · 항체 검사 상담']],
 cat:[[8,'종합백신 1차','건강 상태 확인'],[11,'종합백신 2차','구충 함께'],[14,'종합백신 3차','백혈병 백신 상담'],[16,'광견병','항체 검사 상담']]};
let sp='dog';const vB=$('#vB');const d0=new Date();d0.setDate(d0.getDate()-49);vB.value=iso(d0);vB.max=iso(new Date());
function vac(){const b=vB.value?new Date(vB.value+'T12:00:00'):null;if(!b){$('#vL').innerHTML='<li><span>태어난 날을 넣어 주세요.</span></li>';return}
 const today=new Date();today.setHours(12,0,0,0);let nextDone=false;
 $('#vL').innerHTML=VAC[sp].map(([w,n,s])=>{const d=new Date(b);d.setDate(d.getDate()+w*7);const past=d<today;let cls=past?'past':'';if(!past&&!nextDone){cls='next';nextDone=true}
  return `<li class="${cls}"><time datetime="${iso(d)}">${d.getMonth()+1}월 ${d.getDate()}일<small>생후 ${w}주 · ${DN[d.getDay()]}</small></time><div><b>${n}</b><span>${s}</span></div></li>`}).join('')+(nextDone?'':'<li class="next"><time>매년</time><div><b>추가 접종</b><span>기초 접종이 끝났다면 1년마다 보강 접종을 상담하세요.</span></div></li>');
 $$('#vS button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===sp))}
$('#vS').addEventListener('click',e=>{const b=e.target.closest('button');if(b){sp=b.dataset.s;vac()}});vB.addEventListener('change',vac);vac();
/* 체크리스트 */
const ck=$$('#ckL input');ck.forEach(c=>c.addEventListener('change',()=>{const n=ck.filter(x=>x.checked).length;$('#ckP').textContent=n===ck.length?'준비 끝! 편하게 오세요.':`${n} / ${ck.length} 준비했어요`}));
/* 예약 */
const bD=$('#bD');bD.min=iso(new Date());const m=new Date();m.setDate(m.getDate()+30);bD.max=iso(m);
$('#bF').addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#bN'),$('#bN').value.trim().length>=1,'아이 이름을 적어 주세요.'),vField($('#bK'),!!$('#bK').value,'종류를 골라 주세요.'),vField($('#bR'),!!$('#bR').value,'진료 내용을 골라 주세요.'),vField(bD,!!bD.value&&bD.value>=bD.min&&bD.value<=bD.max,'오늘부터 30일 안의 날짜를 골라 주세요.'),vField($('#bT'),!!$('#bT').value,'시간대를 골라 주세요.'),vField($('#bM'),/^01\d-\d{3,4}-\d{4}$/.test($('#bM').value),'010-0000-0000 형식으로 적어 주세요.')].every(Boolean);
 if(!ok){$('#bF .bad input,#bF .bad select')?.focus();return}if(!$('#bA').checked){say('동의가 필요해요','예약 안내를 위한 연락처 수집에 동의해 주세요.');return}
 const d=new Date(bD.value+'T12:00:00');if(d.getDay()===0&&$('#bT').value.startsWith('저녁')){vField($('#bT'),false,'일요일은 15시까지 진료해요.');return}
 say('예약 요청을 받았어요 (샘플)',`<b>${esc($('#bN').value.trim())}</b> (${esc($('#bK').value)}) · ${esc($('#bR').value)}<br>${d.getMonth()+1}월 ${d.getDate()}일 (${DN[d.getDay()]}) ${esc($('#bT').value)}<br>샘플 사이트라 실제로 예약되지 않아요.`);e.target.reset()});
