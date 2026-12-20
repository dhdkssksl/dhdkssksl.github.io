/* 이미지 WebP 전환(2026-12-19): 예전에 저장된 img/*.jpg 경로를 .webp로 바꿔요 */
try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=localStorage.getItem(k);if(v&&/img\/[\w-]+\.jpg/.test(v))localStorage.setItem(k,v.replace(/(img\/[\w-]+)\.jpg/g,'$1.webp'))}}catch(e){}
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const KEY='oannani-ai-posts';
const mine=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
const allPosts=()=>{const m=mine();return [...m.filter(p=>p.pin),...(window.NEWS||[]).filter(p=>p.pin),...m.filter(p=>!p.pin),...(window.NEWS||[]).filter(p=>!p.pin)]};
const G=()=>window.gsap;
const onReady=f=>{if(window.PM&&window.gsap)PM.ready.push(f);else addEventListener('DOMContentLoaded',f)};

/* ---------- hero network canvas ---------- */
const cv=$('canvas.net');
if(cv&&!RM){const ctx=cv.getContext('2d');let W,H,pts=[],mx=-999,my=-999,dpr=Math.min(devicePixelRatio||1,2),run=true;
 const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(Math.min(90,W*H/16000));pts=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}))};
 size();addEventListener('resize',size);
 cv.parentElement.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
 cv.parentElement.addEventListener('mouseleave',()=>{mx=my=-999});
 new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run)requestAnimationFrame(draw)}).observe(cv);
 function draw(){if(!run)return;ctx.clearRect(0,0,W,H);
  for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
   const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d<140){p.x+=dx/d*1.2;p.y+=dy/d*1.2}}
  for(let i=0;i<pts.length;i++){const a=pts[i];for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);
   if(d<130){ctx.strokeStyle=`rgba(120,150,255,${(1-d/130)*.28})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
   ctx.fillStyle='rgba(150,180,255,.75)';ctx.beginPath();ctx.arc(a.x,a.y,1.6,0,7);ctx.fill()}
  requestAnimationFrame(draw)}
 requestAnimationFrame(draw);
}

/* ---------- dashboard ticks ---------- */
const ticks=()=>$$('.tick').forEach(el=>{const to=+el.dataset.to,dec=+(el.dataset.dec||0);const f=v=>v.toLocaleString('ko-KR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
 if(RM||!G()){el.textContent=f(to);return}const o={v:0};G().to(o,{v:to,duration:2.4,delay:.9,ease:'power3.out',onUpdate:()=>el.textContent=f(o.v)});
 if(!dec)setInterval(()=>{const v=+el.textContent.replace(/,/g,'')+Math.ceil(Math.random()*4);el.textContent=f(v)},2200)});
onReady(()=>{ticks();
 const g=G();if(!g||RM)return;
 g.from('.dash .bars i',{scaleY:0,transformOrigin:'bottom',duration:1.2,ease:'expo.out',stagger:.07,delay:1});
 $$('.dash .dline path').forEach((p,i)=>{const L=p.getTotalLength();g.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:2,delay:1.1+i*.2,ease:'power2.inOut'})});
 g.from('.dash .dchat span',{y:16,autoAlpha:0,duration:.8,stagger:.6,delay:1.6,ease:'expo.out'});
 g.to('.chip.c1',{y:-12,duration:3,ease:'sine.inOut',yoyo:true,repeat:-1});g.to('.chip.c2',{y:12,duration:3.4,ease:'sine.inOut',yoyo:true,repeat:-1});
 // hero parallax out
 const ht=$('.hero .hg');if(ht)g.to(ht,{yPercent:12,autoAlpha:.2,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 // process line
 $$('.pline i').forEach(l=>g.fromTo(l,{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:l.closest('ol'),start:'top 70%',end:'bottom 60%',scrub:true}}));
 $$('.pstep,.ti').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 65%',onEnter:()=>s.classList.add('on'),onLeaveBack:()=>s.classList.remove('on')}));
 // arch flow
 $$('.flow .fl path').forEach(p=>g.fromTo(p,{strokeDashoffset:0},{strokeDashoffset:-40,duration:1.2,ease:'none',repeat:-1}));
 g.from('.flow .fn',{scale:.8,autoAlpha:0,duration:1,stagger:.2,ease:'back.out(1.6)',scrollTrigger:{trigger:'.flow',start:'top 85%',once:true}});
 // feature cards glow follow
 $$('.fc,.vc,.pl,.cc').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));
 // admin bars
 g.from('.abars i',{scaleY:0,transformOrigin:'bottom',duration:1.1,ease:'expo.out',stagger:.06,delay:.6});
});

/* ---------- latest news (home) ---------- */
const latest=$('#latest');
const card=p=>`<a class="ncard" href="news-view.html?id=${p.id}" data-cursor="READ"><figure><img src="img/${esc(p.img)}" alt="" loading="lazy" width="1400" height="933"></figure><div><span class="tag">${esc(p.cat)}</span><h3>${esc(p.title)}</h3><small>${esc(p.date)}</small></div></a>`;
if(latest)latest.innerHTML=allPosts().filter(p=>!p.pin||p.mine).slice(0,3).map(card).join('');

/* ---------- cases filter + modal ---------- */
const fl=$('.filters');
if(fl)fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',fl).forEach(x=>x.setAttribute('aria-pressed',x===b));
 const c=b.dataset.f,cards=$$('#cgrid [data-cat]'),g=G();
 const apply=()=>{cards.forEach(cd=>cd.hidden=!(c==='all'||cd.dataset.cat===c));if(g&&!RM)g.fromTo(cards.filter(x=>!x.hidden),{y:40,autoAlpha:0,scale:.96},{y:0,autoAlpha:1,scale:1,duration:.7,stagger:.06,ease:'expo.out'});window.ScrollTrigger&&ScrollTrigger.refresh()};
 if(g&&!RM)g.to(cards.filter(x=>!x.hidden),{y:-20,autoAlpha:0,duration:.25,stagger:.02,onComplete:apply});else apply()});
const cm=$('#cmodal');
if(cm){let last;const close=()=>{cm.classList.remove('open');PM.lenis&&PM.lenis.start();last&&last.focus()};
 $$('[data-case]').forEach(b=>b.addEventListener('click',()=>{const c=CASES[+b.dataset.case];last=b;
  $('#cm-img').src='img/'+c.img;$('#cm-tag').textContent=`${c.c} · ${c.y} · ${c.n}`;$('#cm-t').textContent=c.t;$('#cm-d').textContent=c.d;
  $('#cm-k').innerHTML=c.k.map(([a,b])=>`<div><strong>${esc(a)}</strong><small>${esc(b)}</small></div>`).join('');
  cm.classList.add('open');PM.lenis&&PM.lenis.stop();$('.mx',cm).focus();
  if(G()&&!RM)G().fromTo('.mbox',{y:60,autoAlpha:0,scale:.96},{y:0,autoAlpha:1,scale:1,duration:.7,ease:'expo.out'})}));
 cm.addEventListener('click',e=>{if(e.target===cm||e.target.closest('.mx'))close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&cm.classList.contains('open'))close()});}

/* ---------- board ---------- */
const bl=$('#blist');
if(bl){const per=6;let cat='전체',q='',pg=1;
 const u=new URLSearchParams(location.search);if(u.get('c'))cat=u.get('c');
 const render=()=>{const L=allPosts().filter(p=>(cat==='전체'||p.cat===cat)&&(!q||(p.title+p.body.join(' ')).toLowerCase().includes(q.toLowerCase())));
  const pages=Math.max(1,Math.ceil(L.length/per));pg=Math.min(pg,pages);
  $('#bcount').innerHTML=`총 <b>${L.length}</b>건${q?` · “${esc(q)}” 검색 결과`:''}`;
  bl.innerHTML=L.length?L.slice((pg-1)*per,pg*per).map(p=>`<li class="${p.pin?'pin':''}"><a href="news-view.html?id=${p.id}"><span class="bc">${p.pin?'<b>고정</b>':''}${esc(p.cat)}</span><span class="bt">${esc(p.title)}${p.mine?' <i class="newb">NEW</i>':''}</span><span class="bd">${esc(p.date)}</span>${arrow}</a></li>`).join(''):'<li class="empty">검색 결과가 없습니다.</li>';
  $('#pager').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button type="button" ${i+1===pg?'aria-current="page"':''} data-pg="${i+1}">${i+1}</button>`).join(''):'';
  $$('.tabs [role=tab]').forEach(t=>t.setAttribute('aria-selected',t.dataset.c===cat));
  if(G()&&!RM)G().from('#blist li',{y:24,autoAlpha:0,duration:.6,stagger:.04,ease:'expo.out'})};
 $('.tabs').addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(!t)return;cat=t.dataset.c;pg=1;render()});
 $('#bsearch').addEventListener('submit',e=>{e.preventDefault();q=$('#q').value.trim();pg=1;render()});
 $('#q').addEventListener('input',e=>{if(!e.target.value){q='';render()}});
 $('#pager').addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;pg=+b.dataset.pg;render();PM.scrollTo('.board',{offset:-100})});
 render();}
const vt=$('#v-title');
if(vt){const L=allPosts(),id=new URLSearchParams(location.search).get('id'),i=Math.max(0,L.findIndex(p=>String(p.id)===id)),p=L[i];
 if(p){document.title=`${p.title} | 오안나니 AI 랩스 (PROFESSIONAL 샘플)`;$('#v-cat').textContent=p.cat;vt.textContent=p.title;$('#v-meta').textContent=`${p.date} · 오안나니 AI 랩스`;
  $('#v-img').src='img/'+p.img;$('#v-body').innerHTML=p.body.map(x=>`<p>${esc(x)}</p>`).join('')+'<p class="note">※ 샘플 사이트의 예시 게시글입니다.</p>';
  const pv=L[i+1],nx=L[i-1];
  $('#v-prev').innerHTML=pv?`<small>이전 글</small>${esc(pv.title)}`:'';$('#v-prev').href=pv?`news-view.html?id=${pv.id}`:'news.html';$('#v-prev').hidden=!pv;
  $('#v-next').innerHTML=nx?`<small>다음 글</small>${esc(nx.title)}`:'';$('#v-next').href=nx?`news-view.html?id=${nx.id}`:'news.html';$('#v-next').hidden=!nx;}}

/* ---------- wizard ---------- */
const wz=$('#wiz');
if(wz){let s=1;const N=3,sol=new URLSearchParams(location.search).get('sol');if(sol){const c=$(`input[name=sol][value="${sol}"]`,wz);if(c)c.checked=true}
 const setErr=(el,m)=>{const e=el.closest('.fld')?el.closest('.fld').querySelector('.err'):null;if(e)e.textContent=m;el.classList.toggle('bad',!!m);el.setAttribute('aria-invalid',!!m);return !m};
 const rules={company:v=>v.trim()?'':'회사명을 입력해 주세요.',name:v=>v.trim()?'':'성함을 입력해 주세요.',email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?'':'이메일 형식을 확인해 주세요.',
  tel:v=>/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim())?'':'연락처를 확인해 주세요. (예: 010-1234-5678)',msg:v=>v.trim().length>=10?'':'내용을 10자 이상 적어 주세요.'};
 const valid=n=>{if(n===1){const ok=$$('input[name=sol]:checked',wz).length>0;$('#e-sol').textContent=ok?'':'하나 이상 골라 주세요.';return ok}
  const names=n===2?['company','name','email','tel']:['msg'];const bad=names.filter(k=>!setErr(wz.elements[k],rules[k](wz.elements[k].value)));
  if(n===3){const ag=wz.elements.agree.checked;$('#e-agree').textContent=ag?'':'개인정보 수집 · 이용에 동의해 주세요.';if(!ag&&!bad.length){wz.elements.agree.focus();return false}}
  if(bad.length){wz.elements[bad[0]].focus();return false}return true};
 Object.keys(rules).forEach(k=>wz.elements[k].addEventListener('blur',()=>{if(wz.elements[k].value)setErr(wz.elements[k],rules[k](wz.elements[k].value))}));
 const show=n=>{const cur=$('.ws.on',wz),nx=$(`.ws[data-s="${n}"]`,wz);cur.classList.remove('on');nx.classList.add('on');
  if(G()&&!RM)G().fromTo(nx,{x:n>s?60:-60,autoAlpha:0},{x:0,autoAlpha:1,duration:.6,ease:'expo.out'});s=n;
  $('#wbar').style.width=(s/N*100)+'%';$('#wstep').textContent=`STEP ${s} / ${N}`;$('#wprev').hidden=s===1;$('#wnext span').textContent=s===N?'문의 보내기':'다음 단계';
  const f=$('input,textarea,select',nx);f&&f.focus({preventScroll:true})};
 $('#wbar').style.width=(1/N*100)+'%';
 $('#wprev').addEventListener('click',()=>show(s-1));
 wz.addEventListener('submit',e=>{e.preventDefault();if(!valid(s))return;if(s<N){show(s+1);return}
  wz.innerHTML=`<div class="done" role="status" tabindex="-1" id="done"><div class="dcheck"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div><b>도입 문의가 접수되었습니다 (예시)</b><p>샘플 사이트라 실제로 전송되지는 않습니다.<br>실제 사이트에서는 관리자 화면과 담당자 메일 · 문자로 바로 전달됩니다.</p><a class="btn b-pri" href="../../contact.html"><span>오안나니에 제작 문의</span>${arrow}</a></div>`;
  $('#done').focus();if(G()&&!RM){G().from('#done',{y:30,autoAlpha:0,duration:.8,ease:'expo.out'});$$('.dcheck path,.dcheck circle').forEach((p,i)=>{const L=p.getTotalLength();G().fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.9,delay:.2+i*.4,ease:'power2.out'})})}});}

/* ---------- admin ---------- */
const app=$('.app');
if(app){$$('.aside [data-p]').forEach(b=>b.addEventListener('click',()=>{$$('.aside [data-p]').forEach(x=>x.classList.toggle('on',x===b));$$('.apanel').forEach(p=>p.classList.toggle('on',p.id==='p-'+b.dataset.p));
  if(G()&&!RM)G().from('#p-'+b.dataset.p+' > *',{y:20,autoAlpha:0,duration:.5,stagger:.06,ease:'expo.out'})}));
 const pf=$('#pform'),ml=$('#mylist');
 const list=()=>{const m=mine();$('#k-posts').textContent=(window.NEWS||[]).length+m.length;
  ml.innerHTML=m.length?m.map(p=>`<li><span class="tag">${esc(p.cat)}</span><a href="news-view.html?id=${p.id}">${esc(p.title)}</a><small>${esc(p.date)}</small><button type="button" data-del="${p.id}" aria-label="삭제">삭제</button></li>`).join(''):'<li class="empty">아직 등록한 글이 없습니다.</li>'};
 list();
 pf.addEventListener('submit',e=>{e.preventDefault();const t=pf.elements.title.value.trim(),b=pf.elements.body.value.trim();
  if(!t||!b){$('#pmsg').textContent='제목과 내용을 입력해 주세요.';return}
  const d=new Date(),date=`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  const m=mine();m.unshift({id:'m'+Date.now(),cat:pf.elements.cat.value,pin:pf.elements.pin.checked,date,img:pf.elements.img.value,title:t,body:b.split(/\n+/).filter(Boolean),mine:true});
  try{localStorage.setItem(KEY,JSON.stringify(m.slice(0,20)))}catch{}
  pf.reset();list();$('#pmsg').innerHTML='등록되었습니다. <a href="news.html">소식 게시판에서 확인 →</a>'});
 ml.addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;localStorage.setItem(KEY,JSON.stringify(mine().filter(p=>String(p.id)!==b.dataset.del)));list()});
 $('#pclear').addEventListener('click',()=>{localStorage.removeItem(KEY);list()});}
})();
