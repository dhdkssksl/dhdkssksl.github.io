/* 단면을 높이 지도로 빚습니다. 밥알과 속재료를 하나씩 눌러 찍고(높이·색·윤기), 칼로 자른 면처럼 깎은 뒤
   3D에 입힐 색·요철·윤기 지도와 2D 그림을 만듭니다. 길이 단위: 김밥 반지름 = 1 */
let sd=7;export const seed=n=>{sd=n};export const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const {abs,min,max,sqrt,sin,cos,hypot,floor,PI,atan2}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const P=new Float32Array(65536);{let s=99;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;P[i]=s/2147483647}}
export const noise=(x,y)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=i&255,b=i+1&255,c=(j&255)<<8,d=(j+1&255)<<8;return(P[a+c]*(1-u)+P[b+c]*u)*(1-v)+(P[a+d]*(1-u)+P[b+d]*u)*v};
export const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+3)*.17;
/* 찍을 때 쓰는 값: 높이, 색 셋, 윤기 */
let h=0,r=0,g=0,b=0,w=0;const col=(c,k=1)=>{r=c[0]*k;g=c[1]*k;b=c[2]*k},mix3=(a,c,t)=>{r=a[0]+(c[0]-a[0])*t;g=a[1]+(c[1]-a[1])*t;b=a[2]+(c[2]-a[2])*t};
export class Relief{
 constructor(S,k=1){this.S=S;this.k=k;this.H=new Float32Array(S*S).fill(-9);this.C=new Float32Array(S*S*3);this.W=new Float32Array(S*S)}
 stamp(cx,cy,a,hx,hy,z,f){const{S,H,C,W,k}=this,s=S/2*k,ca=cos(a),sa=sin(a),ex=abs(ca)*hx+abs(sa)*hy,ey=abs(sa)*hx+abs(ca)*hy,o=S/2,x0=max(0,floor((cx-ex)*s+o)),x1=min(S-1,(cx+ex)*s+o),y0=max(0,floor((cy-ey)*s+o)),y1=min(S-1,(cy+ey)*s+o);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const X=(i+.5-o)/s-cx,Y=(j+.5-o)/s-cy,u=(X*ca+Y*sa)/hx,v=(Y*ca-X*sa)/hy;if(u*u>1||v*v>1||!f(u,v,X+cx,Y+cy))continue;const n=j*S+i,q=h+z;if(q>H[n]){H[n]=q;C[n*3]=r;C[n*3+1]=g;C[n*3+2]=b;W[n]=w}}}
}
const box=(u,v,p=5)=>{const e=abs(u)**p+abs(v)**p;return e<1?(1-e)**.3:-1};
/* 밥알 */
const rice=(F,x,y,a,l,t,z)=>{const q=R()*9,br=.95+R()*.06,tw=R()<.35;F.stamp(x,y,a,l,t,z,(u,v,X,Y)=>{const bend=v+(u*u-.3)*.22,e=u*u*(1+.1*u)+bend*bend;if(e>=1)return 0;h=sqrt(1-e)*t*.8;const n=noise(X*34+q,Y*34);col([.985,.965,.91],br*(.955+.06*n));if(tw){const c=sm(.5,0,e);r+=c*.02;g+=c*.022;b+=c*.05}w=.55+.3*n;return 1})};
/* 결대로 썬 가닥의 끝. l이 길수록 누운 가닥 */
const stick=(F,x,y,a,l,t,z,c0,c1,gl,p=4)=>{const k=R(),q=R()*50,tx=(R()-.5)*.5,ty=(R()-.5)*.5;F.stamp(x,y,a,l,t,z,(u,v,X,Y)=>{const e=box(u,v,p);if(e<0)return 0;const n=noise(u*l*120+q,v*t*220+q);h=e*t*.75+(u*tx+v*ty)*t*.5+n*.004;mix3(c0,c1,cl(k*.7+n*.4));const d=.72+.28*e;r*=d;g*=d;b*=d;w=gl;return 1})};
/* 얇고 구겨진 잎 */
const leaf=(F,x,y,a,l,t,z,c0,c1,rib,gl)=>{const q=R()*90,k=R();F.stamp(x,y,a,l,t,z,(u,v,X,Y)=>{const ed=1+(noise(atan2(v,u)*2.2+q,q)-.5)*.55,e=(u*u+v*v)*ed;if(e>=1)return 0;const f=noise(u*2.4+q,v*3.5),c=abs(((f*2.6+v*.7)%1)-.5)*2;h=(1-e)**.35*.03+c*.026;mix3(c0,c1,cl(k*.5+c*.55+noise(X*22,Y*22)*.24-.12));if(rib&&abs(v+sin(u*3+q)*.12)<.07){mix3([r,g,b],rib,.75);h+=.012}w=gl;return 1})};
const slab=(F,x,y,a,hx,hy,z,p,f)=>F.stamp(x,y,a,hx,hy,z,(u,v,X,Y)=>{const wv=(noise(u*1.6+x*9,v*1.6+y*9)-.5)*.12,e=box(u*(1+wv),v*(1-wv),p);if(e<0)return 0;h=e*.05;f(u,v,X,Y,e);return 1});
/* soft: 칸을 가닥으로 채움. fill(F, 점 목록, r, icon) / firm: 모양 그대로 */
const each=(pts,f)=>pts.forEach(f);
export const ING={
 dan:{r:.19,firm(F,x,y,q,a){slab(F,x,y,a,q*.9,q*.9,.012,7,(u,v,X,Y,e)=>{const n=fbm(X*16,Y*16),f=noise(X*90,Y*30);mix3([.97,.74,.03],[1,.84,.16],n);const d=.86+.14*e;r*=d;g*=d;b*=d;h+=f*.0035+n*.004;w=.95})}},
 egg:{r:.27,firm(F,x,y,q,a){slab(F,x,y,a,q*1.12,q*.76,.016,6,(u,v,X,Y,e)=>{const ly=(v*q*.76+(noise(u*2+3,v*1.2)-.5)*.05)/.052,t=abs((ly%1+1)%1-.5)*2,n=fbm(X*30,Y*30),line=sm(.78,1,t);mix3([1,.83,.34],[.98,.74,.2],n*.8);mix3([r,g,b],[.83,.5,.12],line*.62+sm(.3,0,e)*.3);h+=(1-line)*.012-sm(.68,.8,n)*.016+n*.006;w=.5})}},
 car:{r:.22,soft(F,pts,q,ic){each(pts,([x,y])=>stick(F,x,y,R()*3.14,ic?q*(.5+R()*.35):.032+R()*.05,ic?q*.075:.02+R()*.009,R()*.02-.008,[1,.52,.12],[.9,.33,.04],1))}},
 spi:{r:.23,soft(F,pts,q,ic){each(pts,([x,y],i)=>leaf(F,x,y,R()*6.28,ic?q*(.36+R()*.2):.085+R()*.06,ic?q*(.24+R()*.1):.05+R()*.03,R()*.02-.015,[.06,.17,.05],[.24,.44,.13],i%4?0:[.5,.68,.3],.9));each(pts,([x,y],i)=>i%4||stick(F,x,y,R()*3,ic?q*.4:.03+R()*.03,ic?q*.06:.015,.01,[.42,.62,.24],[.62,.76,.4],.9,2.5))}},
 bur:{r:.18,soft(F,pts,q,ic){each(pts,([x,y])=>stick(F,x,y,R()*3.14,ic?q*(.6+R()*.3):.034+R()*.04,ic?q*.09:.022+R()*.008,R()*.02-.008,[.42,.2,.07],[.25,.1,.03],1.05))}},
 ham:{r:.2,firm(F,x,y,q,a){slab(F,x,y,a,q*.92,q*.86,.014,8,(u,v,X,Y,e)=>{const n=fbm(X*26,Y*26),s=sm(.66,.76,noise(X*48+4,Y*48));mix3([.93,.55,.52],[.98,.68,.64],n);mix3([r,g,b],[1,.84,.8],s*.55);const k=sm(.45,0,e);mix3([r,g,b],[.74,.3,.22],k*.6);h+=n*.005-sm(.72,.8,noise(X*60,Y*60+9))*.004;w=.72})}},
 tun:{r:.3,soft(F,pts,q,ic,c){slab(F,c.x,c.y,0,q*1.12,q*1.12,-.012,2.2,(u,v,X,Y)=>{const n=fbm(X*14,Y*14);mix3([.06,.17,.07],[.16,.32,.13],n);h+=n*.012;if(hypot(X-c.x,Y-c.y)<q*.93){mix3([.72,.56,.4],[.84,.7,.53],n);h-=.01}w=.6});each(pts.filter(([x,y])=>hypot(x-c.x,y-c.y)<q*.95),([x,y])=>{const k=R(),z=R()*.024,s=R()*40;F.stamp(x,y,R()*6.28,.045+R()*.04,.026+R()*.02,z+.002,(u,v,X,Y)=>{const e=u*u+v*v*(.8+noise(u*3+s,s)*.6);if(e>=1)return 0;const f=noise(u*3+s,v*14+s);h=sqrt(1-e)*.026+f*.008;mix3([.95,.86,.72],[.8,.63,.46],cl(k*.6+f*.5-.15));w=.55;return 1})})}},
 kim:{r:.25,soft(F,pts,q,ic){each(pts,([x,y],i)=>leaf(F,x,y,R()*3.14,ic?q*(.34+R()*.2):.08+R()*.06,ic?q*(.2+R()*.1):.044+R()*.026,R()*.022-.012,i%3?[.72,.13,.02]:[.9,.5,.2],i%3?[.9,.3,.07]:[.97,.78,.5],0,1.15));for(let i=0;i<pts.length/2;i++){const p=pts[floor(R()*pts.length)];stick(F,p[0]+(R()-.5)*.04,p[1]+(R()-.5)*.04,R()*3,.008+R()*.007,.006+R()*.004,.045,[.62,.05,.01],[.85,.16,.03],1,2)}}},
 che:{r:.2,firm(F,x,y,q,a){slab(F,x,y,a,q*1.1,q*.56,.014,9,(u,v,X,Y,e)=>{const t=abs(v)<.05?1:0,n=fbm(X*9,Y*9);mix3([1,.68,.13],[1,.75,.22],n);const d=(.88+.12*e)*(t?.8:1);r*=d;g*=d;b*=d;h+=n*.004-t*.008;w=.8})}},
 avo:{r:.22,firm(F,x,y,q,a){F.stamp(x,y,a,q*1.16,q*.9,.008,(u,v,X,Y)=>{const e=u*u+v*v,d2=u*u*.8+(v-.95)**2*1.15;if(e>=1||d2<.3)return 0;const n=fbm(X*14,Y*14),t=min(1-sqrt(e),(sqrt(d2)-.548));h=.05*cl(t*9)**.4+n*.006;mix3([.93,.9,.5],[.58,.72,.22],sm(.34,.03,1-sqrt(e))+n*.1);mix3([r,g,b],[.24,.36,.1],sm(.05,.0,1-sqrt(e))*.9);w=.75;return 1})}},
 shr:{r:.27,firm(F,x,y,q,a){for(let i=0;i<190;i++){const t=R()*6.28,d=q*(.78+R()*.28);stick(F,x+cos(t)*d,y+sin(t)*d,R()*3,q*(.07+R()*.09),q*(.05+R()*.05),R()*.03-.01,[.93,.62,.2],[.72,.37,.08],.4,2.4)}F.stamp(x,y,a,q*.82,q*.8,.014,(u,v,X,Y)=>{const e=u*u+v*v;if(e>=1)return 0;const n=fbm(X*18,Y*18),d=hypot(u,v-.12),ri=sm(.5,1,sqrt(e)+noise(X*9,Y*9)*.2-.1);h=.05*(1-e)**.3+n*.008;mix3([.99,.95,.9],[.98,.62,.45],ri*.85);mix3([r,g,b],[.97,.74,.62],sm(.09,0,abs(d-.45+noise(u*4,v*4)*.12))*.35);w=.85;return 1})}},
 pep:{r:.15,firm(F,x,y,q,a){F.stamp(x,y,a,q*.98,q*.92,.014,(u,v,X,Y)=>{const e=sqrt(u*u+v*v)*(1+sin(atan2(v,u)*3)*.035);if(e>=1)return 0;const n=fbm(X*20,Y*20);if(e>.68){h=.05*cl((1-e)*12)**.4;mix3([.36,.62,.16],[.12,.38,.06],sm(.78,.97,e));w=1}else{const rb=abs(sin(atan2(v,u)*1.5));h=-.02+(rb<.16?.045:0)+sm(.3,.1,e)*.045;mix3([.62,.75,.36],[.86,.88,.62],rb<.16||e<.25?.9:n*.4);w=.5}return 1});for(let i=0;i<7;i++){const t=i*.9+.3;stick(F,x+cos(t)*q*.42,y+sin(t)*q*.42,R()*3,q*.15,q*.12,.02,[.97,.93,.74],[.9,.82,.55],.6,2)}}}
};
/* 고른 재료를 한데 모아 자리를 잡고, 밥과 함께 단면을 만듭니다 */
export function section(S,pick){const F=new Relief(S,.985);sd=11;
 const tot=pick.reduce((a,k)=>a+ING[k].r**2,0),RC=.745,q=pick.length?min(1.5,sqrt(.86*RC*RC/tot)):1,rc=pick.length?min(RC,sqrt(tot*q*q/.86)):0;
 const A=pick.map((k,i)=>({k,I:ING[k],r:ING[k].r*q,x:cos(i*2.4+.6)*.25,y:sin(i*2.4+.6)*.25,a:0}));
 for(let n=0;n<240;n++)for(const p of A){p.x*=.98;p.y*=.98;for(const o of A)if(p!==o){let dx=p.x-o.x,dy=p.y-o.y,d=hypot(dx,dy)||.01,m=(p.r+o.r)*.95-d;if(m>0){dx/=d;dy/=d;p.x+=dx*m*.5;p.y+=dy*m*.5;o.x-=dx*m*.5;o.y-=dy*m*.5}}const d=hypot(p.x,p.y),l=max(.001,rc-p.r*.95);if(d>l){p.x*=l/d;p.y*=l/d}}
 /* 김 안쪽 바탕 */
 F.stamp(0,0,0,1,1,-.16,(u,v)=>{if(u*u+v*v>=1)return 0;h=0;col([.86,.83,.74]);w=.3;return 1});
 const G=.05;for(let j=-20;j<=20;j++)for(let i=-20;i<=20;i++){const x=(i+(j&1)*.5+(R()-.5)*.75)*G,y=(j*.88+(R()-.5)*.75)*G,d=hypot(x,y),a=atan2(y,x);if(d<.938)rice(F,x,y,d>.85?a+PI/2+(R()-.5)*.6:R()*3.14,.058+R()*.04,.038+R()*.009,d<rc*.9?R()*.03-.08:R()*.04-.045)}
 const cell=(x,y)=>{let b0=null,m=9;for(const p of A){const d=(x-p.x)**2+(y-p.y)**2-p.r**2;if(d<m){m=d;b0=p}}return b0};
 for(const p of A)if(p.I.soft){const pts=[],e=p.r*1.5,s=p.k==='spi'||p.k==='kim'?.068:p.k==='tun'?.034:.042;for(let x=-e;x<e;x+=s)for(let y=-e;y<e;y+=s){const X=p.x+x+(R()-.5)*s,Y=p.y+y+(R()-.5)*s,d=hypot(X,Y);if(d<rc*(.97+.08*noise(atan2(Y,X)*2+5,3))&&hypot(X-p.x,Y-p.y)<p.r*1.28&&cell(X,Y)===p)pts.push([X,Y])}for(let i=pts.length-1;i>0;i--){const j=floor(R()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}p.I.soft(F,pts,p.r,false,p)}
 for(const p of A)if(p.I.firm)p.I.firm(F,p.x,p.y,p.r*1.04,atan2(p.y,p.x)+(R()-.5)*.5);
 /* 속에 묻은 밥알 몇 톨 */
 for(let i=0;i<16&&rc;i++){const a=R()*6.28,d=rc*(.93+R()*.1);rice(F,cos(a)*d,sin(a)*d,R()*3.14,.07+R()*.03,.042,.0)}
 /* 김: 바깥 한 바퀴와 안으로 말려 들어간 끝 */
 F.stamp(0,0,0,1,1,0,(u,v,X,Y)=>{const d=hypot(u,v),a=(atan2(v,u)+PI)/(2*PI),n=noise(a*60,3),i=.955-.006*n,f=a>.62&&a<.86&&abs(d-.925-(.86-a)*.06+n*.006)<.0085;if(d>=1||!(d>i||f))return 0;h=.03+n*.012;const k=noise(X*60,Y*60);mix3([.035,.065,.04],[.085,.13,.07],k);w=.55;return 1});
 finish(F,.012);return F}
/* 재료 하나만: 고르는 단추에 쓰는 그림 */
export function single(S,k){const I=ING[k],q=I.r,F=new Relief(S,(k==='egg'||k==='che'||k==='avo'?.76:.82)/q);sd=5;if(I.firm)I.firm(F,0,0,q,k==='che'||k==='egg'?-.25:.18);else{const pts=[],s=q*(k==='tun'?.11:.17);for(let x=-q;x<q;x+=s)for(let y=-q;y<q;y+=s)if(hypot(x,y/.86)<q*(k==='tun'?.95:.72))pts.push([x+(R()-.5)*s,y+(R()-.5)*s]);I.soft(F,pts,q,true,{x:0,y:0})}F.b=.5;finish(F,9);return F}
/* 칼로 자른 높이에서 깎고, 좁은 틈의 그늘을 구합니다 */
function finish(F,cut){const{S,H}=F,n=S*S;for(let i=0;i<n;i++){const v=H[i];if(v>-5&&v>cut-.02){const e=v-cut+.02;H[i]=cut-.02+.03*(1-Math.exp(-e/.03))}}
 const A=F.A=new Float32Array(n).fill(1);for(const[rad,k]of[[S*F.k*.008,7],[S*F.k*.028,5]]){const B=blur(H,S,max(1,Math.round(rad)));for(let i=0;i<n;i++)if(H[i]>-5)A[i]*=1-cl((B[i]-H[i])*k*(F.b||1),0,.72)}}
function blur(H,S,r){const T=new Float32Array(S*S),O=new Float32Array(S*S),fl=-.16,gt=v=>v<-5?fl:v,d=2*r+1;for(let j=0;j<S;j++){let s=0;for(let i=-r;i<=r;i++)s+=gt(H[j*S+cl(i,0,S-1)]);for(let i=0;i<S;i++){T[j*S+i]=s/d;s+=gt(H[j*S+min(S-1,i+r+1)])-gt(H[j*S+max(0,i-r)])}}
 for(let i=0;i<S;i++){let s=0;for(let j=-r;j<=r;j++)s+=T[cl(j,0,S-1)*S+i];for(let j=0;j<S;j++){O[j*S+i]=s/d;s+=T[min(S-1,j+r+1)*S+i]-T[max(0,j-r)*S+i]}}return O}
const nrm=(F,i,j,o)=>{const{S,H,k}=F,n=j*S+i,c=H[n],f=(m,ok)=>ok&&H[m]>-5?H[m]:c,s=S/4*k*(F.b||1);let x=-(f(n+1,i<S-1)-f(n-1,i>0))*s,y=-(f(n+S,j<S-1)-f(n-S,j>0))*s;const l=sqrt(x*x+y*y+1);o[0]=x/l;o[1]=y/l;o[2]=1/l};
const put=(cv,S,d)=>{cv.width=cv.height=S;cv.getContext('2d').putImageData(new ImageData(d,S,S),0,0)};
/* 3D용 지도: 색, 요철(법선), 윤기, 높이 */
export function maps(F,m){const{S,H,C,W,A}=F,n=S*S,c=new Uint8ClampedArray(n*4),q=new Uint8ClampedArray(n*4),g=new Uint8ClampedArray(n*4),o=[0,0,1];for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=j*S+i,e=p*4,a=A[p],k=.16+.84*a;c[e]=255*C[p*3]*(k*.94+.06);c[e+1]=255*C[p*3+1]*k;c[e+2]=255*C[p*3+2]*(k*1.03-.03);nrm(F,i,j,o);q[e]=127.5+o[0]*127.5;q[e+1]=127.5-o[1]*127.5;q[e+2]=127.5+o[2]*127.5;const v=H[p];g[e]=a*255;g[e+1]=255*cl(.86-W[p]*.52,.2,1);g[e+2]=255*cl((max(v,-.16)+.16)/.185);c[e+3]=q[e+3]=g[e+3]=255}put(m.color,S,c);put(m.normal,S,q);put(m.misc,S,g)}
/* 2D 그림: 왼쪽 위에서 비추는 빛 */
export function paint(F,cv){const{S,H,C,W,A}=F,n=S*S,c=new Uint8ClampedArray(n*4),o=[0,0,1],L=[-.46,-.56,.69],Q=[-.25,-.3,.92];for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=j*S+i,e=p*4;if(H[p]<-5)continue;nrm(F,i,j,o);const d=max(0,o[0]*L[0]+o[1]*L[1]+o[2]*L[2]),s=max(0,o[0]*Q[0]+o[1]*Q[1]+o[2]*Q[2])**38*.34*W[p],l=(.5+.72*d)*(.3+.7*A[p]);c[e]=255*(C[p*3]*l+s);c[e+1]=255*(C[p*3+1]*l+s);c[e+2]=255*(C[p*3+2]*l+s*.95);let k=0;for(const m of[p-1,p+1,p-S,p+S])if(H[m]>-5)k++;c[e+3]=k<4?k*56:255}put(cv,S,c)}
