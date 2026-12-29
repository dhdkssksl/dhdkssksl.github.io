{const {$,$$,clamp,mix}=K,root=document.documentElement;
/* ── 베개 글자: 글자 안쪽까지의 거리로 봉긋한 높이를 만들고, 누른 자리는 천천히 돌아오는 메모리폼처럼 계산합니다 ── */
const FR=`uniform vec2 R;uniform sampler2D H,D;uniform vec4 B;uniform vec2 P;uniform float T,N;uniform vec3 A,C;uniform float K0,S;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 luv(vec2 p){return (p-B.xy)/B.zw;}
float pil(vec2 p){vec2 u=luv(p);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return texture(H,vec2(u.x,1.-u.y)).r*S;}
float den(vec2 p){return texture(D,vec2(p.x/R.x*R.y*0.+p.x*R.y/R.x,p.y)).r;}
float duv(vec2 p){float w=fb(p*2.1+fb(p*1.3)*1.6);float r=abs(sin((p.x*1.2+p.y*2.3+w*2.4)*2.2));return .10*w+.022*pow(r,3.);}
float ht(vec2 p){float q=pil(p),d=den(p);float wr=(fb(p*17.+q*3.)-.5)*.014*smoothstep(.0,.05,q)*(1.+d*5.);return q>.004?duv(p)*.25+.03+q*(1.-.62*d)+wr:duv(p)-d*.05;}
void main(){vec2 p=v*vec2(R.x/R.y,1.);float e=1.6/R.y;float z=ht(p),q=pil(p);
 vec3 n=normalize(vec3(ht(p-vec2(e,0))-ht(p+vec2(e,0)),ht(p-vec2(0,e))-ht(p+vec2(0,e)),2.2*e));
 float sh=0.;vec2 ld=normalize(vec2(-.7,.75));for(int i=1;i<9;i++){float f=(float(i)-.5+h1(v*R+7.)*.7)*.013*S;float o_=ht(p+ld*f)-z-f*.62;sh=max(sh,smoothstep(0.,.055*S,o_));}
 float ao=0.,j0=h1(v*R)*6.28;for(int i=0;i<14;i++){float a=float(i)*2.4+j0,rr=.045*S*sqrt((float(i)+.5)/14.);ao+=clamp(ht(p+vec2(cos(a),sin(a))*rr)-z,0.,.08*S);}ao=exp(-ao*1.05/S);
 vec3 L=normalize(vec3(ld,1.05));float df=clamp(dot(n,L),0.,1.);
 vec2 u=luv(p);vec2 w2=p+n.xy*.02;vec3 sheet=mix(vec3(.80,.85,.97),vec3(.90,.93,1.),fb(p*3.));
 vec3 cl=A;if(K0<.5){cl=mix(A,C,smoothstep(.0,.08,abs(fract(w2.x*15.)-.5)-.24));}else if(K0<1.5){vec2 g=abs(fract(w2*11.)-.5);cl=mix(A,C,(step(.25,g.x)+step(.25,g.y))*.5);}else if(K0<2.5){vec2 g=fract(w2*10.+vec2(0,.5*mod(floor(w2.x*10.),2.)))-.5;cl=mix(A,C,smoothstep(.2,.17,length(g)));}
 float in_=smoothstep(.002,.012,q);vec3 col=mix(sheet,cl,in_);
 float weave=.985+.03*h1(floor(v*R*.5));vec3 day=col*(vec3(.50,.55,.76)+vec3(.62,.56,.42)*df*(1.-.72*sh))*ao*weave;
 vec2 lp=P*vec2(R.x/R.y,1.);float dl=length(p-lp);vec3 l2=normalize(vec3(lp-p,.32));float f2=clamp(dot(n,l2),0.,1.);
 vec3 nt=col*vec3(.07,.085,.24)*(.6+.6*df)*ao+col*vec3(1.25,.80,.38)*f2*exp(-dl*dl*5.)*ao*(1.-.35*sh);
 vec3 rim=vec3(1.,.97,.9)*pow(1.-n.z,3.)*.10*in_*(1.-sh);
 o=vec4(pow(mix(day+rim,nt,N),vec3(.95)),1);}`;
const cv=$('#bed'),G=K.gl(cv,FR),GW=144,GH=96,dent=new Float32Array(GW*GH),press=[];let night=0,nT=0,px=.5,py=.5,kind=0,box=[0,0,1,1],down=false;
const SH=[['줄무늬',0,[1,.97,.89],[.25,.36,.85],'repeating-linear-gradient(90deg,#fff7e2 0 6px,#4460d8 6px 12px)'],['체크',1,[1,.95,.86],[1,.52,.33],'conic-gradient(#ff8a5c 25%,#ffd9c4 0 50%,#fff3e4 0 75%,#ffd9c4 0) 0 0/14px 14px'],['물방울',2,[1,.80,.30],[1,.98,.92],'radial-gradient(#fffbea 32%,#ffc94c 36%) 0 0/14px 14px'],['무지',3,[.98,.97,.94],[1,1,1],'#fbf8f0']];
$('.sheets').innerHTML=SH.map((s,i)=>`<button type="button" aria-label="${s[0]}" title="${s[0]}" aria-pressed="${!i}" style="background:${s[4]}"></button>`).join('');$$('.sheets button').forEach((b,i)=>b.onclick=()=>{kind=i;$$('.sheets button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));poke(.5,.55,.8)});
function poke(x,y,a,r=.075){press.push([x,y,a,r])}
/* 두 번 훑는 거리 변환 */
function dist(mask,w,h){const d=new Float32Array(w*h);for(let i=0;i<w*h;i++)d[i]=mask[i]?1e4:0;const m=(i,j,c)=>{if(d[j]+c<d[i])d[i]=d[j]+c};for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){const i=y*w+x;m(i,i-1,1);m(i,i-w,1);m(i,i-w-1,1.414);m(i,i-w+1,1.414)}for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;m(i,i+1,1);m(i,i+w,1);m(i,i+w+1,1.414);m(i,i+w-1,1.414)}return d}
function blur(a,w,h,r){const t=new Float32Array(a.length);for(let k=0;k<2;k++){for(let y=0;y<h;y++){let s=0;for(let x=-r;x<w;x++){s+=(a[y*w+Math.min(w-1,x+r)]||0)-(x-r-1>=0?a[y*w+x-r-1]:0);if(x>=0)t[y*w+x]=s/(2*r+1)}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<h;y++){s+=(y+r<h?t[(y+r)*w+x]:0)-(y-r-1>=0?t[(y-r-1)*w+x]:0);if(y>=0)a[y*w+x]=s/(2*r+1)}}}return a}
let tall=null;function letters(v){tall=v;const w=v?460:1024,h=v?1000:400,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const word=[...L10N.t('오분만')],n=word.length,f=n>3?(v?235:330):(v?330:350);x.font=`${f}px Bagel`;if(v)word.forEach((t,i)=>x.fillText(t,w/2,n>3?120+i*205:175+i*325));else if(n>3){const ws=word.map(t=>x.measureText(t).width),gap=(980-ws.reduce((a,b)=>a+b,0))/(n-1);let X=22;word.forEach((t,i)=>{x.fillText(t,X+ws[i]/2,205);X+=ws[i]+Math.min(gap,60)})}else word.forEach((t,i)=>x.fillText(t,182+i*330,205));
 const p=x.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=p[i*4+3]>127;const d=dist(m,w,h),RR=34,a=new Float32Array(w*h);for(let i=0;i<w*h;i++){const q=Math.min(1,d[i]/RR);a[i]=Math.sqrt(1-(1-q)**2)*.115}blur(a,w,h,3);for(let i=0;i<w*h;i++)a[i]*=clamp(d[i]/3);tH.data(w,h,a)}
let tH,tD;if(G){tH=G.tex(0,'H');tD=G.tex(1,'D');Promise.all([document.fonts.load('300px Bagel','오분만'),document.fonts.load('300px Bagel','5MIN')]).then(()=>{tall=null;setTimeout(()=>[.2,.5,.8].forEach((x,i)=>setTimeout(()=>poke(x,.5,.9),i*260)),500)});
 const go=K.loop(cv,(t,d)=>{K.size(cv,innerWidth<700?1.5:1.25);const W=cv.width,H=cv.height,as=W/H,v=as<.8;if(tall!==v)letters(v);
  box=v?[as*.5-.31*.9,.225,.46*.62*.98*1.0,.62]:(()=>{const w=Math.min(as*.94,1.62),h=w*400/1024;return[(as-w)/2,.53-h/2,w,h]})();if(v){const h=Math.min(.66,as*.9/.46);box=[as*.53-h*.46/2,.555-h/2,h*.46,h]}
  for(let i=0;i<dent.length;i++)dent[i]*=Math.exp(-d*.75);
  if(down)poke(px,py,1,.085);for(const[x,y,a,r]of press)for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const dx=(i/GW-x)*as,dy=j/GH-y,q=a*Math.exp(-(dx*dx+dy*dy)/(r*r));if(q>.01){const k=j*GW+i;dent[k]=Math.max(dent[k],mix(dent[k],q,.35))}}for(let i=press.length;i--;){press[i][3]*=1;if((press[i][4]=(press[i][4]||0)+1)>9||down)press.splice(i,1)}
  tD.data(GW,GH,dent);nT=mix(nT,night,K.rm?1:1-Math.exp(-d*4));G.f('R',W,H);G.f('B',...box);G.f('P',px,py);G.f('S',v?box[2]/.62:box[2]/1.55);G.f('N',nT);G.f('K0',SH[kind][1]);G.f('A',...SH[kind][2]);G.f('C',...SH[kind][3]);G.draw()})}
const mv=e=>{const p=K.pos(e,cv);px=p.x;py=1-p.y};cv.addEventListener('pointermove',e=>{mv(e);if(e.pointerType==='mouse'&&!down)poke(px,py,.42,.055)});cv.addEventListener('pointerdown',e=>{mv(e);down=true;poke(px,py,1)});addEventListener('pointerup',()=>down=false);addEventListener('pointercancel',()=>down=false);
/* ── 전등 끈 ── */
const cb=$('#cb'),cp=$('#cp');let cx=60,cy=250,vx=0,vy=0,drag=null,L0=250;const cw=()=>$('.cord').clientWidth/120;
const rope=()=>{const k=cw();cp.setAttribute('d',`M60 -5 Q${60-(cx-60)*.25} ${cy*.5} ${cx} ${cy}`);cb.style.transform=`translate(${cx*k}px,${cy*k}px)`};rope();
const toggle=()=>{night=night?0:1;root.classList.toggle('night',!!night);cb.setAttribute('aria-pressed',!!night);curve()};
cb.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,cx,cy,m:0};cb.setPointerCapture(e.pointerId)});
cb.addEventListener('pointermove',e=>{if(!drag)return;const k=cw();cx=clamp(drag.cx+(e.clientX-drag.x)/k,-120,150);cy=clamp(drag.cy+(e.clientY-drag.y)/k,150,370);drag.m=Math.max(drag.m,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));rope()});
let skip=false;const up=()=>{if(!drag)return;if(drag.m>5){skip=true;if(cy>L0+26)toggle()}drag=null};cb.addEventListener('pointerup',up);cb.addEventListener('pointercancel',up);
cb.addEventListener('click',()=>{if(skip){skip=false;return}cy=L0+50;vy=-200;toggle()});
K.loop($('.cord'),(t,d)=>{if(drag)return;vx+=((60+Math.sin(t*1.1)*3-cx)*34-vx*2.2)*d;vy+=((L0-cy)*190-vy*9)*d;cx+=vx*d;cy+=vy*d;rope()});
/* ── 낮잠 길이 ── */
const cc=$('#curve'),mn=$('#mn');let mnV=20;const deep=m=>m<56?.94*Math.pow(.5-.5*Math.cos(Math.PI*m/56),.8):.2+.74*(.5+.5*Math.cos(Math.PI*Math.min(1,(m-56)/28)));
const SAY=[[15,'눈만 붙이기','깊이 잠들기 전에 일어나요. 회의 사이에 다녀가는 분들이 골라요.'],[25,'딱 한숨','가장 많이 권하는 길이예요. 깨고 나서 멍한 시간이 짧은 편이에요.'],[40,'조금 깊게','다음 일정까지 15분은 비워 두세요. 천천히 일어나야 하거든요.'],[65,'깊은 잠 한가운데','이때 깨면 가장 멍해요. 알람 조명을 10분 일찍 켜 드릴게요.'],[99,'한 바퀴 다 돌기','얕은 잠으로 돌아온 뒤에 깨워 드려요. 밤잠이 늦어질 수 있어요.']];
const price=m=>m<=20?6000:6000+Math.ceil((m-20)/5)*1100;
function curve(){if(!cc.clientWidth)return;K.size(cc,2);const c=cc.getContext('2d'),W=cc.width,H=cc.height,s=getComputedStyle(root),ink=s.getPropertyValue('--ink'),X=m=>34+(W-68)*(m-0)/90,Y=m=>H*.16+deep(m)*H*.62;c.clearRect(0,0,W,H);const n=night;
 const path=e=>{c.beginPath();c.moveTo(X(0),Y(0));for(let m=0;m<=e;m+=.5)c.lineTo(X(m),Y(m))};
 path(mnV);c.lineTo(X(mnV),0);c.lineTo(X(0),0);c.closePath();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,n?'#2b3585':'#ffd9a8');g.addColorStop(1,n?'#5a67d8':'#8ea4f2');c.fillStyle=g;c.fill();
 c.lineWidth=H*.012;c.strokeStyle=ink;c.globalAlpha=.25;c.setLineDash([H*.02,H*.03]);path(90);c.stroke();c.setLineDash([]);c.globalAlpha=1;path(mnV);c.stroke();
 /* 이불 덮고 누운 사람: 곡선 끝에 매달려요 */const x=X(mnV),y=Y(mnV),r=H*.055;c.save();c.translate(x,y);c.rotate(clamp(Math.atan2(Y(mnV+1)-Y(mnV-1),X(mnV+1)-X(mnV-1))*.6,-.4,.4));c.fillStyle='#fff';c.strokeStyle=ink;c.lineWidth=H*.009;c.beginPath();c.roundRect(-r*.8,-r*1.1,r*2.4,r*1.1,r*.5);c.fill();c.stroke();c.fillStyle='#ffd7b8';c.beginPath();c.arc(-r*.1,-r*1.5,r*.75,0,7);c.fill();c.stroke();c.beginPath();c.arc(-r*.05,-r*1.5,r*.2,.2,2.9);c.stroke();c.fillStyle='#ff6b3d';c.beginPath();c.moveTo(-r*4.6,0);c.quadraticCurveTo(-r*3,-r*2.6,-r*.7,-r*1.1);c.lineTo(r*.2,0);c.closePath();c.fill();c.stroke();c.restore();
 c.fillStyle=ink;c.font=`700 ${Math.max(H*.04,22)}px "Pretendard Variable",sans-serif`;c.fillText(L10N.t('얕은 잠'),34,H*.1);c.fillText(L10N.t('깊은 잠'),34,H*.93-30)}
const len=()=>{mnV=+mn.value;$('#mno').textContent=mnV;const s=SAY.find(x=>mnV<=x[0]);$('#mt').textContent=s[1];$('#md').textContent=s[2];$('#mp').textContent=K.won(price(mnV)+SEAT[seat][3]);mn.setAttribute('aria-valuetext',mnV+'분, '+s[1]);curve();sum()};
/* ── 자리 ── */
const SEAT=[['창가 침대','창 쪽 커튼을 반만 치고 눕는 자리. 해가 싫으면 끝까지 당기면 돼요.','2자리',0],['구석 1인실','문을 닫으면 바깥 소리가 작아져요. 스탠드는 침대에서 끌 수 있어요.','3실, +3,000원',3000],['코골이 존','코 고는 분끼리 마음 놓고 눕는 방. 벽이 두껍고 서로 묻지 않아요.','4자리',0]];let seat=0,slot='';
const snore='<svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#2b3a9a" d="M0 0h600v420H0z"/><g fill="none" stroke="#ffe9bd" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"><path d="M250 190h54l-54 62h54"/><path stroke-width="17" d="M340 110h84l-84 96h84"/><path stroke-width="22" d="M456 30h104L456 146h104"/></g><path fill="#ff6b3d" d="M-10 420V330q110-90 250-20 90 40 180 0 100-30 190 60v50z"/><path fill="#fff7e2" d="M20 330q-10-70 90-74t110 60q-20 40-100 40T20 330z"/><circle cx="142" cy="262" r="46" fill="#ffd7b8"/><path d="M126 262q9 9 18 0M150 262q9 9 18 0" fill="none" stroke="#1f2a73" stroke-width="5" stroke-linecap="round"/><ellipse cx="150" cy="284" rx="8" ry="10" fill="#1f2a73"/></svg>';
$('.seats').innerHTML=SEAT.map((s,i)=>`<button type="button" aria-pressed="${!i}"><span><b>${s[0]}</b>${s[1]}<em>${s[2]}</em></span>${i<2?`<img src="img/${['sleep','room'][i]}.webp" alt="${['하얀 이불에 엎드려 자는 사람','스탠드가 켜진 침대와 협탁'][i]}" width="1600" height="1067" loading="lazy">`:snore}</button>`).join('');
$$('.seats button').forEach((b,i)=>b.onclick=()=>{seat=i;$$('.seats button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));len()});
const T=['11:30','12:00','12:30','13:00','13:30','14:30','15:00','16:00'];function slots(){const d=$('#bd').value,k=[...d].reduce((a,c)=>a*31+c.charCodeAt()|0,7);$('#slots').innerHTML=T.map((t,i)=>{const x=d&&(((k>>>i)&7)===0||window.napTaken?.(d,t));if(x&&slot===t)slot='';return`<button type="button" aria-pressed="${slot===t}" ${x?'disabled':''}>${t}</button>`}).join('');$$('#slots button').forEach(b=>b.onclick=()=>{slot=b.textContent;$$('#slots button').forEach(x=>x.setAttribute('aria-pressed',x===b));sum()});sum()}
function sum(){$('#bsum').textContent=`${SEAT[seat][0]}, ${mnV}분${slot?', '+slot+' 시작':''} · ${K.won(price(mnV)+SEAT[seat][3])}`}
$('#bd').onchange=slots;addEventListener('nap:slots',slots);mn.oninput=len;slots();len();new ResizeObserver(curve).observe(cc);addEventListener('langchange',()=>{tall=null;curve()});
K.form($('#bf'),f=>{if(!slot)return'시작 시간을 골라 주세요.';const t=slot;slot='';dispatchEvent(new CustomEvent('nap:book',{detail:{d:f.get('d'),t,m:mnV,s:SEAT[seat][0],p:price(mnV)+SEAT[seat][3]}}));return`${f.get('n')}님, ${f.get('d')} ${t}에 ${SEAT[seat][0]} 비워 둘게요. (샘플이라 실제로 접수되지는 않아요)`});
/* ── 5분 눈 감기 ── */
const lids=$('#lids');let iv=0,back;const wake=()=>{clearInterval(iv);lids.classList.remove('on');setTimeout(()=>lids.hidden=true,K.rm?0:1700);back?.focus()};
$('#nap5').onclick=e=>{back=e.currentTarget;lids.hidden=false;lids.offsetWidth;lids.classList.add('on');$('#wake').focus();const end=Date.now()+3e5;const tk=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));$('#tm').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;const b=(300-s)%10;$('#br').textContent=s?b<4?'숨을 들이쉬어요':'천천히 내쉬어요':'잘 잤어요?';if(!s)clearInterval(iv)};clearInterval(iv);iv=setInterval(tk,500);tk()};$('#wake').onclick=wake;addEventListener('keydown',e=>{if(lids.hidden)return;if(e.key==='Escape')wake();if(e.key==='Tab'){e.preventDefault();$('#wake').focus()}});
}
