window.HOURS={0:null,1:[9.5,19.5],2:[9.5,19.5],3:[9.5,19.5],4:[9.5,19.5],5:[9.5,19.5],6:[9.5,14]};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const won=n=>n.toLocaleString('ko-KR');
(()=>{const hd=$('header');if(!hd)return;const f=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',f,{passive:true});f();})();
(()=>{const b=$('.menu');if(!b)return;b.addEventListener('click',()=>{document.documentElement.style.setProperty('--mtop',$('header').getBoundingClientRect().bottom+'px');const o=document.body.classList.toggle('mopen');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')});$$('#mnav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('mopen');b.setAttribute('aria-expanded','false')}));})();
(()=>{const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));})();
const dlg=$('#dlg');let dlgBack=null;
function say(t,p){if(!dlg)return;dlgBack=document.activeElement;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;dlg.classList.add('on');setTimeout(()=>$('[data-x]',dlg).focus(),30)}
function unsay(){dlg.classList.remove('on');dlgBack&&dlgBack.focus&&dlgBack.focus()}
if(dlg){dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))unsay()});addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))unsay()});}
$$('[data-demo]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();say('サンプルサイトのご案内',a.dataset.demo||'サンプルサイトのため、実際には接続されません。<br>本番制作では、ご希望の機能につなげます。')}));
(()=>{const t=$('.totop');if(!t)return;addEventListener('scroll',()=>t.classList.toggle('on',scrollY>700),{passive:true});t.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));})();
/* 영업시간: window.HOURS = {0:null,1:[9,18],...} (24h, 소수 가능) */
function hoursState(H){const d=new Date(),w=d.getDay(),h=d.getHours()+d.getMinutes()/60,r=H[w];
 const f=x=>{const hh=Math.floor(x),mm=Math.round((x-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
 if(r&&h>=r[0]&&h<r[1])return{open:true,text:'営業中 · '+f(r[1])+'まで'};
 if(r&&h<r[0])return{open:false,text:'本日 '+f(r[0])+' オープン'};
 for(let i=1;i<8;i++){const n=H[(w+i)%7];if(n){return{open:false,text:'営業時間外 · '+(i===1?'明日':['日','月','火','水','木','金','土'][(w+i)%7]+'曜日')+' '+f(n[0])+' オープン'}}}
 return{open:false,text:'定休日'}}
if(window.HOURS){const s=hoursState(window.HOURS);$$('[data-open]').forEach(e=>{e.classList.toggle('is-open',s.open);e.querySelector('b')?e.querySelector('b').textContent=s.text:e.textContent=s.text});
 const w=new Date().getDay();$$('[data-day]').forEach(r=>{if(+r.dataset.day===w){r.classList.add('today');r.insertAdjacentHTML('beforeend','')}})}
/* 아코디언 */
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
/* 연락처 입력: 숫자만 + 하이픈 */
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DN=['日','月','火','水','木','金','土'];
const fmtD=s=>{const d=new Date(s+'T12:00:00');return `${d.getMonth()+1}月${d.getDate()}日(${DN[d.getDay()]})`};
/* 탭: role=tablist 안의 [data-k] 버튼 */
function tabs(root,cb){if(!root)return;const B=()=>$$('[data-k]',root);const set=k=>{B().forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});cb(k)};
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)set(b.dataset.k)});
 root.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const L=B(),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=L[(i+(e.key==='ArrowRight'?1:L.length-1))%L.length];set(n.dataset.k);n.focus()});
 const first=B().find(b=>b.getAttribute('aria-selected')==='true')||B()[0];if(first)set(first.dataset.k);return set}
/* 달력: mkCal(el,{days:60,closed:[0],onPick}) */
function mkCal(el,o){const t=new Date();t.setHours(12,0,0,0);const min=new Date(t);min.setDate(min.getDate()+(o.from??1));const max=new Date(t);max.setDate(max.getDate()+(o.days||60));
 let view=new Date(min.getFullYear(),min.getMonth(),1,12),pick=null;
 const draw=()=>{const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h=`<div class="cal-h"><button type="button" class="cal-p" aria-label="前の月">‹</button><b>${y}年${m+1}月</b><button type="button" class="cal-n" aria-label="次の月">›</button></div><div class="cal-g">`+DN.map((d,i)=>`<span class="cal-w ${i===0?'su':''}">${d}</span>`).join('');
  for(let i=0;i<f;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){const x=new Date(y,m,d,12),k=iso(x),dis=x<min||x>max||(o.closed||[]).includes(x.getDay());h+=`<button type="button" data-d="${k}" ${dis?'disabled':''} aria-pressed="${k===pick}">${d}<span class="sr">日、${m+1}月 ${DN[x.getDay()]}曜日${dis?'、予約不可':''}</span></button>`}
  el.innerHTML=h+'</div>';$('.cal-p',el).disabled=view<=new Date(min.getFullYear(),min.getMonth(),1,12);$('.cal-n',el).disabled=new Date(y,m+1,1,12)>max};
 el.addEventListener('click',e=>{if(e.target.closest('.cal-p')){view.setMonth(view.getMonth()-1);draw();return}if(e.target.closest('.cal-n')){view.setMonth(view.getMonth()+1);draw();return}
  const b=e.target.closest('[data-d]');if(!b||b.disabled)return;pick=b.dataset.d;draw();o.onPick&&o.onPick(pick)});draw();return{reset(){pick=null;draw()},get:()=>pick}}
/* 시간 슬롯: 날짜별로 일부 마감(예시) */
function slots(day,list){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))%997;return list.map((t,i)=>[t,(h>>i)%4===0])}
/* 사진 확대: [data-lb] 이미지 묶음 */
(()=>{const L=$$('[data-lb]');if(!L.length)return;const box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','写真を拡大表示');
 box.innerHTML='<button type="button" class="lb-x" aria-label="閉じる">×</button><button type="button" class="lb-p" aria-label="前の写真">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-n" aria-label="次の写真">›</button>';document.body.appendChild(box);
 let i=0,G=[],back=null;const show=()=>{const a=G[i];$('img',box).src=a.dataset.lb;$('img',box).alt=a.querySelector('img')?.alt||'';$('figcaption',box).textContent=(a.dataset.cap||a.querySelector('img')?.alt||'')+`  ${i+1} / ${G.length}`};
 const open=a=>{G=$$('[data-lb]').filter(x=>x.offsetParent!==null);i=G.indexOf(a);back=a;show();box.classList.add('on');$('.lb-x',box).focus()};const close=()=>{box.classList.remove('on');back&&back.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(a){e.preventDefault();open(a)}});
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-p')){i=(i+G.length-1)%G.length;show()}else if(e.target.closest('.lb-n')){i=(i+1)%G.length;show()}});
 addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'){i=(i+G.length-1)%G.length;show()}if(e.key==='ArrowRight'){i=(i+1)%G.length;show()}})})();

$$('form.vform').forEach(F=>F.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 $$('[data-req]',F).forEach(el=>{const v=el.value.trim();let good=v.length>0;if(good&&el.matches('[data-tel]'))good=/^01\d-\d{3,4}-\d{4}$/.test(v);if(good&&el.type==='email')good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);if(good&&el.type==='date'&&el.min)good=v>=el.min&&(!el.max||v<=el.max);if(good&&el.dataset.min)good=v.length>=+el.dataset.min;ok=vField(el,good,el.dataset.req)&&ok});
 if(!ok){$('.bad input,.bad select,.bad textarea',F)?.focus();return}
 const ag=$('[data-agree]',F);if(ag&&!ag.checked){say('同意が必要です','ご案内のため、連絡先の収集に同意してください。');return}
 if(F.dataset.check&&window[F.dataset.check]&&!window[F.dataset.check](F))return;
 const sum=$$('[data-req]',F).filter(el=>!el.matches('[data-tel],[type=email]')&&el.tagName!=='TEXTAREA').slice(0,4).map(el=>esc(el.value.trim())).join(' · ');
 say(F.dataset.ok+'(サンプル)',(sum?sum+'<br>':'')+'サンプルサイトのため、実際には受け付けられません。');F.reset();F.dispatchEvent(new Event('done'))}));
$$('input[type=date][data-days]').forEach(i=>{const t=new Date();i.min=iso(new Date(t.getTime()+864e5*(+i.dataset.from||0)));i.max=iso(new Date(t.getTime()+864e5*+i.dataset.days))});
/* 숫자 올라가기 */
(()=>{const N=$$('[data-n]');if(!N.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=el.dataset.n,n=parseFloat(t.replace(/,/g,'')),dec=(t.split('.')[1]||'').length,st=performance.now();const f=now=>{const p=Math.min(1,(now-st)/1200),v=n*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toLocaleString('ko-KR');if(p<1)requestAnimationFrame(f);else el.textContent=t};requestAnimationFrame(f)}),{threshold:.4});N.forEach(x=>io.observe(x))})();
const JG=[["小寒", "01-05", "冷たい風から首を守り、温かいスープで体の中から温めましょう。"], ["大寒", "01-20", "いちばん寒い時期。朝のストレッチでこわばった体をゆっくりほぐしましょう。"], ["立春", "02-04", "春の始まり。朝寝坊より早起きして日光を浴びてみましょう。"], ["雨水", "02-19", "雪が雨に変わる頃。季節の変わり目の風邪に備えて十分に休みましょう。"], ["啓蟄", "03-05", "体も目覚める頃。軽いウォーキングから再開しましょう。"], ["春分", "03-20", "昼と夜が同じ長さの日。食事の時間を一定にしてみましょう。"], ["清明", "04-04", "外での活動が増えます。PM2.5が多い日は室内運動に。"], ["穀雨", "04-20", "春の雨が多い時期。湿気の多い日に体が重ければ、軽めに食べましょう。"], ["立夏", "05-05", "夏の始まり。冷たい飲み物は少しずつ飲みましょう。"], ["小満", "05-21", "日差しが強くなります。日中の屋外活動の後は水分を十分に。"], ["芒種", "06-05", "体が疲れやすい時期です。20分の昼寝が役立ちます。"], ["夏至", "06-21", "昼がいちばん長い日。寝る時間が遅くならないようにしましょう。"], ["小暑", "07-07", "本格的な暑さ。エアコンの風が直接体に当たらないように。"], ["大暑", "07-22", "いちばん暑い時期。汗をたくさんかいたら塩分と水分を一緒に。"], ["立秋", "08-07", "秋の始まり。朝晩の気温差に備えましょう。"], ["処暑", "08-23", "暑さが和らぎます。夏の間に疲れた胃腸を休ませましょう。"], ["白露", "09-07", "露が降ります。薄手の上着を持ち歩きましょう。"], ["秋分", "09-23", "昼と夜がまた同じ長さに。寝室の湿度を確認してみましょう。"], ["寒露", "10-08", "冷たい露の季節。手足が冷えるなら足湯がおすすめです。"], ["霜降", "10-23", "霜が降ります。関節がこわばるなら温湿布を。"], ["立冬", "11-07", "冬の始まり。室内運動の習慣を早めにつくりましょう。"], ["小雪", "11-22", "初雪の頃。乾燥するので水をこまめに飲みましょう。"], ["大雪", "12-07", "雪の多い時期。凍った道での転倒に注意しましょう。"], ["冬至", "12-21", "夜がいちばん長い日。早めに寝て、温かい小豆粥を一杯。"]];
(()=>{const d=$('#dial');if(!d)return;const t=new Date(),y=t.getFullYear();let cur=23;JG.forEach((j,i)=>{const [m,dd]=j[1].split('-').map(Number);if(new Date(y,m-1,dd)<=t)cur=i});
 d.insertAdjacentHTML('beforeend',JG.map((j,i)=>`<button type="button" data-i="${i}" style="--a:${i*15}deg" aria-pressed="false" class="${i===cur?'now':''}">${j[0]}<span class="sr">${i===cur?'(いまの節気)':''}</span></button>`).join(''));
 const show=i=>{const j=JG[i],[m,dd]=j[1].split('-').map(Number);$$('#dial button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));$('#jgN').textContent=j[0];$('#jgS').textContent=i===cur?'いまの節気':'節気';$('#jgD').textContent=`${m}月${dd}日ごろ`;$('#jgT').innerHTML=`<b>${j[0]} · ${m}月${dd}日ごろ</b>${j[2]}`};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)});show(cur)})();
(()=>{const C=$$('#ck input');if(!C.length)return;const T={d:['消化','食事の時間を一定にし、相談のときに食習慣を一緒に見ます。'],s:['睡眠・疲労','寝つく時間と疲れ具合について一緒にお話しします。'],c:['循環・冷え','手足・下腹の冷え具合を確認します。'],p:['筋骨格','座る姿勢と痛む部位を確認します。']};
 const f=()=>{const n={};C.filter(x=>x.checked).forEach(x=>n[x.value]=(n[x.value]||0)+1);const k=Object.keys(n).sort((a,b)=>n[b]-n[a]);
  $('#ckR').innerHTML=k.length?`<b>相談で話すこと: ${k.map(x=>T[x][0]).join(' · ')}</b>${T[k[0]][1]}<br><a href="reserve.ja.html" style="font-weight:800;text-decoration:underline">この内容で予約する</a><p class="note" style="margin-top:8px">診断ではありません。正確な判断は診察後に行えます。</p>`:'当てはまる項目を選んでください。'};C.forEach(c=>c.addEventListener('change',f))})();
