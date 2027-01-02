/* 재넘이: 고도(h)와 계절로 기온을 어림하고, 산 사진과 옷차림을 함께 바꿉니다. 100m마다 0.65도 내려갑니다. */
{const {$,$$,clamp,won}=K,num=n=>n.toLocaleString('ko-KR');
const SN=[['봄',12,'sp'],['여름',27,'su'],['가을',15,'au'],['겨울',-1,'wi']],S={h:1240,s:2};
const wind=h=>1.5+h/1900*9,tempAt=h=>SN[S.s][1]-(h-100)*.0065,feel=(T,w)=>{const k=w*3.6;return T<=10&&k>4.8?13.12+.6215*T-11.37*k**.16+.3965*T*k**.16:T},feelAt=h=>feel(tempAt(h),wind(h));
/* 상품: [id, 이름, 종류, 설명, 가격, kg, [맞는 체감온도 아래, 위], 소재, 치수, 넓은 사진] */
const CL=['S','M','L','XL'],SH=['240','250','260','270','280'],SK=['M','L'];
const P=[
['shell','방수 재킷','옷','빗물은 막고 땀은 내보내요. 모자에 챙이 있어요.',219000,.38,[-8,12],'3겹 나일론',CL],
['boot','능선 등산화','신발·양말','발목을 잡아 주는 중등산화예요.',178000,1.12,[-9,18],'누벅 가죽, 고무 밑창',SH,1],
['flannel','먹빛 체크 셔츠','옷','반팔 위에 걸치기 좋은 두께예요.',69000,.34,[6,19],'면 100%',CL],
['pack','당일 배낭 18리터','배낭','도시락과 겉옷 한 벌이 들어가요.',74000,.48,[8,40],'나일론'],
['jacket','바람막이 재킷','옷','접으면 주먹만 해요. 살구색 한 가지예요.',89000,.21,[5,24],'얇은 나일론',CL],
['poles','접이식 스틱 한 쌍','소품','내리막에서 무릎이 덜 아파요.',86000,.46,[-30,40],'두랄루민'],
['hat','도톰한 비니','모자·장갑','귀까지 덮여요.',32000,.08,[-30,9],'울 혼방'],
['hammock','나무 그늘 해먹','야영','두 줄이면 어디든 걸려요. 접으면 물병만 해요.',68000,.62,[12,40],'나일론','',1],
['low','숲길 경등산화','신발·양말','가볍고 발등이 편해요. 둘레길에 좋아요.',128000,.74,[9,40],'스웨이드, 고무 밑창',SH],
['flask','보온병과 컵','소품','뚜껑을 컵으로 써요. 눈밭에서도 여덟 시간 따뜻해요.',48000,.52,[-30,9],'스테인리스'],
['canvas','겨자색 천 배낭 22리터','배낭','끈을 조이면 짐이 흔들리지 않아요.',98000,.86,[4,40],'면 캔버스, 가죽'],
['straw','챙 넓은 밀짚모자','모자·장갑','목덜미까지 그늘이 져요.',42000,.14,[14,40],'밀짚'],
['tent3','3인 숲 텐트','야영','앞쪽이 넓어 비 오는 날 앉아 있기 좋아요.',356000,3.1,[6,40],'폴리에스터, 알루미늄 폴','',1],
['parka','솔숲 파카','옷','주머니가 넉넉한 긴 겉옷이에요.',168000,.86,[-4,13],'면 혼방, 발수 처리',CL],
['lantern','기름 랜턴','야영','불빛이 은은해서 밤에 눈이 편해요.',58000,.78,[-30,40],'철, 유리'],
['knife','나무 손잡이 접칼','소품','과일을 깎고 끈을 자를 때 써요.',46000,.13,[-30,40],'스테인리스, 호두나무'],
['pack2','덮개 배낭 32리터','배낭','비덮개가 붙어 있어요.',139000,1.05,[-30,20],'왁스 캔버스, 가죽'],
['gloves','울 장갑','모자·장갑','손끝까지 얇게 짜서 지퍼를 잡기 쉬워요.',28000,.06,[-12,7],'울 혼방',SK],
['mug','소나무 법랑 컵','야영','불 위에 바로 올려도 돼요.',18000,.12,[-30,40],'법랑'],
['mid','검은 바위 중등산화','신발·양말','안쪽에 방수 막이 있어요.',168000,.98,[-5,20],'스웨이드, 고무 밑창',SH],
['desert','붉은 바위 등산화','신발·양말','바위에서 잘 미끄러지지 않는 밑창이에요.',189000,1.06,[0,28],'누벅 가죽, 고무 밑창',SH,1],
['blanket','산밭 담요','야영','텐트 안에서 무릎과 어깨를 덮어요.',79000,.95,[-30,12],'울 80%'],
['down','두꺼운 패딩','옷','쉴 때 꺼내 입는 옷이에요.',248000,.92,[-30,0],'오리 솜털 80%',CL],
['biner','나사 잠금 고리','소품','배낭에 물건을 걸 때 써요. 암벽용은 아니에요.',9000,.07,[-30,40],'알루미늄'],
['knit','울 니트','옷','겉옷 안에 겹쳐 입는 도톰한 중간옷이에요.',98000,.42,[-20,11],'메리노 울 100%',CL],
['compass','뚜껑 나침반','소품','전파가 안 잡혀도 방향을 알려 줘요.',38000,.11,[-30,40],'황동'],
['tent2','2인 텐트 주황','야영','앞뒤로 문이 나요.',328000,2.3,[4,40],'나일론, 알루미늄 폴'],
['bootsnow','눈길 부츠','신발·양말','안쪽에 털이 있어 발이 시리지 않아요.',198000,1.28,[-30,1],'기름 먹인 가죽, 양털',SH],
['scarf','줄무늬 목도리','모자·장갑','넓게 펴면 어깨까지 덮여요.',39000,.18,[-30,8],'울 혼방'],
['pants','무릎 덧댄 산행 바지','옷','무릎이 두 겹이라 바위에 쓸려도 괜찮아요.',96000,.48,[0,20],'면 혼방, 신축 원단',CL],
['stove','버너와 주전자','야영','물 1리터를 4분에 끓여요. 가스는 따로 사요.',82000,.57,[-5,40],'알루미늄'],
['lamp','헤드랜턴 400','소품','넓게 비추기와 멀리 비추기, 두 가지예요.',54000,.09,[-30,40],'건전지 3개'],
['mitten','눈꽃 벙어리장갑','모자·장갑','손가락끼리 붙어 있어 더 따뜻해요.',34000,.1,[-30,0],'울 100%',SK],
['sleep','사계절 침낭','야영','영하 5도까지 편하게 자요.',264000,1.3,[-5,15],'오리 솜털 90%'],
['socks','울 등산 양말','신발·양말','뒤꿈치와 발가락이 두 겹이에요.',19000,.09,[-30,16],'메리노 울 70%',SK],
['steel','은빛 보온병 500ml','소품','컵 뚜껑이 두 개예요.',42000,.36,[-30,14],'스테인리스'],
['tentr','노을 텐트 2인','야영','바람이 세도 기둥이 잘 버텨요.',389000,2.1,[-15,20],'나일론, 알루미늄 폴','',1],
['flannel2','빨간 체크 셔츠','옷','안쪽을 보드랍게 긁어 낸 천이에요.',72000,.38,[4,17],'면 100%',CL],
['packg','들녘 배낭 28리터','배낭','앞주머니가 셋이라 물건을 나눠 넣기 좋아요.',149000,1.24,[-30,40],'면 캔버스, 가죽'],
['capw','흰 모자','모자·장갑','땀이 빨리 말라요.',28000,.07,[10,40],'폴리에스터'],
['rope','형광 보조 줄 10m','소품','텐트를 묶거나 빨래를 널 때 써요. 암벽용은 아니에요.',24000,.32,[-30,40],'나일론'],
['pack3','종주 배낭 45리터','배낭','허리띠가 무게를 나눠 들어요. 1박 2일용이에요.',218000,1.62,[-30,40],'두꺼운 나일론'],
['camp','의자와 접이식 탁자','야영','둘을 한 가방에 넣어 드려요.',138000,3.4,[8,40],'폴리에스터, 알루미늄','',1],
['rain','노란 장화','신발·양말','비 온 다음 날 계곡 길에 신어요.',59000,1.48,[4,30],'천연 고무',SH],
['packr','돌돌 말아 닫는 배낭 24리터','배낭','입구를 말아 닫아 비가 들어오지 않아요.',129000,.94,[-10,40],'발수 나일론'],
['chair','가벼운 낮은 의자','야영','배낭 옆주머니에 들어가요.',94000,.92,[4,40],'나일론, 알루미늄 폴'],
['knit2','낙타색 두꺼운 니트','옷','굵은 실로 짜서 폭신해요.',118000,.64,[-30,6],'울 90%',CL],
['boot2','비탈 작업화','신발·양말','두꺼운 밑창, 돌길에 좋아요.',156000,1.34,[-15,12],'통가죽, 고무 밑창',SH],
['map','종이 지도','소품','물에 젖지 않는 종이에 인쇄했어요.',12000,.06,[-30,40],'방수 종이'],
['tentw','펼치면 끝 텐트 2인','야영','던지면 펴져요. 처음 야영하는 분께 권해요.',198000,2.9,[8,40],'폴리에스터'],
['packb','밀랍 천 배낭 20리터','배낭','쓸수록 가죽 색이 깊어져요.',189000,1.32,[-30,24],'왁스 캔버스, 가죽'],
['sockw','손뜨개 긴 양말','신발·양말','침낭 안에서 신으면 발이 금방 따뜻해져요.',29000,.14,[-30,4],'울 100%',SK],
['sun','가벼운 선글라스','소품','눈밭과 바위에서 되비치는 빛을 줄여요.',64000,.03,[-30,40],'플라스틱'],
['tent','바람 텐트 1인','야영','낮고 길어서 바람에 강해요.',274000,1.6,[-15,18],'실리콘 코팅 나일론','',1],
['mugs','숲색 법랑 컵 둘','야영','겹쳐서 넣을 수 있어요.',32000,.24,[-30,40],'법랑'],
['tee','마르는 반팔 티','옷','땀이 나도 몸에 붙지 않아요. 여섯 색이 있어요.',29000,.13,[14,40],'폴리에스터',CL],
['leather2','빨간 가죽 장갑','모자·장갑','뜨거운 냄비와 장작을 잡을 때 써요.',36000,.28,[-30,40],'소가죽',SK],
['stream','물가 등산화','신발·양말','얕은 물은 그냥 건너도 괜찮아요.',172000,1.02,[-2,22],'통가죽, 고무 밑창',SH],
['deck','나무 접의자','야영','등받이를 세 단계로 눕혀요.',128000,4.2,[12,40],'너도밤나무, 면'],
['bottle','보온 물병 750ml','소품','여섯 시간 뒤에도 따뜻해요.',36000,.39,[-30,18],'스테인리스'],
['biner2','파란 고리','소품','컵이나 열쇠를 걸기 좋아요. 암벽용은 아니에요.',7000,.03,[-30,40],'알루미늄'],
['tarp','숲그늘 타프','야영','네 귀퉁이만 묶으면 비와 해를 가려요.',112000,.88,[2,40],'발수 나일론','',1],
['longt','긴팔 속옷','옷','울이라 이틀 입어도 냄새가 덜 나요.',58000,.19,[-30,12],'메리노 울 100%',CL],
['tentg','풀빛 텐트 1인','야영','혼자 걷는 날에 가벼워요.',246000,1.3,[0,40],'나일론, 알루미늄 폴'],
['sandal','물길 샌들','신발·양말','끈이 발등을 세 번 감아 줘요.',78000,.56,[18,40],'나일론 끈, 고무 밑창',SH],
['throw','술 달린 무릎 담요','야영','모닥불 앞에서 어깨에 둘러요.',54000,.62,[-30,14],'울 혼방'],
['binoc','작은 쌍안경','소품','건너편 능선의 새까지 보여요.',118000,.34,[-30,40],'유리, 고무'],
['capy','노란 모자','모자·장갑','멀리서도 잘 보여요.',28000,.08,[10,40],'면 100%'],
['packs','회녹색 배낭 30리터','배낭','덮개 아래에 비옷을 끼울 수 있어요.',158000,1.18,[-30,22],'면 캔버스, 가죽'],
['table','나무 접이식 탁자','야영','윗판을 떼면 쟁반이 돼요.',86000,2.7,[6,40],'호두나무'],
['sock3','도톰한 양말 세 켤레','신발·양말','하루에 한 켤레씩, 2박 3일용이에요.',33000,.24,[-20,18],'울 혼방',SK],
['leather','소가죽 작업 장갑','모자·장갑','줄을 잡아당겨도 손이 쓸리지 않아요.',31000,.19,[0,40],'소가죽',SK]
].map(a=>({id:a[0],n:a[1],c:a[2],d:a[3],p:a[4],kg:a[5],r:a[6],m:a[7],z:a[8]||null,w:!!a[9]})),by=id=>P.find(p=>p.id===id),fits=(p,f)=>f>=p.r[0]&&f<=p.r[1];
const put=(p,z)=>C.add({id:p.id,n:p.n,o:(z?z+', ':'')+p.kg.toFixed(2)+'kg',p:p.p});

/* 첫 화면 사진: 계절 4 × 높이 3. 바뀔 때 안개가 지나가며 다음 사진이 드러납니다. WebGL이 없으면 사진만 바꿉니다. */
const c=$('#mt'),hp=$('#hp'),key=()=>SN[S.s][2]+(S.h<650?0:S.h<1300?1:2),src=k=>`img/h-${k}${innerWidth/innerHeight<.9?'-s':''}.webp`,pics={},pic=k=>pics[src(k)]??=K.load(src(k));
const G=K.gl(c,`uniform sampler2D a0,a1;uniform vec2 R,q,mo;uniform float t,m,h,sn,z;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+9.)*.15+ns(p*8.7)*.08;}
vec3 ph(sampler2D s,float ia){float as=R.x/R.y;vec2 u=v-.5;if(as>ia)u.y*=ia/as;else u.x*=as/ia;return texture(s,u/z+.5+mo+vec2(0.,(h-.5)*.03)).rgb;}
void main(){float as=R.x/R.y;vec2 p=vec2(v.x*as,v.y);float n=fb(vec2(p.x*1.5-t*.035,p.y*2.3+t*.008)),d=fb(vec2(p.x*2.6-t*.06,p.y*3.4));
 vec3 c=mix(ph(a0,q.x),ph(a1,q.y),smoothstep(n*.62,n*.62+.38,m));
 float pass=4.*m*(1.-m);c=mix(c,vec3(.86,.89,.9),pass*smoothstep(.2,.75,n*.6+d*.4)*.92);
 c=mix(c,vec3(.9,.92,.93),smoothstep(.5,.85,n)*(.1+.2*h)*smoothstep(0.,.3,v.y)*smoothstep(1.,.6,v.y));
 if(sn>.01)for(float i=0.;i<4.;i++){float k=8.+i*8.;vec2 g=vec2(p.x+t*(.05+.02*i)+sin(t*.5+i)*.02,v.y+t*(.1+.02*i)/(1.+i*.3))*k,f=floor(g);float r=h2(f+i*31.);vec2 e=fract(g)-.5-vec2(r-.5,h2(f+7.)-.5)*.6;c=mix(c,vec3(1.),smoothstep(.085,.02,length(e))*step(.5,r)*sn*.8);}
 o=vec4(c,1.);}`);
let sync;
if(G){const T=[G.tex(0,'a0'),G.tex(1,'a1')],q=[1.5,1.5];let side=0,m=0,cur='',want='',busy=false,ch=S.h,sn=0,mx=0,my=0,tx=0,ty=0,go=()=>{};
 const put1=(i,im)=>{T[i].img(im);q[i]=im.width/im.height};
 sync=()=>{want=key();if(busy||src(want)===cur)return go();busy=true;const k=want;pic(k).then(im=>{const first=!cur;cur=src(k);side=first?0:1-side;put1(side,im);if(first){m=0;c.classList.add('on')}if(K.rm||first){m=side;busy=false;if(src(key())!==cur)sync()}go()}).catch(()=>{busy=false;cur=src(k)})};
 go=K.loop(c,(t,dt)=>{if(!cur)return;K.size(c,1.25);if(m!==side){m=clamp(m+(side?1:-1)*dt/1.5);if(m===side){busy=false;sync()}}const k=K.rm?1:1-Math.exp(-dt*4);ch+=(S.h-ch)*k;sn+=((S.s===3?1:0)-sn)*k*.6;mx+=(tx-mx)*k;my+=(ty-my)*k;
  const e=m*m*(3-2*m);G.f('R',c.width,c.height);G.f('q',q[0],q[1]);G.f('mo',mx,my);G.f('t',K.rm?20:t);G.f('m',e);G.f('h',(ch-100)/1800);G.f('sn',K.rm?0:sn);G.f('z',1.09);G.draw()});
 if(matchMedia('(hover:hover)').matches&&!K.rm)$('#hero').addEventListener('pointermove',e=>{const r=K.pos(e,c);tx=(r.x-.5)*.016;ty=(.5-r.y)*.01});
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(sync,200)})}
else sync=()=>{const s=src(key());pic(key()).then(()=>{$('.stage source').srcset=s;hp.src=s})};
/* 첫 사진이 뜬 뒤 같은 계절의 나머지 두 장을 미리 받습니다. */
const warm=()=>[0,1,2].forEach(i=>pic(SN[S.s][2]+i).catch(()=>{}));

/* 옷차림 */
const fitFor=f=>f>20?[['겉옷','jacket'],['신발','low'],['머리','straw'],['배낭','pack']]:f>9?[['겉옷','jacket'],['중간','flannel'],['신발','boot'],['손','poles']]:f>-3?[['겉옷','shell'],['중간','knit'],['신발','boot'],['머리','hat']]:f>-12?[['겉옷','shell'],['쉴 때','down'],['신발','bootsnow'],['손','gloves']]:[['겉옷','down'],['중간','knit'],['신발','bootsnow'],['마실 것','flask']];
const img=(p,x='')=>`<img src="img/${p.id}.webp" alt="" loading="lazy"${x}>`;
function wear(f){const L=fitFor(f),k=L.map(x=>x[1]).join(),el=$('#wl');if(el.dataset.k===k)return;el.dataset.k=k;el.innerHTML=L.map(([l,id])=>{const p=by(id);return`<li><button data-open="${id}">${img(p)}<span>${l}</span><b>${p.n}</b><em>${won(p.p)}</em></button></li>`}).join('');$('#alp').textContent=won(L.reduce((a,x)=>a+by(x[1]).p,0))}
$('#all').onclick=()=>{fitFor(feelAt(S.h)).forEach(([,id])=>{const p=by(id);put(p,p.z&&p.z[1])});$('.cartb').click()};

/* 상품 */
const TOP=36;let ft='전체',only=false,all=false;$('#ft').innerHTML=['전체','옷','신발·양말','배낭','모자·장갑','소품','야영'].map(x=>`<button data-k="${x}"><span>${x}</span> <small>${x==='전체'?P.length:P.filter(p=>p.c===x).length}</small></button>`).join('');$('#sn').innerHTML=SN.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
function goods(f){$$('#ft button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===ft));const L=P.filter(p=>(ft==='전체'||p.c===ft)),now=L.filter(p=>fits(p,f)),A=only?now:L,V=all||A.length<=TOP?A:A.slice(0,TOP),k=V.map(p=>p.id).join(),el=$('#gl');$('#fit').textContent=`지금 맞는 것만 ${now.length}`;$('#fit').setAttribute('aria-pressed',only);
 if(el.dataset.k!==k){el.dataset.k=k;const wide=!only&&ft==='전체',rest=A.length-V.length;$('#more').hidden=!rest;$('#more').textContent=`나머지 ${rest}개 더 보기`;el.innerHTML=V.length?V.map(p=>`<article data-i="${p.id}"${wide&&p.w?' class="w"':''}><button class="ph" data-open="${p.id}" aria-label="${p.n} 자세히">${img(p)}</button><p class="m"></p><h3>${p.n}</h3><div class="r"><span>${won(p.p)}</span><button class="ad" data-add="${p.id}" aria-label="${p.n} ${p.z?'치수 고르기':'담기'}">${p.z?'치수 고르기':'담기'}</button></div></article>`).join(''):'<p class="no">이 높이에는 맞는 것이 없어요. 고도를 조금 낮춰 보세요.</p>'}
 $$('#gl article').forEach(a=>{const on=fits(by(a.dataset.i),f);a.classList.toggle('now',on);$('.m',a).textContent=on?`${num(S.h)}m ${SN[S.s][0]}에 맞아요`:by(a.dataset.i).c})}
$('#ft').onclick=e=>{const b=e.target.closest('button');if(b){ft=b.dataset.k;goods(feelAt(S.h))}};$('#fit').onclick=()=>{only=!only;goods(feelAt(S.h))};
$('#more').onclick=()=>{all=true;goods(feelAt(S.h));$$('#gl .ph')[TOP].focus({preventScroll:true})};

/* 상품 자세히 */
const D=document.createElement('dialog');D.className='dt';document.body.append(D);
const span=([a,b])=>a<=-30&&b>=40?'사계절 쓸 수 있어요':a<=-30?`체감 ${b}도 아래에서 좋아요`:b>=40?`체감 ${a}도 위에서 좋아요`:`체감 ${a}도에서 ${b}도 사이에 좋아요`;
function open(id){const p=by(id),f=Math.round(feelAt(S.h)),x=t=>clamp((t+20)/55)*100;D.setAttribute('aria-label',p.n);
 D.innerHTML=`<button class="x" aria-label="닫기">×</button><img src="img/${id}.webp" alt="${p.n}"><div class="in"><p class="ca">${p.c}</p><h2>${p.n}</h2><p>${p.d}</p><p class="pr">${won(p.p)}</p>
 <div class="tb"><p>${span(p.r)}</p><div class="rl"><i style="left:${x(p.r[0])}%;right:${100-x(p.r[1])}%"></i><u style="left:${x(f)}%"></u></div><p class="nw">지금 고른 곳은 체감 ${f}도${fits(p,feelAt(S.h))?', 잘 맞아요':''}</p></div>
 <dl><div><dt>무게</dt><dd>${p.kg.toFixed(2)}kg</dd></div><div><dt>소재</dt><dd>${p.m}</dd></div></dl>
 ${p.z?`<fieldset><legend>치수</legend>${p.z.map((z,i)=>`<label><input type="radio" name="z" value="${z}"${i===1?' checked':''}><span>${z}</span></label>`).join('')}</fieldset>`:''}<button class="buy">장바구니에 담기</button></div>`;
 $('.x',D).onclick=()=>D.close();$('.buy',D).onclick=()=>{put(p,$('input:checked',D)?.value);D.close()};D.showModal();D.scrollTop=0}
D.onclick=e=>{if(e.target===D)D.close()};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o)return open(o.dataset.open);const a=e.target.closest('[data-add]');if(a){const p=by(a.dataset.add);p.z?open(p.id):put(p)}});

/* 화면 갱신 */
function ui(){const T=tempAt(S.h),w=wind(S.h),f=feelAt(S.h);$('#ho').textContent=num(S.h);$('#hv').value=S.h;$('#hv').style.setProperty('--p',(S.h-100)/18+'%');$('#hv').setAttribute('aria-valuetext',num(S.h)+'m');
 $('#wx').textContent=`${SN[S.s][0]} ${Math.round(T)}도, 바람 초속 ${w.toFixed(0)}m${Math.round(f)<Math.round(T)?`, 느낌은 ${Math.round(f)}도`:''}`;
 $$('#sn button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.s));wear(f);goods(f);course();sync()}
$('#hv').oninput=e=>{S.h=+e.target.value;ui()};$('#sn').onclick=e=>{const b=e.target.closest('button');if(b){S.s=+b.dataset.i;ui();warm()}};

/* 코스: [이름, 설명, km, 시간, [거리 비율, 높이]...] */
const W=[['솔숲 둘레길','처음 걷는 분께',5.2,'2시간',[[0,140],[.18,230],[.34,300],[.5,420],[.62,480],[.78,360],[1,150]]],['물소리 계곡길','여름에 시원해요',8.4,'3시간 40분',[[0,210],[.2,330],[.42,520],[.56,700],[.68,820],[.84,540],[1,230]]],['억새 능선길','가을에 가장 좋아요',11.6,'5시간 30분',[[0,280],[.16,620],[.3,980],[.42,1120],[.55,1090],[.66,1260],[.78,1040],[1,300]]],['바람재 정상길','겨울엔 아이젠이 필요해요',14.2,'8시간',[[0,320],[.14,640],[.28,1010],[.38,1180],[.48,1420],[.6,1760],[.7,1510],[.84,900],[1,340]]]];let ci=2;
const rough=x=>Math.sin(x*61)*.5+Math.sin(x*137+1)*.3+Math.sin(x*263+2)*.2;
function at(q,x){const i=Math.max(1,q.findIndex(v=>v[0]>=x)),[x0,y0]=q[i-1],[x1,y1]=q[i],u=(x-x0)/(x1-x0),e=u*u*(3-2*u)*.6+u*.4;return y0+(y1-y0)*e+rough(x)*16*Math.sin(Math.PI*x)}
$('#cs').innerHTML=W.map((w,i)=>`<button data-i="${i}"><b>${w[0]}</b><span>${w[1]}</span><em>${w[2]}km</em><em>${w[3]}</em></button>`).join('');
const Y=h=>300-(h/1900)*285;
function draw(){const q=W[ci][4],pt=[];for(let i=0;i<=200;i++)pt.push(`${i*5} ${Y(at(q,i/200)).toFixed(1)}`);$('#pf svg').innerHTML=`<path class="gr" d="M0 ${Y(500)}H1000M0 ${Y(1000)}H1000M0 ${Y(1500)}H1000"/><path class="ar" d="M0 300L${pt.join('L')}L1000 300Z"/><path class="ln" d="M${pt.join('L')}"/>`;$$('#cs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===ci));$('#ke').textContent=W[ci][2]+'km';course()}
function course(){const x=+$('#cv').value/100,h=Math.round(at(W[ci][4],x)/10)*10,p=$('.pin');p.style.left=x*100+'%';p.style.top=Y(at(W[ci][4],x))/3+'%';$('#cv').style.setProperty('--p',x*100+'%');$('#cv').setAttribute('aria-valuetext',num(h)+'m');$('#rd').innerHTML=`<b>${num(h)}m</b><span>${(W[ci][2]*x).toFixed(1)}km 지점</span><span>${SN[S.s][0]} 체감 ${Math.round(feelAt(h))}도</span>`;return h}
$('#cs').onclick=e=>{const b=e.target.closest('button');if(b){ci=+b.dataset.i;draw()}};$('#cv').oninput=course;
$('#pf').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){$('#cv').value=Math.round(clamp(K.pos(e,$('#pf')).x)*100);course()}});$('#pf').onclick=e=>{$('#cv').value=Math.round(clamp(K.pos(e,$('#pf')).x)*100);course()};
$('#cg').onclick=()=>{S.h=clamp(course(),100,1900);ui();$('#hero').scrollIntoView();$('#hv').focus({preventScroll:true})};

/* 배낭 */
const IT=[['배낭',1.1],['물 2리터',2],['침낭',1.3],['텐트',1.6],['옷 한 벌',.9],['버너와 코펠',.8],['먹을거리',1.5],['구급약',.3],['카메라',1.2],['의자',.9],['헤드랜턴',.1],['책 한 권',.4]],on=new Set([0,1,2,3,4,6]);$('#its').innerHTML=IT.map((x,i)=>`<button data-i="${i}">${x[0]}<small>${x[1]}kg</small></button>`).join('');
function pack(){const k=+$('#kv').value,m=k/5,L=IT.map((x,i)=>i).filter(i=>on.has(i)),w=L.reduce((a,i)=>a+IT[i][1],0),mx=Math.max(w,m)*1.06;$('#ko').textContent=k+'kg';$('#kv').style.setProperty('--p',(k-40)/.7+'%');$$('#its button').forEach((b,i)=>b.setAttribute('aria-pressed',on.has(i)));
 let s=0;$('#sb').innerHTML=L.map(i=>{const a=s;s+=IT[i][1];return`<i class="${s>m+.001?'ov':''}" style="left:${a/mx*100}%;width:${IT[i][1]/mx*100}%"></i>`}).join('')+`<u style="left:${m/mx*100}%"></u>`;
 $('#kw').textContent=w.toFixed(1)+'kg';$('#kl').textContent=`한계 ${m.toFixed(1)}kg`;
 $('#sr').textContent=w<=m*.8?`여유 있어요. ${(m-w).toFixed(1)}kg 더 넣어도 돼요.`:w<=m?`딱 좋아요. 한계는 ${m.toFixed(1)}kg예요.`:`${(w-m).toFixed(1)}kg 넘었어요. ${on.has(9)?'의자부터 빼 볼까요?':on.has(8)?'카메라는 두고 갈까요?':'나눠 드는 게 좋아요.'}`;
 const b=by(w<4?'pack':w<8?'pack2':'pack3'),e=$('#pk');if(e.dataset.open!==b.id){e.dataset.open=b.id;e.innerHTML=`${img(b)}<span>이 짐에 맞는 배낭</span><b>${b.n}</b><em>${won(b.p)}</em>`}}
$('#kv').oninput=pack;$('#its').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;on.has(i)?on.delete(i):on.add(i);pack()};
draw();ui();pack();addEventListener('load',()=>setTimeout(warm,600))}
