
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

const won=n=>Math.round(n).toLocaleString('ko-KR');
/* 휴대폰 송금 데모 */
const ph=$('#phone');if(ph){let v='';const sh=$('.sheet',ph),amt=$('.amt',ph),dn=$('.done',ph);
 const upd=()=>amt.textContent=(v?won(+v):'0')+'원';
 $('#p-send').addEventListener('click',()=>{sh.classList.add('on');v='';upd()});
 $('#p-fill').addEventListener('click',()=>say('채우기 (샘플)','실제 앱에서는 연결된 계좌에서 잔액을 채울 수 있어요.'));
 $$('.pad button',ph).forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;if(k==='del')v=v.slice(0,-1);else if(v.length<7)v=(v+k).replace(/^0+/,'');upd()}));
 $('.send',ph).addEventListener('click',()=>{if(!v||+v<1000){amt.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:240});$('#p-msg').textContent='1,000원 이상 입력해 주세요';return}
  const bal=+$('#p-bal').dataset.v;if(+v>bal){amt.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:240});$('#p-msg').textContent=`잔액이 부족해요 (보낼 수 있는 금액 ${won(bal)}원)`;return}
  $('#p-msg').textContent='';$('#p-done-t').textContent=won(+v)+'원을 보냈어요';dn.classList.add('on');sh.classList.remove('on');
  const b=$('#p-bal');b.textContent=won(+b.dataset.v-+v)+'원';b.dataset.v=+b.dataset.v-+v;
  $('#p-list').insertAdjacentHTML('afterbegin',`<li><i style="background:#4338ca">김</i><span>김모아에게 송금</span><em class="m">-${won(+v)}</em></li>`);
  setTimeout(()=>dn.classList.remove('on'),1800)})}
/* 환율 계산 (가상 환율) */
const fx=$('#fx');if(fx){const R={USD:1385,JPY:9.2,EUR:1490,VND:.055};const a=$('#fx-a'),c=$('#fx-c'),o=$('#fx-o'),r=$('#fx-r');
 const go=()=>{const k=+a.value.replace(/[^\d]/g,'')||0;a.value=k?won(k):'';const v=k/R[c.value];o.textContent=v.toLocaleString('ko-KR',{maximumFractionDigits:c.value==='VND'?0:2})+' '+c.value;r.textContent=`예시 환율 1 ${c.value} = ${R[c.value]}원 · 수수료 0원 (이벤트 예시)`};
 a.addEventListener('input',go);c.addEventListener('change',go);go()}
/* 모으기 계산기 */
const cl=$('#calc');if(cl){const m=$('#c-m'),y=$('#c-y'),r=$('#c-r');
 const go=()=>{const M=+m.value,Y=+y.value,R=+r.value/100/12;let s=0;const pts=[];for(let i=1;i<=Y*12;i++){s=s*(1+R)+M;if(i%12===0)pts.push(s)}
  $('#c-mo').textContent=won(M)+'원';$('#c-yo').textContent=Y+'년';$('#c-ro').textContent=(+r.value).toFixed(1)+'%';
  $('#c-out').textContent=won(s)+'원';$('#c-int').textContent=won(s-M*Y*12);
  const mx=pts[pts.length-1];$('#bars').innerHTML=pts.map(p=>`<i style="height:${Math.max(6,p/mx*100)}%"></i>`).join('')};
 [m,y,r].forEach(x=>x.addEventListener('input',go));go()}
/* 정산 달력 */
const st=$('#settle');if(st){const t=new Date();let h='';for(let i=0;i<7;i++){const d=new Date(t);d.setDate(t.getDate()+i);const w=d.getDay(),pay=w!==0&&w!==6;h+=`<div class="${pay&&i>0?'pay':''}"><b>${d.getDate()}</b>${'일월화수목금토'[w]}${pay&&i>0?'<br>정산':''}</div>`}st.innerHTML=h}
/* 수수료 계산 */
const fc=$('#feec');if(fc){const s=$('#fee-s'),t=$('#fee-t');const go=()=>{const v=+s.value.replace(/[^\d]/g,'')||0;s.value=v?won(v):'';const rate=+t.value;const fee=Math.round(v*rate/100);$('#fee-o').textContent=won(fee)+'원';$('#fee-n').textContent=won(v-fee)+'원'};s.addEventListener('input',go);t.addEventListener('change',go);go()}
/* 뉴스룸 */
const ng=$('#ng');if(ng){const N=D.news;const card=(n,f)=>f?`<button type="button" class="nfeat" data-id="${n.id}" data-c="${n.c}"><span class="im"><img src="img/${n.img}.webp" alt="" width="1400" height="900"></span><span><span class="tagm">${n.c}<time>${n.d}</time></span><b>${n.t}</b><span style="color:var(--mut)">${n.s}</span></span></button>`:`<button type="button" class="ni" data-id="${n.id}" data-c="${n.c}"><span class="im"><img src="img/${n.img}.webp" alt="" loading="lazy" width="1400" height="900"></span><span class="tagm">${n.c}<time>${n.d}</time></span><b>${n.t}</b></button>`;
 $('#nf').innerHTML=card(N[0],1);ng.innerHTML=N.slice(1).map(n=>card(n)).join('');
 let cat='',q='';const ap=()=>{let k=0;$$('[data-id]',$('#news')).forEach(b=>{const n=N.find(x=>x.id==b.dataset.id);const ok=(!cat||n.c===cat)&&(!q||(n.t+n.s).includes(q));b.hidden=!ok;if(ok)k++});$('#nempty').hidden=!!k};
 chips($('#nchips'),v=>{cat=v;ap()});$('#nq').addEventListener('input',e=>{q=e.target.value.trim();ap()});
 $('#news').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const n=N.find(x=>x.id==b.dataset.id);openMd(`<article class="art"><div class="im"><img src="img/${n.img}.webp" alt=""></div><div class="tx"><span class="tagm">${n.c}<time>${n.d}</time></span><h2>${n.t}</h2><p>${n.s}</p><p>이 글은 샘플 사이트를 위한 예시 기사예요. 실제 회사 · 수치 · 투자 정보가 아니에요.</p><p>실제 사이트에서는 관리자 화면에서 보도자료와 블로그 글을 올리고, 분류와 검색으로 찾아볼 수 있어요.</p></div></article>`)})}
/* 채용 */
const jl=$('#jl');if(jl){jl.innerHTML=D.jobs.map((j,i)=>`<a href="#" data-i="${i}" data-team="${j.team}" data-type="${j.type}"><b>${j.t}</b><span>${j.team}</span><span>${j.loc} · ${j.type}</span>${"<svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14M13 6l6 6-6 6\"/></svg>"}</a>`).join('');
 const tm=$('#c-team'),tp=$('#c-type');const ap=()=>{let k=0;$$('a',jl).forEach(a=>{const ok=(!tm.value||a.dataset.team===tm.value)&&(!tp.value||a.dataset.type===tp.value);a.hidden=!ok;if(ok)k++});$('#jcnt').textContent=k+'개 포지션'};
 tm.addEventListener('change',ap);tp.addEventListener('change',ap);ap();
 jl.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const j=D.jobs[a.dataset.i];openMd(`<div class="art" style="padding:40px"><span class="tagm">${j.team}<time>${j.loc} · ${j.type}</time></span><h2>${j.t}</h2><p><b>이런 일을 해요</b><br>모아 앱의 핵심 기능을 만들고, 사용자가 돈을 더 쉽게 관리하도록 도와요. (예시 공고)</p><p><b>이런 분을 찾아요</b><br>사용자 관점에서 문제를 정의하고 끝까지 해결해 본 경험이 있는 분.</p><p><b>채용 과정</b><br>서류 → 직무 인터뷰 → 컬처 인터뷰 → 처우 협의 (약 3–4주)</p><p><button class="btn b-ac" type="button" data-demo>지원하기 (샘플)</button></p></div>`)})}
/* 고객지원 */
const fq=$('#faq');if(fq){let cat='',q='';const ap=()=>{let k=0;$$('.acc-i',fq).forEach(i=>{const ok=(!cat||i.dataset.c===cat)&&(!q||i.textContent.includes(q));i.hidden=!ok;if(ok)k++});$('#fempty').hidden=!!k};
 chips($('#fchips'),v=>{cat=v;ap()});$('#fq').addEventListener('input',e=>{q=e.target.value.trim();ap()})}
const af=$('#askf');if(af)af.addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#a-n'),$('#a-n').value.trim().length>=2,'이름을 적어 주세요.'),vField($('#a-p'),/^010-\d{4}-\d{4}$/.test($('#a-p').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#a-m'),$('#a-m').value.trim().length>=10,'문의 내용을 10자 이상 적어 주세요.')].every(Boolean);if(!ok)return;if(!$('#a-ok').checked){say('동의가 필요해요','답변을 위해 개인정보 수집에 동의해 주세요.');return}say('문의를 받았어요 (샘플)','실제 사이트에서는 접수 번호가 문자로 발송되고, 평일 기준 하루 안에 답변해요. 계좌번호 · 비밀번호는 절대 적지 마세요.');af.reset()});
