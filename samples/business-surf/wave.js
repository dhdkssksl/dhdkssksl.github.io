/* 파도 읽기: 입체 바다 (WebGL2, 외부 라이브러리 없음)
   카메라가 서퍼를 따라가는 장면이라 파도의 부서지는 지점은 화면에 머물고 물이 흘러갑니다. 단위는 미터입니다.
   모양을 바꿀 때는 아래 WAVE(셰이더)와 shape(표시선·서퍼 위치)를 함께 고치세요. */
window.Wave = (() => {
  const WAVE = `
uniform float H,W,On,T;                       // 높이, 바람(m/s), 바다 바람 1 · 육지 바람 0, 시간
uniform sampler2D A,B;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float peel(float x){return x/mix(1.3,2.5,ss(.2,2.6,H));}
float broke(float q){return ss(-.15,1.7,q);}
vec3 wave(vec2 g,out vec4 m){                 // g: x, z → 위치. m: 마루까지 비율, 앞뒤 거리, 부서짐, 높이
  float x=g.x,q=peel(x),st=ss(-4.5,-.1,q),br=broke(q),ho=ss(.7,2.4,H)*(1.-.35*On*ss(3.,9.,W));
  float a=H*mix(.5,1.,ss(-7.,-.2,q))*mix(1.,.66,ss(.2,3.2,q));
  a*=1.-.5*ss(2.,9.,abs(q)-3.);
  float zc=(x<0.?.34:.2)*x+.25*sin(x*.35+1.);
  float d=g.y-zc,w=d>0.?a*mix(2.5,1.05,st)+.55:a*2.3+1.2;
  float r=abs(d)/w,c=1./cosh(r*1.25),f=d>0.?mix(c*c,exp(-1.55*r),st*.85):c*c;
  float y=a*f-.1*a*exp(-pow((d-2.1*w)/(w*.9),2.));
  float z=g.y+a*f*f*(.16+.95*ho)*st*mix(1.,.45,br);
  y-=a*.1*ho*st*pow(f,7.);
  // 부서진 물: 덩어리진 거품이 앞으로 굴러 내려온다
  float n=textureLod(B,vec2(x*.10-T*.16,d*.08-T*.12),5.1).r*2.-.78,n2=textureLod(B,vec2(x*.27-T*.3,d*.22+T*.19),4.4).r*1.5-.58;
  float k=br*f*(1.-f*.35);
  y+=k*a*(n*.95+n2*.34);z+=k*a*(.35+n*1.1+n2*.45)*ss(-.5*w,0.,d);
  // 너울과 바람 물결
  float ch=.012+.0042*W*(.6+.5*On);
  float far=ss(-5.,-14.,d),near=ss(2.,8.,d);
  y+=ch*(1.-.7*f)*(sin(x*1.1+g.y*1.7+T*1.6)+sin(x*-1.9+g.y*.9+T*1.3+1.)+.7*sin(x*2.7+g.y*2.9+T*2.3+2.)+.5*sin(-x*4.1+g.y*3.3+T*2.9));
  y+=far*H*.16*sin(g.y*.33+x*.05+T*.6+sin(x*.07)*1.4)*ss(-160.,-40.,g.y);
  m=vec4(f,d,br,a);return vec3(x,y,z);
}`;
  const SKY = `
uniform vec3 L;uniform float G;               // 해 방향, 궂은 날씨 정도
vec3 sky(vec3 d,float lod){
  float e=max(d.y,0.),s=max(dot(d,L),0.);
  vec3 c=mix(vec3(1.02,.56,.34),vec3(.82,.38,.36),ss(0.,.075,e));
  c=mix(c,vec3(.36,.31,.43),ss(.05,.17,e));c=mix(c,vec3(.07,.22,.32),ss(.11,.34,e));c=mix(c,vec3(.02,.10,.17),ss(.32,.9,e));
  vec2 u=d.xz/(e+.16);
  float n=textureLod(B,u*.085+vec2(T*.0012,0.),lod).g*.62+textureLod(B,u*vec2(.21,.34)+vec2(T*.002,.3),lod).b*.38;
  float cl=ss(.50,.74,n)*ss(.02,.16,e);
  vec3 cc=mix(vec3(.34,.27,.38),vec3(1.15,.62,.44),ss(.9,.3,cl)*.6+.4*pow(s,4.));
  c=mix(c,cc,cl*.72);
  c+=vec3(1.,.50,.22)*pow(s,10.)*.20+vec3(1.,.62,.30)*pow(s,90.)*.45+vec3(1.,.80,.5)*pow(s,1800.)*1.2+vec3(1.,.9,.7)*ss(.99972,.99984,s)*4.;
  float gn=textureLod(B,u*.06+vec2(T*.006,.1),lod).g*.6+textureLod(B,u*.16+vec2(T*.01,.5),lod).b*.4;
  vec3 g=mix(vec3(.50,.55,.56),vec3(.17,.22,.25),ss(.0,.5,e))*(.55+.9*gn);g+=vec3(.5,.42,.32)*pow(s,10.)*.25;
  return mix(c,g,G);
}
vec3 tone(vec3 c){c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.55);return pow(c,vec3(.94))*1.18;}`;
  const V = '#version 300 es\nprecision highp float;precision highp sampler2D;\n';
  const SRC = {
    sky: [`${V}in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.99999,1.);}`,
      `${V}in vec2 v;out vec4 o;uniform mat3 R;uniform vec2 F;${WAVE}${SKY}void main(){vec3 d=normalize(R*vec3(v*F,-1.));o=vec4(tone(sky(d,0.)),1.);}`],
    sea: [`${V}in vec2 p;out vec3 P,N;out vec4 M;uniform mat4 VP;${WAVE}
void main(){vec4 m,t;vec3 a=wave(p,m);float e=.05+.012*max(0.,abs(p.y)-3.);vec3 b=wave(p+vec2(e,0.),t),c=wave(p+vec2(0.,e),t);
 N=normalize(cross(c-a,b-a));P=a;M=m;gl_Position=VP*vec4(a,1.);}`,
      `${V}in vec3 P,N;in vec4 M;out vec4 o;uniform vec3 E;${WAVE}${SKY}
void main(){
 float f=M.x,d=M.y,br=M.z,a=M.w,dist=length(E-P);vec3 Vd=(E-P)/dist;
 float s=d>0.?-d+a*f*1.15:-d-a*f+2.3*a;                     // 물 표면을 따라 잰 거리
 float face=ss(.04,.5,f)*step(0.,d);
 vec2 u=vec2(P.x-T*1.9,s-T*1.1);
 // 잔물결: 크기가 다른 세 겹
 vec2 r1=texture(A,u*.085+vec2(T*.012,0.)).rg-.5,r2=texture(A,u.yx*.23+vec2(0.,T*.03)).rg-.5,r3=texture(A,u*.71-vec2(T*.05,T*.02)).rg-.5;
 float calm=exp(-dist*.02);
 float rough=(.16+.055*W*(.55+.6*On))*mix(1.,.55,face*(1.-On));
 vec2 sl=(r1*1.15+r2.yx*.8+r3*.55*calm)*rough*mix(.45,1.,calm);
 sl.y+=face*(texture(A,vec2(u.x*.30,u.y*.045)).r-.5)*.34;     // 면을 따라 올라가는 결
 vec3 n=normalize(N+vec3(sl.x,0.,-sl.y));if(dot(n,Vd)<.02)n=normalize(n+Vd*(.02-dot(n,Vd)));
 float nv=max(dot(n,Vd),0.),fr=.02+.98*pow(1.-nv,5.);fr*=mix(1.,.72,calm);
 vec3 rd=reflect(-Vd,n);rd.y=abs(rd.y)+.015;rd=normalize(rd);
 vec3 re=sky(rd,2.5);
 // 물빛: 아래는 깊은 청록, 마루로 갈수록 햇빛이 뚫고 나온다
 vec3 deep=mix(vec3(.006,.075,.095),vec3(.035,.085,.095),G),shal=mix(vec3(.02,.34,.33),vec3(.10,.23,.23),G);
 float thin=exp(-max(a-P.y,0.)*mix(2.6,1.35,ss(.5,2.2,H)))*ss(.10,.75,f)*ss(.12,.8,a);
 float back=pow(max(dot(-Vd,normalize(L+vec3(0.,.25,0.)+n*.25)),0.),2.5);
 vec3 body=mix(deep,shal,ss(.0,1.,f)*.55+.10);
 body+=mix(vec3(.10,.62,.50),vec3(.13,.28,.27),G)*thin*(.35+1.15*back)*(.75+1.1*(r1.x+.5)*.5);
 body+=vec3(.55,.62,.28)*pow(thin,2.5)*back*.5*(1.-G);
 body*=.82+.5*max(dot(n,normalize(vec3(-.2,.8,.55))),0.);
 vec3 c=mix(body,re,clamp(fr,0.,1.));
 // 햇빛 반짝임
 vec3 hv=normalize(L+Vd);float sp=pow(max(dot(n,hv),0.),mix(260.,90.,ss(5.,60.,dist)));
 c+=vec3(1.,.66,.38)*sp*(1.-G)*2.2;
 // 거품
 float lace=texture(A,u*.19).b,lc2=texture(A,u*.53+.3).b,bl=texture(B,u*.27).r,big=texture(B,u*.055).g;
 float trail=ss(-.35,.5,peel(P.x))*face;                     // 지나간 자리의 흰 줄기
 float am=.10+.016*W*(.35+On)+.28*ss(.5,2.5,H)*ss(.5,5.,d)*.6;
 float web=ss(1.04-am,1.5-am*.6,lace*.55+lc2*.34+bl*.22+big*.5);web*=ss(-3.,.5,d)*calm*ss(.1,.9,H+W*.05);
 float lip=ss(.86,.985,f)*ss(-1.6+.9*(1.-On),-.1,peel(P.x))*step(-.35*a,d);
 float caps=ss(5.,13.,W)*(.4+.6*On)*ss(.60,.78,texture(B,u*vec2(.05,.11)).g*.6+texture(B,u*.19).b*.45)*(1.-face*.6);
 float fo=max(web*.75,caps*(.5+.5*bl));
 fo=max(fo,ss(.62-trail*.55-.35*ss(.3,1.1,peel(P.x))*face,1.02-trail*.45,lace*.7+bl*.42)*trail);
 fo=max(fo,lip*ss(.15,.6,bl+.25*lace));
 float solid=br*ss(.10,.42,f+.28*(bl-.4)+.15*br);fo=max(fo,solid);
 float wash=br*ss(5.5*a+1.5,.2,d)*step(0.,d)*ss(.45,.85,lace*.6+bl*.5+.28*ss(3.*a+1.,0.,d));fo=max(fo,wash*.92);
 vec3 fn=normalize(N+vec3(texture(B,u*.27+vec2(.012,0.)).r-bl,(bl-.4)*.5,texture(B,u*.27+vec2(0.,.012)).r-bl)*mix(1.2,2.4,solid));
 float li=max(dot(fn,normalize(vec3(L.x*1.5,.55,.35))),0.),cav=mix(.72,ss(.02,.62,bl),.6);
 vec3 fc=mix(vec3(.50,.55,.62),vec3(1.22,.98,.84),li*.85+.12)*mix(.74,1.12,cav);
 fc+=vec3(1.,.55,.3)*.35*pow(max(dot(-Vd,L),0.),3.)*ss(.55,1.,f);
 fc=mix(fc,vec3(.62,.67,.68)*mix(.5,1.15,li*.6+cav*.4),G);
 c=mix(c,fc,clamp(fo,0.,1.)*.96);
 // 먼바다는 하늘빛에 섞인다
 vec3 hz=sky(normalize(vec3(-Vd.x,.012,-Vd.z)),3.);c=mix(c,hz,(1.-exp(-max(dist-12.,0.)*.0085))*.9);
 o=vec4(tone(c),1.);
}`],
    spray: [`${V}in vec4 p;out float al,sh;uniform mat4 VP;uniform float S;uniform float X;${WAVE}
void main(){                                  // p: 0~1 난수 네 개
 float big=step(.72,p.w),life=mix(.9,1.7,p.y)*(1.+.3*ss(.5,2.5,H)),t=fract(T/life+p.z),sc=ss(.15,2.4,H);
 vec4 m;vec3 o;float kind=step(.80,p.x);big*=1.-kind;float q=mix(-.75,5.2,pow(p.x/.8,1.25));
 float x=q*mix(1.3,2.5,ss(.2,2.6,H));
 if(kind>.5)x=X+.55+p.y*.9;                   // 보드 뒤 물보라
 float zc=(x<0.?.34:.2)*x+.25*sin(x*.35+1.);
 o=wave(vec2(x,zc+(kind>.5?mix(.55,1.1,p.w)*(H*.7+.3):mix(-.15,1.3,p.y*p.y)*H)),m);
 float wi=W*.11*mix(-1.,.55,On);
 vec3 v=kind>.5?vec3(1.1+p.w,1.1+p.y*1.1,.5*(p.z-.3)):vec3(.5*(p.y-.3),(.5+1.5*p.w)*(.35+sc),(.9*p.z+wi)*(.3+.7*sc));
 float tt=t*life;vec3 P=o+v*tt*(kind>.5?.55:.62)+vec3(0.,-1.9*tt*tt*(.35+.3*p.w),wi*tt*tt*.35);
 P.y+=.04;gl_Position=VP*vec4(P,1.);
 float r=mix(.005+.018*p.y*p.y,(.16+.34*p.y)*(.3+.8*sc)*(.5+t),big);if(kind>.5)r=.005+.017*p.y*p.y*p.y;
 gl_PointSize=clamp(S*r/gl_Position.w,1.,S*.09);
 al=(1.-t)*ss(0.,.12,t)*mix(.9,.13*ss(-.75,1.2,q),big)*(kind>.5?1.:.35+.65*ss(-.75,.1,q))*mix(.35,1.,sc)*(kind>.5?ss(.05,.5,H):1.);if(kind>.5)al*=step(-50.,X);sh=big;
}`, `${V}in float al,sh;out vec4 o;uniform float G;void main(){vec2 c=gl_PointCoord-.5;float r=length(c)*2.;float k=mix(smoothstep(1.,.45,r),pow(max(1.-r,0.),1.4),sh);
 o=vec4(mix(vec3(1.06,.90,.80),vec3(.80,.84,.85),G),1.)*al*k;}`],
    man: [`${V}in vec2 p;out vec2 v;uniform mat4 VP;uniform vec3 Q,Rx,Uy;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=VP*vec4(Q+Rx*p.x+Uy*p.y,1.);}`,
      `${V}in vec2 v;out vec4 o;uniform sampler2D C;uniform float G,K;void main(){vec4 t=texture(C,v);float e=t.a-texture(C,v+vec2(.012,.016)).a;
 vec3 c=pow(t.rgb,vec3(1.2))*mix(vec3(1.02,.86,.80),vec3(.55,.60,.62),G);c+=vec3(1.,.55,.28)*clamp(e,0.,1.)*.85*(1.-G);o=vec4(c,1.)*smoothstep(.25,.75,t.a)*K;}`]
  };
  let gl, cv, prog = {}, tex = {}, vao = {}, count = 0, nSpray = 0, raf = 0, last = 0, clock = 20, q = 1, slow = 0, onFrame;
  const cur = { H: .8, W: 4, On: 0, G: 0, K: 1 }, to = { ...cur };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const Lr = [-.13, .060, -1], Ll = Math.hypot(...Lr), SUN = Lr.map(v => v / Ll);

  /* 셰이더의 wave()와 같은 모양(거품과 잔물결 제외). r: 마루에서 앞으로 떨어진 정도 */
  function shape(x, r) {
    const { H, W, On } = cur, s = ss(.2, 2.6, H), k = x / mix(1.3, 2.5, s), st = ss(-4.5, -.1, k), br = ss(-.15, 1.7, k), ho = ss(.7, 2.4, H) * (1 - .35 * On * ss(3, 9, W));
    let a = H * mix(.5, 1, ss(-7, -.2, k)) * mix(1, .66, ss(.2, 3.2, k)); a *= 1 - .5 * ss(2, 9, Math.abs(k) - 3);
    const w = a * mix(2.5, 1.05, st) + .55, zc = (x < 0 ? .34 : .2) * x + .25 * Math.sin(x * .35 + 1), c = 1 / Math.cosh(r * 1.25), f = mix(c * c, Math.exp(-1.55 * r), st * .85);
    return [x, a * f - .1 * a * Math.exp(-(((r - 2.1) / .9) ** 2)) - a * .1 * ho * st * f ** 7, zc + r * w + a * f * f * (.16 + .95 * ho) * st * mix(1, .45, br)];
  }
  const sub = (a, b) => a.map((v, i) => v - b[i]), nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let VP = null, basis = null;
  function camera() {
    const as = cv.width / cv.height, tall = ss(1.5, .8, as), h = ss(.4, 2.6, cur.H);
    const E = [mix(-.5, .1, tall) + Math.sin(clock * .23) * .12, mix(1.75, 1.35, h) + Math.sin(clock * .31) * .05, mix(8., 8.9, h) + tall * 1.2];
    const C = [mix(-1.15, .1, tall), mix(1.3, 1.95, h) + tall * .35, 0], z = nrm(sub(E, C)), x = nrm(cross([0, 1, 0], z)), y = cross(z, x);
    const fy = Math.tan(mix(.36, .44, tall)), fx = fy * as, n = .2, f = 900;
    basis = { E, x, y, z, fx, fy };
    const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, E), -dot(y, E), -dot(z, E), 1], P = [1 / fx, 0, 0, 0, 0, 1 / fy, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
    VP = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) VP[j * 4 + i] += P[k * 4 + i] * V[j * 4 + k];
  }
  /* 입체 위치를 화면 비율(0~1)로 */
  function project(p) { const v = [0, 1, 3].map(i => VP[i] * p[0] + VP[4 + i] * p[1] + VP[8 + i] * p[2] + VP[12 + i]); return [v[0] / v[2] * .5 + .5, .5 - v[1] / v[2] * .5]; }

  function build([vs, fs], attr, n) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }
  function buffer(data, size, index) {
    const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); } gl.bindVertexArray(null); return a;
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function init(canvas, cb) {
    cv = canvas; onFrame = cb;
    const im = await Promise.all(['a', 'b', 'surfer'].map(n => load(`img/wave-${n}.webp`)));
    gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
    setup(im);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); });
    cv.addEventListener('webglcontextrestored', () => { setup(im); start(); });
  }
  function setup(im) {
    for (const k in SRC) prog[k] = build(SRC[k]);
    im.forEach((i, k) => { const x = tex['ABC'[k]] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      const w = k < 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af && k < 2) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); });
    vao.quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2);
    /* 파도 둘레는 촘촘하게, 멀어질수록 넓게 */
    const nx = 300, nz = 230, g = new Float32Array(nx * nz * 2), ix = new Uint32Array((nx - 1) * (nz - 1) * 6), sp = (t, a, b) => { const v = t * 2 - 1; return Math.sign(v) * (a * Math.abs(v) + b * Math.abs(v) ** 5); };
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const z = -sp(j / (nz - 1), 7, j < nz / 2 ? 9 : 420); g[k++] = sp(i / (nx - 1), 9, 20) * (1 + Math.max(0, -z - 6) * .09); g[k++] = z; }
    for (let j = 0, k = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; ix.set([a, a + 1, a + nx, a + 1, a + nx + 1, a + nx], k); k += 6; }
    vao.sea = buffer(g, 2, ix); count = ix.length;
    nSpray = innerWidth < 700 ? 2600 : 5200; let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    vao.spray = buffer(Float32Array.from({ length: nSpray * 4 }, rnd), 4);
  }
  function use(k) { const { p, u } = prog[k]; gl.useProgram(p); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.C, 2); for (const n of ['H', 'W', 'On', 'G', 'K']) gl.uniform1f(u[n], cur[n]); gl.uniform1f(u.T, clock); gl.uniform3fv(u.L, SUN); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform3fv(u.E, basis.E); return u; }
  const surferX = () => -mix(.35, .9, ss(.3, 2.4, cur.H));
  function draw() {
    const r = Math.min(devicePixelRatio || 1, 1.75) * q, w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); camera(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let u = use('sea'); gl.bindVertexArray(vao.sea); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    const b = basis; gl.depthFunc(gl.LEQUAL); u = use('sky'); gl.uniformMatrix3fv(u.R, false, [...b.x, ...b.y, ...b.z]); gl.uniform2f(u.F, b.fx, b.fy); gl.bindVertexArray(vao.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const X = surferX();
    if (cur.K > .01) {
      const bob = Math.sin(clock * 1.7) * .03, p = shape(X + Math.sin(clock * .5) * .12, mix(.5, .95, ss(.5, 2.2, cur.H)) + Math.sin(clock * .8) * .05), tl = -.05 + Math.sin(clock * 1.1) * .03 - .10 * ss(.8, 2.4, cur.H), c = Math.cos(tl), s = Math.sin(tl), wd = 1.07, ht = .83;
      const Rx = [0, 1, 2].map(i => (b.x[i] * c - b.y[i] * s) * wd), Uy = [0, 1, 2].map(i => (b.x[i] * s + b.y[i] * c) * ht), pos = [p[0], p[1] + .42 + bob, p[2] + .45];
      u = use('man'); gl.disable(gl.DEPTH_TEST); gl.uniform3fv(u.Q, pos); gl.uniform3fv(u.Rx, Rx); gl.uniform3fv(u.Uy, Uy); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST);
    }
    u = use('spray'); gl.uniform1f(u.S, h / b.fy); gl.uniform1f(u.X, cur.K > .5 ? X : -99); gl.bindVertexArray(vao.spray); gl.drawArrays(gl.POINTS, 0, nSpray);
    gl.depthMask(true); gl.bindVertexArray(null);
    onFrame?.();
  }
  function step(ms) {
    const real = Math.max(0, (ms - last) / 1000) || .016, dt = Math.min(.1, real); last = ms; clock += Math.min(dt, .05); const k = 1 - Math.exp(-dt * 3.2);
    for (const n in to) cur[n] += (to[n] - cur[n]) * k;
    /* 느린 기기에서는 해상도를 낮춘다 */
    slow = slow * .95 + Math.min(.5, real) * .05; if (slow > .03 && q > .5) { q = Math.max(.5, q - .15); slow = .016; }
    draw();
    /* 그래도 너무 느리면 값을 바꿀 때만 다시 그린다 */
    if (slow > .12 && q <= .5) { calm = true; Object.assign(cur, to); draw(); raf = 0; return; }
    raf = cv.offsetParent ? requestAnimationFrame(step) : 0;
  }
  const quiet = matchMedia('(prefers-reduced-motion:reduce)'); let calm = false; const still = { get matches() { return calm || quiet.matches; } };
  function start() { if (!gl || gl.isContextLost()) return; cancelAnimationFrame(raf); if (still.matches) { Object.assign(cur, to); draw(); return; } last = performance.now(); slow = .016; raf = requestAnimationFrame(step); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function set(v) { Object.assign(to, v); if (gl && still.matches) { Object.assign(cur, to); draw(); } }
  return { init, start, stop, set, shape, project, cur, get span() { return basis.fx * 9; }, get moving() { return !still.matches; }, at(t, v) { stop(); Object.assign(to, v); Object.assign(cur, to); clock = t; draw(); } };
})();
