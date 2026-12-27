{const {$,$$,clamp,mix}=K;
/* ── 동판화 셰이더: 사진의 밝기를 선의 굵기로 바꾸고, 촛불이 닿는 곳만 드러냅니다 ── */
const FR=`uniform vec2 R,I;uniform sampler2D P;uniform float T,M,A,W;uniform vec3 C[9];uniform int N;uniform vec2 F;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec2 cov(vec2 u){float a=R.x/R.y,b=I.x/I.y;vec2 s=a>b?vec2(1,b/a):vec2(a/b,1);return (u-.5)*s+vec2(.5)+(1.-s)*(F-.5);}
float lum(vec2 u){vec3 c=texture(P,u).rgb;return dot(c,vec3(.3,.59,.11));}
float eng(vec2 u){vec2 p=u*R/W;vec2 q=cov(u);if(M<.5)q.x=1.-q.x;float l=lum(q);vec2 e=vec2(3.,0)/I;vec2 g=vec2(lum(q+e.xy)-lum(q-e.xy),lum(q+e.yx)-lum(q-e.yx));
 l=pow(clamp(l*1.25+.02,0.,1.),.82);float w=ns(p*.035)*5.+dot(g,vec2(1.))*7.;float aa=1.1/W;
 float a=abs(fract((p.x*.32+p.y*.95+w)*.24)-.5)*2.;float ink=smoothstep(l*1.12-aa,l*1.12+aa,a+.03);
 float b=abs(fract((p.x*.9-p.y*.42+w*.7)*.24)-.5)*2.;ink=max(ink,smoothstep(l*2.1-aa,l*2.1+aa,b)*step(l,.5));
 float d=abs(fract((p.x*.1+p.y*-1.+w)*.36)-.5)*2.;ink=max(ink,smoothstep(l*3.6-aa,l*3.6+aa,d)*step(l,.28));
 ink=max(ink,smoothstep(.16,.32,length(g)));return clamp(ink,0.,1.);}
float flame(vec2 p,float s){p/=s;p.y+=.05;float sw=(ns(vec2(T*3.1,s*9.))-.5)*.5*max(p.y,0.);p.x+=sw*p.y;float w=.24*sqrt(clamp(p.y+.32,0.,1.))*pow(clamp(1.05-p.y,0.,1.),1.15)*1.35;return smoothstep(.05,-.05,abs(p.x)-w)*step(-.32,p.y)*step(p.y,1.05);}
void main(){vec2 u=v;float as=R.x/R.y;vec3 ph=texture(P,cov(u)).rgb;if(M<.5)ph=texture(P,vec2(1.-cov(u).x,cov(u).y)).rgb;float k=eng(u);
 if(M>.5){vec2 d=(u-C[0].xy)*vec2(as,1.);float r=smoothstep(.30,.24,length(d))*A;vec3 pa=mix(vec3(.937,.902,.835),vec3(.10,.07,.05),k);o=vec4(mix(pa,ph,r),1.);return;}
 float li=0.,col=0.;for(int i=0;i<N;i++){vec2 d=(u-C[i].xy)*vec2(as,1.);float fk=.9+.1*ns(vec2(T*5.+float(i)*7.,2.));float q=length(d*vec2(1.,.92))*(as<1.?1.75:1.2);li+=C[i].z*fk*(exp(-q*q*8.)*1.1+exp(-q*2.8)*.55);col+=C[i].z*exp(-q*q*7.);}
 li=min(li,1.35);float full=smoothstep(4.2,7.,float(N))*A;
 vec3 pl=vec3(.98,.86,.66)*(1.-k);vec3 c=pl*li*mix(vec3(1.,.55,.28),vec3(1.),clamp(li,0.,1.))+vec3(.075,.058,.044)*(1.-k*.7);
 vec3 warm=ph*ph*vec3(1.02,.94,.82)*clamp(li*.95,0.,.98)*(1.-.5*smoothstep(.8,1.,u.y));c=mix(c,warm,A*smoothstep(.12,.7,col));
 /* 메뉴와 제목이 놓이는 자리는 어둡게 눌러 글자가 읽히게 합니다 */
 c*=1.-.72*smoothstep(.84,.97,u.y);c*=1.-.74*smoothstep(.5,.2,u.y)*(as<1.?1.:smoothstep(.75,.25,u.x));
 for(int i=0;i<N;i++){vec2 d=(u-C[i].xy)*vec2(as,1.);float s=.045;float f=flame(d,s);float bd=smoothstep(.0085,.0065,abs(d.x))*step(d.y,-.012)*step(-.14,d.y)*C[i].z;if(i>0||A>=0.)c=mix(c,vec3(1.,.90,.70)*(.62+.38*smoothstep(-.13,-.01,d.y))*(.82+.18*smoothstep(.008,-.004,d.x)),bd*step(.5,float(i>0)));c=mix(c,mix(vec3(1.,.48,.08),vec3(1.,.95,.72),smoothstep(.55,.0,length((d-vec2(0,.008))/s))),f*C[i].z);}
 o=vec4(c,1);}`;
async function eng(cv,src,mode,fx){const G=K.gl(cv,FR);if(!G)return null;const im=await K.load(src);const t=G.tex(0,'P',true);t.img(im);G.f('I',im.width,im.height);G.f('M',mode);G.f('F',...(fx||[.5,.5]));return G}
const cv=$('#dark'),L=[[.66,.62,1]];let tx=.62,ty=.62,free=true,A=0,gt=0,dead=0;const put=innerWidth<861?[[.26,.66,0]]:[[.42,.68,0],[.86,.52,0]];
eng(cv,'img/candles.webp',0,[.4,.35]).then(G=>{if(!G){cv.style.background='url(img/candles.webp) center/cover';return}const arr=new Float32Array(27);let snuff=1;
 K.loop(cv,(t,d)=>{K.size(cv,1.5);if(free){tx=.66+Math.sin(t*.45)*.16;ty=.6+Math.sin(t*.73)*.1}L[0][0]=mix(L[0][0],tx,K.rm?1:.13);L[0][1]=mix(L[0][1],ty,K.rm?1:.13);
  snuff=mix(snuff,dead?0:1,1-Math.exp(-d*(dead?5:2)));const N=1+put.length;arr.set([L[0][0],L[0][1],snuff]);put.forEach((p,i)=>{p[2]=mix(p[2],dead?0:1,1-Math.exp(-d*3));arr.set(p,3+i*3)});gt=put.length>=6&&!dead?1:0;A=mix(A,gt,1-Math.exp(-d*1.6));
  if(dead&&performance.now()>dead){dead=0;put.length=0}
  G.f('R',cv.width,cv.height);G.f('T',K.rm?1:t);G.f('W',clamp(cv.width/1150,.9,1.7));G.f('A',A);G.g.uniform3fv(G.u('C[0]'),arr);G.g.uniform1i(G.u('N'),N);G.draw()})});
const say=()=>{$('#cnt').textContent=put.length>=6?'다 켰어요. 이제 색이 보여요.':put.length?`초 ${put.length}자루 켜짐. 여섯 자루를 켜면 색이 돌아와요.`:''};
say();
const mv=e=>{const p=K.pos(e,cv);tx=p.x;ty=1-p.y;free=false};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerleave',()=>free=true);
cv.addEventListener('click',e=>{mv(e);dead=0;if(put.length>=8)put.shift();put.push([tx,ty,0]);say()});
$('#all').onclick=()=>{dead=0;put.length=0;[[.12,.64],[.3,.4],[.45,.7],[.62,.36],[.76,.66],[.9,.42]].forEach((p,i)=>setTimeout(()=>{put.push([...p,0]);say()},K.rm?0:i*230))};
$('#off').onclick=()=>{dead=performance.now()+1500;$('#cnt').textContent='후.';setTimeout(()=>{if(!put.length)say()},1700)};
/* ── 본문 동판화: 갖다 대면 사진이 드러나요 ── */
$$('.en').forEach(async(c,i)=>{const G=await eng(c,c.dataset.src,1,[.5,i===1?.52:.5]);if(!G)return;let x=.5,y=.5,a=0,on=0;const go=K.loop(c,(t,d)=>{K.size(c,1.5);a=mix(a,on||(!K.rm&&Math.sin(t*.5+i*2)>.55?1:0),.08);if(!on){x=.5+Math.sin(t*.4+i)*.2;y=.5+Math.cos(t*.5+i)*.15}G.f('R',c.width,c.height);G.f('W',clamp(c.width/760,1,1.7));G.f('A',a);G.g.uniform3fv(G.u('C[0]'),new Float32Array([x,y,1]));G.draw()});c.addEventListener('pointermove',e=>{const p=K.pos(e,c);x=p.x;y=1-p.y;on=1;if(K.rm){a=1;go()}});c.addEventListener('pointerleave',()=>on=0)});
/* ── 옆에서 타는 초: 읽은 만큼 짧아져요 ── */
const stk=()=>{const p=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)),h=innerHeight,k=40/Math.max(1,$('.stick').clientWidth);const s=$('.stick svg');s.setAttribute('viewBox',`0 0 40 ${h*k}`);const H=h*k,y=H*mix(.2,.93,p);$('#wx').setAttribute('d',`M8 ${H}V${y+6}Q9 ${y} 14 ${y+2}Q20 ${y+5} 27 ${y+1}Q32 ${y} 32 ${y+7}V${H}z`);$('#wd').setAttribute('d',`M8 ${y+6}q-3 ${10+p*20} 0 ${24+p*26}q2 5 4 0q1 -9 0 ${-18-p*20}zM32 ${y+7}q4 ${14+p*10} 1 ${34+p*8}q-3 5 -5 -1q0 -12 1 ${-26}z`);$('#wk').setAttribute('d',`M20 ${y+4}Q19 ${y-3} 20.500 ${y-9}`.replace('.500','.5'));$('#fl').setAttribute('transform',`translate(0 ${y-37})`)};addEventListener('scroll',stk,{passive:true});addEventListener('resize',stk);stk();
/* ── 향 ── */
const SC=[['비 갠 뒤','젖은 흙, 이끼, 쇠 난간',28000],['할머니 장롱','나프탈렌 말고, 오동나무와 말린 귤껍질',31000],['첫 기차','커피, 찬 공기, 새 신문',28000],['불 꺼진 성당','유향, 돌바닥, 눌어붙은 촛농',34000],['그냥 밀랍','아무것도 넣지 않은 꿀 냄새',22000]];let sc=0;
$('#sc').innerHTML=SC.map((s,i)=>`<li><button type="button" aria-pressed="${!i}"><b>${s[0]}</b><span>${s[1]}</span><em>${K.won(s[2])}</em></button></li>`).join('');$$('#sc button').forEach((b,i)=>b.onclick=()=>{sc=i;$$('#sc button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));calc()});
/* ── 타는 시간: 부피와 무게, 시간당 5~8g 연소로 어림 ── */
function calc(){const w=+$('#wv').value,h=+$('#hv').value,n=+$('#nv').value,g=Math.PI*(w/2)**2*h*.95,r=3.2+w*.55,hrs=g*.9/r,nt=Math.max(1,Math.floor(hrs/n));$('#wo').textContent=w+'cm';$('#ho').textContent=h+'cm';$('#no').textContent=n+'시간';$('#bo').textContent=nt+'밤';$('#bt').textContent=`모두 약 ${Math.round(hrs)}시간, 밀랍 ${Math.round(g)}g. 방 온도와 바람에 따라 달라요.`;
 const W=w*19,H=h*15,x=210-W/2,y=400-H,ln=Math.min(nt,40);$('#bs').innerHTML=`<defs><linearGradient id="cg"><stop offset="0" stop-color="#b98f54"/><stop offset=".35" stop-color="#f3dfb2"/><stop offset="1" stop-color="#9a713c"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ff8a2b" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a2b" stop-opacity="0"/></radialGradient></defs><circle cx="210" cy="${y-24}" r="170" fill="url(#gl)"/><ellipse cx="210" cy="402" rx="${W*.8}" ry="12" fill="#0007"/><path d="M${x} ${y}V396q${W/2} 16 ${W} 0V${y}z" fill="url(#cg)"/>${[...Array(ln-1)].map((_,i)=>`<path d="M${x} ${y+(i+1)*H/ln}q${W/2} 14 ${W} 0" fill="none" stroke="#5a3a1a" stroke-opacity=".5"/>`).join('')}<ellipse cx="210" cy="${y}" rx="${W/2}" ry="9" fill="#ffe9bd"/><path d="M210 ${y}q-2 -10 1 -18" stroke="#2a1b10" stroke-width="3" fill="none"/><path d="M211 ${y-66}c13 18 17 27 17 38a17 17 0 0 1-34 0c0-11 9-20 17-38z" fill="#ff8a2b"/><path d="M211 ${y-44}c6 9 8 13 8 19a8 8 0 0 1-16 0c0-6 4-11 8-19z" fill="#fff1c4"/>`;
 const pr=Math.round(SC[sc][2]*(g/322)**.8/500)*500,q=+$('#oq').value;$('#osum').textContent=`${SC[sc][0]}, 굵기 ${w}cm 높이 ${h}cm. ${q>1?q+'자루 ':''}${K.won(pr*q)}`}
for(const i of['wv','hv','nv'])$('#'+i).oninput=calc;$('#oq').onchange=calc;calc();
K.form($('#of'),f=>`${f.get('n')}님께 보낼 초를 적어 두었어요. (샘플이라 실제로 접수되거나 결제되지 않아요)`);
}
