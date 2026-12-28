{const {$,$$,clamp,mix}=K;
/* ── 초점: 장면마다 거리 지도를 그려 두고, 초점면에서 멀수록 크게 흐립니다(황금각 원판 보케) ── */
const FR=`uniform vec2 R,I,F;uniform sampler2D P,Z;uniform float D,A,T,Q,N;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 cov(vec2 u){float a=R.x/R.y,b=I.x/I.y;vec2 s=a>b?vec2(1,b/a):vec2(a/b,1);s*=.985;return (u-.5)*s+vec2(.5)+(1.-s)*(F-.5);}
float dp(vec2 u){return texture(Z,u).r;}
void main(){vec2 u=cov(v+vec2(sin(T*.7),cos(T*.9))*.0012);vec2 sc=cov(vec2(1))-cov(vec2(0));float d=dp(u),c=clamp(abs(d-D)*A,0.,1.);
 vec3 s=vec3(0);float w=0.;float r=.042*max(c,.0);float j=h1(v*R)*6.283;
 for(int i=0;i<int(N);i++){float t=sqrt((float(i)+.5)/N);float a=float(i)*2.39996;vec2 o_=vec2(cos(a)*R.y/R.x,sin(a))*t;vec2 q=u+o_*sc*.042*max(c,.004);float dq=dp(q),cq=clamp(abs(dq-D)*A,0.,1.);
  float k=dq>d+.03?1.:smoothstep(0.,.18,cq-t*c+.12);vec3 x=texture(P,q,c*3.2).rgb;x*=x;float l=dot(x,vec3(.33));k*=1.+smoothstep(.45,1.,l)*c*7.;s+=x*k;w+=k;}
 vec3 x=sqrt(s/max(w,.001));vec2 e=v-.5;x*=1.-dot(e,e)*.55;x+=(h1(v*R+fract(T)*91.)-.5)*.03;x=mix(x,vec3(1),Q);o=vec4(x,1);}`;
/* y: 지평선 높이(아래에서), k: 거리 규칙. 0 먼 곳 ~ 1 가까운 곳 */
const SN=[{f:'road',t:'해 지기 전 국도',s:'단편 다큐멘터리',y:.415,F:[.5,.45],k:'road',a:[.5,.42]},{f:'city',t:'퇴근하는 비',s:'뮤직비디오',y:.32,F:[.5,.3],k:'street',a:[.45,.3]},{f:'boat',t:'물 위의 밤',s:'브랜드 필름',y:.33,F:[.5,.45],k:'sea',a:[.31,.35]},{f:'hall',t:'문 앞에서',s:'뮤직비디오',y:.55,F:[.5,.5],k:'hall',a:[.5,.5]},{f:'peak',t:'구름을 기다리며',s:'촬영 일지',y:.55,F:[.45,.5],k:'peak',a:[.47,.5]},{f:'desert',t:'붉은 낮',s:'자동차 없는 자동차 광고',y:.42,F:[.5,.45],k:'sea',a:[.6,.55]}];
function zmap(s){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),i=x.createImageData(256,256);for(let b=0;b<256;b++)for(let a=0;a<256;a++){const u=a/255,v=1-b/255;let z=0;
 const below=(s.y-v)/s.y;if(s.k==='sea')z=below>0?clamp(.06+Math.pow(below,.75)*.94):.0;
 if(s.k==='road'){const g=below>0?Math.pow(below,.62):0,rock=clamp((Math.abs(u-.5)-.09)/.41);z=Math.max(g,v>s.y?(v<.80-.30*(1-rock)?rock*.5:0):rock*.35*(1-below)+g)}
 if(s.k==='street'){const g=below>0?Math.pow(below,.6):0,w=clamp((Math.abs(u-.46)-.03)/.5);z=Math.max(g,w*.85)}
 if(s.k==='hall'){const q=Math.max(Math.abs(u-.5)/.5,Math.abs(v-.52)/.5);z=clamp((q-.2)/.8)**.8}
 if(s.k==='peak'){const m=Math.exp(-(((u-.47)/.17)**2)*2)*(v<.62?1:0),r=v<.36+.18*Math.exp(-(((u-.47)/.22)**2)*1.5)?1:0;z=Math.max(m*.72,r*.78,v<.3?.7+(.3-v):0);if(z<.2)z=v<.5?.15:.02}
 const k=(b*256+a)*4;i.data[k]=i.data[k+1]=i.data[k+2]=z*255;i.data[k+3]=255}x.putImageData(i,0,0);const o=document.createElement('canvas');o.width=o.height=256;const q=o.getContext('2d');q.filter='blur(3px)';q.drawImage(c,0,0);s.z=q.getImageData(0,0,256,256).data;return o}
const cv=$('#view'),G=K.gl(cv,FR);let cur=0,D=0,Dt=.9,ap=.2,im,fl=0,t0=performance.now(),TP,TZ,auto=1;let lost=false;/* 그래픽 장치가 멈추면 사진으로 바꿔 보여 줍니다 */cv.addEventListener('webglcontextlost',()=>{lost=true;const i=new Image;i.id='view0';i.alt='';i.src=`img/${SN[cur].f}.webp`;cv.after(i)});const ret=$('#ret'),fin=$('.finder');
const cover=(u,v,s)=>{const a=cv.clientWidth/cv.clientHeight,b=im.width/im.height,sx=(a>b?1:a/b)*.985,sy=(a>b?b/a:1)*.985;return[(u-.5)*sx+.5+(1-sx)*(s.F[0]-.5),(v-.5)*sy+.5+(1-sy)*(s.F[1]-.5)]};
const zAt=(x,y)=>{const s=SN[cur],[u,v]=cover(x,1-y,s);return s.z[(clamp(Math.round((1-v)*255),0,255)*256+clamp(Math.round(u*255),0,255))*4]/255};
function focus(x,y){Dt=zAt(x,y);ret.style.transform=`translate(${x*cv.clientWidth}px,${y*cv.clientHeight}px)`;ret.classList.remove('go');ret.offsetWidth;ret.classList.add('go')}
async function scene(i,first){const m=await K.load(`img/${SN[i].f}.webp`);const go=()=>{cur=i;im=m;const v0=$('#view0');if(v0)v0.src=`img/${SN[i].f}.webp`;if(G&&!lost){TP.img(m);TZ.img(SN[i].c??=zmap(SN[i]))}else{SN[i].c??=zmap(SN[i]);cv.style.background=`url(img/${SN[i].f}.webp) center/cover`}$('#slate').innerHTML=`<b>${SN[i].t}</b>${SN[i].s}`;$$('.film button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));D=1.0;const s=SN[i],a=[s.a[0],1-s.a[1]];setTimeout(()=>{/* 사진 속 위치를 화면 위치로 */const A=cv.clientWidth/cv.clientHeight,B=im.width/im.height,sx=(A>B?1:A/B)*.985,sy=(A>B?B/A:1)*.985;focus(clamp((s.a[0]-.5-(1-sx)*(s.F[0]-.5))/sx+.5,.12,.88),1-clamp((s.a[1]-.5-(1-sy)*(s.F[1]-.5))/sy+.5,.25,.85))},first?700:300)};
 if(first||K.rm)go();else{fin.classList.remove('cut');fin.offsetWidth;fin.classList.add('cut');setTimeout(go,130)}}
$('.film').innerHTML=SN.map((s,i)=>`<button type="button" aria-label="${s.t}"><img src="img/s-${s.f}.webp" alt="" width="240" height="160" loading="lazy"></button>`).join('');$$('.film button').forEach((b,i)=>b.onclick=()=>scene(i));
if(G){TP=G.tex(0,'P',true);TZ=G.tex(1,'Z')}scene(0,true);
cv.addEventListener('click',e=>{const p=K.pos(e,cv);focus(p.x,p.y);$('.p1').classList.add('off')});
cv.addEventListener('keydown',e=>{const k={ArrowUp:-.12,ArrowDown:.12}[e.key];if(k){e.preventDefault();Dt=clamp(Dt+k)}});
const FS=[1.4,2,2.8,4,5.6,8,11];const setA=()=>{ap=+$('#fs').value;const i=Math.floor(ap),f=ap-i,v=FS[i]*(FS[Math.min(6,i+1)]/FS[i])**f;$('#fo').textContent='f/'+(v<10?v.toFixed(1):Math.round(v));$('#fs').setAttribute('aria-valuetext','f/'+v.toFixed(1))};$('#fs').oninput=setA;setA();
const MT=['0.5','0.7','1','1.5','2','3','5','8','15','40','∞'];$('#tape').innerHTML=MT.map((m,i)=>`<span data-m="${m==='∞'?m:m+'m'}" style="top:${i*46}px"></span>`+(i<10?[1,2,3].map(j=>`<span style="top:${i*46+j*11.5}px"></span>`).join(''):'')).join('');
K.loop(cv,(t,d)=>{D=mix(D,Dt,K.rm?1:1-Math.exp(-d*3.6));$('#tape').style.transform=`translateY(${-(1-D)*460}px)`;const e=(performance.now()-t0)/1000,z=n=>String(Math.floor(n)).padStart(2,'0');$('#tc').textContent=`${z(e/3600)}:${z(e/60%60)}:${z(e%60)}:${z(e%1*24)}`;if(!G||!im||lost)return;/* 큰 화면에서도 그리는 점의 수를 150만 개 아래로 묶어 둡니다 */K.size(cv,Math.min(innerWidth<700?1.5:1.25,Math.sqrt(15e5/(cv.clientWidth*cv.clientHeight||1))));const s=SN[cur];G.f('R',cv.width,cv.height);G.f('I',im.width,im.height);G.f('F',...s.F);G.f('D',D);G.f('A',2.3*Math.pow(1-ap/6.2,1.6));G.f('T',K.rm?0:t);G.f('Q',0);G.f('N',K.q>.9?48:28);G.draw()});
/* ── 장면 목록 ── */
const WK=[['road','해 지기 전 국도','차 한 대도 지나가지 않을 때까지 두 시간을 기다렸어요.',1.1],['hall','문 앞에서','조명 두 개, 배우 한 사람, 컷 하나.',.72],['city','퇴근하는 비','비는 진짜였고 우산은 소품이었어요.',.86],['boat','물 위의 밤','배가 가운데 올 때까지 렌즈를 바꾸지 않았어요.',1.5]];
$('.wl').innerHTML=WK.map((w,i)=>`<button type="button" class="wk" style="--a:${w[3]}" aria-label="${w[1]} 크게 보기"><div><img src="img/${w[0]}.webp" alt="${w[1]}" loading="lazy"></div><h3>${w[1]}</h3><p>${w[2]}</p></button>`).join('');
$$('.wk').forEach((b,i)=>b.onclick=()=>{scene(SN.findIndex(s=>s.f===WK[i][0]));scrollTo({top:0})});
const io=new IntersectionObserver(e=>e.forEach(x=>x.target.classList.toggle('in',x.isIntersecting)),{rootMargin:'-38% 0px -38% 0px'});$$('.wk').forEach(b=>io.observe(b));
const NT=[[30,'다 들어와요. 외로워 보이게 할 때 써요.'],[45,'사람 눈이랑 제일 비슷해요.'],[80,'이제 저 바위가 주인공이에요.'],[136,'멀리 있는 게 가까이 눌려 보여요.']];const lf=()=>{const v=+$('#lf').value;$('#mm').textContent=v;$('#lz').style.transform=`scale(${(v/24)**.78})`;$('#ln').textContent=NT.find(n=>v<=n[0])[1]};$('#lf').oninput=lf;lf();
/* ── 촬영일의 해 뜨고 지는 시각(서울). 미국 해양대기청의 공개 계산식이라 1~2분쯤 다를 수 있습니다 ── */
function sun(y,m,d){const N=Math.round((Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/864e5),g=2*Math.PI/365*(N+.1),q=Math.PI/180,E=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),c=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),l=37.5665*q,h=Math.acos(Math.cos(90.833*q)/(Math.cos(l)*Math.cos(c))-Math.tan(l)*Math.tan(c))/q;return[1,-1].map(s=>720-4*(126.978+s*h)-E+540)}
const hm=v=>{v=Math.round(v);return`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`},sn=()=>{const v=$('#s2').value,k=$('#s5').selectedIndex;if(!v){$('#sun').textContent='촬영일을 고르면 서울의 해 뜨고 지는 시각을 알려 드려요.';return}const[u,s]=sun(...v.split('-').map(Number));$('#sun').innerHTML=`<b>해 뜸 ${hm(u)}</b> <b>해 짐 ${hm(s)}</b>${k===0?` <span>40분 먼저, ${hm(u-40)}에 모여요.</span>`:k===3?` <span>한 시간 먼저, ${hm(s-60)}에 모여요.</span>`:''}`};$('#s2').onchange=$('#s5').onchange=sn;sn();
K.form($('#sf'),f=>`“${f.get('p')}”, 읽어 볼게요. 딱! (샘플이라 실제로 전송되지는 않아요)`);
}
