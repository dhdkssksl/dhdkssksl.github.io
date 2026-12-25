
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

const CLS={"s": ["新芽班", "5 – 6岁", "周二 · 周四 15:00 – 16:00", "五感游戏 · 锻炼手部力量 · 用大画笔尽情画", "110,000韩元", "每周2次 · 含材料费"], "n": ["小树班", "7岁 – 小一", "周一 · 周三 · 周五 16:00 – 17:20", "观察画 · 调色 · 手工基础", "140,000韩元", "每周3次 · 含材料费"], "h": ["天空班", "小二 – 小四", "周二 · 周四 17:00 – 18:30 / 周六 10:00", "明暗 · 透视 · 把想法画出来", "150,000韩元", "每周2次 + 可选周六特别课"], "b": ["星光班", "小五 – 小六", "周一 · 周三 18:00 – 19:30", "进阶素描 · 数字绘画入门 · 作品集", "160,000韩元", "每周2次 · 含材料费"]};
tabs($('.ctab'),k=>{const c=CLS[k];$('#cPan').innerHTML=`<dl><dt>对象</dt><dd>${c[1]}</dd><dt style="margin-top:14px">课程内容</dt><dd>${c[3]}</dd></dl><dl><dt>课表</dt><dd>${c[2]}</dd></dl><dl><dt>每月学费（示例）</dt><dd class="pr">${c[4]}</dd><dd style="font-size:14px;color:var(--mut)">${c[5]}</dd></dl>`});
/* 반 찾기 (2027년 기준 한국 나이 → 만 나이 대략) */
const fY=$('#fY');for(let y=2022;y>=2014;y--)fY.insertAdjacentHTML('beforeend',`<option value="${y}">${y}年出生</option>`);fY.value='2020';
function find(){const age=2027-+fY.value;let k=age<=6?'s':age<=8?'n':age<=11?'h':'b';if(age<5){$('#fR').innerHTML='<b>等孩子再大一点见</b>5岁起可以上课。如需候补登记，请联系我们。';return}
 const c=CLS[k];$('#fR').innerHTML=`<span class="note">按2027年 ${age}岁</span><b>${c[0]}</b>${c[2]} · ${c[3]}<br><a href="#trial" data-pick="${k}">报名${c[0]}体验</a>`}
fY.addEventListener('change',find);find();
document.addEventListener('click',e=>{const a=e.target.closest('[data-pick]');if(!a)return;const t=$('#tA');t.selectedIndex={s:1,n:2,h:3,b:4}[a.dataset.pick]});
/* 낙서판 */
(()=>{const cv=$('#cv'),x=cv.getContext('2d');const C=[['红色','#e2492f'],['橙色','#f39a2b'],['黄色','#ffcf3f'],['黄绿色','#7cc35b'],['天蓝色','#4fb3e8'],['藏青色','#1f2a5c'],['紫色','#8a5ad1'],['粉色','#f27aa8'],['棕色','#8a5a3a'],['黑色','#222']];let col=C[0][1],sz=10,er=false,down=false,last=null,dirty=false;
 $('#cray').innerHTML=C.map(([n,c],i)=>`<button type="button" style="--c:${c}" aria-pressed="${i===0}" data-c="${c}"><span class="sr">${n}</span></button>`).join('');
 const clear=()=>{x.fillStyle='#fffdf7';x.fillRect(0,0,cv.width,cv.height);dirty=false};clear();
 $('#cray').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;col=b.dataset.c;er=false;$('#er').setAttribute('aria-pressed','false');$$('#cray button').forEach(z=>z.setAttribute('aria-pressed',z===b))});
 $('.sz').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sz=+b.dataset.s;$$('.sz button').forEach(z=>z.setAttribute('aria-pressed',z===b))});
 $('#er').onclick=()=>{er=!er;$('#er').setAttribute('aria-pressed',er)};$('#cl').onclick=clear;
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 const line=(a,b)=>{x.strokeStyle=er?'#fffdf7':col;x.lineWidth=er?sz*2.4:sz;x.lineCap=x.lineJoin='round';x.globalAlpha=er?1:.88;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();
  if(!er){x.globalAlpha=.25;x.lineWidth=sz*.5;x.beginPath();x.moveTo(a[0]+sz*.3,a[1]+sz*.2);x.lineTo(b[0]+sz*.3,b[1]+sz*.2);x.stroke()}x.globalAlpha=1;dirty=true};
 cv.addEventListener('pointerdown',e=>{down=true;last=pos(e);cv.setPointerCapture(e.pointerId);line(last,[last[0]+.1,last[1]+.1])});
 cv.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);line(last,p);last=p});['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>down=false));
 const TP=['我家的小狗','会飞的汽车','我喜欢的食物','海底朋友','未来的房间','下雨天的雨伞','彩虹恐龙','爸爸妈妈的脸'];let ti=Math.floor(Math.random()*TP.length);const st=()=>$('#topic').textContent=TP[ti];st();$('#nt').onclick=()=>{ti=(ti+1)%TP.length;st()};
 let n=0;$('#hang').onclick=()=>{if(!dirty){say('还是一张白纸','先用蜡笔画点什么，再挂到墙上吧。');return}const li=document.createElement('li');li.style.setProperty('--r',(Math.random()*8-4).toFixed(1)+'deg');li.innerHTML=`<img src="${cv.toDataURL('image/png')}" alt="刚画的画 ${++n}" width="1100" height="520"><small>${esc(TP[ti])} · 今天</small>`;$('#wall').prepend(li);$$('#wall li').slice(6).forEach(z=>z.remove());clear()}})();
/* 이달의 수업 표시 */
const m=new Date().getMonth()+1;$(`#mon [data-m="${m}"]`)?.classList.add('now');$(`#mon [data-m="${m}"] b`)?.insertAdjacentHTML('beforeend',' <span class="sr">本月</span>');
