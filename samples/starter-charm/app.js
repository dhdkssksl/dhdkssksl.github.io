/* 부적: 2D 종이(먹, 주사)를 그린 뒤 셰이더로 흔들고 태웁니다. */
const{$,$$,clamp,mix,won}=K,TAU=Math.PI*2,PW=640,PH=992;
const KIND=[['재물','돈이 새는 구멍을 막아요.',50000],['시험','아는 것만 나오라고 써요.',40000],['잠','가위눌리는 밤에 베개 밑에 넣어요.',40000],['이별','그 사람 꿈을 그만 꾸게 해요.',60000]];
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const paper=(g,sd=3)=>{const r=rnd(sd*97+1);const q=g.createLinearGradient(0,0,PW,PH);q.addColorStop(0,'#eec65a');q.addColorStop(.5,'#e6b640');q.addColorStop(1,'#d9a233');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=q;g.fillRect(0,0,PW,PH);for(let i=0;i<900;i++){g.strokeStyle=r()>.5?'#fff0b455':'#8a5a1040';g.lineWidth=.4+r()*1.2;const x=r()*PW,y=r()*PH,a=r()*TAU,l=10+r()*46;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*9,y+Math.sin(a)*l*.5+r()*9,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}for(let i=0;i<26;i++){const x=r()*PW,y=r()*PH,R=20+r()*90,z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'#9a641022');z.addColorStop(1,'#9a641000');g.fillStyle=z;g.fillRect(x-R,y-R,R*2,R*2)}};
/* 붓: 털 여러 가닥이 조금씩 다르게 묻습니다 */
const HAIR=Array.from({length:30},(_,i)=>{const r=rnd(i*131+7);r();return[(r()-.5),.35+r()*.65,r()]});
const brush=(g,a,b,w0,w1,dry=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<.3)return;const nx=-dy/L,ny=dx/L;g.lineCap='round';g.strokeStyle='#a8120c';for(const[o,al,k]of HAIR){if(k<dry*.8&&Math.sin(a[0]*.07+k*40)>-.2)continue;g.globalAlpha=al*.6;g.lineWidth=(w0+w1)/2*.13;g.beginPath();g.moveTo(a[0]+nx*o*w0,a[1]+ny*o*w0);g.lineTo(b[0]+nx*o*w1,b[1]+ny*o*w1);g.stroke()}g.globalAlpha=.55;g.lineWidth=(w0+w1)/2*.62;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.globalAlpha=1};
/* 부적 획: 점 목록. 네 가지는 조각을 다르게 쌓습니다 */
const arc=(x,y,rx,ry,a,b,n=26)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]}),ln=(...p)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let k=0;k<=10;k++)o.push([mix(p[i][0],p[i+1][0],k/10),mix(p[i][1],p[i+1][1],k/10)]);return o},spi=(x,y,r,t,d=1)=>Array.from({length:60},(_,i)=>{const u=i/59;return[x+Math.cos(u*TAU*t*d)*r*(1-u*.88),y+Math.sin(u*TAU*t*d)*r*(1-u*.88)]});
const TP=[ln([150,120],[490,112]),ln([236,70],[226,180]),ln([404,66],[412,182]),ln([190,188],[452,182]),ln([320,60],[320,250])],frame_=[ln([70,40],[66,950]),ln([572,44],[576,948])];
const GL=[
 [...TP,arc(320,360,150,96,-2.9,2.9),spi(250,360,56,2.4),spi(392,360,56,2.4,-1),ln([320,470],[320,620]),ln([170,520],[470,514]),ln([190,590],[450,584]),arc(320,700,128,80,.2,6),ln([200,800],[440,800]),ln([220,800],[180,920]),ln([420,800],[462,920])],
 [...TP,ln([320,260],[320,900]),ln([150,300],[490,292]),arc(232,410,70,70,-3,2.6),arc(408,410,70,70,.5,-5.1),ln([140,520],[500,512]),arc(320,620,170,60,Math.PI,0),spi(216,720,62,2.3),spi(424,720,62,2.3,-1),ln([180,830],[460,824])],
 [...TP,arc(320,400,190,120,Math.PI*1.05,Math.PI*1.95),arc(320,370,190,120,.15,Math.PI-.15),spi(320,386,74,2.6),ln([130,540],[510,540]),arc(224,640,84,56,Math.PI,TAU),arc(416,640,84,56,Math.PI,TAU),ln([320,540],[320,900]),arc(320,800,150,70,.1,Math.PI-.1),arc(320,740,110,50,.1,Math.PI-.1)],
 [...TP,ln([200,270],[440,520]),ln([440,270],[200,520]),ln([140,560],[500,552]),ln([250,560],[230,900]),ln([390,556],[412,900]),spi(160,690,60,2.2),spi(482,690,60,2.2,-1),arc(320,640,60,60,0,TAU),ln([262,760],[380,756]),ln([258,830],[384,826])]];
const seal=(g,w)=>{g.globalAlpha=.9;g.fillStyle='#a8120c';g.fillRect(448,836,96,w.length>1?118:78);g.globalAlpha=1;g.fillStyle='#f0cf6a';g.font='64px HF,serif';g.textAlign='center';g.textBaseline='middle';[...w].forEach((c,i)=>g.fillText(c,496,870+i*52))};
const full=(g,k)=>{for(const s of[...frame_,...GL[k]])for(let i=1;i<s.length;i++){const u=i/s.length,w=s===frame_[0]||s===frame_[1]?7:22*(.72+.5*Math.sin(u*3));brush(g,s[i-1],s[i],w,w,u*.8)}seal(g,KIND[k][0])};
const pc=document.createElement('canvas');pc.width=PW;pc.height=PH;const pg=pc.getContext('2d');paper(pg);
const cv=$('#pp'),G=K.gl(cv,`uniform sampler2D P;uniform vec2 R,B;uniform vec2 S;uniform float T,F,M,Y;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec2 p=(v-.5)*vec2(R.x/R.y,1.);float w=(.5+.5*sin(T*7.+sin(T*3.)))*.04+.96;
 /* 뒤: 줄줄이 걸린 부적과 촛불 빛 */
 vec3 c=vec3(.03,.012,.008)+vec3(.11,.028,.006)*exp(-dot(p-vec2(0.,-.1),p-vec2(0.,-.1))*3.2)*w;
 for(int l=0;l<2;l++){float s=l==0?.115:.17,y0=l==0?.1:.02;vec2 q=p;q.x+=float(l)*.05;float id=floor(q.x/s),r=h(vec2(id,float(l)+3.));q.x=(fract(q.x/s)-.5)*s+sin(T*.6+id)*.004*(.5-q.y);float yb=.5-(.25+.28*r)-y0*.3;vec2 d=abs(vec2(q.x,q.y-(.5+yb)*.5))-vec2(s*.31,(.5-yb)*.5);float m=smoothstep(.006,-.006,max(d.x,d.y));float ink=smoothstep(.52,.6,n(vec2(abs(q.x)*90.,q.y*46.+id*9.)))*step(abs(q.x),s*.2);vec3 k=mix(vec3(.5,.3,.07),vec3(.3,.02,.01),ink)*(.05+.06*float(l))*(exp(-p.x*p.x*2.4)*w)*(.6+.8*smoothstep(.5,-.1,q.y));c=mix(c,k,m);}
 /* 종이 */
 vec2 q=p-vec2(M,.02+Y);float sw=(.5-q.y)*.018;q.x+=sin(T*.9+q.y*3.)*sw;vec2 u=q/S+.5;float bend=cos(T*.9+q.y*3.)*.10+sin(u.y*5.+T*.5)*.03;vec2 o2=(p-vec2(M,.02+Y)+vec2(-.02,.03))/S+.5;vec2 sd=abs(o2-.5)-.5;c*=1.-.6*smoothstep(.07,-.03,max(sd.x,sd.y*1.5))*(1.-smoothstep(0.,1.3,F));
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 a=vec2(.645,1.);float d=length((u-B)*a)+(fb(u*a*7.)-.5)*.34,e=d-F*1.75+.12;if(F<=0.)e=1.;
  float ed=min(min(u.x,1.-u.x),min(u.y,1.-u.y)*1.5)+(n(u*vec2(60.,90.))-.5)*.008;
  if(e>0.&&ed>.002){vec3 k=texture(P,u).rgb;k=k*k*vec3(1.1,.94,.7);k*=(.72+bend*1.6+.2*w)*mix(vec3(1.),vec3(1.05,.86,.6),smoothstep(.6,.0,u.y)*.5);k*=.9+.14*n(u*vec2(300.,420.));float ch=smoothstep(.16,.0,e);k*=mix(1.,.05,ch);k=mix(k,k*vec3(.55,.3,.14),smoothstep(.3,.06,e));float gl=smoothstep(.035,.0,e);k+=vec3(3.2,.75,.08)*gl*(.5+n(u*40.+T*3.))+vec3(.7,.13,.01)*smoothstep(.13,.02,e)*n(u*26.-T);c=k;}
  else if(F>0.&&e>-.1){c+=vec3(.5,.12,.02)*smoothstep(-.1,0.,e)*.5;}}
 if(F>0.&&F<1.2){vec2 fp=vec2(p.x*5.,p.y*3.2-T*1.9);float fl=fb(fp+fb(fp*2.)*.8);vec2 uu=(p-vec2(M,.02+Y))/S+.5;float d=length((uu-vec2(0.,.06)-B)*vec2(.645,1.))-F*1.75;float band=smoothstep(.34,.0,abs(d+.02))*step(uu.y,1.3)*smoothstep(-.15,.05,uu.x)*smoothstep(1.15,.95,uu.x)*smoothstep(-.1,.03,uu.y);float z=smoothstep(.45,.85,fl+band*.28)*band*(1.-smoothstep(.95,1.2,F));c+=vec3(2.6,.8,.12)*z*z+vec3(1.,.15,.01)*z*.8;}
 /* 불티 */
 if(F>0.){for(int i=0;i<26;i++){float k=float(i),t=fract(T*.28+h(vec2(k,1.)));vec2 s=vec2(M+(h(vec2(k,2.))-.5)*S.x*1.1+sin(t*9.+k)*.03,-.35+t*.95);float a=smoothstep(.0035,.0008,length(p-s))*(1.-t)*smoothstep(0.,.1,F)*(1.-smoothstep(1.3,2.,F));c+=vec3(3.,.9,.15)*a;}}
 c=c/(c+.72)*1.35;c=pow(max(c,0.),vec3(1./2.2));o=vec4(c+(h(gl_FragCoord.xy)-.5)/120.,1.);}`);
const TX=G&&G.tex(0,'P');let dirty=true,F=0,burning=false,B=[.5,.05],S=[.5,.8],off=0,auto=null,inked=false,last=null;
const lay=()=>{const w=cv.clientWidth,h=cv.clientHeight,m=w<860;S[1]=m?.56:.8;S[0]=S[1]*PW/PH;const a=w/h;if(S[0]>a*.72){S[0]=a*.72;S[1]=S[0]*PH/PW}off=m?0:-.02;OY=m?.07:0};let OY=0;
const tip=t=>$('#tip').textContent=t;
const fresh=()=>{paper(pg,1+Math.random()*50|0);dirty=true;F=0;burning=false;auto=null;inked=false;$$('#wish button').forEach(b=>b.setAttribute('aria-pressed',false));tip('종이에 붓으로 그려 보세요.')};
const uv=e=>{const r=cv.getBoundingClientRect(),p=[((e.clientX-r.left)/r.width-.5)*r.width/r.height-off,.5-(e.clientY-r.top)/r.height-.02-OY];return[p[0]/S[0]+.5,p[1]/S[1]+.5]};
const draw=(t,d)=>{if(K.size(cv,1.5)||1){}lay();
 if(auto){auto.t+=d*(K.rm?99:1);let n=Math.floor(auto.t*210);while(auto.i<n&&auto.s<auto.L.length){const s=auto.L[auto.s];if(auto.k<s.length){const u=auto.k/s.length,w=auto.s<2?7:22*(.72+.5*Math.sin(u*3));brush(pg,s[auto.k-1],s[auto.k],w,w,u*.8);auto.k++;auto.i++}else{auto.s++;auto.k=1}dirty=true}if(auto.s>=auto.L.length){seal(pg,KIND[auto.w][0]);dirty=true;auto=null}}
 if(burning){F+=K.rm?3:d*.33;if(F>1.75){burning=false;tip('다 탔어요. 뒤돌아보지 말고 가세요.');setTimeout(()=>{if(F>1.7)fresh();if(K.rm)draw(0,0)},2600)}}
 if(!G)return;if(dirty){TX.img(pc);dirty=false}G.f('R',cv.width,cv.height);G.f('B',...B);G.f('T',K.rm?1:t%600);G.f('F',F);G.g.uniform2f(G.u('S'),...S);G.f('M',off);G.f('Y',OY);G.draw()};
let pd=false;cv.addEventListener('pointerdown',e=>{if(F>0)return;const q=uv(e);if(q[0]<0||q[0]>1||q[1]<0||q[1]>1)return;cv.style.touchAction='none';pd=true;auto=null;last=[q[0]*PW,(1-q[1])*PH,18];cv.setPointerCapture(e.pointerId);inked=true});
cv.addEventListener('touchstart',e=>{const q=uv(e.touches[0]);if(F===0&&q[0]>0&&q[0]<1&&q[1]>0&&q[1]<1)e.preventDefault()},{passive:false});
cv.addEventListener('pointermove',e=>{if(!pd)return;for(const c of(e.getCoalescedEvents?.()||[e])){const q=uv(c),x=q[0]*PW,y=(1-q[1])*PH,L=Math.hypot(x-last[0],y-last[1]),w=mix(last[2],clamp(34-L*.5,9,30),.25);brush(pg,last,[x,y],last[2],w,clamp(L/50));last=[x,y,w]}dirty=true;if(K.rm)draw(0,0)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{pd=false;if(inked&&F===0)tip('다 그렸으면 태워 보세요.')});
$('#wish').innerHTML=KIND.map((k,i)=>`<button type="button" aria-pressed="false" data-i="${i}">${k[0]}</button>`).join('');
$('#wish').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w=+b.dataset.i;fresh();b.setAttribute('aria-pressed',true);auto={L:[...frame_,...GL[w]],s:0,k:1,i:0,t:0,w};inked=true;tip(KIND[w][1]);if(K.rm)draw(0,0)};
$('#burn').onclick=()=>{if(F>0)return;if(!inked)return tip('빈 종이는 태우지 않아요. 먼저 그려 주세요.');auto=null;B=[.3+Math.random()*.4,0];F=.001;burning=true;tip('타는 동안 이름을 세 번 불러 주세요.');if(K.rm)draw(0,0)};$('#new').onclick=()=>{fresh();if(K.rm)draw(0,0)};
if(G){document.fonts.load('40px HF','재물').finally(()=>{K.loop(cv,draw);if(K.rm)draw(0,0);if(!K.rm)setTimeout(()=>{if(!inked&&F===0)$('#wish button').click()},900);else $('#wish button').click();
 $$('#kl canvas').forEach((c,i)=>{c.width=PW;c.height=PH;const g=c.getContext('2d');paper(g,i+4);full(g,i)})})}else $('#pp').hidden=true;
$('#kl').innerHTML=KIND.map(k=>`<li><canvas role="img" aria-label="${k[0]} 부적"></canvas><h3>${k[0]}</h3><p>${k[1]}</p><b>${won(k[2])}</b></li>`).join('');$('#ks').innerHTML=KIND.map(k=>`<option>${k[0]}</option>`).join('');
/* 음력 */
const LU=new Intl.DateTimeFormat('en-u-ca-dangi',{month:'numeric',day:'numeric'}),lunar=d=>{const p=LU.formatToParts(d),v=t=>p.find(x=>x.type===t)?.value||'';return[parseInt(v('month')),+v('day'),/bis/.test(v('month'))]},DIR=['동쪽','남쪽','서쪽','북쪽'];
const now=new Date();let Y=now.getFullYear(),Mo=now.getMonth(),sel=null;const info=d=>{const[m,n,b]=lunar(d),r=n%10;$('#dp').textContent=`${d.getMonth()+1}월 ${d.getDate()}일은 음력 ${m}월 ${n}일이에요. `+(r===9||r===0?'손 없는 날이라 어디로 가도 괜찮아요.':`손이 ${DIR[Math.floor((r-1)/2)]}에 있어요. 그쪽으로는 짐을 옮기지 않는대요.`)};
const cal=()=>{$('#mt').textContent=`${Y}년 ${Mo+1}월`;const f=new Date(Y,Mo,1).getDay(),n=new Date(Y,Mo+1,0).getDate();$('#cg').innerHTML=['일','월','화','수','목','금','토'].map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(f)+Array.from({length:n},(_,i)=>{const d=new Date(Y,Mo,i+1,12),[m,l]=lunar(d),s=l%10===9||l%10===0;return`<button type="button" data-d="${i+1}" class="${s?'s':''}" aria-pressed="false" aria-label="${i+1}일${s?', 손 없는 날':''}">${i+1}<small>${m}.${l}</small></button>`}).join('')};
$('#cg').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#cg button').forEach(x=>x.setAttribute('aria-pressed',x===b));info(new Date(Y,Mo,+b.dataset.d,12))};$('#mp').onclick=()=>{Mo--;if(Mo<0){Mo=11;Y--}cal()};$('#mn').onclick=()=>{Mo++;if(Mo>11){Mo=0;Y++}cal()};cal();info(now);$(`#cg [data-d="${now.getDate()}"]`).setAttribute('aria-pressed',true);
K.form($('form'),f=>`‘${f.get('k')}’ 부적을 적어 두었어요. 샘플이라 실제로 접수되지 않아요.`);
