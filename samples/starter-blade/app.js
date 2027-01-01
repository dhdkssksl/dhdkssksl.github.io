const {$,$$,clamp,mix,won}=K;
/* ── 첫 화면: 칼날 하나를 통째로 그리는 셰이더 ── */
const bl=$('#bl'),sp=$('#sp'),sx=sp.getContext('2d'),ht=$('#ht');let heat=+ht.value,hot=heat,hits=Array.from({length:10},()=>[9,9,-99]),hi=0,mx=.5,my=.5,P=[];
const G=K.gl(bl,`uniform vec2 r;uniform float t,h,m;uniform vec2 p;uniform vec3 q[10];
float H(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
float N(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 a){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*N(a);a=a*2.03+7.1;k*=.5;}return s;}
float top(float x){return .2-.02*x-smoothstep(.55,1.62,x)*.2;}
float bot(float x){float e=smoothstep(.1,1.62,x);return -.24+e*e*.235;}
float D(vec2 a){float b=max(a.y-top(a.x),bot(a.x)-a.y);b=max(b,a.x-1.6);b=max(b,-1.02-a.x);float tg=max(abs(a.y-.1)-mix(.045,.075,smoothstep(-1.9,-1.,a.x)),max(-2.3-a.x,a.x+.98));return min(b,tg);}
vec3 glow(float k){float a=clamp((k-480.)/640.,0.,1.);return vec3(smoothstep(0.,.45,a)*1.5,smoothstep(.22,1.,a)*1.02,smoothstep(.68,1.15,a)*.8)*(.25+a*1.25);}
vec3 temper(float k){vec3 s=vec3(.62,.66,.69);s=mix(s,vec3(.86,.68,.33),smoothstep(170.,225.,k));s=mix(s,vec3(.52,.26,.3),smoothstep(230.,262.,k));s=mix(s,vec3(.42,.24,.58),smoothstep(262.,285.,k));s=mix(s,vec3(.16,.32,.72),smoothstep(288.,318.,k));s=mix(s,vec3(.34,.42,.48),smoothstep(330.,420.,k));return mix(s,vec3(.16,.15,.15),smoothstep(430.,620.,k));}
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/r.y;float z=m>.5?2.55:1.62/min(1.,r.x/r.y*.62);u*=m>.5?vec2(z):vec2(1.)*z;
 float an=m>.5?1.02:.13;u-=m>.5?vec2(.05,-.1):vec2(.12,-.1);vec2 a=mat2(cos(an),-sin(an),sin(an),cos(an))*u;a*=m>.5?1.55:1.;
 float d=D(a);vec3 c;vec2 uo=u;
 float amb=F(u*1.6+vec2(t*.03,0.));vec3 gl=glow(h);
 /* 배경: 그을린 벽과 불빛 */
 c=mix(vec3(.052,.057,.064),vec3(.085,.09,.1),amb)*(1.+.35*u.y);c+=gl*(.16*exp(-max(d,0.)*2.1)+.05*exp(-max(d,0.)*.7))*(.75+.4*amb);
 /* 뒤쪽 화덕: 초점이 나간 숯불 */
 for(int i=0;i<22;i++){float f=float(i),x=H(vec2(f,1.)),y=H(vec2(f,2.)),z=H(vec2(f,3.));vec2 w=uo-(m>.5?vec2(-.9+x*1.7,-1.05+y*.5):vec2(-1.75+x*1.5,-.62+y*y*.42));float R=.035+z*.075,l=length(w);float fk=.55+.45*sin(t*(1.+z*2.)+f*7.);c+=vec3(1.,.3+.18*z,.07)*(smoothstep(R,R*.82,l)*.2+smoothstep(R*.16,0.,abs(l-R*.86))*.09+exp(-l*l*14.)*.05)*fk;}
 /* 모루 */
 {vec2 w=uo-(m>.5?vec2(.0,-.52):vec2(.35,-.33));float tp=w.y,hx=mix(.72,.46,smoothstep(0.,-.34,w.y));float an=max(tp,abs(w.x-.05)-hx);float hr=max(max(w.y,-w.y-.17*smoothstep(-1.45,-.6,w.x)),max(-1.42-w.x,w.x+.5));an=min(an,hr);float am=smoothstep(.006,-.004,an);float n1=F(w*7.),n2=N(w*vec2(40.,160.));vec3 st=vec3(.02,.022,.026)*(.7+.7*n1+.25*n2);float ed=smoothstep(.05,.0,-w.y)*(.55+.45*smoothstep(.006,.0,abs(w.y+.05)));st+=vec3(.16,.175,.19)*ed*(.5+.6*n2);st+=gl*(.34*exp(-max(d,0.)*4.5)+.1*exp(-max(d,0.)*1.4))*(.55+.5*n1+ed*1.3);st*=mix(1.,.35,smoothstep(.0,-.55,w.y));c=mix(c,st,am);}
 float sh=D(a+vec2(.03,.09));c*=mix(1.,.45,smoothstep(.1,-.02,sh)*(1.-smoothstep(500.,800.,h)));
 if(d<.012){
  float e=a.y-bot(a.x);float bev=smoothstep(.1,.085,e)*step(-1.,a.x);
  vec2 w=a;w.y+=.045*F(a*3.1)+.02*sin(a.x*5.);float ln=sin((w.y*1.2+.1*F(a*vec2(2.2,5.)))*190.+6.*F(a*6.));float pt=smoothstep(-.3,.6,ln);
  float br=N(vec2(a.x*4.,a.y*380.))*.5+N(vec2(a.x*9.,a.y*900.))*.5;
  float dn=0.;float fl=0.;for(int i=0;i<10;i++){vec2 o=a-q[i].xy;float l=length(o*vec2(1.,1.25)),ag=t-q[i].z;dn+=(smoothstep(.13,.02,l)-.5*smoothstep(.17,.12,l)*smoothstep(.08,.12,l))*step(0.,ag)*.55;fl+=exp(-l*l*90.)*exp(-ag*3.5)*step(0.,ag);}
  float h1=(a.x*.55+a.y*1.3-(p.x*2.6-1.3)+dn*.5)*1.7,h2=(a.y-.08+dn*.12-(p.y-.5)*.3)*11.;float hl=exp(-h1*h1)*.8+exp(-h2*h2)*.35;
  float lc=h*(1.-.16*smoothstep(.5,1.6,a.x)-.34*smoothstep(-.95,-1.6,a.x)-.06*bev)+(F(a*2.2+t*.04)-.5)*34.-70.*smoothstep(.085,.0,a.y-bot(a.x))*smoothstep(500.,800.,h)*.0+150.*exp(-pow((a.x-.28)*1.15,2.)-pow((a.y-.02)*5.,2.))*smoothstep(500.,850.,h)-95.*smoothstep(-.05,0.,d+.02)*smoothstep(500.,850.,h)*smoothstep(300.,700.,h);
  vec3 s=temper(lc);float tone=.32+.36*br*.6+hl;s*=mix(tone,tone*.66+.05,pt*(1.-bev)*.85);s=mix(s,s*1.25+.16*hl,bev);s+=bev*.1*(1.-smoothstep(400.,600.,lc));
  s*=1.-.22*dn;vec3 g=glow(lc+fl*260.);float cr=F(a*vec2(26.,60.)+3.);float sc=smoothstep(.56,.74,cr)*.16*smoothstep(560.,760.,h)*(1.-smoothstep(1000.,1120.,h));g*=1.-.62*sc;g*=.97+.05*pt;g*=.95+.07*N(a*vec2(90.,300.));g+=glow(lc+90.)*.16*smoothstep(.1,.0,abs(a.y-.03+.05*a.x));s=s*(1.-smoothstep(560.,900.,lc)*.8)+g*(1.-.25*dn);s+=fl*vec3(1.,.72,.35)*smoothstep(550.,800.,h);
  float rim=smoothstep(-.014,0.,d);s+=rim*(.14+gl*.3);
  c=mix(s,c,smoothstep(-.004,.004,d));}
 c*=1.-.3*dot(v-.5,v-.5)*2.;c=c/(1.+max(max(c.r,c.g),c.b)*.28)*1.18;c+=(H(gl_FragCoord.xy+t)-.5)*.014;o=vec4(pow(max(c,0.),vec3(.86)),1.);}`);
const SAY=[[150,'차가운 쇠예요'],[250,'지푸라기색. 단단함이 자리 잡아요'],[300,'보라색. 질기게 바뀌는 중이에요'],[400,'파란색. 용수철에 쓰는 온도예요'],[560,'색이 사라졌어요. 곧 붉어져요'],[760,'어두운 빨강. 아직 일러요'],[1010,'주황색. 지금 두드리세요'],[2000,'너무 뜨거워요. 쇠가 타기 시작해요']];
const lab=s=>{$('#hn').textContent=s||SAY.find(x=>heat<x[0])[1];$('#hv').textContent=Math.round(heat)+'도'};ht.oninput=()=>{heat=+ht.value;lab()};lab();
const isM=()=>bl.clientWidth<860,toB=(px,py)=>{const w=bl.clientWidth,h=bl.clientHeight,m=isM(),z=m?2.55:1.62/Math.min(1,w/h*.62);let x=(px-w/2)/h*z-(m?.05:.12),y=-(py-h/2)/h*z+.1;const n=m?1.02:.13,k=m?1.55:1;return[(Math.cos(n)*x+Math.sin(n)*y)*k,(-Math.sin(n)*x+Math.cos(n)*y)*k]};
let T0=0;const strike=(px,py)=>{const[a,b]=toB(px,py),top=.2-.02*a-clamp((a-.55)/1.07)*.2;if(a<-1||a>1.5||b>top+.06||b<-.34){return}hits[hi++%10]=[a,b,T0];const k=clamp((heat-420)/500);if(heat<640)lab('차가우면 안 늘어나요. 온도를 올려 보세요');else if(heat<1010)lab('쨍! 잘 늘어나요');const n=K.rm?0:Math.round(14+k*90);for(let i=0;i<n;i++){const q=-Math.PI/2+(Math.random()-.5)*2.9,s=(180+Math.random()*760)*(.4+k*.8);P.push({x:px,y:py,vx:Math.cos(q)*s,vy:Math.sin(q)*s*.8,l:.35+Math.random()*.9,a:0,w:.8+Math.random()*1.8})}bl.style.transform=K.rm?'':'translateY(5px)';setTimeout(()=>bl.style.transform='',60)};
bl.onclick=e=>{const r=bl.getBoundingClientRect();strike(e.clientX-r.left,e.clientY-r.top)};bl.onpointermove=e=>{const p=K.pos(e,bl);mx=p.x;my=p.y};
let au=1.2;K.loop(bl,(t,d)=>{T0=t;hot=mix(hot,heat,1-Math.exp(-d*5));K.size(bl,1.5);if(G){const{f,g}=G;f('r',bl.width,bl.height);f('t',t);f('h',K.rm?heat:hot);f('m',isM()?1:0);f('p',mx,1-my);g.uniform3fv(G.u('q'),new Float32Array(hits.flat()));G.draw()}
 if(!K.rm&&hi<2&&(au-=d)<0){au=1.1;const m=isM();strike(bl.clientWidth*(m?.5:.52+hi*.1),bl.clientHeight*(m?.52:.52-hi*.02))}
 K.size(sp,1.5);const q=sp.width/sp.clientWidth;sx.setTransform(q,0,0,q,0,0);sx.clearRect(0,0,sp.clientWidth,sp.clientHeight);sx.globalCompositeOperation='lighter';P=P.filter(p=>(p.a+=d)<p.l);for(const p of P){p.vy+=900*d;p.vx*=1-d*.8;const ox=p.x,oy=p.y;p.x+=p.vx*d;p.y+=p.vy*d;const k=1-p.a/p.l;sx.strokeStyle=`rgba(255,${120+k*120|0},${k*k*150|0},${k})`;sx.lineWidth=p.w;sx.beginPath();sx.moveTo(ox-p.vx*.012,oy-p.vy*.012);sx.lineTo(p.x,p.y);sx.stroke()}});
/* ── 칼 네 자루 ── */
const KN=[['부엌칼','무, 고기, 김치까지 하루 종일 쓰는 칼','날 21cm · 185g',240000,'M0 0H520Q610 6 668 62Q560 104 380 108H0Z',108],['과도','사과 껍질이 끊기지 않아요','날 12cm · 70g',110000,'M0 14H270Q330 20 366 52Q300 74 200 76H0Z',76],['회칼','한 번에 당겨 써는 긴 날','날 27cm · 160g',310000,'M0 10H690Q800 14 850 48Q760 72 560 74H0Z',74],['빵칼','바닥까지 눌리지 않고 썰려요','날 24cm · 150g',180000,'M0 8H640Q730 12 752 44'+Array.from({length:20},(_,i)=>`q-9 30 -37.6 ${i<19?'0':'26'}`).join('').slice(0,-0||undefined)+'L0 74Z',80]];
$('#kl').innerHTML=KN.map((k,i)=>`<li><img src="img/knife${i}.webp" alt="${k[0]}" width="1402" height="${[188,147,145,153][i]}" loading="lazy"><div><h3>${k[0]}</h3><p>${k[1]}<br>${k[2]}</p><b>${won(k[3])}</b></div></li>`).join('');
/* ── 날 각도 ── */
const ar=$('#ar'),AD=[[12,'종이처럼 얇게 썰려요. 대신 뼈에 닿으면 이가 나가요.'],[17,'회와 채소에 좋아요. 한 달에 한 번 갈아 주세요.'],[22,'집에서 쓰기 가장 편해요. 두세 달은 그대로 써요.'],[99,'뼈를 토막 내도 버텨요. 토마토는 조금 눌려요.']];
const ang=()=>{const a=+ar.value;$('#av').textContent=a+'도';$('#ad').textContent=AD.find(x=>a<x[0])[1];const s=clamp(1.18-a/30,.1,1),l=clamp((a-5)/24,.1,1);$('#ab').innerHTML=[['날카로움',s],['오래감',l]].map(x=>`<div><dt>${x[0]}</dt><dd><i style="transform:scaleX(${x[1].toFixed(2)})"></i></dd></div>`).join('');
 const tx=280,ty=560,w=Math.tan(a*Math.PI/180),h=250,hw=w*h,bw=Math.min(hw,118),yy=ty-bw/w,L=`M${tx} ${ty}L${tx-bw} ${yy}L${tx-bw-14} 20H${tx+bw+14}L${tx+bw} ${yy}Z`,R=150;
 $('#ax').innerHTML=`<defs><linearGradient id="sg"><stop offset="0" stop-color="#8f989d"/><stop offset=".5" stop-color="#dfe4e6"/><stop offset="1" stop-color="#59636a"/></linearGradient><clipPath id="xc"><path d="${L}"/></clipPath></defs><path d="${L}" fill="url(#sg)"/><g clip-path="url(#xc)" stroke="#1d2125" stroke-width="3" opacity=".45" fill="none">${Array.from({length:13},(_,i)=>{const o=(i-6)*20;return`<path d="M${tx+o} 0C${tx+o+12} 120 ${tx+o*.9-12} 220 ${tx+o*.7} 330S${tx+o*.3} 480 ${tx} 575"/>`}).join('')}</g><path d="M${tx} ${ty}V${ty-R-60}M${tx} ${ty}L${tx+Math.sin(a*Math.PI/180)*(R+60)} ${ty-Math.cos(a*Math.PI/180)*(R+60)}" stroke="#ff7a2b" stroke-width="3"/><path d="M${tx} ${ty-R}A${R} ${R} 0 0 1 ${tx+Math.sin(a*Math.PI/180)*R} ${ty-Math.cos(a*Math.PI/180)*R}" stroke="#ff7a2b" stroke-width="5" fill="none"/><path d="M40 ${ty+3}H520" stroke="#e9ebec" stroke-width="2"/><text x="${tx+bw+40}" y="${ty-40}" fill="#ff9a4d" font-size="44" class="hf">${a}°</text>`};ar.oninput=ang;ang();
/* ── 칼 갈기 ── */
const GR=[['무뎌요','토마토가 눌려요',12000,1],['이가 나갔어요','작은 홈이 보여요',22000,0],['녹이 슬었어요','날과 몸에 다 슬었어요',28000,0]];GR.forEach((g,i)=>{const d=document.createElement('div');d.innerHTML=`<span><b>${g[0]}</b><small>${g[1]} · ${won(g[2])}</small></span><span class="qty"><button type="button" aria-label="${g[0]} 빼기">−</button><output>${g[3]}</output><button type="button" aria-label="${g[0]} 더하기">+</button></span>`;$('#gr').append(d);const[a,b]=$$('button',d),s=n=>{g[3]=clamp(g[3]+n,0,20);$('output',d).textContent=g[3];sum()};a.onclick=()=>s(-1);b.onclick=()=>s(1)});
const sum=()=>$('#gt').textContent=won(GR.reduce((s,g)=>s+g[2]*g[3],0));sum();
K.form($('.bk form'),f=>{const n=GR.reduce((s,g)=>s+g[3],0);return n?`${f.get('n')}님, 칼 ${n}자루 접수했어요. 보낼 주소를 문자로 알려 드릴게요. (샘플이라 실제로 접수되지는 않아요)`:'칼을 한 자루 이상 골라 주세요.'});
