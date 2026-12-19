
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
const avatar=(p,big)=>`<span class="av${big?' big':''}" style="--c:${p.c}" aria-hidden="true">${p.n[0]}</span>`;
const pcard=p=>`<button type="button" class="pc" data-p="${p.id}" data-cursor="PROFILE">${avatar(p)}<span class="pc-t"><b>${p.n}</b><i>${p.r}</i></span><span class="pc-a">${p.a.map(a=>areaOf(a).ko).join(' · ')}</span></button>`;
const postCard=x=>`<a class="ic-card" href="insight-view.html?id=${x.id}"><span class="tag">${areaOf(x.a).ko}</span><h3>${esc(x.t)}</h3><p>${esc(x.s)}</p><span class="meta">${x.d} · ${x.m}분</span></a>`;
function profile(p){const posts=POSTS.filter(x=>x.au===p.id);return `<div class="prof">${avatar(p,true)}<div><p class="eyebrow">${p.a.map(a=>areaOf(a).en).join(' · ')}</p><h2>${p.n} <small>${p.r}</small></h2><p class="prof-bio">${esc(p.bio)}</p>
<div class="prof-g"><div><h4>학력</h4><ul>${p.edu.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div><div><h4>경력</h4><ul>${p.car.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div></div>
${posts.length?`<h4>작성한 칼럼</h4><ul class="prof-posts">${posts.map(x=>`<li><a href="insight-view.html?id=${x.id}">${esc(x.t)}</a></li>`).join('')}</ul>`:''}
<p class="disc">※ 가상의 인물이며 학력 · 경력은 예시입니다.</p><a class="btn b-ink" href="contact.html?area=${p.a[0]}">이 변호사에게 상담 예약 ${ARR}</a></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){e.preventDefault();openMd(profile(personOf(+b.dataset.p)))}});

/* quick consult */
if($('#qF')){$('#qA').innerHTML+=AREAS.map(a=>`<option value="${a.id}">${a.ko}</option>`).join('');
 $('#qF').addEventListener('submit',e=>{e.preventDefault();let ok=true;
  ok=vField($('#qN'),$('#qN').value.trim().length>=2,'성함을 입력해 주세요.')&&ok;
  ok=vField($('#qP'),/^01\d-\d{3,4}-\d{4}$/.test($('#qP').value),'연락처를 확인해 주세요.')&&ok;
  ok=vField($('#qA'),!!$('#qA').value,'상담 분야를 선택해 주세요.')&&ok;
  const g=$('#qG').checked;$('#qF .agree').classList.toggle('bad',!g);ok=g&&ok;if(!ok)return;
  say('빠른 상담 신청 완료 (샘플)',`${esc($('#qN').value)}님, ${areaOf($('#qA').value).ko} 상담 신청이 접수되었어요.<br>샘플 사이트라 실제로 접수되지는 않아요.`);e.target.reset()});}
/* home */
if($('#pvTrack')){$('#pvTrack').innerHTML=PEOPLE.map(pcard).join('');}
if($('#insPv')){$('#insPv').innerHTML=POSTS.slice(0,3).map(postCard).join('');}

/* practice tabs (hash) */
if($('#prTabs')){
 $('#prTabs').innerHTML=AREAS.map(a=>`<button type="button" role="tab" id="tab-${a.id}" aria-controls="prPanel" data-a="${a.id}"><span>${a.en}</span><b>${a.ko}</b></button>`).join('');
 const show=(id,push)=>{const a=AREAS.find(x=>x.id===id)||AREAS[0];
  $$('#prTabs button').forEach(b=>{const on=b.dataset.a===a.id;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  const ppl=PEOPLE.filter(p=>p.a.includes(a.id)),posts=POSTS.filter(x=>x.a===a.id);
  $('#prPanel').setAttribute('aria-labelledby','tab-'+a.id);
  $('#prPanel').innerHTML=`<div class="pp-top"><div><p class="eyebrow">${a.en}</p><h2>${a.ko}</h2><p class="pp-sum">${a.sum}</p></div><figure><img src="${a.img}" alt="" width="1400" height="933"></figure></div>
  <div class="pp-cols"><div><h3>주요 업무</h3><ul class="chk">${a.items.map(i=>`<li>${i}</li>`).join('')}</ul></div>
  <div><h3>진행 절차</h3><ol class="flow">${a.steps.map((s,i)=>`<li><b>${String(i+1).padStart(2,'0')}</b>${s}</li>`).join('')}</ol></div></div>
  <div class="pp-cols"><div><h3>담당 변호사</h3><div class="mini-p">${ppl.map(pcard).join('')}</div></div>
  <div><h3>관련 칼럼</h3><ul class="mini-l">${posts.map(x=>`<li><a href="insight-view.html?id=${x.id}">${esc(x.t)}<span>${x.d}</span></a></li>`).join('')||'<li>준비 중이에요.</li>'}</ul></div></div>
  <a class="btn b-ac" href="contact.html?area=${a.id}">${a.ko} 상담 예약 ${ARR}</a>`;
  if(push)history.replaceState(null,'','#'+a.id)};
 $('#prTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.a,true)});
 $('#prTabs').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=$$('#prTabs button'),i=bs.findIndex(b=>b.classList.contains('on'));const n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];show(n.dataset.a,true);n.focus()});
 addEventListener('hashchange',()=>show(location.hash.slice(1)));
 show(location.hash.slice(1));
}

/* people */
if($('#pGrid')){let area='',q='';
 $('#pChips').innerHTML=`<button type="button" data-v="" class="on" aria-pressed="true">전체</button>`+AREAS.map(a=>`<button type="button" data-v="${a.id}" aria-pressed="false">${a.ko}</button>`).join('');
 const draw=()=>{const L=PEOPLE.filter(p=>(!area||p.a.includes(area))&&(!q||p.n.includes(q)));$('#pGrid').innerHTML=L.map(pcard).join('');$('#pEmpty').hidden=L.length>0};
 chips($('#pChips'),v=>{area=v;draw()});$('#pQ').addEventListener('input',e=>{q=e.target.value.trim();draw()});draw();}

/* cases */
if($('#cGrid')){let area='',q='';
 $('#cChips').innerHTML=`<button type="button" data-v="" class="on" aria-pressed="true">전체</button>`+AREAS.map(a=>`<button type="button" data-v="${a.id}" aria-pressed="false">${a.ko}</button>`).join('');
 const draw=()=>{const L=CASES.filter(c=>(!area||c.a===area)&&(!q||(c.t+c.s+c.k.join('')+c.p).includes(q)));
  $('#cGrid').innerHTML=L.map(c=>`<button type="button" class="cs" data-c="${c.id}" data-cursor="CASE"><span class="tag">${areaOf(c.a).ko}</span><span class="yr">${c.y}</span><h3>${esc(c.t)}</h3><p>${esc(c.s)}</p><span class="more">자세히 ${ARR}</span></button>`).join('');
  $('#cCnt').textContent=`사례 ${L.length}건`;$('#cEmpty').hidden=L.length>0};
 chips($('#cChips'),v=>{area=v;draw()});$('#cQ').addEventListener('input',e=>{q=e.target.value.trim();draw()});draw();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=CASES.find(x=>x.id===+b.dataset.c);
  openMd(`<div class="case-d"><p class="eyebrow">${areaOf(c.a).en} · ${c.y} · 가상 사례</p><h2>${esc(c.t)}</h2><dl><dt>상황</dt><dd>${esc(c.s)}</dd><dt>쟁점</dt><dd><ul>${c.k.map(k=>`<li>${esc(k)}</li>`).join('')}</ul></dd><dt>진행</dt><dd>${esc(c.p)}</dd><dt>정리</dt><dd>${esc(c.r)}</dd></dl><p class="disc">※ 샘플용 가상 사례이며, 비슷한 사안이라도 결과는 다를 수 있습니다.</p><a class="btn b-ink" href="contact.html?area=${c.a}">비슷한 문제로 상담 예약 ${ARR}</a></div>`)});}

/* insights board */
if($('#iList')){let area='',q='',pg=1;const per=6;
 $('#iChips').innerHTML=`<button type="button" data-v="" class="on" aria-pressed="true">전체</button>`+AREAS.map(a=>`<button type="button" data-v="${a.id}" aria-pressed="false">${a.ko}</button>`).join('');
 const draw=()=>{const L=POSTS.filter(x=>(!area||x.a===area)&&(!q||(x.t+x.s+x.b.join('')).includes(q)));const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#iList').innerHTML=L.slice((pg-1)*per,pg*per).map(x=>`<li><a href="insight-view.html?id=${x.id}"><span class="tag">${areaOf(x.a).ko}</span><span class="b-t"><b>${esc(x.t)}</b><i>${esc(x.s)}</i></span><span class="b-m">${x.d}<br>${personOf(x.au).n} 변호사</span></a></li>`).join('');
  $('#iEmpty').hidden=L.length>0;
  $('#iPager').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button type="button" class="${i+1===pg?'on':''}" data-pg="${i+1}" aria-label="${i+1}페이지"${i+1===pg?' aria-current="page"':''}>${i+1}</button>`).join(''):''};
 chips($('#iChips'),v=>{area=v;pg=1;draw()});$('#iQ').addEventListener('input',e=>{q=e.target.value.trim();pg=1;draw()});
 $('#iPager').addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;pg=+b.dataset.pg;draw();window.PM?PM.scrollTo('#iList',{offset:-160}):$('#iList').scrollIntoView()});
 draw();}

/* insight view */
if($('#art')){const id=+new URLSearchParams(location.search).get('id')||1;const x=POSTS.find(p=>p.id===id)||POSTS[0];const au=personOf(x.au);
 const i=POSTS.indexOf(x),prev=POSTS[i-1],next=POSTS[i+1];document.title=x.t+' | 오안나니 법무법인 (PROFESSIONAL 샘플)';
 $('#art').innerHTML=`<p class="crumb"><a href="index.html">홈</a><span>/</span><a href="insights.html">법률 칼럼</a><span>/</span><span>${areaOf(x.a).ko}</span></p>
 <header class="art-h"><span class="tag">${areaOf(x.a).ko}</span><h1>${esc(x.t)}</h1><p class="art-m">${x.d} · 읽는 데 ${x.m}분 · ${au.n} 변호사</p></header>
 <p class="art-lead">${esc(x.s)}</p>${x.b.map(p=>`<p>${esc(p)}</p>`).join('')}
 <p class="disc art-disc">※ 이 칼럼은 일반적인 정보이며 법률 자문이 아닙니다. 개별 사안은 상담을 통해 확인해 주세요. (샘플 콘텐츠)</p>
 <div class="art-au"><button type="button" class="pc" data-p="${au.id}">${avatar(au)}<span class="pc-t"><b>${au.n}</b><i>${au.r}</i></span></button><button type="button" class="btn b-ln" id="copyL">링크 복사</button></div>
 <nav class="art-nav" aria-label="이전 · 다음 칼럼">${prev?`<a href="insight-view.html?id=${prev.id}"><small>이전 글</small>${esc(prev.t)}</a>`:'<span></span>'}${next?`<a class="nx" href="insight-view.html?id=${next.id}"><small>다음 글</small>${esc(next.t)}</a>`:'<span></span>'}</nav>`;
 $('#relG').innerHTML=POSTS.filter(p=>p.a===x.a&&p.id!==x.id).concat(POSTS.filter(p=>p.a!==x.a)).slice(0,3).map(postCard).join('');
 $('#copyL').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);say('링크를 복사했어요','이 칼럼 주소가 클립보드에 복사되었어요.')}catch{say('링크 복사','주소창의 링크를 직접 복사해 주세요.')}});}

/* contact form */
if($('#ctF')){const f=$('#ctF');let area=new URLSearchParams(location.search).get('area')||'',day='',slot='';
 $('#ctArea').innerHTML=AREAS.map(a=>`<button type="button" data-v="${a.id}" aria-pressed="${a.id===area}" class="${a.id===area?'on':''}">${a.ko}</button>`).join('')+`<button type="button" data-v="etc" aria-pressed="false">잘 모르겠어요</button>`;
 chips($('#ctArea'),v=>{area=v;sum();vField($('#ctArea'),true)});
 const W=['일','월','화','수','목','금','토'],now=new Date(),days=[];for(let i=1;days.length<10;i++){const d=new Date(now);d.setDate(now.getDate()+i);if(d.getDay()%6)days.push(d)}
 const key=d=>`${d.getMonth()+1}/${d.getDate()}`;
 $('#ctDays').innerHTML=days.map(d=>`<button type="button" data-d="${key(d)}" aria-pressed="false"><small>${W[d.getDay()]}</small><b>${d.getDate()}</b><i>${d.getMonth()+1}월</i></button>`).join('');
 const SL=['10:00','11:00','13:30','14:30','15:30','16:30'];
 const busy=d=>{let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))%997;return SL.filter((_,i)=>(h>>i)%3===0)};
 const drawSlots=()=>{if(!day){$('#ctSlots').innerHTML='<p class="hint">날짜를 먼저 선택해 주세요.</p>';return}const b=busy(day);
  $('#ctSlots').innerHTML=SL.map(s=>`<button type="button" data-s="${s}" ${b.includes(s)?'disabled aria-label="'+s+' 예약 마감"':''} class="${s===slot?'on':''}" aria-pressed="${s===slot}">${s}${b.includes(s)?'<small>마감</small>':''}</button>`).join('')};
 $('#ctDays').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;day=b.dataset.d;slot='';$$('#ctDays button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});drawSlots();sum()});
 $('#ctSlots').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b||b.disabled)return;slot=b.dataset.s;drawSlots();sum();vField($('#ctSlots'),true)});
 $$('input[name=way]').forEach(r=>r.addEventListener('change',sum));
 $('#ctM').addEventListener('input',e=>$('#ctC').textContent=e.target.value.length+' / 600');
 function sum(){const a=area==='etc'?'상담 후 결정':(AREAS.find(x=>x.id===area)||{}).ko||'-';const dd=$$('#ctSum dd');dd[0].textContent=a;dd[1].textContent=$('input[name=way]:checked').value+' 상담';dd[2].textContent=day?`${day} ${slot||'(시간 선택)'}`:'-'}
 drawSlots();sum();
 f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
  ok=vField($('#ctArea'),!!area,'상담 분야를 선택해 주세요.')&&ok;
  ok=vField($('#ctSlots'),!!(day&&slot),'날짜와 시간을 선택해 주세요.')&&ok;
  ok=vField($('#ctN'),$('#ctN').value.trim().length>=2,'이름을 2자 이상 입력해 주세요.')&&ok;
  ok=vField($('#ctP'),/^01\d-\d{3,4}-\d{4}$/.test($('#ctP').value),'연락처를 010-0000-0000 형식으로 입력해 주세요.')&&ok;
  const ag=$('#ctA').checked;$('.agree').classList.toggle('bad',!ag);ok=ag&&ok;
  if(!ok){const b=$('.bad',f);b&&b.scrollIntoView({block:'center',behavior:'smooth'});return}
  const dd=$$('#ctSum dd').map(d=>d.textContent);
  say('상담 예약이 접수되었어요 (샘플)',`${esc($('#ctN').value)}님, <b>${dd[0]}</b> · ${dd[1]} · ${dd[2]}<br>샘플 사이트라 실제로 접수되지는 않아요. 실제 사이트에서는 담당자 확인 후 문자로 안내됩니다.`);
  f.reset();area='';day='';slot='';$$('#ctArea button,#ctDays button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});drawSlots();sum();$('#ctC').textContent='0 / 600'});
}
