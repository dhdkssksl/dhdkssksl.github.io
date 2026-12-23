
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

/* 현재 이용 인원 (가상) */
const lv=$('#live');if(lv){const h=new Date().getHours();const n=h<8||h>=22?Math.max(3,(h*7)%11):18+((h*13)%30);lv.textContent=n}
/* 요금 토글 */
const tg=$('#bill');if(tg){tg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',tg).forEach(x=>x.setAttribute('aria-pressed',x===b));const y=b.dataset.v==='y';$$('[data-m]').forEach(p=>{const m=+p.dataset.m;p.textContent=won(y?Math.round(m*.9/1000)*1000:m)});$$('.per').forEach(p=>p.textContent=y?'원 / 월 (12개월 계약)':'원 / 월')})}
/* 층 안내 */
const ZN={lounge:['오픈 라운지','자유석 120석, 카페 바와 폰부스가 있는 1층 메인 공간.','w1',[['좌석','자유석 120'],['이용','모든 멤버'],['시간','24시간']]],
 desk:['고정석 존','내 자리와 모니터, 개인 사물함이 있는 조용한 구역.','w2',[['좌석','고정석 40'],['이용','고정석 멤버'],['시간','24시간']]],
 room:['회의실 A–D','4인부터 12인까지, 화면 공유가 되는 회의실 4곳.','w3',[['인원','4 · 6 · 8 · 12인'],['이용','시간 단위 예약'],['장비','TV · 화이트보드']]],
 office:['프라이빗 오피스','2~10인 팀을 위한 문이 있는 사무실.','w9',[['규모','2 · 4 · 6 · 10인'],['이용','월 계약'],['포함','가구 · 인터넷 · 청소']]],
 booth:['폰부스','통화와 화상회의를 위한 1인 방음 부스.','w4',[['개수','6개'],['이용','모든 멤버'],['시간','회당 30분']]]};
const fm=$('#fmap');if(fm){const show=k=>{const z=ZN[k];$$('.z',fm).forEach(x=>x.classList.toggle('on',x.dataset.k===k));$('#finfo').innerHTML=`<div class="im"><img src="img/${z[2]}.webp" alt="${z[0]} 사진" width="1200" height="800"></div><div class="tx"><h3>${z[0]}</h3><p>${z[1]}</p><dl>${z[3].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl></div>`};
 $$('.z',fm).forEach(z=>{z.addEventListener('click',()=>show(z.dataset.k));z.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(z.dataset.k)}})});show('lounge')}
/* 회의실 예약 타임라인 */
const TL=$('#tl');
if(TL){const RM=[['A','4인 · 화이트보드',15000],['B','6인 · TV',20000],['C','8인 · TV · 화상',28000],['D','12인 · 세미나',40000]];
 const H=[9,10,11,12,13,14,15,16,17,18,19,20];const D='일월화수목금토';const t=new Date();t.setHours(0,0,0,0);
 const days=Array.from({length:10},(_,i)=>{const d=new Date(t);d.setDate(t.getDate()+i);return d});let di=0,sel=null;
 $('#days').innerHTML=days.map((d,i)=>`<button type="button" aria-pressed="${i===0}" data-i="${i}"><small>${i===0?'오늘':D[d.getDay()]}</small><b>${d.getDate()}</b><span class="sr">${d.getMonth()+1}월 ${d.getDate()}일</span></button>`).join('');
 const taken=(d,r,h)=>((d.getDate()*31+r*17+h*7)%10)<3||(d.getTime()===t.getTime()&&h<=new Date().getHours());
 function draw(){const d=days[di];TL.innerHTML=`<div class="row hd" aria-hidden="true"><span class="rn">회의실</span><div class="sl">${H.map(h=>`<span>${h}</span>`).join('')}</div></div>`+RM.map((r,ri)=>`<div class="row"><span class="rn" id="rn${ri}">회의실 ${r[0]}<small>${r[1]}</small></span><div class="sl" role="group" aria-labelledby="rn${ri}">${H.map(h=>{const x=taken(d,ri,h);const s=sel&&sel.r===ri&&h>=sel.a&&h<=sel.b;return `<button type="button" data-r="${ri}" data-h="${h}" ${x?'disabled':''} class="${s?'sel':''}" aria-pressed="${!!s}" aria-label="회의실 ${r[0]} ${h}시${x?' 예약됨':''}"></button>`}).join('')}</div></div>`).join('');sum()}
 function sum(){const d=days[di];const s=$('#bsum');if(!sel){s.innerHTML=`<h3>예약 내용</h3><p class="nt">원하는 회의실의 빈 칸을 눌러 시작 시간을 고르고, 한 번 더 눌러 끝 시간을 정하세요.</p>`;return}
  const r=RM[sel.r],hrs=sel.b-sel.a+1,price=r[2]*hrs;s.innerHTML=`<h3>예약 내용</h3><dl><div><dt>날짜</dt><dd>${d.getMonth()+1}월 ${d.getDate()}일 (${D[d.getDay()]})</dd></div><div><dt>회의실</dt><dd>${r[0]} · ${r[1]}</dd></div><div><dt>시간</dt><dd>${sel.a}:00 – ${sel.b+1}:00 (${hrs}시간)</dd></div></dl><div class="tot">${won(price)}원<small>멤버는 매달 회의실 크레딧에서 차감돼요</small></div><button class="btn b-ac" type="button" id="bgo">예약하기</button><button class="btn b-ln" type="button" id="bclr">다시 고르기</button><p class="nt">샘플 사이트라 실제로 예약되지 않아요.</p>`;
  $('#bgo').onclick=()=>say('예약됐어요 (샘플)',`회의실 ${r[0]} · ${d.getMonth()+1}월 ${d.getDate()}일 ${sel.a}:00–${sel.b+1}:00<br>실제 사이트에서는 멤버 앱과 문자로 확인을 보내 드려요.`);$('#bclr').onclick=()=>{sel=null;draw()}}
 TL.addEventListener('click',e=>{const b=e.target.closest('button:not(:disabled)');if(!b)return;const r=+b.dataset.r,h=+b.dataset.h;
  if(sel&&sel.r===r&&sel.a===sel.b&&h>sel.a){for(let k=sel.a+1;k<=h;k++){if(taken(days[di],r,k)){say('이어서 예약할 수 없어요','중간에 이미 예약된 시간이 있어요. 다른 시간을 골라 주세요.');return}}sel.b=h}else sel={r,a:h,b:h};
  draw();const nb=TL.querySelector(`button[data-r="${r}"][data-h="${h}"]`);nb&&nb.focus()});
 $('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;di=+b.dataset.i;sel=null;$$('#days button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
 draw()}
/* 커뮤니티 */
const EV=$('#evs');
if(EV){const t=new Date();const mk=(o,title,desc,tag,seat,left)=>{const d=new Date(t);d.setDate(t.getDate()+o);return{d,title,desc,tag,seat,left}};
 const L=[mk(1,'월요일 아침 커피 모임','라운지 바에서 서로 무슨 일 하는지 5분씩 나눠요.','네트워킹',30,12),mk(3,'1인 창업 세무 기초','사업자등록부터 부가세까지, 협력 세무사가 알려 줘요.','강연',40,5),mk(5,'디자인 포트폴리오 리뷰','멤버 디자이너끼리 포트폴리오를 서로 봐 줘요.','스터디',12,0),mk(8,'금요 피자 데이','한 주를 마무리하며 피자 한 조각.','네트워킹',60,28),mk(11,'노코드로 랜딩페이지 만들기','2시간 만에 내 서비스 소개 페이지를 만들어요.','워크숍',20,9),mk(15,'투자 유치 첫걸음','초기 스타트업 대표들의 경험 나눔 (가상 연사).','강연',50,22)];
 const D='일월화수목금토';let saved=[];try{saved=JSON.parse(localStorage.getItem('olEv')||'[]')}catch(e){}
 EV.innerHTML=L.map((e,i)=>`<article class="ev rv in" data-t="${e.tag}"><div class="dt"><b>${e.d.getDate()}</b><small>${e.d.getMonth()+1}월 · ${D[e.d.getDay()]}</small></div><div><span class="tg">${e.tag}</span><h3 style="display:inline">${e.title}</h3><p>${e.desc}</p></div><div><span class="seat">${e.left?'남은 자리 '+e.left+' / '+e.seat:'마감'}</span><button class="btn b-ln" type="button" data-i="${i}" aria-pressed="${saved.includes(i)}" ${e.left?'':'disabled'}>${e.left?(saved.includes(i)?'신청 완료':'참가 신청'):'마감'}</button></div></article>`).join('');
 EV.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const i=+b.dataset.i,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'신청 완료':'참가 신청';saved=on?[...saved,i]:saved.filter(x=>x!==i);try{localStorage.setItem('olEv',JSON.stringify(saved))}catch(x){}});
 $('#evf').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#evf button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.ev',EV).forEach(v=>v.hidden=!(b.dataset.t==='전체'||v.dataset.t===b.dataset.t))})}
/* 투어 신청 */
const tf=$('#tour');if(tf){const dt=$('#t-date');const t=new Date();t.setDate(t.getDate()+1);dt.min=t.toISOString().slice(0,10);dt.value=dt.min;
 const upd=()=>{const d=new Date(dt.value+'T00:00');const we=d.getDay()===0||d.getDay()===6;$$('#tslots input').forEach((x,i)=>{x.disabled=we||((d.getDate()+i)%5===0);if(x.disabled)x.checked=false});$('#wenote').hidden=!we};dt.addEventListener('change',upd);upd();
 tf.addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#t-name'),$('#t-name').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#t-tel'),/^01\d-\d{3,4}-\d{4}$/.test($('#t-tel').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#t-type'),!!$('#t-type').value,'관심 있는 공간을 골라 주세요.')].every(Boolean);
  if(!ok){$('.f.bad input,.f.bad select').focus();return}const sl=$('#tslots input:checked');if(!sl){say('시간을 골라 주세요','투어 시간을 골라 주세요. 주말은 투어가 없어요.');return}
  if(!$('#t-ok').checked){say('동의가 필요해요','투어 안내를 위해 개인정보 수집에 동의해 주세요.');return}
  const d=new Date(dt.value+'T00:00');say('투어 신청을 받았어요 (샘플)',`${d.getMonth()+1}월 ${d.getDate()}일 ${sl.value}<br>실제 사이트에서는 확인 문자와 1일 무료 이용권을 보내 드려요.`);tf.reset();dt.value=dt.min;upd()})}
