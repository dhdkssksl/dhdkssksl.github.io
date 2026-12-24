
(()=>{const R=window.ROOMS,f=$('#rsv');const q=new URLSearchParams(location.search);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const P=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const today=new Date();today.setHours(12,0,0,0);
let room=R.find(r=>r.id===q.get('room'))||R[0];let ci=null,co=null;let view=new Date(today.getFullYear(),today.getMonth(),1,12);
if(q.get('in')&&q.get('out')){const a=P(q.get('in')),b=P(q.get('out'));if(a>=today&&b>a){ci=a;co=b;view=new Date(a.getFullYear(),a.getMonth(),1,12)}}
const g=+q.get('g');let ad=g>=1&&g<=6?Math.min(g,room.max):2,ch=Math.max(0,Math.min(+q.get('ch')||0,room.max-ad));
$$('input[name=room]').forEach(i=>{i.checked=i.value===room.id;i.addEventListener('change',()=>{room=R.find(r=>r.id===i.value);if(ad+ch>room.max){ad=Math.min(ad,room.max);ch=Math.max(0,room.max-ad)}if(ci&&co&&rangeBlocked(ci,co)){co=null;ci=null;hint('This room is booked on the dates you chose — please pick again')}draw();calc()})});
const h=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
const full=d=>{const k=iso(d);if(d<today)return false;return h(room.id+k)%5===0};
const rate=d=>{const w=d.getDay();return w===5?room.price[1]:w===6?room.price[2]:room.price[0]};
function rangeBlocked(a,b){for(let d=new Date(a);d<b;d.setDate(d.getDate()+1))if(full(d))return true;return false}
const hint=t=>$('#cal-hint').textContent=t;
function draw(){const y=view.getFullYear(),m=view.getMonth();$('#cal-m').textContent=`${['January','February','March','April','May','June','July','August','September','October','November','December'][m]} ${y}`;const first=new Date(y,m,1,12).getDay(),n=new Date(y,m+1,0).getDate();
 let html='';for(let i=0;i<first;i++)html+='<span></span>';
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d,12),past=dt<today,fl=full(dt),w=dt.getDay();let cls=[];if(w===5||w===6)cls.push('wk');if(fl)cls.push('full');
  if(ci&&+dt===+ci)cls.push('sel','s0');if(co&&+dt===+co)cls.push('sel','s1');if(ci&&co&&dt>ci&&dt<co)cls.push('mid');if(+dt===+today)cls.push('now');
  html+=`<button type="button" data-d="${iso(dt)}" class="${cls.join(' ')}" ${past||(fl&&!(ci&&!co&&dt>ci))?'disabled':''} aria-label="${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m]} ${d}${fl?', fully booked':''}"><b>${d}</b><small>${fl?'Full':past?'':Math.round(rate(dt)/1e3)+'k'}</small></button>`}
 $('#cal-d').innerHTML=html;$('#cal-p').disabled=y===today.getFullYear()&&m===today.getMonth();
 const lim=new Date(today.getFullYear(),today.getMonth()+5,1);$('#cal-n').disabled=view>=lim}
$('#cal-p').onclick=()=>{view.setMonth(view.getMonth()-1);draw()};$('#cal-n').onclick=()=>{view.setMonth(view.getMonth()+1);draw()};
$('#cal-d').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=P(b.dataset.d);
 if(!ci||co||d<=ci){if(full(d)){return}ci=d;co=null;hint('Tap your check-out date')}
 else{if(rangeBlocked(ci,d)){hint('Some dates in between are booked. Please choose different dates');return}co=d;hint(`${(co-ci)/864e5} night${(co-ci)/864e5>1?'s':''} selected · tap again to start over`)}
 draw();calc()});
$$('.stp button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;if(b.dataset.c==='ad'){ad=Math.max(1,Math.min(room.max-ch,ad+d))}else{ch=Math.max(0,Math.min(room.max-ad,ch+d))}calc()}));
$$('input[name=opt]').forEach(i=>i.addEventListener('change',calc));
function calc(){$('#ad').textContent=ad;$('#ch').textContent=ch;$('#s-room').innerHTML=`${room.ko} <em>House</em>`;
 const extra=Math.max(0,ad+ch-room.base);$('#cnt-m').textContent=`Up to ${room.max} guests · ${room.base} standard`+(extra?` · includes ${extra} extra guest(s)`:'');
 const L=[];let tot=0;
 if(ci&&co){const nights=(co-ci)/864e5;const W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];const f=d=>`${W[d.getDay()]} ${d.getMonth()+1}/${d.getDate()}`;
  $('#s-date').textContent=`${f(ci)} → ${f(co)} · ${nights} night${nights>1?'s':''}`;
  let rs=0;for(let d=new Date(ci);d<co;d.setDate(d.getDate()+1))rs+=rate(d);L.push(['Room rate',rs]);tot+=rs;
  if(extra){const e=extra*30000*nights;L.push([`${extra} extra guest(s)`,e]);tot+=e}
  $$('input[name=opt]:checked').forEach(i=>{const p=+i.dataset.p,mul=i.value==='bf'?(ad+ch)*nights:i.value==='late'?1:nights;const t=p*mul;L.push([i.nextElementSibling.querySelector('b').textContent,t]);tot+=t});
 }else $('#s-date').textContent=ci?'Please choose your check-out date':'Please choose your dates';
 $('#s-l').innerHTML=L.map(([k,v])=>`<li><span>${k}</span><b>₩${won(v)}</b></li>`).join('');$('#s-tot').textContent='₩'+won(tot)}
f.addEventListener('submit',e=>{e.preventDefault();if(!(ci&&co)){say('Please choose your dates','Pick your check-in and check-out dates on the calendar.');$('#cal').scrollIntoView({behavior:'smooth',block:'center'});return}
 const n=$('#r-name'),t=$('#r-tel');let ok=vField(n,n.value.trim().length>1,'Please enter your name');ok=vField(t,/^01\d-\d{3,4}-\d{4}$/.test(t.value),'Please enter a valid phone number')&&ok;
 if(!ok){n.closest('fieldset').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(!$('#r-ag').checked){say('Consent required','Please agree to the collection and use of personal information and the refund policy.');return}
 say('Booking request received (example)',`${room.ko} house · ${$('#s-date').textContent}<br>Estimated total <b>${$('#s-tot').textContent}</b><br><small>On a real site, we'd text you payment details. This is a sample, so no booking was made.</small>`)});
/* 언어 전환 때 넘길 선택 상태 (개인정보 제외) */
window.oaLangState=()=>({room:room.id,in:ci&&co?iso(ci):'',out:ci&&co?iso(co):'',g:ad,ch:ch||''});
draw();calc();if(ci&&co)hint(`${(co-ci)/864e5} night${(co-ci)/864e5>1?'s':''} selected · tap again to start over`)})();
