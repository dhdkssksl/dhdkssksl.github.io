window.HOURS={0:[12,21],1:null,2:null,3:[12,21],4:[12,21],5:[12,21],6:[12,21]};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const won=n=>n.toLocaleString('ko-KR');
(()=>{const hd=$('header');if(!hd)return;const f=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',f,{passive:true});f();})();
(()=>{const b=$('.menu');if(!b)return;b.addEventListener('click',()=>{document.documentElement.style.setProperty('--mtop',$('header').getBoundingClientRect().bottom+'px');const o=document.body.classList.toggle('mopen');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'关闭菜单':'打开菜单')});$$('#mnav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');b.setAttribute('aria-expanded','false')}));})();
(()=>{const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));})();
const dlg=$('#dlg');let dlgBack=null;
function say(t,p){if(!dlg)return;dlgBack=document.activeElement;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;dlg.classList.add('on');setTimeout(()=>$('[data-x]',dlg).focus(),30)}
function unsay(){dlg.classList.remove('on');dlgBack&&dlgBack.focus&&dlgBack.focus()}
if(dlg){dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))unsay()});addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))unsay()});}
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();say('示例网站说明',a.dataset.demo||'这是示例网站，不会实际连接。<br>正式制作时会接入您需要的功能。')}));
(()=>{const t=$('.totop');if(!t)return;addEventListener('scroll',()=>t.classList.toggle('on',scrollY>700),{passive:true});t.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));})();
/* 영업시간: window.HOURS = {0:null,1:[9,18],...} (24h, 소수 가능) */
function hoursState(H){const d=new Date(),w=d.getDay(),h=d.getHours()+d.getMinutes()/60,r=H[w];
 const f=x=>{const hh=Math.floor(x),mm=Math.round((x-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
 if(r&&h>=r[0]&&h<r[1])return{open:true,text:'营业中 · '+f(r[1])+'前'};
 if(r&&h<r[0])return{open:false,text:'今天 '+f(r[0])+' 开门'};
 for(let i=1;i<8;i++){const n=H[(w+i)%7];if(n){return{open:false,text:'已打烊 · '+(i===1?'明天':['周日','周一','周二','周三','周四','周五','周六'][(w+i)%7]+'')+' '+f(n[0])+' 开门'}}}
 return{open:false,text:'休息'}}
if(window.HOURS){const s=hoursState(window.HOURS);$$('[data-open]').forEach(e=>{e.classList.toggle('is-open',s.open);e.querySelector('b')?e.querySelector('b').textContent=s.text:e.textContent=s.text});
 const w=new Date().getDay();$$('[data-day]').forEach(r=>{if(+r.dataset.day===w){r.classList.add('today');r.insertAdjacentHTML('beforeend','')}})}
/* 아코디언 */
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
/* 연락처 입력: 숫자만 + 하이픈 */
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DN=['周日','周一','周二','周三','周四','周五','周六'];
const fmtD=s=>{const d=new Date(s+'T12:00:00');return `${d.getMonth()+1}月${d.getDate()}日（${DN[d.getDay()]}）`};
/* 탭: role=tablist 안의 [data-k] 버튼 */
function tabs(root,cb){if(!root)return;const B=()=>$$('[data-k]',root);const set=k=>{B().forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});cb(k)};
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)set(b.dataset.k)});
 root.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const L=B(),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];set(n.dataset.k);n.focus()});
 const first=B().find(b=>b.getAttribute('aria-selected')==='true')||B()[0];if(first)set(first.dataset.k);return set}
/* 달력: mkCal(el,{days:60,closed:[0],onPick}) */
function mkCal(el,o){const t=new Date();t.setHours(12,0,0,0);const min=new Date(t);min.setDate(min.getDate()+(o.from??1));const max=new Date(t);max.setDate(max.getDate()+(o.days||60));
 let view=new Date(min.getFullYear(),min.getMonth(),1,12),pick=null;
 const draw=()=>{const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h=`<div class="cal-h"><button type="button" class="cal-p" aria-label="上个月">‹</button><b>${y}年${m+1}月</b><button type="button" class="cal-n" aria-label="下个月">›</button></div><div class="cal-g">`+DN.map((d,i)=>`<span class="cal-w ${i===0?'su':''}">${d}</span>`).join('');
  for(let i=0;i<f;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}">${d}<span class="sr">日，${m+1}月 ${DN[x.getDay()]}${dis?'，不可预约':''}</span></button>`}
  el.innerHTML=h+'</div>';$('.cal-p',el).disabled=view<=new Date(min.getFullYear(),min.getMonth(),1,12);$('.cal-n',el).disabled=new Date(y,m+1,1,12)>max};
 el.addEventListener('click',e=>{if(e.target.closest('.cal-p')){view.setMonth(view.getMonth()-1);draw();return}if(e.target.closest('.cal-n')){view.setMonth(view.getMonth()+1);draw();return}
  const b=e.target.closest('[data-d]');if(!b||b.disabled)return;pick=b.dataset.d;draw();o.onPick&&o.onPick(pick)});draw();return{reset(){pick=null;draw()},get:()=>pick}}
/* 시간 슬롯: 날짜별로 일부 마감(예시) */
function slots(day,list){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))%997;return list.map((t,i)=>[t,(h>>i)%4===0])}
/* 사진 확대: [data-lb] 이미지 묶음 */
(()=>{const L=$$('[data-lb]');if(!L.length)return;const box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','查看大图');
 box.innerHTML='<button type="button" class="lb-x" aria-label="关闭">×</button><button type="button" class="lb-p" aria-label="上一张">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-n" aria-label="下一张">›</button>';document.body.appendChild(box);
 let i=0,G=[],back=null;const show=()=>{const a=G[i];$('img',box).src=a.dataset.lb;$('img',box).alt=a.querySelector('img')?.alt||'';$('figcaption',box).textContent=(a.dataset.cap||a.querySelector('img')?.alt||'')+`  ${i+1} / ${G.length}`};
 const open=a=>{G=$$('[data-lb]').filter(x=>x.offsetParent!==null);i=G.indexOf(a);back=a;show();box.classList.add('on');$('.lb-x',box).focus()};const close=()=>{box.classList.remove('on');back&&back.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(a){e.preventDefault();open(a)}});
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-p')){i=(i+G.length-1)%G.length;show()}else if(e.target.closest('.lb-n')){i=(i+1)%G.length;show()}});
 addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'){i=(i+G.length-1)%G.length;show()}if(e.key==='ArrowRight'){i=(i+1)%G.length;show()}})})();

$$('form.vform').forEach(F=>F.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 $$('[data-req]',F).forEach(el=>{const v=el.value.trim();let good=v.length>0;if(good&&el.matches('[data-tel]'))good=/^01\d-\d{3,4}-\d{4}$/.test(v);if(good&&el.type==='email')good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);if(good&&el.type==='date'&&el.min)good=v>=el.min&&(!el.max||v<=el.max);if(good&&el.dataset.min)good=v.length>=+el.dataset.min;ok=vField(el,good,el.dataset.req)&&ok});
 if(!ok){$('.bad input,.bad select,.bad textarea',F)?.focus();return}
 const ag=$('[data-agree]',F);if(ag&&!ag.checked){say('需要您的同意','请同意收集联系方式，以便我们与您联系。');return}
 if(F.dataset.check&&window[F.dataset.check]&&!window[F.dataset.check](F))return;
 const sum=$$('[data-req]',F).filter(el=>!el.matches('[data-tel],[type=email]')&&el.tagName!=='TEXTAREA').slice(0,4).map(el=>esc(el.value.trim())).join(' · ');
 say(F.dataset.ok+'（示例）',(sum?sum+'<br>':'')+'这是示例网站，不会实际提交。');F.reset();F.dispatchEvent(new Event('done'))}));
$$('input[type=date][data-days]').forEach(i=>{const t=new Date();i.min=iso(new Date(t.getTime()+864e5*(+i.dataset.from||0)));i.max=iso(new Date(t.getTime()+864e5*+i.dataset.days))});
/* 숫자 올라가기 */
(()=>{const N=$$('[data-n]');if(!N.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=el.dataset.n,n=parseFloat(t.replace(/,/g,'')),dec=(t.split('.')[1]||'').length,st=performance.now();const f=now=>{const p=Math.min(1,(now-st)/1200),v=n*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toLocaleString('ko-KR');if(p<1)requestAnimationFrame(f);else el.textContent=t};requestAnimationFrame(f)}),{threshold:.4});N.forEach(x=>io.observe(x))})();

const BOOKS=[["lit", "慢邮件的季节", "韩○○ 小说", 16800, "#a54a2a", "只靠书信相连的两个人的十二个月。适合冬夜里一页一页慢慢读。"], ["lit", "海浪下的图书馆", "尹○○ 小说", 15000, "#2f5d7c", "被水淹没的村庄里最后一位图书管理员的故事。店主今年推荐最多的书。"], ["ess", "一个人吃晚饭的技术", "徐○○ 散文", 14000, "#86651a", "一人份料理和日常小仪式。篇幅短，适合通勤路上读。"], ["ess", "行走者的地图", "朴○○ 散文", 17500, "#4a6339", "边走边画的手绘社区地图和笔记。喜欢散步的人一定会爱上。"], ["pic", "猫咪搬家", "金○○ 绘本", 13500, "#6e4582", "猫咪适应新家的一周。孩子和大人可以一起看的绘本。"], ["pic", "夜晚的颜色", "李○○ 绘本", 18000, "#22314f", "没有文字，只用色彩流淌的夜晚。很多人买来送礼。"], ["sci", "微小事物的科学", "郑○○ 科普", 19800, "#2d6b66", "藏在灰尘、苔藓、盐晶这些微小事物里的科学故事。"], ["sci", "数星星的方法", "崔○○ 科普", 16500, "#47407a", "从在城市里看星星到宇宙有多大。推荐作为入门书。"]];
$('#gF').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;$$('#gF [data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#bks li').forEach(li=>li.hidden=!(b.dataset.f==='all'||li.dataset.g===b.dataset.f))});
/* 책장 */
(()=>{const sh=$('#shelf');const deco=['#6b4f3a','#a7895f','#3d3a33','#8c3f2f','#2e4b44','#b9a37a'];let h='';const W=[34,40,30,44,36,38,32,42];
 BOOKS.forEach((B,i)=>{h+=`<button type="button" aria-pressed="false" data-b="${i}" style="--c:${B[4]};--w:${W[i]}px;--h:${210+((i*37)%80)}px">${B[1]}<small>${B[2].split(' ')[0]}</small></button>`;if(i%3===1)h+=`<i aria-hidden="true" style="--c:${deco[i%6]};--w:${22+i*2}px;--h:${190+i*9}px"></i>`});
 h+=`<i class="lean" aria-hidden="true" style="--c:#c9b48a;--w:30px;--h:230px"></i>`;sh.innerHTML=h;
 sh.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';$$('#shelf button').forEach(x=>x.setAttribute('aria-pressed','false'));if(!on){$('#memo').innerHTML='<span class="note">便签</span><strong>对哪本书感兴趣？</strong><p>点一下上方书架上的任意书脊。</p>';return}
  b.setAttribute('aria-pressed','true');const B=BOOKS[+b.dataset.b];$('#memo').innerHTML=`<span class="note">店主便签 · ${B[2]} · ${won(B[3])}韩元</span><strong>${B[1]}</strong><p>“${B[5]}”</p><button type="button" class="btn b-ln sm" data-add="${B[1]}">加入订书单</button>`;drawCart()})})();
/* 주문서 담기 */
const cart=[];function drawCart(){$('#cart').innerHTML=cart.length?cart.map((t,i)=>`<li><span>${esc(t)}</span><button type="button" data-rm="${i}">移除<span class="sr"> ${esc(t)}</span></button></li>`).join(''):'<li class="note">还没有。请点击上方的“加入订书单”。</li>';$('#oB').value=cart.join(', ');
 $$('[data-add]').forEach(b=>{const on=cart.includes(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'已加入 ✓':'加入订书单'})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){const t=a.dataset.add,i=cart.indexOf(t);i<0?cart.push(t):cart.splice(i,1);drawCart();return}const r=e.target.closest('[data-rm]');if(r){cart.splice(+r.dataset.rm,1);drawCart()}});
$('#oF').addEventListener('done',()=>{cart.length=0;drawCart()});
/* 취향 퀴즈 */
$('#qz').addEventListener('submit',e=>{e.preventDefault();const v=k=>($(`input[name=${k}]:checked`)||{}).value;const a=v('q1'),b=v('q2'),c=v('q3');
 if(!a||!b||!c){say('请回答全部三个问题','我们会根据您的回答挑选一本。');return}
 let i=c==='kid'?4:c==='gift'?5:a==='know'?(b==='short'?7:6):a==='far'?1:(b==='short'?2:3);if(a==='calm'&&b==='long'&&c==='me')i=0;const B=BOOKS[i];
 const r=$('#qR');r.hidden=false;r.innerHTML=`<div class="cv" style="--c:${B[4]}"><b>${B[1]}</b><small>${B[2]}</small></div><div><span class="note">为你挑的一本</span><strong>${B[1]}</strong><p>${B[5]}</p><button type="button" class="btn b-ln sm" data-add="${B[1]}" style="margin-top:10px">加入订书单</button></div>`;drawCart()});
