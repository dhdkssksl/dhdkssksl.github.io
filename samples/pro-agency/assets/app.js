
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

const W=D.works;
/* 히어로 캔버스: 부드러운 색 덩어리가 마우스를 따라감 (움직임 줄이기 설정이면 멈춤) */
const cv=$('#blob');
if(cv){const cx=cv.getContext('2d');let w,h,dpr=Math.min(2,devicePixelRatio||1),mx=.7,my=.4,tx=.7,ty=.4,vis=true,t0=performance.now();
 const RMm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const B=[['#ff5a1f',.28],['#6b4bff',.22],['#ffd2bf',.3],['#1f6bff',.16]];
 const rs=()=>{w=cv.clientWidth;h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;cx.setTransform(dpr,0,0,dpr,0,0)};rs();addEventListener('resize',rs);
 addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height},{passive:true});
 new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(cv);
 const draw=now=>{const t=(now-t0)/1000;mx+=(tx-mx)*.04;my+=(ty-my)*.04;cx.clearRect(0,0,w,h);cx.globalCompositeOperation='multiply';
  B.forEach((b,i)=>{const a=t*.25+i*1.7;const x=(i===0?mx:.5+Math.cos(a)*.28)*w,y=(i===0?my:.45+Math.sin(a*1.3)*.25)*h,r=Math.max(w,h)*b[1];
   const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,b[0]+'cc');g.addColorStop(1,b[0]+'00');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()});
  cx.globalCompositeOperation='source-over'};
 const loop=now=>{if(vis)draw(now);requestAnimationFrame(loop)};if(RMm)draw(t0+4000);else requestAnimationFrame(loop)}
/* 작업 목록 호버 이미지 */
const hov=$('.hov');if(hov&&matchMedia('(hover:hover) and (pointer:fine)').matches){const hi=$('img',hov);
 $$('.wl a').forEach(a=>{a.addEventListener('mouseenter',()=>{hi.src='img/'+a.dataset.img+'.webp';hov.classList.add('on')});a.addEventListener('mouseleave',()=>hov.classList.remove('on'))});
 addEventListener('mousemove',e=>{hov.style.left=e.clientX+'px';hov.style.top=e.clientY+'px'},{passive:true})}
/* 작업 그리드 */
const wg=$('#wg');if(wg){wg.innerHTML=W.map(w=>`<a class="w" href="case.html?id=${w.id}" data-c="${w.c}" data-cursor="VIEW"><span class="im"><img src="img/${w.img}.webp" alt="" loading="lazy" width="1600" height="1000"></span><span class="meta"><h3>${w.t}</h3><small>${w.c} · ${w.y}</small></span></a>`).join('');
 const cnt=()=>$('#cnt').textContent=$$('.w:not([hidden])',wg).length+' projects';cnt();
 chips($('#wchips'),v=>{$$('.w',wg).forEach(x=>x.hidden=!!v&&x.dataset.c!==v);cnt();window.ScrollTrigger&&ScrollTrigger.refresh()})}
/* 케이스 상세 */
const cs=$('#case');if(cs){const id=new URLSearchParams(location.search).get('id');let i=W.findIndex(w=>w.id===id);if(i<0)i=0;const w=W[i],n=W[(i+1)%W.length];
 document.title=w.t+' | 모티프 스튜디오 (PROFESSIONAL 샘플)';
 $('#c-t').textContent=w.t;$('#c-img').src='img/'+w.img+'.webp';$('#c-img').alt=w.t+' 대표 이미지';
 $('#c-cl').textContent=w.cl;$('#c-c').textContent=w.c;$('#c-y').textContent=w.y;$('#c-r').textContent=w.r;
 const others=W.filter(x=>x.id!==w.id).slice(0,3);$$('.cgal img').forEach((im,k)=>{const s=k===0?w:others[k-1];im.src='img/'+s.img+'.webp';im.alt=w.t+' 작업 이미지 '+(k+1)});
 $('#pal').innerHTML=[w.col,'#111111','#efece6',n.col].map((c,k)=>`<span style="background:${c};color:${k===2?'#111':'#fff'}">${c.toUpperCase()}</span>`).join('');
 $('#next').href='case.html?id='+n.id;$('#next b').textContent=n.t}
/* 저널 */
const jg=$('#jg');if(jg){const P=D.posts;jg.innerHTML=P.map(p=>`<button type="button" class="jp" data-id="${p.id}" data-c="${p.c}"><span class="im"><img src="img/${p.img}.webp" alt="" loading="lazy" width="1600" height="1000"></span><span class="m"><span>${p.c}</span><span>${p.d}</span></span><b>${p.t}</b><p>${p.s}</p></button>`).join('');
 let cat='',q='';const ap=()=>{let n=0;$$('.jp',jg).forEach(b=>{const p=P.find(x=>x.id==b.dataset.id);const ok=(!cat||p.c===cat)&&(!q||(p.t+p.s).includes(q));b.hidden=!ok;if(ok)n++});$('#jempty').hidden=!!n};
 chips($('#jchips'),v=>{cat=v;ap()});$('#jq').addEventListener('input',e=>{q=e.target.value.trim();ap()});
 jg.addEventListener('click',e=>{const b=e.target.closest('.jp');if(!b)return;const p=P.find(x=>x.id==b.dataset.id);openMd(`<article class="art"><div class="im"><img src="img/${p.img}.webp" alt=""></div><div class="tx"><span class="eyebrow">${p.c} · ${p.d}</span><h2>${p.t}</h2><p>${p.s}</p><p>이 글은 샘플 사이트를 위한 예시 본문이에요. 실제 사이트에서는 관리자 화면에서 글을 쓰고, 사진과 영상을 넣어 발행할 수 있어요.</p><p>모티프 스튜디오는 프로젝트마다 배운 것을 저널에 기록해 다음 팀과 고객에게 나눠요.</p></div></article>`)})}
/* 채용 */
const jb=$('#jobs');if(jb){jb.innerHTML=D.jobs.map((j,i)=>`<div class="acc-i" data-team="${j.team}"><button type="button" aria-expanded="false">${j.t}<small>${j.team} · ${j.type} · ${j.lv}</small><i></i></button><div class="a"><div><p>${j.d}</p><p><button class="btn b-ink" type="button" data-apply="${i}">지원하기</button></p></div></div></div>`).join('');
 $$('.acc button',jb).forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
 chips($('#jbchips'),v=>$$('.acc-i',jb).forEach(x=>x.hidden=!!v&&x.dataset.team!==v));
 jb.addEventListener('click',e=>{const b=e.target.closest('[data-apply]');if(!b)return;const j=D.jobs[b.dataset.apply];
  openMd(`<form class="art" id="apf" novalidate style="padding:40px"><span class="eyebrow">Apply</span><h2 style="font-size:28px;margin:10px 0 24px">${j.t} 지원</h2><div class="bf"><div class="f"><label for="ap-n">이름</label><input id="ap-n" autocomplete="name"></div><div class="f"><label for="ap-e">이메일</label><input id="ap-e" type="email" autocomplete="email"></div><div class="f"><label for="ap-l">포트폴리오 링크</label><input id="ap-l" type="url" placeholder="https://"></div><button class="btn b-ac" type="submit">지원서 보내기</button><p class="disc">샘플 사이트라 실제로 전송되지 않아요.</p></div></form>`);
  $('#apf').addEventListener('submit',ev=>{ev.preventDefault();const ok=[vField($('#ap-n'),$('#ap-n').value.trim().length>=2,'이름을 적어 주세요.'),vField($('#ap-e'),/^\S+@\S+\.\S+$/.test($('#ap-e').value),'이메일 형식을 확인해 주세요.'),vField($('#ap-l'),/^https?:\/\/\S+/.test($('#ap-l').value),'https://로 시작하는 링크를 적어 주세요.')].every(Boolean);if(!ok)return;closeMd();say('지원서를 받았어요 (샘플)','실제 사이트에서는 담당자에게 메일로 전달되고, 1주일 안에 답장을 드려요.')})})}
/* 프로젝트 문의 */
const bf=$('#bf');if(bf){const fl=$('#bfile');fl.addEventListener('change',()=>$('#bfn').textContent=fl.files.length?fl.files[0].name+' (샘플이라 올라가지 않아요)':'기획서 · 참고 자료 첨부 (선택)');
 bf.addEventListener('submit',e=>{e.preventDefault();const sv=$$('[name=sv]:checked').map(x=>x.value);const bd=$('[name=bd]:checked');
  const ok=[vField($('#b-n'),$('#b-n').value.trim().length>=2,'이름을 적어 주세요.'),vField($('#b-e'),/^\S+@\S+\.\S+$/.test($('#b-e').value),'이메일 형식을 확인해 주세요.'),vField($('#b-m'),$('#b-m').value.trim().length>=10,'프로젝트를 10자 이상 소개해 주세요.')].every(Boolean);
  if(!sv.length){say('서비스를 골라 주세요','필요한 서비스를 하나 이상 골라 주세요.');return}if(!bd){say('예산을 골라 주세요','대략적인 예산 범위를 골라 주세요.');return}if(!ok){$('.f.bad input,.f.bad textarea').focus();return}
  if(!$('#b-ok').checked){say('동의가 필요해요','답장을 위해 개인정보 수집에 동의해 주세요.');return}
  say('문의를 받았어요 (샘플)',`${sv.join(' · ')} / ${bd.value}<br>실제 사이트에서는 2영업일 안에 담당 프로듀서가 답장을 드려요.`);bf.reset();$('#bfn').textContent='기획서 · 참고 자료 첨부 (선택)'})}
