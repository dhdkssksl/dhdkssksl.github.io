
(()=>{const R=window.ROOMS,f=$('#rsv');const q=new URLSearchParams(location.search);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const P=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const today=new Date();today.setHours(12,0,0,0);
let room=R.find(r=>r.id===q.get('room'))||R[0];let ci=null,co=null;let view=new Date(today.getFullYear(),today.getMonth(),1,12);
if(q.get('in')&&q.get('out')){const a=P(q.get('in')),b=P(q.get('out'));if(a>=today&&b>a){ci=a;co=b;view=new Date(a.getFullYear(),a.getMonth(),1,12)}}
const g=+q.get('g');let ad=g>=1&&g<=6?Math.min(g,room.max):2,ch=Math.max(0,Math.min(+q.get('ch')||0,room.max-ad));
$$('input[name=room]').forEach(i=>{i.checked=i.value===room.id;i.addEventListener('change',()=>{room=R.find(r=>r.id===i.value);if(ad+ch>room.max){ad=Math.min(ad,room.max);ch=Math.max(0,room.max-ad)}if(ci&&co&&rangeBlocked(ci,co)){co=null;ci=null;hint('選択した日付はこの客室が満室のため、選び直してください')}draw();calc()})});
const h=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
const full=d=>{const k=iso(d);if(d<today)return false;return h(room.id+k)%5===0};
const rate=d=>{const w=d.getDay();return w===5?room.price[1]:w===6?room.price[2]:room.price[0]};
function rangeBlocked(a,b){for(let d=new Date(a);d<b;d.setDate(d.getDate()+1))if(full(d))return true;return false}
const hint=t=>$('#cal-hint').textContent=t;
function draw(){const y=view.getFullYear(),m=view.getMonth();$('#cal-m').textContent=`${y}年${m+1}月`;const first=new Date(y,m,1,12).getDay(),n=new Date(y,m+1,0).getDate();
 let html='';for(let i=0;i<first;i++)html+='<span></span>';
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d,12),past=dt<today,fl=full(dt),w=dt.getDay();let cls=[];if(w===5||w===6)cls.push('wk');if(fl)cls.push('full');
  if(ci&&+dt===+ci)cls.push('sel','s0');if(co&&+dt===+co)cls.push('sel','s1');if(ci&&co&&dt>ci&&dt<co)cls.push('mid');if(+dt===+today)cls.push('now');
  html+=`<button type="button" data-d="${iso(dt)}" class="${cls.join(' ')}" ${past||(fl&&!(ci&&!co&&dt>ci))?'disabled':''} aria-label="${m+1}月${d}日${fl?' 予約締切':''}"><b>${d}</b><small>${fl?'満室':past?'':Math.round(rate(dt)/1e4)+'万'}</small></button>`}
 $('#cal-d').innerHTML=html;$('#cal-p').disabled=y===today.getFullYear()&&m===today.getMonth();
 const lim=new Date(today.getFullYear(),today.getMonth()+5,1);$('#cal-n').disabled=view>=lim}
$('#cal-p').onclick=()=>{view.setMonth(view.getMonth()-1);draw()};$('#cal-n').onclick=()=>{view.setMonth(view.getMonth()+1);draw()};
$('#cal-d').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=P(b.dataset.d);
 if(!ci||co||d<=ci){if(full(d)){return}ci=d;co=null;hint('チェックアウト日を選んでください')}
 else{if(rangeBlocked(ci,d)){hint('途中に満室の日があります。別の日付を選んでください');return}co=d;hint(`${(co-ci)/864e5}泊を選択中 · もう一度押すと選び直せます`)}
 draw();calc()});
$$('.stp button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;if(b.dataset.c==='ad'){ad=Math.max(1,Math.min(room.max-ch,ad+d))}else{ch=Math.max(0,Math.min(room.max-ad,ch+d))}calc()}));
$$('input[name=opt]').forEach(i=>i.addEventListener('change',calc));
function calc(){$('#ad').textContent=ad;$('#ch').textContent=ch;$('#s-room').innerHTML=`${room.ko} <em>${room.en}</em>`;
 const extra=Math.max(0,ad+ch-room.base);$('#cnt-m').textContent=`最大${room.max}名の客室 · 基準${room.base}名`+(extra?` · 追加${extra}名分の料金を含む`:'');
 const L=[];let tot=0;
 if(ci&&co){const nights=(co-ci)/864e5;const W=['日','月','火','水','木','金','土'];const f=d=>`${d.getMonth()+1}.${d.getDate()}(${W[d.getDay()]})`;
  $('#s-date').textContent=`${f(ci)} → ${f(co)} · ${nights}泊`;
  let rs=0;for(let d=new Date(ci);d<co;d.setDate(d.getDate()+1))rs+=rate(d);L.push(['客室料金',rs]);tot+=rs;
  if(extra){const e=extra*30000*nights;L.push([`人数追加 ${extra}名`,e]);tot+=e}
  $$('input[name=opt]:checked').forEach(i=>{const p=+i.dataset.p,mul=i.value==='bf'?(ad+ch)*nights:i.value==='late'?1:nights;const t=p*mul;L.push([i.nextElementSibling.querySelector('b').textContent,t]);tot+=t});
 }else $('#s-date').textContent=ci?'チェックアウト日を選んでください':'日付を選んでください';
 $('#s-l').innerHTML=L.map(([k,v])=>`<li><span>${k}</span><b>${won(v)}ウォン</b></li>`).join('');$('#s-tot').textContent=won(tot)+' ウォン'}
f.addEventListener('submit',e=>{e.preventDefault();if(!(ci&&co)){say('日付を選んでください','カレンダーでチェックイン日とチェックアウト日を選んでください。');$('#cal').scrollIntoView({behavior:'smooth',block:'center'});return}
 const n=$('#r-name'),t=$('#r-tel');let ok=vField(n,n.value.trim().length>1,'お名前を入力してください');ok=vField(t,/^01\d-\d{3,4}-\d{4}$/.test(t.value),'連絡先を正しく入力してください')&&ok;
 if(!ok){n.closest('fieldset').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(!$('#r-ag').checked){say('同意が必要です','個人情報の収集 · 利用とキャンセル規定に同意してください。');return}
 say('予約の申し込みを受け付けました(例)',`${room.ko}の客室 · ${$('#s-date').textContent}<br>合計(概算) <b>${$('#s-tot').textContent}</b><br><small>実際のサイトでは、お振込のご案内SMSが送信されます。サンプルのため予約はされません。</small>`)});
/* 언어 전환 때 넘길 선택 상태 (개인정보 제외) */
window.oaLangState=()=>({room:room.id,in:ci&&co?iso(ci):'',out:ci&&co?iso(co):'',g:ad,ch:ch||''});
draw();calc();if(ci&&co)hint(`${(co-ci)/864e5}泊を選択中 · もう一度押すと選び直せます`)})();
