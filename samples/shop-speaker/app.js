{const {$,$$,clamp,mix}=K;
/* ── 소리 ── */
let ac,osc,og,on=false;const A=()=>{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();return ac};
const tone=()=>{if(!on)return;if(!osc){osc=ac.createOscillator();og=ac.createGain();og.gain.value=0;osc.connect(og).connect(ac.destination);osc.start()}osc.frequency.setTargetAtTime(freq,ac.currentTime,.04);og.gain.setTargetAtTime(.07*Math.min(1,400/freq+.3),ac.currentTime,.05)};
$('#snd').onclick=e=>{on=!on;A();e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'소리 끄기':'소리 켜기';on?tone():og?.gain.setTargetAtTime(0,ac.currentTime,.05)};
/* ── 클라드니 무늬: 떨림이 큰 곳의 모래는 튀고, 멈춘 선 위의 모래는 남습니다 ── */
const cv=$('#sand'),c=cv.getContext('2d'),S=720,N=innerWidth<700?26000:42000,X=new Float32Array(N),Y=new Float32Array(N),Q=200,F=new Float32Array(Q*Q),im=c.createImageData(S,S),buf=new Uint32Array(im.data.buffer),acc=new Uint8Array(S*S);
let freq=528,m=3,n=5,sg=-1,kick=1;for(let i=0;i<N;i++){X[i]=Math.random();Y[i]=Math.random()}
const M=[[1,2,1],[2,3,-1],[1,4,1],[3,4,-1],[2,5,1],[3,5,-1],[4,5,1],[2,7,-1],[5,6,1],[3,7,-1],[4,7,1],[5,8,-1],[3,9,1],[6,8,-1],[5,9,1],[7,9,-1]];
function field(){const C=k=>Float32Array.from({length:Q},(_,i)=>Math.cos(k*Math.PI*(i+.5)/Q)),a=C(n),b=C(m);for(let j=0;j<Q;j++)for(let i=0;i<Q;i++)F[j*Q+i]=Math.abs(a[i]*b[j]+sg*b[i]*a[j])}
function step(d){const amp=.021*Math.min(2,d*60);for(let i=0;i<N;i++){let x=X[i],y=Y[i];const f=F[(y*Q|0)*Q+(x*Q|0)]+kick*1.4;if(f>.035){const r=f*amp;x+=(Math.random()-.5)*r;y+=(Math.random()-.5)*r;X[i]=x<0?-x:x>=1?1.999-x:x;Y[i]=y<0?-y:y>=1?1.999-y:y;if(X[i]>=1||X[i]<0)X[i]=.5;if(Y[i]>=1||Y[i]<0)Y[i]=.5}}kick*=.9}
function draw(){acc.fill(0);for(let i=0;i<N;i++){const k=(Y[i]*S|0)*S+(X[i]*S|0);acc[k]=Math.min(255,acc[k]+120);acc[k+1]=Math.min(255,acc[k+1]+50)}
 for(let i=0;i<acc.length;i++){const a=acc[i],s=i>S+1?acc[i-S+1]:0;buf[i]=a?((Math.min(255,a*1.6+60)<<24)|((205-(i*7&31))<<16)|((228-(i*5&23))<<8)|250):s?(0x90<<24):0}c.putImageData(im,0,0)}
const map=v=>{const i=clamp((v-80)/1520*M.length|0,0,M.length-1);return i};let last=-1;
function setF(v){freq=v;$('#hz').textContent=v;const i=map(v);if(i!==last){last=i;[m,n,sg]=M[i];field();kick=Math.max(kick,.22)}$('#mode').textContent=v<260?'냉장고가 도는 소리쯤':v<520?'낮은 목소리쯤':v<900?'피아노 가운데 자리쯤':'새가 우는 소리쯤';tone()}
const fr=$('#fr');fr.value=528;fr.oninput=()=>setF(+fr.value);setF(528);
if(K.rm){kick=0;for(let i=0;i<260;i++)step(.016)}else for(let i=0;i<40;i++)step(.016);
let tx=0,ty=0,rx=0,ry=0;const disc=$('.disc'),pl=$('#plate');K.loop(pl,(t,d)=>{step(d||.016);draw();rx=mix(rx,tx,.06);ry=mix(ry,ty,.06);const tr=K.rm?0:Math.sin(t*90)*.0012;disc.style.transform=`rotateX(${54-ry*9}deg) rotateZ(${-38+rx*12}deg) translateZ(${tr*900}px)`});
$('.hero').addEventListener('pointermove',e=>{const p=K.pos(e,$('.hero'));tx=p.x-.5;ty=p.y-.5});pl.addEventListener('pointerdown',()=>{kick=2.4;if(on)knock(160,.5,.9)});
/* ── 나무 두드리기 ── */
function knock(f,dec,br){A();const t=ac.currentTime,g=ac.createGain();g.gain.value=.5;g.connect(ac.destination);[[1,1],[2.76,.45*br],[5.4,.22*br],[8.9,.1*br]].forEach(([k,a])=>{const o=ac.createOscillator(),e=ac.createGain();o.frequency.setValueAtTime(f*k*1.03,t);o.frequency.exponentialRampToValueAtTime(f*k,t+.03);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a*.5,t+.002);e.gain.exponentialRampToValueAtTime(.0001,t+dec/k**.7);o.connect(e).connect(g);o.start(t);o.stop(t+dec+.1)});
 const nb=ac.createBuffer(1,ac.sampleRate*.03,ac.sampleRate),da=nb.getChannelData(0);for(let i=0;i<da.length;i++)da[i]=(Math.random()*2-1)*(1-i/da.length)**3;const s=ac.createBufferSource(),bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=f*6;s.buffer=nb;s.connect(bf).connect(g);s.start(t)}
const W=[['오동나무','가볍고 금방 사라져요','100%','#d8b98a','#b8925c',310,.32,.7],['가문비','맑고 멀리 가요','91%','#e6c792','#c99f5f',392,.6,1.2],['자작나무','단단하고 고르게 울려요','82%','#eadcc0','#cbb58d',470,.42,1],['호두나무','어둡고 오래 남아요','73%','#8a5a38','#5d371e',233,.85,.6],['단풍나무','또렷하고 짧아요','64%','#e2a56c','#b97739',588,.26,1.4]];
const grain=(c2,s)=>{let p='';for(let i=0;i<16;i++){const x=i*7+s*2;p+=`<path d="M${x} 0C${x+6*Math.sin(i+s)} 30 ${x-7*Math.cos(i*2+s)} 60 ${x+3*Math.sin(i*3)} 100" stroke-width="${.4+(i*s%5)*.25}"/>`}return`<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="${c2}" aria-hidden="true">${p}<ellipse cx="${30+s*9}" cy="${28+s*4}" rx="5" ry="9"/><ellipse cx="${30+s*9}" cy="${28+s*4}" rx="2" ry="5"/></svg>`};
$('.bars').innerHTML=W.map((w,i)=>`<button type="button" style="--h:${w[2]};--w:${w[3]};${i===3?'color:#fff3df':''}">${grain(w[4],i+1)}<b>${w[0]}</b><span>${w[1]}</span></button>`).join('');
$$('.bars button').forEach((b,i)=>b.onpointerdown=b.onkeydown=e=>{if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;knock(W[i][5],W[i][6],W[i][7]);b.classList.remove('hit');b.offsetWidth;b.classList.add('hit')});
/* ── 상품 ── */
const G=[['한 뼘','책상 위, 두 사람','오동나무 · 3인치 풀레인지',420000,.62],['두 뼘','거실, 네댓 사람','자작나무 · 5인치 2웨이',890000,.82],['무릎','작은 가게 하나','호두나무 · 8인치 2웨이',1680000,1]],cart=[0,0,0];
$('#goods').innerHTML=G.map((g,i)=>{const h=110*g[4],w=62*g[4]+10;return`<div class="gd"><svg viewBox="0 0 90 110" aria-hidden="true"><rect x="${45-w/2}" y="${110-h}" width="${w}" height="${h}" fill="${W[[0,2,3][i]][3]}"/><rect x="${45-w/2+4}" y="${114-h}" width="${w-8}" height="${h-8}" fill="#0f0e0d"/><circle cx="45" cy="${110-h*.36}" r="${w*.31}" fill="#f3e7d3"/><circle cx="45" cy="${110-h*.36}" r="${w*.1}" fill="#c9281c"/>${i?`<circle cx="45" cy="${110-h*.78}" r="${w*.12}" fill="#f3e7d3"/>`:''}</svg><div><h3>${g[0]}</h3><p>${g[1]}<br>${g[2]}</p></div><div class="r"><b>${K.won(g[3])}</b><button type="button" aria-label="${g[0]} 한 조 담기">한 조 담기</button></div></div>`}).join('');
$$('.gd button').forEach((b,i)=>b.onclick=()=>{cart[i]++;$('#cart').hidden=false;bag()});const bag=()=>{$('#ct').textContent=G.map((g,j)=>cart[j]?L10N.t(`${g[0]} ${cart[j]}조`):'').filter(Boolean).join(', ')+' · '+L10N.t(K.won(G.reduce((s,g,j)=>s+g[3]*cart[j],0)))};addEventListener('langchange',bag);
$('#cbuy').onclick=()=>{$('#ct').textContent=L10N.t('샘플이라 결제는 연결하지 않았어요. 실제 제작 때 주문과 결제 화면을 붙여요.')};
K.form($('#hf'),f=>`${f.get('n')}님, ${f.get('d')}에 뵐게요. ${f.get('a')?'“'+f.get('a')+'” 꼭 챙겨 오세요. ':''}(샘플이라 실제로 접수되지는 않아요)`);
const w=$('#wave');let hv=.3;w.parentNode.onpointermove=e=>hv=K.pos(e,w.parentNode).x;K.loop(w,t=>{K.size(w);const x=w.getContext('2d'),a=w.width,h=w.height;x.clearRect(0,0,a,h);x.strokeStyle='#fff3df';x.lineWidth=2.5;x.beginPath();for(let i=0;i<=a;i+=3){const u=i/a,e=Math.exp(-((u-hv)**2)*22);x.lineTo(i,h/2+Math.sin(u*90-t*9)*e*h*.44*Math.sin(t*2.2))}x.stroke()});
}
