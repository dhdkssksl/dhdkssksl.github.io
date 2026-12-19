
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
const aTag=a=>`<span class="atag" style="--c:${AREA[a].c}">${AREA[a].ko}</span>`;
const aIc=(a,cls='')=>`<span class="aic ${cls}" style="--c:${AREA[a].c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AREA[a].ic}</svg></span>`;
const stBar=st=>`<span class="sbar" style="--w:${(st+1)*20}%"><i></i></span>`;
const pipeMd=p=>`<div class="pmd"><p class="eyebrow">${AREA[p.a].en}</p><h2>${p.id}</h2><p class="pmd-s">${p.d}</p><dl><dt>치료 영역</dt><dd>${AREA[p.a].ko}</dd><dt>적응증</dt><dd>${p.ind}</dd><dt>모달리티</dt><dd>${p.mod}</dd><dt>표적</dt><dd>${p.tgt}</dd><dt>개발 단계</dt><dd>${STAGES[p.st]}</dd><dt>개발 형태</dt><dd>${p.part}</dd></dl>
 <ol class="pmd-st">${STAGES.map((s,i)=>`<li class="${i<p.st?'done':i===p.st?'now':''}"><i></i><span>${s}</span></li>`).join('')}</ol><p class="disc">※ 가상의 후보물질이며 실제 의약품 · 임상 정보가 아닙니다.</p><a class="btn b-ac" href="contact.html">공동 연구 문의 ${ARR}</a></div>`;
const resItem=r=>`<li><button type="button" class="ri" data-r="${r.id}"><span class="ri-top"><span class="rty rty-${r.ty}">${r.ty}</span>${aTag(r.a)}<time>${r.date}</time></span><b>${esc(r.t)}</b><span class="ri-j">${esc(r.j)}</span></button><span class="ri-tags">${r.tags.map(t=>`<a href="research.html?tag=${encodeURIComponent(t)}">#${t}</a>`).join('')}</span></li>`;
const resMd=r=>`<div class="pmd"><p class="eyebrow">${r.ty} · ${AREA[r.a].en}</p><h2 class="rh">${esc(r.t)}</h2><p class="pmd-s">${esc(r.s)}</p><dl><dt>출처</dt><dd>${esc(r.j)}</dd><dt>날짜</dt><dd>${r.date}</dd><dt>키워드</dt><dd>${r.tags.map(t=>'#'+t).join(' ')}</dd></dl><p class="disc">※ 샘플용 가상 연구 성과입니다.</p></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&$('#md'))openMd(resMd(RES.find(r=>r.id===+b.dataset.r)));const p=e.target.closest('[data-pp]');if(p&&$('#md'))openMd(pipeMd(PIPE.find(x=>x.id===p.dataset.pp)))});

/* home */
if($('#hTags')){$('#hTags').innerHTML=TAGS.map(t=>`<a href="research.html?tag=${encodeURIComponent(t.slice(1))}">${t}</a>`).join('')+`<a href="research.html" class="tg-more" aria-label="태그 더 보기">+</a>`;
 const H=[NEWS[0],NEWS[3],NEWS[5],NEWS[7]];let i=0,paused=false,tm;
 $('#hlTrack').innerHTML=H.map((n,k)=>`<a class="hl-c${k===0?' on':''}" href="news.html?id=${n.id}" aria-hidden="${k!==0}" tabindex="${k===0?0:-1}"><img src="img/${n.img}.webp" alt="" width="1200" height="800" ${k?'loading="lazy"':'fetchpriority="high"'}><span class="hl-t"><small>${n.c}</small><b>${esc(n.t)}</b><i>${n.date}</i></span></a>`).join('')+H.map((n,k)=>`<button type="button" class="hl-th" data-k="${k}" aria-label="${k+1}번 소식 보기"><img src="img/${n.img}.webp" alt="" loading="lazy" width="400" height="300"></button>`).join('');
 const go=n=>{i=(n+H.length)%H.length;$$('.hl-c').forEach((c,k)=>{c.classList.toggle('on',k===i);c.setAttribute('aria-hidden',k!==i);c.tabIndex=k===i?0:-1});$$('.hl-th').forEach((c,k)=>c.classList.toggle('on',k===i));$('#hlN').textContent=`${i+1} / ${H.length}`};
 const play=()=>{clearInterval(tm);if(!paused&&!matchMedia('(prefers-reduced-motion:reduce)').matches)tm=setInterval(()=>go(i+1),5200)};
 $('#hlP').onclick=()=>{go(i-1);play()};$('#hlX').onclick=()=>{go(i+1);play()};$('#hlTrack').addEventListener('click',e=>{const t=e.target.closest('.hl-th');if(t){go(+t.dataset.k);play()}});
 $('#hlS').onclick=e=>{paused=!paused;e.currentTarget.setAttribute('aria-label',paused?'자동 넘김 시작':'자동 넘김 멈춤');e.currentTarget.innerHTML=paused?'<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>':'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 6v12M15 6v12"/></svg>';play()};go(0);play();
 const ev=dOff(12);$('#evtD').textContent=`${fmtD(ev)} 14:00 – 17:00`;
 const T=RES.slice(0,5);$('#tick').innerHTML=T.concat(T[0]).map((r,k)=>`<li><button type="button" data-r="${r.id}"><em>${(k%5)+1}</em>${esc(r.t)}</button><time>${r.date}</time></li>`).join('');
 let ti=0;setInterval(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;ti++;const ul=$('#tick');ul.style.transition='transform .6s';ul.style.transform=`translateY(${-ti*100/6}%)`;if(ti===5)setTimeout(()=>{ul.style.transition='none';ul.style.transform='none';ti=0},650)},3600);
 $('#hNews').innerHTML=`<a class="hn-top" href="news.html?id=${NEWS[1].id}"><img src="img/${NEWS[1].img}.webp" alt="" loading="lazy" width="1400" height="933"><span><small>${NEWS[1].date} · ${NEWS[1].c}</small><b>${esc(NEWS[1].t)}</b><i>${esc(NEWS[1].b)}</i></span></a><ul class="hn-l">${NEWS.slice(2,7).map(n=>`<li><a href="news.html?id=${n.id}"><span>"${esc(n.t)}"</span><i>${n.c}</i></a></li>`).join('')}</ul>`;
 $('#hPipe').innerHTML=PIPE.slice(0,6).map(p=>`<button type="button" class="mp" data-pp="${p.id}"><span class="mp-t">${aIc(p.a,'sm')}<b>${p.id}</b><i>${p.ind}</i></span>${stBar(p.st)}<em>${STAGES[p.st]}</em></button>`).join('')+`<p class="disc">※ 가상 파이프라인</p>`;
 $('#hRes').innerHTML=RES.slice(0,4).map(r=>`<button type="button" class="rc" data-r="${r.id}"><span class="rc-v" style="--c:${AREA[r.a].c}">${aIc(r.a,'lg')}<span class="rty rty-${r.ty}">${r.ty}</span></span><b>${esc(r.t)}</b><i>${esc(r.j)}</i><small>${r.date}</small></button>`).join('');
 $('#hArea').innerHTML=Object.entries(AREA).map(([k,a])=>`<a href="pipeline.html?a=${k}">${aIc(k,'xl')}<span>${a.ko}</span></a>`).join('');}
if($('#md')||$('#hTags')){}

/* pipeline table */
if($('#pRows')){const qs=new URLSearchParams(location.search);let a=qs.get('a')||'',m='';
 $('#aChips').innerHTML=`<button type="button" data-v="" class="${a?'':'on'}" aria-pressed="${!a}">전체</button>`+Object.entries(AREA).map(([k,x])=>`<button type="button" data-v="${k}" class="${a===k?'on':''}" aria-pressed="${a===k}"><i style="background:${x.c}"></i>${x.ko}</button>`).join('');
 $('#mSel').innerHTML+=[...new Set(PIPE.map(p=>p.mod))].map(x=>`<option>${x}</option>`).join('');
 const draw=()=>{const L=PIPE.filter(p=>(!a||p.a===a)&&(!m||p.mod===m));
  $('#pRows').innerHTML=Object.keys(AREA).filter(k=>L.some(p=>p.a===k)).map(k=>`<div class="pt-grp" role="presentation"><p class="pt-gh" style="--c:${AREA[k].c}">${aIc(k,'sm')}${AREA[k].ko} <small>${AREA[k].en}</small></p>${L.filter(p=>p.a===k).map(p=>`<button type="button" class="pt-r" role="listitem" data-pp="${p.id}" aria-label="${p.id}, ${p.ind}, ${STAGES[p.st]}"><span class="pt-id">${p.id}</span><span class="pt-ind"><b>${p.ind}</b><i>${p.mod} · ${p.tgt}</i></span><span class="pt-bar" style="--c:${AREA[k].c};--w:${(p.st+1)*20}%"><i></i><em>${STAGES[p.st]}</em></span></button>`).join('')}</div>`).join('');
  $('#pEmpty').hidden=L.length>0;requestAnimationFrame(()=>$$('.pt-bar').forEach(b=>b.classList.add('in')))};
 chips($('#aChips'),v=>{a=v;draw()});$('#mSel').onchange=e=>{m=e.target.value;draw()};draw();}

/* platform tabs + flow */
if($('#pfTabs')){const D={ab:{img:'pipette',h:'항체를 설계하는 플랫폼',p:'대규모 항체 라이브러리에서 후보를 고르고, 결합력과 안정성을 높이도록 구조를 다듬습니다. 이중 표적 항체와 ADC 설계에 쓰입니다. (가상 설명)',k:[['라이브러리','다양한 항체 후보군 (예시)'],['설계','이중 표적 · ADC 구조'],['검증','결합력 · 안정성 자동 분석']]},
  ai:{img:'dna',h:'후보를 먼저 걸러내는 AI',p:'화합물의 구조로 흡수 · 독성 같은 특성을 예측해, 실험할 후보의 우선순위를 정합니다. 실험 결과는 다시 모델 학습에 쓰입니다. (가상 설명)',k:[['예측','흡수 · 분포 · 독성 특성'],['생성','조건에 맞는 구조 제안'],['연계','실험 데이터 자동 반영']]},
  sc:{img:'cells',h:'세포 하나하나를 읽는 분석',p:'질환 조직의 세포를 하나씩 분석해 어떤 세포가 어떻게 변했는지 지도로 그립니다. 새로운 표적과 바이오마커를 찾는 데 쓰입니다. (가상 설명)',k:[['분석','단일세포 RNA · 공간 전사체'],['지도','세포 상태 아틀라스'],['발굴','표적 · 바이오마커 후보']]}};
 const show=(k,push)=>{k=D[k]?k:'ab';const d=D[k];$$('#pfTabs button').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $('#pfPanel').setAttribute('aria-labelledby','pt-'+k);
  $('#pfPanel').innerHTML=`<div class="pf-p"><figure><img src="img/${d.img}.webp" alt="" width="1200" height="800"></figure><div><h2>${d.h}</h2><p>${d.p}</p><ul class="pf-k">${d.k.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul><a class="more" href="pipeline.html">이 플랫폼의 파이프라인 ${ARR}</a></div></div>`;if(push)history.replaceState(null,'','#'+k)};
 $('#pfTabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.k,true)};
 $('#pfTabs').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=$$('#pfTabs button'),i=bs.findIndex(b=>b.classList.contains('on'));const n=bs[(i+(e.key==='ArrowRight'?1:-1)+3)%3];show(n.dataset.k,true);n.focus()});show(location.hash.slice(1));
 const F=[['표적 발굴','OAN-Cell로 질환 조직을 분석해 새로운 표적 후보를 찾습니다.','OAN-Cell'],['후보 설계','OAN-Body와 OAN-AI로 항체 · 화합물 후보를 설계합니다.','OAN-Body · OAN-AI'],['최적화','결합력 · 안정성 · 독성 예측으로 후보를 다듬습니다.','OAN-AI'],['전임상 검증','세포 · 동물 모델에서 효과와 안전성을 확인합니다.','연구소'],['임상 개발','임상 단계별 계획을 세우고 바이오마커로 환자군을 정합니다.','임상팀 · OAN-Cell']];
 const fl=i=>{$$('#flow button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));$('#flowD').innerHTML=`<b>${String(i+1).padStart(2,'0')} ${F[i][0]}</b><p>${F[i][1]}</p><span>사용 플랫폼 · ${F[i][2]}</span>`};
 $('#flow').onclick=e=>{const b=e.target.closest('button');if(b)fl(+b.dataset.i)};fl(0);}

/* research db */
if($('#rList')){const qs=new URLSearchParams(location.search);let q=qs.get('q')||'',tag=qs.get('tag')||'',sort='new',pg=1;const per=6;
 $('#rq').value=q;$('#fAr').innerHTML=Object.entries(AREA).map(([k,a])=>`<label><input type="checkbox" value="${k}" checked><span>${a.ko}</span></label>`).join('');
 $('.rs-top form').addEventListener('submit',e=>{e.preventDefault();q=$('#rq').value.trim();pg=1;draw()});$('#rq').addEventListener('input',e=>{q=e.target.value.trim();pg=1;draw()});
 $$('.rs-f input').forEach(c=>c.onchange=()=>{pg=1;draw()});$('#rSort').onchange=e=>{sort=e.target.value;draw()};
 $('#fReset').onclick=()=>{$$('.rs-f input').forEach(c=>c.checked=true);q='';tag='';$('#rq').value='';pg=1;history.replaceState(null,'','research.html');draw()};
 const draw=()=>{const ty=$$('#fTy input:checked').map(c=>c.value),ar=$$('#fAr input:checked').map(c=>c.value);
  let L=RES.filter(r=>ty.includes(r.ty)&&ar.includes(r.a)&&(!tag||r.tags.includes(tag))&&(!q||(r.t+r.s+r.j+r.tags.join(' ')).toLowerCase().includes(q.toLowerCase())));
  L=sort==='new'?L.sort((a,b)=>b.d-a.d):sort==='old'?L.sort((a,b)=>a.d-b.d):L.sort((a,b)=>a.t.localeCompare(b.t,'ko'));
  const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#rCnt').innerHTML=`${q?`<b>"${esc(q)}"</b> 검색 결과 `:'전체 '}<b>${L.length}</b>건`;
  $('#rTag').hidden=!tag;$('#rTag').innerHTML=tag?`태그 <b>#${esc(tag)}</b> <button type="button" id="rTagX" aria-label="태그 조건 지우기">×</button>`:'';if(tag)$('#rTagX').onclick=()=>{tag='';history.replaceState(null,'','research.html');draw()};
  $('#rList').innerHTML=L.slice((pg-1)*per,pg*per).map(resItem).join('');$('#rEmpty').hidden=L.length>0;
  $('#rPager').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button type="button" class="${i+1===pg?'on':''}" data-pg="${i+1}" aria-label="${i+1}페이지">${i+1}</button>`).join(''):''};
 $('#rPager').onclick=e=>{const b=e.target.closest('[data-pg]');if(b){pg=+b.dataset.pg;draw();$('#rCnt').scrollIntoView({block:'center'})}};draw();}

/* newsroom */
if($('#nList')){const qs=new URLSearchParams(location.search);let c='',q='',pg=1;const per=6;
 const view=n=>openMd(`<article class="nmd"><img src="img/${n.img}.webp" alt="" width="1200" height="800"><div><p class="eyebrow">${n.c}</p><h2>${esc(n.t)}</h2><p class="nmd-m">${n.date} · 오안나니 바이오 커뮤니케이션팀</p><p>${esc(n.b)}</p><p class="disc">※ 샘플 게시물입니다.</p></div></article>`);
 const draw=()=>{const L=NEWS.filter(n=>(!c||n.c===c)&&(!q||(n.t+n.b).includes(q)));const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#nList').innerHTML=L.slice((pg-1)*per,pg*per).map(n=>`<button type="button" class="nc" data-n="${n.id}"><figure><img src="img/${n.img}.webp" alt="" loading="lazy" width="1200" height="800"></figure><span class="nc-c nc-${n.c}">${n.c}</span><b>${esc(n.t)}</b><time>${n.date}</time></button>`).join('');
  $('#nEmpty').hidden=L.length>0;$('#nPager').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button type="button" class="${i+1===pg?'on':''}" data-pg="${i+1}" aria-label="${i+1}페이지">${i+1}</button>`).join(''):''};
 chips($('#nChips'),v=>{c=v;pg=1;draw()});$('#nQ').oninput=e=>{q=e.target.value.trim();pg=1;draw()};
 $('#nPager').onclick=e=>{const b=e.target.closest('[data-pg]');if(b){pg=+b.dataset.pg;draw()}};$('#nList').onclick=e=>{const b=e.target.closest('[data-n]');if(b)view(NEWS.find(n=>n.id===+b.dataset.n))};
 draw();const id=+qs.get('id');if(id)setTimeout(()=>view(NEWS.find(n=>n.id===id)),300);}

/* careers */
if($('#jList')){let g='';
 const draw=()=>{const L=JOBS.filter(j=>!g||j.g===g);$('#jCnt').innerHTML=`진행 중인 공고 <b>${L.length}</b>건`;
  $('#jList').innerHTML=L.map(j=>`<div class="acc-i"><button type="button" aria-expanded="false"><span class="jb"><span class="jg">${j.g}</span><b>${j.t}</b><span class="jm">${j.lv} · ${j.loc} · ~${j.dueD}</span></span><i></i></button><div class="a"><div><div class="jd"><div><h4>담당 업무</h4><ul>${j.do.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h4>자격 요건</h4><ul>${j.need.map(x=>`<li>${x}</li>`).join('')}</ul></div></div><button type="button" class="btn b-ac" data-apply="${j.id}">지원하기 ${ARR}</button></div></div></div>`).join('');
  $$('#jList .acc-i>button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}))};
 chips($('#jChips'),v=>{g=v;draw()});draw();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-apply]');if(!b)return;const j=JOBS.find(x=>x.id===+b.dataset.apply);
  openMd(`<form class="apply" id="apF" novalidate><p class="eyebrow">Apply</p><h2>${j.t}</h2><p class="disc">샘플 사이트라 실제로 지원되지 않아요.</p><div class="f"><label for="apN">이름</label><input id="apN" autocomplete="name"></div><div class="f"><label for="apE">이메일</label><input id="apE" type="email" autocomplete="email"></div><div class="f"><label for="apL">포트폴리오 · 이력서 링크 <small>(선택)</small></label><input id="apL" type="url" placeholder="https://"></div><label class="agree"><input type="checkbox" id="apG"><span>[필수] 채용 절차를 위한 개인정보 수집 · 이용 동의 (샘플)</span></label><button class="btn b-ac" type="submit">지원서 제출 ${ARR}</button></form>`);
  $('#apF').onsubmit=ev=>{ev.preventDefault();let ok=vField($('#apN'),$('#apN').value.trim().length>=2,'이름을 입력해 주세요.');ok=vField($('#apE'),/^\S+@\S+\.\S+$/.test($('#apE').value),'이메일 형식을 확인해 주세요.')&&ok;const a=$('#apG').checked;$('#apF .agree').classList.toggle('bad',!a);if(!ok||!a)return;closeMd();say('지원서가 제출되었어요 (샘플)',`${esc($('#apN').value)}님, <b>${j.t}</b> 지원이 접수되었어요.<br>샘플 사이트라 실제로 제출되지 않아요.`)}});}

/* contact */
if($('#ctF')){const f=$('#ctF');const qs=new URLSearchParams(location.search);if(qs.get('t')){const r=$(`input[name=t][value="${qs.get('t')}"]`);if(r)r.checked=true}
 $('#ctA').innerHTML+=Object.values(AREA).map(a=>`<option>${a.ko}</option>`).join('')+'<option>플랫폼 기술</option>';
 const sync=()=>{const t=$('input[name=t]:checked').value;$('#ctArea').hidden=!/공동/.test(t);$('#ctO').placeholder=t==='IR'?'예: ○○자산운용':t==='행사'?'예: ○○대학교 ○○학과':'예: ○○대학교 ○○연구실'};
 $$('input[name=t]').forEach(r=>r.onchange=sync);sync();$('#ctM').oninput=e=>$('#ctC').textContent=e.target.value.length+' / 1000';
 f.onsubmit=e=>{e.preventDefault();let ok=true;ok=vField($('#ctO'),$('#ctO').value.trim().length>=2,'소속을 입력해 주세요.')&&ok;ok=vField($('#ctN'),$('#ctN').value.trim().length>=2,'이름을 입력해 주세요.')&&ok;
  ok=vField($('#ctE'),/^\S+@\S+\.\S+$/.test($('#ctE').value),'이메일 형식을 확인해 주세요.')&&ok;if(!$('#ctArea').hidden)ok=vField($('#ctA'),!!$('#ctA').value,'관심 분야를 선택해 주세요.')&&ok;
  ok=vField($('#ctM'),$('#ctM').value.trim().length>=10,'문의 내용을 10자 이상 적어 주세요.')&&ok;const g=$('#ctG').checked;$('.agree',f).classList.toggle('bad',!g);ok=g&&ok;
  if(!ok){const b=$('.bad',f);b&&b.scrollIntoView({block:'center',behavior:'smooth'});return}
  say('문의가 접수되었어요 (샘플)',`<b>${$('input[name=t]:checked').value}</b> 문의 · ${esc($('#ctO').value)} ${esc($('#ctN').value)}님<br>샘플 사이트라 실제로 접수되지 않아요.`);f.reset();sync();$('#ctC').textContent='0 / 1000'}}
