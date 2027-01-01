{const {$,$$,clamp,mix}=K,cv=$('#dog');
/* ── 털 강아지: 미리 만든 그림 두 장(눈 뜬 얼굴, 웃는 얼굴)을 손길에 따라 밀고 눕힙니다.
   손길은 작은 격자(FX, FY)에 쌓였다가 천천히 일어섭니다 ── */
const GW=40,GH=52,FX=new Float32Array(GW*GH),FY=new Float32Array(GW*GH),FB=new Uint8Array(GW*GH*4),X0=-1.5,X1=1.5,Z0=-2.42,Z1=1.5;
const fit=()=>{const W=cv.clientWidth,H=cv.clientHeight,m=W<860;return{W,H,R:Math.min(H*.325,W*(m?.4:.3)),X:W*.5,Y:H*(m?.5:.57)}};
const gl=K.gl(cv,`
uniform sampler2D a,b,f;uniform vec2 s,oo;uniform float r,t,tilt,shut,tg,br;uniform vec2 eye;
vec2 flow(vec2 q){return (texture(f,q).rg-.50196)*2.;}
void main(){
 vec2 p=(vec2(v.x,1.-v.y)*s-oo)/r;p.y=-p.y;                      // x 오른쪽, y 위쪽. 얼굴 가운데가 0
 float hd=smoothstep(-1.05,-.35,p.y);
 float an=tilt*hd;vec2 c=vec2(0,-.75);p=c+mat2(cos(an),sin(an),-sin(an),cos(an))*(p-c);
 p.y-=br*(1.-hd)*.02*smoothstep(-2.4,-1.2,p.y);p.x*=1.+br*.008*(1.-hd);
 // 귀 쫑긋
 float er=smoothstep(.55,1.3,p.y)*sin(t*9.)*max(0.,sin(t*.63)-.93)*1.2;p.x+=er*sign(p.x)*.35;
 vec2 q=vec2((p.x+1.5)/3.,(p.y+2.42)/3.92),d=flow(q);
 float n=dot(texture(a,q).rgb,vec3(.3,.59,.11));
 // 한 올마다 조금씩 다르게 밀리기
 vec2 pp=p-d*(.1+.07*n);
 // 눈동자 따라보기
 for(int i=-1;i<2;i+=2){vec2 e=vec2(.33*float(i),.12);float w=1.-smoothstep(.17,.34,length(p-e));pp-=eye*w*.02;}
 q=vec2((pp.x+1.5)/3.,(pp.y+2.42)/3.92);
 vec4 A=texture(a,q),B=texture(b,q);
 float ew=smoothstep(-.12,-.02,p.y),k=mix(tg,shut,ew);
 vec4 col=mix(A,B,k);
 // 눕은 털은 결을 따라 반짝입니다
 float l=length(d);vec3 g=col.rgb;float lum=dot(g,vec3(.3,.59,.11));g*=1.+l*(.1*d.y-.05);g+=l*.035*col.a*smoothstep(.3,.8,lum);
 float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);o=vec4(g,col.a)*in_;
}`,{alpha:true,premultipliedAlpha:true});
let px=9,py=9,vx=0,vy=0,joy=.12,ex=0,ey=0,last=0,wag=0,shut=0,tg=0,ready=0;const MSG=['킁킁, 누구세요?','어, 거기 조금만 더요','꼬리가 저절로 움직여요','배도 만져 줄래요?','오늘부터 가족이에요'];let ms=-1;
if(gl){const{g}=gl;g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const A=gl.tex(0,'a',1),B=gl.tex(1,'b',1);Promise.all([K.load('img/dog-open.webp'),K.load('img/dog-happy.webp')]).then(([x,y])=>{A.img(x);B.img(y);ready=1;cv.classList.add('on')});const F=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,F);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);g.uniform1i(gl.u('f'),2);gl.up=()=>{g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,F);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,GW,GH,0,g.RGBA,g.UNSIGNED_BYTE,FB)}}else cv.classList.add('on','flat');
const kick=K.loop(cv,(t,d)=>{const{W,H,R,X,Y}=fit(),act=performance.now()-last<260&&px<2;joy=clamp(joy+(act?d*.2*Math.min(1,Math.hypot(vx,vy)*30):-d*.018),.05,1);
 const k=Math.min(4,Math.floor(joy*4.6));if(k!==ms){ms=k;$('#hp').textContent=MSG[k]}$('#hb').style.width=joy*100+'%';wag+=d*(2+joy*9);ex=mix(ex,act||px>8?0:clamp(px,-1.4,1.4),.08);ey=mix(ey,act||px>8?0:clamp(-py,-1,1),.08);
 const lp=Math.exp(-d*2.2);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const n=j*GW+i;if(act){const x=X0+(i+.5)/GW*(X1-X0),z=Z0+(j+.5)/GH*(Z1-Z0),q=(x-px)**2+(z+py)**2;if(q<.2){const w=(1-q/.2)**2*9;FX[n]=clamp(FX[n]+vx*w,-.95,.95);FY[n]=clamp(FY[n]-vy*w,-.95,.95)}}FX[n]*=lp;FY[n]*=lp;FB[n*4]=128+FX[n]*127;FB[n*4+1]=128+FY[n]*127}
 const bl=Math.sin(t*.9)>.985;shut=mix(shut,act&&joy>.2||bl?1:0,1-Math.exp(-d*(bl?40:16)));tg=mix(tg,joy>.4?1:0,1-Math.exp(-d*6));vx*=.7;vy*=.7;if(!gl||!ready)return;
 K.size(cv,1.75);const{g}=gl,tilt=K.rm?0:Math.sin(wag)*.035*joy+Math.sin(t*.7)*.018;gl.up();gl.f('s',W,H);gl.f('oo',X,Y);gl.f('r',R);gl.f('t',K.rm?0:t);gl.f('tilt',tilt);gl.f('shut',shut);gl.f('tg',tg);gl.f('br',K.rm?0:Math.sin(t*1.9));gl.f('eye',ex,ey);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);gl.draw()});
if(K.rm&&gl){const w=()=>ready?kick():setTimeout(w,120);w()}
cv.addEventListener('pointermove',e=>{const p=K.pos(e,cv),{W,H,R,X,Y}=fit(),x=(p.x*W-X)/R,y=(p.y*H-Y)/R;if(px<8){vx=clamp(x-px,-.12,.12);vy=clamp(y-py,-.12,.12)}px=x;py=y;if(Math.hypot(x,y)<1.25||Math.abs(x)<1&&y>0)last=performance.now()});cv.addEventListener('pointerleave',()=>{px=9;py=9});
cv.tabIndex=0;cv.addEventListener('keydown',e=>{if(/^(Arrow|Enter| )/.test(e.key)&&e.key!=='ArrowDown'&&e.key!=='ArrowUp'){e.preventDefault();px=Math.sin(e.timeStamp/90)*.5;py=-.2;vx=.1;last=performance.now();joy=Math.min(1,joy+.06)}});
/* ── 반 찾기 ── */
const Q=[['처음 본 친구를 만나면',['달려가요','냄새부터 맡아요','제 뒤에 숨어요']],['집에서는',['계속 놀자고 해요','창밖을 봐요','거의 자요']],['간식을 숨기면',['집을 뒤집어요','눈으로 말해요','까먹어요']]],an=[0,1,2],CL=[['mix','우당탕 반','에너지가 남아도는 친구들. 운동장을 제일 오래 써요.','귀를 양쪽으로 펼친 검은 얼룩 강아지'],['beagle','킁킁 반','코로 노는 친구들. 냄새 찾기를 매일 해요.','웃고 있는 비글'],['pug','느긋 반','천천히 걷는 친구들. 방석이 가장 푹신해요.','옆을 흘끗 보는 검은 퍼그'],['smile','수줍 반','처음이 어려운 친구들. 한 번에 넷까지만 모여요.','바닷가에서 웃는 갈색 흰색 강아지']];
$('#qz').innerHTML=Q.map((q,i)=>`<fieldset><legend>${q[0]}</legend><div class="seg">${q[1].map((a,j)=>`<button type="button" aria-pressed="${an[i]===j}">${a}</button>`).join('')}</div></fieldset>`).join('');$('#cl').innerHTML=CL.map(c=>`<li><img src="img/${c[0]}.webp" alt="${c[3]}" loading="lazy" width="900" height="1040"><div><h3>${c[1]}</h3><p>${c[2]}</p></div></li>`).join('');
const pick=()=>{const s=an.reduce((a,b)=>a+b,0),k=an[0]===2?3:s<=1?0:s<=3?1:2;$$('#cl li').forEach((l,i)=>l.classList.toggle('on',i===k))};$$('#qz fieldset').forEach((f,i)=>$$('button',f).forEach((b,j)=>b.onclick=()=>{an[i]=j;$$('button',f).forEach((x,n)=>x.setAttribute('aria-pressed',n===j));pick()}));pick();
$('#dy').innerHTML=[['08:30','문 앞에서 발 닦기'],['09:30','반끼리 인사, 엉덩이 냄새 맡기'],['11:00','운동장 한 바퀴'],['12:30','밥 먹고 불 끄고 낮잠'],['15:00','냄새 찾기, 운동장 또'],['18:00','발 닦고 집에 가기']].map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join('');
const NT=[['lick','초코','오늘 간식을 세 번 받고 네 번 받은 척했어요.',[['밥','한 그릇 다'],['응가','두 번, 예쁘게'],['낮잠','40분'],['단짝','보리']]],['gold','보리','꽃을 물고 다녔어요. 아무도 안 주고 집에 가져가고 싶대요.',[['밥','조금 남김'],['응가','한 번'],['낮잠','1시간 20분'],['단짝','초코']]],['pair','감자와 만두','둘이 풀숲에 들어가서 안 나왔어요. 풀씨 스물두 개 떼었어요.',[['밥','서로 바꿔 먹음'],['응가','나란히 한 번씩'],['낮잠','포개서 50분'],['단짝','서로']]]],nt=i=>{const n=NT[i];$('#ni').src=`img/${n[0]}.webp`;$('#ni').alt=n[1]+' 사진';$('#nh').textContent=n[1];$('#np').textContent=n[2];$('#nd').innerHTML=n[3].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');$$('#ns button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};$('#ns').innerHTML=NT.map(n=>`<button type="button">${n[1]}</button>`).join('');$$('#ns button').forEach((b,i)=>b.onclick=()=>nt(i));nt(0);
K.form($('#bf'),f=>`${f.get('n')}, ${f.get('d')}에 만나요! 좋아하는 장난감 하나만 챙겨 주세요. (샘플이라 실제로 접수되지는 않아요)`);
}
