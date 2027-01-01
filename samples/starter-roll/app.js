/* 돌돌: 고른 재료로 단면을 빚어(relief.js) 3D 김밥의 자른 면에 입힙니다. 썰기를 누르면 칼이 한 토막씩 썹니다. */
import * as T from './three.module.min.js';
import {section,single,maps,paint,fbm,noise,seed,R} from './relief.js?v=20270101';
const {$,$$,clamp,mix,won}=K;
const I={dan:['단무지',0],egg:['달걀지단',500],car:['볶은 당근',300],spi:['시금치',300],bur:['우엉조림',500],ham:['햄',700],tun:['참치마요',1200],kim:['볶음김치',800],che:['치즈',700],avo:['아보카도',1300],shr:['새우튀김',1500],pep:['청양고추',300]};
const PRE=[['기본',['dan','egg','car','spi','bur','ham']],['참치',['dan','egg','tun','car','bur']],['김치',['dan','kim','egg','ham','che']],['채소',['dan','avo','car','spi','bur','pep']]];
let pick=[...PRE[0][1]];
const c=$('#kim'),SZ=innerWidth<860?640:896,cv=()=>document.createElement('canvas'),M={color:cv(),normal:cv(),misc:cv()};let rel=section(SZ,pick);maps(rel,M);
let rend;try{rend=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true})}catch{c.hidden=$('#cut').hidden=true}
let redraw=()=>{},cutT=0,cutG=0,pop=0;
if(rend){rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.toneMapping=T.NeutralToneMapping;rend.toneMappingExposure=1.02;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60),AN=rend.capabilities.getMaxAnisotropy();
 /* 윤기에 비칠 작업실: 천장 조명 둘과 창 하나 */
 {const e=new T.Scene(),add=(w,h,x,y,z,col,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new T.Color('#8fae9f');add(40,40,0,-9,0,'#8a765a',.6);add(7,2.2,-4,8,2,'#fff4e2',13);add(2,7,8,5,-4,'#eaf6ff',7);add(9,1.2,2,7,-7,'#ffffff',9);add(3,5,-10,3,5,'#fff1dc',3.4);const g=new T.PMREMGenerator(rend);sc.environment=g.fromScene(e,.03).texture;sc.environmentIntensity=.62;g.dispose()}
 const L=new T.DirectionalLight('#fff0d8',2.6);L.position.set(-4,5,5);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-4.6,right:4.6,top:3.6,bottom:-3.6,near:1,far:16});L.shadow.radius=5;L.shadow.bias=-.0004;L.shadow.normalBias=.03;sc.add(L);
 const ct=(k,s)=>{const t=new T.CanvasTexture(k);if(s)t.colorSpace=T.SRGBColorSpace;t.anisotropy=AN;return t};
 const tc=ct(M.color,1),tn=ct(M.normal),tm=ct(M.misc);
 /* 그림을 만드는 도우미: f(x,y) → [높이, r,g,b, 거칠기] */
 const surf=(w,h,f,k)=>{const H=new Float32Array(w*h),a=[cv(),cv(),cv()],d=a.map(q=>{q.width=w;q.height=h;return q.getContext('2d').createImageData(w,h)});for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,e=n*4,o=f(i,j);H[n]=o[0];d[0].data[e]=o[1];d[0].data[e+1]=o[2];d[0].data[e+2]=o[3];d[2].data[e+1]=o[4]*255;d[0].data[e+3]=d[1].data[e+3]=d[2].data[e+3]=255}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,x=(H[j*w+(i+w-1)%w]-H[j*w+(i+1)%w])*k,y=(H[((j+h-1)%h)*w+i]-H[((j+1)%h)*w+i])*k,l=Math.hypot(x,y,1),e=n*4;d[1].data[e]=127.5+x/l*127.5;d[1].data[e+1]=127.5-y/l*127.5;d[1].data[e+2]=127.5+127.5/l}
  return a.map((q,i)=>{q.getContext('2d').putImageData(d[i],0,0);const t=ct(q,!i);t.wrapS=t.wrapT=T.RepeatWrapping;return t})};
 /* 구운 김: 성긴 결, 잔주름, 기름 바른 얼룩 */
 const nori=surf(1024,1024,(x,y)=>{const u=x/1024,v=y/1024,a=fbm(u*26,v*60),b=noise(u*170,v*95),f=noise(u*60+b*2,v*300),wr=Math.abs(noise(u*9,v*16+2)-.5)*2,hole=Math.max(0,noise(u*120+5,v*120)-.8)*5,g=.45+a*.6+f*.35-wr*.1;return[a*.9+f*.55+(1-wr)**4*1.1-hole*.5,15*g+hole*16,27*g+hole*30,13*g+hole*9,.3+a*.3+b*.12]},2.1);
 const side=new T.MeshPhysicalMaterial({map:nori[0],normalMap:nori[1],roughnessMap:nori[2],normalScale:new T.Vector2(.75,.75),roughness:1,clearcoat:.32,clearcoatRoughness:.34,clearcoatNormalMap:nori[1],clearcoatNormalScale:new T.Vector2(.35,.35)});
 const face=new T.MeshPhysicalMaterial({map:tc,normalMap:tn,normalScale:new T.Vector2(.85,.85),roughnessMap:tm,roughness:1,aoMap:tm,displacementMap:tm,displacementScale:.085,displacementBias:-.085,specularIntensity:.55,clearcoat:.07,clearcoatRoughness:.3,clearcoatNormalMap:tn,clearcoatNormalScale:new T.Vector2(.5,.5)});
 /* displacementMap은 R을 쓰므로 높이(B)를 읽게 바꿉니다 */
 face.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <displacementmap_vertex>','transformed+=normalize(objectNormal)*(texture2D(displacementMap,vDisplacementMapUv).b*displacementScale+displacementBias);')};
 /* 손으로 만 모양: 완전한 원이 아니라 바닥이 살짝 눌림 */
 const RR=.8,W=.5,N=8,sq=a=>RR*(1+.012*Math.sin(a*2+.6)+.008*Math.sin(a*3+1.3)-.03*Math.max(0,-Math.sin(a))**3);
 const disc=dir=>{const A=112,B=44,p=[],u=[],q=[],n=[];for(let i=0;i<=B;i++)for(let j=0;j<=A;j++){const a=j/A*Math.PI*2,r=(i/B)**.85,x=Math.cos(a),y=Math.sin(a);p.push(dir*W/2,y*r*sq(a),x*r*sq(a)*-dir);n.push(dir,0,0);u.push(.5+x*r*.4925,.5+y*r*.4925)}for(let i=0;i<B;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;q.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(q);return g};
 const tube=k=>{const A=112,B=5,p=[],u=[],q=[];for(let i=0;i<=B;i++)for(let j=0;j<=A;j++){const a=j/A*Math.PI*2,x=i/B-.5;p.push(x*W,Math.sin(a)*sq(a),Math.cos(a)*sq(a));u.push((k+i/B)*.16,j/A*1)}for(let i=0;i<B;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;q.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(q);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<=B;i++){const a=i*(A+1),b=a+A,y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(y,z);n.setXYZ(a,0,y/l,z/l);n.setXYZ(b,0,y/l,z/l)}return g};
 const fa=disc(1),fb=disc(-1),G=new T.Group(),S=[];
 /* 볶은 깨: 물방울 모양 */
 const sg=new T.SphereGeometry(1,14,10);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=1-.42*Math.max(0,x)**1.4;p.setXYZ(i,x*.05,p.getY(i)*.0145,p.getZ(i)*.028*k)}sg.computeVertexNormals()}
 const sm=new T.MeshPhysicalMaterial({color:'#fff',roughness:.46,clearcoat:.3,clearcoatRoughness:.4});seed(23);const O=new T.Object3D,cl=new T.Color;
 for(let i=0;i<N;i++){const o=new T.Group(),m=new T.Mesh(tube(i),side);m.castShadow=m.receiveShadow=true;o.add(m);for(const g of[fa,fb]){const f=new T.Mesh(g,face);f.castShadow=f.receiveShadow=true;o.add(f);(o.F??=[]).push(f)}
  const n=15,s=new T.InstancedMesh(sg,sm,n);for(let k=0;k<n;k++){const a=Math.PI/2+(R()+R()-1)*1.15,r=sq(a)+.009;O.position.set((R()-.5)*W*.84,Math.sin(a)*r,Math.cos(a)*r);O.rotation.set(Math.PI/2-a+(R()-.5)*.3,R()*6.28,(R()-.5)*.2);O.scale.setScalar(.82+R()*.4);O.updateMatrix();s.setMatrixAt(k,O.matrix);s.setColorAt(k,cl.set(['#ecd3a0','#dfbd80','#f3e2bb','#cfa566'][R()*4|0]))}s.castShadow=true;o.add(s);S.push(o);G.add(o)}
 /* 도마 */
 const wood=surf(1024,512,(x,y)=>{const u=x/1024,v=y/512,w=fbm(u*3,v*5)*2.2+v*13,ring=Math.abs((w%1)-.5)*2,f=noise(u*34,v*420),p=Math.max(0,noise(u*16,v*420+4)-.8)*3,k=.84+ring*.13+f*.1-p*.16;return[f*.4-p*1.3,196*k,137*k,83*k*(.95+ring*.05),.5+f*.14-ring*.05]},1.3);wood.forEach(t=>{t.repeat.set(.145,.265);t.offset.set(.5,.5)});
 const sh=new T.Shape(),bw=3.2,bh=1.72,br=.34;sh.moveTo(-bw+br,-bh);sh.lineTo(bw-br,-bh);sh.quadraticCurveTo(bw,-bh,bw,-bh+br);sh.lineTo(bw,bh-br);sh.quadraticCurveTo(bw,bh,bw-br,bh);sh.lineTo(-bw+br,bh);sh.quadraticCurveTo(-bw,bh,-bw,bh-br);sh.lineTo(-bw,-bh+br);sh.quadraticCurveTo(-bw,-bh,-bw+br,-bh);
 const bd=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.2,bevelSize:.06,bevelThickness:.06,bevelSegments:5,curveSegments:16}),new T.MeshStandardMaterial({map:wood[0],normalMap:wood[1],roughnessMap:wood[2],roughness:1,normalScale:new T.Vector2(.5,.5)}));bd.rotation.x=-Math.PI/2;bd.position.y=-RR-.25;bd.receiveShadow=bd.castShadow=true;
 /* 칼 */
 const kn=new T.Group();{const s=new T.Shape();s.moveTo(-1.5,0);s.lineTo(1.05,0);s.quadraticCurveTo(1.55,.1,1.72,.62);s.lineTo(-1.5,.68);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:2});const b=new T.Mesh(g,new T.MeshStandardMaterial({color:'#eef2f2',metalness:.9,roughness:.3,envMapIntensity:1.8}));const h=new T.Mesh(new T.CapsuleGeometry(.15,1.15,8,20),new T.MeshPhysicalMaterial({color:'#4a2a18',roughness:.42,clearcoat:.4}));h.rotation.z=Math.PI/2;h.scale.z=.62;h.position.set(-2.2,.44,0);const r=new T.Mesh(new T.CylinderGeometry(.135,.15,.16,20),new T.MeshStandardMaterial({color:'#c9a45c',metalness:1,roughness:.3}));r.rotation.z=Math.PI/2;r.scale.z=.62;r.position.set(-1.54,.44,0);b.castShadow=h.castShadow=true;kn.add(b,h,r);kn.rotation.y=-Math.PI/2;kn.visible=false}
 const all=new T.Group();all.add(G,bd,kn);sc.add(all);const fl=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.24}));fl.rotation.x=-Math.PI/2;fl.position.y=-RR-.31;fl.receiveShadow=true;sc.add(fl);
 let ry=1.02-Math.PI,vy=0,down=null;c.onpointerdown=e=>{down=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(down!=null){vy=(e.clientX-down)*.007;ry+=vy;down=e.clientX;go()}};c.onpointerup=c.onpointercancel=()=>down=null;
 const E=t=>t*t*(3-2*t);/* 단추가 먼저 바뀌어 보이도록 그림은 바로 다음 순간에 다시 굽습니다 */let wait=0;redraw=()=>{clearTimeout(wait);wait=setTimeout(bake,30)};const bake=()=>{rel=section(SZ,pick);maps(rel,M);tc.needsUpdate=tn.needsUpdate=tm.needsUpdate=true;pop=1;go()};
 /* 써는 순서: 앞(+x)에서부터 일곱 번. cutT는 칼질 횟수, 7이 넘으면 토막이 벌어지고 앞의 둘이 눕습니다 */
 const END=9.2;
 const go=K.loop(c,(t,dt)=>{const w=c.clientWidth,h=c.clientHeight;if(c._w!==w||c._h!==h||c._q!==K.q){c._w=w;c._h=h;c._q=K.q;rend.setPixelRatio(Math.max(.6,Math.min(devicePixelRatio,1.75)*K.q));rend.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  if(K.rm)cutT=cutG*END;else if(cutG)cutT=Math.min(END,cutT+dt*(cutT<7?4.2:1.5));else cutT=Math.max(0,cutT-dt*9);
  if(down==null){vy*=.94;ry+=vy+(K.rm?0:Math.sin(t*.5)*.0009)}all.rotation.y=ry;pop=Math.max(0,pop-dt*2.6);
  const sp=E(clamp((cutT-6.6)/1.6));
  {const w=c._w,d=Math.max(10.1,9.6/cam.aspect)*(1+sp*(w<700?.16:.09));cam.position.set(0,d*.5,d*.9);cam.lookAt(w<700?-.34*sp:0,(w<700?.3:.45)-sp*(w<700?.08:.1),0)}
  S.forEach((o,i)=>{const d=clamp(cutT-(N-1-i),0,1),gp=E(d);/* 붙어 있는 안쪽 면은 숨김 */o.F[0].visible=i===N-1||cutT>N-2-i;o.F[1].visible=i===0||d>0;const x0=(i-3.5)*W,f=i>5?E(clamp((cutT-7-(7-i)*.35)/1.5)):0,ln=E(clamp((cutT-7.2)/1.6))*(i<6?1:0);
   o.position.set(x0+(i-3.5)*.03*gp+((i-2.5)*.06-.28)*sp,0,.56*sp);o.rotation.set(0,0,-.05*ln*(i-1)/4);
   if(f){const b=i-6;o.position.set(mix(x0,b?1.42:-.3,f),mix(0,W/2-RR+.01,f)+Math.sin(f*3.14)*.95,mix(0,b?-.9:-.84,f));o.rotation.set(0,f*(b?.7:-.5),f*Math.PI/2)}
   const s=1+Math.sin(pop*9)*pop*.07;o.scale.set(1,s,s)});
  const cutting=cutG&&!K.rm&&cutT<7.25;kn.visible=!!cutting;if(cutting){const k=Math.min(6,Math.floor(cutT)),f=clamp(cutT-k,0,1),x=(3.5-k)*W-W/2,nx=x-W*E(clamp((f-.72)/.28)),y=f<.36?mix(1.25,-RR,E(f/.36)):mix(-RR,1.25,E((f-.36)/.64));kn.position.set(nx,y+(cutT>7?(cutT-7)*6:0),mix(.35,-.3,f));kn.rotation.x=0;kn.rotation.z=0}
  rend.render(sc,cam)});
 $('#cut').onclick=()=>{cutG=cutG?0:1;$('#cut').textContent=cutG?'다시 말기':'썰기';go()}}

const price=()=>3000+pick.reduce((a,k)=>a+I[k][1],0);
$('#pre').innerHTML=PRE.map((p,i)=>`<button data-i="${i}">${p[0]}김밥</button>`).join('');$('#ing').innerHTML=Object.entries(I).map(([k,v])=>`<button data-k="${k}"><canvas width="128" height="128" aria-hidden="true"></canvas>${v[0]}<small>${v[1]?'+'+won(v[1]):'기본'}</small></button>`).join('');
$$('#ing button').forEach(b=>paint(single(168,b.dataset.k),$('canvas',b)));
function ui(m){$$('#ing button').forEach(b=>b.setAttribute('aria-pressed',pick.includes(b.dataset.k)));$('#cnt').textContent=m||`${pick.length}가지 / 최대 7`;$('#tot').textContent=won(price())}
$('#ing').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,i=pick.indexOf(k);if(i>=0)pick.splice(i,1);else if(pick.length<7)pick.push(k);else return ui('더 넣으면 터져요');ui();redraw()};$('#pre').onclick=e=>{const b=e.target.closest('button');if(b){pick=[...PRE[+b.dataset.i][1]];ui();redraw()}};ui();
let no=17;$('#go').onclick=()=>{no++;const d=new Date(),p=$('#paper');p.innerHTML=`<h3>돌돌</h3><p>번호 ${no} · ${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</p><ul><li><span>김, 밥, 참기름</span><span>3,000</span></li>${pick.map(k=>`<li><span>${I[k][0]}</span><span>${I[k][1].toLocaleString('ko-KR')}</span></li>`).join('')}</ul><p class="s"><span>합계</span><span>${won(price())}</span></p><canvas aria-hidden="true"></canvas><p>7분쯤 뒤에 불러 드릴게요.<br>샘플이라 실제 주문은 아니에요.</p>`;paint(section(390,pick),$('canvas',p));$('#rec').hidden=false;p.classList.remove('print');void p.offsetWidth;p.classList.add('print');$('#rec').scrollIntoView({behavior:K.rm?'auto':'smooth',block:'center'});p.focus({preventScroll:true})};
