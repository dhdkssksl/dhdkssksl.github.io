{const {$,$$,clamp,mix}=K;
/* 언어: 코드, 이름, 문장, 지구본에 쓰는 글자, 도착 도시(경도, 위도), 글자당 단가 배율 */
const L=[['en','영어','Words<br>cross over','ABCDEFGHKLMNPRSTWYaeghkmr&',-74,40.7,1],['ja','일본어','ことばが<br>渡っていく','あいうえおかきさしたちなにのはまみもやゆらりをん海言',139.7,35.7,1],['zh','중국어','话语<br>正在渡海','中文字言天地人山水大海心日月书语风国',116.4,39.9,1],['fr','프랑스어','Les mots<br>traversent','éàçêèùôœîABDFGMRS',2.3,48.9,1.15],['de','독일어','Worte<br>setzen über','ßäöüÄÖÜGKWZEHR',13.4,52.5,1.15],['es','스페인어','Las palabras<br>cruzan','ñáéíóú¿¡ÑLABCMOR',-3.7,40.4,1.1],['pt','포르투갈어','As palavras<br>atravessam','ãõçáéêABDLMPRS',-46.6,-23.5,1.15],['ru','러시아어','Слова<br>плывут','ЖДЯЮФЩБГИЛПЦЧШЫЭ',37.6,55.8,1.2],['ar','아랍어','الكلمات<br>تعبر','عبتثجحخدرسشصطقكلمنهوي',46.7,24.7,1.4],['hi','힌디어','शब्द<br>पार जाते हैं','अआकखगघचजटडतदनपबमयरलवशसह',77.2,28.6,1.4],['th','태국어','ถ้อยคำ<br>เดินทางข้ามไป','กขคงจฉชซญณดตถทธนบปผพ',100.5,13.8,1.3],['vi','베트남어','Lời nói<br>sang sông','ĂÂĐÊÔƠƯăâđêôơưầể',105.8,21,1.2],['el','그리스어','Οι λέξεις<br>ταξιδεύουν','ΑΒΓΔΘΛΞΠΣΦΨΩαβγδλπω',23.7,38,1.35]];
const EX={ko:'가나다라마바사아자차카타파하말글길물봄꽃숲별',he:'אבגדהוזחטיכלמנסעפצקרשת',ka:'აბგდევზთიკლმნოპ',hy:'ԱԲԳԴԵԶԷԸԹԺԻԼ',am:'ሀለሐመሠረሰቀበተነአከወዘየደገጠ',bn:'অআকখগঘচছজটডতদনপবমযরলশ',my:'ကခဂငစဆဇညတထဒနပဖဘမယရ',km:'កខគឃងចឆជញដឋណតថទ',si:'අආඇකගචජටඩතදනපබමයරල'};
const set=k=>EX[k]||L.find(l=>l[0]===k)[3];
/* ── 글자 지구본: 그래픽 카드가 지구본 전체를 한 번에 그립니다. img/land.webp의 밝기는 나라 말 번호(1부터) × 10 ── */
const KEYS=['ko','ja','zh','ru','ar','hi','th','vi','el','he','de','fr','es','pt','ka','hy','am','bn','my','km','si','en'];
const cv=$('#globe'),fc=$('#fly'),RAD=Math.PI/180;let lang=-1,ry=-127*RAD,rx=.42,try_=ry,trx=rx,dr=null,idle=0,fly=[],G={R:1,S:1},dirty=1,sel=1,old=0,ids=null,paint,hot=1,ready=0,weak=0;
const vec=(lo,la)=>{lo*=RAD;la*=RAD;return[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)]};
const SEOUL=vec(127,37.5),slerp=(a,b,t)=>{const d=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),s=Math.sin(d)||1e-6,u=Math.sin((1-t)*d)/s,v=Math.sin(t*d)/s;return[a[0]*u+b[0]*v,a[1]*u+b[1]*v,a[2]*u+b[2]*v]};
/* 지구본 자리: 제목과 언어 버튼에 닿지 않는 만큼 크게 */
const SP=2.64;const place=()=>{const h=cv.parentNode,W=h.clientWidth,H=h.clientHeight,t=$('.ht'),m=W<860,top=m?t.offsetTop+t.offsetHeight+14:18,bot=$('.langs').offsetTop-(m?14:20),R=m?clamp((bot-top)/2,120,W*.46):Math.min((bot-top)/2,W*.23),cx=m?W*.5:W-R-Math.max(W*.055,30),cy=m?bot-R:(top+bot)/2,S=Math.round(R*SP);G={R,S};for(const c of[cv,fc])c.style.cssText=`width:${S}px;height:${S}px;left:${Math.round(cx-S/2)}px;top:${Math.round(cy-S/2)}px`;dirty=1};
const gl=K.gl(cv,`
uniform sampler2D land,font,mask;uniform vec4 rot;uniform float hot,px;const float PI=3.14159265;
float id(vec2 ll){return floor(texelFetch(land,ivec2(int(mod(ll.x/360.+.5,1.)*4096.),int(clamp(.5-ll.y/180.,0.,.9999)*2048.)),0).r*25.5+.5);}
void main(){vec2 q=(v-.5)*${SP.toFixed(2)};float r=length(q);
 float halo=exp(-max(r-1.,0.)*17.)*.2*smoothstep(1.3,1.05,r);vec3 glow=vec3(.36,.47,1.);
 if(r>1.+px){o=vec4(glow*halo,halo);return;}
 float z=sqrt(max(1.-min(r*r,1.),0.));vec3 n=vec3(q,z);
 float y=n.y*rot.z+n.z*rot.w,a=-n.y*rot.w+n.z*rot.z;vec3 g=vec3(n.x*rot.x-a*rot.y,y,n.x*rot.y+a*rot.x);
 vec2 ll=vec2(atan(g.x,g.z),asin(clamp(g.y,-1.,1.)))*180./PI;
 vec2 dx=dFdx(ll),dy=dFdy(ll);dx.x-=360.*floor(dx.x/360.+.5);dy.x-=360.*floor(dy.x/360.+.5);
 float lit=clamp(dot(n,normalize(vec3(-.45,.6,.75))),0.,1.);
 vec3 sea=mix(vec3(.80,.855,1.),vec3(.965,.975,1.),lit);
 /* 가는 경위선 */
 vec2 w=max(abs(dx)+abs(dy),vec2(1e-4)),gr=abs(fract(ll/15.+.5)-.5)*15.;vec2 ln=(1.-smoothstep(w*.35,w*1.1,gr))*vec2(step(abs(ll.y),75.),1.);sea=mix(sea,vec3(.56,.66,1.),max(ln.x,ln.y)*.34*smoothstep(0.,.35,z));
 /* 땅, 고른 말, 앞서 고른 말. 흐린 경계를 다시 또렷하게 */
 float cl=cos(ll.y*PI/180.);vec3 A=textureGrad(mask,vec2(ll.x/360.+.5,.5-ll.y/180.),vec2(dx.x*cl/360.,-dx.y/180.),vec2(dy.x*cl/360.,-dy.y/180.)).rgb;A.yz=smoothstep(.3,.7,A.yz/max(A.x,.08));float sh=clamp(.5*max(w.x,w.y)/.176,.18,.5);A.x=smoothstep(.5-sh,.5+sh,A.x);
 vec3 ink=mix(vec3(.055,.075,.25),vec3(.12,.165,.47),lit),red=mix(vec3(.80,.07,.03),vec3(.97,.20,.13),lit);
 float on=mix(A.z,A.y,hot);vec3 c=mix(sea,mix(ink,red,on),A.x);
 /* 글자: 땅 위에 가지런한 칸, 칸 전체가 땅일 때만 */
 if(A.x>.5&&z>.12){
 const float S=3.;float row=floor(ll.y/S),lc=(row+.5)*S,N=max(1.,floor(cos(lc*PI/180.)*360./S+.5)),W=360./N,lo=ll.x+180.,col=floor(lo/W);
 vec2 uv=vec2(fract(lo/W),1.-fract(ll.y/S)),ce=vec2((col+.5)*W-180.,lc);float k=id(ce);
 float whole=step(.5,k)*step(k,22.5);vec2 e=vec2(W,S)*.34;whole*=step(.5,id(ce+e))*step(.5,id(ce-e))*step(.5,id(ce+vec2(e.x,-e.y)))*step(.5,id(ce+vec2(-e.x,e.y)));
 if(whole>.5){float h=fract(sin(dot(vec2(row,col),vec2(12.99,78.23)))*4375.85);vec2 cell=vec2(floor(h*16.),k-1.);vec2 sc=vec2(1./16.,1./22.);
  float t=textureGrad(font,(cell+mix(vec2(.06),vec2(.94),uv))*sc,vec2(dx.x/W,-dx.y/S)*sc*.88,vec2(dy.x/W,-dy.y/S)*sc*.88).r;
  c=mix(c,mix(vec3(.60,.69,1.),vec3(1.),on),t*mix(.82,1.,on)*smoothstep(.12,.42,z));}}
 c=mix(c,vec3(.30,.42,1.),pow(1.-z,4.)*.5);
 float al=1.-smoothstep(1.-px,1.+px,r);o=vec4(mix(glow*halo,c,al),mix(halo,1.,al));}`,{alpha:true,premultipliedAlpha:true});
if(gl){const{g}=gl;g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
 const mk=(i,n)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(gl.u(n),i);for(const a of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE)};
 mk(0,'land');for(const a of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,a,g.NEAREST);
 mk(1,'font');g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAX_LEVEL,4);
 mk(2,'mask');g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const M=new Uint8Array(2048*1024*4);paint=()=>{const m=new Uint32Array(M.buffer),T=new Uint32Array(32);for(let k=1;k<32;k++)T[k]=255|(k===sel?65280:0)|(k===old?16711680:0);for(let k=0;k<m.length;k++)m[k]=T[ids[k]];g.activeTexture(g.TEXTURE2);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,2048,1024,0,g.RGBA,g.UNSIGNED_BYTE,M);g.generateMipmap(g.TEXTURE_2D)};
 /* 글자판: 한 줄에 한 나라 말, 열여섯 글자 */
 const face=()=>{const C=64,c=document.createElement('canvas'),x=c.getContext('2d');c.width=C*16;c.height=C*22;x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${C*.66}px "Pretendard Variable",Pretendard,"Noto Sans KR","Noto Sans","Noto Sans JP",sans-serif`;KEYS.forEach((k,j)=>{const s=[...set(k)];for(let i=0;i<16;i++)x.fillText(s[i*7%s.length],C*(i+.5),C*(j+.53))});g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);dirty=1};
 face();document.fonts?.ready.then(face);
 K.load('img/land.webp').then(async i=>{await i.decode?.().catch(()=>{});const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(i,0,0,2048,1024);const px=x.getImageData(0,0,2048,1024).data;ids=new Uint8Array(2048*1024);for(let k=0;k<ids.length;k++)ids[k]=Math.round(px[k*4]/10);paint();g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,i);ready=1;dirty=1;cv.classList.add('on');kick()})}
else cv.classList.add('on','flat');
const fx=fc.getContext('2d'),at={};function glyph(ch){if(at[ch])return at[ch];const C=96,c=document.createElement('canvas');c.width=c.height=C;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.font=`800 ${C*.66}px "Pretendard Variable",Pretendard,"Noto Sans KR","Noto Sans","Noto Sans JP",sans-serif`;x.lineJoin='round';x.lineWidth=13;x.strokeStyle='#fff';x.strokeText(ch,C/2,C/2+3);x.fillStyle='#1a3bff';x.fillText(ch,C/2,C/2+3);return at[ch]=c}
const pick=k=>{const n=KEYS.indexOf(k)+1;if(n===sel)return;old=sel;sel=n;if(ready)paint();hot=K.rm?1:0;dirty=1};
const kick=K.loop(cv,(t,d)=>{/* 그래픽 가속이 꺼진 컴퓨터: 저절로 돌지 않고, 누르거나 끌 때만 그립니다 */if(K.q<.6)weak=1;if(weak)K.q=1;if(!dr){idle+=d;if(!K.rm&&!weak&&idle>(lang<0?0:7))try_+=d*.07}const e=K.rm?1:1-Math.exp(-d*4),a=mix(ry,try_,e),b=mix(rx,trx,e);if(Math.abs(a-ry)+Math.abs(b-rx)>1e-5)dirty=1;ry=a;rx=b;if(hot<1){hot=Math.min(1,hot+d*2.6);dirty=1}
 const y0=Math.cos(ry),y1=Math.sin(ry),x0=Math.cos(rx),x1=Math.sin(rx);
 if(gl&&ready){if(K.size(cv,weak?1:2))dirty=1;if(dirty){gl.f('rot',y0,y1,x0,x1);gl.f('hot',hot);gl.f('px',SP/cv.width);gl.draw();dirty=0}}
 draw(d,y0,y1,x0,x1)});
/* 날아가는 글자: 중간을 지나면 그 나라 글자로 바뀝니다 */
let clean=1;function draw(d,y0,y1,x0,x1){if(!fly.length){if(!clean){fx.clearRect(0,0,fc.width,fc.height);clean=1}return}clean=0;K.size(fc,2);const c=fx,W=fc.width,C=W/2,R=W/SP;c.clearRect(0,0,W,W);
 const pr=(p,h)=>{const x=p[0]*y0+p[2]*y1,z=-p[0]*y1+p[2]*y0;return[x*h,(p[1]*x0-z*x1)*h,(p[1]*x1+z*x0)*h]},see=q=>q[2]>0||Math.hypot(q[0],q[1])>1;
 for(const f of fly){f.t+=K.rm?0:d*.3;const P=u=>pr(slerp(SEOUL,f.v,u),1+Math.sin(u*Math.PI)*f.h);
  c.lineWidth=R*.007;c.strokeStyle='#1a3bff';c.lineCap='round';c.beginPath();let up=1;const end=K.rm?1:clamp(f.t*1.6);for(let i=0;i<=60*end;i++){const q=P(i/60);if(!see(q)){up=1;continue}c[up?'moveTo':'lineTo'](C+q[0]*R,C-q[1]*R);up=0}c.stroke();
  for(const u of[0,1]){const q=P(u);if(q[2]<.02||end<u)continue;c.fillStyle='#fff';c.beginPath();c.arc(C+q[0]*R,C-q[1]*R,R*.027,0,7);c.fill();c.fillStyle=u?'#f02a1d':'#1a3bff';c.beginPath();c.arc(C+q[0]*R,C-q[1]*R,R*.017,0,7);c.fill()}
  const n=K.rm?f.b.length:Math.max(f.a.length,f.b.length);for(let i=0;i<n;i++){const u=K.rm?(n-i)/(n+1):(f.t-i*.06)%(1+n*.06+.5);if(u<=0||u>=1)continue;const q=P(u*u*(3-2*u));if(!see(q))continue;const s=R*.17*Math.min(1,u*9,(1-u)*9),w=u<.5&&!K.rm?f.a:f.b,ch=w[f.rev?w.length-1-i:i];if(!ch)continue;const g=glyph(ch);c.save();c.translate(C+q[0]*R,C-q[1]*R);c.scale(K.rm?1:Math.max(.08,Math.abs(Math.cos(clamp((u-.42)/.16)*Math.PI))),1);c.drawImage(g,-s/2,-s/2,s,s);c.restore()}}}
const KO=[...'말이건너갑니다'];
function phrase(h,l){const e=$('#ph'),go=()=>{e.lang=l;e.innerHTML=h.split('<br>').map(x=>['ar','hi','th','he'].includes(l)?`<span>${x}</span>`:x.split(' ').map(w=>`<span>${w}</span>`).join(' ')).join('<br>')};e.classList.add('sw');setTimeout(()=>{go();e.classList.add('sw');e.offsetWidth;e.classList.remove('sw')},K.rm?0:260)}
function go(i){lang=i;idle=0;pick(i<0?'ko':L[i][0]);kick();$$('.langs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i+1));if(i<0){phrase('말이<br>건너갑니다','ko');fly=[];try_=near(-127);trx=.42;return}const l=L[i],lo=+l[4],la=l[5];phrase(l[2],l[0]);const v=vec(lo,la),mid=slerp(SEOUL,v,.6),mlo=Math.atan2(mid[0],mid[2])*180/Math.PI,ang=Math.acos(clamp(SEOUL[0]*v[0]+SEOUL[1]*v[1]+SEOUL[2]*v[2],-1,1));try_=near(-mlo);trx=clamp(Math.asin(mid[1])*.75,-.5,.9);/* 오른쪽으로 갈 때는 끝 글자가 앞장서야 바로 읽힙니다 */const rt=((lo-127+540)%360)-180>0;fly=[{t:0,v,rev:l[0]==='ar'?!rt:rt,h:.07+ang*.075,a:KO,b:[...l[2].replace(/<br>| /g,'')].filter(c=>!/[\u0300-\u036f\u0900-\u0903\u093a-\u094f\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(c))}];$('#ql').value=l[0];quote()}
new ResizeObserver(()=>{place();kick()}).observe($('.hero'));document.fonts?.ready.then(place);place();
const near=d=>{let a=d*Math.PI/180;while(a-try_>Math.PI)a-=2*Math.PI;while(a-try_<-Math.PI)a+=2*Math.PI;return a};
$('.langs').innerHTML=['한국어',...L.map(l=>l[1])].map((n,i)=>`<button type="button" aria-pressed="${!i}">${n}</button>`).join('');$$('.langs button').forEach((b,i)=>b.onclick=()=>{go(i-1);const p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})});
cv.addEventListener('pointerdown',e=>{dr=[e.clientX,e.clientY,try_,trx];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(dr){try_=dr[2]+(e.clientX-dr[0])/G.R;trx=clamp(dr[3]+(e.clientY-dr[1])/G.R,-1,1);idle=0}});for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>dr=null);cv.addEventListener('keydown',e=>{const k={ArrowLeft:-.25,ArrowRight:.25}[e.key];if(k){try_+=k;idle=0;e.preventDefault()}});
/* ── 세 번 옮기기 ── */
const DR=[['초벌','일요일에만 비가 오는 방식으로 비가 오고 있었다.','뜻은 맞아요. 그런데 이렇게 말하는 사람은 없어요.'],['재벌','<s>일요일에만 비가 오는 방식으로</s><ins>일요일에나 내릴 법한</ins> 비가 <s>오고</s><ins>내리고</ins> 있었다.','두 번 나온 “비가 오”를 덜어 내고, 소리 내어 읽어 봐요.'],['완성','<mark>꼭 일요일 같은</mark> 비가 내렸다.','다른 사람이 원문을 가리고 읽어도 비가 보이면 끝이에요.']];
$('.stepb').innerHTML=DR.map((d,i)=>`<button type="button">${d[0]}</button>`).join('');const dset=i=>{$$('.stepb button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('#tr').innerHTML=DR[i][1];$('#memo').textContent=DR[i][2]};$$('.stepb button').forEach((b,i)=>b.onclick=()=>dset(i));dset(1);
/* ── 종류와 견적 ── */
const KD=[['책과 이야기','소설, 에세이, 그림책. 말투를 먼저 맞추고 시작해요.',90],['상품과 화면','쇼핑몰, 앱, 메뉴판. 칸 길이에 맞춰 다듬어요.',70],['계약과 문서','용어집을 만들어 처음부터 끝까지 같은 말로 옮겨요.',110],['편지','개인적인 글은 옮긴 뒤 파일을 지워 드려요.',60]];let k=0,due=0;const DU=[['넉넉히',1,900],['보통',1.2,1600],['급해요',1.6,3000]];
$('#kd').innerHTML=KD.map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span><em>한 글자 ${x[2]}원부터</em></li>`).join('');$('#ql').innerHTML=L.map(l=>`<option value="${l[0]}">${l[1]}</option>`).join('');
const seg=(id,A,f)=>{$('#'+id).innerHTML=A.map((x,i)=>`<button type="button" aria-pressed="${!i}">${x[0]}</button>`).join('');$$('#'+id+' button').forEach((b,i)=>b.onclick=()=>{$$('#'+id+' button').forEach((y,j)=>y.setAttribute('aria-pressed',i===j));f(i);quote()})};seg('qk',KD,i=>k=i);seg('qd',DU,i=>due=i);
function quote(){const n=[...$('#qt').value.replace(/\s/g,'')].length,l=L.find(x=>x[0]===$('#ql').value),raw=n*KD[k][2]*l[6]*DU[due][1],p=n?Math.max(20000,Math.round(raw/1000)*1000):0,days=n?Math.max(1,Math.ceil(n/DU[due][2]))+1:0;$('#qc').textContent=n.toLocaleString('ko-KR');$('#qp').textContent=K.won(p);$('#qw').textContent=n?`${l[1]}, 약 ${days}일${raw<20000?' (기본 요금)':''}`:'원고를 넣어 주세요';$('#ss').textContent=n?`${l[1]} · ${KD[k][0]} · ${n.toLocaleString('ko-KR')}자 · ${K.won(p)}`:'견적 칸에 원고를 넣으면 여기에 정리돼요.'}
$('#qt').oninput=quote;$('#ql').onchange=quote;quote();
/* 화면 언어를 바꾸면 지구본도 그 언어로 건너갑니다 */
const home=()=>$$('.langs button')[1+L.findIndex(l=>l[0]===L10N.lang)].click();if(L10N.lang!=='ko')home();addEventListener('langchange',home);
/* ── 파일 열기: 글과 워드 파일을 이 화면 안에서만 읽습니다 ── */
async function docx(buf){const v=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;let p=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n--;){const nl=v.getUint16(p+28,true),nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl));if(nm==='word/document.xml'){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),o=v.getUint32(p+42,true),st=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),raw=u.subarray(st,st+cs);const xml=m?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():new TextDecoder().decode(raw);const x=new DOMParser().parseFromString(xml,'application/xml');return[...x.getElementsByTagName('w:p')].map(p=>[...p.getElementsByTagName('w:t')].map(t=>t.textContent).join('')).join('\n').trim()}p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}throw 0}
async function take(f){const say=t=>K.say($('#fm'),t);if(!f)return;if(f.size>5e6)return say('5MB까지 열 수 있어요.');if(!/\.(txt|md|srt|docx)$/i.test(f.name))return say('txt, md, srt, docx 파일만 열 수 있어요.');
 try{const b=await f.arrayBuffer();let t;if(/\.docx$/i.test(f.name))t=await docx(b);else try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('euc-kr').decode(b)}if(/\.srt$/i.test(f.name))t=t.replace(/^\d+\s*$/gm,'').replace(/^.*-->.*$/gm,'').replace(/\n{2,}/g,'\n').trim();if(!t.trim())return say('파일에서 글을 찾지 못했어요.');$('#qt').value=t.slice(0,2e5);$('#qt').scrollTop=0;quote();terms();say('파일을 열었어요. 글자 수와 금액을 다시 셌어요.')}catch{say('파일을 읽지 못했어요. 글을 복사해 붙여 넣어 주세요.')}}
$('#qf').onchange=e=>{take(e.target.files[0]);e.target.value=''};const qa=$('.qa');for(const k of['dragenter','dragover'])qa.addEventListener(k,e=>{e.preventDefault();qa.classList.add('drop')});for(const k of['dragleave','drop'])qa.addEventListener(k,e=>{e.preventDefault();qa.classList.remove('drop')});qa.addEventListener('drop',e=>take(e.dataTransfer.files[0]));
/* ── 용어집: 자주 나온 말을 골라 두면 끝까지 같은 말로 옮깁니다 ── */
const h=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),GL=[];const cnt=w=>w?$('#qt').value.split(w).length-1:0;
const JO=/(은|는|이|가|을|를|의|에|도|만|로|으로|에서|에게|까지|부터|처럼|와|과|하고|이나|나|라도)$/;
function terms(){const m={};for(const w of $('#qt').value.match(/[\p{L}\p{N}]+/gu)||[]){const s=/[가-힣]/.test(w)&&w.length>2?w.replace(JO,''):w;if([...s].length>1)m[s]=(m[s]||0)+1}const a=Object.entries(m).filter(([w])=>!GL.some(g=>g.a===w)).sort((x,y)=>y[1]-x[1]||y[0].length-x[0].length).slice(0,6);
 $('#gs').innerHTML=a.map(([w])=>`<button type="button" data-ko translate="no">${h(w)}</button>`).join('');$('#gt').innerHTML=GL.length?GL.map((g,i)=>`<li><b data-ko translate="no">${h(g.a)}</b><i aria-hidden="true">→</i><span data-ko translate="no">${h(g.b)}</span><em>${cnt(g.a)}번 나와요</em><button type="button" data-i="${i}">지우기</button></li>`).join(''):'<li class="no">아직 정한 말이 없어요.</li>'}
$('#gs').onclick=e=>{const b=e.target.closest('button');if(b){$('#ga').value=b.textContent;$('#gb').focus()}};$('#gt').onclick=e=>{const b=e.target.closest('button');if(b){GL.splice(+b.dataset.i,1);terms();$('#ga').focus()}};
$('#gf').onsubmit=e=>{e.preventDefault();const a=$('#ga').value.trim(),b=$('#gb').value.trim(),er=$('.err',$('#gf'));if(!a||!b){K.say(er,'원문의 말과 옮길 말을 둘 다 적어 주세요.');(a?$('#gb'):$('#ga')).focus();return}const o=GL.find(g=>g.a===a);if(o)o.b=b;else if(GL.length<8)GL.push({a,b});else return K.say(er,'여덟 개까지 적을 수 있어요.');$('#ga').value=$('#gb').value='';er.textContent='';terms();$('#ga').focus()};
let tq=0;$('#qt').addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(terms,400)});terms();
/* ── 의뢰와 진행 보기: 맡긴 원고는 이 브라우저에만 번호로 남습니다(본문, 이름, 연락처는 저장하지 않음) ── */
const KEY='pro-translate:jobs';let J=[];try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))J=v.filter(j=>j&&j.no&&KD[j.k]&&L.some(l=>l[0]===j.l))}catch{}const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(J))}catch{}};
const DEMO={no:'OK-1024',l:'en',k:0,n:18240,p:1641600,g:[{a:'대목',b:'passage'},{a:'골목',b:'alley'}],demo:1,q:null};
const TL=[['원고 받음','글자 수와 용어를 확인했어요'],['초벌','뜻을 먼저 옮겨요'],['재벌','소리 내어 읽으며 다듬어요'],['다른 사람이 읽기','원문을 가리고 읽어요'],['보내 드림','파일과 용어집을 함께 드려요']],AT=['12월 21일','12월 23일','진행 중','12월 29일 예정','12월 30일 예정'],AN=['장면이라는 뜻이에요','순간이라는 뜻이에요','번역가님이 골라 주세요'];let job=DEMO;
const stage=j=>j.demo?2:Math.min(4,Math.floor((Date.now()-j.at)/6e4));
function show(j){job=j;const n=stage(j),l=L.find(x=>x[0]===j.l);$('#jb').innerHTML=`<p class="jn" translate="no">${h(j.no)}</p><p class="ji"><span>한국어 → ${l[1]}</span> <span>${KD[j.k][0]}</span> <span>${j.n.toLocaleString('ko-KR')}자</span> <span>${K.won(j.p)}</span></p>${j.g.length?`<p class="jg">${j.g.map(g=>`<span data-ko translate="no">${h(g.a)} → ${h(g.b)}</span>`).join('')}</p>`:''}`;
 $('#tl').innerHTML=TL.map((x,i)=>`<li class="${i<n||n===4?'ok':i===n?'now':''}"><div><b>${x[0]}</b>${x[1]}</div><span>${j.demo?AT[i]:i<n||n===4?'마침':i===n?'진행 중':''}</span></li>`).join('');
 $('#qz').innerHTML=j.demo?`<h3>번역가가 물었어요</h3><blockquote data-ko lang="ko">같은 대목에서 웃었다.</blockquote><p>여기서 ‘대목’은 어떤 뜻인가요? 답에 따라 옮길 말이 달라져요.</p>${j.q===null?`<div class="seg">${AN.map(a=>`<button type="button">${a}</button>`).join('')}</div>`:`<p class="an"><b>${AN[j.q]}</b> <span lang="en" data-ko>${['We laughed at the same scene.','We laughed at the same moment.','We laughed in all the same places.'][j.q]}</span></p><button type="button" class="re">답 바꾸기</button>`}`:'<p class="fine">샘플이라 1분에 한 단계씩 넘어가요. 원고와 연락처는 저장하지 않았어요.</p>';
 $$('#qz .seg button').forEach((b,i)=>b.onclick=()=>{DEMO.q=i;show(DEMO);$('#qz .re').focus()});const r=$('#qz .re');if(r)r.onclick=()=>{DEMO.q=null;show(DEMO);$('#qz .seg button').focus()};list()}
function list(){$('#jl').innerHTML=[DEMO,...J].map(j=>`<button type="button" aria-pressed="${j===job}"><b translate="no">${h(j.no)}</b> <span>${L.find(x=>x[0]===j.l)[1]}</span>${j.demo?' <em>예시</em>':''}</button>`).join('');$$('#jl button').forEach((b,i)=>b.onclick=()=>{show([DEMO,...J][i]);$('#tn').value=job.no;$$('#jl button')[i].focus()})}
show(J[0]||DEMO);$('#tn').value=job.no;setInterval(()=>{if(!job.demo&&stage(job)<=4&&!document.hidden){const f=$('#track').contains(document.activeElement);if(!f)show(job)}},1e4);
K.form($('#tf'),f=>{const j=[DEMO,...J].find(j=>j.no===f.get('n').trim().toUpperCase());if(j){show(j);return j.demo?'예시 원고예요. 재벌 단계에 있어요.':'찾았어요. 아래에서 확인해 주세요.'}return'그 번호는 없어요. 예시 번호 OK-1024를 넣어 보세요.'});
K.form($('#sf'),f=>{const n=[...$('#qt').value.replace(/\s/g,'')].length;if(!n)return'견적 칸에 원고를 먼저 넣어 주세요.';let no;do no='OK-'+(1100+Math.floor(Math.random()*8800));while(J.some(j=>j.no===no));const l=$('#ql').value,raw=n*KD[k][2]*L.find(x=>x[0]===l)[6]*DU[due][1];J=[{no,l,k,n,p:Math.max(20000,Math.round(raw/1000)*1000),g:GL.map(g=>({...g})),at:Date.now()},...J].slice(0,5);keep();show(J[0]);$('#tn').value=no;$('#sgo').hidden=false;return`${f.get('n')}님, 접수 번호는 ${no}예요. (샘플이라 실제로 전송되지는 않아요)`});
}
