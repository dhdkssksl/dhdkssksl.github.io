/* 장바구니. C.add({id,n:이름,o:옵션,p:가격}). 이 브라우저에만 저장하며 실제 결제는 연결되지 않습니다. */
const C=(()=>{
 const key=document.documentElement.dataset.site+':cart';let L=[];try{L=JSON.parse(localStorage.getItem(key))||[]}catch{}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
 const d=document.createElement('dialog');d.className='cart';d.setAttribute('aria-label','장바구니');
 d.innerHTML='<header><h2>장바구니</h2><button class="x" aria-label="닫기">×</button></header><ul></ul><p class="none">아직 담은 물건이 없어요.</p><div class="co"><p class="sum"><span>합계</span><span class="t"></span></p><form><label class="fd"><span>받는 분</span><input type="text" id="c-n" name="n" required data-n="받는 분"></label><label class="fd"><span>연락처</span><input type="tel" id="c-t" name="t" required data-n="연락처" placeholder="010-0000-0000"></label><label class="fd"><span>주소</span><input type="text" id="c-a" name="a" required data-n="주소"></label><button>주문하기</button><p class="err" role="status"></p></form><p class="fine">샘플이라 주문은 접수되지 않고 결제도 되지 않아요.</p></div>';
 const t=document.createElement('p');t.className='toast';t.setAttribute('role','status');document.body.append(d,t);let tm;
 const toast=s=>{t.textContent=s;clearTimeout(tm);tm=setTimeout(()=>t.textContent='',2600)};
 const q=s=>d.querySelector(s);
 function draw(){try{localStorage.setItem(key,JSON.stringify(L))}catch{}
  const n=L.reduce((a,i)=>a+i.q,0);K.$$('.cartb b').forEach(b=>b.textContent=n);q('.none').hidden=!!n;q('.co').hidden=!n;
  q('ul').innerHTML=L.map((i,k)=>`<li><div><b>${esc(i.n)}</b><br><small>${esc(i.o||'')}</small></div><em>${K.won(i.p*i.q)}</em><div class="q"><button data-k="${k}" data-d="-1" aria-label="${esc(i.n)} 하나 빼기">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="${esc(i.n)} 하나 더">+</button></div></li>`).join('');
  q('.t').textContent=K.won(L.reduce((a,i)=>a+i.p*i.q,0))}
 q('ul').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=L[b.dataset.k];i.q+=+b.dataset.d;if(i.q<1)L.splice(b.dataset.k,1);draw()};
 q('.x').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};K.$$('.cartb').forEach(b=>b.onclick=()=>d.showModal());
 K.form(q('form'),()=>{L=[];setTimeout(()=>{q('form').reset();draw();d.close();toast('주문 화면까지 확인했어요. 실제로 접수되지는 않았어요.')},50);return ''});
 draw();
 return{add(i){const o=L.find(x=>x.id===i.id&&x.o===i.o);o?o.q++:L.push({...i,q:1});draw();toast(`${i.n} 담았어요`)}}})();
