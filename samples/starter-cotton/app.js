/* 몽실. 솜사탕(img/a0~a7), 감기는 과정(img/wind), 기계(img/pot-*)는 입체로 만들어 찍어 둔 그림이고, 표정과 설탕 실은 여기서 그립니다.
   WIND: 대신 감아 줄 때 걸리는 시간(초). HAND: 손으로 감을 때 필요한 거리(기계 반지름의 몇 배). 줄이면 더 빨리 완성됩니다. */
{const {$,$$,clamp,mix}=K,WIND=.9,HAND=5,
A=[['토끼','딸기 우유 맛','#ffd3e2','#f0649a','rabbit','#ffc4da',5000],['병아리','레몬 맛','#fff0a6','#f2a92c','chick','#ffe588',5000],['곰','코코아 맛','#dcb48f','#8a5632','bear','#e9c9a8',5500],['양','하얀 설탕 맛','#fffdfb','#a9b6dd','sheep','#c9d8ff',4500],['고양이','포도 맛','#dccbff','#8f6bdc','cat','#cfbcff',5500],['개구리','사과 맛','#cdf0ab','#5fae3c','frog','#bfe69b',5000],['고래','소다 맛','#bfe6ff','#3f93d8','whale','#a5d8fb',6000],['판다','쿠키 맛','#fdfcff','#a7adc6','panda','#d3d6e6',6000]];
const cvs=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},IM={},img=n=>IM[n]??=K.load(`img/${n}.webp?v=20270101c`);
/* 그림 속 몸 반지름은 760칸 가운데 211칸, 몸 한가운데는 (380, 443). 고래만 왼쪽으로 53칸 */
const U=211,OX=i=>i===6?327:380,OY=443;
/* ── 표정: 몸 가운데가 (0,0), 몸 반지름이 1 ── */
function face(c,i,r,blink=0){const k=A[i][4],e=k==='frog'?[.5,-.86]:k==='whale'?[.36,.0]:k==='bear'?[.4,-.1]:k==='panda'?[.37,-.01]:[.36,0],soft=(x,y,rx,ry,col,a)=>{c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.55,col);g.addColorStop(1,col+'00');c.globalAlpha*=a;c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()};
 c.save();c.scale(r,r);if(k==='whale')c.translate(-.3,0);c.lineCap=c.lineJoin='round';
 if(k==='sheep'){soft(0,.1,.72,.62,'#ffdfca',.97);soft(-.1,-.06,.4,.3,'#fff3e8',.8)}
 for(const s of[-1,1]){soft(s*(k==='frog'?.52:.63),.24,.2,.13,'#ff5f93',k==='bear'||k==='panda'?.42:.5);const x=s*e[0],y=e[1];
  if(blink){c.strokeStyle=k==='panda'?'#fff':'#35204a';c.lineWidth=.05;c.beginPath();c.arc(x,y-.01,.1,.25,2.9);c.stroke()}
  else{soft(x+.01,y+.045,.17,.19,'#2a1030',.28);const g=c.createRadialGradient(x-.03,y+.05,.01,x,y,.15);g.addColorStop(0,'#8a5a86');g.addColorStop(.5,'#3b2150');g.addColorStop(1,'#1d0f2c');c.fillStyle=g;c.beginPath();c.ellipse(x,y,.112,.142,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x-.034,y-.055,.041,.05,-.4,0,7);c.fill();c.globalAlpha*=.8;c.beginPath();c.arc(x+.04,y+.055,.019,0,7);c.fill();c.globalAlpha/=.8}}
 const dark='#3b2150';if(k==='chick'){const g=c.createLinearGradient(0,.04,0,.3);g.addColorStop(0,'#ffb04d');g.addColorStop(1,'#f06a1c');c.fillStyle=g;c.beginPath();c.moveTo(-.15,.14);c.quadraticCurveTo(0,-.01,.15,.14);c.quadraticCurveTo(0,.36,-.15,.14);c.fill();c.strokeStyle='#b8480c';c.lineWidth=.016;c.beginPath();c.moveTo(-.14,.145);c.quadraticCurveTo(0,.2,.14,.145);c.stroke()}
 else if(k==='frog'||k==='whale'){c.strokeStyle=dark;c.lineWidth=.045;c.beginPath();c.arc(0,.0,.3,.55,2.59);c.stroke()}
 else{c.strokeStyle=dark;c.lineWidth=.042;const y=k==='bear'?.06:.18;c.beginPath();c.arc(-.085,y,.085,.1,3);c.moveTo(.17,y+.01);c.arc(.085,y,.085,.1,3);c.stroke();const g=c.createRadialGradient(-.02,y-.085,.005,0,y-.06,.08);const n=k==='rabbit'||k==='cat'||k==='sheep'?['#ffa5c4','#e8407f']:['#7a5a86','#2b1638'];g.addColorStop(0,n[0]);g.addColorStop(1,n[1]);c.fillStyle=g;c.beginPath();c.ellipse(0,y-.055,.075,.052,0,0,7);c.fill();
  if(k==='cat'){c.strokeStyle='#5f4394';c.lineWidth=.02;for(const s of[-1,1])for(const q of[0,1]){c.beginPath();c.moveTo(s*.72,.1+q*.11);c.quadraticCurveTo(s*.95,.06+q*.15,s*1.16,.06+q*.2);c.stroke()}}}
 c.restore()}
/* 종이를 돌돌 만 막대 */
const stick=(c,x,y,l,w)=>{const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#e9d9cf');g.addColorStop(.35,'#fffdf8');g.addColorStop(1,'#d9c0c0');c.fillStyle=g;c.beginPath();c.roundRect(x-w/2,y,w,l,w/2);c.fill();c.save();c.clip();c.strokeStyle='#f0649a99';c.lineWidth=w*.3;for(let q=y-w;q<y+l+w;q+=w*1.5){c.beginPath();c.moveTo(x-w,q+w*.9);c.lineTo(x+w,q-w*.3);c.stroke()}c.restore()};
/* 완성된 솜사탕 한 개 */
const candy=(c,im,i,x,y,r,blink,a=1,f=1)=>{const s=r/U;c.save();c.translate(x,y);c.globalAlpha*=a;c.drawImage(im,-OX(i)*s,-OY*s,760*s,760*s);c.globalAlpha*=f;face(c,i,r,blink);c.restore()};
/* ── 첫 화면 ── */
const cv=$('#cot'),pad=$('#pad');let an=0,sz=0,auto=0,done=false,doneAt=-9,px=0,py=0,lx=null,ly=0,over=false,sx=0,sy=0,vx=0,last=0,G=null,puff=[],ready={},tone=null,toneOf=-1;
const say=t=>{if($('#ct').textContent!==t)$('#ct').textContent=t},word=()=>say(done?`${A[an][0]} 솜사탕, ${A[an][1]}이에요!`:!sz?'솜 위에서 막대를 돌려 보세요':sz<.35?'조금씩 감기고 있어요':sz<.75?'어? 뭔가 닮았는데요':'거의 다 됐어요!');
/* 흑백으로 찍은 감기는 그림에 맛 색을 입힙니다 */
const dye=()=>{if(!ready.wind||toneOf===an)return;toneOf=an;const w=ready.wind,c=cvs(w.width,w.height),x=c.getContext('2d'),h=s=>[1,3,5].map(q=>parseInt(s.substr(q,2),16)),a=h(A[an][3]),b=h(A[an][2]);x.drawImage(w,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]){const l=Math.min(1,p[i]/235);p[i]=a[0]+(b[0]-a[0])*l;p[i+1]=a[1]+(b[1]-a[1])*l;p[i+2]=a[2]+(b[2]-a[2])*l}x.putImageData(d,0,0);tone=c};
const reset=()=>{sz=0;done=false;auto=0;puff=[];word()},finish=t=>{sz=1;done=true;auto=0;doneAt=t;word();if(!K.rm)for(let i=0;i<26;i++){const a=Math.random()*6.283,v=.7+Math.random()*1.5;puff.push({a,v,r:.03+Math.random()*.07,l:1,k:Math.random()<.4})}},wind=()=>{reset();if(K.rm)finish(-9);else auto=1;go()};
const grow=(q,t)=>{if(done)return;sz=Math.min(1,sz+q);word();if(sz>=1)finish(t)};
const size=()=>{const W=cv.clientWidth,H=cv.clientHeight,m=W<860,R=m?Math.min(W*.335,H*.165):Math.min(W*.235,H*.335),cx=m?W*.5:W*.72,cy=m?H*.56:H*.69;if(!G||G.W!==W||G.H!==H){G={W,H,m,R,cx,cy};Object.assign(pad.style,{left:cx-R*1.25+'px',top:cy-R*1.5+'px',width:R*2.5+'px',height:R*2+'px'})}return G};
const go=K.loop(cv,t=>{const d=Math.min(.12,Math.max(0,t-last));last=t;K.size(cv,1.75);const {W,H,m,R,cx,cy}=size(),c=cv.getContext('2d'),dp=cv.width/W,a=A[an];c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);dye();
 if(ready.cloud)for(const[x,y,s,v,o]of[[.02,.44,.34,5,.6],[.46,.1,.3,8,.75],[.8,.42,.5,4,.8],[.3,.72,.62,6,.7]]){const w=Math.max(W,900)*s,X=((x*W+t*v*(K.rm?0:1)+w)%(W+w*1.2))-w;c.globalAlpha=o;c.drawImage(ready.cloud,X,H*y-w*.2,w,w*.56)}c.globalAlpha=1;
 const u=R/1.1,pw=u*2.36,ph=pw*1040/1400,pot=n=>ready[n]&&c.drawImage(ready[n],cx-pw/2,cy-ph*.26,pw,ph);
 /* 바닥 그림자 */c.save();c.translate(cx,cy+u*1.02);c.scale(1,.24);{const g=c.createRadialGradient(0,0,u*.5,0,0,u*1.4);g.addColorStop(0,'#5d4a9a66');g.addColorStop(1,'#5d4a9a00');c.fillStyle=g;c.fillRect(-u*1.5,-u*1.5,u*3,u*3)}c.restore();pot('pot-back');
 /* 기계 안에서 도는 설탕 실 */const live=auto||over&&!done;c.lineCap='round';for(let i=0;i<90;i++){const q=.42+((i*37)%50)/100,w=i*2.4+t*(K.rm?0:live?9:3.4)*(1.25-q*.5),l=.35+(i%5)*.22;c.strokeStyle=i%3?a[2]:'#fff';c.globalAlpha=(.2+(i%4)*.11)*(live?1.25:1);c.lineWidth=u*(.006+(i%6)*.0035);c.beginPath();c.ellipse(cx,cy+u*(.17-q*.14),u*q,u*q*.345,0,w,w+l);c.stroke()}c.globalAlpha=1;
 if(auto){auto+=d;grow(d/WIND,t);const w=auto*11;sx=cx+Math.cos(w)*R*.5;sy=cy-R*.24+Math.sin(w)*R*.15}
 else if(over&&!done){sx=mix(sx,px,1-Math.exp(-d*22));sy=mix(sy,clamp(py,cy-R*1.3,cy+R*.1),1-Math.exp(-d*22))}
 else{const k=K.rm?1:1-Math.exp(-d*9),ty=cy-R*(done?.68+Math.sin(t*1.5)*.02*!K.rm:.3);sx=sx?mix(sx,cx+(done?0:R*.35),k):cx;sy=sy?mix(sy,ty,k):ty}
 const ox=sx,body=R*.64,age=K.rm?9:t-doneAt,pop=done?1+.2*Math.exp(-age*5)*Math.sin(age*17):1,f=done?clamp(age*6):0,lean=clamp((sx-(vx||sx))/Math.max(d,.01)/R*.03,-.25,.25);vx=mix(vx||sx,sx,.5);
 /* 기계에서 막대로 끌려오는 실 */if(sz>0&&!done&&(auto||over)){c.strokeStyle=a[2];for(let i=0;i<16;i++){const w=i*1.7+t*13,x=cx+Math.cos(w)*u*.8,y=cy+u*.08+Math.sin(w)*u*.27;c.globalAlpha=.25+(i%3)*.2;c.lineWidth=u*.006;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+sx)/2+Math.sin(w*2)*u*.1,Math.min(y,sy)+u*.02,sx+Math.cos(i)*body*sz*.7,sy+Math.sin(i*2)*body*sz*.6);c.stroke()}c.globalAlpha=1}
 c.save();c.translate(sx,sy);c.rotate(done?Math.sin(t*1.5)*.035*!K.rm:lean);stick(c,0,sz?0:-R*.3,R*1.25+(sz?0:R*.3),R*.07);
 if(sz&&!(done&&f>=1)&&tone){const q=sz*11,i=Math.floor(q),z=body/133.3*(1+Math.sin(sz*60)*.012),fr=(n,al)=>{c.globalAlpha=al*(1-f);c.drawImage(tone,(n%6)*360,Math.floor(n/6)*360,360,360,-180*z,-180*z,360*z,360*z)};fr(Math.min(11,i),1);if(i<11)fr(i+1,q-i);c.globalAlpha=1}
 const im=ready['a'+an];if(done&&im){c.scale(1/Math.sqrt(pop)*1,pop);candy(c,im,an,0,0,body,Math.sin(t*1.1)>.975&&!K.rm,f,clamp(age*5-.5))}c.restore();pot('pot-front');
 /* 완성될 때 날리는 설탕 */puff=puff.filter(p=>(p.l-=d*1.1)>0);for(const p of puff){const q=(1-p.l)*p.v*R,x=sx+Math.cos(p.a)*(body+q),y=sy+Math.sin(p.a)*(body*.9+q)+(1-p.l)**2*R*.5;c.globalAlpha=p.l;c.fillStyle=p.k?'#fff':a[2];c.beginPath();c.arc(x,y,p.r*R*p.l,0,7);c.fill()}c.globalAlpha=1});
const at=e=>{const r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;if(lx!==null&&over&&!auto&&!done&&G)grow(Math.min(.14,Math.hypot(px-lx,(py-ly)*1.8)/(G.R*HAND)),last);lx=px;ly=py;over=true;if(K.rm)go()};
pad.addEventListener('pointerdown',e=>{if(done)reset();pad.setPointerCapture(e.pointerId);lx=null;at(e)});pad.addEventListener('pointermove',at);const off=()=>{over=false;lx=null};pad.addEventListener('pointerleave',off);pad.addEventListener('pointercancel',off);pad.addEventListener('pointerup',e=>e.pointerType!=='mouse'&&off());
$('#cw').onclick=wind;$('#cr').onclick=()=>{reset();go()};
/* 동물 고르기: 누르면 바로 감깁니다 */
const pick=i=>{an=i;$$('#ca button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));img('a'+i).then(m=>{ready['a'+i]=m;go()});wind()};
$('#ca').innerHTML=A.map((a,i)=>`<button type="button" aria-pressed="${!i}" aria-label="${a[0]}" style="--c:${a[5]}"><canvas width="120" height="120" aria-hidden="true"></canvas></button>`).join('');$$('#ca button').forEach((b,i)=>b.onclick=()=>pick(i));
Promise.all(['wind','cloud','pot-back','pot-front','a0'].map(n=>img(n).then(m=>{ready[n]=m;go()}))).then(()=>{if(!sz&&!over)setTimeout(()=>!sz&&!over&&wind(),350)}).catch(()=>{});
/* ── 차림표 ── */
$('#cl').innerHTML=A.map((a,i)=>`<li style="--c:${a[5]}"><canvas width="560" height="620" aria-hidden="true"></canvas><div><h3>${a[0]}</h3><p>${a[1]}</p><b>${K.won(a[6])}</b></div><button type="button" class="go" data-i="${i}">이 맛으로 감기</button></li>`).join('');
$('#cl').onclick=e=>{const b=e.target.closest('.go');if(!b)return;$('#main').scrollIntoView({behavior:K.rm?'auto':'smooth'});pick(+b.dataset.i);$('#cw').focus({preventScroll:true})};
A.forEach((a,i)=>img('a'+i).then(m=>{ready['a'+i]=m;const s=$$('#ca canvas')[i].getContext('2d');candy(s,m,i,i===6?52:60,i===0?76:68,i===0?33:i===6?34:40);const c=$$('#cl canvas')[i].getContext('2d');stick(c,i===6?250:280,360,300,17);candy(c,m,i,i===6?250:280,i===0?380:350,i===6?158:172)}));
/* ── 습도 ── */
const H=$('#hc');let hs=1,ht=0;const hg=K.loop(H,t=>{const d=Math.min(.1,Math.max(0,t-ht));ht=t;K.size(H,1.5);const c=H.getContext('2d'),s=H.width/640,v=+$('#hr').value,w=clamp((v-45)/55);hs=mix(hs,clamp(1.1-(v-20)/88,.2,1),K.rm?1:1-Math.exp(-d*3));c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,640,640);
 if(v>58){c.lineCap='round';for(let i=0;i<(v-58)*2.2;i++){const x=(i*97.3)%640,z=.5+(i%5)*.14,y=(i*173+t*820*z)%560+90;c.strokeStyle=`rgba(226,236,255,${.25+z*.35})`;c.lineWidth=1.5+z*2;c.beginPath();c.moveTo(x,y);c.lineTo(x-4*z,y+30*z);c.stroke()}}
 /* 녹아 고인 설탕물 */c.save();c.translate(320,596);c.scale(1,.2);{const q=40+(1-hs)*210,g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,'#ffffffcc');g.addColorStop(.7,'#dfe8ff88');g.addColorStop(1,'#dfe8ff00');c.fillStyle=g;c.beginPath();c.arc(0,0,q,0,7);c.fill()}c.restore();
 stick(c,320,330,270,18);if(ready.a3){c.save();c.translate(320,345+(1-hs)*14);c.rotate(Math.sin(t*1.2)*.02*!K.rm);c.scale(1+(1-hs)*.07,1);candy(c,ready.a3,3,0,0,176*hs,v>85);c.restore()}
 if(v>66)for(let i=0;i<4;i++){const q=(t*.55+i/4)%1,x=320+(i-1.5)*86*hs,y=345+150*hs+q*q*(230-130*hs);c.globalAlpha=1-q*.6;c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-13);c.quadraticCurveTo(x+9,y+3,x,y+9);c.quadraticCurveTo(x-9,y+3,x,y-13);c.fill()}c.globalAlpha=1;
 if(ready.cloud)for(let i=0;i<3;i++){const q=clamp(w*1.6-i*.22);if(!q)continue;const z=300+i*25;c.globalAlpha=q;c.filter=`brightness(${1-.28*w}) sepia(.25) hue-rotate(185deg)`;c.drawImage(ready.cloud,[14,165,274][i]+Math.sin(t*.5+i*2)*12,[20,-30,24][i]-(1-q)*60,z,z*.56);c.filter='none'}c.globalAlpha=1});
img('a3').then(()=>hg());img('cloud').then(()=>hg());
const hu=()=>{const v=+$('#hr').value;$('#hv').textContent=v+'%';$('#rain').style.setProperty('--w',clamp((v-35)/65));$('#ht').textContent=v<45?'몽실몽실, 솜사탕 날씨예요':v<65?'조금 빨리 드세요':v<85?'들고 다니면 안 돼요':'오늘은 문 닫았어요';if(K.rm)hg()};$('#hr').oninput=hu;hu();
/* ── 출장 ── */
Promise.all(['pot-back','pot-front','a0','a1','a6'].map(img)).then(([b,f,...z])=>{const c=$('#pv').getContext('2d');c.save();c.translate(500,838);c.scale(1,.2);const g=c.createRadialGradient(0,0,150,0,0,430);g.addColorStop(0,'#b0407a66');g.addColorStop(1,'#b0407a00');c.fillStyle=g;c.fillRect(-500,-450,1000,900);c.restore();c.drawImage(b,150,420,700,520);[[6,245,330,110,-.2],[1,745,350,122,.2],[0,500,330,146,0]].forEach(([i,x,y,r,q],n)=>{c.save();c.translate(x,y);c.rotate(q);stick(c,0,0,400-Math.abs(q)*200,16);candy(c,[z[2],z[1],z[0]][n],i,0,0,r);c.restore()});c.drawImage(f,150,420,700,520)});
const P=[['동글이',2500],['동물',3800],['이름 글자',4200]];let ps=1;$('#ps').innerHTML=P.map((p,i)=>`<button type="button" aria-pressed="${i===1}">${p[0]}</button>`).join('');const pc=()=>{const n=+$('#pn').value,h=Math.ceil(n/40);$('#po').textContent=n+'명';$('#pw').textContent=`${P[ps][0]} ${n}개, ${h}시간쯤`;$('#pp').textContent=K.won(80000+n*P[ps][1])};$$('#ps button').forEach((b,i)=>b.onclick=()=>{ps=i;$$('#ps button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));pc()});$('#pn').oninput=pc;pc();
K.form($('#pf'),f=>`${f.get('n')}님, ${f.get('d')}에 기계 싣고 갈게요. (샘플이라 실제로 접수되지는 않아요)`);
}
