/* 그린라인 비거리 체험의 입체 골프 코스 (three.js). 1단위 = 1m, 공은 -z 방향으로 날아가요. 사진이나 외부 모델 없이 모두 코드로 그려요. */
import * as T from './three.module.min.js';
const { sin, cos, abs, max, min, hypot, PI } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 };
const SUN = new T.Vector3(-.62, .34, -.52).normalize();
const mid = z => 3 * sin(z * .013), edge = z => 19 + 3 * sin(z * .021) + 2 * sin(z * .047 + 1.3);
const POND = [56, -205, 20, 34];
const pond = (x, z) => hypot((x - POND[0]) / POND[2], (z - POND[1]) / POND[3]) + .09 * sin(z * .17) + .07 * sin(x * .23);
function height(x, z) {
 const d = abs(x - mid(z)) - edge(z), k = ss(6, 55, d);
 let h = k * (3.2 + 3.4 * sin(x * .037 + 1) * sin(z * .023) + 2.2 * sin(x * .071 + z * .05) + min(60, max(0, d - 40)) * .1);
 h += ss(-330, -470, z) * 16 * (1 + .4 * sin(x * .03)); h *= ss(1, 1.9, pond(x, z)); return h - 2.2 * (1 - ss(.75, 1.12, pond(x, z)))
}
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
/* 벙커: x, z, 반지름 x, 반지름 z */
const BUNK = [[-29, -92, 6, 9], [30, -128, 7, 10], [-31, -176, 7, 12], [-28, -248, 8, 9]];

function groundMat(u) {
 const m = new T.MeshStandardMaterial({ roughness: .95, metalness: 0 });
 m.onBeforeCompile = s => {
  s.uniforms.uT = u;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT;${NOISE}
float mid(float z){return 3.*sin(z*.013);}float edg(float z){return 19.+3.*sin(z*.021)+2.*sin(z*.047+1.3);}
float bnk(vec2 p,vec4 b){vec2 q=(p-b.xy)/b.zw;return length(q)+.16*sin(atan(q.y,q.x)*3.+b.y)+.05*(vn(p*.9)-.5);}`)
  .replace('#include <color_fragment>', `
vec2 p=vW.xz;float far=length(vW-cameraPosition),fine=1.-smoothstep(25.,110.,far);
float n1=fbm(p*.045),n2=fbm(p*.35),n3=vn(p*vec2(7.,4.5)),n4=vn(p*vec2(23.,17.));
float grain=(n3-.5)*.34*(1.-smoothstep(60.,220.,far))+(n4-.5)*.5*fine;
float d=abs(p.x-mid(p.y))-edg(p.y)+(n2-.5)*1.6;
vec3 rough=mix(vec3(.050,.105,.022),vec3(.105,.165,.040),n1*1.1);rough=mix(rough,vec3(.20,.19,.065),smoothstep(.52,.8,n2)*.4*smoothstep(6.,26.,d));
rough*=1.+grain*1.5+(n2-.5)*.5;
vec3 cut=vec3(.095,.185,.042)*(1.+grain+(n2-.5)*.22);
float st=smoothstep(-.12,.12,sin((p.x-mid(p.y))*.62)),st2=smoothstep(-.12,.12,sin(p.y*.33));
vec3 fw=mix(vec3(.105,.225,.046),vec3(.150,.290,.066),mix(st,st2,.28))*(1.+grain*.7+(n1-.5)*.3);
float aFw=(1.-smoothstep(-.35,.35,d))*smoothstep(-24.,-27.,p.y),aCut=(1.-smoothstep(2.6,3.4,d))*smoothstep(-20.,-23.,p.y);
vec3 c=mix(rough,cut,aCut);c=mix(c,fw,aFw);
/* 티잉 구역 */
vec2 tq=abs(p-vec2(0.,1.))-vec2(6.5,8.);float tb=length(max(tq,0.))+min(max(tq.x,tq.y),0.);
c=mix(c,cut,1.-smoothstep(2.2,2.8,tb));c=mix(c,mix(vec3(.11,.24,.05),vec3(.15,.30,.07),smoothstep(-.1,.1,sin(p.x*1.6)))*(1.+grain*.8),1.-smoothstep(-.1,.15,tb));
/* 그린: 목표 거리를 따라 움직여요 */
vec2 gp=p-vec2(0.,uT);float ga=atan(gp.y,gp.x),gr=length(gp*vec2(1.,.86))+.9*sin(ga*2.+.6)+.5*sin(ga*3.);
c=mix(c,cut*1.12,1.-smoothstep(16.6,17.2,gr));c=mix(c,vec3(.125,.265,.060)*(1.+grain*.5),1.-smoothstep(14.2,14.5,gr));
vec3 gg=mix(vec3(.170,.345,.090),vec3(.205,.395,.108),smoothstep(-.1,.1,sin((gp.x+gp.y)*1.15)))*(1.+(n4-.5)*.14*fine+(n1-.5)*.12);c=mix(c,gg,1.-smoothstep(12.9,13.1,gr));
c*=mix(1.,.05,1.-smoothstep(.1,.13,length(gp)));
/* 벙커 */
float b=9.,inG=smoothstep(17.,21.,gr);${BUNK.map(v => `b=min(b,bnk(p,vec4(${v.map(n => n.toFixed(1)).join(',')}))+(1.-inG)*9.);`).join('')}
b=min(b,bnk(gp,vec4(-19.5,2.,4.6,7.)));b=min(b,bnk(gp,vec4(17.5,-9.,5.2,4.4)));
float sand=1.-smoothstep(.97,1.,b);vec3 sc=vec3(.66,.55,.38)*(.9+.14*vn(p*1.4)+(n4-.5)*.12*fine+.05*sin(p.y*9.+n2*6.)*fine);
c=mix(c,c*.72,(1.-smoothstep(1.,1.1,b))*(1.-sand));c=mix(c,sc*mix(.66,1.,smoothstep(1.,.84,b)),sand);
/* 50m마다 거리 선 */
float ln=abs(mod(-p.y+25.,50.)-25.),w=max(.11,far*.0011);float on=(1.-smoothstep(w,w*1.8,ln))*step(p.y,-30.)*step(-310.,p.y)*(1.-smoothstep(-.6,-.2,d));
c=mix(c,vec3(.86,.9,.8),on*.55*(1.-sand)*smoothstep(13.,13.4,gr));
diffuseColor.rgb=c;`)
 }; return m
}
/* 하늘: 낮은 해, 새털구름. 한 번만 그려서 배경 그림으로 써요 */
function sky(r) {
 const rt = new T.WebGLRenderTarget(2048, 1024, { type: T.HalfFloatType, generateMipmaps: false }); rt.texture.mapping = T.EquirectangularReflectionMapping;
 const m = new T.ShaderMaterial({ depthTest: false, uniforms: { s: { value: SUN } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform vec3 s;${NOISE}
void main(){float a=(v.x-.5)*6.2831853,e=(v.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));float y=max(d.y,0.);
vec3 c=mix(vec3(.92,.74,.52),vec3(.50,.66,.78),smoothstep(0.,.20,y));c=mix(c,vec3(.13,.31,.55),smoothstep(.1,.75,y));
float sd=max(dot(d,s),0.);c+=vec3(1.,.66,.34)*(pow(sd,6.)*.35+pow(sd,60.)*.7+pow(sd,1400.)*14.);
if(d.y>.005){vec2 q=d.xz/(d.y+.14);float w=fbm(q*.7+3.);float cl=fbm(q*vec2(1.1,1.9)+w*1.6);float k=smoothstep(.47,.80,cl)*smoothstep(.02,.16,d.y);
float li=fbm(q*vec2(1.1,1.9)+w*1.6+s.xz*.16);vec3 cc=mix(vec3(.62,.60,.64),vec3(1.25,1.08,.88),clamp(.5+(cl-li)*4.,0.,1.));cc+=vec3(1.,.6,.3)*pow(sd,5.)*.6;c=mix(c,cc,k*.82);}
if(d.y<0.)c=mix(c,vec3(.10,.14,.06),smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,1.);}` });
 const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; const sc = new T.Scene; sc.add(q); r.setRenderTarget(rt); r.render(sc, new T.Camera); r.setRenderTarget(null); m.dispose(); return rt.texture
}
function leafTex() {
 const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
 for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, d = Math.pow(rnd(), .6) * 112, x = 128 + cos(a) * d, y = 128 + sin(a) * d, l = 170 + rnd() * 85 | 0; g.save(); g.translate(x, y); g.rotate(rnd() * 6.28); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(0, 0, 11 + rnd() * 6, 4.5 + rnd() * 3, 0, 0, 6.3); g.fill(); g.restore() }
 const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t
}
/* 나무: 잎 묶음 카드를 타원체에 둘러 붙이고, 법선을 바깥으로 눕혀 덩어리처럼 빛을 받게 해요 */
function trees(list, tex) {
 const per = 132, pos = [], nor = [], uv = [], col = [], idx = []; const g = new T.Group;
 const tg = new T.CylinderGeometry(.5, 1, 1, 6); tg.translate(0, .5, 0);
 const tm = new T.InstancedMesh(tg, new T.MeshStandardMaterial({ color: 0x3a2c1f, roughness: 1 }), list.length), M = new T.Matrix4, v = new T.Vector3, r = new T.Vector3, up = new T.Vector3, n = new T.Vector3, C = new T.Color;
 list.forEach(([x, z, s, kind], i) => {
  const y = height(x, z) - .3, pine = kind > .6, H = s * (pine ? 1.5 : 1.05), R = s * (pine ? .27 : .46);
  tm.setMatrixAt(i, M.makeScale(s * .035, H * .6, s * .035).setPosition(x, y, z));
  C.setHSL(pine ? .30 : .225 + rnd() * .05, pine ? .30 : .44, pine ? .105 : .15 + rnd() * .05);
  const lobes = Array.from({ length: 7 }, (_, k) => { const a = k * 2.4 + i, e = k ? .55 + .3 * rnd() : 0; return [cos(a) * R * e, H * .60 + (k ? (rnd() - .42) * R * .95 : R * .3), sin(a) * R * e, R * (k ? .42 + rnd() * .22 : .62)] });
  for (let k = 0; k < per; k++) {
   const a = rnd() * 6.283; let px, py, pz, w, w2, t = rnd();
   if (pine) {
    const tier = k % 12, q0 = 1 - tier / 12.5; t = tier / 12; const q = R * q0 * (.25 + .75 * rnd()) * 1.15; px = cos(a) * q; pz = sin(a) * q; py = H * (.14 + .84 * t) - q * .32 + rnd() * H * .03; w = s * mix(.13, .035, t); w2 = w * .62;
    n.set(px, R * .55, pz).normalize(); r.set(cos(a), -.38 + rnd() * .2, sin(a)).normalize(); up.set(-sin(a), (rnd() - .5) * .9, cos(a)).normalize()
   } else {
    const o = lobes[k % 7], e = Math.acos(1 - 1.8 * t), q = o[3] * (.72 + .34 * Math.sqrt(rnd())); v.set(sin(e) * cos(a), cos(e), sin(e) * sin(a)); px = o[0] + v.x * q; py = o[1] + v.y * q * .86; pz = o[2] + v.z * q; w = w2 = s * (.085 + rnd() * .06);
    n.set(px, (py - H * .5) * 1.1, pz).normalize().lerp(v, .55).normalize(); up.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); r.crossVectors(up, v).normalize(); up.crossVectors(v, r).lerp(up, .55).normalize()
   }
   const b = pos.length / 3, sh = mix(.42, 1.2, pine ? clamp(hypot(px, pz) / R + t * .5) : clamp(.5 + (py - H * .55) / (1.9 * R))) * (.8 + rnd() * .4);
   for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + px + r.x * su * w + up.x * sv * w2, y + py + r.y * su * w + up.y * sv * w2, z + pz + r.z * su * w + up.z * sv * w2); nor.push(n.x, n.y, n.z); uv.push(su * .5 + .5, sv * .5 + .5); col.push(C.r * sh, C.g * sh, C.b * sh) }
   idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
  }
 });
 const bg = new T.BufferGeometry; bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); bg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); bg.setIndex(idx);
 const lm = new T.MeshStandardMaterial({ map: tex, alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: .9 });
 /* 양면 법선 뒤집기를 끄고, 해를 등진 잎에 빛이 비치게 */
 lm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.34,.30,.12);') };
 const leaves = new T.Mesh(bg, lm); leaves.castShadow = true; tm.castShadow = true; g.add(tm, leaves); return g
}
function blades(n) {
 const pos = [], col = [], idx = [], C = new T.Color;
 for (let i = 0; i < n; i++) {
  const a = rnd() * 6.28, x = (rnd() - .5) * 34, z = 12 - rnd() * 34; if (abs(x) < 6.9 && z > -7.4 && z < 9.4) continue;
  const h = .09 + rnd() * .15, w = .010 + rnd() * .008, lx = (rnd() - .5) * .12, lz = (rnd() - .5) * .12, b = pos.length / 3; C.setHSL(.23 + rnd() * .05, .5, .10 + rnd() * .09);
  pos.push(x - cos(a) * w, 0, z - sin(a) * w, x + cos(a) * w, 0, z + sin(a) * w, x + lx, h, z + lz); col.push(C.r, C.g, C.b, C.r, C.g, C.b, C.r * 1.9, C.g * 1.9, C.b * 1.5); idx.push(b, b + 1, b + 2)
 }
 const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
 return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8 }))
}
/* 탄도 선: 화면에서 늘 같은 굵기로 보이는 띠 */
const N = 180;
function tracer(color, glow, alpha) {
 const g = new T.BufferGeometry, n = N + 1, P = new Float32Array(n * 6), Q = new Float32Array(n * 6), S = new Float32Array(n * 4), idx = [];
 for (let i = 0; i < n; i++) { S.set([-1, i / N, 1, i / N], i * 4); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }
 g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('nxt', new T.BufferAttribute(Q, 3)); g.setAttribute('st', new T.BufferAttribute(S, 2)); g.setIndex(idx);
 const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: glow ? T.AdditiveBlending : T.NormalBlending, uniforms: { r: { value: new T.Vector2(1, 1) }, w: { value: 4 }, c: { value: new T.Color(color) }, e: { value: 1 }, a: { value: alpha } },
  vertexShader: 'attribute vec3 nxt;attribute vec2 st;uniform vec2 r;uniform float w;varying vec2 v;void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.),b=projectionMatrix*modelViewMatrix*vec4(nxt,1.);vec2 d=b.xy/max(b.w,.01)*r-a.xy/max(a.w,.01)*r;d=length(d)<1e-4?vec2(0.,1.):normalize(d);a.xy+=vec2(-d.y,d.x)*st.x*w/r*a.w;a.z-=.0004*a.w;v=st;gl_Position=a;}',
  fragmentShader: `varying vec2 v;uniform vec3 c;uniform float e,a;void main(){if(v.y>e)discard;float k=abs(v.x);float o=${glow ? 'pow(1.-k,2.2)' : '1.-smoothstep(.72,1.,k)'};gl_FragColor=vec4(c,o*a*smoothstep(0.,.012,v.y));\n#include <colorspace_fragment>\n}` });
 const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = glow ? 3 : 4;
 o.put = pts => { const f = i => { const t = i / N * (pts.length - 1), j = min(pts.length - 2, t | 0), k = t - j; return [0, mix(pts[j][1], pts[j + 1][1], k) + .06, -mix(pts[j][0], pts[j + 1][0], k)] }; for (let i = 0; i < n; i++) { const a = f(i), b = i < N ? f(i + 1) : a.map((x, k) => 2 * x - f(N - 1)[k]); P.set([...a, ...a], i * 6); Q.set([...b, ...b], i * 6) } g.attributes.position.needsUpdate = g.attributes.nxt.needsUpdate = true };
 return o
}

export function create(el, tx) {
 const small = innerWidth < 760, r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
 r.setPixelRatio(min(devicePixelRatio || 1, small ? 1.75 : 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
 r.domElement.setAttribute('aria-hidden', 'true'); el.prepend(r.domElement);
 const S = new T.Scene, cam = new T.PerspectiveCamera(42, 2, .1, 2400), u = { value: -150 };
 const env = sky(r); S.background = env; const pm = new T.PMREMGenerator(r); S.environment = pm.fromEquirectangular(env).texture; pm.dispose(); S.environmentIntensity = .62;
 S.fog = new T.FogExp2(0xc9b494, .00165);
 const sun = new T.DirectionalLight(0xffd9a0, 4.1); sun.position.copy(SUN).multiplyScalar(420).add(new T.Vector3(0, 0, -150)); sun.target.position.set(0, 0, -150); sun.castShadow = true;
 const sc = sun.shadow.camera; sc.left = -215; sc.right = 215; sc.top = 130; sc.bottom = -130; sc.near = 60; sc.far = 800; sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .35; S.add(sun, sun.target);
 /* 땅 */
 const gg = new T.PlaneGeometry(900, 620, 300, 200); gg.rotateX(-PI / 2); gg.translate(0, 0, -230); const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, height(gp.getX(i), gp.getZ(i))); gg.computeVertexNormals();
 const ground = new T.Mesh(gg, groundMat(u)); ground.receiveShadow = true; S.add(ground);
 const water = new T.Mesh(new T.PlaneGeometry(62, 96).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x0d2a2c, roughness: .07, metalness: .25, envMapIntensity: 1.6 })); water.position.set(POND[0], -.62, POND[1]); S.add(water);
 /* 먼 산 */
 const hills = new T.Group; S.add(hills);
 for (let k = 0; k < 3; k++) { const p = [], ix = [], w = 1700, n = 260, z = -560 - k * 190; for (let i = 0; i <= n; i++) { const x = (i / n - .5) * w * (1 + k * .35), j = i * .35, h = 20 + k * 26 + (12 + k * 8) * sin(j * .21 + k * 2) + (8 + k * 5) * sin(j * .53 + k) + 3.5 * sin(j * 1.7) + 2 * sin(j * 3.1 + k) + 1.2 * sin(j * 6.3) + rnd() * (2.2 - k * .8); p.push(x, -20, z, x, h, z); if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3) } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); hills.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: [0x3d4b36, 0x727b6a, 0xa09c8a][k], fog: false, side: T.DoubleSide }))) }
 /* 나무 */
 const L = [], Rr = [], tex = leafTex(), cnt = small ? 62 : 96;
 for (const [arr, sg] of [[L, -1], [Rr, 1]]) for (let i = 0; i < cnt; i++) { const z = 24 - (i + rnd()) / cnt * 430, x = mid(z) + sg * (edge(z) + 17 + Math.pow(rnd(), 1.4) * 62); if (pond(x, z) < 1.35) continue; if (z > -20 && abs(x) < 46) continue; arr.push([x, z, 9 + rnd() * 8, rnd()]) }
 for (let i = 0; i < 46; i++) { const x = (i / 45 - .5) * 300; L.push([x, -372 - rnd() * 50, 11 + rnd() * 9, rnd()]) }
 const left = trees(L, tex), right = trees(Rr, tex); S.add(left, right);
 const gr = blades(small ? 9000 : 26000); S.add(gr);
 /* 티 마커, 공, 깃대 */
 const mk = new T.MeshStandardMaterial({ color: 0xff8a4c, roughness: .35 }); for (const x of [-2.6, 2.6]) { const m = new T.Mesh(new T.SphereGeometry(.11, 20, 14), mk); m.position.set(x, .1, -.3); m.castShadow = true; S.add(m) }
 const ball = new T.Mesh(new T.SphereGeometry(.5, 24, 16), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3, emissive: 0xffffff, emissiveIntensity: .28 })); S.add(ball);
 const flag = new T.Group, pole = new T.Mesh(new T.CylinderGeometry(.045, .045, 3.4, 8), new T.MeshStandardMaterial({ color: 0xf6f4ea, roughness: .4 })); pole.position.y = 1.7; pole.castShadow = true;
 const cg = new T.PlaneGeometry(1.5, .9, 14, 4); cg.translate(.75, 0, 0); const cb = cg.attributes.position.array.slice(), cloth = new T.Mesh(cg, new T.MeshStandardMaterial({ color: 0xff6a3a, side: T.DoubleSide, roughness: .6, emissive: 0xff4a1a, emissiveIntensity: .25 })); cloth.position.y = 2.92; cloth.castShadow = true; flag.add(pole, cloth); S.add(flag);
 const ring = new T.Mesh(new T.RingGeometry(.86, 1, 64).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xd2fa72, transparent: true, depthWrite: false })); ring.position.y = .07; S.add(ring);
 const line = tracer(0xd2fa72, false, 1), glow = tracer(0xa8e83a, true, .38), old = tracer(0xffffff, false, .42); S.add(line, glow, old); old.visible = false;
 /* 글자표 */
 const lay = document.createElement('div'); lay.className = 'tags'; lay.setAttribute('aria-hidden', 'true'); el.append(lay);
 const tag = (c, t) => { const d = document.createElement('span'); d.className = c; d.textContent = t; lay.append(d); return d };
 const marks = [50, 100, 150, 200, 250, 300].map(m => ({ m, d: tag('mk', m + 'm') })), tA = tag('ap', ''), tF = tag('fg', ''), tC = tag('ca', '');

 let W = 1, H = 1, shot = null, tgt = 150, mode = 'follow', st = null, vis = true, raf = 0, last = 0, clock = 0, tw = null, landed = true, dirty = true;
 const P = new T.Vector3, A = new T.Vector3, cur = { p: new T.Vector3, a: new T.Vector3, f: 42 };
 const at = (arr, t) => { const i = clamp(t / .01, 0, arr.length - 1), j = min(arr.length - 2, i | 0), k = i - j; return [mix(arr[j][0], arr[j + 1][0], k), mix(arr[j][1], arr[j + 1][1], k)] };
 function pose() { /* 쉬는 화면: 궤적 전체가 한눈에 들어오게 */
  const R = max(shot.carry, tgt) + 14, as = W / H;
  if (mode === 'side' && as < 1.1) return { p: new T.Vector3(R * .44 + 16, 13 + R * .08, R * .26 + 26), a: new T.Vector3(3, 2, -R * .40), f: 50 };
  if (mode === 'side') { const f = 30, half = Math.tan(f * PI / 360) * as, d = (R * .5 + 12) / half; return { p: new T.Vector3(d, 9 + d * .09, -R * .5), a: new T.Vector3(0, mix(12, 12 + R * .05, clamp(as - 1)), -R * .5), f } }
  const n = as < 1.1 ? 1 : 0; return { p: new T.Vector3(-11 - R * .035 + n * 5, 10 + R * .05 + n * 3, 30 + R * .035 + n * 3), a: new T.Vector3(n ? 1 : -1.5, max(2, shot.H * .2) - (n ? 3 : 0), -R * .5), f: n ? 52 : 41 }
 }
 const snap = q => { cur.p.copy(q.p); cur.a.copy(q.a); cur.f = q.f };
 const go = (q, d) => { tw = { a: { p: cur.p.clone(), a: cur.a.clone(), f: cur.f }, b: q, t: 0, d }; wake() };
 function label(d, x, y, z, on, dx = 0, dy = 0) { P.set(x, y, z).project(cam); const X = (P.x * .5 + .5) * W + dx, Y = (-P.y * .5 + .5) * H + dy, w = d.offsetWidth / 2 + 6, ok = on && P.z < 1 && X > w && X < W - w && Y > 16 && Y < H - 10; d.style.opacity = ok ? 1 : 0; if (ok) d.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`; return ok ? [X, Y] : null }
 function draw(dt) {
  clock += dt; let b;
  if (st) {
   st.t += dt; const pre = .55, f = st.t - pre, RATE = 1.55, t = f * RATE;
   if (f < 0) b = [0, 0]; else if (t < shot.time) b = at(shot.p, t); else b = at(shot.r, (t - shot.time) * .9);
   const prog = clamp(t / shot.time); line.material.uniforms.e.value = glow.material.uniforms.e.value = f < 0 ? -1 : prog;
   if (t >= shot.time && !landed) { landed = true; st.cb(shot.carry, 0, true) } else if (!landed) st.cb(max(0, b[0]), b[1], false);
   if (mode === 'follow') {
    const k = ss(0, .55, prog), z = -b[0], back = mix(6.5, 25, k) + 5 * sin(prog * PI), q = { p: new T.Vector3(mix(-1.1, -5, k), mix(1.7, 7.5, ss(.1, 1, prog)) + b[1] * .3, z + back), a: new T.Vector3(0, mix(1.1, b[1] * .84 + .6, ss(0, .12, prog)) - 2 * ss(.55, 1, prog), z - mix(14, 22, k)), f: mix(46, 42, k) };
    const e = 1 - Math.exp(-dt * (f < 0 ? 9 : 7)); cur.p.lerp(q.p, e); cur.a.lerp(q.a, e); cur.f = mix(cur.f, q.f, e); cur.p.y = max(cur.p.y, 1.2)
   }
   if (f > shot.time / RATE + (shot.r.length * .01) / .9 / RATE + 1) { st = null; go(pose(), 1.9) }
  } else b = at(shot.r, landed ? 99 : 0);
  if (tw) { tw.t += dt / tw.d; const k = ss(0, 1, clamp(tw.t)); cur.p.lerpVectors(tw.a.p, tw.b.p, k); cur.a.lerpVectors(tw.a.a, tw.b.a, k); cur.f = mix(tw.a.f, tw.b.f, k); if (tw.t >= 1) tw = null }
  cam.position.copy(cur.p); cam.fov = cur.f; cam.lookAt(cur.a); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  right.visible = hills.visible = !(cur.p.x > 30); gr.visible = cur.p.y < 16;
  const bd = cam.position.distanceTo(A.set(0, b[1], -b[0])), bs = max(.085, bd * Math.tan(cur.f * PI / 360) * 2 * 9 / H); ball.scale.setScalar(bs); ball.position.set(0, b[1] + bs * .5, -b[0]);
  const fd = cam.position.distanceTo(flag.position), fs = clamp(fd * .012, 1, 3.4); flag.scale.setScalar(fs);
  const ca = cg.attributes.position; for (let i = 0; i < ca.count; i++) { const x = cb[i * 3]; ca.setZ(i, sin(x * 4.2 - clock * 6.5) * .13 * x); ca.setY(i, cb[i * 3 + 1] * (1 - x * .28) + sin(x * 3 - clock * 5) * .03 * x) } ca.needsUpdate = true;
  const rs = landed ? 1.6 + bd * .012 : 0; ring.visible = landed; ring.position.z = -shot.carry; ring.scale.setScalar(rs); ring.material.opacity = .9;
  const wide = mode === 'side' && W / H >= 1.1;
  marks.forEach(o => { const z = -o.m, x = wide ? edge(z) + mid(z) : mid(z) + edge(z) + 2, D = hypot(cam.position.x - x, cam.position.z - z); label(o.d, x, .4, z, D > 20 && cam.position.z > z + 8 - (wide ? 400 : 0) && (wide || D < 330) && abs(o.m - tgt) > (wide ? 7 : 0), 0, wide ? 12 : 0) });
  let py0 = 1e9; marks.forEach(o => { if (o.d.style.opacity !== '1' || wide) return; const y = +(/, ?(-?[\d.]+)px/.exec(o.d.style.transform) || [0, 0])[1]; if (abs(py0 - y) < 17) o.d.style.opacity = 0; else py0 = y });
  const rest = !st && !tw, apx = label(tA, 0, shot.H, -shot.Hx, rest, 0, -20), fp = label(tF, 0, 3.4 * fs, -tgt, true, 0, -16);
  const cp = label(tC, 0, 0, -shot.carry, rest, 0, wide ? 40 : 26); for (const [q, dx] of [[fp, 66], [cp, 80]]) if (q) marks.forEach(o => { const m = /(-?[\d.]+)px, ?(-?[\d.]+)px/.exec(o.d.style.transform); if (m && abs(m[1] - q[0]) < dx && abs(m[2] - q[1]) < 22) o.d.style.opacity = 0 }); if (apx && fp && hypot(apx[0] - fp[0], (apx[1] - fp[1]) * 2.4) < 90) tA.style.opacity = 0;
  const px = r.getPixelRatio(); for (const [o, w] of [[line, small ? 2.3 : 2.7], [glow, small ? 9 : 12], [old, 1.3]]) { o.material.uniforms.w.value = w * 2 ; o.material.uniforms.r.value.set(W, H) }
  r.render(S, cam)
 }
 function tick(now) { raf = 0; if (!shot) return; const dt = min(.05, (now - last) / 1000 || .016); const act = st || tw; if (!act && !dirty && now - last < 30) { raf = requestAnimationFrame(tick); return } last = now; dirty = false; draw(dt); if (vis && !document.hidden && !(calm.matches && !act)) raf = requestAnimationFrame(tick) }
 const calm = matchMedia('(prefers-reduced-motion:reduce)');
 function wake() { dirty = true; if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(tick) } }
 const size = () => { W = el.clientWidth || 1; H = el.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; if (shot && !st) { tw = null; snap(pose()) } wake() };
 new ResizeObserver(size).observe(el); new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; if (vis) wake() }).observe(el); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake() });
 r.domElement.addEventListener('webglcontextlost', () => { el.closest('.sim').classList.remove('ready'); el.closest('.sim').classList.add('flat') });
 const api = {
  set(s, t) {
   const first = !shot; if (!first && st === null && s.carry !== shot.carry && api.hitOnce) { old.put(shot.p); old.visible = true; api.hitOnce = false }
   shot = s; if (t !== tgt || first) { tgt = t; u.value = -t; flag.position.set(0, 0, -t); r.shadowMap.needsUpdate = true }
   line.put(s.p); glow.put(s.p); line.material.uniforms.e.value = glow.material.uniforms.e.value = 1; landed = true; st = null;
   tA.textContent = `${tx.apex} ${Math.round(s.H)}m`; tF.textContent = `${tx.target} ${t}m`; tC.textContent = `${tx.carry} ${Math.round(s.carry)}m`;
   if (first) { W = el.clientWidth; H = el.clientHeight; snap(pose()) } else go(pose(), .5); wake()
  },
  hit(cb) { tw = null; landed = false; api.hitOnce = true; if (mode === 'side') snap(pose()); st = { t: 0, cb }; wake() },
  stop() { st = null; landed = true },
  mode(m) { if (m === mode) return; mode = m; if (!st) { if (calm.matches) { snap(pose()); wake() } else go(pose(), 1.1) } else if (m === 'side') snap(pose()) },
  /* 점검용: 정해진 시각의 화면을 바로 그려요 */
  bare() { line.visible = glow.visible = ring.visible = ball.visible = false; ring.scale.setScalar(0); r.render(S, cam) },
  still(t) { while (t > 0) { const d = min(.033, t); draw(d); t -= d } }
 };
 size(); if (r.compileAsync) return r.compileAsync(S, cam).then(() => api); return api
}
