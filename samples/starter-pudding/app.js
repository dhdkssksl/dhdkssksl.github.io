/* 탱글: 푸딩은 용수철처럼 흔들리고(sway, squash), 맛을 고르면 페이지 색이 함께 바뀝니다. */
{const {$,$$,clamp,mix,won}=K;
const F=[['커스터드','노른자를 넉넉히. 처음이라면 이것부터.',5500,'#ffe08a','#7a3410','#ffc93c'],['말차','쌉쌀한 말차에 팥 시럽을 얹었어요.',6000,'#a9c46c','#4a1a1c','#d5e59a'],['딸기','생딸기를 갈아 넣어 색이 날마다 달라요.',6500,'#ffb3bb','#c21f3a','#ffd0d2'],['흑임자','검은깨를 직접 볶아요. 고소하고 묵직해요.',6000,'#8d8a92','#24212a','#d9d5e2'],['얼그레이','우유에 찻잎을 우려 굳혔어요.',6000,'#d9b48a','#8a4a1a','#c9dbee'],['초콜릿','카카오 70퍼센트. 단맛은 캐러멜이 맡아요.',6500,'#7b4a35','#2c120b','#f3b79c'],['옥수수','여름 한 철 초당옥수수로 만들어요.',6500,'#ffe866','#e0930f','#a8dbc4'],['소금우유','우유와 소금, 끝. 가장 말랑해요.',5500,'#fffaf0','#c98232','#9fc9f0']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),pud=(f,face)=>`<svg viewBox="0 0 100 86" aria-hidden="true"><path d="M22 20Q24 10 50 10T78 20L90 70Q90 80 50 80T10 70Z" fill="${f[3]}"/><path d="M22 20Q24 8 50 8T78 20L81 33Q74 42 68 32T54 34 42 31 28 35 19 32Z" fill="${f[4]}"/><path d="M30 16q14-5 26-3" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/></svg>`;
let cur=0;const cb=rgb(F[0][3]),cs=rgb(F[0][4]),cg=rgb(F[0][5]);
/* 흔들림 */
const s={x:0,z:0,vx:0,vz:0,q:0,vq:0,tx:0,tz:0,hold:false,k:1},K1=[[48,1.5],[110,2.3],[260,6]];
const kick=(x,z,q)=>{s.vx+=x;s.vz+=z;s.vq+=q};
const c=$('#pud'),G=K.gl(c,`
uniform vec2 R;uniform vec3 W,A,B,C;uniform float Y,bl,X;
float pd(vec3 p){float h=clamp(p.y,0.,1.2);p.xz-=W.xy*pow(h,1.5);float s=1.+W.z*.35;p.y/=1.-W.z*.55;p.xz/=s;
 float r=mix(.86,.6,smoothstep(0.,1.,p.y));r+=.012*sin(atan(p.z,p.x)*18.)*smoothstep(.1,.3,p.y)*smoothstep(.98,.7,p.y);vec2 d=vec2(length(p.xz)-r+.1,abs(p.y-.5)-.5+.1);return (length(max(d,0.))+min(max(d.x,d.y),0.)-.1)*.72;}
float pl(vec3 p){p.y+=.06;float r=length(p.xz);float h=.05*smoothstep(.95,1.35,r);vec2 d=vec2(r-1.38,abs(p.y-h)-.022);return length(max(d,0.))+min(max(d.x,d.y),0.)-.018;}
vec3 nr(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(pd(p+e.xyy)-pd(p-e.xyy),pd(p+e.yxy)-pd(p-e.yxy),pd(p+e.yyx)-pd(p-e.yyx)));}
vec3 np(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(pl(p+e.xyy)-pl(p-e.xyy),pl(p+e.yxy)-pl(p-e.yxy),pl(p+e.yyx)-pl(p-e.yyx)));}
void main(){vec2 u=(v-.5)*R/min(R.y,R.x*1.05);u.y+=Y;vec3 ro=vec3(0.,1.55,-5.2),f=normalize(vec3(0.,.38,0.)-ro),r=normalize(cross(vec3(0,1,0),f)),up=cross(f,r);vec3 rd=normalize(f*2.15+u.x*r+u.y*up);
 vec3 L=normalize(vec3(-.55,.95,-.5));float t=3.6,m=0.;vec3 p;for(int i=0;i<70;i++){p=ro+rd*t;float a=pd(p),b=pl(p),d=min(a,b);if(d<.0015){m=a<b?1.:2.;break;}t+=d;if(t>8.)break;}
 vec4 col=vec4(0);
 if(m==0.){float g=(-.13-ro.y)/rd.y;if(g>0.){vec3 q=ro+rd*g;float s=smoothstep(1.75,1.,length((q.xz-vec2(.3,.22))*vec2(1.,1.1)));col=vec4(C*.42,s*.5);}}
 else if(m==2.){vec3 n=np(p);float d=clamp(dot(n,L),0.,1.);float ao=smoothstep(.75,1.25,length(p.xz-W.xy*.0));float sh=1.-.4*smoothstep(1.2,.85,length(p.xz-vec2(.24,.18)));vec3 k=mix(vec3(1.),A,.25*(1.-ao));k*=(.72+.32*d)*sh;k+=pow(max(0.,dot(reflect(rd,n),L)),60.)*.5;col=vec4(k,1.);}
 else{vec3 n=nr(p);vec3 q=p;q.xz-=W.xy*pow(clamp(p.y,0.,1.2),1.5);q.y/=1.-W.z*.55;float a=atan(q.z,q.x);
  float drip=.86-.1*sin(a*5.+.7)-.08*sin(a*8.+2.)-.05*sin(a*13.);float sc=smoothstep(drip-.012,drip+.012,q.y);float w=clamp(dot(n,L)*.5+.5,0.,1.);
  vec3 body=A*(.5+.62*w*w)+A*A*.2*(1.-max(0.,dot(n,-rd)));body+=vec3(.10,.05,.02)*smoothstep(0.,.5,q.y)*w;vec3 sau=B*(.4+.9*w)+B*.4*pow(1.-max(0.,dot(n,-rd)),2.);
  float ed=smoothstep(.05,.0,abs(q.y-drip+.02));body*=1.-.14*ed*(1.-sc);vec3 k=mix(body,sau,sc);k*=mix(.72,1.,smoothstep(0.,.22,q.y));
  if(q.z<0.){vec2 e=vec2(abs(q.x)-.2,(q.y-.42)/bl);float ey=length(e)-.043;float hi=length(vec2(q.x-sign(q.x)*.2+.013,q.y-.437))-.013;float mo=abs(length(vec2(q.x,q.y-.385))-.055)-.011;mo=max(mo,q.y-.375);float ch=length((vec2(abs(q.x)-.31,q.y-.345))*vec2(1.,1.5));
   k=mix(k,vec3(1.,.42,.36),.42*smoothstep(.07,.03,ch));k=mix(k,vec3(.13,.05,.03),smoothstep(.006,-.004,min(ey,mo)));k=mix(k,vec3(1.),smoothstep(.004,-.004,hi)*step(.6,bl));}
  vec3 h=reflect(rd,n);float sp=pow(max(0.,dot(h,L)),mix(34.,90.,sc));k+=sp*mix(.35,.95,sc);float win=smoothstep(.86,.9,dot(h,normalize(vec3(.6,.7,-.45))));k+=win*mix(.08,.24,sc);col=vec4(k,1.);}
 o=vec4(pow(col.rgb,vec3(.95))*col.a,col.a);}`,{alpha:true,premultipliedAlpha:true});
let go;if(G){let bl=1,nb=2;go=K.loop(c,(t,dt)=>{K.size(c,1.5,1.4);const [k,d]=K1[s.k];for(let i=0;i<4;i++){const h=dt/4;if(s.hold){s.x=mix(s.x,s.tx,.12);s.z=mix(s.z,s.tz,.12);s.vx=s.vz=0}else{s.vx+=(-k*s.x-d*s.vx)*h;s.vz+=(-k*s.z-d*s.vz)*h;s.x+=s.vx*h;s.z+=s.vz*h}s.vq+=(-k*1.4*s.q-d*1.3*s.vq)*h;s.q+=s.vq*h}s.x=clamp(s.x,-.75,.75);s.z=clamp(s.z,-.6,.6);s.q=clamp(s.q,-.4,.55);
  if(t>nb){bl=.1;if(t>nb+.14)nb=t+2+Math.random()*3}else bl=1;const f=F[cur];[[cb,3],[cs,4],[cg,5]].forEach(([a,i])=>rgb(f[i]).forEach((v,j)=>a[j]=mix(a[j],v,K.rm?1:.08)));
  G.f('R',c.width,c.height);G.f('W',s.x,s.z,s.q);G.f('A',...cb);G.f('B',...cs);G.f('C',...cg);G.f('Y',c.clientWidth<700?.1:.0);G.f('bl',bl);G.g.clearColor(0,0,0,0);G.draw()});
 setTimeout(()=>kick(4,0,2),900)}
let st;c.addEventListener('pointerdown',e=>{st=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);s.hold=true;s.tx=s.x;s.tz=s.z;kick(0,0,3.5);go&&go()});c.addEventListener('pointermove',e=>{if(!s.hold)return;s.tx=clamp((e.clientX-st[0])/260,-.7,.7);s.tz=clamp((st[1]-e.clientY)/320,-.5,.5);if(s.k===2){s.tx*=.4;s.tz*=.4}});
const up=e=>{if(!s.hold)return;s.hold=false;if(Math.abs(s.tx)<.04){const p=K.pos(e,c);kick((p.x>.5?-1:1)*3.4,1.5,2)}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>s.hold=false);
$('#shake').onclick=()=>{kick(6.5*(Math.random()>.5?1:-1),2,2.5);go&&go()};$('#fv').oninput=e=>{s.k=+e.target.value;$('#fo').textContent=['말랑','탱글','단단'][s.k];kick(4,1,2)};

/* 맛 다이얼 */
let turn=0;$('#ring').innerHTML=F.map((f,i)=>{const a=i*45;return`<button data-i="${i}" aria-label="${f[0]}" style="transform:rotate(${a}deg) translateY(-240%)">${pud(f)}</button>`}).join('');
function pick(i,d){const n=F.length;let k=((i-cur)%n+n)%n;if(k>n/2)k-=n;turn-=(d??k)*45;cur=(i+n)%n;const f=F[cur],r=document.documentElement.style;r.setProperty('--bg',f[5]);r.setProperty('--p1',f[3]);r.setProperty('--p2',f[4]);$('#ring').style.transform=`rotate(${turn}deg)`;$$('#ring button').forEach((b,j)=>b.setAttribute('aria-pressed',j===cur));$('#fn').textContent=f[0];$('#fd').textContent=f[1];$('#fp').textContent=won(f[2]);kick(3,0,1.5);go&&go()}
$('#ring').onclick=e=>{const b=e.target.closest('button');b&&pick(+b.dataset.i)};$('#nx').onclick=()=>pick(cur+1,1);$('#pv').onclick=()=>pick(cur-1,-1);pick(0);

/* 상자 */
let N=4,B=[0,2];$('#pick').innerHTML=F.map((f,i)=>`<button data-i="${i}"><i style="background:${f[3]}"></i>${f[0]}</button>`).join('');
function box(){B=B.slice(0,N);$('#tray').className='tray'+(N===6?' six':'');$('#tray').innerHTML=Array.from({length:N},(_,i)=>B[i]==null?'<button disabled>빈칸</button>':`<button data-i="${i}" aria-label="${F[B[i]][0]} 꺼내기">${pud(F[B[i]])}</button>`).join('');$$('#bs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===N));const t=B.reduce((a,i)=>a+F[i][2],0);$('#bsum').textContent=B.length===N?`다 찼어요. ${won(t)}`:`${N-B.length}칸 남았어요. 지금 ${won(t)}`}
$('#bs').onclick=e=>{const b=e.target.closest('button');if(b){N=+b.dataset.n;box()}};$('#pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(B.length<N){B.push(+b.dataset.i);box()}else $('#bsum').textContent='상자가 다 찼어요. 하나 꺼내고 담아 주세요.'};$('#tray').onclick=e=>{const b=e.target.closest('button[data-i]');if(b){B.splice(+b.dataset.i,1);box()}};box();
K.form($('#bf'),f=>B.length<N?`${N-B.length}칸을 더 채워 주세요.`:`${f.get('n')} 님, 상자 예약 화면까지 확인했어요. 샘플이라 접수되지는 않아요.`);

/* 따라다니는 푸딩 */
const bud=$('#bud'),say=$('#bsay');let off=false,at='';const poke=()=>{const b=$('#bb');b.classList.remove('go');void b.offsetWidth;b.classList.add('go')};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;bud.hidden=e.target.matches('.hero,.box')&&(innerWidth<861||e.target.matches('.hero'));const t=e.target.dataset.say;if(t!==at){at=t;say.textContent=t;poke()}}),{rootMargin:'-45% 0px -45% 0px'});$$('[data-say]').forEach(e=>io.observe(e));
const OW=['앗.','거기 배예요.','숟가락 내려놔요.','간지러워요.'];let ow=0;$('#bb').onclick=()=>{say.hidden=$('#bx').hidden=false;say.textContent=OW[ow++%4];poke()};$('#bx').onclick=()=>say.hidden=$('#bx').hidden=true;
addEventListener('pointermove',e=>{const r=$('#bb').getBoundingClientRect(),a=Math.atan2(e.clientY-r.top-40,e.clientX-r.left-39);$('#eye').style.transform=`translate(${Math.cos(a)*3.5}px,${Math.sin(a)*3}px)`},{passive:true})}
