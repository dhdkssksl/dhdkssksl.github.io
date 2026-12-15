/* 오안나니 PROFESSIONAL 샘플 공용 모션 (GSAP + ScrollTrigger + SplitText + Lenis) */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const G=window.gsap;
const PM=window.PM={$, $$, RM, FINE, ready:[]};
document.documentElement.classList.toggle('rm',RM);
if(!G){document.documentElement.classList.add('nomotion','pm-on');return}
G.registerPlugin(ScrollTrigger,SplitText);

/* ---------- smooth scroll ---------- */
let lenis=null;
if(!RM&&window.Lenis){
 lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});
 lenis.on('scroll',ScrollTrigger.update);
 G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0);
}
PM.lenis=lenis;
PM.scrollTo=(target,o={})=>{if(lenis)lenis.scrollTo(target,{offset:o.offset||0,duration:1.4});else{const el=typeof target==='string'?$(target):target;
 const y=typeof target==='number'?target:el.getBoundingClientRect().top+scrollY+(o.offset||0);scrollTo({top:y,behavior:RM?'auto':'smooth'})}};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h.length<2)return;const t=$(h);if(!t)return;e.preventDefault();PM.scrollTo(t,{offset:-80})}));

/* ---------- header hide/show + progress ---------- */
const hd=$('header.hd');
if(hd){let last=0;ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{const y=s.scroll();
 hd.classList.toggle('solid',y>40);
 if(!document.body.classList.contains('menu-open'))hd.classList.toggle('hide',y>last&&y>300);last=y;
 const pb=$('.progress');if(pb)pb.style.transform=`scaleX(${s.progress})`}});}
const tt=$('.totop');
if(tt){tt.addEventListener('click',()=>PM.scrollTo(0));ScrollTrigger.create({start:700,end:'max',onToggle:s=>tt.classList.toggle('show',s.isActive)})}

/* ---------- mobile menu ---------- */
const mb=$('.burger'),mn=$('.mmenu');
if(mb&&mn){
 const set=o=>{mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');document.body.classList.toggle('menu-open',o);
  if(lenis)o?lenis.stop():lenis.start();
  if(o&&!RM)G.fromTo($$('.mmenu .mi',mn),{yPercent:110},{yPercent:0,duration:.7,stagger:.05,ease:'expo.out',delay:.15})};
 mb.addEventListener('click',()=>set(mb.getAttribute('aria-expanded')!=='true'));
 addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 mn.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
}

/* ---------- page transition ---------- */
const pt=$('.pt');
if(pt&&!RM){
 G.to(pt,{yPercent:-100,duration:.9,ease:'expo.inOut',delay:.05,onComplete:()=>pt.classList.add('done')});
 $$('a[href]').forEach(a=>{const h=a.getAttribute('href');
  if(!h||h.startsWith('#')||h.startsWith('mailto:')||h.startsWith('tel:')||h.startsWith('sms:')||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-demo'))return;
  if(/^https?:/.test(h)&&!h.includes(location.host))return;
  a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const url=new URL(h,location.href);
   if(url.pathname===location.pathname&&url.hash)return;e.preventDefault();pt.classList.remove('done');
   G.fromTo(pt,{yPercent:100},{yPercent:0,duration:.6,ease:'expo.in',onComplete:()=>location.href=url.href})})});
 addEventListener('pageshow',e=>{if(e.persisted){G.set(pt,{yPercent:-100});pt.classList.add('done')}});
}else if(pt)pt.classList.add('done');

/* ---------- start (after fonts) ---------- */
const start=()=>{
 // split headlines
 $$('[data-split]').forEach(el=>{
  const mode=el.dataset.split||'lines';
  if(RM)return;
  const st=SplitText.create(el,{type:mode==='chars'?'words,chars':'lines',mask:mode==='chars'?'words':'lines',linesClass:'sl',wordsClass:'sw',charsClass:'sc',aria:'auto'});
  const tg=mode==='chars'?st.chars:st.lines;
  const fromV={yPercent:110,rotate:mode==='chars'?6:0};
  const anim={yPercent:0,rotate:0,duration:mode==='chars'?1:1.1,ease:'expo.out',stagger:mode==='chars'?.025:.09,delay:+(el.dataset.delay||0)};
  G.set(tg,fromV);
  if(el.hasAttribute('data-now'))G.to(tg,anim);
  else ScrollTrigger.create({trigger:el,start:'top 88%',once:true,onEnter:()=>G.to(tg,anim)});
 });
 // fade up
 $$('[data-up]').forEach(el=>{if(RM)return;G.from(el,{y:+(el.dataset.up||50),autoAlpha:0,duration:1.1,ease:'expo.out',delay:+(el.dataset.delay||0),
  scrollTrigger:el.hasAttribute('data-now')?null:{trigger:el,start:'top 90%',once:true}})});
 // stagger groups
 $$('[data-stagger]').forEach(g=>{if(RM)return;const kids=[...g.children];G.from(kids,{y:60,autoAlpha:0,duration:1,ease:'expo.out',stagger:.1,
  scrollTrigger:{trigger:g,start:'top 88%',once:true}})});
 // image clip reveal
 $$('[data-reveal]').forEach(el=>{if(RM)return;const img=el.querySelector('img');const dir=el.dataset.reveal||'up';
  const from={up:'inset(100% 0 0 0)',left:'inset(0 100% 0 0)',right:'inset(0 0 0 100%)',center:'inset(20% 20% 20% 20% round 24px)'}[dir]||'inset(100% 0 0 0)';
  const tl=G.timeline({scrollTrigger:{trigger:el,start:'top 85%',once:true}});
  tl.fromTo(el,{clipPath:from},{clipPath:'inset(0% 0% 0% 0%)',duration:1.4,ease:'expo.inOut'});
  if(img)tl.fromTo(img,{scale:1.35},{scale:1,duration:1.8,ease:'expo.out'},0)});
 // parallax
 $$('[data-parallax]').forEach(el=>{if(RM)return;const v=+(el.dataset.parallax||15);
  G.fromTo(el,{yPercent:-v},{yPercent:v,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})});
 // scale-in full image (clip expands while scrolling)
 $$('[data-expand]').forEach(el=>{if(RM)return;
  G.fromTo(el,{clipPath:'inset(12% 18% 12% 18% round 28px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:el,start:'top 85%',end:'top 15%',scrub:true}});
  const img=el.querySelector('img');if(img)G.fromTo(img,{scale:1.25},{scale:1,ease:'none',scrollTrigger:{trigger:el,start:'top 85%',end:'top 15%',scrub:true}})});
 // word fill text
 $$('[data-fill]').forEach(el=>{
  const st=SplitText.create(el,{type:'words',wordsClass:'fw'});
  if(RM)return;
  G.fromTo(st.words,{opacity:.16},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:el,start:'top 80%',end:'bottom 45%',scrub:true}})});
 // counters
 $$('[data-count]').forEach(el=>{const end=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length;
  const fmt=v=>v.toLocaleString('ko-KR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
  if(RM){el.textContent=fmt(end);return}const o={v:0};el.textContent=fmt(0);
  ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>G.to(o,{v:end,duration:2,ease:'power3.out',onUpdate:()=>el.textContent=fmt(o.v)})})});
 // marquee
 $$('[data-marquee]').forEach(m=>{const tr=m.querySelector('.mq-track');if(!tr)return;tr.innerHTML+=tr.innerHTML;
  if(RM)return;const sp=+(m.dataset.marquee||40);let dir=m.dataset.dir==='right'?1:-1;
  const tw=G.fromTo(tr,{xPercent:dir<0?0:-50},{xPercent:dir<0?-50:0,duration:sp,ease:'none',repeat:-1});
  ScrollTrigger.create({trigger:m,start:'top bottom',end:'bottom top',onUpdate:s=>{const v=Math.min(Math.abs(s.getVelocity())/400,4);G.to(tw,{timeScale:1+v,duration:.2,overwrite:true});G.to(tw,{timeScale:1,duration:1,delay:.25})}})});
 // horizontal pinned scroll (desktop), native swipe on mobile
 const mm=G.matchMedia();
 mm.add('(min-width: 900px)',()=>{
  $$('[data-hscroll]').forEach(sec=>{if(RM)return;const tr=sec.querySelector('.h-track');if(!tr)return;
   const dist=()=>tr.scrollWidth-sec.querySelector('.h-view').clientWidth;
   const bar=sec.querySelector('.h-bar i'),num=sec.querySelector('.h-num b'),n=parseInt((sec.querySelector('.h-num')||{}).textContent.split('/')[1])||tr.children.length;
   const tw=G.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:()=>'+='+dist(),pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1,
    onUpdate:s=>{if(bar)bar.style.transform=`scaleX(${s.progress})`;if(num)num.textContent=String(Math.min(n,1+Math.floor(s.progress*n*.999))).padStart(2,'0')}}});
   $$('.h-track [data-hp]',sec).forEach(img=>G.fromTo(img,{xPercent:-8},{xPercent:8,ease:'none',scrollTrigger:{trigger:img.parentElement,containerAnimation:tw,start:'left right',end:'right left',scrub:true}}));
  });
  // stacking cards
  $$('[data-stack]').forEach(w=>{if(RM)return;const cards=$$('.stk',w);
   cards.forEach((c,i)=>{if(i===cards.length-1)return;
    G.to(c,{scale:.92,filter:'brightness(.7)',ease:'none',scrollTrigger:{trigger:cards[i+1],start:'top 60%',end:'top 15%',scrub:true}})})});
 });
 // magnetic
 if(FINE&&!RM)$$('[data-magnetic]').forEach(b=>{const s=+(b.dataset.magnetic||.35);
  b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();G.to(b,{x:(e.clientX-r.left-r.width/2)*s,y:(e.clientY-r.top-r.height/2)*s,duration:.5,ease:'power3.out'})});
  b.addEventListener('mouseleave',()=>G.to(b,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'}))});
 // tilt
 if(FINE&&!RM)$$('[data-tilt]').forEach(el=>{const p=el.parentElement;
  p.addEventListener('mousemove',e=>{const r=p.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   G.to(el,{rotateY:x*10,rotateX:-y*8,duration:.8,ease:'power3.out',transformPerspective:1200})});
  p.addEventListener('mouseleave',()=>G.to(el,{rotateY:0,rotateX:0,duration:1.2,ease:'power3.out'}))});
 // custom cursor
 const cur=$('.cursor');
 if(cur&&FINE&&!RM){document.documentElement.classList.add('has-cursor');
  const xt=G.quickTo(cur,'x',{duration:.35,ease:'power3'}),yt=G.quickTo(cur,'y',{duration:.35,ease:'power3'});
  addEventListener('mousemove',e=>{xt(e.clientX);yt(e.clientY)});
  document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-cursor]');cur.classList.toggle('big',!!t);cur.querySelector('span').textContent=t?t.dataset.cursor:'';
   cur.classList.toggle('link',!t&&!!e.target.closest('a,button,label,summary,input,select,textarea'))});
 }else if(cur)cur.remove();
 PM.ready.forEach(f=>f());
 ScrollTrigger.refresh();
};
const go=()=>{document.documentElement.classList.add('pm-on');start()};
(document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(go);
addEventListener('load',()=>ScrollTrigger.refresh());

/* ---------- demo dialog ---------- */
const dlg=$('#dlg');
if(dlg){let last;const close=()=>{dlg.classList.remove('open');lenis&&lenis.start();last&&last.focus()};
 $$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();last=a;dlg.classList.add('open');lenis&&lenis.stop();$('[data-x]',dlg).focus()}));
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('open'))close()});}
})();
