/* 꾹: 글자 그림을 높이로 바꿔 빛을 비춥니다. d는 눌린 깊이, ink가 0이면 잉크 없이 누른 자국만 남습니다. */
{const {$,$$,clamp,mix,won}=K;
const FR=`uniform sampler2D t;uniform vec2 R,L,S;uniform vec3 P,I;uniform float d,ink,g;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float gl(vec2 u,float l){return textureLod(t,u,l+max(0.,log2(S.x/R.x)-.3)).r;}
float H(vec2 u){float a=gl(u,1.)*.5+gl(u,2.5)*.35+gl(u,4.)*.15;return -a*d;}
float fb(vec2 q){return ns(q*.9)*.5+ns(q*2.1+7.)*.3+ns(vec2(q.x*.35,q.y*3.)+3.)*.25;}
void main(){vec2 u=v,px=max(1./S,.8/R),q=u*vec2(R.x/R.y,1.)*g;float e=1.6;
 float hx=H(u+vec2(px.x*e,0))-H(u-vec2(px.x*e,0)),hy=H(u+vec2(0,px.y*e))-H(u-vec2(0,px.y*e));vec2 fe=vec2(.035,0);float in1=gl(u,.5);float fl=mix(1.,.35,in1*min(1.,d*2.));
 vec2 gn=vec2(fb(q+fe.xy)-fb(q-fe.xy),fb(q+fe.yx)-fb(q-fe.yx))*1.5*fl;vec3 n=normalize(vec3(-(vec2(hx,hy)*11.+gn*.34),1.));
 vec3 l=normalize(vec3((L-u)*vec2(R.x/R.y,1.)*1.15,.8));float k=max(0.,dot(n,l));vec2 sd=normalize(l.xy+1e-4)*px;float sh=0.;for(int i=1;i<7;i++){float s=float(i)*2.4;sh=max(sh,(H(u+sd*s)-H(u))-float(i)*.04);}sh=clamp(sh*2.1,0.,.62);
 vec3 c=P*mix(1.,.965+.07*fb(q*1.6),1.);c=mix(c,I,ink*smoothstep(.35,.62,in1)*(.93+.07*ns(q*3.)));float sp=pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),26.)*(.015+.16*ink*in1);
 c*=1.-.3*min(1.,d)*in1*(1.-ink);float fall=1.05-.14*length((L-u)*vec2(R.x/R.y,1.));c=c*(.24+.94*k*fall)*(1.-sh)+sp;o=vec4(c,1.);}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function stage(c,o){const G=K.gl(c,FR);if(!G)return null;const cv=document.createElement('canvas'),T=G.tex(0,'t',1),s={lx:.25,ly:.85,tx:.25,ty:.85,d:0,P:rgb('#2f8a6b'),I:[0,0,0],ink:0,...o};
 s.text=()=>{const w=cv.width=o.w,h=cv.height=Math.round(o.w*c.clientHeight/c.clientWidth),x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';o.draw(x,w,h);T.img(cv)};let lw=0;
 s.go=K.loop(c,(t,dt)=>{if(K.size(c,s.hi||1.75,s.hi||1.4)&&Math.abs(c.clientWidth-lw)>20||!lw){lw=c.clientWidth;s.text()}if(o.tick)o.tick(s,t,dt);const k=K.rm?1:1-Math.exp(-dt*7);s.lx=mix(s.lx,s.tx,k);s.ly=mix(s.ly,s.ty,k);G.f('R',c.width,c.height);G.f('S',cv.width,cv.height);G.f('L',s.lx,s.ly);G.f('P',...s.P);G.f('I',...s.I);G.f('d',s.d);G.f('ink',s.ink);G.f('g',s.g);G.draw()});
 c.addEventListener('pointermove',e=>{const p=K.pos(e,c);s.moved=1;s.tx=p.x;s.ty=1-p.y;K.rm&&s.go()});return s}
/* 첫 화면: 누르고 있는 만큼 깊어짐 */
let held=false,depth=0;const big=stage($('#big'),{w:1500,g:150,draw(x,w,h){x.textAlign='center';x.textBaseline='middle';const W=L10N.t('꾹');let f=Math.min(w*.62,h*.9);x.font=`900 ${f}px NotoSerif,serif`;f*=Math.min(1,w*.9/x.measureText(W).width);x.font=`900 ${f}px NotoSerif,serif`;x.fillText(W,w/2,h*(w<h?.4:.47))},tick(s,t,dt){if(!s.moved&&!K.rm){s.tx=.5+Math.cos(t*.45)*.42;s.ty=.72+Math.sin(t*.7)*.2}if(held)depth=Math.min(1,depth+dt*.55);s.d=.16+.95*depth;$('#dp').textContent=(.1+depth*.7).toFixed(1)+'mm'}});
const hb=$('#hold'),dn=()=>{held=true;depth=0;hb.classList.add('on')},up=()=>{held=false;hb.classList.remove('on')};hb.addEventListener('pointerdown',e=>{hb.setPointerCapture(e.pointerId);if(K.rm){depth=1;big&&big.go();return}dn()});hb.addEventListener('pointerup',up);hb.addEventListener('pointercancel',up);hb.addEventListener('contextmenu',e=>e.preventDefault());hb.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();dn()}});hb.addEventListener('keyup',up);hb.addEventListener('blur',up);depth=.55;
/* 명함 */
const PP=[['솜종이 흰색','#f1f0ea'],['초록','#1f5a48'],['분홍','#f3b7bf'],['하늘','#a9c8dc'],['겨자','#dba63a'],['먹색','#2b2e30']],IK=[['잉크 없이',null],['먹색','#1b1b1d'],['빨강','#c8242c'],['남색','#1d3a8a'],['초록','#17604a'],['흰색','#f7f6f0']];let pi=0,ii=1;
const card=stage($('#cc'),{w:1500,hi:2.2,g:105,P:rgb(PP[0][1]),draw(x,w,h){x.textBaseline='alphabetic';const n=$('#k1').value||' ';let s=h*.3;x.font=`900 ${s}px NotoSerif,serif`;const m=x.measureText(n).width;if(m>w*.82){s*=w*.82/m;x.font=`900 ${s}px NotoSerif,serif`}x.fillText(n,w*.08,h*.42);x.font=`800 ${h*.08}px "Pretendard Variable",Pretendard,sans-serif`;x.fillText($('#k2').value,w*.085,h*.715);x.fillText($('#k3').value,w*.085,h*.845);x.fillRect(w*.085,h*.56,w*.83,h*.007);x.beginPath();x.arc(w*.87,h*.785,h*.075,0,7);x.lineWidth=h*.014;x.strokeStyle='#fff';x.stroke();x.textAlign='center';x.textBaseline='middle';x.font=`900 ${h*.085}px NotoSerif,serif`;x.fillText([...n][0]||'',w*.87,h*.785);x.textAlign='left'}});
const sw=(a,z)=>a.map((p,i)=>`<button type="button" data-i="${i}" title="${p[0]}" aria-label="${p[0]}" style="background:${p[1]||'linear-gradient(135deg,#fff 46%,#c8242c 47% 53%,#fff 54%)'}"></button>`).join('');$('#pp').innerHTML=sw(PP);$('#ik').innerHTML=sw(IK);
function set(){$$('#pp button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pi));$$('#ik button').forEach((b,i)=>b.setAttribute('aria-pressed',i===ii));const d=+$('#fv').value;$('#fo').textContent=d.toFixed(2)+'mm';if(card){card.P=rgb(PP[pi][1]);card.ink=IK[ii][1]?1:0;if(IK[ii][1])card.I=rgb(IK[ii][1]);card.d=d*1.7;card.go()}price()}
$('#pp').onclick=e=>{const b=e.target.closest('button');if(b){pi=+b.dataset.i;set()}};$('#ik').onclick=e=>{const b=e.target.closest('button');if(b){ii=+b.dataset.i;set()}};$('#fv').oninput=set;['#k1','#k2','#k3'].forEach(i=>$(i).oninput=()=>{if(card){card.text();card.go()}});
const PL=[['얇은 솜종이','300g','0.2mm까지. 엽서와 봉투에.','#a9c8dc','#10303f',.4],['명함 솜종이','600g','0.4mm까지. 가장 많이 찍는 두께.','#f1f0ea','#12382d',.8],['두 겹 솜종이','900g','0.6mm까지. 뒷면이 반듯해요.','#f3b7bf','#3b0a16',1.2],['상자 판지','1200g','0.8mm까지. 옆면에 색도 칠해요.','#dba63a','#33220a',1.6]];
$('#pl').innerHTML=PL.map(p=>`<li style="--c:${p[3]};--t:${p[4]};--h:${60+p[5]*62}px"><b>${p[0]}</b><p>${p[2]}</p><em>${p[1]}</em></li>`).join('');
function price(){const q=+$('#qv').value*100,p=68000+q*230+(ii?18000:0);$('#qo').textContent=q;$('#qp').textContent=won(p);$('#qd').textContent=`한 장에 ${won(p/q)}꼴. ${PP[pi][0]} 종이, ${IK[ii][1]?IK[ii][0]+' 잉크':'잉크 없이'}. 판 만드는 값까지 들어 있어요. 닷새쯤 걸려요.`}
$('#qv').oninput=price;set();/* 명함 예시 글은 손대지 않았을 때만 언어를 따라 바뀝니다 */
const eg=['#k1','#k2'].map(i=>[$(i),$(i).value,$(i).value]),egs=()=>{eg.forEach(e=>{if(e[0].value===e[2])e[0].value=e[2]=L10N.t(e[1])});big&&(big.text(),big.go());card&&(card.text(),card.go())};if(L10N.lang!=='ko')egs();addEventListener('langchange',egs);document.fonts.load('900 90px NotoSerif','꾹한결PRESS').then(()=>{big&&big.text();card&&card.text();big&&big.go();card&&card.go()});['big','cc'].forEach(i=>$('#'+i).style.background='#17483a');
K.form($('#of'),f=>`${f.get('n')} 님, ${$('#qo').textContent}장 문의 화면까지 확인했어요. 샘플이라 접수되지는 않아요.`)}
