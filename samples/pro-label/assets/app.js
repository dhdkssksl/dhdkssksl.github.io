
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(t,p){const d=$('#dlg');if(!d)return;$('#dlg-t').textContent=t;$('#dlg-p').innerHTML=p;d.classList.add('open');window.PM&&PM.lenis&&PM.lenis.stop();setTimeout(()=>$('[data-x]',d).focus(),30)}
$$('.acc button').forEach(b=>b.addEventListener('click',()=>{const it=b.closest('.acc-i'),o=!it.classList.contains('on');it.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}));
$$('input[data-tel]').forEach(i=>i.addEventListener('input',()=>{let v=i.value.replace(/\D/g,'').slice(0,11);i.value=v.length<4?v:v.length<8?v.slice(0,3)+'-'+v.slice(3):v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4)}));
function vField(el,ok,msg){const f=el.closest('.f')||el.parentElement;f.classList.toggle('bad',!ok);let m=f.querySelector('.em');if(!ok){if(!m){m=document.createElement('p');m.className='em';f.appendChild(m)}m.textContent=msg}else if(m)m.remove();return ok}
/* 모달 (상세 보기) */
const md=$('#md');let mdBack=null;
function openMd(html){if(!md)return;mdBack=document.activeElement;$('.md-c',md).innerHTML=html;md.classList.add('open');md.setAttribute('aria-hidden','false');window.PM&&PM.lenis&&PM.lenis.stop();setTimeout(()=>$('.md-x',md).focus(),40)}
function closeMd(){if(!md)return;md.classList.remove('open');md.setAttribute('aria-hidden','true');window.PM&&PM.lenis&&PM.lenis.start();mdBack&&mdBack.focus&&mdBack.focus()}
if(md){md.addEventListener('click',e=>{if(e.target===md||e.target.closest('.md-x'))closeMd()});addEventListener('keydown',e=>{if(e.key==='Escape'&&md.classList.contains('open'))closeMd()})}
/* 탭 필터 공용: <div class="chips" data-chips="name"> <button data-v=""> */
function chips(root,cb){$$('button',root).forEach(b=>b.addEventListener('click',()=>{$$('button',root).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});cb(b.dataset.v)}))}

const A=id=>D.artists.find(a=>a.id===id);const won=n=>n.toLocaleString('ko-KR');
/* 미니 플레이어 — 소리 없는 미리듣기 데모 */
const mp=$('#mp');let tm=null,pos=0,cur=null;const LEN=30;
const sync=()=>{$$('[data-play]').forEach(b=>{const on=cur&&b.dataset.play===cur.key&&tm;b.classList.toggle('on',!!on);b.setAttribute('aria-label',(on?'일시정지: ':'미리듣기: ')+b.dataset.title)});$('.pbtn',mp).classList.toggle('on',!!tm);$('.pbtn',mp).setAttribute('aria-label',tm?'일시정지':'재생');$$('.tracks li').forEach(l=>l.classList.toggle('on',cur&&l.dataset.key===cur.key))};
const stop=()=>{clearInterval(tm);tm=null;sync()};
const tick=()=>{pos+=.25;$('.bar i',mp).style.width=(pos/LEN*100)+'%';$('#mp-t').textContent=`0:${String(Math.floor(pos)).padStart(2,'0')} / 0:30 · 미리듣기 데모 (소리 없음)`;if(pos>=LEN){pos=0;stop()}};
const play=(key,title,artist,img)=>{if(cur&&cur.key===key){if(tm)stop();else{tm=setInterval(tick,250);sync()}return}
 cur={key};pos=0;$('img',mp).src='img/'+img+'.webp';$('b',mp).textContent=title;$('#mp-a').textContent=artist;mp.classList.add('on');mp.removeAttribute('inert');clearInterval(tm);tm=setInterval(tick,250);tick();sync()};
if(mp){$('.pbtn',mp).addEventListener('click',()=>{if(!cur)return;if(tm)stop();else{tm=setInterval(tick,250);sync()}});$('.x',mp).addEventListener('click',()=>{stop();mp.classList.remove('on');mp.setAttribute('inert','');cur=null;sync()});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(!b)return;e.preventDefault();e.stopPropagation();play(b.dataset.play,b.dataset.title,b.dataset.artist,b.dataset.img)},true)}
const pb=(key,title,artist,img,cls='pbtn')=>`<button type="button" class="${cls}" data-play="${key}" data-title="${title}" data-artist="${artist}" data-img="${img}" aria-label="미리듣기: ${title}"><svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button>`;
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('span[data-play]')){e.preventDefault();e.target.click()}});
/* 최신 앨범 트랙 */
const lt=$('#ltracks');if(lt){const r=D.releases[0],a=A(r.a);lt.innerHTML=r.tr.map((t,i)=>`<li data-key="r${r.id}-${i}"><span>${String(i+1).padStart(2,'0')}</span><button type="button" data-play="r${r.id}-${i}" data-title="${t}" data-artist="${a.n}" data-img="${r.img}">${t}</button><span>${3+i%2}:${String(12+i*7%40).padStart(2,'0')}</span></li>`).join('')}
/* 아티스트 */
const acard=a=>`<a class="ac" href="artist.html?id=${a.id}" data-g="${a.g}" data-cursor="VIEW"><img src="img/${a.img}.webp" alt="" loading="lazy" width="800" height="1000"><span class="t"><small>${a.g} · ${a.ko}</small><b>${a.n}</b></span></a>`;
const hs=$('#hs');if(hs)hs.innerHTML=D.artists.map(acard).join('');
const ag=$('#ag');if(ag){ag.innerHTML=D.artists.map(acard).join('');chips($('#achips'),v=>$$('.ac',ag).forEach(x=>x.hidden=!!v&&x.dataset.g!==v))}
/* 아티스트 상세 */
const ad=$('#artist');if(ad){const id=new URLSearchParams(location.search).get('id');const a=A(id)||D.artists[0];document.title=a.n+' | 나이트시프트 레코즈 (PROFESSIONAL 샘플)';
 $('#a-img').src='img/'+a.img+'.webp';$('#a-img').alt=a.n+' 아티스트 사진';$('#a-n').textContent=a.n;$('#a-g').textContent=a.g+' · '+a.ko;$('#a-bio').textContent=a.bio;$('#a-mem').textContent=a.mem;$('#a-since').textContent=a.since+'년 데뷔 (예시)';
 const rs=D.releases.filter(r=>r.a===a.id);$('#a-rel').innerHTML=rs.map(r=>rcard(r)).join('');
 const ts=D.tour.filter(t=>t.a===a.id);$('#a-tour').innerHTML=ts.length?ts.map(trow).join(''):'<p class="empty">예정된 공연이 없어요.</p>';
 const o=D.artists.filter(x=>x.id!==a.id).slice(0,3);$('#a-more').innerHTML=o.map(acard).join('')}
/* 음반 */
function rcard(r){const a=A(r.a);return `<div class="rc" data-a="${r.a}" data-type="${r.type}"><div class="cv"><button type="button" class="ro" data-id="${r.id}" tabindex="-1" aria-hidden="true"><img src="img/${r.img}.webp" alt="" loading="lazy" width="800" height="800"></button>${pb('r'+r.id+'-0',r.tr[0],a.n,r.img)}</div><button type="button" class="ro" data-id="${r.id}"><b>${r.t}</b><small>${a.n} · ${r.type} · ${r.y}</small></button></div>`}
const rg=$('#rg');if(rg){rg.innerHTML=D.releases.map(rcard).join('');const fa=$('#r-a');fa.innerHTML='<option value="">모든 아티스트</option>'+D.artists.map(a=>`<option value="${a.id}">${a.n}</option>`).join('');
 let ty='';const ap=()=>{let k=0;$$('.rc',rg).forEach(b=>{const ok=(!ty||b.dataset.type===ty)&&(!fa.value||b.dataset.a===fa.value);b.hidden=!ok;if(ok)k++});$('#rempty').hidden=!!k};
 chips($('#rchips'),v=>{ty=v;ap()});fa.addEventListener('change',ap)}
document.addEventListener('click',e=>{const b=e.target.closest('.ro');if(!b)return;const r=D.releases.find(x=>x.id==b.dataset.id),a=A(r.a);
 openMd(`<div class="rel"><img src="img/${r.img}.webp" alt="${r.t} 앨범 커버"><div><span class="eyebrow">${r.type} · ${r.y}</span><h2>${r.t}</h2><p style="color:var(--mut)">${a.n}</p><ol class="tracks">${r.tr.map((t,i)=>`<li data-key="r${r.id}-${i}"><span>${String(i+1).padStart(2,'0')}</span><button type="button" data-play="r${r.id}-${i}" data-title="${t}" data-artist="${a.n}" data-img="${r.img}">${t}</button><span>3:${String(10+i*9%45).padStart(2,'0')}</span></li>`).join('')}</ol><p class="disc" style="margin-top:14px">미리듣기는 소리가 나지 않는 데모예요. 실제 사이트에서는 음원 플랫폼 링크나 30초 음원을 연결해요.</p></div></div>`);sync()});
/* 공연 */
function trow(t){const a=A(t.a),d=new Date(t.d+'T19:00:00');const cls=t.st==='매진 임박'?'hot':t.st==='예매 예정'?'soon':'';
 return `<div class="tr" data-city="${t.city}"><span class="d">${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')}<small>${['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]} · ${t.city}</small></span><span class="a">${a.n}</span><span class="v">${t.venue}</span><span class="s ${cls}">${t.st}</span>${t.st==='예매 예정'?'<button class="btn b-ln" type="button" data-alarm="'+a.n+'">오픈 알림</button>':`<button class="btn b-ac" type="button" data-tk="${D.tour.indexOf(t)}">예매하기</button>`}</div>`}
const tl=$('#tl');if(tl){const L=$('#tlimit');const rows=L?D.tour.slice(0,+L.value):D.tour;tl.innerHTML=rows.map(trow).join('');
 const cs=$('#tchips');if(cs)chips(cs,v=>{let k=0;$$('.tr',tl).forEach(r=>{const ok=!v||r.dataset.city===v;r.hidden=!ok;if(ok)k++});$('#tempty').hidden=!!k})}
document.addEventListener('click',e=>{const al=e.target.closest('[data-alarm]');if(al){say('오픈 알림 신청 (샘플)',al.dataset.alarm+' 공연 예매가 열리면 알려 드릴게요. 실제로 저장되지는 않아요.');return}
 const b=e.target.closest('[data-tk]');if(!b)return;const t=D.tour[b.dataset.tk],a=A(t.a);let q=1;
 openMd(`<div class="tk"><span class="eyebrow">${t.d.replace(/-/g,'.')} 19:00 · ${t.city}</span><h2>${a.n} LIVE</h2><p style="color:var(--mut)">${t.venue} · 전석 스탠딩 (예시)</p>
  <div class="qty"><button type="button" id="q-m" aria-label="매수 줄이기">−</button><output id="q-v" aria-live="polite">1</output><button type="button" id="q-p" aria-label="매수 늘리기">+</button><span style="color:var(--mut)">1인 최대 4매</span></div>
  <div class="sum"><span>합계</span><b id="q-s">${won(t.p)}원</b></div><p style="margin-top:20px"><button class="btn b-ac" type="button" id="q-go" style="width:100%">예매 진행 (데모)</button></p><p class="disc" style="margin-top:10px">샘플이라 실제 결제 · 예매가 되지 않아요.</p></div>`);
 const up=()=>{$('#q-v').textContent=q;$('#q-s').textContent=won(t.p*q)+'원'};
 $('#q-m').onclick=()=>{q=Math.max(1,q-1);up()};$('#q-p').onclick=()=>{q=Math.min(4,q+1);up()};$('#q-go').onclick=()=>{closeMd();say('예매 데모 완료',`${a.n} ${q}매 · ${won(t.p*q)}원<br>실제 사이트에서는 예매처 결제 화면으로 이동해요.`)}});
/* 소식 */
const ng=$('#ng');if(ng){const N=D.news;ng.innerHTML=N.map(n=>`<button type="button" class="ni" data-id="${n.id}" data-c="${n.c}"><span class="im"><img src="img/${n.img}.webp" alt="" loading="lazy" width="1600" height="1000"></span><span class="m"><span>${n.c}</span><span>${n.d}</span></span><b>${n.t}</b></button>`).join('');
 chips($('#nchips'),v=>$$('.ni',ng).forEach(x=>x.hidden=!!v&&x.dataset.c!==v));
 ng.addEventListener('click',e=>{const b=e.target.closest('.ni');if(!b)return;const n=N.find(x=>x.id==b.dataset.id);openMd(`<article class="art"><div class="im"><img src="img/${n.img}.webp" alt=""></div><div class="tx"><span class="eyebrow">${n.c} · ${n.d}</span><h2>${n.t}</h2><p>${n.s}</p><p>샘플 사이트를 위한 예시 기사예요. 아티스트 · 공연 · 수치는 모두 가상이에요.</p></div></article>`)})}
/* 오디션 */
const cd=$('#cd');if(cd){const end=new Date(new Date().getFullYear()+1,0,31,23,59,59);const go=()=>{let s=Math.max(0,(end-new Date())/1000|0);const d=s/86400|0;s%=86400;const h=s/3600|0;s%=3600;$('#cd-d').textContent=d;$('#cd-h').textContent=h;$('#cd-m').textContent=s/60|0};go();setInterval(go,30000)}
const auf=$('#auf');if(auf){const fl=$('#au-f');fl.addEventListener('change',()=>$('#au-fn').textContent=fl.files.length?fl.files[0].name+' (샘플이라 올라가지 않아요)':'데모 음원 첨부 (mp3 · 선택)');
 auf.addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#au-n'),$('#au-n').value.trim().length>=2,'이름(팀명)을 적어 주세요.'),vField($('#au-p'),/^010-\d{4}-\d{4}$/.test($('#au-p').value),'010-0000-0000 형식으로 적어 주세요.'),vField($('#au-l'),/^https?:\/\/\S+/.test($('#au-l').value)||!!fl.files.length,'음원 링크를 적거나 파일을 첨부해 주세요.')].every(Boolean);
  if(!$$('[name=au-g]:checked').length){say('장르를 골라 주세요','하나 이상 골라 주세요.');return}if(!ok)return;if(!$('#au-ok').checked){say('동의가 필요해요','결과 안내를 위해 개인정보 수집에 동의해 주세요.');return}if(!$('#au-age').checked){say('보호자 동의 확인','만 14세 미만은 보호자 동의가 필요해요. 확인란을 체크해 주세요.');return}
  say('지원서를 받았어요 (샘플)','실제 사이트에서는 접수 확인 문자가 가고, 마감 후 2주 안에 결과를 알려 드려요.');auf.reset();$('#au-fn').textContent='데모 음원 첨부 (mp3 · 선택)'})}
/* 섭외 문의 */
const cf=$('#cf');if(cf)cf.addEventListener('submit',e=>{e.preventDefault();const ok=[vField($('#c-n'),$('#c-n').value.trim().length>=2,'이름을 적어 주세요.'),vField($('#c-e'),/^\S+@\S+\.\S+$/.test($('#c-e').value),'이메일 형식을 확인해 주세요.'),vField($('#c-m'),$('#c-m').value.trim().length>=10,'내용을 10자 이상 적어 주세요.')].every(Boolean);if(!ok)return;if(!$('#c-ok').checked){say('동의가 필요해요','답장을 위해 개인정보 수집에 동의해 주세요.');return}say('문의를 받았어요 (샘플)',$('#c-t').value+' 문의는 담당자가 3영업일 안에 답장을 드려요.');cf.reset()});
