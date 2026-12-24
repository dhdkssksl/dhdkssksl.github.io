
(()=>{const R=window.ROOMS,f=$('#rsv');const q=new URLSearchParams(location.search);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const P=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const today=new Date();today.setHours(12,0,0,0);
let room=R.find(r=>r.id===q.get('room'))||R[0];let ci=null,co=null;let view=new Date(today.getFullYear(),today.getMonth(),1,12);
if(q.get('in')&&q.get('out')){const a=P(q.get('in')),b=P(q.get('out'));if(a>=today&&b>a){ci=a;co=b;view=new Date(a.getFullYear(),a.getMonth(),1,12)}}
const g=+q.get('g');let ad=g>=1&&g<=6?Math.min(g,room.max):2,ch=Math.max(0,Math.min(+q.get('ch')||0,room.max-ad));
$$('input[name=room]').forEach(i=>{i.checked=i.value===room.id;i.addEventListener('change',()=>{room=R.find(r=>r.id===i.value);if(ad+ch>room.max){ad=Math.min(ad,room.max);ch=Math.max(0,room.max-ad)}if(ci&&co&&rangeBlocked(ci,co)){co=null;ci=null;hint('선택한 날짜에 이 객실은 마감이라 다시 골라 주세요')}draw();calc()})});
const h=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
const full=d=>{const k=iso(d);if(d<today)return false;return h(room.id+k)%5===0};
const rate=d=>{const w=d.getDay();return w===5?room.price[1]:w===6?room.price[2]:room.price[0]};
function rangeBlocked(a,b){for(let d=new Date(a);d<b;d.setDate(d.getDate()+1))if(full(d))return true;return false}
const hint=t=>$('#cal-hint').textContent=t;
function draw(){const y=view.getFullYear(),m=view.getMonth();$('#cal-m').textContent=`${y}년 ${m+1}월`;const first=new Date(y,m,1,12).getDay(),n=new Date(y,m+1,0).getDate();
 let html='';for(let i=0;i<first;i++)html+='<span></span>';
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d,12),past=dt<today,fl=full(dt),w=dt.getDay();let cls=[];if(w===5||w===6)cls.push('wk');if(fl)cls.push('full');
  if(ci&&+dt===+ci)cls.push('sel','s0');if(co&&+dt===+co)cls.push('sel','s1');if(ci&&co&&dt>ci&&dt<co)cls.push('mid');if(+dt===+today)cls.push('now');
  html+=`<button type="button" data-d="${iso(dt)}" class="${cls.join(' ')}" ${past||(fl&&!(ci&&!co&&dt>ci))?'disabled':''} aria-label="${m+1}월 ${d}일${fl?' 예약 마감':''}"><b>${d}</b><small>${fl?'마감':past?'':Math.round(rate(dt)/1e4)+'만'}</small></button>`}
 $('#cal-d').innerHTML=html;$('#cal-p').disabled=y===today.getFullYear()&&m===today.getMonth();
 const lim=new Date(today.getFullYear(),today.getMonth()+5,1);$('#cal-n').disabled=view>=lim}
$('#cal-p').onclick=()=>{view.setMonth(view.getMonth()-1);draw()};$('#cal-n').onclick=()=>{view.setMonth(view.getMonth()+1);draw()};
$('#cal-d').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=P(b.dataset.d);
 if(!ci||co||d<=ci){if(full(d)){return}ci=d;co=null;hint('체크아웃 날짜를 눌러 주세요')}
 else{if(rangeBlocked(ci,d)){hint('중간에 마감된 날이 있어요. 다른 날짜를 골라 주세요');return}co=d;hint(`${(co-ci)/864e5}박 선택됨 · 다시 누르면 새로 골라요`)}
 draw();calc()});
$$('.stp button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;if(b.dataset.c==='ad'){ad=Math.max(1,Math.min(room.max-ch,ad+d))}else{ch=Math.max(0,Math.min(room.max-ad,ch+d))}calc()}));
$$('input[name=opt]').forEach(i=>i.addEventListener('change',calc));
function calc(){$('#ad').textContent=ad;$('#ch').textContent=ch;$('#s-room').innerHTML=`${room.ko} <em>${room.en}</em>`;
 const extra=Math.max(0,ad+ch-room.base);$('#cnt-m').textContent=`최대 ${room.max}인 객실 · 기준 ${room.base}인`+(extra?` · 추가 ${extra}인 요금 포함`:'');
 const L=[];let tot=0;
 if(ci&&co){const nights=(co-ci)/864e5;const W=['일','월','화','수','목','금','토'];const f=d=>`${d.getMonth()+1}.${d.getDate()}(${W[d.getDay()]})`;
  $('#s-date').textContent=`${f(ci)} → ${f(co)} · ${nights}박`;
  let rs=0;for(let d=new Date(ci);d<co;d.setDate(d.getDate()+1))rs+=rate(d);L.push(['객실 요금',rs]);tot+=rs;
  if(extra){const e=extra*30000*nights;L.push([`인원 추가 ${extra}인`,e]);tot+=e}
  $$('input[name=opt]:checked').forEach(i=>{const p=+i.dataset.p,mul=i.value==='bf'?(ad+ch)*nights:i.value==='late'?1:nights;const t=p*mul;L.push([i.nextElementSibling.querySelector('b').textContent,t]);tot+=t});
 }else $('#s-date').textContent=ci?'체크아웃 날짜를 선택해 주세요':'날짜를 선택해 주세요';
 $('#s-l').innerHTML=L.map(([k,v])=>`<li><span>${k}</span><b>${won(v)}원</b></li>`).join('');$('#s-tot').textContent=won(tot)+'원'}
f.addEventListener('submit',e=>{e.preventDefault();if(!(ci&&co)){say('날짜를 골라 주세요','달력에서 체크인과 체크아웃 날짜를 선택해 주세요.');$('#cal').scrollIntoView({behavior:'smooth',block:'center'});return}
 const n=$('#r-name'),t=$('#r-tel');let ok=vField(n,n.value.trim().length>1,'이름을 입력해 주세요');ok=vField(t,/^01\d-\d{3,4}-\d{4}$/.test(t.value),'연락처를 정확히 입력해 주세요')&&ok;
 if(!ok){n.closest('fieldset').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(!$('#r-ag').checked){say('동의가 필요해요','개인정보 수집 · 이용과 환불 규정에 동의해 주세요.');return}
 say('예약 신청이 접수되었어요 (예시)',`${room.ko} 객실 · ${$('#s-date').textContent}<br>예상 합계 <b>${$('#s-tot').textContent}</b><br><small>실제 사이트에서는 입금 안내 문자가 발송돼요. 샘플이라 예약되지 않아요.</small>`)});
/* 언어 전환 때 넘길 선택 상태 (개인정보 제외) */
window.oaLangState=()=>({room:room.id,in:ci&&co?iso(ci):'',out:ci&&co?iso(co):'',g:ad,ch:ch||''});
draw();calc();if(ci&&co)hint(`${(co-ci)/864e5}박 선택됨 · 다시 누르면 새로 골라요`)})();
