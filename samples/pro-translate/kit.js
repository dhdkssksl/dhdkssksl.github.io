/* 공통 도구. K.loop: 화면에 보일 때만 그리기, K.form: 폼 확인, K.gl: 셰이더 준비 */
const K={
 rm:matchMedia('(prefers-reduced-motion:reduce)').matches,
 $:(s,p=document)=>p.querySelector(s),$$:(s,p=document)=>[...p.querySelectorAll(s)],
 clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix:(a,b,t)=>a+(b-a)*t,won:n=>Math.round(n).toLocaleString('ko-KR')+'원',
 /* el이 화면에 있을 때만 fn(초, 간격)을 부릅니다. 동작 줄이기 설정이면 한 번씩만 그립니다. */
 /* 느린 기기에서는 셰이더 화면의 해상도를 스스로 낮춥니다(K.q). */
 q:1,
 loop(el,fn){let on=false,id=0,last=0,slow=0;const f=t=>{id=0;if(!on||document.hidden)return;const raw=t-last,d=Math.max(0,Math.min(.05,raw/1000||.016));last=t;/* 아주 느린 기기(한 장에 0.3초 넘게)는 더 빨리 낮춥니다 */slow=raw>300?slow+5:raw>40?slow+1:Math.max(0,slow-2);if(slow>14&&K.q>.3){K.q*=.72;slow=0}fn(t/1000,d);if(!K.rm)id=requestAnimationFrame(f)};
  const go=()=>{if(on&&!id&&!document.hidden){last=performance.now();id=requestAnimationFrame(f)}};
  const io=new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;go()},{rootMargin:'80px'});io.observe(el);document.addEventListener('visibilitychange',go);if(K.rm)addEventListener('resize',go);return go},
 size(c,max=1.75){const d=Math.min(devicePixelRatio||1,max)*(c.dataset.gl?K.q:1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h;return true}return false},
 pos(e,el){const r=el.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}},
 gl(c,frag,opt){const g=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',...opt});if(!g)return null;c.dataset.gl=1;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(o));return o};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 v;out vec4 o;\n'+frag));g.bindAttribLocation(p,0,'a');g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const L={};const u=n=>L[n]??=g.getUniformLocation(p,n);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
  const o={g,u,f:(n,...a)=>g['uniform'+a.length+'f'](u(n),...a),
   tex(i,n,mip){const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u(n),i);for(const[k,x]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,x);
    return{img(m){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);if(mip)g.generateMipmap(g.TEXTURE_2D)},
     data(w,h,a){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.R16F,w,h,0,g.RED,g.FLOAT,a);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true)}}},
   draw(){g.viewport(0,0,c.width,c.height);g.drawArrays(g.TRIANGLES,0,3)}};return o},
 load:s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s}),
 say(el,t){el.textContent='';requestAnimationFrame(()=>el.textContent=t)},
 /* 필수 칸 확인 → done(FormData). 서버로 보내지 않습니다. */
 form(f,done){f.noValidate=true;const er=K.$('.err',f);f.addEventListener('submit',e=>{e.preventDefault();const bad=K.$$('[required]',f).find(i=>i.type==='checkbox'?!i.checked:!i.value.trim());
   if(bad){K.say(er,`‘${bad.dataset.n||'비어 있는'}’ 칸을 채워 주세요.`);bad.focus();return}
   const t=K.$('[type=tel]',f);if(t&&t.value.replace(/\D/g,'').length<9){K.say(er,'연락처 숫자를 다시 확인해 주세요.');t.focus();return}
   K.say(er,done(new FormData(f)))})},
 init(){const m=K.$('.menu'),n=K.$('#nav');if(!m||!n)return;const s=v=>{m.setAttribute('aria-expanded',v);n.classList.toggle('on',v)};m.onclick=()=>s(m.getAttribute('aria-expanded')!=='true');n.addEventListener('click',e=>e.target.closest('a')&&s(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('on')){s(false);m.focus()}});
  const d=new Date();K.$$('input[type=date]').forEach(i=>{const z=x=>String(x).padStart(2,'0');i.min=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`})}
};
K.init();
