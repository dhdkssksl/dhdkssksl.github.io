/* 물비늘: 조각마다 결의 방향을 다르게 두고, 보는 각도(M)에 따라 빛깔이 바뀌게 합니다. mode 0 첫 화면, 1 둥근 문양, 2~6 물건 */
{const {$,$$,clamp,mix,won}=K;
const FR=`uniform vec2 R,M;uniform float t,N,Y,W,md;uniform vec3 C;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float px;
/* 자개 한 조각의 빛깔 */
vec3 nac(vec2 p,float id){float a=h(vec2(id,id*1.7+3.))*6.283;vec2 d=vec2(cos(a),sin(a)),q=mat2(d.x,-d.y,d.y,d.x)*p;float w=ns(q*vec2(6.,22.)+id*9.)*.55+ns(q*vec2(18.,60.)+id)*.22;float ph=dot(M,d)*1.25+w*1.1+h(vec2(id+2.,id))*.7+p.x*.35;vec3 k=.5+.5*cos(6.283*(ph*vec3(1.,1.04,1.1)+vec3(.02,.36,.63)));k=mix(k,vec3(dot(k,vec3(.33))),.22);float s=.5+.5*cos(6.283*(dot(M,d.yx)*.9+h(vec2(id,7.))+w*.5));return (k*.72+.36)*(.42+.72*s)+pow(s,9.)*.38;}
void put(inout vec3 c,inout float hh,vec2 p,float d,float id){float m=smoothstep(px,-px,d);c=mix(c,nac(p,id),m);hh=max(hh,m);}
float ves(vec2 p,float l,float w){p=abs(p);float b=(l*l-w*w)/(2.*w);return (p.y-l)*b>p.x*l?length(p-vec2(0.,l)):length(p-vec2(-b,0.))-(b+w);}
void flower(inout vec3 c,inout float hh,vec2 p,float s){float r=length(p)/s,a=atan(p.y,p.x);
 for(float i=0.;i<Y;i++){float n=N+(mod(i,2.)>.5?N:0.);n=min(n,20.);float of=mod(i,2.)*.5;float sg=6.2832/n,k=floor(a/sg+of),f=(fract(a/sg+of)-.5)*sg;float r0=.2+i*.19,l=.115+.012*i,w=(.032+.075*W)*(i<.5?1.25:1.)*(8./n+.3);vec2 q=vec2(sin(f)*r,cos(f)*r-r0);float dd=ves(q,l,min(w,l*.92))*s;float line=abs(q.x)*s-.0022;put(c,hh,p,max(dd,-line),k+i*37.+n);
  vec2 q2=vec2(sin(f)*r,cos(f)*r-(r0+l+.03));put(c,hh,p,(length(q2)-.011)*s,k+i*51.+9.);}
 put(c,hh,p,(length(p)/s-.045)*s,3.);float cg=6.2832/N,cf=(fract(a/cg)-.5)*cg;put(c,hh,p,(length(vec2(sin(cf)*r,cos(cf)*r-.074))-.014)*s,floor(a/cg)+90.);}
void ring(inout vec3 c,inout float hh,vec2 p,float r0,float n){float r=length(p),a=atan(p.y,p.x),sg=6.2832/n,k=floor(a/sg+r*3.),f=fract(a/sg+r*3.);float d=max(abs(r-r0)-.011,(.5-abs(f-.5)<.09)?.001:-.01);put(c,hh,p,d,k);d=abs(r-r0-.024)-.0022;float m=floor(a*9.);put(c,hh,p,d,m+400.);put(c,hh,p,abs(r-r0+.024)-.0022,m+500.);}
void wave(inout vec3 c,inout float hh,vec2 p,float s){vec2 q=p/s;float row=floor(q.y*2.);for(float j=1.;j>=0.;j--){float y=row+j;vec2 g=vec2(q.x+mod(y,2.)*.5,q.y);float cx=floor(g.x)+.5;vec2 e=vec2(g.x-cx,g.y-y*.5+.5);float r=length(e);if(e.y<0.||r>.52)continue;hh=0.;c=C*.5;float band=floor(r*8.);float f=abs(fract(r*8.)-.5);float an=atan(e.y,e.x);float seg=floor(an*(band*2.2+1.));if(band>0.)put(c,hh,p,(f-.19)*s/8.,cx*13.+y*7.+band*3.+seg*17.);}}
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){float mn=min(R.x,R.y);vec2 p=(v-.5)*R/mn;px=1.1/mn;vec3 c=C;float hh=0.;float A=1.,sh=0.;vec2 lp=p;float as=R.x/R.y;
 if(md<.5){float mb=step(as,1.);vec2 o=mb>.5?vec2(.0,.03):vec2(as*.5-.5,.1);float s=mb>.5?.5:.5;float lv=-.27*(mb>.5?2.15:1.)+ns(vec2(p.x*1.3,2.))*.12;flower(c,hh,p-o,s);ring(c,hh,p-o,s*.96,64.);float du=h(floor(p*150.));if(hh<.01&&du>.988){vec2 f=fract(p*150.)-.5;put(c,hh,p,(length(f)-.3)/150.,du*900.);}if(p.y<lv){vec3 c2=C;float h2=0.;wave(c2,h2,p,.17);c=c2;hh=h2;}}
 else if(md<1.5){flower(c,hh,p,.86);ring(c,hh,p,.455,72.);}
 else{float d;if(md<2.5){d=min(length(p-vec2(0,.09))-.33,rb(p-vec2(0,-.36),vec2(.045,.13),.045));lp=p-vec2(0,.09);flower(c,hh,lp,.58);ring(c,hh,lp,.29,48.);if(p.y<-.27)hh=0.,c=C;}
  else if(md<3.5){d=rb(p,vec2(.62,.36),.03);vec2 q=p;flower(c,hh,q,.6);float b=rb(p,vec2(.57,.31),.01);float al=abs(p.x)/.57>abs(p.y)/.31?p.y:p.x;put(c,hh,p,max(abs(b)-.009,.0022-abs(fract(al*22.)-.5)/22.),floor(al*22.)+77.);vec2 k=vec2(abs(p.x)-.47,abs(p.y)-.2);flower(c,hh,k,.16);}
  else if(md<4.5){d=rb(p,vec2(.4,.24),.025);wave(c,hh,p+vec2(0.,.4),.13);if(p.y>.03){c=C;hh=0.;}flower(c,hh,p-vec2(.17,.09),.24);}
  else if(md<5.5){d=rb(p,vec2(.13,.42),.13);vec2 q=vec2(p.x,mod(p.y+.14,.28)-.14);flower(c,hh,q,.22);}
  else{d=length(p)-.36;flower(c,hh,p,.56);ring(c,hh,p,.31,54.);}
  A=smoothstep(px,-px,d);sh=smoothstep(.12,-.06,d+ .0)*(1.-A);vec2 e=vec2(.004,0);float bev=smoothstep(-.022,0.,d);c+=bev*(.10+.25*smoothstep(-.3,.6,dot(normalize(p+1e-4),normalize(vec2(-.6,.8)))))*A;}
 float gx=dot(p,normalize(vec2(.8,-.5)))+M.x*.5-M.y*.35;float gl=exp(-pow(gx*2.6,2.))*.17+exp(-pow((gx-.62)*7.,2.))*.09;gl*=.8+.3*ns(p*3.);vec3 lac=c+(C*1.6+vec3(.10,.10,.11))*gl*(1.-hh*.4);c=lac;
 if(md>1.5){vec3 B=vec3(.165,.09,.102)*(1.15-.5*length(p));B*=1.-.75*smoothstep(.16,-.02,0.)*0.;float s2=sh;B*=1.-.6*s2;c=mix(B,c,A);}
 o=vec4(pow(max(c,0.),vec3(.92)),1.);}`;
const LAC=[['먹빛','#0c0709'],['주칠','#7c1213'],['밤빛','#35170e']],S={n:8,y:3,w:.55,l:0,mx:0,my:0,tx:.2,ty:.1,moved:0},rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255));
const put=(G,c,md,t)=>{G.f('R',c.width,c.height);G.f('M',S.mx,S.my);G.f('t',t);G.f('N',S.n);G.f('Y',S.y);G.f('W',S.w);G.f('md',md);G.f('C',...rgb(LAC[S.l][1]));G.draw()};
addEventListener('pointermove',e=>{S.moved=1;S.tx=e.clientX/innerWidth*2-1;S.ty=1-e.clientY/innerHeight*2},{passive:true});
addEventListener('scroll',()=>{if(S.moved!==1)S.ty=Math.sin(scrollY/260)*.8},{passive:true});
let lt=0;const step=(t)=>{if(t===lt)return;const dt=Math.min(.05,t-lt);lt=t;if(!S.moved&&!K.rm){S.tx=Math.sin(t*.5)*.8;S.ty=Math.cos(t*.37)*.5}const k=K.rm?1:1-Math.exp(-dt*5);S.mx=mix(S.mx,S.tx,k);S.my=mix(S.my,S.ty,k)};
const gos=[];for(const [id,md] of [['#sea',0],['#med',1]]){const c=$(id),G=K.gl(c,FR);if(G)gos.push(K.loop(c,t=>{step(t);K.size(c,1.6,1.3);put(G,c,md,t)}));else c.style.background=LAC[0][1]}
const P=[[2,'손거울','뒷면에 문양을 얹은 손거울. 거울 지름 12cm.',138000],[3,'보석함','안쪽은 비단. 가로 24cm, 두 단.',420000],[4,'명함갑','스무 장이 들어가는 얇은 갑.',96000],[5,'수저집','수저 한 벌이 들어가요.',118000],[6,'잔받침 넷','지름 10cm, 네 장 한 묶음.',152000]];
$('#gl').innerHTML=P.map(p=>`<article><canvas data-m="${p[0]}" role="img" aria-label="내 문양을 얹은 ${p[1]}"></canvas><h3>${p[1]}</h3><p>${p[2]}</p><div class="r"><b>${won(p[3])}</b><button data-i="${p[0]}" aria-label="${p[1]} 담기">담기</button></div></article>`).join('');
/* 물건 그림은 화면 하나로 차례대로 그려 옮깁니다 */
{const o=document.createElement('canvas'),G=K.gl(o,FR,{preserveDrawingBuffer:true});if(G){let i=0;const cs=$$('#gl canvas'),x=cs.map(c=>c.getContext('2d')),vis=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target)),{rootMargin:'100px'});cs.forEach(c=>io.observe(c));
 gos.push(K.loop($('#gl'),t=>{step(t);const L=cs.map((c,j)=>j).filter(j=>vis.has(cs[j]));for(const j of K.rm?cs.map((_,j)=>j):L.length?[L[i++%L.length]]:[]){const c=cs[j];K.size(c,1.6,1.3);if(o.width!==c.width||o.height!==c.height){o.width=c.width;o.height=c.height}put(G,o,+c.dataset.m,t);x[j].drawImage(o,0,0)}}))}}
$('#lac').innerHTML=LAC.map((l,i)=>`<button data-i="${i}">${l[0]}</button>`).join('');const desc=()=>`꽃잎 ${S.n}장, ${S.y}겹, ${LAC[S.l][0]}`;
function ui(){S.n=+$('#nv').value;S.y=+$('#lv').value;S.w=$('#wv').value/100;$('#no').textContent=S.n+'장';$('#lo').textContent=S.y+'겹';$('#wo').textContent=S.w<.34?'오므림':S.w<.7?'반쯤':'활짝';$$('#lac button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.l));gos.forEach(g=>g())}
['#nv','#lv','#wv'].forEach(i=>$(i).oninput=ui);$('#lac').onclick=e=>{const b=e.target.closest('button');if(b){S.l=+b.dataset.i;ui()}};$('#gl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=P.find(q=>q[0]===+b.dataset.i);C.add({id:'n'+p[0],n:p[1],o:desc(),p:p[3]})};ui()}
