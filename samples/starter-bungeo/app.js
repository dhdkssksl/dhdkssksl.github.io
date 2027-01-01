/* 뻐끔: 연못, 속 고르기, 봉투, 굽기. 붕어빵 모양은 fish.js, 그림 재료는 img/ */
import {T,load,kitchen,room,thick,CAUSTIC} from './fish.js?v=20270101c';
const {$,$$,clamp,mix}=K,F=[['팥','알갱이가 씹히는 통팥',1000],['슈크림','바닐라 콕콕, 뜨거워요',1000],['고구마','군고구마로 만들어요',1200],['피자','치즈가 길게 늘어나요',1500],['초코','다 녹은 채로 드려요',1200],['김치','엄마들이 제일 좋아해요',1500]];
const ease=t=>t*t*(3-2*t),far=(a,b,k,d)=>mix(a,b,1-Math.exp(-k*d));
const gl=(c,o)=>{try{const r=new T.WebGLRenderer({canvas:c,antialias:true,...o});r.toneMapping=T.NeutralToneMapping;return r}catch{return null}};
/* 화면 크기와 기기 속도에 맞춰 해상도를 정합니다 */
const fit=(r,c,max=1.75)=>{const w=c.clientWidth,h=c.clientHeight;if(c._w===w&&c._h===h&&c._q===K.q)return false;c._w=w;c._h=h;c._q=K.q;r.setPixelRatio(Math.max(.6,Math.min(devicePixelRatio,max)*K.q));r.setSize(w,h,false);return true};
const stuff=load('img/');
/* ── 연못 ── */
async function pond(){const cv=$('#pond'),hero=$('.hero'),h1=$('.hero h1'),r=gl(cv,{alpha:false});if(!r){hero.classList.add('still');return}
 const X=await stuff,sc=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,-2000,2000),uT={value:0};sc.environment=room(r,'#fff3dd','#d8cfae');sc.environmentIntensity=.95;
 const L=new T.DirectionalLight('#fff4de',2.7);L.position.set(-.5,.85,.95);sc.add(L);
 /* 바닥: 타일을 깐 연못. 흰 타일로 가게 이름을 새겼고, 물결에 따라 굽어 보임 */
 const tx=document.createElement('canvas'),tt=new T.CanvasTexture(tx);tt.minFilter=T.LinearFilter;tt.generateMipmaps=false;const rip=[...Array(6)].map(()=>new T.Vector3(0,0,9));let rn=0;
 const fl=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({depthWrite:false,uniforms:{uT,uR:{value:new T.Vector2},uS:{value:24},uN:{value:tt},uP:{value:rip}},vertexShader:'varying vec2 p;uniform vec2 uR;void main(){p=vec2(uv.x,1.-uv.y)*uR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform vec2 uR;uniform float uT,uS;uniform sampler2D uN;uniform vec3 uP[6];${CAUSTIC}
  float h1(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
  float n2(vec2 a){vec2 i=floor(a),f=fract(a);f*=f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float wv(vec2 a){return n2(a*.011+vec2(uT*.22,uT*.1))+.55*n2(a*.023-vec2(uT*.2,-uT*.24))+.28*n2(a*.05+uT*.35);}
  void main(){vec2 e=vec2(3.,0.);float w0=wv(p);vec2 g=vec2(wv(p+e.xy)-w0,wv(p+e.yx)-w0)/3.;vec2 o=g*190.;float ring=0.;
   for(int i=0;i<6;i++){vec2 d=p-uP[i].xy;float r=length(d*vec2(1.,1.25)),l=uP[i].z;if(l<2.2){float k=r-l*210.,a=exp(-k*k/1500.)*(1.-l/2.2);float s=sin(k*.2)*a;o+=d/max(r,1.)*s*13.;ring+=cos(k*.2)*a;}}
   vec2 q=p+o,c=floor(q/uS),f=fract(q/uS);float id=h1(c),t=texture2D(uN,(c+.5)*uS/uR).r;t=smoothstep(.35,.65,t);
   float aa=fwidth(q.x/uS)+.02;vec2 b=min(f,1.-f);float gr=smoothstep(.035,.035+aa*1.6,min(b.x,b.y));float bev=(b.x<b.y?(f.x<.5?1.:-1.):(f.y<.5?1.:-1.))*smoothstep(.13,.04,min(b.x,b.y));
   vec3 A=mix(vec3(.30,.74,.76),vec3(.42,.84,.84),id);A=mix(A,vec3(.56,.91,.88),step(.9,h1(c+7.)));vec3 W=mix(vec3(.80,.94,.90),vec3(.93,.99,.95),id);
   vec3 C=mix(A,W,t)+bev*.035;C=mix(mix(vec3(.56,.88,.87),vec3(.76,.93,.91),t),C,gr);
   float v=length((p/uR-vec2(.46,.3))*vec2(1.,.95));C*=mix(1.05,.86,smoothstep(.15,.95,v));C=mix(C,vec3(.10,.55,.62),.03+.42*smoothstep(.3,1.,p.y/uR.y));
   float k=caustic(mod((p+o*.6)*.0115,6.2832)-250.,uT*.5);C+=vec3(.85,1.,.88)*k*.34;C+=ring*.16;C=mix(C,vec3(.62,.90,.87),.42*smoothstep(110.,20.,p.y));
   vec3 N=normalize(vec3(-g*16.,1.));C+=pow(max(dot(N,normalize(vec3(-.32,-.44,.84))),0.),42.)*.13;
   gl_FragColor=vec4(C,1.);}`}));fl.position.z=-900;fl.renderOrder=-5;sc.add(fl);
 const sh=await X.get('s.webp'),sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:sh}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=vec4(.02,.36,.44,texture2D(m,u).r*.30);}'}),sg=new T.PlaneGeometry(254,142);
 const make=kitchen(X,innerWidth<700?6:4),N=innerWidth<700?10:16,fish=[...Array(N)].map((_,i)=>{const o=make({fill:i%6,k:[.84,1,1.14][i%3],water:uT}),s=new T.Mesh(sg,sm);s.renderOrder=-4;sc.add(s,o);return{m:o,s,x:Math.random(),y:Math.random(),a:Math.random()*6.3,v:.6+Math.random()*.5,p:Math.random()*9,z:.74+(i%5)*.13,f:i%6,o:0,e:0,yaw:null}});
 const bg=new T.SphereGeometry(1,14,10),bm=new T.MeshPhysicalMaterial({color:'#eafffb',transparent:true,opacity:.34,roughness:.05,envMapIntensity:2.4,depthWrite:false}),bub=[];
 const word=()=>{const W=cv.clientWidth,H=cv.clientHeight,s=getComputedStyle(h1);tx.width=Math.round(W/2);tx.height=Math.round(H/2);const c=tx.getContext('2d');c.scale(.5,.5);c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';let z=parseFloat(s.fontSize);c.font=`${s.fontWeight} ${z}px ${s.fontFamily}`;const w=c.measureText(h1.textContent).width;if(w>W*.92){z*=W*.92/w;c.font=`${s.fontWeight} ${z}px ${s.fontFamily}`}c.fillText(h1.textContent,W/2,H*(W<700?.44:.5));tt.dispose();tt.needsUpdate=true};
 document.fonts.load('76px HF','뻐끔').then(()=>{word();go()});addEventListener('langchange',()=>setTimeout(()=>{word();go()},30));
 let mx=-1,my=-1,crumb=null,ready=0;const tip=$('#tip'),name=o=>{tip.textContent=`${F[o.f][0]}! ${F[o.f][1]}`};hero.classList.add('live');
 const go=K.loop(cv,(t,d)=>{const big=fit(r,cv),W=cv.clientWidth,H=cv.clientHeight,u=clamp(W/1500,.44,.9);
  if(big){cam.right=W;cam.bottom=-H;cam.updateProjectionMatrix();fl.scale.set(W,H,1);fl.position.set(W/2,-H/2,-900);fl.material.uniforms.uR.value.set(W,H);fl.material.uniforms.uS.value=W<700?13:clamp(W/80,15,22);word();if(!ready){const C=Math.ceil(Math.sqrt(N*W/H)),R=Math.ceil(N/C);fish.forEach((f,i)=>{f.x=(i%C+.5+(f.x-.5)*.5)/C*W;f.y=H*(.13+.74*(Math.floor(i/C)+.5+(f.y-.5)*.5)/R)});ready=1}else fish.forEach(f=>{f.x=clamp(f.x,0,W);f.y=clamp(f.y,40,H-20)})}
  uT.value=K.rm?3:t;for(const q of rip)q.z+=d;if(crumb&&(crumb.l-=d)<0)crumb=null;const q=crumb?2.2:1;
  fish.forEach((f,i)=>{f.o=Math.max(0,f.o-d);const sp=d*60*f.v*(f.o?.1:1.5);let ax=Math.cos(f.a),ay=Math.sin(f.a)*.6;if(crumb){const dx=crumb.x-f.x,dy=crumb.y-f.y,l=Math.hypot(dx,dy)||1,k=.16*(l>60?1:-1);ax+=dx/l*k;ay+=dy/l*k}else if(mx>=0&&!f.o){const dx=f.x-mx,dy=f.y-my,l=Math.hypot(dx,dy)||1;if(l<150){ax+=dx/l*.05;ay+=dy/l*.05}}
   for(const g of fish)if(g!==f){const dx=f.x-g.x,dy=f.y-g.y,l=dx*dx+dy*dy*2;if(l<26000*u*u){ax+=dx/900;ay+=dy/620}}
   /* 왼쪽 아래 글 자리는 비켜 감 */if(!crumb&&f.x<W*(W<700?.8:.44)&&f.y>H*(W<700?.76:.68)){ay-=.08;ax+=.02}if(f.x<70)ax+=.08;if(f.x>W-70)ax-=.08;if(f.y<110)ay+=.06;if(f.y>H-90)ay-=.06;f.a=Math.atan2(ay/.6,ax)+(K.rm?0:Math.sin(t*.6+f.p)*.006);if(!K.rm){f.x=clamp(f.x+Math.cos(f.a)*sp*q,-60,W+60);f.y=clamp(f.y+Math.sin(f.a)*.55*sp*q,40,H-20)}
   /* 방향을 바꿀 때는 몸을 실제로 돌립니다 */
   const s=f.z*u,dir=Math.cos(f.a)<0?-1:1,ty=dir>0?0:Math.PI;f.yaw=f.yaw==null?ty:far(f.yaw,ty,7,d);f.e=K.rm?(f.o?1:0):far(f.e,f.o>.35?1:0,f.o>.35?9:7,d);const e=f.e<.004?0:f.e,cy=Math.cos(f.yaw);
   f.ph=(f.ph??f.p)+d*6.2*f.v*q*(1-e*.9);f.m.U.uS.value.set(f.ph,(K.rm?0:15)*(1-e),(K.rm?0:3.4)*(1-e));f.m.open(e,cy<0?-1:1);/* 가끔 깜빡이고, 누르거나 모일 때는 웃음 */f.m.smile(e>.02||crumb&&Math.hypot(crumb.x-f.x,crumb.y-f.y)<190||!K.rm&&(t+f.p*1.7)%(3.4+f.v)<.15);
   f.m.position.set(f.x,-f.y,e>.02?690:-700+i*(1300/N));f.m.rotation.set(.16,f.yaw+(K.rm?0:Math.sin(f.ph+.8)*.1)*(1-e),-Math.sin(f.a)*.34*dir*(1-e*.6),'ZXY');f.m.scale.setScalar(s*(1+e*.16));
   f.s.position.set(f.x+26*s+12,-f.y-74*s-10,-880);f.s.rotation.z=-Math.sin(f.a)*.3*dir;f.s.scale.set(s*Math.max(.34,Math.abs(cy))*(cy<0?-1:1)*(1+e*.1),s,1);f.s.material.side=T.DoubleSide;
   if(!K.rm&&Math.random()<d*.16&&bub.length<40)for(let n=0;n<3;n++){const b=new T.Mesh(bg,bm);b.position.set(f.x+104*s*cy,-f.y-2*s,750);b.l=-n*.16;b.z=(2.2+Math.random()*3.6)*(.7+u*.5);b.scale.setScalar(.001);bub.push(b);sc.add(b)}});
  for(let i=bub.length;i--;){const b=bub[i];b.l+=d;if(b.l>1.9){sc.remove(b);bub.splice(i,1);continue}if(b.l<0)continue;b.position.y+=d*(30+b.z*5);b.position.x+=Math.sin(b.l*7+b.z)*d*16;b.scale.setScalar(b.z*Math.min(1,b.l*6)*(1+b.l*.3))}
  r.render(sc,cam)});
 cv.addEventListener('pointermove',e=>{const p=K.pos(e,cv);mx=p.x*cv.clientWidth;my=p.y*cv.clientHeight});cv.addEventListener('pointerleave',()=>mx=-1);
 cv.addEventListener('click',e=>{const p=K.pos(e,cv),x=p.x*cv.clientWidth,y=p.y*cv.clientHeight,u=clamp(cv.clientWidth/1500,.44,.9);let b=null;for(const f of fish)if(Math.hypot((x-f.x)/(118*f.z*u),(y-f.y)/(64*f.z*u))<1)b=f;rip[rn++%6].set(x,y,0);if(b){b.o=2.8;name(b)}else{crumb={x,y,l:3};tip.textContent='반죽 부스러기다! 다 모여!'}if(K.rm){go();if(b)setTimeout(()=>{b.o=0;go()},2800)}})}
/* ── 속 고르기 ── */
const q=[2,1,0,0,0,0];$('#fl').innerHTML=F.map((f,i)=>`<li><img src="img/c${i}.webp" width="760" height="563" alt="" loading="lazy" decoding="async"><h3>${f[0]}</h3><p>${f[1]}<br><b>${K.won(f[2])}</b></p><div class="qty"><button type="button" aria-label="${f[0]} 빼기">−</button><output>0</output><button type="button" aria-label="${f[0]} 담기">+</button></div></li>`).join('');
$$('#fl li').forEach((l,i)=>{const[a,b]=$$('button',l);a.onclick=()=>{q[i]=Math.max(0,q[i]-1);bag()};b.onclick=()=>{q[i]=Math.min(9,q[i]+1);bag()}});
const pic={};for(const n of['b0','b1','b2','bag','bagb'])K.load(`img/${n}.webp`).then(i=>{pic[n]=i;bag()},()=>{});
function bag(){const n=q.reduce((a,b)=>a+b,0),p=q.reduce((a,b,i)=>a+b*F[i][2],0)-Math.floor(n/3)*500;$$('#fl output').forEach((o,i)=>o.textContent=q[i]);$('#bn').textContent=n?q.map((v,i)=>v?`${F[i][0]} ${v}`:'').filter(Boolean).join(', '):'봉투가 비었어요';$('#bp').textContent=K.won(p);if(!pic.bag||!pic.bagb||!pic.b0||!pic.b1||!pic.b2)return;
 const cv=$('#bg');K.size(cv,2);const c=cv.getContext('2d'),s=cv.width/460;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,460,400);c.imageSmoothingQuality='high';
 c.save();c.filter='blur('+9*s+'px)';c.fillStyle='#8a4a0866';c.beginPath();c.ellipse(238,386,150,9,0,0,7);c.fill();c.restore();
 c.translate(230,392);c.scale(1.12,1.12);c.translate(-230,-392);c.drawImage(pic.bagb,62,139,336,109.6);const L=Math.min(n,8),rows=Math.ceil(L/4);
 for(let i=0;i<L;i++){/* 봉투 안쪽은 가림 */const row=Math.floor(i/4),back=rows-1-row,cnt=Math.min(4,L-row*4),x=230+((i%4)-(cnt-1)/2)*64+(row%2)*14,y=202-back*50+((i*29)%7)*2;c.save();c.beginPath();c.rect(-20,-60,500,300);c.clip();c.translate(x,y);c.rotate(-1.57+((i*37)%9-4)*.055);c.shadowColor='#3a170088';c.shadowBlur=9*s;c.shadowOffsetX=2*s;c.shadowOffsetY=3*s;c.drawImage(pic['b'+i%3],-122,-68.3,244,136.6);c.restore()}
 c.save();c.shadowColor='#4a200077';c.shadowBlur=8*s;c.shadowOffsetY=-2*s;c.drawImage(pic.bag,62,158,336,299.5*.76);c.restore();
 c.globalCompositeOperation='multiply';c.fillStyle='#d9481c';c.font=/ja|zh/.test(L10N.lang)?'800 58px "Hiragino Maru Gothic ProN","Pretendard Variable",sans-serif':'70px HF,sans-serif';c.textAlign='center';c.fillText(L10N.t('뻐끔'),230,290,220);c.fillStyle='#4b230c';c.font='700 15px Pretendard Variable,sans-serif';c.fillText(L10N.t('뜨거우니 호호 불어 드세요'),230,322,220);c.globalCompositeOperation='source-over'}
document.fonts.load('76px HF','뻐끔').then(bag);bag();addEventListener('resize',bag);addEventListener('langchange',bag);K.form($('#of'),f=>{const n=q.reduce((a,b)=>a+b,0);return n?`${f.get('n')}님, ${n}마리 구워 둘게요. 20분 뒤에 오세요. (샘플이라 실제로 접수되지는 않아요)`:'속을 먼저 골라 주세요.'});
/* ── 굽기 ── */
let bk=-1,res=null,paintMold=()=>{};const label=k=>k<.45?'아직 말랑말랑해요':k<.8?'조금만 더요':k<1.2?'지금이에요!':k<1.6?'앗, 뜨거워지는데요':'연기 나요!';
/* 익는 시간은 그림과 따로 흐릅니다 */
let last=0,cook=0;const tick=()=>{const n=performance.now();bk=Math.min(2,bk+Math.min(.5,(n-last)/1000)*.24);last=n;const s=label(bk);if($('#bs').textContent!==L10N.t(s)&&$('#bs').dataset.s!==s){$('#bs').dataset.s=s;$('#bs').textContent=s}$('#sz').classList.toggle('hot',bk>1.2);if(K.rm)paintMold()};
$('#bk').onclick=()=>{clearInterval(cook);$('#bs').dataset.s='';if(bk<0||res!==null){bk=0;res=null;last=performance.now();cook=setInterval(tick,60);$('#bk').textContent='꺼내기';$('#sz').hidden=false}else{res=bk;$('#sz').hidden=true;$('#bk').textContent='한 번 더';$('#bs').textContent=bk<.45?'속이 줄줄 새요. 다시 구울까요?':bk<.8?'부들부들 파시군요':bk<1.2?'딱 좋아요! 바로 장사하셔도 돼요':bk<1.6?'바삭 파는 이걸 찾아요':'이건 저희가 먹을게요'}paintMold()};
async function mold(){const md=$('#mold'),r=gl(md,{alpha:true});if(!r){md.classList.add('still');return}const X=await stuff,it=await X.get('iron.webp');r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMappingExposure=1.08;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(27,1.25,10,3000);sc.environment=room(r,'#b9a899','#5a3a22');sc.environmentIntensity=1.35;
 const L=new T.DirectionalLight('#ffe6c4',2.9);L.position.set(-190,380,210);L.castShadow=true;Object.assign(L.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:50,far:1000});L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.0006;L.shadow.normalBias=1.2;L.shadow.radius=5;sc.add(L);const fire=new T.PointLight('#ff7a28',0,620,1.1);fire.position.set(0,-58,70);sc.add(fire);
 const im=(bump)=>new T.MeshStandardMaterial({color:'#6f655f',metalness:.7,roughness:.4,normalMap:it,normalScale:new T.Vector2(bump,bump),side:T.DoubleSide});
 /* 철판: dir 1이면 위로 벌어진 오목한 면. flip은 앞뒤로 뒤집은 그림(뚜껑) */
 const plate=(amp,flip)=>{const g=new T.PlaneGeometry(300,180,120,72),p=g.attributes.position;g.rotateX(-Math.PI/2);for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const qx=Math.max(Math.abs(x)-122,0),qz=Math.max(Math.abs(z)-62,0),l=Math.hypot(qx,qz);p.setY(i,thick(x,flip?z:-z)*amp);if(l>28){const k=28/l;p.setX(i,Math.sign(x)*(Math.abs(x)-qx+qx*k));p.setZ(i,Math.sign(z)*(Math.abs(z)-qz+qz*k))}}if(flip){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}g.computeVertexNormals();return g};
 const skirt=h=>{const s=new T.Shape(),a=150,b=90,c=28;s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.absarc(a-c,-b+c,c,-Math.PI/2,0);s.lineTo(a,b-c);s.absarc(a-c,b-c,c,0,Math.PI/2);s.lineTo(-a+c,b);s.absarc(-a+c,b-c,c,Math.PI/2,Math.PI);s.lineTo(-a,-b+c);s.absarc(-a+c,-b+c,c,Math.PI,Math.PI*1.5);const P=s.getSpacedPoints(160),p=[],q=[];P.forEach((v,i)=>{p.push(v.x,0,v.y,v.x*.985,-h,v.y*.985);if(i<P.length-1){const j=i*2;q.push(j,j+1,j+2,j+1,j+3,j+2)}});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(q);g.computeVertexNormals();return g};
 const plain=new T.MeshStandardMaterial({color:'#5d534d',metalness:.62,roughness:.48,side:T.DoubleSide}),wood=new T.MeshPhysicalMaterial({color:'#9a5f31',roughness:.5,clearcoat:.3}),rod=new T.MeshStandardMaterial({color:'#8d8580',metalness:1,roughness:.35});
 const grip=(x,z0)=>{const g=new T.Group,a=new T.Mesh(new T.CylinderGeometry(6,6,60,16),rod),b=new T.Mesh(new T.CapsuleGeometry(13,66,8,24),wood),c=new T.Mesh(new T.CylinderGeometry(14,14,9,24),rod);a.position.z=z0+Math.sign(z0)*24;b.position.z=z0+Math.sign(z0)*88;c.position.z=z0+Math.sign(z0)*49;for(const m of[a,b,c])m.rotation.x=Math.PI/2;g.add(a,b,c);g.position.set(x,-14,0);return g};
 const base=new T.Group,lid=new T.Group,hin=new T.Group;base.add(new T.Mesh(plate(-1,false),im(1)),new T.Mesh(skirt(34),plain),grip(48,90));
 /* 뚜껑: 경첩을 축으로 돌아 덮임. 바깥면에는 붕어빵이 볼록하게 새겨짐 */
 const back=new T.Mesh(plate(-.55,true),im(-.55));back.position.y=-34;lid.add(new T.Mesh(plate(-1,true),im(1)),new T.Mesh(skirt(34),plain),back,grip(-48,-90));lid.position.z=-94;hin.position.set(0,1.5,-94);hin.add(lid);
 for(const x of[-96,96]){const h=new T.Mesh(new T.CylinderGeometry(8,8,44,20),rod);h.rotation.z=Math.PI/2;h.position.set(x,-1,-94);sc.add(h)}
 const all=new T.Group,f=kitchen(X,2)({fill:0,k:0});all.add(base,hin,f);sc.add(all);all.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
 /* 김과 연기 */
 const pc=document.createElement('canvas');pc.width=pc.height=128;{const c=pc.getContext('2d');for(let i=0;i<26;i++){const a=i*2.4,d=Math.sqrt(i/26)*34,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,g=c.createRadialGradient(x,y,0,x,y,30);g.addColorStop(0,'#ffffff1c');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)}}const pt=new T.CanvasTexture(pc),st=[...Array(16)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:pt,transparent:true,depthWrite:false}));s.q=i/16;s.x=((i*61)%17/17-.5)*230;sc.add(s);return s});
 const rot=Math.PI*.31;let a=rot,lift=0,pour=0;const Q=new T.Quaternion,Qe=new T.Euler,smoke=new T.Color;
 const go=paintMold=K.loop(md,(t,d)=>{if(fit(r,md)){cam.aspect=md.clientWidth/md.clientHeight;cam.updateProjectionMatrix()}const on=bk>=0&&res===null,out=res!==null,now=K.rm;
  pour=on?Math.min(1,now?1:pour+d*1.9):out?1:0;a=now?(on?Math.PI:rot):far(a,on&&pour>=.75?Math.PI*.995:rot,on?4.6:6.5,d);lift=now?(out?1:0):far(lift,out?1:0,out?3.4:20,d);if(on&&lift<.02)lift=0;
  hin.rotation.x=a;f.visible=bk>=0;f.k(out?res:Math.max(0,bk));f.smile(out&&res>=.8&&res<1.2);const P=ease(pour),e=ease(clamp(lift));
  f.scale.set(mix(mix(.3,.985,P),.98,e),mix(mix(.3,.985,P),.98,e),mix(mix(.12,.97,P),1,e));f.position.set(0,mix(-.5,78,e)+(now?0:Math.sin(t*1.5)*3*e),mix(0,42,e));f.rotation.set(mix(-Math.PI/2,-.52,e),(now?-.2:Math.sin(t*.7)*.32)*e,.07*e);
  cam.position.set(-70,545,715);cam.lookAt(0,40,-6);fire.intensity=(on?2600:out?300:1100)*(1+(now?0:Math.sin(t*11)*.06+Math.sin(t*17.3)*.05));
  const hot=bk>1.35&&!out||out&&res>1.35,am=on?clamp(.25+bk*.5):out?.55*(1-clamp((lift-.9)*2)*.3):.12;for(const s of st){const q=now?s.q:(t*.22+s.q)%1;s.position.set(s.x*(1+q*.2)+Math.sin(t*1.2+s.q*20)*10*q,10+q*190+(out?50:0),20-q*30);s.scale.setScalar(50+q*130);s.material.opacity=am*Math.sin(Math.PI*Math.min(1,q*1.05))*(hot?1:.62);s.material.color.copy(smoke.set(hot?'#6d6461':'#ffffff'))}
  r.render(sc,cam)})}
pond();mold();
const WK=[['월','쉬어요','반죽하는 날'],['화','망원시장 입구','15~20시'],['수','한강공원 계단 앞','15~20시'],['목','망원시장 입구','15~20시'],['금','합정역 7번 출구','16~22시'],['토','망원우체국 옆','13~21시'],['일','한강공원 계단 앞','13~19시']],td=(new Date().getDay()+6)%7;$('#wk').innerHTML=WK.map((w,i)=>`<li class="${i===td?'on':''}${i?'':' off'}"><b>${w[0]}</b>${i===td?'<small>오늘</small>':''}<span>${w[1]}<br><small>${w[2]}</small></span></li>`).join('');
