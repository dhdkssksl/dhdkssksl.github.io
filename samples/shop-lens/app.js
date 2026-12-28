/* 또렷: 흐린 거리 위에 안경 모양을 얹고 렌즈 안쪽만 선명하게 그립니다. */
{const {$,$$,clamp,mix,won}=K;
const T=[['auto','변색',null],['clear','투명',null],['green','초록',[.36,.55,.42]],['brown','갈색',[.62,.42,.27]],['night','야간 운전',[1,.86,.42]]];
const S={x:.5,y:.4,tx:.5,ty:.4,d:3.5,h:18.5,t:'auto',shape:0,touched:false};
const c=$('#view'),G=K.gl(c,`
uniform sampler2D day,dusk,word;uniform vec2 R,P;uniform float B,H,Z,D,ph;uniform vec3 T,W;
vec2 cov(vec2 u,float a){float r=R.x/R.y;return r>a?vec2(u.x,(u.y-.5)*a/r+.5):vec2((u.x-.5)*r/a+.5,u.y);}
vec3 scene(vec2 u,float l){vec2 q=cov(u,1.5);vec3 a=textureLod(day,q,l).rgb,b=textureLod(dusk,q,l).rgb;vec3 s=mix(a*mix(vec3(1.),vec3(1.08,.96,.84),W.x),b*mix(vec3(1.),vec3(.42,.46,.66),W.y),H);float w=textureLod(word,u,max(0.,l-1.)).r;return mix(s,vec3(1.),w*.96);}
vec3 blur(vec2 u,float r){if(r<.0006)return scene(u,0.);vec3 s=vec3(0);float l=clamp(log2(r*340.),0.,5.);for(int i=0;i<22;i++){float a=float(i)*2.39996,k=sqrt((float(i)+.5)/22.)*r;s+=scene(u+vec2(cos(a)*R.y/R.x,sin(a))*k,l);}return s/22.;}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float lens(vec2 p){p.x=abs(p.x)-.2;return length(p*vec2(1.,1.06))-.152;}
void main(){vec2 p=(v-P)*vec2(R.x/R.y,1.)/Z;float d=lens(p);
 vec3 c=blur(v,B);float e=fwidth(d)*1.2;
 float sh=smoothstep(.09,-.02,abs(lens(p+vec2(-.012,.03)))-.008);c*=1.-.28*sh;
 if(d<.02){vec2 n=normalize(vec2(abs(p.x)-.2,p.y)+1e-4)*sign(vec2(p.x,1.));float rim=smoothstep(-.05,0.,d);vec3 s=scene(v-n*rim*.012,0.);s=mix(s,s*T,D);s+=pow(max(0.,1.-abs(dot(p-vec2(sign(p.x)*.2,0.),normalize(vec2(1.,1.4)))-.06)*22.),2.)*.1;c=mix(c,s,smoothstep(e,-e,d));}
 vec2 q=vec2(abs(p.x),p.y);float br=abs(length((q-vec2(0.,-.012))*vec2(1.,1.))-.06)-.009;br=max(br,-(p.y-.012));br=max(br,q.x-.052);
 float te=box(q-vec2(.39,.052),vec2(.05,.011),.006);float f=min(min(abs(d)-.0125,br),te);
 float g=clamp(-f/.0125,0.,1.);vec3 fc=mix(vec3(.05,.05,.06),vec3(.34,.19,.1),.5+.5*sin(p.x*61.+sin(p.y*47.)*2.)*sin(p.y*39.+p.x*17.));fc+=pow(g,2.)*.16+smoothstep(.55,.95,g)*smoothstep(-.1,.2,p.y)*.35;
 c=mix(c,fc,smoothstep(e,-e,f));
 c*=1.-.5*smoothstep(.42,0.,v.y)-.25*smoothstep(.88,1.,v.y);o=vec4(c,1);}`);
const wc=document.createElement('canvas');let wt;
function word(){const w=wc.width=1400,h=wc.height=Math.round(1400*c.clientHeight/c.clientWidth),x=wc.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const W=L10N.t('또렷');let s=Math.min(w*.47,h*.62);x.font=`700 ${s}px Gowun,serif`;s*=Math.min(1,w*.9/x.measureText(W).width);x.font=`700 ${s}px Gowun,serif`;x.fillText(W,w/2,h*(c.clientWidth<700?.36:.42));wt.img(wc)}
const ico=(n,on)=>`<button data-t="${n[0]}" aria-pressed="${on}">${n[1]}</button>`;$('#tint').innerHTML=T.map(t=>ico(t,t[0]===S.t)).join('');
$('#tint').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.t=b.dataset.t;$$('#tint button').forEach(x=>x.setAttribute('aria-pressed',x===b));tell();go&&go()};
const sun=h=>clamp(Math.sin((h-6)/13*Math.PI))*(h<19?1:0);
function tell(){S.d=+$('#dv').value;S.h=+$('#hv').value;$('#do').textContent=S.d?`-${S.d.toFixed(2)}`:'0.00';const m=Math.round(S.h%1*60);$('#ho').textContent=`${Math.floor(S.h)}:${String(m).padStart(2,'0')}`;
 if(!S.touched)return;const p=Math.round(sun(S.h)*75);$('#say').innerHTML=S.d<.5?'시력이 좋으시네요.<br>그래도 해는 가려 드릴게요.':S.t==='auto'?(p>45?`해가 셀 때예요.<br>변색 렌즈가 ${p}%까지 어두워졌어요.`:S.h>18.9?'해가 졌어요.<br>변색 렌즈도 투명해졌어요.':`햇빛이 약해요.<br>변색 렌즈는 ${p}%만 어두워요.`):S.t==='night'?'불빛 번짐이 신경 쓰이는 분들이<br>찾는 노란 렌즈예요.':S.t==='clear'?'투명 렌즈예요.<br>색은 그대로, 윤곽만 또렷하게.':'짙은 색 렌즈는<br>해 진 뒤 운전할 때 벗어 주세요.'}
['#dv','#hv'].forEach(i=>$(i).addEventListener('input',()=>{S.touched=true;tell();go&&go()}));tell();
let go;if(G){const gl=G.g;Promise.all([K.load('img/day.webp'),K.load('img/dusk.webp'),document.fonts.load('700 100px Gowun','또렷').catch(()=>0)]).then(([a,b])=>{G.tex(0,'day',1).img(a);G.tex(1,'dusk',1).img(b);wt=G.tex(2,'word',1);word();addEventListener('langchange',()=>{word();go()});let last=c.clientWidth;
 go=K.loop(c,(t,dt)=>{if(K.size(c,1.5)&&Math.abs(c.clientWidth-last)>30){last=c.clientWidth;word()}
  if(!S.touched&&!K.rm){S.tx=.5+Math.sin(t*.5)*.2;S.ty=(c.clientWidth<700?.64:.57)+Math.sin(t*.83)*.05}const k=K.rm?1:1-Math.exp(-dt*9);S.x=mix(S.x,S.tx,k);S.y=mix(S.y,S.ty,k);
  const s=T.find(q=>q[0]===S.t),dn=clamp((S.h-17)/2.2),D=S.t==='auto'?sun(S.h)*.85:s[2]?.9:0,q=s[2]||[.34,.37,.42];
  G.f('R',c.width,c.height);G.f('P',S.x,S.y);G.f('B',S.d*.0062);G.f('H',dn);G.f('Z',c.clientWidth<700?.62:.98);G.f('D',D);G.f('T',...q);G.f('W',S.h<9||S.h>16?1:0,clamp((S.h-19)/2.5),0);G.draw()})});
 const mv=e=>{const p=K.pos(e,c);S.touched=true;S.tx=clamp(p.x,.06,.94);S.ty=clamp(1-p.y,.2,.92);go&&K.rm&&go()};c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)mv(e)});c.addEventListener('pointerdown',mv)}
else{c.style.background='url(img/dusk.webp) center/cover'}

const P=[['a','하프','위만 뿔테, 아래는 얇은 금속. 책 읽는 날 어울려요.',168000],['b','동글','얇은 금속 테, 초록 렌즈',142000],['d','나비','눈꼬리가 살짝 올라간 테',156000],['c','물빛','비치는 살굿빛 테, 갈색 렌즈',149000]];
$('#goods').innerHTML=P.map(p=>`<article><figure><img src="img/${p[0]}.webp" alt="${p[1]} 안경" loading="lazy"></figure><div class="gi"><h3>${p[1]}</h3><b>${won(p[3])}</b><p>${p[2]}</p><button data-i="${p[0]}" aria-label="${p[1]} 담기">담기</button></div></article>`).join('');
$('#goods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=P.find(x=>x[0]===b.dataset.i);C.add({id:p[0],n:p[1],o:'기본 렌즈',p:p[3]})};

const FS=[['동근 테',120000],['네모 테',120000],['하프 테',138000]],FC=[['먹색','#17191d'],['밤색','#6e3b20'],['포도주','#6d1830'],['유리병 초록','#2c5b49'],['투명','#dfe7ea']],FL=[['투명','#ffffff',.25,60000],['변색','#5d666e',.6,130000],['초록','#2f5c45',.72,70000],['갈색','#79492a',.72,70000],['그러데이션','url(#gr)',1,90000]],F={s:1,c:1,l:4};
$('#fs').innerHTML=FS.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('');$('#fc').innerHTML=FC.map((x,i)=>`<button data-i="${i}" aria-label="${x[0]}" title="${x[0]}" style="background:${x[1]}"></button>`).join('');$('#fl').innerHTML=FL.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('');
function fit(){const [,col]=FC[F.c],[,lc,lo]=FL[F.l],L=[()=>`M0-98C62-98 104-54 104 0S62 98 0 98-104 54-104 0-62-98 0-98Z`,()=>`M-96-80C-40-92 60-92 100-80 122-72 120 10 96 58 78 92-62 92-90 62-118 22-122-72-96-80Z`,()=>`M-100-74C-40-88 60-88 104-74 116-20 100 84 0 88-100 84-116-20-100-74Z`][F.s](),clear=F.c===4;
 const one=(x,m)=>`<g transform="translate(${x} 165) scale(${m} 1)"><path d="${L}" fill="${lc}" fill-opacity="${lo}"/><path d="M-60-60-10-72-70 40-92 10Z" fill="#fff" opacity=".22"/><path d="${L}" fill="none" stroke="${F.s===2?'#b9a27a':col}" stroke-width="${F.s===2?5:F.s?17:11}" ${clear?'stroke-opacity=".85"':''}/>${F.s===2?`<path d="M-112-62C-60-92 60-96 118-78L122-40C60-62-60-58-108-30Z" fill="${col}"/>`:''}<path d="M100-52 158-60 162-34 104-22Z" fill="${col}"/><path d="M-70-83C-20-91 50-90 84-80" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/></g>`;
 $('#fsvg').innerHTML=`<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a3a" stop-opacity=".92"/><stop offset="1" stop-color="#e9b9a0" stop-opacity=".25"/></linearGradient></defs><ellipse cx="380" cy="304" rx="300" ry="13" fill="#10151d" opacity=".16"/>${one(236,-1)}${one(524,1)}<path d="M330 128C352 104 408 104 430 128" fill="none" stroke="${F.s===2?'#b9a27a':col}" stroke-width="${F.s===1?16:10}"/>`;
 [['#fs','s'],['#fc','c'],['#fl','l']].forEach(([q,k])=>$$(q+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===F[k])));$('#fn').textContent=`${FC[F.c][0]} ${FS[F.s][0]}, ${FL[F.l][0]} 렌즈`;$('#fp').textContent=won(FS[F.s][1]+FL[F.l][3])}
[['#fs','s'],['#fc','c'],['#fl','l']].forEach(([q,k])=>$(q).onclick=e=>{const b=e.target.closest('button');if(b){F[k]=+b.dataset.i;fit()}});fit();
$('#fa').onclick=()=>C.add({id:'fit',n:'맞춤 안경',o:$('#fn').textContent,p:FS[F.s][1]+FL[F.l][3]});

const wv=$('#wv');function wide(){const w=+wv.value,k=5.4,z=w<130?['작은 테',44]:w<142?['보통 테',48]:w<152?['넉넉한 테',52]:['큰 테',56],W=(w-6)*k,x=450-W/2,l=z[1]*k*.93,g=(W-2*l-60)/1;
 $('#wsvg').innerHTML=`<path d="M${450-w*k/2} 40v210M${450+w*k/2} 40v210" stroke="#10151d" stroke-width="2" stroke-dasharray="5 7"/><rect x="${x+30}" y="85" width="${l}" height="${l*.8}" rx="${l*.32}" fill="#c9dcec" stroke="#10151d" stroke-width="13"/><rect x="${x+W-30-l}" y="85" width="${l}" height="${l*.8}" rx="${l*.32}" fill="#c9dcec" stroke="#10151d" stroke-width="13"/><path d="M${x+30+l} 135Q450 100 ${x+W-30-l} 135M${x+34} 125H${x}M${x+W-34} 125H${x+W}" fill="none" stroke="#10151d" stroke-width="13"/><path d="M${x+30+l/2-7} 185h14m-7-7v14M${x+W-30-l/2-7} 185h14m-7-7v14" stroke="#ff6a3d" stroke-width="3"/>`;
 $('#wo').textContent=`${w}mm, ${z[0]}`;$('#wt').textContent=`렌즈 너비 ${z[1]}mm 안팎이 잘 맞아요. 눈동자가 렌즈 가운데에 오는지 가게에서 한 번 더 볼게요.`}
wv.oninput=wide;wide();
K.form($('#vf'),f=>`${f.get('n')} 님, ${f.get('d')} 검사 예약 화면까지 확인했어요. 샘플이라 접수되지는 않아요.`)}
