(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G=()=>window.gsap;
const onReady=f=>{if(window.PM&&window.gsap)PM.ready.push(f);else addEventListener('DOMContentLoaded',f)};
const ur='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
const P=window.PROJECTS||[],J=window.JOURNAL||[];

/* ---------- loader + hero intro ---------- */
const ld=$('.loader');
const heroIntro=(d=0)=>{const g=G();if(!g||RM)return;
 const tl=g.timeline({delay:d});
 tl.fromTo('.h-bg img',{scale:1.35},{scale:1,duration:2.2,ease:'expo.out'},0)
   .fromTo('.h-title .ln>span',{yPercent:115},{yPercent:0,duration:1.5,ease:'expo.out',stagger:.12},.15)
   .fromTo('.h-top span',{yPercent:120,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:1,ease:'expo.out',stagger:.08},.5)
   .fromTo('.h-bot',{y:30,autoAlpha:0},{y:0,autoAlpha:1,duration:1.2,ease:'expo.out'},.7)
   .fromTo('.hd',{yPercent:-100},{yPercent:0,duration:1,ease:'expo.out'},.6);
 g.to('.h-bg img',{yPercent:18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 g.to('.h-title',{yPercent:-30,autoAlpha:.2,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
};
if(ld){
 if(RM||!window.gsap){ld.classList.add('gone')}
 else{
  const seen=sessionStorage.getItem('oa-ld');
  window.PM&&PM.lenis&&PM.lenis.stop();
  gsap.set('.h-title .ln>span',{yPercent:115});
  const num=$('.ld-num b'),o={v:0},dur=seen?.7:2;
  const tl=gsap.timeline({onComplete:()=>{ld.classList.add('gone');sessionStorage.setItem('oa-ld',1);PM.lenis&&PM.lenis.start()}});
  tl.from('.ld-name span',{yPercent:110,duration:.9,ease:'expo.out',stagger:.1})
    .to(o,{v:100,duration:dur,ease:'power2.inOut',onUpdate:()=>num.textContent=Math.round(o.v)},0)
    .to('.ld-bar i',{scaleX:1,duration:dur,ease:'power2.inOut'},0)
    .to('.ld-in',{y:-40,autoAlpha:0,duration:.6,ease:'power3.in'})
    .to(ld,{clipPath:'inset(0 0 100% 0)',duration:1.1,ease:'expo.inOut'},'-=.15')
    .add(()=>heroIntro(0),'-=.9');
 }
}

onReady(()=>{const g=G();if(!g||RM)return;
 // steps line
 const sl=$('.sline i');if(sl)g.fromTo(sl,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.srow',start:'top 80%',end:'bottom 40%',scrub:true}});
 // detail hero
 if($('.pd-hero')){g.fromTo('.pd-bg img',{scale:1.3},{scale:1,duration:2,ease:'expo.out'});g.to('.pd-bg img',{yPercent:15,ease:'none',scrollTrigger:{trigger:'.pd-hero',start:'top top',end:'bottom top',scrub:true}})}
 // gallery reveal
 $$('.gal button').forEach(b=>g.fromTo(b,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.4,ease:'expo.inOut',scrollTrigger:{trigger:b,start:'top 88%',once:true}}));
 // footer big text
 g.from('.fbig span',{yPercent:100,duration:1.4,ease:'expo.out',stagger:.1,scrollTrigger:{trigger:'.fbig',start:'top 95%',once:true}});
 // project cards rise
 $$('.pj').forEach(p=>g.from(p,{y:80,autoAlpha:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:p,start:'top 92%',once:true}}));
 $$('.pj figure img').forEach(i=>g.fromTo(i,{scale:1.2},{scale:1,ease:'none',scrollTrigger:{trigger:i.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
});

/* ---------- hover image follow ---------- */
const hi=$('.hover-img');
if(hi&&FINE&&!RM&&window.gsap){const img=$('img',hi);const xt=gsap.quickTo(hi,'x',{duration:.6,ease:'power3'}),yt=gsap.quickTo(hi,'y',{duration:.6,ease:'power3'});
 addEventListener('mousemove',e=>{xt(e.clientX);yt(e.clientY)});
 const bind=sel=>$$(sel).forEach(a=>{a.addEventListener('mouseenter',()=>{if(sel==='.pj'&&!$('#pjgrid').classList.contains('list'))return;img.src=a.dataset.img;hi.classList.add('on')});a.addEventListener('mouseleave',()=>hi.classList.remove('on'))});
 bind('.rows a');bind('.pj');}

/* ---------- journal cards ---------- */
const jcard=j=>`<a class="jc" href="journal-view.html?id=${j.id}" data-cursor="READ"><figure><img src="img/${esc(j.img)}" alt="" width="1400" height="933" loading="lazy"></figure><div class="jm"><span>${esc(j.cat)}</span><span>${esc(j.date)}</span></div><h3>${esc(j.title)}</h3></a>`;
const lat=$('#latest');if(lat)lat.innerHTML=J.slice(0,3).map(jcard).join('');
const jl=$('#jlist');
if(jl){let cat='전체',q='',n=6;
 const render=(anim)=>{const L=J.filter(j=>(cat==='전체'||j.cat===cat)&&(!q||(j.title+j.body.join(' ')).toLowerCase().includes(q.toLowerCase())));
  const prev=jl.children.length;jl.innerHTML=L.slice(0,n).map(jcard).join('');$('#jempty').hidden=L.length>0;$('#jmore').hidden=L.length<=n;
  if(G()&&!RM){const items=[...jl.children].slice(anim==='more'?prev:0);G().from(items,{y:60,autoAlpha:0,duration:1,ease:'expo.out',stagger:.08});ScrollTrigger.refresh()}};
 $('.btools .filters').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;n=6;$$('.btools [data-c]').forEach(x=>x.setAttribute('aria-selected',x===b));render()});
 $('#bsearch').addEventListener('submit',e=>{e.preventDefault();q=$('#q').value.trim();n=6;render()});$('#q').addEventListener('input',e=>{if(!e.target.value){q='';render()}});
 $('#jmore').addEventListener('click',()=>{n+=3;render('more')});render();}
const jt=$('#jv-title');
if(jt){const id=new URLSearchParams(location.search).get('id'),i=Math.max(0,J.findIndex(j=>String(j.id)===id)),j=J[i];
 document.title=`${j.title} | 오안나니 아키텍츠 (PROFESSIONAL 샘플)`;jt.textContent=j.title;$('#jv-cat').textContent=`( ${j.cat} )`;$('#jv-meta').textContent=`${j.date} · OANNANI ARCHITECTS`;
 $('#jv-img').src='img/'+j.img;$('#jv-body').innerHTML=j.body.map(p=>`<p>${esc(p)}</p>`).join('')+'<p class="note">※ 샘플 사이트의 예시 게시글입니다.</p>';
 const pv=J[i+1],nx=J[i-1];const set=(el,x,lab)=>{el.hidden=!x;if(x){el.href=`journal-view.html?id=${x.id}`;el.innerHTML=`<small>${lab}</small>${esc(x.title)}`}};
 set($('#jv-prev'),pv,'Previous');set($('#jv-next'),nx,'Next');}

/* ---------- projects ---------- */
const fl=$('.pj-tools .filters');
if(fl){const cards=$$('#pjgrid .pj');
 fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',fl).forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.f;
  const apply=()=>{cards.forEach(p=>p.hidden=!(c==='전체'||p.dataset.cat===c));if(G()&&!RM)G().fromTo(cards.filter(p=>!p.hidden),{y:50,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:'expo.out',stagger:.07});window.ScrollTrigger&&ScrollTrigger.refresh()};
  if(G()&&!RM)G().to(cards.filter(p=>!p.hidden),{autoAlpha:0,y:-20,duration:.3,stagger:.03,onComplete:apply});else apply()});
 $$('.views button').forEach(b=>b.addEventListener('click',()=>{$$('.views button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const grid=$('#pjgrid');grid.classList.toggle('list',b.dataset.v==='list');if(G()&&!RM)G().fromTo(cards.filter(p=>!p.hidden),{y:30,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,ease:'expo.out',stagger:.05});window.ScrollTrigger&&ScrollTrigger.refresh()}));}

/* ---------- project detail ---------- */
if($('.pd-hero')){const id=new URLSearchParams(location.search).get('id');let i=P.findIndex(p=>p.id===id);if(i<0)i=0;const p=P[i],n=P[(i+1)%P.length];
 document.title=`${p.ko} ${p.en} | 오안나니 아키텍츠 (PROFESSIONAL 샘플)`;
 $('#pd-hero').src='img/'+p.img;$('#pd-hero').alt=p.ko+' 외관';$('#pd-title').textContent=p.en;$('#pd-ko').textContent=`${p.ko} · ${p.loc}`;
 $('#pd-type').textContent=p.type;$('#pd-loc').textContent=p.loc;$('#pd-year').textContent=p.year;$('#pd-area').textContent=p.area;
 $('#pd-sum').textContent=p.sum;$('#pd-story').innerHTML=p.story.map(s=>`<p>${esc(s)}</p>`).join('');
 $('#gal').innerHTML=p.gal.map((g,k)=>`<button type="button" data-k="${k}" data-cursor="ZOOM" aria-label="사진 ${k+1} 크게 보기"><img src="img/${esc(g)}" alt="${esc(p.ko)} 사진 ${k+1}" width="1600" height="1067" loading="lazy"></button>`).join('');
 $('#pd-next').href=`project.html?id=${n.id}`;$('#pd-nimg').src='img/'+n.img;$('#pd-nt').textContent=n.en;
 const lb=$('#lb'),li=$('#lb-img');let k=0,last;
 const show=x=>{k=(x+p.gal.length)%p.gal.length;li.src='img/'+p.gal[k];li.alt=`${p.ko} 사진 ${k+1}`;$('#lb-c').textContent=`${k+1} / ${p.gal.length}`;if(G()&&!RM)G().fromTo(li,{autoAlpha:0,scale:.96},{autoAlpha:1,scale:1,duration:.6,ease:'expo.out'})};
 const close=()=>{lb.classList.remove('open');PM.lenis&&PM.lenis.start();last&&last.focus()};
 $('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;last=b;lb.classList.add('open');PM.lenis&&PM.lenis.stop();show(+b.dataset.k);$('.lb-x').focus()});
 $('.lb-x').addEventListener('click',close);$('.lb-p').addEventListener('click',()=>show(k-1));$('.lb-n').addEventListener('click',()=>show(k+1));
 lb.addEventListener('click',e=>{if(e.target===lb)close()});
 addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});}

/* ---------- FAQ smooth ---------- */
$$('.acc details').forEach(d=>{const s=$('summary',d),a=$('.ans',d);
 s.addEventListener('click',e=>{if(!G()||RM)return;e.preventDefault();
  if(d.open){G().to(a,{height:0,duration:.5,ease:'power3.inOut',onComplete:()=>{d.open=false;a.style.height=''}})}
  else{d.open=true;G().fromTo(a,{height:0},{height:a.scrollHeight,duration:.6,ease:'power3.out',onComplete:()=>a.style.height=''})}})});

/* ---------- contact ---------- */
const cf=$('#cf');
if(cf){const t=new URLSearchParams(location.search).get('type');if(t){const r=$(`input[name=type][value="${t}"]`,cf);if(r)r.checked=true}
 const ar=$('#area'),av=$('#area-v');const upd=()=>{const v=+ar.value;av.textContent=`${v.toLocaleString()}㎡ (약 ${Math.round(v/3.3058)}평)${v>=1000?' 이상':''}`;ar.style.setProperty('--p',((v-ar.min)/(ar.max-ar.min)*100)+'%')};ar.addEventListener('input',upd);upd();
 $('#file').addEventListener('change',e=>{const f=[...e.target.files];$('#file-t').textContent=f.length?f.map(x=>x.name).join(', '):'참고 사진 · 도면 첨부 (선택)'});
 const rules={name:v=>v.trim()?'':'성함을 입력해 주세요.',tel:v=>/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim())?'':'연락처를 확인해 주세요. (예: 010-1234-5678)',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?'':'이메일 형식을 확인해 주세요.',msg:v=>v.trim().length>=10?'':'10자 이상 적어 주세요.'};
 const chk=k=>{const el=cf.elements[k],m=rules[k](el.value);el.classList.toggle('bad',!!m);el.setAttribute('aria-invalid',!!m);el.closest('.fld').querySelector('.err').textContent=m;return !m};
 Object.keys(rules).forEach(k=>cf.elements[k].addEventListener('blur',()=>{if(cf.elements[k].value)chk(k)}));
 cf.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(k=>!chk(k));const ag=cf.elements.agree.checked;$('#e-agree').textContent=ag?'':'개인정보 수집 · 이용에 동의해 주세요.';
  if(bad.length||!ag){(bad.length?cf.elements[bad[0]]:cf.elements.agree).focus();return}
  cf.outerHTML=`<div class="done" role="status" tabindex="-1" id="done"><b>Thank you.<br>상담 신청이 접수되었습니다.</b><p>샘플 사이트라 실제로 전송되지는 않습니다.<br>실제 사이트에서는 담당자 메일 · 문자로 바로 전달됩니다.</p><a class="btn b-dark" href="../../contact.html"><span class="bt-t"><i>오안나니에 제작 문의</i></span><span class="bt-i">${ur}</span></a></div>`;
  $('#done').focus();if(G()&&!RM)G().from('#done>*',{y:40,autoAlpha:0,duration:1,stagger:.1,ease:'expo.out'})});}
})();
