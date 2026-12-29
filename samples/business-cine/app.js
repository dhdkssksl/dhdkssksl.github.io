/* 끝줄극장: 막이 닫혔다 열리며 영화가 바뀌고, 좌석을 고르면 카메라가 그 자리로 옮겨 갑니다. */
{const {$,$$,won}=K;
const F=[['road','붉은 길','고장 난 라디오를 고치러 사막을 건너는 이야기.','감독 문해린 · 24분',['11:00','15:20','19:40']],['sea','파도 세는 사람','등대지기가 마지막 날 파도를 센다.','감독 오재이 · 18분',['11:40','16:00']],['train','늦은 기차','화물칸에 실린 피아노 한 대의 하루.','감독 백도연 · 31분',['12:20','17:10','20:20']],['hill','텐트와 해','해가 지기 전에 텐트를 접어야 한다.','감독 차윤슬 · 12분',['13:10','18:00']],['snow','흰 소리','눈이 오면 마을의 모든 소리가 사라진다.','감독 남기우 · 22분',['14:00','21:00']],['star','별이 진 쪽','산장에 남은 두 사람이 같은 별을 본다.','감독 임서로 · 27분',['14:40','18:40','21:40']]];
const bg=k=>`url(img/${k}.webp)`,row='가나다라마';let cur=0,busy=false,pickT='19:40',st=[3,2];
$('#dk').innerHTML=F.map((f,i)=>`<button data-i="${i}" aria-label="${f[1]}" style="background-image:${bg(f[0])}"></button>`).join('');$('#wall').innerHTML=F.map((f,i)=>`<button data-i="${i}" style="background-image:linear-gradient(#0000 50%,#000a),${bg(f[0])}">${f[1]}</button>`).join('');
function show(i){cur=(i+F.length)%F.length;const f=F[cur];$('#still').style.backgroundImage=bg(f[0]);$('#ti').innerHTML=`<b>${f[1]}</b><p>${f[2]}</p><p>${f[3]}</p>`;$$('#dk button').forEach((b,j)=>b.setAttribute('aria-pressed',j===cur));if(!f[4].includes(pickT))pickT=f[4][0];$('.sc')&&($('.sc').style.backgroundImage=bg(f[0]));times()}
function change(i){if(busy)return;if(K.rm)return show(i);busy=true;$('.cur').classList.add('shut');setTimeout(()=>{show(i);setTimeout(()=>{$('.cur').classList.remove('shut');busy=false},180)},780)}
$('#dk').onclick=e=>{const b=e.target.closest('button');b&&+b.dataset.i!==cur&&change(+b.dataset.i)};$('#nx').onclick=()=>change(cur+1);$('#pv').onclick=()=>change(cur-1);
const wall=v=>{$('#wall').hidden=!v;$('#vw').setAttribute('aria-pressed',v);$('#vw').textContent=v?'한 편씩 보기':'모아 보기'};$('#vw').onclick=()=>wall($('#wall').hidden);$('#wall').onclick=e=>{const b=e.target.closest('button');if(b){wall(false);change(+b.dataset.i)}};

/* 상영관. 단위는 px, 화면은 z=-1500에 있고 뒤로 갈수록 바닥이 높아집니다. */
const RW=1500,SZ=-1500,X=c=>(c-2.5)*190+(c<3?-55:55),Z=r=>-620+r*230,Y=r=>250-r*62,pl=(w,h,t,s,k='')=>`<div class="pl ${k}" style="width:${w}px;height:${h}px;left:${-w/2}px;top:${-h/2}px;transform:${t};${s}"></div>`;
const taken=new Set(['0-1','0-4','1-3','2-0','2-3','3-5','4-2','4-3']);
$('#cam').innerHTML=pl(RW-6,890,`translateZ(${SZ-6}px)`,'background:#12060a')+pl(1220,520,`translate3d(0,-120px,${SZ}px)`,'','sc')+pl(1890,900,`translate3d(${-RW/2}px,0,-550px) rotateY(90deg)`,'background:linear-gradient(90deg,#1a0508,#52101c 85%,#8d4048)')+pl(1890,900,`translate3d(${RW/2}px,0,-550px) rotateY(-90deg)`,'background:linear-gradient(270deg,#1a0508,#52101c 85%,#8d4048)')+pl(RW-6,1890,`translate3d(0,-446px,-550px) rotateX(90deg)`,'background:linear-gradient(#2c0a10,#0a0304 60%)')+pl(RW-6,1280,`translate3d(0,360px,-850px) rotateX(90deg)`,'background:linear-gradient(#6b3a3a,#1a0a0c 45%)')
 +Array.from({length:30},(_,i)=>{const r=i/6|0,k=i%6;return pl(150,190,`translate3d(${X(k)}px,${Y(r)+30}px,${Z(r)}px)`,'',`st r${r} ${taken.has(r+'-'+k)?'hd':''}`)}).join('');
$('#map').innerHTML=[0,1,2,3,4].map(r=>`<div><span>${row[r]}</span>${[0,1,2,3,4,5].map(k=>`<button data-r="${r}" data-k="${k}" ${taken.has(r+'-'+k)?'disabled':''} aria-label="${row[r]}열 ${k+1}번">${k+1}</button>`).join('')}</div>`).join('');
const N=['고개를 조금 들어야 해요. 화면이 시야를 꽉 채워요.','화면 가장자리까지 한눈에 들어와요.','소리가 가장 고르게 들리는 줄이에요.','자막 읽기 편한 줄이에요.','끝줄이에요. 뒤에 아무도 없어요.'];
let per=620;const fitR=()=>{per=Math.max(250,$('#room').clientWidth*.68);$('#room').style.perspective=per+'px';sit(...st)};
function sit(r,k){st=[r,k];const x=X(k),y=Y(r)-150,z=Z(r)-30,dx=x,dy=-120-y,dz=z-SZ,ry=Math.atan2(dx,dz)*180/Math.PI*.8,rx=Math.atan2(-dy,dz)*180/Math.PI*.8;
 $('#cam').style.transform=`translateZ(${per}px) rotateX(${-rx}deg) rotateY(${-ry}deg) translate3d(${-x}px,${-y}px,${-z}px)`;$$('.st').forEach(e=>e.style.visibility=+e.className.match(/r(\d)/)[1]>=r?'hidden':'visible');
 $$('#map button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===r&&+b.dataset.k===k));$('#rn').textContent=`${row[r]}열 ${k+1}번. ${N[r]}`;ticket()}
$('#map').onclick=e=>{const b=e.target.closest('button');b&&sit(+b.dataset.r,+b.dataset.k)};
function times(){$('#tl').innerHTML=F.map((f,i)=>`<li><div><b>${f[1]}</b><small>${f[3]}</small></div><div>${f[4].map(t=>`<button data-i="${i}" data-t="${t}" aria-label="${f[1]} ${t}" aria-pressed="${i===cur&&t===pickT}">${t}</button>`).join('')}</div></li>`).join('');ticket()}
$('#tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {i,t}=b.dataset;pickT=t;show(+i);$(`#tl [data-i="${i}"][data-t="${t}"]`).focus()};
const ticket=()=>{$('#kf').textContent=F[cur][1];$('#kt').textContent=pickT;$('#ks').textContent=`${row[st[0]]}열 ${st[1]+1}번`;$('#kp').textContent=won(pickT<'13:00'?5000:7000)};
show(0);fitR();addEventListener('resize',fitR);K.form($('#tf'),f=>`${f.get('n')} 님, ${pickT} ${$('#ks').textContent} 예매 화면까지 확인했어요. 샘플이라 접수되지는 않아요.`)}
