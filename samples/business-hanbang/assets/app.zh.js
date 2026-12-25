window.HOURS={0:null,1:[9.5,19.5],2:[9.5,19.5],3:[9.5,19.5],4:[9.5,19.5],5:[9.5,19.5],6:[9.5,14]};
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
const JG=[["小寒", "01-05", "用围巾护住脖子挡寒风，喝碗热汤暖暖身子。"], ["大寒", "01-20", "最冷的时候。早晨做伸展，慢慢舒展僵硬的身体。"], ["立春", "02-04", "春天开始了。别睡懒觉，早起晒晒太阳。"], ["雨水", "02-19", "雪化为雨的时节。充分休息，预防换季感冒。"], ["惊蛰", "03-05", "身体也苏醒的时节。从轻松散步重新开始。"], ["春分", "03-20", "昼夜等长的日子。试着固定吃饭时间。"], ["清明", "04-04", "户外活动增多。雾霾多的日子改为室内运动。"], ["谷雨", "04-20", "春雨频繁。潮湿天身体沉重的话，饮食清淡些。"], ["立夏", "05-05", "夏天开始了。冷饮要少量分次喝。"], ["小满", "05-21", "阳光变强。中午户外活动后要多喝水。"], ["芒种", "06-05", "容易疲惫的时节。午睡20分钟很有帮助。"], ["夏至", "06-21", "白昼最长的一天。注意别推迟睡觉时间。"], ["小暑", "07-07", "真正的炎热开始了。别让空调风直吹身体。"], ["大暑", "07-22", "最热的时候。出汗多时要同时补充盐分和水分。"], ["立秋", "08-07", "秋天开始了。注意早晚温差。"], ["处暑", "08-23", "暑气消退。让夏天疲惫的肠胃休息一下。"], ["白露", "09-07", "露水凝结。出门带件薄外套。"], ["秋分", "09-23", "昼夜再次等长。检查一下卧室湿度。"], ["寒露", "10-08", "寒露时节。手脚冰凉的话，泡脚很好。"], ["霜降", "10-23", "开始降霜。关节僵硬的话用热敷。"], ["立冬", "11-07", "冬天开始了。提前养成室内运动习惯。"], ["小雪", "11-22", "初雪时节。天气干燥，要常喝水。"], ["大雪", "12-07", "多雪的时节。注意冰面滑倒。"], ["冬至", "12-21", "黑夜最长的一天。早点睡，喝碗热乎的红豆粥。"]];
(()=>{const d=$('#dial');if(!d)return;const t=new Date(),y=t.getFullYear();let cur=23;JG.forEach((j,i)=>{const [m,dd]=j[1].split('-').map(Number);if(new Date(y,m-1,dd)<=t)cur=i});
 d.insertAdjacentHTML('beforeend',JG.map((j,i)=>`<button type="button" data-i="${i}" style="--a:${i*15}deg" aria-pressed="false" class="${i===cur?'now':''}">${j[0]}<span class="sr">${i===cur?'（当前节气）':''}</span></button>`).join(''));
 const show=i=>{const j=JG[i],[m,dd]=j[1].split('-').map(Number);$$('#dial button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));$('#jgN').textContent=j[0];$('#jgS').textContent=i===cur?'当前节气':'节气';$('#jgD').textContent=`${m}月${dd}日前后`;$('#jgT').innerHTML=`<b>${j[0]} · ${m}月${dd}日前后</b>${j[2]}`};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)});show(cur)})();
(()=>{const C=$$('#ck input');if(!C.length)return;const T={d:['消化','固定吃饭时间，就诊时一起看看饮食习惯。'],s:['睡眠 · 疲劳','一起聊聊入睡时间和疲劳感。'],c:['循环 · 畏寒','确认手脚和小腹的冰凉程度。'],p:['肌肉骨骼','确认坐姿和疼痛部位。']};
 const f=()=>{const n={};C.filter(x=>x.checked).forEach(x=>n[x.value]=(n[x.value]||0)+1);const k=Object.keys(n).sort((a,b)=>n[b]-n[a]);
  $('#ckR').innerHTML=k.length?`<b>就诊时要聊的: ${k.map(x=>T[x][0]).join(' · ')}</b>${T[k[0]][1]}<br><a href="reserve.zh.html" style="font-weight:800;text-decoration:underline">按此内容预约</a><p class="note" style="margin-top:8px">这不是诊断，准确判断需要就诊后才能做出。</p>`:'请选择符合的项目。'};C.forEach(c=>c.addEventListener('change',f))})();
