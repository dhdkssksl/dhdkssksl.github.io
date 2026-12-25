window.HOURS={0:null,1:[9.5,19.5],2:[9.5,19.5],3:[9.5,19.5],4:[9.5,19.5],5:[9.5,19.5],6:[9.5,14]};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const won=n=>n.toLocaleString('ko-KR');
(()=>{const hd=$('header');if(!hd)return;const f=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',f,{passive:true});f();})();
(()=>{const b=$('.menu');if(!b)return;b.addEventListener('click',()=>{document.documentElement.style.setProperty('--mtop',$('header').getBoundingClientRect().bottom+'px');const o=document.body.classList.toggle('mopen');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu')});$$('#mnav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');b.setAttribute('aria-expanded','false')}));})();
(()=>{const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));})();
const dlg=$('#dlg');let dlgBack=null;
function say(t,p){if(!dlg)return;dlgBack=document.activeElement;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;dlg.classList.add('on');setTimeout(()=>$('[data-x]',dlg).focus(),30)}
function unsay(){dlg.classList.remove('on');dlgBack&&dlgBack.focus&&dlgBack.focus()}
if(dlg){dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))unsay()});addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))unsay()});}
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();say('About this sample',a.dataset.demo||'This is a sample site, so nothing is actually connected.<br>In a real build, this links to the feature you need.')}));
(()=>{const t=$('.totop');if(!t)return;addEventListener('scroll',()=>t.classList.toggle('on',scrollY>700),{passive:true});t.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));})();
/* 영업시간: window.HOURS = {0:null,1:[9,18],...} (24h, 소수 가능) */
function hoursState(H){const d=new Date(),w=d.getDay(),h=d.getHours()+d.getMinutes()/60,r=H[w];
 const f=x=>{const hh=Math.floor(x),mm=Math.round((x-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
 if(r&&h>=r[0]&&h<r[1])return{open:true,text:'Open now · until '+f(r[1])};
 if(r&&h<r[0])return{open:false,text:'Opens today at '+f(r[0])+''};
 for(let i=1;i<8;i++){const n=H[(w+i)%7];if(n){return{open:false,text:'Closed · Opens '+(i===1?'Tomorrow':['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][(w+i)%7]+'')+' '+f(n[0])+''}}}
 return{open:false,text:'Closed today'}}
if(window.HOURS){const s=hoursState(window.HOURS);$$('[data-open]').forEach(e=>{e.classList.toggle('is-open',s.open);e.querySelector('b')?e.querySelector('b').textContent=s.text:e.textContent=s.text});
 const w=new Date().getDay();$$('[data-day]').forEach(r=>{if(+r.dataset.day===w){r.classList.add('today');r.insertAdjacentHTML('beforeend','')}})}
/* 아코디언 */
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
/* 연락처 입력: 숫자만 + 하이픈 */
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtD=s=>{const d=new Date(s+'T12:00:00');return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]} ${d.getDate()} (${DN[d.getDay()]})`};
/* 탭: role=tablist 안의 [data-k] 버튼 */
function tabs(root,cb){if(!root)return;const B=()=>$$('[data-k]',root);const set=k=>{B().forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});cb(k)};
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)set(b.dataset.k)});
 root.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const L=B(),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];set(n.dataset.k);n.focus()});
 const first=B().find(b=>b.getAttribute('aria-selected')==='true')||B()[0];if(first)set(first.dataset.k);return set}
/* 달력: mkCal(el,{days:60,closed:[0],onPick}) */
function mkCal(el,o){const t=new Date();t.setHours(12,0,0,0);const min=new Date(t);min.setDate(min.getDate()+(o.from??1));const max=new Date(t);max.setDate(max.getDate()+(o.days||60));
 let view=new Date(min.getFullYear(),min.getMonth(),1,12),pick=null;
 const draw=()=>{const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h=`<div class="cal-h"><button type="button" class="cal-p" aria-label="Previous month">‹</button><b>${['January','February','March','April','May','June','July','August','September','October','November','December'][m]} ${y}</b><button type="button" class="cal-n" aria-label="Next month">›</button></div><div class="cal-g">`+DN.map((d,i)=>`<span class="cal-w ${i===0?'su':''}">${d}</span>`).join('');
  for(let i=0;i<f;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}">${d}<span class="sr"> ['January','February','March','April','May','June','July','August','September','October','November','December'][m], ${DN[x.getDay()]}${dis?', unavailable':''}</span></button>`}
  el.innerHTML=h+'</div>';$('.cal-p',el).disabled=view<=new Date(min.getFullYear(),min.getMonth(),1,12);$('.cal-n',el).disabled=new Date(y,m+1,1,12)>max};
 el.addEventListener('click',e=>{if(e.target.closest('.cal-p')){view.setMonth(view.getMonth()-1);draw();return}if(e.target.closest('.cal-n')){view.setMonth(view.getMonth()+1);draw();return}
  const b=e.target.closest('[data-d]');if(!b||b.disabled)return;pick=b.dataset.d;draw();o.onPick&&o.onPick(pick)});draw();return{reset(){pick=null;draw()},get:()=>pick}}
/* 시간 슬롯: 날짜별로 일부 마감(예시) */
function slots(day,list){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))%997;return list.map((t,i)=>[t,(h>>i)%4===0])}
/* 사진 확대: [data-lb] 이미지 묶음 */
(()=>{const L=$$('[data-lb]');if(!L.length)return;const box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Enlarged photo');
 box.innerHTML='<button type="button" class="lb-x" aria-label="Close">×</button><button type="button" class="lb-p" aria-label="Previous photo">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-n" aria-label="Next photo">›</button>';document.body.appendChild(box);
 let i=0,G=[],back=null;const show=()=>{const a=G[i];$('img',box).src=a.dataset.lb;$('img',box).alt=a.querySelector('img')?.alt||'';$('figcaption',box).textContent=(a.dataset.cap||a.querySelector('img')?.alt||'')+`  ${i+1} / ${G.length}`};
 const open=a=>{G=$$('[data-lb]').filter(x=>x.offsetParent!==null);i=G.indexOf(a);back=a;show();box.classList.add('on');$('.lb-x',box).focus()};const close=()=>{box.classList.remove('on');back&&back.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(a){e.preventDefault();open(a)}});
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-p')){i=(i+G.length-1)%G.length;show()}else if(e.target.closest('.lb-n')){i=(i+1)%G.length;show()}});
 addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'){i=(i+G.length-1)%G.length;show()}if(e.key==='ArrowRight'){i=(i+1)%G.length;show()}})})();

$$('form.vform').forEach(F=>F.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 $$('[data-req]',F).forEach(el=>{const v=el.value.trim();let good=v.length>0;if(good&&el.matches('[data-tel]'))good=/^01\d-\d{3,4}-\d{4}$/.test(v);if(good&&el.type==='email')good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);if(good&&el.type==='date'&&el.min)good=v>=el.min&&(!el.max||v<=el.max);if(good&&el.dataset.min)good=v.length>=+el.dataset.min;ok=vField(el,good,el.dataset.req)&&ok});
 if(!ok){$('.bad input,.bad select,.bad textarea',F)?.focus();return}
 const ag=$('[data-agree]',F);if(ag&&!ag.checked){say('Consent needed','Please agree to share your contact details so we can reply.');return}
 if(F.dataset.check&&window[F.dataset.check]&&!window[F.dataset.check](F))return;
 const sum=$$('[data-req]',F).filter(el=>!el.matches('[data-tel],[type=email]')&&el.tagName!=='TEXTAREA').slice(0,4).map(el=>esc(el.value.trim())).join(' · ');
 say(F.dataset.ok+' (sample)',(sum?sum+'<br>':'')+'This is a sample site, so nothing was actually submitted.');F.reset();F.dispatchEvent(new Event('done'))}));
$$('input[type=date][data-days]').forEach(i=>{const t=new Date();i.min=iso(new Date(t.getTime()+864e5*(+i.dataset.from||0)));i.max=iso(new Date(t.getTime()+864e5*+i.dataset.days))});
/* 숫자 올라가기 */
(()=>{const N=$$('[data-n]');if(!N.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=el.dataset.n,n=parseFloat(t.replace(/,/g,'')),dec=(t.split('.')[1]||'').length,st=performance.now();const f=now=>{const p=Math.min(1,(now-st)/1200),v=n*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toLocaleString('ko-KR');if(p<1)requestAnimationFrame(f);else el.textContent=t};requestAnimationFrame(f)}),{threshold:.4});N.forEach(x=>io.observe(x))})();
const HZ='小寒 大寒 立春 雨水 驚蟄 春分 清明 穀雨 立夏 小滿 芒種 夏至 小暑 大暑 立秋 處暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' '),JG=[["Minor Cold", "01-05", "Wrap your neck against the cold wind and warm up with hot soup."], ["Major Cold", "01-20", "The coldest time. Loosen a stiff body slowly with morning stretches."], ["Start of Spring", "02-04", "Spring begins. Try getting up early for some sunlight instead of sleeping in."], ["Rain Water", "02-19", "Snow turns to rain. Rest well to fend off seasonal colds."], ["Awakening of Insects", "03-05", "Your body wakes up too. Restart with light walks."], ["Spring Equinox", "03-20", "Day and night are equal. Try keeping regular mealtimes."], ["Clear and Bright", "04-04", "More time outdoors. On high-dust days, exercise indoors."], ["Grain Rain", "04-20", "Frequent spring rain. If you feel heavy on humid days, eat light."], ["Start of Summer", "05-05", "Summer begins. Sip cold drinks a little at a time."], ["Grain Buds", "05-21", "The sun gets stronger. Drink plenty of water after midday outings."], ["Grain in Ear", "06-05", "An easy time to get worn out. A 20-minute nap helps."], ["Summer Solstice", "06-21", "The longest day. Try not to push back your bedtime."], ["Minor Heat", "07-07", "The real heat begins. Keep air-conditioner drafts off your body."], ["Major Heat", "07-22", "The hottest time. If you've sweated a lot, replace both salt and water."], ["Start of Autumn", "08-07", "Autumn begins. Be ready for cool mornings and evenings."], ["End of Heat", "08-23", "The heat breaks. Give your summer-weary stomach a rest."], ["White Dew", "09-07", "Dew forms. Carry a light jacket."], ["Autumn Equinox", "09-23", "Day and night are equal again. Check the humidity where you sleep."], ["Cold Dew", "10-08", "The season of cold dew. If your hands and feet are cold, try a foot bath."], ["Frost Descent", "10-23", "Frost arrives. If your joints feel stiff, use a warm compress."], ["Start of Winter", "11-07", "Winter begins. Build an indoor exercise habit early."], ["Minor Snow", "11-22", "Around the first snow. The air dries out, so drink water often."], ["Major Snow", "12-07", "Heavy snow season. Watch out for icy paths."], ["Winter Solstice", "12-21", "The longest night. Go to bed early, after a warm bowl of red bean porridge."]];
(()=>{const d=$('#dial');if(!d)return;const t=new Date(),y=t.getFullYear();let cur=23;JG.forEach((j,i)=>{const [m,dd]=j[1].split('-').map(Number);if(new Date(y,m-1,dd)<=t)cur=i});
 d.insertAdjacentHTML('beforeend',JG.map((j,i)=>`<button type="button" data-i="${i}" style="--a:${i*15}deg" aria-pressed="false" class="${i===cur?'now':''}" aria-label="${j[0]}${i===cur?' (current term)':''}" title="${j[0]}">${HZ[i]}<span class="sr">${i===cur?' (current term)':''}</span></button>`).join(''));
 const show=i=>{const j=JG[i],[m,dd]=j[1].split('-').map(Number);$$('#dial button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));$('#jgN').textContent=j[0];$('#jgS').textContent=i===cur?'Current term':'Solar term';$('#jgD').textContent=`around ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]} ${dd}`;$('#jgT').innerHTML=`<b>${j[0]} · around ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]} ${dd}</b>${j[2]}`};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)});show(cur)})();
(()=>{const C=$$('#ck input');if(!C.length)return;const T={d:['Digestion','Keep regular mealtimes; we\'ll look at your eating habits together at the visit.'],s:['Sleep & fatigue','We\'ll talk about when you fall asleep and how tired you feel.'],c:['Circulation & cold','We\'ll check how cold your hands, feet and lower belly get.'],p:['Musculoskeletal','We\'ll check your sitting posture and where it hurts.']};
 const f=()=>{const n={};C.filter(x=>x.checked).forEach(x=>n[x.value]=(n[x.value]||0)+1);const k=Object.keys(n).sort((a,b)=>n[b]-n[a]);
  $('#ckR').innerHTML=k.length?`<b>To talk about at your visit: ${k.map(x=>T[x][0]).join(' · ')}</b>${T[k[0]][1]}<br><a href="reserve.en.html" style="font-weight:800;text-decoration:underline">Book with these notes</a><p class="note" style="margin-top:8px">This is not a diagnosis. A proper assessment needs an exam.</p>`:'Pick the items that apply.'};C.forEach(c=>c.addEventListener('change',f))})();
