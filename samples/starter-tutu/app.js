const{$,$$,clamp,mix}=K;
/* 첫 화면 튀튀: 펴진 정도 3단계 × 한 바퀴 20장을 겹쳐 그립니다. 빨리 돌릴수록 활짝 펴지고, 멈추면 내려앉습니다. */
(async()=>{const cv=$('#tu'),g=cv.getContext('2d'),A=20,F=[[],[],[]],still=await K.load('img/hero.webp').catch(()=>null);
 if(!still)return;const show=m=>{const d=Math.min(2,Math.max(1,cv.clientWidth/780*Math.min(2,devicePixelRatio||1))),w=Math.round(780*d);if(cv.width!==w){cv.width=w;cv.height=Math.round(640*d)}g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,cv.width,cv.height);g.globalCompositeOperation='lighter';for(const[i,a]of m)if(a>.004){g.globalAlpha=a;g.drawImage(i,0,0,cv.width,cv.height)}};
 show([[still,1]]);if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r,{once:true}));
 try{await Promise.all(F.flatMap((L,o)=>Array.from({length:A},async(_,a)=>{L[a]=await K.load(`fr/f${o}-${String(a).padStart(2,'0')}.webp`)})));}catch{return}
 const T=Math.PI*2,tip=t=>{const e=$('#tip');if(e.dataset.s!==t){e.dataset.s=t;e.textContent=t}};let an=0,v=K.rm?0:11,op=0,ov=0,px=null,lt=0;
 const draw=()=>{const f=((an/T*A)%A+A)%A,i=Math.floor(f),e=x=>{x=clamp((x-.2)/.6);return x*x*(3-2*x)},k=e(f-i),o=clamp(op,0,2),j=Math.min(1,Math.floor(o)),q=e(o-j);
  /* 멈춰 있을 때는 선명한 한 장만 */
  if(op<.02&&(f<.02||f>A-.02))return show([[still,1]]);
  show([[F[j][i],(1-k)*(1-q)],[F[j][(i+1)%A],k*(1-q)],[F[j+1][i],(1-k)*q],[F[j+1][(i+1)%A],k*q]])};
 cv.addEventListener('pointerdown',e=>{px=e.clientX;lt=e.timeStamp;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(px===null)return;const dx=e.clientX-px,dt=Math.max(8,e.timeStamp-lt)/1000;px=e.clientX;lt=e.timeStamp;an+=dx*.007;v=mix(v,clamp(dx*.007/dt,-16,16),.5);if(K.rm){op=1;draw()}});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>px=null);
 K.loop(cv,(t,d)=>{if(K.rm)return draw();const h=Math.min(d,.033);if(px===null){an+=v*h;v*=Math.exp(-h*.45);
   /* 느려지면 앞모습으로 돌아와 섭니다 */if(Math.abs(v)<1.6){const to=Math.round(an/T)*T;v+=((to-an)*3.2-v*2.6)*h;if(Math.abs(to-an)<.004&&Math.abs(v)<.02){an=to;v=0}}}
  const sp=Math.abs(v),to=sp<.6?0:clamp(1-Math.exp(-sp*.3))*2.05;ov+=((to-op)*16-ov*5.2)*h;op+=ov*h;
  tip(sp>10?'어지러우면 한 곳만 보세요.':op>1.5?'빙그르르, 치마가 활짝 펴졌어요.':sp>2?'빨리 돌수록 활짝 펴져요.':'치마를 잡고 옆으로 밀어 보세요.');draw()})})();
/* 의상 */
const KD={t:'짧은 튀튀',l:'긴 치마',b:'종 모양 치마',c:'수업복'};let kind='',cur=0;const list=()=>COS.filter(c=>!kind||c[1]===kind),src=c=>`img/c-${c[0]}.webp`,day=c=>'하루 '+K.won(c[2]);
$('#cf').innerHTML=[['','전체'],...Object.entries(KD)].map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${!k}"><span>${n}</span><i>${COS.filter(c=>!k||c[1]===k).length}</i></button>`).join('');
const grid=()=>{$('#cg').innerHTML=list().map((c,i)=>`<li><button type="button" data-i="${i}" aria-label="의상 자세히 보기: ${c[6][0]}"><span class="pic" style="--c:${c[5]}"><img src="${src(c)}" alt="" width="640" height="720" loading="lazy"></span><b>${c[6][0]}</b><span class="pr">${day(c)}</span></button></li>`).join('')+'<li><a class="go" href="#book"><b>입어 보고<br>고르세요</b><span>체험 수업 신청하기</span></a></li>'};grid();
$('#cf').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.k;$$('#cf button').forEach(x=>x.setAttribute('aria-pressed',x===b));grid()};
const dl=$('#dl'),open=i=>{const L=list();cur=(i+L.length)%L.length;const c=L[cur];$('#dp').style.setProperty('--c',c[5]);Object.assign($('#dp img'),{src:src(c),alt:c[6][0]});$('#dk').textContent=KD[c[1]];$('#dn').textContent=c[6][0];$('#dd').textContent=c[7][0];$('#ds').innerHTML=[['치마',c[3]?`망사 ${c[3]}겹, 길이 ${c[4]}cm`:'치마 없음'],['크기','110~170, 10 단위'],['대여료',day(c)]].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');if(!dl.open)dl.showModal()};
$('#cg').onclick=e=>{const b=e.target.closest('button');if(b)open(+b.dataset.i)};$('#dv').onclick=()=>open(cur-1);$('#dx').onclick=()=>open(cur+1);$('.x',dl).onclick=()=>dl.close();dl.addEventListener('click',e=>e.target===dl&&dl.close());dl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')open(cur-1);if(e.key==='ArrowRight')open(cur+1)});
$('#sc').innerHTML='<option value="">아직 못 골랐어요</option>'+COS.map(c=>`<option value="${c[0]}">${c[6][0]}</option>`).join('');
const pick=k=>{const c=COS.find(x=>x[0]===k),p=$('#pk');$('#sc').value=k;p.hidden=!c;if(c){const i=$('img',p);i.src=src(c);i.style.setProperty('--c',c[5]);$('b',p).textContent=c[6][0];$('span',p).textContent=day(c)}};$('#sc').onchange=e=>pick(e.target.value);
$('#dg').onclick=()=>{pick(list()[cur][0]);dl.close();$('#book').scrollIntoView();$('[name=n]').focus({preventScroll:true})};
/* 발 자세: 위에서 본 두 발 [x,y,각도] */
const FT=[['첫째 발','뒤꿈치를 붙이고 발끝을 양옆으로 열어요. 무릎도 같은 쪽을 봐요.',[273,226,-80],[367,226,80]],['둘째 발','첫째 발에서 한 발만큼 벌려요. 몸무게는 두 발에 똑같이 실어요.',[196,226,-80],[444,226,80]],['셋째 발','앞발 뒤꿈치를 뒷발 가운데에 대요. 요즘은 잘 쓰지 않아요.',[286,262,-80],[350,186,80]],['넷째 발','앞뒤로 한 발 떼요. 돌기 전에 꼭 이 발로 서요.',[330,324,-82],[310,118,82]],['다섯째 발','두 발을 겹쳐서 앞발 끝이 뒷발 뒤꿈치에 닿아요. 가장 어려워요.',[342,252,-85],[298,194,85]]];
$('#fs').innerHTML='<path d="M320 10V410M30 226H610" stroke="#f0d3d4" stroke-width="2"/>'+[0,1].map(s=>`<g id="f${s}"><image href="img/shoe.webp" x="-36" y="-118" width="72" height="169" ${s?'transform="scale(-1 1)"':''}/></g>`).reverse().join('');$('#fb').innerHTML=FT.map((f,i)=>`<button type="button" data-i="${i}">${i+1}</button>`).join('');
const foot=i=>{const f=FT[i];$$('#fb button').forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.setAttribute('aria-label',FT[k][0])});[0,1].forEach(s=>$('#f'+s).style.transform=`translate(${f[2+s][0]}px,${f[2+s][1]}px) rotate(${f[2+s][2]}deg)`);$('#fn').textContent=f[0];$('#fx').textContent=f[1]};$('#fb').onclick=e=>{const b=e.target.closest('button');if(b)foot(+b.dataset.i)};foot(0);
/* 반 */
const CLS=[[6,'콩알 반','음악에 맞춰 걷고 멈추는 것부터 해요.','화, 목 15:30','40분','월 90,000원','flower'],[9,'새싹 반','바를 잡고 다섯 발을 배워요.','월, 수 16:30','50분','월 110,000원','row'],[13,'돌기 반','한 바퀴 돌고 같은 자리에 서는 연습을 해요.','월, 수, 금 17:30','70분','월 150,000원','pose'],[19,'발끝 반','발목이 준비되면 발끝으로 서요. 선생님이 먼저 봐 드려요.','화, 목, 토 18:30','90분','월 180,000원','leg'],[59,'퇴근 반','스트레칭을 반, 발레를 반 해요. 처음이어도 괜찮아요.','화, 목 20:00','60분','월 130,000원','tie'],[99,'느린 반','의자를 잡고 천천히 해요. 무릎에 무리가 가지 않아요.','수, 금 10:30','50분','월 90,000원','studio']];
const age=()=>{const a=+$('#ag').value,c=CLS.find(x=>a<=x[0]);$('#av').textContent=a+'살';$('#ag').setAttribute('aria-valuetext',a+'살');$('#cn').textContent=c[1];$('#ct').textContent=c[2];const s=`img/${c[6]}.webp`,p=$('#cp');if(p.getAttribute('src')!==s)p.src=s;$('#cd').innerHTML=[['요일',c[3]],['한 번에',c[4]],['수업료',c[5]]].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')};$('#ag').oninput=age;age();
$('#ss').innerHTML=Array.from({length:25},(_,i)=>`<option>${150+i*5}mm</option>`).join('');$('#ss').selectedIndex=4;
K.form($('form'),f=>{const c=COS.find(x=>x[0]===f.get('c'));return(c?`${f.get('s')} 신발과 ‘${c[6][0]}’ 의상을 꺼내 둘게요.`:`${f.get('s')} 신발을 꺼내 둘게요.`)+' 샘플이라 실제로 신청되지 않아요.'});
