/* 입체 붕어빵. 모양은 VOL(두께 지도), 겉면은 img/m.webp(R 구움, G 그늘, B 거칠기)와 img/n.webp(눌린 무늬),
   속은 img/f.webp(여섯 가지 단면)에서 옵니다. 길이 단위: 코에서 꼬리까지 약 230 */
import * as T from './three.module.min.js';
import {VOL} from './vol.js';
export {T};
const A=Uint8Array.from(atob(VOL.d),c=>c.charCodeAt(0)),VW=VOL.w,VH=VOL.h;
/* (x, y) 자리의 두께 절반. x는 머리 쪽이 +, y는 위가 + */
export const thick=(x,y)=>{const i=Math.round((x+126)/2),j=Math.round((62-y)/2);return i<0||j<0||i>=VW||j>=VH?0:A[j*VW+i]/9};
/* 몸통에 쓰는 두께: 가장자리에서 앞뒤가 맞붙음 */
const soft=(x,y)=>Math.max(0,thick(x,y)-2.5);
/* 구운 정도 k: 0 반죽, 1 노릇, 2 탐 */
export const tone=(u,k)=>{u.value.set(k<1?.1+.9*k:1-.6*(k-1),k<1?0:.5*(k-1)*1.12)};
export const CAUSTIC=`float caustic(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;
const RAMP=`vec3 ramp(float t){vec3 c=mix(vec3(.97,.89,.70),vec3(.95,.74,.38),smoothstep(0.,.28,t));c=mix(c,vec3(.86,.52,.16),smoothstep(.28,.5,t));c=mix(c,vec3(.64,.31,.08),smoothstep(.5,.68,t));c=mix(c,vec3(.33,.14,.05),smoothstep(.68,.84,t));c=mix(c,vec3(.075,.05,.04),smoothstep(.84,1.05,t));return pow(c,vec3(2.2));}`;
export async function load(base='img/'){const L=new T.TextureLoader,g=async(n,srgb)=>{const t=await L.loadAsync(base+n);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};const[m,n,f,fn,fr,fc]=await Promise.all([g('m.webp'),g('n.webp'),g('f.webp',1),g('fn.webp'),g('fr.webp'),g('face.webp',1)]);return{m,n,f,fn,fr,fc,get:g}}
/* 몸통 반쪽. side: 1 머리, -1 꼬리 */
function half(side,st){const p=[],u=[],q=[],id=new Map,h=soft;
 for(const z of[1,-1]){const v=(x,y)=>{const k=x*1e4+y*10+z;if(!id.has(k)){id.set(k,p.length/3);p.push(x,y,z*h(x,y));u.push((x+126)/236,(y+62)/124)}return id.get(k)};
  for(let x=side>0?0:-124;x<(side>0?110:0);x+=st)for(let y=-60;y<62;y+=st){if(!thick(x,y)&&!thick(x+st,y)&&!thick(x,y+st)&&!thick(x+st,y+st))continue;const a=v(x,y),b=v(x+st,y),c=v(x,y+st),d=v(x+st,y+st);z>0?q.push(a,b,c,b,d,c):q.push(a,c,b,b,c,d)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(q);g.computeVertexNormals();
 /* 가른 자리의 법선은 이어진 몸처럼 */const n=g.attributes.normal,P=g.attributes.position;for(let i=0;i<P.count;i++)if(!P.getX(i)){const y=P.getY(i),s=P.getZ(i)>=0?1:-1,d=(h(0,y+4)-h(0,y-4))/8,e=(h(4,y)-h(-4,y))/8,l=Math.hypot(d,e,1);n.setXYZ(i,-e/l,-d/l,s/l)}return g}
/* 가른 면. 속이 조금 부풀어 나옴 */
function cut(side,f){const p=[],u=[],q=[],ys=[];for(let y=-60;y<=60;y+=2)if(soft(0,y))ys.push(y);const H=Math.max(...ys.map(y=>soft(0,y))),n=14,y0=ys[0],y1=ys[ys.length-1];
 for(const y of ys)for(let i=0;i<=n;i++){const a=i/n*2-1,z=a*soft(0,y),r=Math.hypot(z/H/.66,(y-(y0+y1)/2)/(y1-y0)*2/.84);p.push(-side*(r<1?7*(1-r*r)**.6:0),y,z);u.push((f+.5+a*soft(0,y)/H*.485)/6,(y-y0)/(y1-y0)*.985+.0075)}
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;side<0?q.push(a,c,b,b,c,d):q.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(q);g.computeVertexNormals();return g}
export function kitchen(X,st=4){const G={1:half(1,st),[-1]:half(-1,st)},FC={},fm=new T.MeshStandardMaterial({map:X.f,normalMap:X.fn,roughnessMap:X.fr,roughness:1,normalScale:new T.Vector2(1.1,1.1),side:T.DoubleSide});
 /* water: 물속이면 일렁이는 빛을 얹음 */
 return function fish({fill=0,k=1,water=null}={}){const U={uK:{value:new T.Vector2},uS:{value:new T.Vector3},uF:{value:0},uC:{value:X.fc},uT:water||{value:0},uW:{value:water?1:0}};tone(U.uK,k);
  const m=new T.MeshStandardMaterial({map:X.m,normalMap:X.n,roughness:1,normalScale:new T.Vector2(1,1),alphaTest:.5,alphaToCoverage:true,side:T.DoubleSide,shadowSide:T.FrontSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
   s.vertexShader='uniform vec3 uS;varying vec2 vP;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float bw=pow(clamp((106.-position.x)/230.,0.,1.),1.5);float bp=uS.x-position.x*.019;objectNormal=normalize(objectNormal+vec3(-uS.y*bw*.019*cos(bp)*-1.*objectNormal.z*-1.,0.,0.));`).replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.z+=uS.y*bw*sin(bp);transformed.y+=uS.z*bw*sin(bp);`).replace('#include <project_vertex>','#include <project_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xy;');
   s.fragmentShader=`uniform vec2 uK;uniform float uT,uW,uF;uniform sampler2D uC;varying vec2 vP;\n${RAMP}${CAUSTIC}\n`+s.fragmentShader.replace('#include <map_fragment>',`vec4 mm=texture2D(map,vMapUv);diffuseColor.rgb=ramp(mm.r*uK.x+uK.y);diffuseColor.a=mm.a;vec4 fc=texture2D(uC,vec2(vMapUv.x,(vMapUv.y+1.-uF)*.5));fc.a*=smoothstep(.3,.55,uK.x);diffuseColor.rgb=mix(diffuseColor.rgb,fc.rgb,fc.a);float ink=fc.a*(1.-smoothstep(.02,.3,fc.r));`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(mm.b*mix(1.,.9,uK.x)+.08,.2,1.),.24,ink);').replace('#include <aomap_fragment>',`float ao=mix(mm.g,1.,fc.a);reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.7);reflectedLight.indirectSpecular*=ao;reflectedLight.directSpecular*=ao;
   if(uW>0.)reflectedLight.directDiffuse*=.92+.55*caustic(mod(vP*.011,6.2832)-250.,uT*.5);`)};m.customProgramCacheKey=()=>'bungeo';
  const g=new T.Group,P={};for(const s of[-1,1]){const o=new T.Group,b=new T.Mesh(G[s],m),c=new T.Mesh(FC[s+'_'+fill]??=cut(s,fill),fm);c.visible=false;o.add(b,c);P[s]={o,b,c};g.add(o)}
  /* open(e, 방향): 0 닫힘 ~ 1 반으로 가름. 두 단면이 보는 쪽으로 열림 */
  /* 웃는 눈 1, 뜬 눈 0 */g.smile=v=>{U.uF.value=v?1:0};/* 몸은 살짝 짧고 통통하게 */for(const s of[-1,1])P[s].o.scale.set(.86,1,1.12);
  g.open=(e,d=1,ang=.74,gap=27)=>{for(const s of[-1,1]){/* 머리 쪽은 덜 돌려 얼굴이 보이게 */P[s].o.rotation.y=s*d*ang*e*(s>0?.5:1.25);P[s].o.position.x=s*gap*e;P[s].c.visible=e>.01}};g.U=U;g.P=P;g.k=v=>tone(U.uK,v);return g}}
/* 윤기에 비칠 밝은 방 */
export function room(r,sky='#dff4f0',floor='#c9975a'){const e=new T.Scene(),add=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new T.Color(sky).multiplyScalar(.55);add(40,40,0,-9,0,floor,.5);add(7,3,-4,7,5,'#fff6e6',9);add(3,7,8,3,3,'#ffffff',3);add(9,2,0,8,-6,'#ffffff',5);const g=new T.PMREMGenerator(r),t=g.fromScene(e,.04).texture;g.dispose();return t}
