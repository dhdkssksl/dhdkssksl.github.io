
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

/* 작업 기록 (예시) */
const WORKS=[['m4','입주청소','32평 아파트 입주청소','32평',4,'5시간',['주방 후드 분해','창틀 · 레일','욕실 2곳 줄눈']],
 ['m12','이사','투룸 포장이사','18평',3,'6시간',['가구 분해 · 조립','냉장고 정리','박스 30개']],
 ['m8','입주청소','신축 빌라 입주청소','24평',3,'4시간',['공사 분진 제거','새집 냄새 환기','싱크대 내부']],
 ['m11','에어컨','벽걸이 2대 · 스탠드 1대','—',1,'3시간',['완전 분해 세척','곰팡이 제거','배수 점검']],
 ['m9','정리수납','신혼집 정리수납','28평',2,'7시간',['옷장 · 드레스룸','주방 수납','라벨링']],
 ['m10','이사','원룸 반포장 이사','8평',2,'3시간',['짐 포장','엘리베이터 없음 4층','당일 청소 연계']],
 ['m13','정리수납','안방 · 아이방 정리','34평',3,'8시간',['계절 옷 정리','장난감 분류','버릴 물건 수거']],
 ['m7','입주청소','오피스텔 이사청소','12평',2,'3시간',['베란다 물청소','에어컨 필터','현관 신발장']],
 ['m6','에어컨','시스템 에어컨 4대','—',2,'4시간',['천장형 분해','송풍팬 세척','작동 확인']]];
const wg=$('#wg');
if(wg){const lim=+wg.dataset.limit||99;wg.innerHTML=WORKS.slice(0,lim).map((w,i)=>`<button type="button" class="wc" data-i="${i}" data-c="${w[1]}"><span class="im"><img src="img/${w[0]}.webp" alt="" loading="lazy" width="1200" height="800"><span class="bd">${w[1]}</span></span><span class="tx"><b>${w[2]}</b><span class="meta"><span>${w[3]}</span><span>작업자 ${w[4]}명</span><span>${w[5]}</span></span></span></button>`).join('');
 const wd=$('#wdlg');let back;
 wg.addEventListener('click',e=>{const b=e.target.closest('.wc');if(!b||!wd)return;back=b;const w=WORKS[b.dataset.i];
  $('.in',wd).innerHTML=`<div class="im"><img src="img/${w[0]}.webp" alt="${w[2]} 작업 후 사진 (예시)"></div><div class="tx"><button class="x" type="button" aria-label="닫기">${'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button><span class="stp">${w[1]} · 작업 기록 예시</span><h3 id="wdt">${w[2]}</h3><ul>${w[6].map(t=>`<li>${'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}${t}</li>`).join('')}</ul><p class="note">${w[3]!=='—'?w[3]+' · ':''}작업자 ${w[4]}명 · ${w[5]} 소요</p><a class="btn b-ac" href="quote.html?s=${({'입주청소':'clean','이사':'move','에어컨':'ac','정리수납':'org'})[w[1]]}">비슷한 작업 견적 받기</a></div>`;
  wd.classList.add('on');$('.x',wd).focus()});
 if(wd){const cl=()=>{wd.classList.remove('on');back&&back.focus()};wd.addEventListener('click',e=>{if(e.target===wd||e.target.closest('.x'))cl()});addEventListener('keydown',e=>{if(e.key==='Escape'&&wd.classList.contains('on'))cl()})}
 const wf=$('#wf');if(wf)wf.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',wf).forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.wc',wg).forEach(c=>{c.hidden=!(b.dataset.c==='전체'||c.dataset.c===b.dataset.c);c.classList.add('in')})})}
/* 서비스 탭 하이라이트 */
const tabs=$('.tabs');if(tabs&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('a',tabs).forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});$$('.svb').forEach(s=>io.observe(s))}
/* 견적 마법사 */
const QZ=$('#qz');
if(QZ){
 const SV={move:['포장이사','truck'],clean:['입주 · 이사청소','spark'],ac:['에어컨 청소','fan'],org:['정리수납','box']};
 const S=Object.assign({s:'move',size:20,room:'투룸',ev:'있음',floor:'1~5층',from:'',to:'',date:null,units:2,opts:[]},(()=>{try{return JSON.parse(sessionStorage.getItem('bjQuote')||'{}')}catch(e){return{}}})());
 const qs=new URLSearchParams(location.search).get('s');if(qs&&SV[qs])S.s=qs;
 let step=0;const N=4;
 const save=()=>{try{sessionStorage.setItem('bjQuote',JSON.stringify(S))}catch(e){}};
 const OPT={move:[['pack','짐 포장 · 정리까지',150000],['clean','이사 후 청소 연계',100000],['store','짐 보관 (1주)',120000]],clean:[['newhouse','새집 냄새 제거',50000],['window','외부 유리창',60000],['coat','바닥 코팅',150000]],ac:[['anti','항균 코팅',10000],['out','실외기 세척',20000]],org:[['dump','버릴 물건 수거',50000],['label','라벨 스티커',20000]]};
 const ROOMS=['원룸','투룸','쓰리룸 이상'],FLOORS=['1~5층','6~15층','16층 이상'],AREA=['강남 · 서초','마포 · 서대문','송파 · 강동','성남 · 분당','고양 · 일산','기타 지역'];
 const radio=(n,v,cur,lab,sub,icn)=>`<label class="op"><input type="radio" name="${n}" value="${v}" ${v==cur?'checked':''}><span>${icn||''}<span>${lab}${sub?`<small>${sub}</small>`:''}</span></span></label>`;
 const ICS={truck:`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>`,spark:`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>`,fan:`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 16c0 2 1 3 2 3M12 16v4M17 16c0 2-1 3-2 3M6 9h12"/></svg>`,box:`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>`};
 function price(){let lo=0,hi=0;const sz=S.size;
  if(S.s==='move'){lo=sz*38000+(S.room==='쓰리룸 이상'?200000:0);hi=lo*1.25}
  else if(S.s==='clean'){lo=sz*13000;hi=sz*16000}
  else if(S.s==='ac'){lo=S.units*90000;hi=S.units*120000}
  else{lo=sz*15000;hi=sz*20000}
  if(S.s!=='ac'&&S.ev==='없음'){const add=S.floor==='1~5층'?50000:150000;lo+=add;hi+=add}
  if(S.date){const d=new Date(S.date);if(d.getDay()===0||d.getDay()===6){lo*=1.1;hi*=1.1}}
  const o=OPT[S.s].filter(x=>S.opts.includes(x[0])).reduce((a,x)=>a+x[2],0);lo+=o;hi+=o;
  const r=n=>Math.round(n/10000)*10000;return[r(lo),r(hi)]}
 function cal(){const t=new Date();t.setHours(0,0,0,0);const start=new Date(t);start.setDate(t.getDate()+2);
  const days=[];for(let i=0;i<28;i++){const d=new Date(start);d.setDate(start.getDate()+i);days.push(d)}
  const busy=d=>(d.getDate()*7+d.getMonth())%9===0, pop=d=>d.getDay()===6||d.getDate()>=28;
  return `<div class="cal" role="group" aria-label="작업 날짜">${'일월화수목금토'.split('').map(w=>`<span class="wd" aria-hidden="true">${w}</span>`).join('')}${'<span></span>'.repeat(start.getDay())}${days.map(d=>{const iso=d.toISOString().slice(0,10);const b=busy(d);return `<button type="button" data-d="${iso}" ${b?'disabled':''} aria-pressed="${S.date===iso}"><span class="sr">${d.getMonth()+1}월 </span>${d.getDate()}<span class="sr">일</span>${b?'<small>마감</small>':pop(d)?'<small>인기</small>':''}</button>`}).join('')}</div><p class="note">빨간 표시는 예약이 많은 날이에요. 주말은 10% 할증돼요. (예시)</p>`}
 function render(){const sv=S.s;let h='';
  if(step===0)h=`<span class="stp">1 / ${N}</span><h2 id="qh">어떤 서비스가 필요하세요?</h2><div class="opts">${Object.entries(SV).map(([k,v])=>radio('s',k,S.s,v[0],({move:'가구 분해부터 정리까지',clean:'이사 전후 빈집 청소',ac:'분해 세척 · 곰팡이 제거',org:'옷장 · 주방 수납 정리'})[k],ICS[v[1]])).join('')}</div>`;
  if(step===1)h=`<span class="stp">2 / ${N}</span><h2 id="qh">집 정보를 알려 주세요</h2>`+(sv==='ac'?`<div class="grp"><label class="gl" for="units">에어컨 대수</label><div class="rng"><input type="range" id="units" min="1" max="8" value="${S.units}"><output for="units" id="uo">${S.units}대</output></div></div>`:`<div class="grp"><label class="gl" for="size">집 크기 (공급 평수)</label><div class="rng"><input type="range" id="size" min="5" max="60" value="${S.size}"><output for="size" id="so">${S.size}평</output></div></div><div class="grp"><p id="rl">집 구조</p><div class="opts c3" role="radiogroup" aria-labelledby="rl">${ROOMS.map(r=>radio('room',r,S.room,r)).join('')}</div></div><div class="grp"><p id="el">엘리베이터</p><div class="opts" role="radiogroup" aria-labelledby="el">${['있음','없음'].map(r=>radio('ev',r,S.ev,r)).join('')}</div></div><div class="grp"><p id="fl">층수</p><div class="opts c3" role="radiogroup" aria-labelledby="fl">${FLOORS.map(r=>radio('floor',r,S.floor,r)).join('')}</div></div>`)+(sv==='move'?`<div class="opts"><div class="f"><label for="from">출발 지역</label><select id="from"><option value="">선택</option>${AREA.map(a=>`<option ${a===S.from?'selected':''}>${a}</option>`).join('')}</select></div><div class="f"><label for="to">도착 지역</label><select id="to"><option value="">선택</option>${AREA.map(a=>`<option ${a===S.to?'selected':''}>${a}</option>`).join('')}</select></div></div>`:'');
  if(step===2)h=`<span class="stp">3 / ${N}</span><h2 id="qh">언제 작업할까요?</h2>${cal()}<div class="grp" style="margin-top:24px"><p>추가 옵션 <span style="color:var(--mut);font-weight:500">(선택)</span></p><div class="opts">${OPT[sv].map(o=>`<label class="op"><input type="checkbox" name="opt" value="${o[0]}" ${S.opts.includes(o[0])?'checked':''}><span><span>${o[1]}<small>+${won(o[2])}원</small></span></span></label>`).join('')}</div></div>`;
  if(step===3)h=`<span class="stp">4 / ${N}</span><h2 id="qh">견적을 받을 연락처</h2><div class="grp f"><label for="q-name">이름</label><input id="q-name" autocomplete="name"></div><div class="grp f"><label for="q-tel">휴대폰 번호</label><input id="q-tel" type="tel" inputmode="numeric" data-tel autocomplete="tel" placeholder="010-0000-0000"></div><div class="grp f"><label for="q-memo">요청 사항 <span style="color:var(--mut);font-weight:500">(선택)</span></label><textarea id="q-memo" placeholder="예: 피아노 있어요, 반려동물이 있어요"></textarea></div><label class="agree"><input type="checkbox" id="q-ok">견적 안내를 위해 이름 · 휴대폰 번호를 받는 데 동의해요. (견적 후 3개월 뒤 파기)</label>`;
  if(step===4){const[lo,hi]=price();h=`<div class="done"><div class="ok"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2 id="qh">견적 요청을 받았어요 (샘플)</h2><p class="sd">실제 사이트에서는 30분 안에 담당 매니저가 방문 · 사진 견적 일정을 문자로 안내해요. 샘플이라 실제로 접수되지 않았어요.</p><p style="font:800 28px Inter,'Pretendard Variable';color:var(--ac);margin:18px 0">${won(lo)} ~ ${won(hi)}원</p><a class="btn b-ln" href="index.html">처음으로</a></div>`}
  $('#qbody').innerHTML=h;$$('.prog i').forEach((x,i)=>x.classList.toggle('on',i<=Math.min(step,N-1)));
  $('#qprev').hidden=step===0||step===4;$('#qnext').hidden=step===4;$('#qnext').textContent=step===3?'견적 요청하기':'다음';
  $$('#qbody input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
  sum();save()}
 function sum(){const[lo,hi]=price();const d=S.date?new Date(S.date):null;
  $('#sumy').innerHTML=`<h3>내 견적 요약</h3><dl><div><dt>서비스</dt><dd>${SV[S.s][0]}</dd></div>${S.s==='ac'?`<div><dt>대수</dt><dd>${S.units}대</dd></div>`:`<div><dt>집</dt><dd>${S.size}평 · ${S.room}</dd></div><div><dt>엘리베이터</dt><dd>${S.ev}${S.ev==='없음'?' · '+S.floor:''}</dd></div>`}${S.s==='move'&&(S.from||S.to)?`<div><dt>지역</dt><dd>${S.from||'?'} → ${S.to||'?'}</dd></div>`:''}<div><dt>날짜</dt><dd>${d?`${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`:'미정'}</dd></div>${S.opts.length?`<div><dt>옵션</dt><dd>${OPT[S.s].filter(x=>S.opts.includes(x[0])).map(x=>x[1]).join(', ')}</dd></div>`:''}</dl><div class="tot"><small>예상 금액 (VAT 포함 · 예시)</small><b aria-live="polite">${won(lo)} ~ ${won(hi)}원</b><small>방문 · 사진 확인 후 확정돼요. 확정 후 추가 요금은 없어요.</small></div>`}
 QZ.addEventListener('change',e=>{const t=e.target;if(t.name==='s'){S.s=t.value;S.opts=[]}else if(['room','ev','floor'].includes(t.name))S[t.name]=t.value;else if(t.name==='opt')S.opts=$$('[name=opt]:checked').map(x=>x.value);else if(t.id==='from'||t.id==='to')S[t.id]=t.value;sum();save()});
 QZ.addEventListener('input',e=>{if(e.target.id==='size'){S.size=+e.target.value;$('#so').textContent=S.size+'평';sum()}if(e.target.id==='units'){S.units=+e.target.value;$('#uo').textContent=S.units+'대';sum()}});
 QZ.addEventListener('click',e=>{const b=e.target.closest('.cal button:not(:disabled)');if(!b)return;S.date=b.dataset.d;$$('.cal button').forEach(x=>x.setAttribute('aria-pressed',x===b));sum();save()});
 const go=n=>{step=n;render();$('#qh').setAttribute('tabindex','-1');$('#qh').focus({preventScroll:true});QZ.scrollIntoView({block:'start',behavior:'smooth'})};
 $('#qprev').onclick=()=>go(step-1);
 $('#qnext').onclick=()=>{
  if(step===1&&S.s==='move'&&(!S.from||!S.to)){say('지역을 골라 주세요','출발 지역과 도착 지역을 골라 주세요.');return}
  if(step===2&&!S.date){say('날짜를 골라 주세요','달력에서 작업 날짜를 골라 주세요.');return}
  if(step===3){const ok=[vField($('#q-name'),$('#q-name').value.trim().length>=2,'이름을 2자 이상 적어 주세요.'),vField($('#q-tel'),/^01\d-\d{3,4}-\d{4}$/.test($('#q-tel').value),'010-0000-0000 형식으로 적어 주세요.')].every(Boolean);if(!ok){$('.f.bad input').focus();return}if(!$('#q-ok').checked){say('동의가 필요해요','견적 안내를 위해 개인정보 수집에 동의해 주세요.');return}try{sessionStorage.removeItem('bjQuote')}catch(e){}}
  go(step+1)};
 render()}
