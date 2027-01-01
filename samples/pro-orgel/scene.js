/* 오르골 3D. 태엽통, 톱니, 바람개비(속도 조절), 원통, 빗을 직접 깎아 만든 모형입니다.
   make(canvas) → { pins(pat), draw(상태, 초, 간격), view(이름), spin(각도) }. 상태: pos(원통 칸), power(태엽 0~1), lift(빗살 흔들림) */
import * as T from './three.module.min.js';
const PI=Math.PI,TAU=PI*2,mix=(a,b,t)=>a+(b-a)*t;
export const ST=32,TURNS=3;
const FLOOR=-1.36,CZ=-.35,CY=.08,NX=n=>(n-3.5)*.265;
/* 보는 자리: ry 몸통 각도, to 바라보는 곳, d 거리, el 올려다보는 각도, sh 화면에서 옆으로 미는 양 */
const VIEWS={all:{ry:-.62,to:[.12,-.3,0],d:14.2,el:.37,sh:.165},spring:{ry:-1.02,to:[1.9,.02,-.3],d:6.3,el:.2,sh:.2},comb:{ry:-.3,to:[-.25,.02,.3],d:6,el:.52,sh:.17}};

const paper=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(...rep);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
/* 결: 가늘고 긴 줄. 금속을 사포로 민 자국 */
const brushed=()=>paper(512,512,(x,w,h)=>{x.fillStyle='#8c8c8c';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=rnd()*255|0;x.fillStyle=`rgba(${v},${v},${v},.13)`;x.fillRect(rnd()*w-120,rnd()*h,90+rnd()*360,rnd()<.15?1.6:.8)}});
const walnut=()=>paper(1024,512,(x,w,h)=>{x.fillStyle='#4b2716';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){const y=rnd()*h,a=4+rnd()*12,p=rnd()*6,f=1+rnd()*1.4;x.strokeStyle=rnd()<.6?`rgba(24,9,4,${.08+rnd()*.3})`:`rgba(150,86,46,${.05+rnd()*.16})`;x.lineWidth=.6+rnd()*3.2;x.beginPath();for(let k=0;k<=w;k+=32)x.lineTo(k,y+Math.sin(k/w*TAU*f+p)*a+Math.sin(k/90+p)*1.6);x.stroke()}for(let i=0;i<2600;i++){x.fillStyle='rgba(14,5,2,.34)';x.fillRect(rnd()*w,rnd()*h,5+rnd()*22,.8)}});
/* 바닥판 새김: 테두리 두 줄, 덩굴, 가운데 눈 결정 무늬 */
const engraving=(ink,base)=>paper(2048,1130,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.strokeStyle=ink;x.lineCap='round';const r=(m,l)=>{x.lineWidth=l;x.beginPath();x.roundRect(m,m,w-2*m,h-2*m,70);x.stroke()};r(44,10);r(66,5);r(152,5);
 const curl=(px,py,s,d,a0)=>{x.beginPath();for(let i=0;i<=46;i++){const u=i/46,a=a0+d*u*TAU*1.35,q=s*(1-u*.93);x.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q)}x.stroke()};
 const leaf=(px,py,a,s)=>{x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.5,-s*.42,s,0);x.quadraticCurveTo(s*.5,s*.42,0,0);x.moveTo(0,0);x.lineTo(s*.8,0);x.stroke();x.restore()};
 const vine=(len,n,tr)=>{x.save();tr();for(let i=0;i<n;i++){const u=(i+.5)*len/n,up=i%2?1:-1;x.lineWidth=7;curl(u,0,30,up,up>0?PI:0);x.lineWidth=5.5;leaf(u+28,up*12,up*-.7,34);leaf(u-30,-up*10,PI+up*.7,30)}x.restore()};
 const a=106,L=w-360,V=h-360;vine(L,16,()=>x.translate(180,a));vine(L,16,()=>x.translate(180,h-a));vine(V,8,()=>{x.translate(a,180);x.rotate(PI/2)});vine(V,8,()=>{x.translate(w-a,180);x.rotate(PI/2)});
 for(const[cx,cy]of[[a,a],[w-a,a],[a,h-a],[w-a,h-a]]){x.save();x.translate(cx,cy);x.lineWidth=7;for(let k=0;k<6;k++){x.rotate(PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-34);x.moveTo(0,-20);x.lineTo(9,-30);x.moveTo(0,-20);x.lineTo(-9,-30);x.stroke()}x.restore()}});

const rrShape=(w,d,r)=>{const s=new T.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,PI/2,PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5);return s};
/* 모서리를 깎은 판. 아랫면이 y=0 */
const slab=(shape,h,b=.03,seg=4)=>{const g=new T.ExtrudeGeometry(shape,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:seg,curveSegments:20});g.rotateX(-PI/2);g.translate(0,b,0);return g};
const box=(w,h,d,b=.02,r=.03)=>slab(rrShape(w,d,r),h,b,3);
/* 옆으로 누운 회전체. [반지름, x] 목록 */
const turned=(p,seg=96)=>{if(p[0][1]>p[p.length-1][1])p=[...p].reverse();const g=new T.LatheGeometry(p.map(([r,x])=>new T.Vector2(r,x)),seg);g.rotateZ(-PI/2);return g};
/* 톱니바퀴(축은 x). 살 사이는 뚫려 있습니다 */
const gear=(r,n,h,spokes=5,hub=.16,rim=.12)=>{const s=new T.Shape(),t=TAU/n,k=r>.3?.055:.045;for(let i=0;i<n;i++){const a=i*t;for(const[q,u]of[[r,0],[r,.24],[r+k,.36],[r+k,.62],[r,.76]])s[i||u?'lineTo':'moveTo'](Math.cos(a+u*t)*q,Math.sin(a+u*t)*q)}s.closePath();
 if(spokes)for(let i=0;i<spokes;i++){const a=i/spokes*TAU,w=TAU/spokes,o=r-rim,p=new T.Path(),g1=.045/o,g2=.045/hub;p.absarc(0,0,o,a+g1,a+w-g1,false);p.absarc(0,0,hub,a+w-g2,a+g2,true);p.closePath();s.holes.push(p)}
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:14});g.translate(0,0,-h/2);g.rotateY(PI/2);return g};

/* 태엽: 둥글게 말린 강철 띠. 감으면 축에 모이고, 풀리면 통 벽에 붙습니다 */
function mainspring(mat){const N=720,W=.34,TH=.0135,P=new Float32Array((N+1)*6*3),Q=new Float32Array(P.length),ix=[];
 for(let i=0;i<N;i++)for(let f=0;f<3;f++){const a=i*6+f*2,b=a+6;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(),1.2);
 const set=p=>{const turns=7+TURNS*p,A0=.115,R=.555;let j=0;for(let i=0;i<=N;i++){const u=i/N,a=-(1-u)*turns*TAU,loose=u<.16?mix(A0,.27,u/.16):mix(.27,R,(u-.16)/.84),e=Math.max(0,(u-.9)/.1),tight=mix(A0+.25*Math.pow(u/.9,.92),R,e*e*(3-2*e)),r=mix(loose,u<=.9?A0+.25*Math.pow(u/.9,.92):tight,p),c=Math.cos(a),s=Math.sin(a),o=r+TH,n=r-TH;
   /* 바깥 면, 안쪽 면, 보이는 옆면 */
   for(const[x,q,nx,nr]of[[-W/2,o,0,1],[W/2,o,0,1],[W/2,n,0,-1],[-W/2,n,0,-1],[W/2,o,1,0],[W/2,n,1,0]]){P[j]=x;P[j+1]=c*q;P[j+2]=s*q;Q[j]=nx;Q[j+1]=c*nr;Q[j+2]=s*nr;j+=3}}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;return -turns*TAU};
 const m=new T.Mesh(g,mat);m.userData.set=set;return m}

export function make(c,{still=false}={}){
 const rend=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:still});
 rend.toneMapping=T.ACESFilmicToneMapping;rend.toneMappingExposure=1.08;rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.shadowMap.autoUpdate=false;rend.autoClear=false;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,60),A=new T.Group();sc.add(A);
 /* 금속에 비칠 방: 어두운 벽, 따뜻한 등 두 개, 눈빛이 드는 창 */
 {const e=new T.Scene(),lit=(col,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  e.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({side:1,map:tex(paper(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#a79a98'],[.3,'#8d8596'],[.47,'#a58a70'],[.56,'#6a5040'],[1,'#3a281c']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,w,h)}),null,true)})));
  lit('#ffd9a0',13,7,3.2,-5,9,4);lit('#fff0d8',7,2,7,-10,3,3);lit('#ffe2b8',5,9,1,3,7,-6);lit('#9fb9ff',5.5,4,7,11,3,-1);lit('#c9d6ff',2.4,1.2,7,8,2,8);lit('#ffe0b4',2.2,16,2.2,0,2.6,12);lit('#fff3df',4.5,15,3,-1,8,-9);lit('#ffe6c2',3.4,2.2,5,10,2.5,5);
  const p=new T.PMREMGenerator(rend);sc.environment=p.fromScene(e,.012).texture;p.dispose();sc.environmentIntensity=.82}
 const key=new T.SpotLight('#ffdfae',230,40,.42,.7,2);key.position.set(-4.6,8.6,5.4);key.target.position.set(.2,-.4,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=4;key.shadow.camera.far=18;key.shadow.radius=5;key.shadow.bias=-.0004;key.shadow.normalBias=.012;sc.add(key,key.target);
 const rim=new T.DirectionalLight('#8fb0ff',1.5);rim.position.set(5,3.4,-6);sc.add(rim);

 const br=brushed(),hair=tex(br,[1,1]),hairX=tex(br,[3,1]);
 const M=(color,roughness,o={})=>new T.MeshStandardMaterial({color,roughness,metalness:1,...o});
 const gold=M('#f0c87c',.3,{roughnessMap:hair,bumpMap:hair,bumpScale:.25}),roll=M('#f3ce86',.3,{bumpMap:hairX,bumpScale:.16}),pol=M('#f6d08a',.13),dark=M('#8a6526',.34),steel=M('#dfe5ee',.24,{roughnessMap:hair,bumpMap:hair,bumpScale:.18}),shine=M('#eef2f8',.1),blue=M('#2a4bb0',.2),spr=M('#aebbd6',.2);
 const ruby=new T.MeshPhysicalMaterial({color:'#b3072b',roughness:.05,clearcoat:1,emissive:'#4a0010'}),grain=tex(walnut(),[.24,.36],true),wood=new T.MeshPhysicalMaterial({map:grain,roughness:.42,clearcoat:1,clearcoatRoughness:.09,envMapIntensity:.9});
 const add=(g,m,x=0,y=0,z=0,p=A)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const screw=(x,y,z,s=1,a=.5)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;q.scale.setScalar(s);A.add(q);const h=turned([[0,.06],[.07,.06],[.088,.045],[.095,.02],[.095,0]],32);h.rotateZ(PI/2);add(h,blue,0,0,0,q);add(new T.BoxGeometry(.15,.012,.02),M('#0c1436',.5),0,.058,0,q)};

 /* 받침: 호두나무, 황동 상감, 둥근 발 */
 add(slab(rrShape(5.5,3.5,.34),.16,.05),wood,0,-1.27,0);add(slab(rrShape(5.24,3.24,.3),.36,.045,6),wood,0,-1.13,0);
 add(slab(rrShape(5.27,3.27,.31),.035,.012),pol,0,-.98,0);
 for(const x of[-2.35,2.35])for(const z of[-1.4,1.4]){const f=add(new T.SphereGeometry(.13,24,16),pol,x,-1.28,z);f.scale.y=.62}
 add(slab(rrShape(4.72,2.72,.18),.1,.025),gold,0,-.77,0);
 {const top=new T.Mesh(new T.PlaneGeometry(4.6,2.54),M('#eec67a',.32,{map:tex(engraving('#5b3a10','#ffffff'),null,true),bumpMap:tex(engraving('#000','#fff')),bumpScale:.7,roughnessMap:hair}));top.rotation.x=-PI/2;top.position.y=-.667;top.receiveShadow=true;A.add(top)}
 for(const x of[-2.14,2.14])for(const z of[-1.14,1.14])screw(x,-.668,z,.8,x+z);

 /* 기둥: 구멍에 루비가 박힌 아치 */
 const post=x=>{const s=new T.Shape();s.moveTo(-.44,0);s.lineTo(.44,0);s.lineTo(.44,.1);s.bezierCurveTo(.3,.16,.25,.4,.235,.74);s.absarc(0,.745,.235,0,PI,false);s.bezierCurveTo(-.25,.4,-.3,.16,-.44,.1);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.09,bevelSize:.018,bevelThickness:.018,bevelSegments:3,curveSegments:20});g.translate(0,0,-.045);g.rotateY(PI/2);add(g,gold,x,-.665,CZ);for(const d of[-1,1]){const j=add(turned([[0,.02],[.05,.02],[.075,0]],28),ruby,x+d*.066,CY,CZ);if(d<0)j.rotation.y=PI;const e=add(turned([[.075,0],[.08,.025],[.11,.025],[.115,0]],32),pol,x+d*.06,CY,CZ);if(d<0)e.rotation.y=PI}};
 post(-1.42);post(1.2);

 /* 원통과 핀 */
 const cy=new T.Group();cy.position.set(-.12,CY,CZ);A.add(cy);add(new T.CylinderGeometry(.62,.62,2.2,128).rotateZ(PI/2),roll,0,0,0,cy);
 for(const s of[-1,1]){const d=add(turned([[0,.06],[.1,.06],[.12,.035],[.34,.035],[.37,.05],[.6,.05],[.645,.03],[.645,-.03],[.62,-.045]]),pol,s*1.115,0,0,cy);if(s<0)d.rotation.y=PI}
 for(const x of[-1.02,1.02])add(new T.TorusGeometry(.621,.007,8,128).rotateY(PI/2),dark,x,0,0,cy);
 const pg=turned([[0,.1],[.012,.1],[.019,.09],[.021,0]],10);pg.rotateZ(PI/2);const pins=new T.InstancedMesh(pg,shine,ST*8);pins.castShadow=true;cy.add(pins);const NO=-.0;
 const obj=new T.Object3D(),setPins=pat=>{let i=0;pat.forEach((r,s)=>r.forEach((v,n)=>{const a=PI/2-s/ST*TAU;obj.position.set(NX(n)+NO,Math.cos(a)*.615,Math.sin(a)*.615);obj.rotation.set(a,0,0);obj.scale.setScalar(v?1:.0001);obj.updateMatrix();pins.setMatrixAt(i++,obj.matrix)}));pins.instanceMatrix.needsUpdate=true};

 /* 빗: 스물네 개의 빗살. 왼쪽(낮은 음)이 깁니다 */
 const CX=-.12,tip=.345,TN=24,pit=.265/3,tl=i=>mix(.5,.27,i/(TN-1)),teeth=[];
 {const s=new T.Shape(),l=CX-1.16,r=CX+1.16,f=x=>-(tip+mix(.5,.27,(x-l)/(r-l)));s.moveTo(l,-1.2);s.lineTo(r,-1.2);s.lineTo(r,f(r));s.lineTo(l,f(l));s.closePath();add(slab(s,.07,.012,2),steel,0,.03,0)}
 for(let i=0;i<TN;i++){const q=new T.Group(),l=tl(i),x=CX+NX(0)-pit+i*pit;q.position.set(x,.062,tip+l+.02);A.add(q);const g=new T.BoxGeometry(.066,.034,l+.02,1,1,6);{const p=g.attributes.position;for(let k=0;k<p.count;k++){const u=(.5-p.getZ(k)/(l+.02));p.setX(k,p.getX(k)*mix(1,.62,u));p.setY(k,p.getY(k)*mix(1.5,.7,u))}g.computeVertexNormals()}add(g,steel,0,0,-(l+.02)/2,q);teeth.push(q)}
 add(box(2.44,.66,.42,.03,.05),gold,CX,-.665,1.02);for(const x of[-.92,0,.92])screw(CX+x,.095,1.04,.92,x*2+.4);

 /* 왼쪽: 큰 톱니, 작은 톱니, 바람개비 */
 const g1=new T.Group();g1.position.set(-1.74,CY,CZ);A.add(g1);add(gear(.55,48,.07,6),gold,0,0,0,g1);add(turned([[.05,-.1],[.15,-.08],[.15,.08],[.05,.1]],40),pol,0,0,0,g1);add(new T.CylinderGeometry(.045,.045,.5,20).rotateZ(PI/2),shine,.1,0,0,g1);
 /* 빗 받침 앞의 남색 법랑 판 */
 {const pq=paper(1024,128,(x,w,h)=>{x.fillStyle='#14245e';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle='#f0cd84';x.lineCap='round';x.lineWidth=5;x.strokeRect(12,12,w-24,h-24);x.lineWidth=2;x.strokeRect(22,22,w-44,h-44);x.translate(w/2,h/2);x.lineWidth=4;for(let k=0;k<6;k++){x.save();x.rotate(k*PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-32);x.moveTo(0,-17);x.lineTo(9,-27);x.moveTo(0,-17);x.lineTo(-9,-27);x.stroke();x.restore()}for(const d of[-1,1])for(let i=0;i<7;i++){const q=d*(66+i*54),up=i%2?1:-1;x.beginPath();for(let k=0;k<=30;k++){const u=k/30,a=u*6.6*d*up,o=20*(1-u*.9);x.lineTo(q+Math.cos(a)*o*d,Math.sin(a)*o)}x.stroke();x.beginPath();x.ellipse(q+27*d,up*9,11,4.5,up*d*.7,0,7);x.fill()}});
 const m=new T.Mesh(new T.PlaneGeometry(2.1,.2625*1.25),new T.MeshPhysicalMaterial({map:tex(pq,null,true),roughness:.35,metalness:.25,clearcoat:1,clearcoatRoughness:.06}));m.position.set(-.12,-.34,1.2315);A.add(m)}
 const G2=[-1.92,-.06,CZ+.72],g2=new T.Group();g2.position.set(...G2);A.add(g2);add(gear(.11,10,.15,0),shine,.16,0,0,g2);add(gear(.31,36,.045,4,.1,.08),gold,0,0,0,g2);add(new T.CylinderGeometry(.03,.03,.5,16).rotateZ(PI/2),shine,.1,0,0,g2);add(box(.07,.72,.2,.015,.03),gold,-1.68,-.665,G2[2]);
 const WZ=G2[2]+.385,fan=new T.Group();fan.position.set(G2[0],0,WZ);A.add(fan);add(new T.CylinderGeometry(.018,.018,1.2,14),shine,0,-.02,0,fan);{const k=[];for(let i=0;i<=90;i++)k.push(new T.Vector3(Math.cos(i*.5)*.032,-.28+i/90*.44,Math.sin(i*.5)*.032));add(new T.TubeGeometry(new T.CatmullRomCurve3(k),220,.012,6),shine,0,0,0,fan)}
 {const s=new T.Shape();s.moveTo(.02,-.09);s.bezierCurveTo(.1,-.15,.27,-.13,.27,0);s.bezierCurveTo(.27,.13,.1,.15,.02,.09);s.closePath();for(const r of[0,PI/2,PI,PI*1.5]){const g=new T.ExtrudeGeometry(s,{depth:.008,bevelSize:.004,bevelThickness:.004,bevelSegments:1});const b=add(g,pol,0,.42,0,fan);b.rotation.y=r}}
 add(new T.SphereGeometry(.035,16,12),ruby,G2[0],.6,WZ);add(box(.46,.045,.13,.012,.05),gold,G2[0]+.17,.56,WZ);add(box(.09,1.24,.12,.015,.03),gold,G2[0]+.36,-.665,WZ);screw(G2[0]+.36,.604,WZ,.55);

 /* 오른쪽: 태엽통과 열쇠 */
 const BX=1.72,drum=new T.Group();drum.position.set(BX,CY,CZ);A.add(drum);
 add(turned([[.05,-.24],[.585,-.24],[.6,-.22],[.6,.22],[.6,.24],[.64,.24],[.655,.225],[.655,-.28],[.63,-.3],[.05,-.3]]),pol,0,0,0,drum).material=Object.assign(pol.clone(),{side:2,roughness:.24});
 {const fl=add(new T.RingGeometry(.06,.6,96),M('#7d5a26',.5,{side:2}),-.235,0,0,drum);fl.rotation.y=PI/2}
 const gb=add(gear(.655,64,.07,0),gold,-.25,0,0,drum);gb.castShadow=false;
 const sp=mainspring(spr);sp.castShadow=true;drum.add(sp);
 const kg=new T.Group();kg.position.copy(drum.position);A.add(kg);add(new T.CylinderGeometry(.1,.1,.52,32).rotateZ(PI/2),shine,.02,0,0,kg);add(new T.CylinderGeometry(.06,.06,.9,28).rotateZ(PI/2),shine,.6,0,0,kg);
 add(turned([[.06,.66],[.105,.67],[.12,.7],[.12,.74],[.09,.77],[.09,.86],[.125,.9],[.125,.96],[.08,1.0],[.07,1.12]],40),pol,0,0,0,kg);
 {const ring=(y)=>{const s=new T.Shape();s.absellipse(0,0,.27,.29,0,TAU);const h=new T.Path();h.absellipse(.01,y>0?.02:-.02,.135,.15,0,TAU);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.035,bevelThickness:.035,bevelOffset:-.02,bevelSegments:6,curveSegments:40});g.translate(1.3,y,-.025);return g};add(ring(.255),pol,0,0,0,kg);add(ring(-.255),pol,0,0,0,kg);const b=add(new T.SphereGeometry(.105,28,20),pol,1.16,0,0,kg);b.scale.set(1.3,1,.8)}

 /* 검은 옻칠 탁자. 반쯤 비쳐서 아래에 뒤집어 그린 오르골이 반사처럼 보입니다 */
 const fade=paper(256,256,(x)=>{const g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ddd');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256)});
 const table=new T.Mesh(new T.CircleGeometry(11,72),new T.MeshStandardMaterial({color:'#04060f',roughness:.3,metalness:0,transparent:true,opacity:.84,alphaMap:new T.CanvasTexture(fade),envMap:sc.environment,envMapIntensity:.14}));table.rotation.x=-PI/2;table.position.y=FLOOR;table.receiveShadow=true;sc.add(table);
 const ao=new T.Mesh(new T.PlaneGeometry(7.6,5.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(paper(256,182,(x,w,h)=>{x.filter='blur(13px)';x.fillStyle='rgba(0,0,0,.95)';x.fillRect(40,34,w-80,h-68)})),transparent:true,depthWrite:false}));ao.rotation.x=-PI/2;ao.position.y=FLOOR+.004;A.add(ao);

 /* 창밖의 눈 */
 const dot=new T.CanvasTexture(paper(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffaa');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)})),flakes=(n,size,op,z0,z1)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([(rnd()-.5)*26,rnd()*11-1.2,mix(z0,z1,rnd())],i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({size,map:dot,transparent:true,opacity:op,depthWrite:false,color:'#dfe8ff'}));o.frustumCulled=false;sc.add(o);return{p,g,n,o}},snow=still?[]:[flakes(330,.085,.75,-11,-4),flakes(60,.2,.3,-9,-3)];

 let cur={...VIEWS.all,to:[...VIEWS.all.to]},goal=VIEWS.all,turn=0,vt=0,last=-9;const v=new T.Vector3(),e=new T.Euler();
 const place=(w,h)=>{const m=w<760,asp=w/h;cam.aspect=asp;const d=m?cur.d*Math.max(1,.92/asp)*1.09:cur.d*Math.max(1,1.5/asp);v.set(...cur.to).applyEuler(e.set(0,A.rotation.y,0));cam.position.set(v.x,v.y+Math.sin(cur.el)*d,v.z+Math.cos(cur.el)*d);cam.lookAt(v);cam.setViewOffset(w,h,m?0:-cur.sh*w,m?h*-.02:-h*.05,w,h);cam.updateProjectionMatrix()};
 const api={rend,sc,cam,A,VIEWS,pins:setPins,
  view(n){goal=VIEWS[n]||VIEWS.all;turn=0;vt=0},spin(d){turn+=d;vt=d},hold:false,
  pose(s,t,dt,rm){const k=rm?1:1-Math.exp(-dt*3.2);for(const q of['ry','d','el','sh'])cur[q]=mix(cur[q],goal[q],k);cur.to=cur.to.map((q,i)=>mix(q,goal.to[i],k));if(!api.hold){vt*=Math.exp(-dt*4);turn+=vt}
   A.rotation.y=cur.ry+turn+(rm?0:Math.sin(t*.25)*.05);cy.rotation.x=g1.rotation.x=s.pos/ST*TAU;g2.rotation.x=-g1.rotation.x*5+.1;fan.rotation.y=s.pos*5.2;
   if(Math.abs(s.power-last)>.0004){last=s.power;kg.rotation.x=sp.userData.set(s.power)}
   teeth.forEach((g,i)=>{const n=(i-1)/3,l=n%1?0:s.lift[n];g.rotation.x=-l*Math.cos(t*75)*.085});
   for(const f of snow){for(let i=0;i<f.n;i++){f.p[i*3+1]-=dt*(.34+(i%5)*.08);f.p[i*3]+=Math.sin(t*.7+i)*dt*.12;if(f.p[i*3+1]<-1.3)f.p[i*3+1]=9.5}f.g.attributes.position.needsUpdate=true}},
  paint(w,h,fixed){if(!fixed)place(w,h);rend.clear();/* 반사 */
   if(w>=760||fixed){A.scale.y=-1;A.position.y=2*FLOOR;table.visible=ao.visible=false;snow.forEach(f=>f.o.visible=false);rend.render(sc,cam);A.scale.y=1;A.position.y=0;table.visible=ao.visible=true;snow.forEach(f=>f.o.visible=true);rend.clearDepth()}
   rend.shadowMap.needsUpdate=true;rend.render(sc,cam)},
  draw(s,t,dt,rm,q=1){const w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio,1.75)*q;if(c._w!==w||c._h!==h||c._r!==r){c._w=w;c._h=h;c._r=r;rend.setPixelRatio(r);rend.setSize(w,h,false)}api.pose(s,t,dt,rm);api.paint(w,h)}};
 return api}
