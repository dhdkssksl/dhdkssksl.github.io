{const {$,$$,clamp,mix}=K,INK='#141008',RED='#e6321e',YEL='#ffc81f';
const ITEMS=[['서류봉투','doc','도장 찍어 올게요!'],['케이크','cake','안 기울게, 안 기울게…'],['꽃다발','flower','꽃잎 하나도 안 흘려요'],['노트북','lap','두고 오셨다면서요!'],['피자','pizza','식기 전에 갑니다']];
/* ── 입체 그림(run3d.js). 준비되면 D3로 그리고, 입체를 못 쓰는 기기에서는 아래의 평면 그림으로 대신합니다 ── */
let D3=null,ready=false;const gos=[],loop=(el,fn)=>{el.classList.add('cv');gos.push(K.loop(el,(t,d)=>{if(!ready)return;if(D3&&D3.lost)D3=null;el.dataset.gl=1;K.size(el,1.75);fn(t,d);el.classList.add('ok')}))},redraw=()=>K.rm&&gos.forEach(g=>g());
let item=0,speed=.55,want=.55,jump=0,vy=0,cut0=0;
/* ── 사람 그리기: 엉덩이에서 발, 어깨에서 손까지 두 마디 관절을 계산해 잇습니다 ── */
const ik=(ax,ay,bx,by,l1,l2,dir)=>{const dx=bx-ax,dy=by-ay,d=Math.min(Math.hypot(dx,dy),l1+l2-.01),a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[ax+Math.cos(a+c*dir)*l1,ay+Math.sin(a+c*dir)*l1,ax+Math.cos(a)*d,ay+Math.sin(a)*d]};
function limb(c,p,w,col){c.lineCap=c.lineJoin='round';const go=()=>{c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],(p[2]+p[4])/2*.35+p[4]*.65-(p[4]-p[2])*.18,(p[3]+p[5])/2*.35+p[5]*.65-(p[5]-p[3])*.18);c.lineTo(p[4],p[5]);c.stroke()};c.strokeStyle=INK;c.lineWidth=w+7;go();c.strokeStyle=col;c.lineWidth=w;go()}
function shoe(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-13,-9);c.quadraticCurveTo(-17,9,-10,10);c.lineTo(28,10);c.quadraticCurveTo(33,2,20,-2);c.quadraticCurveTo(8,-4,5,-11);c.closePath();c.fillStyle=RED;c.fill();c.lineWidth=3.5;c.strokeStyle=INK;c.stroke();c.beginPath();c.moveTo(-10,10);c.lineTo(28,10);c.lineWidth=6;c.strokeStyle='#fff';c.stroke();c.lineWidth=2.5;c.strokeStyle=INK;c.beginPath();c.moveTo(-11,14);c.lineTo(28,14);c.stroke();c.restore()}
function thing(c,k,t){c.save();c.lineWidth=3.5;c.strokeStyle=INK;c.lineJoin='round';const box=(x,y,w,h,f)=>{c.fillStyle=f;c.beginPath();c.rect(x,y,w,h);c.fill();c.stroke()};
 if(k==='doc'){c.rotate(-.12);box(-8,-34,58,44,'#fff');c.beginPath();c.moveTo(-8,-34);c.lineTo(21,-10);c.lineTo(50,-34);c.stroke();c.fillStyle=RED;c.beginPath();c.arc(21,-8,7,0,7);c.fill();c.stroke()}
 if(k==='cake'){const w=Math.sin(t*2)*.07;c.rotate(w);box(-16,-2,74,7,'#fff');c.fillStyle='#ffd9d2';c.beginPath();c.roundRect(-8,-34,58,32,6);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(-8,-22);c.lineTo(-8,-34);c.lineTo(50,-34);c.lineTo(50,-22);for(let i=0;i<4;i++)c.quadraticCurveTo(43-i*14.5,-10,35.5-i*14.5,-22);c.fill();c.stroke();for(const x of[8,22,36]){box(x-2,-50,4,16,YEL);c.fillStyle=RED;c.beginPath();c.ellipse(x-3-Math.abs(speed)*5,-57,6,4,.3,0,7);c.fill()}}
 if(k==='flower'){c.rotate(.35);c.fillStyle='#fff';c.beginPath();c.moveTo(10,16);c.lineTo(-14,-32);c.lineTo(40,-32);c.closePath();c.fill();c.stroke();[[-8,-42,RED],[14,-52,'#fff'],[34,-42,RED],[4,-34,YEL],[24,-34,'#ff8f7a']].forEach(([x,y,f],i)=>{for(let j=0;j<5;j++){c.fillStyle=f;c.beginPath();c.arc(x+Math.cos(j*1.257+i)*7,y+Math.sin(j*1.257+i)*7,6.5,0,7);c.fill();c.lineWidth=2.5;c.stroke()}c.fillStyle=INK;c.beginPath();c.arc(x,y,4,0,7);c.fill()})}
 if(k==='lap'){c.rotate(-.05);box(-4,-1,58,7,'#ddd');c.save();c.transform(1,0,.28,1,0,0);box(0,-42,52,41,'#2b2b2b');c.fillStyle='#8fe3ff';c.fillRect(6,-36,40,29);c.restore()}
 if(k==='pizza'){c.rotate(Math.sin(t)*.04);box(-14,-14,80,17,'#fff');c.fillStyle=RED;c.fillRect(-14,-7,80,4);box(-10,-29,72,15,'#fff');c.strokeStyle='#fff';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();for(let y=0;y<30;y+=3)c.lineTo(8+i*18+Math.sin(y*.3+t+i)*4-y*.6*speed,-38-y);c.stroke()}}
 c.restore()}
/* t: 걸음 위상, v: 0(살금살금)~1.4(전력질주), o: 자세 덮어쓰기 */
function man(c,t,v,o={}){const run=clamp(v,0,1.4),lean=o.lean??(.05+run*.3),bob=o.still?0:Math.abs(Math.sin(t))*(6+run*14),hy=-104-bob+(o.dy||0),L=58,st=o.still?0:26+run*50,lift=12+run*42;
 const sx=Math.sin(lean)*74,sy=hy-Math.cos(lean)*74,foot=p=>{const s=Math.sin(p),k=Math.cos(p);return[k*st-run*16,-13-Math.max(0,s)*lift-(k<-.4?run*16*(-k-.4):0),s>0?.3-k*.9*run:k*-.12]};
 let A=foot(t),B=foot(t+Math.PI);if(o.feet)[A,B]=o.feet;
 const leg=(f,col)=>{const j=ik(0,hy,f[0],f[1]-6,L,L,-1);limb(c,[0,hy,...j],19,col);shoe(c,j[2],j[3]+6,f[2])};
 const arm=(p,col,h)=>{const a=h||[sx-8+Math.cos(p)*(20+run*26),sy+46-Math.sin(p)*10-run*14];const j=ik(sx-3,sy+9,a[0],a[1],36,34,1);limb(c,[sx-3,sy+9,...j],14,col);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=3.5;c.beginPath();c.arc(j[2],j[3],9,0,7);c.fill();c.stroke();return j};
 arm(t+Math.PI,'#d9d2bd',o.arm2);leg(B,'#d9d2bd');leg(A,'#fff');
 /* 목도리 */c.strokeStyle=INK;for(const[w,col]of[[17,INK],[10,YEL]]){c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(sx,sy-3);for(let i=1;i<8;i++)c.lineTo(sx-i*(4+run*9),sy-3+i*(9-run*8)+Math.sin(t*1.6-i*.8)*i*1.1);c.stroke()}
 /* 몸통 */c.beginPath();c.moveTo(-15,hy+8);c.quadraticCurveTo(sx-34,(hy+sy)/2,sx-17,sy);c.quadraticCurveTo(sx,sy-12,sx+17,sy+3);c.quadraticCurveTo(sx*.6+32,(hy+sy)/2,16,hy+10);c.closePath();c.fillStyle=o.col||'#2454ff';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();
 c.save();c.beginPath();c.moveTo(sx-13,sy+12);c.lineTo(20,hy-8);c.lineWidth=7;c.stroke();c.restore();
 /* 머리 */const hx=sx+12+run*7,hh=sy-34;c.save();c.translate(hx,hh);c.rotate((o.head??lean*.5)+(o.still?0:Math.sin(t*2)*.04));
 c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(-9,20);c.lineTo(-11,34);c.lineTo(8,34);c.lineTo(8,20);c.fill();c.stroke();
 c.beginPath();c.moveTo(-22,-12);c.bezierCurveTo(-24,-38,22,-40,22,-14);c.quadraticCurveTo(46,-6,41,3);c.quadraticCurveTo(34,9,22,4);c.quadraticCurveTo(22,28,-2,26);c.quadraticCurveTo(-24,22,-22,-12);c.fill();c.stroke();
 /* 머리카락 */c.fillStyle=INK;c.beginPath();c.moveTo(20,-24);c.quadraticCurveTo(4,-26,-4,-14);c.quadraticCurveTo(-10,-4,-20,2);c.quadraticCurveTo(-34,-22,-14,-38);for(let i=0;i<4;i++){const w=run*13+Math.sin(t*2+i)*3;c.quadraticCurveTo(-24-w-i*2,-50-i*3+w*.7,-6+i*7,-42)}c.quadraticCurveTo(26,-40,20,-24);c.fill();
 /* 눈, 입 */if(o.eye==='x'){c.lineWidth=3.5;c.beginPath();c.moveTo(4,-14);c.lineTo(13,-6);c.moveTo(13,-14);c.lineTo(4,-6);c.stroke()}else{c.beginPath();c.ellipse(9,-9,4.2,5.6,0,0,7);c.fill();c.lineWidth=3.5;c.beginPath();c.moveTo(1,-21-run*3);c.lineTo(15,-19+run*2);c.stroke()}
 c.beginPath();c.ellipse(13,14,6+run*2.5,2.5+run*5+Math.sin(t)*1.6,.1,0,7);c.fillStyle=run>.35||o.eye?RED:INK;c.fill();c.lineWidth=3;c.stroke();c.beginPath();c.ellipse(-8,0,4.5,7,.2,0,7);c.fillStyle='#fff';c.fill();c.stroke();
 /* 땀 */if(run>.6)for(let i=0;i<4;i++){const q=(t*.35+i*.27)%1;c.globalAlpha=1-q;c.fillStyle='#fff';c.beginPath();c.ellipse(-18-q*70,-26+q*30-i*9,7,3.5,.5,0,7);c.fill();c.lineWidth=2.5;c.stroke()}c.restore();
 const hand=o.hand||[sx+52,sy+22+Math.sin(t*2)*4];if(!o.free){c.save();c.translate(hand[0]-8,hand[1]-4);thing(c,ITEMS[o.item??item][1],t);c.restore()}arm(t,'#5b82ff',hand);return[hx,hh]}
/* ── 첫 화면 ── */
const leap=()=>{vy=-820;jump=-1;cut0=K.rm?0:performance.now()};
const S=$('#stage'),bub=$('#bub'),puffs=[];let ph=0,dist=0,stTime=-9;
const seed=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)};
/* 도로는 아래 안내 글 바로 위에 놓습니다. 글이 두 줄이 되거나 번역이 길어져도 겹치지 않아요. */
const hb=$('.hb');let gh=122;new ResizeObserver(()=>gh=hb.offsetHeight+(innerWidth>860?22:16)+36).observe(hb);
const ground=H=>H-gh;
function city(c,W,H,off,k){/* 선으로만 그린 도시. 가까울수록 진하고 빨라요 */c.lineWidth=k?3.5:2.5;c.strokeStyle=INK;const g=ground(H),w0=k?250:170,i0=Math.floor(off/w0);for(let i=i0;i<i0+W/w0+2;i++){const r=seed(i+k*99),x=i*w0-off,bw=w0*(.62+seed(i+3)*.3),bh=(k?110:H*.24)+r*(k?80:H*.2);c.fillStyle=k?'#ffe28a':'#ffd558';c.beginPath();
  if(r>.72&&k){c.moveTo(x,g);c.lineTo(x,g-bh*.6);c.lineTo(x+bw/2,g-bh);c.lineTo(x+bw,g-bh*.6);c.lineTo(x+bw,g)}else c.rect(x,g-bh,bw,bh+3);c.fill();c.stroke();
  if(k){c.fillStyle=r>.5?RED:INK;c.fillRect(x+12,g-66,bw-24,18);c.strokeRect(x+22,g-42,34,42);c.strokeRect(x+68,g-42,bw-90,28)}else for(let a=0;a<Math.floor(bw/34);a++)for(let b=0;b<Math.floor(bh/40)-1;b++)if(seed(i*7+a*3+b)>.35)c.strokeRect(x+12+a*32,g-bh+16+b*38,14,20)}
 if(k){for(let i=Math.floor(off/420);i<off/420+W/420+1;i++){const x=i*420-off+330;c.beginPath();c.moveTo(x,g);c.lineTo(x,g-200);c.stroke();c.fillStyle=INK;c.beginPath();c.roundRect(x-13,g-246,26,58,8);c.fill();c.fillStyle='#4cd07d';c.beginPath();c.arc(x,g-203,8,0,7);c.fill();c.fillStyle='#5a4a28';c.beginPath();c.arc(x,g-230,8,0,7);c.fill()}}}
let sv=0,ly=scrollY;addEventListener('scroll',()=>{sv=clamp(Math.abs(scrollY-ly)/60,0,1);ly=scrollY},{passive:true});
let said='';const say=t=>{if(t+L10N.lang!==said){said=t+L10N.lang;bub.textContent=t}},talk=t=>{say(t);stTime=performance.now()};
loop(S,(t,d)=>{const c=S.getContext('2d'),dp=S.width/S.clientWidth,W=S.clientWidth,H=S.clientHeight,g=ground(H);speed=mix(speed,Math.min(1.4,want+sv*.7),1-Math.exp(-d*3));sv*=.94;ph+=d*(4+speed*11);dist+=d*(60+speed*620);
 if(Math.sin(ph)*Math.sin(ph-d*(4+speed*11))<0&&jump===0){if(D3)D3.hero.step();else puffs.push({x:W*.45,y:g,l:0,r:6+speed*13})}
 vy+=2300*d;jump=Math.min(0,jump+vy*d);if(jump===0)vy=0;
 $('#kmh').textContent=(3+speed*13.4).toFixed(1);
 if(performance.now()-stTime>3200)say(speed<.3?'살금살금…':speed<.75?'금방 가요!':'비켜 주세요오!');
 if(D3){const h=D3.hero.draw(S,{W:S.width,H:S.height,g:g*dp,cw:W,dist,ph,speed,jump,item,d,t,mouse:clamp(want-.55,-.6,.6),cut:cut0?(performance.now()-cut0)/1100:0}),top=W<700?W*.25-20:8;bub.style.transform=`translate(${clamp(h[0]/dp+(W<700?34:14),8,W-bub.offsetWidth-8)}px,${Math.max(top,h[1]/dp-bub.offsetHeight-6)}px)`;return}
 c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);city(c,W,H,dist*.28,0);city(c,W,H,dist*.62,1);
 c.fillStyle='#fff8e3';c.fillRect(0,g,W,H-g);c.fillStyle=INK;c.fillRect(0,g-2,W,5);for(let i=0;i<W/150+2;i++){const x=i*150-dist%150;c.fillRect(x,g+16,74,5)}
 /* 휴대폰에서는 속도 숫자 아래에 말풍선까지 들어가도록 키를 맞춥니다 */
 const s=W<700?clamp((g-W*.27-62)/345,.5,1.3):clamp((H-60)/500,.85,1.6),x=W<700?W*.4:W*.5+speed*W*.07;
 for(let i=puffs.length;i--;){const p=puffs[i];p.l+=d*2.2;p.x-=d*(60+speed*620)*.7;if(p.l>1){puffs.splice(i,1);continue}c.lineWidth=3;c.strokeStyle=INK;c.fillStyle='#fff';c.globalAlpha=1-p.l;c.beginPath();c.arc(p.x,p.y-p.l*18,p.r*(.5+p.l),0,7);c.arc(p.x-p.r,p.y-4,p.r*.7*(.5+p.l),0,7);c.fill();c.stroke();c.globalAlpha=1}
 if(speed>.75){c.lineWidth=4;c.strokeStyle='#fff';for(let i=0;i<9;i++){const q=seed(i+Math.floor(t*9)),y=g-40-seed(i*3+Math.floor(t*9))*330*s;c.beginPath();c.moveTo(x-90*s-q*W*.3,y);c.lineTo(x-90*s-q*W*.3-120*speed,y);c.stroke()}}
 c.fillStyle='#0002';c.beginPath();c.ellipse(x,g+3,70*s*(1+jump/500),7,0,0,7);c.fill();
 c.save();c.translate(x,g+jump);c.scale(s,s);const h=man(c,ph,jump<0?1.2:speed,jump<-8?{feet:[[52,-60,-.3],[-48,-44,.9]]}:{});c.restore();
 bub.style.transform=`translate(${clamp(x+h[0]*s+22,8,W-bub.offsetWidth-8)}px,${Math.max(8,g+jump+h[1]*s-98*s)}px)`;
});
S.addEventListener('pointermove',e=>{want=K.pos(e,S).x*1.15+.02});S.addEventListener('pointerleave',()=>want=.55);
S.addEventListener('pointerdown',()=>{if(jump===0){leap();talk('으랏차!')}});
$('.items').innerHTML=ITEMS.map((x,i)=>`<button type="button" aria-pressed="${!i}"><img src="img/i-${x[1]}.webp" alt="" width="220" height="180">${x[0]}</button>`).join('');
$('#fw').innerHTML=ITEMS.map(x=>`<option>${x[0]}</option>`).join('')+'<option>그 밖의 물건</option>';
const pick=i=>{item=i;$$('.items button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#fw').selectedIndex=i;talk(ITEMS[i][2]);calc();sheet=null;redraw()};
$$('.items button').forEach((b,i)=>b.onclick=()=>pick(i));
/* ── 요금 ── */
const HOW=[['두 다리',4000,1300,9,'walk'],['자전거',4500,900,15,'bike'],['오토바이',7000,800,24,'moto']],RUSH=[['천천히',.85,1.5],['보통',1,1],['헐레벌떡!',1.35,.75]],st={how:0,rush:1};
const seg=(id,A)=>{$('#'+id).innerHTML=A.map((x,i)=>`<button type="button" aria-pressed="${i===st[id]}">${x[4]?`<img src="img/i-${x[4]}.webp" alt="" width="220" height="180">`:''}${x[0]}</button>`).join('');$$('#'+id+' button').forEach((b,i)=>b.onclick=()=>{st[id]=i;$$('#'+id+' button').forEach((q,j)=>q.setAttribute('aria-pressed',j===i));calc()})};
function calc(){const k=+$('#dk').value,h=HOW[st.how],r=RUSH[st.rush],p=Math.round((h[1]+h[2]*k)*r[1]/100)*100,m=Math.round((k/h[3]*60+8)*r[2]);$('#dko').textContent=k+'km';
 $('#slip').innerHTML=[['물건',ITEMS[item][0]],['기본',K.won(h[1])],['거리 '+k+'km',K.won(h[2]*k)],['급한 정도',r[0]+(r[1]===1?'':` ${r[1]>1?'+':'−'}${Math.round(Math.abs(r[1]-1)*100)}%`)],['도착 예상','약 '+m+'분 뒤']].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');$('#sum').textContent=K.won(p)}
seg('how',HOW);seg('rush',RUSH);$('#dk').oninput=calc;calc();
/* ── 30분의 재구성 ── */
const CUT=[[0,'전화가 옵니다','“저기, 제가 지금 정말 급한데요.” 신발 끈은 이미 묶여 있어요.',{still:1,lean:.02,feet:[[16,-13,0],[-14,-13,0]],free:1,hand:[34,-196],arm2:[-6,-140]}],[4,'물건을 받습니다','사진 한 장 찍어 두고, 받은 시각을 문자로 알려드려요.',{still:1,lean:.12,feet:[[24,-13,0],[-20,-13,0]],hand:[70,-150]}],[11,'골목으로 꺾습니다','큰길이 막히면 시장 안쪽 지름길로 갑니다.',{v:1.3,t:.5}],[22,'계단이 나옵니다','엘리베이터가 7층에 서 있으면 걸어 올라가요. 아니, 뛰어 올라가요.',{v:.9,t:1.2,feet:[[46,-66,-.05],[-30,-13,.5]],lean:.36}],[29,'초인종을 누릅니다','받는 분 얼굴을 보고 드려요. 그다음에야 숨을 쉽니다.',{still:1,lean:.55,eye:'x',feet:[[22,-13,0],[-18,-13,0]],free:1,hand:[36,-86],arm2:[20,-82],head:.5}]];
$('#cuts').innerHTML=CUT.map(x=>`<li><b>${x[0]}<small>분</small></b><div><h3>${x[1]}</h3><p>${x[2]}</p></div></li>`).join('');
/* 화면 가운데에 온 글의 장소로 심부름꾼이 뛰어가요. 스크롤은 건드리지 않아요 */
const RD=$('#road'),LI=$$('#cuts li');let cut=0,rq=0;const near=()=>{const y=innerWidth>860?innerHeight*.5:innerHeight*.72;let b=0,m=1e9;LI.forEach((l,i)=>{const r=l.getBoundingClientRect(),q=Math.abs(r.top+r.height/2-y);if(q<m){m=q;b=i}});if(b!==cut||!LI[b].className){cut=b;LI.forEach((l,i)=>l.className=i===b?'on':i<b?'was':'wait');sfx();redraw()}};addEventListener('scroll',near,{passive:true});addEventListener('resize',near);
/* 만화 효과음 */
const SFX=['따르릉!','착!','타다다닷!','헉… 헉…','띵동!'],sx=document.createElement('span');sx.className='sfx';sx.setAttribute('aria-hidden','true');RD.after(sx);const sfx=()=>{sx.textContent=SFX[cut];sx.dataset.n=cut;sx.style.animation='none';void sx.offsetWidth;sx.style.animation=''};sfx();near();
loop(RD,(t,d)=>{const W=RD.width,H=RD.height;if(D3)return D3.route.draw(RD,W,H,cut,t,d,item,K.rm);const c=RD.getContext('2d'),o=CUT[cut][3],s=Math.min(W/300,H/300);rq+=d*(o.still?3:10);c.setTransform(s,0,0,s,W/2-150*s,H/2-150*s);c.clearRect(-2e3,-2e3,4e3,4e3);c.fillStyle=INK;c.fillRect(-2e3,262,4e3,5);c.save();c.translate(135,262);man(c,rq,o.v||0,{...o,dy:o.still?Math.sin(t*3)*2.5:0});c.restore()});
/* 그 밖의 입체 그림 */
loop($('#heavy'),t=>{const c=$('#heavy');if(D3)D3.heavy(c,c.width,c.height,t);else flat(c,t,{still:1,lean:.5,feet:[[-30,-13,0],[-70,-13,.4]],free:1,hand:[74,-150],arm2:[74,-120]})});
loop($('#wait'),t=>{const c=$('#wait');if(D3)D3.solo.wait(c,c.width,c.height,t,item);else flat(c,t,{still:1,lean:.05,feet:[[14,-13,0],[-14,-13,0]],free:1,hand:[44,-210]})});
function flat(cv,t,o){const c=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.min(W/260,H/290);c.setTransform(s,0,0,s,W/2,H-20*s);c.clearRect(-2e3,-2e3,4e3,4e3);man(c,t*3,0,{...o,dy:Math.sin(t*3)*2})}
const TW=$('#town'),TB=$$('.area tbody button'),TL=TB.map((b,i)=>{const e=document.createElement('span');e.className='tag';e.setAttribute('aria-hidden','true');e.textContent=['성수·서울숲','을지로·충무로','합정·망원'][i];TW.after(e);b.onclick=()=>zone(i);b.onpointerenter=()=>zone(i);return e});let zn=0;const zone=i=>{zn=i;TB.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));redraw()};
loop(TW,t=>{if(!D3){TW.parentNode.classList.add('flat');return}const dp=TW.width/TW.clientWidth;D3.area.draw(TW,TW.width,TW.height,t,zn).forEach(([x,y],i)=>{const e=TL[i];e.classList.toggle('on',i===zn);e.style.transform=`translate(${clamp(x/dp-e.offsetWidth/2,6,TW.clientWidth-e.offsetWidth-6)}px,${y/dp-e.offsetHeight-4}px)`})});
/* ── 못 드는 것: 지워지는 줄 ── */
const scr=['M2 58 C20 40 34 70 50 52 S82 40 98 54','M1 50 C24 62 30 42 52 56 S80 66 99 46 C70 70 30 66 6 74','M2 62 L97 42 M6 44 L95 66'];
$$('.no s').forEach((s,i)=>{s.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${scr[i%3]}"/></svg>`)});
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('on')),{threshold:.7});$$('.no li').forEach(l=>io.observe(l));
/* ── 아래 트랙: 읽은 만큼 뛰어가요 ── */
const M=$('#mini');let mx=0,mp=0,sheet=null;loop(M,(t,d)=>{if(D3&&!sheet)sheet=D3.solo.sheet(item);const c=M.getContext('2d'),dp=M.width/M.clientWidth,W=M.clientWidth,p=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),tx=50+p*(W-120),v=clamp(Math.abs(tx-mx)/60,0,1.3);mx=mix(mx,tx,1-Math.exp(-d*4));mp+=d*(v>.02?6+v*12:0);c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,72);c.fillStyle=YEL;c.fillRect(0,62,mx,5);c.fillStyle='#ffffff40';c.fillRect(mx,62,W-mx,5);c.font='700 13px Pretendard Variable,sans-serif';c.fillStyle=RED;c.fillRect(W-28,30,20,14);c.fillStyle='#fff';c.fillRect(W-30,26,3,38);
 c.save();c.translate(mx,64);const s=.27*(tx<mx-1?-1:1);c.scale(s,.27);if(D3){const f=v>.02?Math.floor(((mp/Math.PI/2)%1+1)%1*16):16;c.drawImage(sheet,f*150,0,150,150,-132,-234,264,264)}else man(c,mp,v,v>.02?{}:{still:1,lean:.06,feet:[[14,-13,0],[-14,-13,0]]});c.restore()});
const R=$('#rest');loop(R,t=>{if(D3)return D3.solo.rest(R,R.width,R.height,t);const c=R.getContext('2d'),s=R.width/460;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,460,230);const b=Math.sin(t*5);c.save();c.translate(300,196+b);c.rotate(-Math.PI/2+.04);c.scale(1,1+b*.012);man(c,0,0,{still:1,lean:0,feet:[[10,-6,.9],[-8,-2,.5]],free:1,eye:'x',hand:[52,-250+b*3],arm2:[-34,-150],head:0});c.restore();c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;c.globalAlpha=1-q;c.beginPath();c.arc(40-q*8,130-q*90,8+q*13,0,7);c.stroke()}c.globalAlpha=1});
/* ── 부른 뒤: 그림 지도 위로 뛰어옵니다 ── */
const MP=$('#map'),LV=$('#live'),RT=[[.09,.8],[.09,.55],[.3,.55],[.3,.27],[.52,.27],[.52,.66],[.73,.66],[.73,.36],[.91,.36]],EV=[[0,'신발 끈 묶고 출발!','출발했어요'],[.14,'물건 받았어요. 뛸게요!','물건을 받았어요'],[.4,'시장 골목으로 꺾었어요','시장 골목을 지나요'],[.68,'신호등은 지켜야죠. 헉헉','신호를 기다려요'],[.74,'거의 다 왔어요!','거의 다 왔어요'],[1,'띵동!','전해 드렸어요']];let R0=null;
const walk=q=>{let L=[],T=0;for(let i=1;i<RT.length;i++){const l=Math.hypot(RT[i][0]-RT[i-1][0],(RT[i][1]-RT[i-1][1])*.7);L.push(l);T+=l}let r=q*T,i=0;while(i<L.length-1&&r>L[i])r-=L[i++];const k=clamp(r/L[i]);return[mix(RT[i][0],RT[i+1][0],k),mix(RT[i][1],RT[i+1][1],k),RT[i+1][0]-RT[i][0],i]};
function call(a,b,w){const k=+$('#dk').value,h=HOW[st.how],r=RUSH[st.rush];R0={q:0,k,m:Math.round((k/h[3]*60+8)*r[2]),w,e:-1,face:1,boost:0,hold:0,ph:0,done:0};$('#ta').textContent=a;$('#tb').textContent=b;$('#li').textContent=w;$('#lc').textContent='힘내라고 하기';$('#ln').hidden=false;$('#lo').innerHTML=EV.map(x=>`<li>${x[2]}</li>`).join('');LV.hidden=false;tick();LV.focus({preventScroll:true});LV.scrollIntoView({behavior:K.rm?'auto':'smooth'})}
function tick(){const o=R0;let e=0;EV.forEach((x,i)=>{if(o.q>=x[0])e=i});if(e!==o.e){o.e=e;$('#lb').textContent=EV[e][1];$('#lt').textContent=EV[e][2];$$('#lo li').forEach((l,i)=>l.className=i<e||e===5?'ok':i===e?'on':'');if(e===3)o.hold=2.6;if(e===5){o.done=1;$('#lc').textContent='한 번 더 부르기';$('#ln').hidden=true}}const m=Math.ceil(o.m*(1-o.q));$('#le').textContent=o.done?'도착':m+'분';$('#lk').textContent=(o.k*(1-o.q)).toFixed(1)+'km'}
$('#lc').onclick=()=>{if(!R0)return;if(R0.done){LV.hidden=true;R0=null;$('#fa').focus();$('#call').scrollIntoView({behavior:K.rm?'auto':'smooth'});return}R0.boost=2.4;$('#lb').textContent=['고맙습니다아!','더 뛸게요!','으랏차!'][Math.floor(Math.random()*3)]};
$('#ln').onclick=()=>{LV.hidden=true;R0=null;K.say($('#cf .err'),'부르기를 멈췄어요. 돌아가라고 할게요.');$('#fa').focus()};
/* 동작 줄이기 설정에서도 진행은 1초마다 보이게 합니다 */
let lm=0;const step=d=>{const o=R0;if(!o||o.done)return;o.boost=Math.max(0,o.boost-d);if(o.hold>0)o.hold-=d;else{o.q=Math.min(1,o.q+d/(o.boost?32:62));tick()}};
setInterval(()=>{const n=performance.now(),d=Math.min(2,(n-lm)/1000);lm=n;step(d);if(K.rm&&R0)map(0,0)},K.rm?1000:100);
function map(t,d){if(!R0||LV.hidden)return;const o=R0;if(D3)return map3(t,d);const c=MP.getContext('2d'),dp=MP.width/MP.clientWidth,W=MP.clientWidth,H=MP.clientHeight,X=v=>v*W,Y=v=>v*H,sw=clamp(W*.045,22,46);c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#fff8e3';c.fillRect(0,0,W,H);c.lineJoin=c.lineCap='round';
 const vx=[-.02,.09,.3,.52,.73,.91,1.02],vy=[-.02,.1,.27,.36,.55,.66,.8,1.02];c.lineWidth=3;c.strokeStyle=INK;
 for(let i=0;i<vx.length-1;i++)for(let j=0;j<vy.length-1;j++){const x=X(vx[i])+sw/2,y=Y(vy[j])+sw/2,w=X(vx[i+1])-X(vx[i])-sw,h=Y(vy[j+1])-Y(vy[j])-sw;if(w<8||h<8)continue;const r=seed(i*9+j*3.7),n=w>90?2:1;for(let k=0;k<n;k++){const bw=w/n-(n>1?3:0),bx=x+k*(w/n+3),z=5+seed(i+j*5+k)*9;c.fillStyle=INK;c.fillRect(bx+z*.5,y+z*.5,bw,h);c.fillStyle=r>.86?'#7fd39a':seed(i*3+j+k*7)>.5?'#ffd558':'#ffe28a';c.fillRect(bx,y,bw,h);c.strokeRect(bx,y,bw,h);if(r>.86){c.fillStyle='#3f9c60';for(let q=0;q<3;q++){c.beginPath();c.arc(bx+bw*(.25+q*.25),y+h*(.4+q%2*.25),Math.min(h,bw)*.13,0,7);c.fill();c.stroke()}}}}
 const line=(col,w,to)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();RT.forEach((p,i)=>i<=to[3]&&c.lineTo(X(p[0]),Y(p[1])));c.lineTo(X(to[0]),Y(to[1]));c.stroke()},P=walk(o.q);c.setLineDash([2,13]);line('#14100888',6,walk(1));c.setLineDash([]);line(INK,13,P);line(RED,7,P);
 for(const[p,col]of[[RT[0],INK],[RT.at(-1),RED]]){c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(X(p[0]),Y(p[1]),12,0,7);c.fill();c.stroke();c.fillStyle=col;c.beginPath();c.arc(X(p[0]),Y(p[1]),5,0,7);c.fill()}
 if(o.hold<=0||o.done)o.ph+=d*(o.done?0:o.boost?17:12);if(Math.abs(P[2])>.01)o.face=Math.sign(P[2]);const s=clamp(W/1500,.34,.6),x=X(P[0]),y=Y(P[1])+8,stop=o.hold>0||o.done||K.rm;c.fillStyle='#0003';c.beginPath();c.ellipse(x,y,34*s,8*s,0,0,7);c.fill();const it=ITEMS.findIndex(i=>i[0]===o.w);c.save();c.translate(x,y);c.scale(s*o.face,s);man(c,o.ph,o.boost?1.3:.85,{item:Math.max(0,it),free:o.q<.14||o.done||it<0,...(stop?{still:1,lean:.1,feet:[[18,-13,0],[-16,-13,0]],dy:K.rm?0:Math.sin(t*8)*3}:{})});c.restore();
 const lb=$('#lb');lb.style.transform=`translate(${clamp(x-34,8,W-lb.offsetWidth-8)}px,${Math.max(8,y-250*s-lb.offsetHeight)}px)`;for(const[e,p]of[['#ta',RT[0]],['#tb',RT.at(-1)]]){const n=$(e);n.style.transform=`translate(${clamp(X(p[0])-n.offsetWidth/2,8,W-n.offsetWidth-8)}px,${Y(p[1])+22}px)`}}
function map3(t,d){const o=R0,P=walk(o.q),dp=MP.width/MP.clientWidth,W=MP.clientWidth,H=MP.clientHeight,it=ITEMS.findIndex(i=>i[0]===o.w),stop=o.hold>0||o.done||K.rm;if(!stop)o.ph+=d*(o.boost?17:12);const dx=P[2],dz=RT[P[3]+1][1]-RT[P[3]][1],to=Math.abs(dx)>.01?0:dz>0?-Math.PI/2:Math.PI/2;o.fa=mix(o.fa??to,to,1-Math.exp(-d*8));
 const h=D3.map.draw(MP,MP.width,MP.height,RT,P,o.q,K.rm?0:t*12,{v:o.boost?1.3:.85,o:{free:o.q<.14||o.done||it<0,...(stop?{still:1,lean:.05,feet:[[16,-13,0],[-16,-13,0]],dy:K.rm?0:Math.sin(t*8)*3}:{})}},o.fa,Math.max(0,it),o.ph),lb=$('#lb');lb.style.transform=`translate(${clamp(h[0]/dp-34,8,W-lb.offsetWidth-8)}px,${Math.max(8,h[1]/dp-lb.offsetHeight-8)}px)`;
 for(const[e,p]of[['#ta',RT[0]],['#tb',RT.at(-1)]]){const n=$(e),q=D3.map.proj(p[0],p[1],0,W,H);n.style.transform=`translate(${clamp(q[0]-n.offsetWidth/2,8,W-n.offsetWidth-8)}px,${q[1]+10}px)`;n.style.visibility=q[0]<-20||q[0]>W+20?'hidden':''}}
loop(MP,map);
K.form($('#cf'),f=>{call(f.get('a').trim(),f.get('b').trim(),f.get('w'));return`${f.get('a')}에서 ${f.get('b')}까지, ${f.get('w')} 들고 뛸게요! (샘플이라 실제로 접수되지는 않아요)`});
document.addEventListener('keydown',e=>{if(e.code==='ArrowUp'&&e.altKey&&jump===0){leap()}});
/* 입체 그림 불러오기. 실패하면 평면 그림으로 그대로 보여 줍니다 */
const start=()=>{ready=true;gos.forEach(g=>g())};
import('./run3d.js?v=20270101d').then(m=>m.create()).then(x=>{D3=x;start()},start);
}
