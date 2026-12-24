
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
const badges=r=>`<span class="bdg"><b>${HOTEL[r.h].ko.replace('Laviel ','')}</b><i>${CAT[r.cat]}</i></span>`;
const card=r=>`<a class="rc" href="restaurant.en.html?id=${r.id}" data-cursor="VIEW"><figure><img src="img/${r.img[0]}.webp" alt="${r.n} main image" loading="lazy" width="1400" height="933"></figure>${badges(r)}<b class="rc-n">${r.n}</b><dl><dt>Type</dt><dd>${r.type}</dd><dt>Location</dt><dd>${HOTEL[r.h].loc} · ${r.fl}</dd><dt>Contact</dt><dd>${r.tel} (example)</dd></dl></a>`;
const offStatus=o=>o.s>0?'soon':o.e<=14?'end':'on';
const offCard=o=>`<button type="button" class="oc" data-o="${o.id}"><figure><img src="img/${o.img}.webp" alt="" loading="lazy" width="1200" height="800"><span class="os os-${offStatus(o)}">${{on:'Now on',soon:'Coming soon',end:'Ending soon'}[offStatus(o)]}</span></figure><b>${o.t}</b><i>${R.find(r=>r.id===o.r).n} · ${fmtD(o.from)} – ${fmtD(o.to)}</i><span class="oc-p">${o.p}</span></button>`;

/* hero fade */
if($('.hero')){const S=$$('.hr-s');let i=0,tm;$('#hrDots').innerHTML=S.map((_,k)=>`<button type="button" role="tab" aria-selected="${k===0}" aria-label="Image ${k+1}" class="${k===0?'on':''}"></button>`).join('');
 const go=n=>{i=(n+S.length)%S.length;S.forEach((s,k)=>s.classList.toggle('on',k===i));$$('#hrDots button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)})};
 $('#hrDots').onclick=e=>{const b=e.target.closest('button');if(b){go($$('#hrDots button').indexOf(b));clearInterval(tm)}};
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tm=setInterval(()=>go(i+1),6000);}
/* quick reservation */
if($('#qr')){$('#qrR').innerHTML=R.filter(r=>r.cat!=='banquet').map(r=>`<option value="${r.id}">${r.n}</option>`).join('');const d=$('#qrD');d.min=ymd(dOff(1));d.value=ymd(dOff(1));}

/* featured slider (home / dining) */
if($('#fsTrack')){const F=[R[0],R[3],R[2],R[4]];let i=0;
 $('#fsTrack').innerHTML=F.map((r,k)=>`<div class="fs" aria-hidden="${k!==0}"><figure><img src="img/${r.img[0]}.webp" alt="${r.n}" ${k?'loading="lazy"':''} width="1400" height="933"></figure><div class="fs-t">${badges(r)}<h2>${r.n}</h2><p>${r.sum}</p><a class="lnk" href="restaurant.en.html?id=${r.id}" tabindex="${k?-1:0}">Learn more</a></div></div>`).join('');
 const go=n=>{i=(n+F.length)%F.length;$('#fsTrack').style.transform=`translateX(${-i*100}%)`;$$('.fs').forEach((s,k)=>{s.setAttribute('aria-hidden',k!==i);$('a',s).tabIndex=k===i?0:-1});$('#fsN').textContent=`${i+1} / ${F.length}`;$('#fsBar').style.width=`${(i+1)/F.length*100}%`};
 $('#fsP').onclick=()=>go(i-1);$('#fsX').onclick=()=>go(i+1);
 let sx=null;$('.ft-view').addEventListener('pointerdown',e=>sx=e.clientX);$('.ft-view').addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50)go(i+(e.clientX<sx?1:-1));sx=null});go(0);}

/* category tabs */
function tabs(root,cb){$$('button',root).forEach(b=>b.addEventListener('click',()=>{$$('button',root).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});cb(b.dataset.v)}))}
const tabHtml=()=>`<button role="tab" class="on" aria-selected="true" data-v="">All</button>`+Object.entries(CAT).map(([k,v])=>`<button role="tab" aria-selected="false" data-v="${k}">${v}</button>`).join('');
if($('#hTabs')){$('#hTabs').innerHTML=tabHtml();const draw=c=>{$('#hList').innerHTML=R.filter(r=>!c||r.cat===c).slice(0,6).map(card).join('')};tabs($('#hTabs'),draw);draw('');
 $('#hOff').innerHTML=OFF.slice(0,3).map(offCard).join('');}
if($('#dTabs')){let c='',h='',pg=1;const per=6;$('#dTabs').innerHTML=tabHtml();$('#dH').innerHTML+=Object.entries(HOTEL).map(([k,v])=>`<option value="${k}">${v.ko}</option>`).join('');
 const draw=()=>{const L=R.filter(r=>(!c||r.cat===c)&&(!h||r.h===h));const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#dList').innerHTML=L.slice((pg-1)*per,pg*per).map(card).join('');$('#dCnt').innerHTML=`<b>${L.length}</b> venues`;$('#dEmpty').hidden=L.length>0;
  $('#dPager').innerHTML=pages>1?`<button type="button" class="pg-a" data-pg="${Math.max(1,pg-1)}" aria-label="Previous page">‹</button>`+Array.from({length:pages},(_,k)=>`<button type="button" class="${k+1===pg?'on':''}" data-pg="${k+1}" aria-label="Page ${k+1}">${k+1}</button>`).join('')+`<button type="button" class="pg-a" data-pg="${Math.min(pages,pg+1)}" aria-label="Next page">›</button>`:''};
 tabs($('#dTabs'),v=>{c=v;pg=1;draw()});$('#dH').onchange=e=>{h=e.target.value;pg=1;draw()};$('#dPager').onclick=e=>{const b=e.target.closest('[data-pg]');if(b){pg=+b.dataset.pg;draw()}};draw();}

/* restaurant detail */
if($('#rd')){const r=R.find(x=>x.id===+new URLSearchParams(location.search).get('id'))||R[0];document.title=r.n+' | Laviel Hotel Dining (PROFESSIONAL Sample)';
 const now=new Date(),open=r.hours.length>0;
 $('#rd').innerHTML=`<p class="crumb"><a href="index.en.html">Home</a><span>›</span><a href="dining.en.html">Dining</a><span>›</span><span>${r.n}</span></p>
 <header class="rd-h">${badges(r)}<h1>${r.n}</h1><p class="rd-en">${r.en}</p></header>
 <div class="gal"><div class="gal-m" id="galM">${r.img.map((m,k)=>`<img src="img/${m}.webp" alt="${r.n} photo ${k+1}" class="${k===0?'on':''}" width="1400" height="933" ${k?'loading="lazy"':''}>`).join('')}</div>
  <div class="gal-t" id="galT">${r.img.map((m,k)=>`<button type="button" class="${k===0?'on':''}" data-k="${k}" aria-label="View photo ${k+1}"><img src="img/${m}.webp" alt="" loading="lazy" width="400" height="267"></button>`).join('')}</div></div>
 <div class="rd-g"><div><p class="rd-sum">${r.sum}</p>
  <div class="mn"><div class="tabs sm" role="tablist" id="mnT">${Object.keys(r.menu).map((k,i)=>`<button role="tab" class="${i?'':'on'}" aria-selected="${!i}" data-v="${k}">${k}</button>`).join('')}</div><ul class="mn-l" id="mnL"></ul><p class="disc">※ Menu items and prices are examples and may differ from actual ones. (Example prices include service charge · VAT)</p></div></div>
  <aside class="rd-i"><dl><dt>Location</dt><dd>${HOTEL[r.h].ko} ${r.fl}</dd>${r.hours.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}<dt>Dress code</dt><dd>${r.dress}</dd><dt>Contact</dt><dd>${r.tel} (example)</dd></dl>
   ${r.cat==='banquet'?`<a class="btn b-ink" href="private.en.html">Request a banquet consultation ${ARR}</a>`:`<a class="btn b-ink" href="reservation.en.html?r=${r.id}">Book a table ${ARR}</a>`}<button type="button" class="btn b-ln" data-demo>Menu PDF (example)</button></aside></div>`;
 const mn=k=>{$('#mnL').innerHTML=r.menu[k].map(([a,b,c])=>`<li><span><b>${a}</b>${b?`<i>${b}</i>`:''}</span><em>${won(c)}</em></li>`).join('')};
 tabs($('#mnT'),mn);mn(Object.keys(r.menu)[0]);
 $('#galT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;$$('#galM img').forEach((m,j)=>m.classList.toggle('on',j===k));$$('#galT button').forEach((m,j)=>m.classList.toggle('on',j===k))};
 $('#rdRel').innerHTML=R.filter(x=>x.id!==r.id).sort((a,b)=>(a.cat===r.cat?-1:0)-(b.cat===r.cat?-1:0)).slice(0,3).map(card).join('');
 document.addEventListener('click',e=>{if(e.target.closest('[data-demo]'))say('About this sample site','On a real site, the menu file can be downloaded here.')});}

/* offers */
if($('#oList')){const draw=v=>{const L=OFF.filter(o=>!v||offStatus(o)===v);$('#oList').innerHTML=L.map(offCard).join('');$('#oEmpty').hidden=L.length>0};tabs($('#oTabs'),draw);draw('')}
if($('#md')){document.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=OFF.find(x=>x.id===+b.dataset.o),r=R.find(x=>x.id===o.r);
 openMd(`<div class="omd"><img src="img/${o.img}.webp" alt="" width="1200" height="800"><div><p class="hr-k dk">PROMOTION · ${r.n}</p><h2>${o.t}</h2><p class="mut">${o.d}</p><dl><dt>Period</dt><dd>${fmtD(o.from)} – ${fmtD(o.to)}</dd><dt>Price</dt><dd>${o.p}</dd><dt>Venue</dt><dd>${HOTEL[r.h].ko} ${r.fl} · ${r.n}</dd></dl><p class="disc">※ This is a fictional promotion. Prices and contents are examples.</p>${o.s>0?'<button type="button" class="btn b-ln" disabled>Coming soon</button>':`<a class="btn b-ink" href="reservation.en.html?r=${r.id}">Book this promotion ${ARR}</a>`}</div></div>`)})}
else if($('#hOff')){document.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)location.href='offers.en.html'})}

/* reservation wizard */
if($('#steps')){const qs=new URLSearchParams(location.search);let st=0,rid=+qs.get('r')||0,day=/^\d{4}-\d\d-\d\d$/.test(qs.get('d')||'')?qs.get('d'):'',time=day&&/^\d\d:\d\d$/.test(qs.get('t')||'')?qs.get('t'):'',a=Math.min(10,Math.max(1,+qs.get('g')||2)),k=Math.min(6,Math.max(0,+qs.get('k')||0)),occ='';
 const cm=new Date(T0.getFullYear(),T0.getMonth(),1);if(day){const d=new Date(day+'T00:00:00');cm.setFullYear(d.getFullYear(),d.getMonth(),1)}
 $('#rvR').innerHTML=R.filter(r=>r.cat!=='banquet').map(r=>`<button type="button" data-r="${r.id}" aria-pressed="false"><img src="img/${r.img[0]}.webp" alt="" loading="lazy" width="400" height="267"><span><b>${r.n}</b><i>${r.type} · ${HOTEL[r.h].ko.replace('Laviel ','')}</i></span></button>`).join('');
 const R_=()=>R.find(r=>r.id===rid);
 const sum=()=>{const r=R_(),dd=$$('#sum dd');dd[0].textContent=r?r.n:'-';dd[1].textContent=day?`${day.replaceAll('-','.')} (${WK[new Date(day+'T00:00:00').getDay()]}) ${time}`:'-';dd[2].textContent=`${a} adult${a>1?'s':''}${k?` · ${k} child${k>1?'ren':''}`:''}`;dd[3].textContent=$('input[name=seat]:checked').value+(occ?` · ${occ}`:'');
  $('#sumImg').innerHTML=r?`<img src="img/${r.img[0]}.webp" alt="" width="1400" height="933">`:''};
 const mcal=()=>{$('#mcT').textContent=`${cm.getFullYear()}.${String(cm.getMonth()+1).padStart(2,'0')}`;const f=new Date(cm),cells=[];for(let i=0;i<f.getDay();i++)cells.push(null);const n=new Date(cm.getFullYear(),cm.getMonth()+1,0).getDate();for(let d=1;d<=n;d++)cells.push(new Date(cm.getFullYear(),cm.getMonth(),d));
  const max=dOff(60);$('#mc').innerHTML=WK.map(w=>`<span class="mw">${w}</span>`).join('')+cells.map(d=>{if(!d)return '<span></span>';const key=ymd(d),dis=d<dOff(1)||d>max;return `<button type="button" data-d="${key}" ${dis?'disabled':''} class="${key===day?'on':''}" aria-pressed="${key===day}" aria-label="${['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]} ${d.getDate()}">${d.getDate()}</button>`}).join('')};
 const slots=()=>{const r=R_();if(!r||!day){$('#rvSlots').innerHTML='<p class="hint">Please choose a date first.</p>';return}let h=0;for(const c of day+r.id)h=(h*31+c.charCodeAt(0))%997;
  $('#rvSlots').innerHTML=`<p class="sl-h">Available times on ${day.replaceAll('-','.')}</p>`+r.slots.map((s,i)=>{const full=(h>>i)%4===0;return `<button type="button" data-t="${s}" ${full?'disabled':''} class="${s===time?'on':''}" aria-pressed="${s===time}">${s}${full?'<small>Full</small>':''}</button>`}).join('')};
 const show=()=>{$$('.stp').forEach(s=>s.hidden=+s.dataset.s!==st);$$('#steps li').forEach((l,i)=>{l.classList.toggle('on',i===st);l.classList.toggle('done',i<st)});$('#rvBack').hidden=st===0;$('#rvNext').innerHTML=st===3?`Confirm booking ${ARR}`:`Next ${ARR}`;$('#rvErr').textContent='';
  $$('#rvR button').forEach(b=>{const on=+b.dataset.r===rid;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});if(st===1){mcal();slots()}sum();$('.rv-main').scrollIntoView({block:'start',behavior:'smooth'})};
 $('#rvR').onclick=e=>{const b=e.target.closest('button');if(!b)return;rid=+b.dataset.r;time='';show();st=1;show()};
 $('#mc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;day=b.dataset.d;time='';mcal();slots();sum()};
 $('#mcP').onclick=()=>{cm.setMonth(cm.getMonth()-1);mcal()};$('#mcN').onclick=()=>{cm.setMonth(cm.getMonth()+1);mcal()};
 $('#rvSlots').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;time=b.dataset.t;slots();sum()};
 $$('.cnt button').forEach(b=>b.onclick=()=>{const d=+b.dataset.d;if(b.dataset.c==='a')a=Math.min(10,Math.max(1,a+d));else k=Math.min(6,Math.max(0,k+d));$('#cA').textContent=a;$('#cK').textContent=k;sum()});
 $$('input[name=seat]').forEach(x=>x.onchange=sum);
 $('#occ').onclick=e=>{const b=e.target.closest('button');if(!b)return;occ=occ===b.dataset.v?'':b.dataset.v;$$('#occ button').forEach(x=>{x.classList.toggle('on',x.dataset.v===occ);x.setAttribute('aria-pressed',x.dataset.v===occ)});sum()};
 $('#rvBack').onclick=()=>{st=Math.max(0,st-1);show()};
 $('#rvNext').onclick=()=>{const err=m=>{$('#rvErr').textContent=m};
  if(st===0&&!rid)return err('Please choose a restaurant.');
  if(st===1&&(!day||!time))return err('Please choose a date and time.');
  if(st===2&&$('input[name=seat]:checked').value==='Room'&&a+k<6)return err('Private rooms can be booked for 6 or more guests.');
  if(st===3){let ok=vField($('#rvN'),$('#rvN').value.trim().length>=2,'Please enter your name.');ok=vField($('#rvP'),/^01\d-\d{3,4}-\d{4}$/.test($('#rvP').value),'Please check your phone number.')&&ok;const g=$('#rvA').checked;$('#rvF .agree').classList.toggle('bad',!g);if(!ok||!g)return err('Please check the information you entered.');
   const dd=$$('#sum dd').map(x=>x.textContent);say('Your booking is confirmed (sample)',`<b>${dd[0]}</b><br>${dd[1]} · ${dd[2]} · ${dd[3]}<br>Thank you, ${esc($('#rvN').value)}. This is a sample site, so no booking was actually made.`);return}
  st++;show()};
 /* 주소로 받은 선택 복원 (언어 전환) */
 $('#cA').textContent=a;$('#cK').textContent=k;{const sx=$$('input[name=seat]')[+qs.get('s')];if(sx)sx.checked=true;const ob=$$('#occ button')[qs.get('o')===null?-1:+qs.get('o')];if(ob){occ=ob.dataset.v;ob.classList.add('on');ob.setAttribute('aria-pressed','true')}}
 if(time&&R_()&&!R_().slots.includes(time))time='';
 window.oaLangState=()=>({r:rid||'',d:day,t:time,g:a,k:k||'',s:Math.max(0,$$('input[name=seat]').findIndex(x=>x.checked))||'',o:occ?$$('#occ button').findIndex(x=>x.dataset.v===occ):'',st:st||''});
 if(rid&&R_()){st=1;const w=+qs.get('st')||0;if(w>=2&&day&&time)st=Math.min(w,3)}show();}

/* private dining */
if($('#prList')){const pq=new URLSearchParams(location.search);let g=Math.min(600,Math.max(1,+pq.get('g')||10)),h=HOTEL[pq.get('h')]?pq.get('h'):'';window.oaLangState=()=>({g:g===10?'':g,h});$('#prH').innerHTML+=Object.entries(HOTEL).map(([k,v])=>`<option value="${k}">${v.ko}</option>`).join('');
 $('#iqR').innerHTML+=ROOMS.map(x=>`<option value="${x.id}">${x.n} (${R.find(r=>r.id===x.r).n})</option>`).join('');$('#iqD').min=ymd(dOff(3));
 const draw=()=>{$('#prO').textContent=g+' guests';const L=ROOMS.filter(x=>g>=x.cap[0]&&g<=x.cap[1]&&(!h||R.find(r=>r.id===x.r).h===h));
  $('#prList').innerHTML=L.map(x=>{const r=R.find(y=>y.id===x.r);return `<article class="prc"><figure><img src="img/${x.img}.webp" alt="" loading="lazy" width="1400" height="933"></figure><div>${badges(r)}<b>${x.n}</b><p class="mut">${r.n} · ${HOTEL[r.h].ko}</p><p class="cap">Capacity <em>${x.cap[0]} – ${x.cap[1]} guests</em></p><ul>${x.f.map(f=>`<li>${f}</li>`).join('')}</ul><button type="button" class="btn b-ln" data-room="${x.id}">Inquire about this space ${ARR}</button></div></article>`}).join('');$('#prEmpty').hidden=L.length>0};
 $('#prG').value=g;$('#prH').value=h;g=+$('#prG').value||g;$('#prG').oninput=e=>{g=+e.target.value;draw()};$('#prH').onchange=e=>{h=e.target.value;draw()};draw();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(!b)return;$('#iqR').value=b.dataset.room;$('#inqF').scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>$('#iqD').focus(),500)});
 $('#inqF').onsubmit=e=>{e.preventDefault();let ok=vField($('#iqR'),!!$('#iqR').value,'Please choose a preferred space.');ok=vField($('#iqD'),!!$('#iqD').value,'Please choose a preferred date.')&&ok;ok=vField($('#iqN'),$('#iqN').value.trim().length>=2,'Please enter your name.')&&ok;ok=vField($('#iqP'),/^01\d-\d{3,4}-\d{4}$/.test($('#iqP').value),'Please check your phone number.')&&ok;const a=$('#iqA').checked;$('#inqF .agree').classList.toggle('bad',!a);if(!ok||!a)return;
  say('Consultation request sent (sample)',`Thank you, ${esc($('#iqN').value)}. Your consultation request for <b>${$('#iqR').selectedOptions[0].text}</b> · ${$('#iqD').value} · ${$('#iqT').value} has been received.<br>This is a sample site, so nothing was actually submitted.`);e.target.reset()}}

/* gift cart */
if($('#gList')){let cart=[];
 $('#gList').innerHTML=GIFT.map(gv=>`<article class="gv"><figure><img src="img/${gv.img}.webp" alt="" loading="lazy" width="1400" height="933"><span class="gv-l">GIFT</span></figure><div><b>${gv.t}</b><p class="mut">${gv.d}</p>
  <div class="gv-o"><label class="sel"><span class="sr">Choose amount</span><select data-g="${gv.id}">${gv.opts.map(o=>`<option value="${o}">${won(o)}</option>`).join('')}</select></label><button type="button" class="btn b-ink" data-add="${gv.id}">Add</button></div></div></article>`).join('');
 const draw=()=>{const dl=$('input[name=dl]:checked').value==='Physical'?3000:0;const tot=cart.reduce((s,c)=>s+c.p*c.q,0)+(cart.length?dl:0);$('#cN').textContent=cart.reduce((s,c)=>s+c.q,0);
  $('#cart').innerHTML=cart.map((c,i)=>`<li><span><b>${c.t}</b><i>${won(c.p)}</i></span><div class="cnt sm"><button type="button" data-q="${i}" data-d="-1" aria-label="Decrease quantity">−</button><output>${c.q}</output><button type="button" data-q="${i}" data-d="1" aria-label="Increase quantity">+</button></div></li>`).join('');
  $('#cartE').hidden=cart.length>0;$('#cT').textContent=won(tot);$('#buy').disabled=!cart.length};
 $('#gList').onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;const gv=GIFT.find(x=>x.id===+b.dataset.add),p=+$(`select[data-g="${gv.id}"]`).value;const ex=cart.find(c=>c.id===gv.id&&c.p===p);ex?ex.q=Math.min(10,ex.q+1):cart.push({id:gv.id,t:gv.t,p,q:1});draw();
  b.textContent='Added';setTimeout(()=>b.textContent='Add',1200)};
 $('#cart').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const c=cart[+b.dataset.q];c.q+=+b.dataset.d;if(c.q<1)cart.splice(+b.dataset.q,1);else c.q=Math.min(10,c.q);draw()};
 $$('input[name=dl]').forEach(x=>x.onchange=draw);
 $('#buy').onclick=()=>{say('Purchase request sent (sample)',`${$('#cN').textContent} voucher(s) · Total <b>${$('#cT').textContent}</b><br>This is a sample site, so no payment was made.`);cart=[];draw()};draw();}
