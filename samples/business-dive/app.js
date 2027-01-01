const {$,$$,clamp,mix,won}=K;
/* ── 바다: 스크롤한 만큼 깊어지는 배경 하나 ── */
const sea=$('#sea'),G=K.gl(sea,`uniform vec2 r;uniform float t,d,m;
float H(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
float N(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 a){float s=0.,k=.5;for(int i=0;i<4;i++){s+=k*N(a);a=a*2.02+5.3;k*=.5;}return s;}
float cap(vec2 p,vec2 a,vec2 b,float w,float e){vec2 q=p-a,z=b-a;float h=clamp(dot(q,z)/dot(z,z),0.,1.);return length(q-z*h)-mix(w,e,h);}
float cau(vec2 p){float a=0.;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){p=R*p*1.35;p+=.5*sin(p.yx*1.6+t*(.5+float(i)*.2));a+=abs(sin(p.x)*cos(p.y));}return pow(1.-a/3.,6.);}
/* 몸: 몸통, 머리, 팔, 다리, 오리발을 부드럽게 이어 붙입니다 */
float gid;float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cp(vec3 p,vec3 a,vec3 b,float r,float e){vec3 q=p-a,z=b-a;float h=clamp(dot(q,z)/dot(z,z),0.,1.);return length(q-z*h)-mix(r,e,h);}
float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
float body(vec3 p){float w=t*1.7;p.z+=.012*sin(p.y*7.-w)*smoothstep(-.15,.4,p.y);
 float b=el(p-vec3(0.,-.045,0.),vec3(.05,.085,.032));b=sm(b,el(p-vec3(0.,.055,-.002),vec3(.039,.06,.03)),.04);b=sm(b,cp(p,vec3(0.,-.11,0.),vec3(0.,-.15,.002),.018,.018),.03);
 float hd=el(p-vec3(0.,-.178,.004),vec3(.0265,.034,.031));b=sm(b,hd,.012);
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 sh=vec3(.045*s,-.095,0.),eb=vec3(.03*s,-.2,-.012),hn=vec3(.006*s,-.3,-.008);b=sm(b,cp(p,sh,eb,.0165,.0125),.022);b=sm(b,cp(p,eb,hn,.0125,.0085),.012);float a=sin(w+(i==0?0.:3.14));vec3 hp=vec3(.02*s,.085,0.),kn=vec3(.022*s,.2,.018*a+.01),ft=vec3(.02*s,.305,.045*a);b=sm(b,cp(p,hp,kn,.027,.0185),.03);b=sm(b,cp(p,kn,ft,.0185,.0105),.014);}
 gid=0.;
 float mk=max(el(p-vec3(0.,-.183,.021),vec3(.021,.014,.018)),-(p.z-.012));if(mk<b){b=mk;gid=3.;}
 float fc=el(p-vec3(0.,-.198,.016),vec3(.014,.013,.016));if(fc<b){b=fc;gid=2.;}
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 h=vec3(.006*s,-.31,-.008);float q=el(p-h,vec3(.0085,.02,.006));if(q<b){b=q;gid=2.;}
  float a=sin(w+(i==0?0.:3.14));vec3 f=p-vec3(.02*s,.305,.045*a);float fa=.5*cos(w+(i==0?0.:3.14));f.yz=mat2(cos(fa),-sin(fa),sin(fa),cos(fa))*f.yz;float y=clamp(f.y,0.,.2);f.z-=a*-.9*y*y+.01*sin(y*26.-w*2.);vec3 v=abs(vec3(f.x,f.y-.09,f.z))-vec3(.017+y*.11,.1,.0016);float fn=(length(max(v,0.))+min(max(v.x,max(v.y,v.z)),0.)-.0012)*.8;float rl=abs(abs(f.x)-(.0155+y*.11))<.003?.0018:0.;fn-=rl;if(fn<b){b=fn;gid=1.;}
  float bt=el(f-vec3(0.,-.004,0.),vec3(.0155,.032,.0135));if(bt<b){b=bt;gid=3.;}}
 return b;}
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/r.y;float k=d/40.;
 vec3 su=mix(vec3(.36,.85,.93),vec3(.02,.22,.36),smoothstep(0.,.45,k));su=mix(su,vec3(.008,.055,.1),smoothstep(.4,1.,k));
 vec3 lo=mix(vec3(.04,.48,.66),vec3(.008,.09,.17),smoothstep(0.,.5,k));lo=mix(lo,vec3(.002,.012,.022),smoothstep(.4,1.,k));
 vec3 c=mix(lo,su,smoothstep(-.6,.65,u.y));
 /* 물 위에서 내려오는 빛줄기 */
 vec2 L=vec2(.22,1.15);vec2 q=u-L;float a=atan(q.x,-q.y);float ry=F(vec2(a*9.+t*.05,t*.12))*F(vec2(a*23.-t*.08,3.+t*.1));c+=vec3(.75,.97,1.)*pow(ry,1.6)*2.6*exp(-length(q)*(.7+k*2.4))*(1.-k*.75);
 /* 물 표면을 아래에서 본 모습 */
 float sy=.16+k*9.;if(u.y>sy-.02){float z=1./max(.03,u.y-sy+.06);vec2 w=vec2(u.x*z,z*1.4);float cs=cau(w*.9);float ms=smoothstep(sy-.02,sy+.18,u.y);c=mix(c,mix(vec3(.3,.8,.9),vec3(1.),cs),ms*.85);}
 /* 줄과 깊이 표시 */
 float gt=smoothstep(.6,3.2,d);float X=m>.5?mix(.2,.5*r.x/r.y-.014,gt):mix(.3,.5*r.x/r.y-.032,gt);float py=u.y*6.+d*1.;float rope=smoothstep(.0035,.0015,abs(u.x-X+.006*sin(u.y*2.+t*.4)));float mk=step(abs(fract(py/5.)-.5),.009)*step(abs(u.x-X),.0075);c=mix(c,vec3(1.,.9,.35)*mix(1.,.45,k),rope*.9);c=mix(c,vec3(1.)*mix(1.,.5,k),mk);
 /* 거꾸로 내려가는 사람: 거리 함수로 만든 입체. 빛은 수면(위)에서 옵니다 */
 float s=m>.5?1.72:mix(1.14,2.3,gt);vec2 p=(u-vec2(X-mix(.12,.034,m>.5?0.:gt),m>.5?.045:-.05+.015*sin(t*.6)))*s;
 if(abs(p.x)<.24&&p.y<.56&&p.y>-.48){float ya=-.75+.12*sin(t*.3);mat2 Y=mat2(cos(ya),-sin(ya),sin(ya),cos(ya));vec3 O=vec3(p,.5);float z=0.,h=1.;int id=0;vec3 q3;for(int i=0;i<56;i++){q3=O-vec3(0.,0.,z);q3.xz=Y*q3.xz;h=body(q3);z+=h*.75;if(h<.0012||z>1.)break;}
  if(h<.004){vec2 e=vec2(.0016,0.);vec3 n=normalize(vec3(body(q3+e.xyy)-body(q3-e.xyy),body(q3+e.yxy)-body(q3-e.yxy),body(q3+e.yyx)-body(q3-e.yyx)));body(q3);float g=gid;vec3 nv=n;nv.xz=nv.xz*Y;
   vec3 al=g<.5?vec3(.018,.03,.04):g<1.5?vec3(.95,.72,.05):g<2.5?vec3(.62,.36,.25):g<3.5?vec3(.01,.02,.03):vec3(.9,.95,.95);
   if(g<.5){float st=smoothstep(.004,.002,abs(abs(q3.x)-.033-.01*sin(q3.y*18.)))*step(-.1,q3.y)*step(q3.y,.13);al=mix(al,vec3(.9,.7,.06),st);al*=.85+.3*N(q3.xy*260.);}
   vec3 wa=mix(vec3(.5,.9,1.),vec3(.12,.45,.65),smoothstep(0.,.6,k))*(1.-k*.72);float up=nv.y*.5+.5;float ca=cau(vec2(q3.x*16.+q3.z*9.,q3.z*14.-q3.y*3.))*smoothstep(0.,.5,nv.y+.35)*(1.-smoothstep(.15,.6,k));
   vec3 L3=normalize(vec3(-.35,.85,.45));float df=max(0.,dot(nv,L3));vec3 R3=reflect(vec3(0.,0.,-1.),nv);float sp=pow(max(0.,dot(R3,L3)),g==3.?60.:14.);float fr=pow(1.-max(0.,nv.z),3.);
   vec3 bc=al*(wa*(.35+.75*up)+wa*df*1.9+ca*2.6*vec3(.8,1.,1.))+wa*(fr*.42*(.25+up)+sp*(g==3.?1.4:.32));bc=mix(bc,c,.16+.1*k);c=mix(c,bc,(m>.5?1.-.82*smoothstep(1.,5.,d):1.)*smoothstep(.004,.001,h));}
  }
 /* 숨 방울 */
 for(int i=0;i<7;i++){float f=float(i),a1=fract(t*.13+f*.143);vec2 o=u-vec2(X-.035*(m>.5?1.:1.-gt*.6)+.03*sin(f*9.+t*2.+a1*9.)*a1+.012*sin(f*5.),-.24/s+a1*1.);float rr=(.0035+.004*fract(f*.37))*(1.+a1);float l=length(o*vec2(1.,1.25));c+=vec3(.8,1.,1.)*(smoothstep(rr,rr*.72,l)*.14+smoothstep(rr*.35,0.,length(o-vec2(-rr*.35,rr*.35)))*.8+smoothstep(.0014,0.,abs(l-rr))*.45)*(1.-a1)*(1.-k*.6)*(m>.5?1.-smoothstep(1.,4.,d):1.);}
 /* 바닥 */
 float fl=-.5+max(0.,(k-.9))*3.2;float hh=fl+.06*F(vec2(u.x*3.,1.))-.06;c=mix(c,vec3(.02,.075,.1)*(.5+F(u*18.)),smoothstep(hh+.01,hh-.01,u.y)*smoothstep(.88,.95,k));
 /* 떠다니는 알갱이 */
 for(int i=0;i<3;i++){float z=6.+float(i)*6.;vec2 g=vec2(u.x,u.y+d*.16+t*.006)*z;vec2 id=floor(g);float e=H(id+float(i)*17.);vec2 o=fract(g)-.5-.35*vec2(sin(e*40.+t*.3),cos(e*70.));c+=smoothstep(.05,0.,length(o))*step(.78,e)*.3*(.3+k);}
 c+=(H(gl_FragCoord.xy+t)-.5)*.018;o=vec4(c,1.);}`);
let dep=0,sd=0;const sc=()=>{const e=document.documentElement;dep=clamp(scrollY/Math.max(1,e.scrollHeight-innerHeight-200))*40};addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);sc();
const tp=$('.top');K.loop(document.body,(t,d)=>{sd+=(dep-sd)*(K.rm?1:1-Math.exp(-d*5));$('#dp').textContent=Math.round(sd);if(!G)return;K.size(sea,1.25);G.f('r',sea.width,sea.height);G.f('t',t);G.f('d',sd);G.f('m',innerWidth<860?1:0);G.draw()});if(K.rm)addEventListener('scroll',()=>{if(G){sd=dep;G.f('d',sd);G.draw();$('#dp').textContent=Math.round(sd)}},{passive:true});
/* ── 수업 ── */
const CS=[['0m','숨 고르기','바닷가 마루에서 호흡과 이완을 배워요. 두 시간',60000],['5m','수영장','귀 압력 맞추기와 발차기. 네 시간',120000],['12m','첫 바다','줄을 잡고 천천히. 강사 한 명에 두 명까지, 이틀',290000],['20m','깊은 바다','구조 연습까지 마쳐야 내려가요. 사흘',430000]];
$('#cs').innerHTML=CS.map(c=>`<li><b>${c[0]}</b><div><h3>${c[1]}</h3><p>${c[2]}</p></div><em>${won(c[3])}</em></li>`).join('');
let ci=1;$('#bc').innerHTML=CS.map(c=>`<button type="button">${c[1]}</button>`).join('');const cu=()=>$$('#bc button').forEach((b,i)=>b.setAttribute('aria-pressed',i===ci));$$('#bc button').forEach((b,i)=>b.onclick=()=>{ci=i;cu()});cu();
/* ── 숨 재기 ── */
const bt=$('#bt'),bn=$('#bn'),bm=$('#bm');let s0=0,best=0,rid=0;const tick=()=>{if(!s0)return;const a=(performance.now()-s0)/1000;bn.textContent=a.toFixed(1);bt.style.scale=1-Math.min(.22,a*.004);if(a>=90){end();bm.textContent='여기까지만 재요. 천천히 숨 쉬세요.';return}rid=requestAnimationFrame(tick)},start=e=>{if(s0)return;if(e.pointerId!=null)bt.setPointerCapture(e.pointerId);s0=performance.now();bt.classList.add('on');$('#bh').textContent='떼면 멈춰요';bm.textContent='';tick()},end=()=>{if(!s0)return;const a=(performance.now()-s0)/1000;s0=0;cancelAnimationFrame(rid);bt.classList.remove('on');bt.style.scale=1;$('#bh').textContent='누르고 있기';bn.textContent=a.toFixed(1);if(a<1){bm.textContent='길게 누르고 있어 보세요.';return}bm.textContent=`${a.toFixed(0)}초면 수심 ${Math.round(a*.4)}미터까지 다녀올 시간이에요.`};
bt.addEventListener('pointerdown',start);for(const n of['pointerup','pointercancel','lostpointercapture'])bt.addEventListener(n,end);bt.addEventListener('contextmenu',e=>e.preventDefault());bt.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();start(e)}});bt.addEventListener('keyup',end);bt.addEventListener('blur',end);
/* ── 수심과 폐 ── */
const dr=$('#dr'),dz=()=>{const m=+dr.value,p=1+m/10,v=1/p;$('#dv').textContent=m+'m';$('#dd').innerHTML=[['압력',p.toFixed(1)+'기압'],['폐 속 공기',Math.round(v*100)+'%'],['보이는 색',m<5?'모두 보여요':m<10?'빨강이 사라져요':m<20?'주황이 사라져요':m<30?'노랑이 사라져요':'파랑만 남아요'],['내려가는 시간',m?'약 '+Math.round(m)+'초':'물 위예요']].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
 const s=Math.cbrt(v),lung=f=>`<path transform="translate(250 270) scale(${f*s} ${s})" d="M22 -150C60 -190 128 -96 142 10C152 96 120 130 74 112C40 100 22 80 20 40Z"/>`;$('#ds').innerHTML=`<g fill="none" stroke="#f2fbff" stroke-width="1.5" stroke-dasharray="3 7" opacity=".7">${s<.99?'<path transform="translate(250 270)" d="M22 -150C60 -190 128 -96 142 10C152 96 120 130 74 112C40 100 22 80 20 40Z"/><path transform="translate(250 270) scale(-1 1)" d="M22 -150C60 -190 128 -96 142 10C152 96 120 130 74 112C40 100 22 80 20 40Z"/>':''}</g><defs><radialGradient id="lg" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#bfe6f4"/><stop offset="1" stop-color="#5fa9c8"/></radialGradient></defs><g fill="url(#lg)">${lung(1)}${lung(-1)}</g><g fill="none" stroke="#2f7fa3" stroke-opacity=".55" stroke-linecap="round">${[1,-1].map(f=>`<g transform="translate(250 270) scale(${f*s} ${s})"><path d="M34 0C60 10 84 40 92 84M52 14C72 -14 84 -50 82 -96M70 34C92 30 112 30 124 44M72 -18C92 -26 104 -24 116 -14M62 -2C54 30 54 56 62 84" stroke-width="5"/><path d="M82 -60C94 -74 98 -84 98 -98M78 -52C66 -70 62 -86 60 -104M86 58C100 66 108 78 112 94M58 40C48 52 42 64 42 80" stroke-width="3"/></g>`).join('')}</g><path d="M250 40V${270-150*s+40}M250 ${270-150*s+40}l${34*s} ${40*s}M250 ${270-150*s+40}l${-34*s} ${40*s}" stroke="#ffe14a" stroke-width="12" stroke-linecap="round" fill="none"/><text x="250" y="490" text-anchor="middle" fill="#f2fbff" font-size="58" class="hf">${Math.round(v*100)}%</text>`};dr.oninput=dz;dz();
K.form($('.bk form'),f=>`${f.get('n')}님, ${f.get('d')} ${CS[ci][1]} 수업에 자리를 잡아 둘게요. 전날 밤에는 푹 주무세요. (샘플이라 실제로 예약되지는 않아요)`);
