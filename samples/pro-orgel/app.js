/* 태엽집: pat[칸][음]이 핀 자리입니다. 태엽(power)이 풀릴수록 느려지다 멈춥니다. */
import {make,ST,TURNS} from './scene.js?v=20270101';
const {$,$$,won}=K,NT=['도','레','미','파','솔','라','시','도'],HZ=[523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5];
const TU=[['작은 별','1155665-4433221-5544332-5544332-'],['환희의 송가','334554321123322-334554321123211-'],['런던 다리','5654345-234-345-5654345-2-5-31--'],['빈 원통','-'.repeat(32)]];
let pat=[],ti=0;const load=i=>{ti=i;const s=TU[i][1].padEnd(ST,'-');pat=Array.from({length:ST},(_,k)=>{const n=+s[k];return NT.map((_,j)=>n===j+1)});if(i<2)for(let k=0;k<ST;k+=8)pat[k][0]=true};load(0);
/* 소리 */
let ac,out;const audio=()=>{if(ac)return ac.resume();try{ac=new AudioContext();out=ac.createGain();out.gain.value=.5;const d=ac.createDelay(1),f=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.19;f.gain.value=.3;lp.type='lowpass';lp.frequency.value=2600;out.connect(ac.destination);out.connect(d);d.connect(lp);lp.connect(f);f.connect(d);f.connect(ac.destination)}catch{}};
const pluck=n=>{lift[n]=1;if(!ac||ac.state!=='running')return;const t=ac.currentTime;for(const [m,g,l] of [[1,.34,1.9],[2.01,.1,.9],[5.4,.06,.28],[8.93,.025,.12]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=HZ[n]*m;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.004);a.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(a).connect(out);o.start(t);o.stop(t+l+.05)}};
const lift=Array(8).fill(0);let power=.45,wind=false,pos=0,step=-1,dry=false,clk=0;
/* 태엽 감는 소리: 톱니가 걸리는 딸깍 */
const click=()=>{if(!ac||ac.state!=='running')return;const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.03,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*9);const f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=2500+Math.random()*500;f.Q.value=3;g.gain.value=.34;n.buffer=b;n.connect(f).connect(g).connect(ac.destination);n.start(t)};
/* 3D 오르골은 scene.js */
const c=$('#box');let go=()=>{},setPins=()=>{},S=null;
const tick=dt=>{if(wind){power=Math.min(1,power+dt*.38);if(power<1&&(clk+=dt)>.065){clk=0;click()}if(K.rm)go()}else if(power>0){dry=false;const sp=2.1+Math.min(1,power*2.6)*3.3;pos+=dt*sp*(power<.05?power*20+.12:1);power=Math.max(0,power-dt*.026);const s=Math.floor(pos)%ST;if(s!==step){step=s;pat[s].forEach((v,n)=>v&&pluck(n));mark()}}else if(!dry){dry=true;$('#ws').textContent='태엽이 다 풀렸어요. 꾹 눌러 다시 감아 주세요.'}
 wb.style.setProperty('--p',power);$('#kn').style.transform=`rotate(${power*TURNS*360}deg)`};
try{S=make(c);c.classList.add('on');setPins=()=>{S.pins(pat);go()};
 let dn=null;c.onpointerdown=e=>{dn=e.clientX;S.hold=true;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(dn!=null){S.spin((e.clientX-dn)*.006);dn=e.clientX;go()}};c.onpointerup=c.onpointercancel=()=>{dn=null;S.hold=false};
 go=K.loop(c,(t,dt)=>{for(let i=0;i<8;i++)lift[i]*=Math.exp(-dt*9);S.draw({pos,power,lift},t,dt,K.rm,K.q)});
 $('#views').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#views button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('.hero').classList.toggle('close',b.dataset.v!=='all');S.view(b.dataset.v);go()}
}catch(e){/* 3D를 못 쓰는 기기에서는 사진으로 */c.hidden=$('#views').hidden=true;$('.hero').classList.add('still')}
const wb=$('#wind'),dnw=()=>{audio();wind=true;wb.classList.add('on');$('#ws').textContent='손을 떼면 노래가 시작돼요.'},upw=()=>{if(!wind)return;wind=false;wb.classList.remove('on');$('#ws').textContent=`${TU[ti][0]}, 태엽이 풀리면 천천히 멈춰요.`};
wb.addEventListener('pointerdown',e=>{wb.setPointerCapture(e.pointerId);dnw()});['pointerup','pointercancel','blur','keyup'].forEach(k=>wb.addEventListener(k,upw));wb.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();dnw()}});wb.addEventListener('contextmenu',e=>e.preventDefault());
/* 핀 판 */
const gr=$('#grid');gr.innerHTML=[7,6,5,4,3,2,1,0].map(n=>`<span>${NT[n]}</span>`+Array.from({length:ST},(_,s)=>`<button data-s="${s}" data-n="${n}" class="${s%4?'':'b'}" aria-label="${s+1}번째 칸 ${NT[n]}${n===7?' 높은 음':''}"></button>`).join('')).join('');const cell={};$$('#grid button').forEach(b=>cell[b.dataset.s+'-'+b.dataset.n]=b);let col=[];
function mark(){col.forEach(b=>b.classList.remove('now'));col=NT.map((_,n)=>cell[step+'-'+n]);col.forEach(b=>b.classList.add('now'))}
function draw(){pat.forEach((r,s)=>r.forEach((v,n)=>cell[s+'-'+n].setAttribute('aria-pressed',v)));$$('#tunes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===ti));setPins()}
gr.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {s,n}=b.dataset;audio();pat[s][n]=!pat[s][n];if(pat[s][n])pluck(+n);b.setAttribute('aria-pressed',pat[s][n]);setPins()};
$('#tunes').innerHTML=TU.map((t,i)=>`<button data-i="${i}">${t[0]}</button>`).join('');$('#tunes').onclick=e=>{const b=e.target.closest('button');if(b){load(+b.dataset.i);draw()}};$('#play').onclick=()=>{audio();pos=0;step=-1;power=.8};draw();
let lt=0;(function run(t){const dt=Math.min(.05,(t-lt)/1000||0);lt=t;if(!document.hidden)tick(dt);requestAnimationFrame(run)})(0);
/* 예약 */
const V={t:'11:00',a:2,c:0};$('#vt').innerHTML=['10:00','11:00','13:00','14:00','15:00','16:00'].map(t=>`<button type="button">${t}</button>`).join('');
const vs=()=>{$$('#vt button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===V.t));$('#va').textContent=V.a;$('#vc').textContent=V.c;const d=$('#vd').value;$('#kd').textContent=d?d.replaceAll('-','. '):'날짜를 골라 주세요';$('#kt').textContent=V.t;$('#kn2').textContent=`${V.a+V.c}명`;$('#vs').textContent=won(V.a*12000+V.c*7000)};
$('#vd').onchange=vs;$('#vt').onclick=e=>{const b=e.target.closest('button');if(b){V.t=b.textContent;vs()}};$('.ppl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a?'a':'c',v=V[k]+ +(b.dataset.a||b.dataset.c);if(v<(k==='a'?1:0)||(v-V[k])+V.a+V.c>12)return;V[k]=v;vs()};vs();
K.form($('#vf'),f=>new Date(f.get('d')+'T00:00').getDay()===1?'월요일은 쉬어요. 다른 날짜를 골라 주세요.':`${f.get('n')} 님, ${f.get('d')} ${V.t} 예약 화면까지 확인했어요. 샘플이라 접수되지는 않아요.`);
