
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(t,p){const d=$('#dlg');if(!d)return;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;d.classList.add('open');window.PM&&PM.lenis&&PM.lenis.stop();setTimeout(()=>$('[data-x]',d).focus(),30)}
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}
/* 모달 (상세 보기) */
const md=$('#md');let mdBack=null;
function openMd(html){if(!md)return;mdBack=document.activeElement;$('.md-c',md).innerHTML=html;md.classList.add('open');md.setAttribute('aria-hidden','false');window.PM&&PM.lenis&&PM.lenis.stop();setTimeout(()=>$('.md-x',md).focus(),40)}
function closeMd(){if(!md)return;md.classList.remove('open');md.setAttribute('aria-hidden','true');window.PM&&PM.lenis&&PM.lenis.start();mdBack&&mdBack.focus&&mdBack.focus()}
if(md){md.addEventListener('click',e=>{if(e.target===md||e.target.closest('.md-x'))closeMd()});addEventListener('keydown',e=>{if(e.key==='Escape'&&md.classList.contains('open'))closeMd()})}
/* 탭 필터 공용: <div class="chips" data-chips="name"> <button data-v=""> */
function chips(root,cb){$$('button',root).forEach(b=>b.addEventListener('click',()=>{$$('button',root).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});cb(b.dataset.v)}))}

const ARR='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const gTag=g=>`<span class="gt-tag" style="--g:${GENRE[g].c}">${GENRE[g].ko}</span>`;
const stTag=p=>{const s=status(p);return `<span class="st st-${{'공연 중':'on','예매 중':'sale','오픈 예정':'soon','종료':'end'}[s]}">${s}</span>`};
const card=p=>`<a class="pc" href="program.html?id=${p.id}" data-cursor="VIEW"><figure><img src="img/${p.img}.webp" alt="${esc(p.t)} 대표 이미지" loading="lazy" width="900" height="1200">${stTag(p)}</figure><span class="pc-b">${gTag(p.g)}<b>${esc(p.t)}</b><i>${range(p)}</i><i>${VENUE[p.v].ko}</i></span></a>`;

/* hero slider */
if($('#hsTrack')){const H=[P[1],P[0],P[6],P[5]];let i=0,timer=null,paused=false;
 $('#hsTrack').innerHTML=H.map((p,k)=>`<a class="hs-s" href="program.html?id=${p.id}" role="group" aria-roledescription="slide" aria-label="${k+1} / ${H.length}"><figure><img src="img/${p.img}.webp" alt="" ${k<2?'fetchpriority="high"':'loading="lazy"'} width="1400" height="933"></figure><span class="hs-c"><small>${p.sub} · ${GENRE[p.g].ko}</small><b>${esc(p.t)}</b><i>${range(p)} · ${VENUE[p.v].ko}</i></span></a>`).join('');
 const per=()=>innerWidth>900?2:1;
 const go=n=>{const max=H.length-per();i=n<0?max:n>max?0:n;$('#hsTrack').style.transform=`translateX(${-i*100/per()}%)`;$('#hsNum').textContent=`${i+1} / ${max+1}`};
 const play=()=>{clearInterval(timer);if(!paused&&!matchMedia('(prefers-reduced-motion:reduce)').matches)timer=setInterval(()=>go(i+1),5000)};
 $('#hsPrev').onclick=()=>{go(i-1);play()};$('#hsNext').onclick=()=>{go(i+1);play()};
 $('#hsPause').onclick=e=>{paused=!paused;const b=e.currentTarget;b.setAttribute('aria-label',paused?'자동 넘김 시작':'자동 넘김 멈춤');b.innerHTML=paused?'<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>':'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 6v12M15 6v12"/></svg>';play()};
 let sx=null;$('.hs-view').addEventListener('pointerdown',e=>sx=e.clientX);$('.hs-view').addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50){go(i+(e.clientX<sx?1:-1));play()}sx=null});
 addEventListener('resize',()=>go(i));go(0);play();}

/* month calendar (home widget) */
function monthCells(y,m){const f=new Date(y,m,1),cells=[];for(let k=0;k<f.getDay();k++)cells.push(null);const n=new Date(y,m+1,0).getDate();for(let d=1;d<=n;d++)cells.push(new Date(y,m,d));while(cells.length%7)cells.push(null);return cells}
if($('#cal')){let y=T0.getFullYear(),m=T0.getMonth(),sel=ymd(T0);
 $('#legend').innerHTML=Object.values(GENRE).map(g=>`<li><i style="background:${g.c}"></i>${g.ko}</li>`).join('');
 const drawDay=()=>{const d=new Date(sel+'T00:00:00'),L=onDay(sel);$('#dayT').innerHTML=`<b>${d.getMonth()+1}월 ${d.getDate()}일 (${WK[d.getDay()]})</b> ${L.length?L.length+'개의 일정':'일정이 없어요'}`;
  $('#dayL').innerHTML=L.length?L.map(p=>`<li><a href="program.html?id=${p.id}&d=${sel}"><span class="dl-t">${gTag(p.g)}<b>${esc(p.t)}</b><dl><dt>장소</dt><dd>${VENUE[p.v].ko}</dd><dt>시간</dt><dd>${p.tm.join(' · ')}</dd></dl><span class="dl-go">상세보기</span></span><img src="img/${p.img}.webp" alt="" loading="lazy" width="600" height="400">${ymd(T0)===sel?'<em>Today</em>':''}</a></li>`).join(''):'<li class="none">휴관일이거나 예정된 공연이 없어요. 다른 날짜를 선택해 보세요.</li>'};
 const draw=()=>{$('#cmT').textContent=`${y} . ${String(m+1).padStart(2,'0')}`;
  $('#cal').innerHTML=WK.map((w,k)=>`<span class="cw${k===0?' sun':k===6?' sat':''}">${['SUN','MON','TUE','WED','THU','FRI','SAT'][k]}</span>`).join('')+monthCells(y,m).map(d=>{if(!d)return '<span class="cd e"></span>';const k=ymd(d),L=onDay(k);
   return `<button type="button" class="cd${k===sel?' on':''}${k===ymd(T0)?' today':''}${d.getDay()===0?' sun':''}" data-k="${k}" aria-label="${d.getMonth()+1}월 ${d.getDate()}일, 일정 ${L.length}개" aria-pressed="${k===sel}"><b>${d.getDate()}</b><span class="dots">${[...new Set(L.map(p=>p.g))].slice(0,4).map(g=>`<i style="background:${GENRE[g].c}"></i>`).join('')}</span></button>`}).join('')};
 $('#cal').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;sel=b.dataset.k;draw();drawDay()});
 $('#cmP').onclick=()=>{m--;if(m<0){m=11;y--}draw()};$('#cmN').onclick=()=>{m++;if(m>11){m=0;y++}draw()};
 draw();drawDay();}

/* home: now on sale + news */
if($('#nowT')){$('#nowT').innerHTML=P.filter(p=>status(p)!=='종료').sort((a,b)=>a.s-b.s).slice(0,8).map(card).join('')}
if($('#nvList')){const draw=c=>{$('#nvList').innerHTML=NEWS.filter(n=>n.c===c||(c==='공지'&&n.c!=='대관')).slice(0,4).map(n=>`<li><a href="news.html?id=${n.id}"><span>[${n.c}] ${esc(n.t)}</span><time>${n.date}</time></a></li>`).join('')};
 const tabs=$$('#nvTabs button'),pick=b=>{tabs.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});$('#nvPanel').setAttribute('aria-labelledby',b.id);draw(b.dataset.c)};
 tabs.forEach((b,i)=>{b.onclick=()=>pick(b);b.onkeydown=e=>{const n={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];if(n===undefined)return;e.preventDefault();pick(tabs[n]);tabs[n].focus()}});draw('공지')}

/* performances list */
if($('#pGrid')){const qs=new URLSearchParams(location.search);let g=qs.get('g')||'',v='',st='',q='';
 $('#gChips').innerHTML=`<button type="button" data-v="" class="${g?'':'on'}" aria-pressed="${!g}">전체</button>`+Object.entries(GENRE).map(([k,x])=>`<button type="button" data-v="${k}" class="${g===k?'on':''}" aria-pressed="${g===k}"><i style="background:${x.c}"></i>${x.ko}</button>`).join('');
 $('#vSel').innerHTML+=Object.entries(VENUE).map(([k,x])=>`<option value="${k}">${x.ko}</option>`).join('');
 const draw=()=>{const L=P.filter(p=>status(p)!=='종료'&&(!g||p.g===g)&&(!v||p.v===v)&&(!st||status(p)===st)&&(!q||(p.t+p.who+p.sub).includes(q))).sort((a,b)=>a.s-b.s);
  $('#pGrid').innerHTML=L.map(card).join('');$('#pCnt').innerHTML=`총 <b>${L.length}</b>개의 공연 · 전시`;$('#pEmpty').hidden=L.length>0};
 chips($('#gChips'),x=>{g=x;draw()});$('#vSel').onchange=e=>{v=e.target.value;draw()};$('#sSel').onchange=e=>{st=e.target.value;draw()};$('#pQ').oninput=e=>{q=e.target.value.trim();draw()};draw();}

/* program detail + booking */
if($('#pd')){const qs=new URLSearchParams(location.search);const p=P.find(x=>x.id===+qs.get('id'))||P[0];document.title=p.t+' | 아르코브 아트센터 (PROFESSIONAL 샘플)';
 const future=p.days.filter(d=>d>=T0);let day=qs.get('d')&&future.some(d=>ymd(d)===qs.get('d'))?qs.get('d'):(future[0]?ymd(future[0]):''),time='',qty=2,seats=[];
 const free=p.g==='exhibit';
 $('#pd').innerHTML=`<p class="crumb"><a href="index.html">홈</a><span>›</span><a href="performances.html">공연 · 전시</a><span>›</span><span>${GENRE[p.g].ko}</span></p>
 <div class="pd-g"><figure class="pd-img"><img src="img/${p.img}.webp" alt="${esc(p.t)} 대표 이미지" width="900" height="1200">${stTag(p)}</figure>
 <div class="pd-i"><p class="pd-sub">${gTag(p.g)}<span>${p.sub}</span></p><h1>${esc(p.t)}</h1>
  <dl class="pd-dl"><dt>기간</dt><dd>${range(p)}</dd><dt>장소</dt><dd>${VENUE[p.v].ko}</dd><dt>시간</dt><dd>${p.tm.join(' · ')}</dd><dt>관람 연령</dt><dd>${p.age}</dd><dt>소요 시간</dt><dd>약 ${p.rt}분</dd><dt>출연</dt><dd>${p.who}</dd><dt>가격</dt><dd>${p.pr.map(([k,w])=>`${k} ${won(w)}`).join(' · ')}</dd></dl>
  <div class="bk"><h2>예매하기</h2>${future.length?`
   <p class="bk-l">날짜</p><div class="bk-days" id="bkDays">${future.slice(0,10).map(d=>`<button type="button" data-d="${ymd(d)}" aria-pressed="false"><small>${WK[d.getDay()]}</small><b>${d.getDate()}</b><i>${d.getMonth()+1}월</i></button>`).join('')}</div>
   <p class="bk-l">회차</p><div class="bk-times" id="bkTimes">${p.tm.map((t,k)=>`<button type="button" data-t="${t}" aria-pressed="false">${k+1}회 ${t}</button>`).join('')}</div>
   <div class="bk-q"><p class="bk-l">매수</p><div class="stp"><button type="button" id="qM" aria-label="한 매 줄이기">−</button><output id="qO">2</output><button type="button" id="qP" aria-label="한 매 늘리기">+</button></div></div>
   <button class="btn b-y bk-go" type="button" id="bkGo">${free?'관람 예약하기':'좌석 선택하기'} ${ARR}</button><p class="bk-n" id="bkN"></p>`:'<p class="bk-l">예매 가능한 일정이 없어요.</p>'}</div>
 </div></div>
 <div class="pd-tabs" role="tablist"><button role="tab" class="on" aria-selected="true" data-t="0">작품 소개</button><button role="tab" aria-selected="false" data-t="1">출연 · 제작</button><button role="tab" aria-selected="false" data-t="2">관람 안내</button></div>
 <div class="pd-tp" id="pdTp"></div>`;
 const TP=[`<p class="pd-lead">${esc(p.d)}</p><p>이 공연 소개는 샘플 사이트를 위해 만든 가상의 내용입니다. 실제 사이트에서는 시놉시스, 프로그램, 영상과 사진을 함께 담을 수 있습니다.</p>`,
  `<dl class="pd-dl"><dt>출연</dt><dd>${p.who}</dd><dt>주최</dt><dd>아르코브 아트센터 (가상)</dd><dt>문의</dt><dd>02-000-0000 (예시)</dd></dl>`,
  `<ul class="svc"><li>공연 시작 20분 전부터 입장할 수 있어요.</li><li>공연 시작 후에는 지정된 시간에만 입장할 수 있어요.</li><li>${VENUE[p.v].ko} 휠체어석은 전화로 예매해 주세요. (예시)</li></ul>`];
 const tp=n=>{$$('.pd-tabs button').forEach(b=>{const on=+b.dataset.t===n;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});$('#pdTp').innerHTML=TP[n]};
 $$('.pd-tabs button').forEach(b=>b.onclick=()=>tp(+b.dataset.t));tp(0);
 $('#relG').innerHTML=P.filter(x=>x.id!==p.id&&status(x)!=='종료').sort((a,b)=>(a.g===p.g?-1:0)-(b.g===p.g?-1:0)).slice(0,3).map(card).join('');
 if(future.length){
  const sync=()=>{$$('#bkDays button').forEach(b=>{const on=b.dataset.d===day;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$$('#bkTimes button').forEach(b=>{const on=b.dataset.t===time;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('#qO').textContent=qty;
   $('#bkN').textContent=day?`${day.slice(5).replace('-','월 ')}일 ${time||'(회차 선택)'} · ${qty}매`:''};
  $('#bkDays').onclick=e=>{const b=e.target.closest('button');if(b){day=b.dataset.d;sync()}};$('#bkTimes').onclick=e=>{const b=e.target.closest('button');if(b){time=b.dataset.t;sync()}};
  $('#qM').onclick=()=>{qty=Math.max(1,qty-1);sync()};$('#qP').onclick=()=>{qty=Math.min(4,qty+1);sync()};
  if(p.tm.length===1)time=p.tm[0];sync();
  /* seat map */
  const sm=$('#seatMd');const ROWS='ABCDEFGHIJ'.split(''),COLS=16;
  const grade=r=>{const n=p.pr.length,k=ROWS.indexOf(r);return p.pr[Math.min(n-1,Math.floor(k/(ROWS.length/n)))]};
  const sold=(r,c)=>{let h=0;for(const ch of day+time+r+c)h=(h*33+ch.charCodeAt(0))%1009;return h%5===0};
  const GC=['#6b4cf0','#f2467f','#00a47c','#ff7a00'];
  const openSeat=()=>{seats=[];$('#seatS').textContent=`${esc(p.t)} · ${day} ${time} · ${qty}매 선택`;
   $('#seatMap').innerHTML=ROWS.map(r=>`<div class="sr-row"><span class="rl">${r}</span>${Array.from({length:COLS},(_,c)=>{const g=grade(r),gi=p.pr.indexOf(g),s=sold(r,c+1);return `${c===4||c===12?'<i class="aisle"></i>':''}<button type="button" class="st-b" data-s="${r}${c+1}" data-g="${gi}" style="--sc:${GC[gi]}" ${s?'disabled aria-label="'+r+'열 '+(c+1)+'번 판매 완료"':'aria-label="'+r+'열 '+(c+1)+'번 '+g[0]+'석 '+won(g[1])+'"'} aria-pressed="false"></button>`}).join('')}<span class="rl">${r}</span></div>`).join('');
   $('#seatLg').innerHTML=p.pr.map(([k,w],gi)=>`<li><i style="background:${GC[gi]}"></i>${k}석 ${won(w)}</li>`).join('')+'<li><i class="x"></i>판매 완료</li>';
   seatSum();sm.classList.add('open');sm.setAttribute('aria-hidden','false');window.PM&&PM.lenis&&PM.lenis.stop();setTimeout(()=>$('.md-x',sm).focus(),40)};
  const closeSeat=()=>{sm.classList.remove('open');sm.setAttribute('aria-hidden','true');window.PM&&PM.lenis&&PM.lenis.start();$('#bkGo').focus()};
  const seatSum=()=>{const tot=seats.reduce((a,s)=>a+p.pr[+$(`[data-s="${s}"]`).dataset.g][1],0);$('#seatPick').textContent=seats.length?`${seats.join(', ')} (${seats.length}/${qty})`:'좌석을 선택해 주세요';$('#seatSum').textContent=won(tot)||'0원';$('#seatOk').disabled=seats.length!==qty;return tot};
  $('#seatMap').addEventListener('click',e=>{const b=e.target.closest('.st-b');if(!b||b.disabled)return;const s=b.dataset.s;if(seats.includes(s)){seats=seats.filter(x=>x!==s)}else{if(seats.length>=qty)seats.shift();seats.push(s)}$$('.st-b',sm).forEach(x=>{const on=seats.includes(x.dataset.s);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});seatSum()});
  sm.addEventListener('click',e=>{if(e.target===sm||e.target.closest('.md-x'))closeSeat()});addEventListener('keydown',e=>{if(e.key==='Escape'&&sm.classList.contains('open'))closeSeat()});
  $('#seatOk').onclick=()=>{const tot=seatSum();closeSeat();say('예매가 완료되었어요 (샘플)',`<b>${esc(p.t)}</b><br>${day} ${time} · 좌석 ${seats.join(', ')}<br>결제 예정 금액 <b>${won(tot)}</b><br>샘플 사이트라 실제로 예매 · 결제되지 않아요.`)};
  $('#bkGo').onclick=()=>{if(!day||!time){$('#bkN').textContent='날짜와 회차를 먼저 선택해 주세요.';$('#bkN').classList.add('bad');return}$('#bkN').classList.remove('bad');
   if(free){say('관람 예약 완료 (샘플)',`<b>${esc(p.t)}</b><br>${day} · ${qty}명 · 예상 금액 ${won(p.pr[0][1]*qty)}<br>샘플 사이트라 실제로 예약되지 않아요.`);return}openSeat()};
 }}

/* big calendar */
if($('#bc')){let y=T0.getFullYear(),m=T0.getMonth(),off=new Set();
 $('#bcG').innerHTML=Object.entries(GENRE).map(([k,g])=>`<button type="button" class="on" data-g="${k}" aria-pressed="true"><i style="background:${g.c}"></i>${g.ko}</button>`).join('');
 $('#bcG').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.g;off.has(k)?off.delete(k):off.add(k);b.classList.toggle('on',!off.has(k));b.setAttribute('aria-pressed',!off.has(k));draw()};
 const draw=()=>{$('#bcT').textContent=`${y}년 ${m+1}월`;const cells=monthCells(y,m);
  $('#bc').innerHTML=WK.map((w,k)=>`<span class="bw${k===0?' sun':k===6?' sat':''}">${w}</span>`).join('')+cells.map(d=>{if(!d)return '<div class="bd e"></div>';const k=ymd(d),L=onDay(k).filter(p=>!off.has(p.g));
   return `<div class="bd${k===ymd(T0)?' today':''}${d.getDay()===0?' sun':''}"><b>${d.getDate()}</b>${L.slice(0,3).map(p=>`<a href="program.html?id=${p.id}&d=${k}" style="--g:${GENRE[p.g].c}">${esc(p.t)}</a>`).join('')}${L.length>3?`<span class="more-n">+${L.length-3}</span>`:''}</div>`}).join('');
  $('#bcList').innerHTML=cells.filter(d=>d&&d>=T0).map(d=>{const k=ymd(d),L=onDay(k).filter(p=>!off.has(p.g));return L.length?`<div class="bl-d${k===ymd(T0)?' today':''}"><p>${d.getMonth()+1}.${d.getDate()} (${WK[d.getDay()]})</p><ul>${L.map(p=>`<li><a href="program.html?id=${p.id}&d=${k}">${gTag(p.g)}<b>${esc(p.t)}</b><i>${VENUE[p.v].ko} · ${p.tm.join(' · ')}</i></a></li>`).join('')}</ul></div>`:''}).join('')};
 $('#bcP').onclick=()=>{m--;if(m<0){m=11;y--}draw()};$('#bcN').onclick=()=>{m++;if(m>11){m=0;y++}draw()};$('#bcToday').onclick=()=>{y=T0.getFullYear();m=T0.getMonth();draw()};draw();}

/* venues */
if($('#vnTabs')){const K=Object.keys(VENUE);
 $('#vnTabs').innerHTML=K.map(k=>`<button role="tab" id="vt-${k}" data-v="${k}" aria-selected="false"><b>${VENUE[k].ko}</b><i>${VENUE[k].en}</i></button>`).join('');
 const seatSvg=k=>{if(k==='gallery')return '<svg viewBox="0 0 400 220" aria-hidden="true"><rect x="20" y="20" width="220" height="180" fill="none" stroke="#111" stroke-width="3"/><rect x="250" y="20" width="130" height="120" fill="none" stroke="#111" stroke-width="3"/><text x="105" y="115" font-size="16" font-weight="700">전시실 A</text><text x="285" y="85" font-size="16" font-weight="700">전시실 B</text><path d="M240 160h20" stroke="#ffd800" stroke-width="10"/></svg>';
  const rows=k==='blackbox'?6:k==='concert'?9:11;let s='<svg viewBox="0 0 400 260" aria-hidden="true"><rect x="110" y="14" width="180" height="26" fill="#111"/><text x="200" y="32" fill="#ffd800" font-size="12" font-weight="800" text-anchor="middle">STAGE</text>';
  for(let r=0;r<rows;r++){const w=150+r*16,n=Math.round(w/14);for(let c=0;c<n;c++){const x=200-w/2+c*(w/n)+4;s+=`<rect x="${x.toFixed(1)}" y="${58+r*17}" width="9" height="11" rx="2" fill="${r<rows*.35?'#6b4cf0':r<rows*.7?'#f2467f':'#00a47c'}"/>`}}return s+'</svg>'};
 const show=(k,push)=>{k=VENUE[k]?k:K[0];const v=VENUE[k];$$('#vnTabs button').forEach(b=>{const on=b.dataset.v===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $('#vnPanel').setAttribute('aria-labelledby','vt-'+k);
  $('#vnPanel').innerHTML=`<div class="vn-top"><figure><img src="${v.img}" alt="${v.ko} 내부" width="1400" height="933"></figure><div><p class="eyebrow">${v.en}</p><h2>${v.ko}</h2><p class="vn-sum">${v.sum}</p><dl class="pd-dl">${v.spec.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></div>
  <div class="vn-b"><div id="seat"><h3>${k==='gallery'?'전시실 배치도':'좌석 배치도'} <small>(예시)</small></h3><div class="vn-map">${seatSvg(k)}</div></div>
  <div><h3>이 공간의 공연 · 전시</h3><div class="vn-l">${P.filter(p=>p.v===k&&status(p)!=='종료').map(p=>`<a href="program.html?id=${p.id}">${gTag(p.g)}<b>${esc(p.t)}</b><i>${range(p)}</i></a>`).join('')||'<p>예정된 일정이 없어요.</p>'}</div></div></div>`;
  if(push)history.replaceState(null,'','#'+k)};
 $('#vnTabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.v,true)};
 $('#vnTabs').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=$$('#vnTabs button'),i=bs.findIndex(b=>b.classList.contains('on'));const n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];show(n.dataset.v,true);n.focus()});
 show(location.hash==='#seat'?K[0]:location.hash.slice(1));if(location.hash==='#seat')setTimeout(()=>$('#seat').scrollIntoView({block:'center'}),400);}

/* membership join */
if($('[data-tier]')){document.addEventListener('click',e=>{const b=e.target.closest('[data-tier]');if(!b)return;const t=b.dataset.tier;
 openMd(`<form class="join" id="jF" novalidate><p class="eyebrow">Membership</p><h2>${t} 멤버십 가입</h2><p class="disc">샘플 사이트라 실제로 가입되지 않아요.</p>
 <div class="f"><label for="jN">이름</label><input id="jN" autocomplete="name"></div><div class="f"><label for="jP">연락처</label><input id="jP" data-tel inputmode="numeric" placeholder="010-0000-0000"></div>
 <label class="agree"><input type="checkbox" id="jA"><span>[필수] 이용약관과 개인정보 수집 · 이용에 동의합니다. (샘플)</span></label><button class="btn b-ink" type="submit">가입 신청 ${ARR}</button></form>`);
 const f=$('#jF');$('#jP').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,11);e.target.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)});
 f.onsubmit=ev=>{ev.preventDefault();let ok=vField($('#jN'),$('#jN').value.trim().length>=2,'이름을 입력해 주세요.');ok=vField($('#jP'),/^01\d-\d{3,4}-\d{4}$/.test($('#jP').value),'연락처를 확인해 주세요.')&&ok;const a=$('#jA').checked;$('.agree',f).classList.toggle('bad',!a);if(!ok||!a)return;closeMd();say('가입 신청 완료 (샘플)',`${esc($('#jN').value)}님, <b>${t}</b> 멤버십 가입 신청이 접수되었어요.<br>샘플 사이트라 실제로 가입되지 않아요.`)}})}

/* news board */
if($('#nList')){const qs=new URLSearchParams(location.search);let c=qs.get('c')||'',q='',pg=1;const per=8;
 if(c)$$('#nChips button').forEach(b=>{const on=b.dataset.v===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const view=n=>openMd(`<article class="nv-d"><p class="eyebrow">${n.c}</p><h2>${esc(n.t)}</h2><p class="nv-m">${n.date} · 아르코브 아트센터</p><p>${esc(n.b)}</p><p class="disc">※ 샘플 게시물입니다.</p></article>`);
 const draw=()=>{const L=NEWS.filter(n=>(!c||n.c===c)&&(!q||(n.t+n.b).includes(q)));const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#nList').innerHTML=L.slice((pg-1)*per,pg*per).map((n,k)=>`<tr><td>${L.length-((pg-1)*per+k)}</td><td><span class="nc nc-${n.c}">${n.c}</span></td><td class="tt"><button type="button" data-n="${n.id}">${esc(n.t)}</button></td><td>${n.date}</td></tr>`).join('');
  $('#nEmpty').hidden=L.length>0;$('#nPager').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button type="button" class="${i+1===pg?'on':''}" data-pg="${i+1}" aria-label="${i+1}페이지">${i+1}</button>`).join(''):''};
 chips($('#nChips'),v=>{c=v;pg=1;draw()});$('#nQ').oninput=e=>{q=e.target.value.trim();pg=1;draw()};
 $('#nPager').onclick=e=>{const b=e.target.closest('[data-pg]');if(b){pg=+b.dataset.pg;draw()}};
 $('#nList').onclick=e=>{const b=e.target.closest('[data-n]');if(b)view(NEWS.find(n=>n.id===+b.dataset.n))};
 draw();const id=+qs.get('id');if(id)setTimeout(()=>view(NEWS.find(n=>n.id===id)),300);}

/* parking calculator */
if($('#park')){const calc=()=>{const h=+$('#pkH').value,v=$('#pkV').checked;$('#pkO').textContent=h+'시간';const fee=v?(h<=3?3000:3000+(h-3)*2000):h*3000;$('#pkS').textContent=fee.toLocaleString('ko-KR')+'원'};$('#pkH').oninput=calc;$('#pkV').onchange=calc;calc()}
