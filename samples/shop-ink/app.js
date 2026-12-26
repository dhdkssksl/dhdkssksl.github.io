/* 잉크정류장: 상품, 장바구니, 주문, 회원, 문의, 예약, 관리자 */
const prods = () => { const o = store.get('pover', {}); return [...BASE, ...store.get('padd', [])].map(x => ({ ...x, ...(o[x.id] || {}) })); };
const P = id => prods().find(x => x.id === id);
const setP = (id, v) => { const o = store.get('pover', {}); o[id] = { ...(o[id] || {}), ...v }; store.set('pover', o); };
const live = () => prods().filter(x => !x.off);
const W = n => t('{p}원', { p: won(n) });
const cart = () => store.get('cart', []).filter(x => P(x.id) && !P(x.id).off), setCart = c => { store.set('cart', c); $('#cn').textContent = c.reduce((a, b) => a + b.n, 0); };
const user = () => store.get('me', null), users = () => store.get('users', []), nameOf = u => users().find(x => x.id === u)?.name || u;
const orders = () => store.get('orders', []), likes = () => store.get('like', []);
const STEPS = ['주문 접수', '포장 중', '배송 중', '배송 완료'];
const pname = x => x.id.startsWith('new') ? esc(x.n) : t(x.n);

function add(id, n = 1) {
  const x = P(id), c = cart(), i = c.find(a => a.id === id), have = i ? i.n : 0;
  if (have + n > x.s) return toast('남은 재고보다 많이 담을 수 없어요.');
  i ? i.n += n : c.push({ id, n }); setCart(c); toast('장바구니에 담았어요.');
}
const heart = id => `<button type="button" class="ht2" data-like="${esc(id)}" aria-pressed="${likes().includes(id)}" aria-label="${t('찜하기')}"><svg viewBox="0 0 24 24"><path d="M12 21C5 15 3 12 3 8a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 21 8c0 4-2 7-9 13z"/></svg></button>`;
const card = x => `<article class="card"><a class="pic" href="#p-${esc(x.id)}" aria-label="${pname(x)}">${pic(x)}</a>${heart(x.id)}<h3><a href="#p-${esc(x.id)}">${pname(x)}</a></h3>${x.l ? `<p class="ln-n">${t(x.l)}</p>` : ''}<div class="row"><span class="p">${W(x.p)}</span><button class="add" type="button" data-add="${esc(x.id)}" ${x.s ? '' : 'disabled'}>${t(x.s ? '담기' : '품절')}</button></div></article>`;
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'), l = e.target.closest('[data-like]');
  if (a) add(a.dataset.add);
  if (l) { const id = l.dataset.like, s = likes(), on = s.includes(id); store.set('like', on ? s.filter(x => x !== id) : [...s, id]); $$(`[data-like="${id}"]`).forEach(b => b.setAttribute('aria-pressed', !on)); toast(on ? '찜을 풀었어요.' : '찜했어요. 내 정보에서 볼 수 있어요.'); }
});

/* 첫 화면: 노선도에서 잉크 고르기 */
let cur = store.get('ink', 'dawn');
const inks = () => live().filter(x => x.c === '잉크');
function drawHero() {
  const l = inks(), x = l.find(i => i.id === cur) || l[0]; if (!x) return; cur = x.id;
  document.documentElement.style.setProperty('--ink1', x.k);
  $('#stops').innerHTML = l.map(i => `<button type="button" data-v="${esc(i.id)}" aria-pressed="${i.id === cur}" aria-label="${pname(i)}" title="${pname(i)}" style="--c:${i.k}"></button>`).join('');
  $('#stops').style.setProperty('--n', Math.min(l.length, 32));
  $('#hl').textContent = x.l ? t(x.l) : ''; $('#hn').innerHTML = $('#mn').innerHTML = pname(x); $('#hd').textContent = t(x.d); $('#hb').innerHTML = pic(x);
  $('#hadd').disabled = !x.s; $('#hadd').textContent = t(x.s ? '이 잉크 담기' : '품절'); $('#hgo').href = '#p-' + x.id;
}
$('#stops').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { cur = v; store.set('ink', v); drawHero(); $(`#stops [data-v="${v}"]`).focus(); } };
$('#hadd').onclick = () => add(cur);
const MEMO = '오늘 탄 버스에서 본 하늘이 딱 이 색이었다'; let memoOwn = store.get('memo', null);
$('#memo').oninput = e => { memoOwn = e.target.value; store.set('memo', memoOwn); };

/* 목록과 상세 */
let cat = '전체', line = '';
function drawList() {
  $('#cats').innerHTML = ['전체', '잉크', '펜', '종이'].map(x => `<button type="button" data-v="${x}" aria-pressed="${x === cat}">${t(x)}</button>`).join('');
  $('#lnf').hidden = cat !== '잉크';
  $('#lnf').innerHTML = ['', ...LINES.map(x => x[0])].map(x => `<button type="button" data-v="${x}" aria-pressed="${x === line}">${t(x || '모든 노선')}</button>`).join('');
  const q = $('#q').value.trim().toLowerCase(), s = $('#sort').value;
  let l = live().filter(x => (cat === '전체' || x.c === cat) && (cat !== '잉크' || !line || x.l === line) && (x.n + pname(x)).toLowerCase().includes(q));
  if (s !== 'n') l.sort((a, b) => s === 'lo' ? a.p - b.p : b.p - a.p);
  $('#list').innerHTML = l.map(card).join('') || `<p>${t('찾는 상품이 없어요. 다른 이름으로 찾아보세요.')}</p>`;
}
$('#cats').onclick = e => { const v = e.target.dataset.v; if (v) { cat = v; line = ''; drawList(); } };
$('#lnf').onclick = e => { const v = e.target.dataset.v; if (v !== undefined) { line = v; drawList(); $(`#lnf [data-v="${v}"]`).focus(); } };
document.addEventListener('click', e => { const a = e.target.closest('[data-line]'); if (a) { cat = '잉크'; line = a.dataset.line; $('#q').value = ''; drawList(); } });
 $('#q').oninput = $('#sort').onchange = drawList;
prefix['p-'] = 'product'; let pid = '', qn = 1;
function drawPd() {
  const x = P(pid); if (!x || x.off) { $('#pd').innerHTML = `<h1>${t('지금은 팔지 않는 상품이에요')}</h1><p style="margin-top:20px"><a class="btn" href="#shop">${t('상품 모두 보기')}</a></p>`; return; }
  const spec = x.c === '잉크' ? [['용량', '30ml'], ['성질', t('물에 번지는 염료 잉크')], ['맞는 펜', t('만년필, 딥펜')]] : x.c === '펜' ? [['무게', x.t === 'glass' ? '14g' : '21g'], ['맞는 잉크', t('염료 잉크')], ['포장', t('종이 상자')]] : [['종이', '90g'], ['색', t('미색')], ['포장', t('종이 띠')]];
  $('#pd').innerHTML = `<div class="pdg"><div class="pic">${pic(x, pname(x))}</div><div style="--c:${x.k}"><p class="ln-n">${t(x.c)}</p><h1>${pname(x)}</h1><p class="p">${W(x.p)}</p><p>${x.id.startsWith('new') ? esc(x.d) : t(x.d)}</p>${x.c === '잉크' ? `<div class="sw" aria-hidden="true"></div>${x.l ? `<p class="lb">${t(x.l)}</p><div class="same">${inks().filter(y => y.l === x.l).map(y => `<a href="#p-${y.id}" style="--c:${y.k}" aria-label="${pname(y)}" ${y.id === x.id ? 'aria-current="true"' : ''}></a>`).join('')}</div>` : ''}` : ''}<dl class="spec">${spec.map(s => `<div><dt>${t(s[0])}</dt><dd>${s[1]}</dd></div>`).join('')}<div><dt>${t('재고')}</dt><dd>${x.s ? t(x.s <= 5 ? '{n}개 남았어요' : '{n}개', { n: x.s }) : t('품절')}</dd></div></dl><div class="row" style="margin-top:24px;position:relative"><span class="qty"><button type="button" data-q="-1" aria-label="${t('하나 빼기')}">−</button><b>${qn}</b><button type="button" data-q="1" aria-label="${t('하나 더하기')}">+</button></span><button class="btn" type="button" id="pa" ${x.s ? '' : 'disabled'}>${t(x.s ? '장바구니에 담기' : '품절')}</button><span style="position:relative;width:52px;height:48px">${heart(x.id)}</span></div></div></div><h2 style="margin-top:72px">${t('함께 쓰기 좋아요')}</h2><div class="grid">${live().filter(y => y.c !== x.c && y.s).slice(0, 4).map(card).join('')}</div>`;
}
enter.product = p => { pid = p; qn = 1; drawPd(); };
$('#pd').addEventListener('click', e => { const q = e.target.dataset.q; if (q) { qn = Math.max(1, Math.min(P(pid).s || 1, qn + +q)); drawPd(); $(`#pd [data-q="${q}"]`).focus(); } if (e.target.id === 'pa') add(pid, qn); });

/* 장바구니와 주문 */
const sums = () => { const g = cart().reduce((a, b) => a + P(b.id).p * b.n, 0); return { g, d: !g || g >= 30000 ? 0 : 3000 }; };
const sumHtml = () => { const s = sums(); return `<div><span>${t('상품')}</span><b>${W(s.g)}</b></div><div><span>${t('배송비')}</span><b>${s.d ? W(s.d) : t('없음')}</b></div><div class="tot"><span>${t('합계')}</span><b>${W(s.g + s.d)}</b></div>`; };
function drawCart() {
  const c = cart(); setCart(c);
  $('#cart').innerHTML = c.length ? c.map(i => { const x = P(i.id); return `<div class="ci"><a class="pic" href="#p-${esc(x.id)}" aria-label="${pname(x)}">${pic(x)}</a><span><b>${pname(x)}</b><br>${W(x.p)}</span><span class="qty"><button type="button" data-i="${esc(x.id)}" data-n="-1" aria-label="${t('하나 빼기')}">−</button><b>${i.n}</b><button type="button" data-i="${esc(x.id)}" data-n="1" aria-label="${t('하나 더하기')}">+</button></span><b>${W(x.p * i.n)}</b><button class="add" type="button" data-i="${esc(x.id)}" data-n="0">${t('빼기')}</button></div>`; }).join('') + `<div class="box" style="max-width:420px;margin:32px 0 0 auto">${sumHtml()}<a class="btn" href="#checkout" style="width:100%;margin-top:18px">${t('주문하기')}</a></div>` : `<div class="empty"><p>${t('아직 담은 상품이 없어요.')}</p><p style="margin-top:18px"><a class="btn" href="#shop">${t('상품 보러 가기')}</a></p></div>`;
}
$('#cart').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const c = cart(), i = c.find(x => x.id === b.dataset.i), n = +b.dataset.n; if (n && i.n + n > P(i.id).s) return toast('남은 재고보다 많이 담을 수 없어요.'); i.n = n ? i.n + n : 0; setCart(c.filter(x => x.n > 0)); drawCart(); };
enter.cart = drawCart;
enter.checkout = () => { if (!cart().length) return go('cart'); $('#osum').innerHTML = cart().map(i => `<div><span>${pname(P(i.id))} × ${i.n}</span><b>${W(P(i.id).p * i.n)}</b></div>`).join('') + sumHtml(); };
$('#of').onsubmit = e => {
  e.preventDefault(); const v = i => $(i).value.trim(), c = cart(), s = sums();
  const er = !v('#on') ? '받는 분을 적어 주세요.' : !/^[\d-]{9,14}$/.test(v('#op')) ? '연락처를 숫자로 적어 주세요.' : !v('#oa') ? '주소를 적어 주세요.' : c.some(i => i.n > P(i.id).s) ? '그사이 재고가 줄었어요. 장바구니를 확인해 주세요.' : '';
  $('#oerr').textContent = t(er); if (er || !c.length) return;
  const id = 'INK' + String(Date.now()).slice(-7);
  c.forEach(i => setP(i.id, { s: P(i.id).s - i.n }));
  store.set('orders', [{ id, u: user(), d: ymd(new Date()), it: c.map(i => ({ id: i.id, n: i.n, p: P(i.id).p })), sum: s.g + s.d, name: v('#on'), pay: $('[name=pay]:checked').value, st: 0 }, ...orders()]);
  setCart([]); clearDraft(); go('o-' + id);
};
const stp = o => `<span class="stp">${STEPS.map((x, i) => `<span class="${i === o.st ? 'on' : ''}">${t(x)}</span>`).join('')}</span>`;
const items = o => o.it.map(i => `${P(i.id) ? pname(P(i.id)) : i.id} × ${i.n}`).join(', ');
prefix['o-'] = 'done';
enter.done = id => { const o = orders().find(x => x.id === id); $('#dn').innerHTML = o ? `<h1>${t('주문을 받았어요')}</h1><p class="lead">${t('주문 번호')} <b>${o.id}</b> · ${t(o.pay)} · ${W(o.sum)}</p><p style="margin:14px 0 24px">${items(o)}</p>${stp(o)}<p class="note">${t('체험용 주문이에요. 관리자 화면에서 상태를 바꾸면 여기에도 바뀌어 보여요.')}</p><p style="margin-top:28px" class="row"><a class="btn" href="#shop">${t('더 둘러보기')}</a><a class="btn ln" href="#my">${t('주문 내역')}</a></p>` : `<h1>${t('주문을 찾지 못했어요')}</h1>`; };

/* 회원 */
let join = false;
async function digest(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('inkstop:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function drawAuth() {
  $('#lh').textContent = $('#lb').textContent = t(join ? '회원가입' : '로그인'); $('#lnw').hidden = !join; $('#lt').textContent = t(join ? '이미 가입했어요. 로그인하기' : '처음이에요. 회원가입하기');
  const w = $('#who'); w.textContent = t(user() ? '내 정보' : '로그인'); w.href = user() ? '#my' : '#login'; $('#lo').hidden = !user();
}
$('#lt').onclick = () => { join = !join; $('#lerr').textContent = ''; drawAuth(); };
$('#lf').onsubmit = async e => {
  e.preventDefault(); const id = $('#le').value.trim(), pw = $('#lp').value, name = $('#ln').value.trim(), f = users().find(x => x.id === id), h = await digest(id + pw);
  const er = join && !name ? '이름을 적어 주세요.' : !/^[a-z0-9]{4,20}$/i.test(id) ? '아이디는 영문이나 숫자 4자 이상이에요.' : pw.length < 6 ? '비밀번호는 6자 이상이에요.' : join && f ? '이미 있는 아이디예요.' : !join && (!f || f.h !== h) ? '아이디나 비밀번호가 맞지 않아요.' : '';
  $('#lerr').textContent = t(er); if (er) return;
  if (join) store.set('users', [...users(), { id, name, h }]);
  store.set('me', id); e.target.reset(); join = false; drawAuth(); go('my');
};
$('#lo').onclick = () => { store.set('me', null); drawAuth(); toast('로그아웃했어요.'); go('home'); };
enter.my = () => {
  const u = user(), o = orders().filter(x => x.u === u);
  $('#mh').textContent = u ? t('{n}님의 정류장', { n: nameOf(u) }) : t('비회원 주문 내역');
  $('#mo').innerHTML = o.map(x => `<div class="my"><span><a href="#o-${x.id}"><b>${x.id}</b></a> · ${x.d.replace(/-/g, '.')}<br>${items(x)} · ${W(x.sum)}</span>${stp(x)}</div>`).join('') || `<p class="empty">${t('아직 주문이 없어요.')}</p>`;
  $('#mw').innerHTML = likes().map(P).filter(x => x && !x.off).map(card).join('') || `<p>${t('찜한 상품이 없어요.')}</p>`; drawAuth();
};

/* 문의와 시필 예약 */
const ASK = [{ id: 's1', q: '잉크가 옷에 묻으면 지워지나요?', a: '바로 찬물에 헹구면 대부분 옅어져요. 마른 뒤에는 자국이 남을 수 있어요.', d: '2026-12-18' }, { id: 's2', q: '딥펜은 얼마나 오래 써지나요?', a: '한 번 담그면 A5 한 쪽 정도 쓸 수 있어요.', d: '2026-12-09' }];
const asks = () => [...store.get('asks', []), ...ASK];
function drawAsk() { $('#al').innerHTML = asks().map(x => { const s = x.id[0] === 's', f = v => s ? t(v) : esc(v), k = s ? '' : 'data-ko'; return `<div class="qa"><p ${k}><b>${f(x.q)}</b></p><small>${x.d.replace(/-/g, '.')}${s ? ' · ' + t('예시 질문') : ''}</small>${x.a ? `<p class="a" ${k}>${f(x.a)}</p>` : `<p class="a">${t('답변을 기다리고 있어요.')}</p>`}</div>`; }).join(''); }
$('#af').onsubmit = e => { e.preventDefault(); const q = $('#at').value.trim(); $('#aerr').textContent = q ? '' : t('궁금한 점을 적어 주세요.'); if (!q) return; store.set('asks', [{ id: 'q' + Date.now(), q, a: '', d: ymd(new Date()) }, ...store.get('asks', [])]); clearDraft(); drawAsk(); toast('질문을 올렸어요.'); };
const TM = ['11:00', '13:00', '15:00', '17:00'], tr = { d: '', t: '' }, tries = () => store.get('tries', []);
const tleft = (d, m) => Math.max(0, seed(d + m) % 5 - tries().filter(x => x.d === d && x.t === m).length);
const drawTt = () => {
  $('#tt').innerHTML = tr.d ? TM.map(m => { const n = tleft(tr.d, m); return `<button type="button" data-v="${m}" aria-pressed="${m === tr.t}" ${n ? '' : 'disabled'}>${m} · ${n ? t('{n}자리', { n }) : t('마감')}</button>`; }).join('') : `<p>${t('날짜를 먼저 골라 주세요.')}</p>`;
  $('#tl').innerHTML = tries().map(x => `<div class="my"><span><b>${dateText(x.d)} ${x.t}</b> · <span data-ko>${esc(x.n)}</span></span><button type="button" class="add" data-x="${x.id}">${t('예약 취소')}</button></div>`).join('');
};
const cal = calendar($('#cal'), { closed: d => d.getDay() === 1, days: 45, onPick: d => { tr.d = d; tr.t = ''; drawTt(); } });
$('#tt').onclick = e => { const v = e.target.dataset.v; if (v) { tr.t = v; drawTt(); } };
$('#tl').onclick = e => { const x = e.target.dataset.x; if (x) { store.set('tries', tries().filter(i => i.id !== x)); drawTt(); toast('예약을 취소했어요.'); } };
$('#tf').onsubmit = e => { e.preventDefault(); const n = $('#tn').value.trim(), er = !tr.d ? '날짜를 먼저 골라 주세요.' : !tr.t ? '시간을 골라 주세요.' : !n ? '이름을 적어 주세요.' : ''; $('#terr').textContent = t(er); if (er) return; store.set('tries', [...tries(), { id: 't' + Date.now(), ...tr, n }]); tr.t = ''; clearDraft(); drawTt(); toast('예약을 받았어요.'); };

/* 관리자 */
function drawAdmin() {
  const o = orders(), ps = prods();
  $('#as').innerHTML = [['주문', o.length + '건'], ['주문 금액', won(o.reduce((a, b) => a + b.sum, 0)) + '원'], ['보낼 주문', o.filter(x => x.st < 2).length + '건'], ['재고 5개 이하', ps.filter(x => x.s <= 5 && !x.off).length + '종']].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
  $('#ao').innerHTML = o.length ? `<table><thead><tr><th>번호</th><th>받는 분</th><th>상품</th><th class="n">금액</th><th>상태</th></tr></thead><tbody>${o.map(x => `<tr><td>${x.id}</td><td>${esc(x.name)}</td><td>${items(x)}</td><td class="n">${won(x.sum)}원</td><td><select class="in-f" data-o="${x.id}" aria-label="주문 상태">${STEPS.map((s, i) => `<option value="${i}" ${i === x.st ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>` : '<p>아직 주문이 없어요. 상품을 담아 주문해 보면 여기에 나타나요.</p>';
  $('#ap').innerHTML = `<table><thead><tr><th></th><th>상품</th><th>분류</th><th>가격</th><th>재고</th><th>판매</th></tr></thead><tbody>${ps.map(x => `<tr><td>${pic(x)}</td><td><b>${esc(x.n)}</b></td><td>${esc(x.c)}</td><td><input type="number" min="0" step="100" value="${x.p}" data-pp="${esc(x.id)}" aria-label="${esc(x.n)} 가격"></td><td><input type="number" min="0" value="${x.s}" data-ps="${esc(x.id)}" aria-label="${esc(x.n)} 재고"></td><td><label style="margin:0;white-space:nowrap"><input type="checkbox" data-pf="${esc(x.id)}" ${x.off ? '' : 'checked'}>판매 중</label></td></tr>`).join('')}</tbody></table>`;
  const q = store.get('asks', []).filter(x => !x.a);
  $('#aq').innerHTML = q.map(x => `<form class="qa" data-a="${x.id}"><p><b>${esc(x.q)}</b></p><div class="row" style="margin-top:10px"><input aria-label="답변" style="flex:1 1 240px"><button class="btn sm">답변하기</button></div></form>`).join('') || '<p>답변을 기다리는 질문이 없어요.</p>';
  $('#at2').innerHTML = tries().map(x => `<div class="my">${x.d} ${x.t} · ${esc(x.n)}</div>`).join('') || '<p>들어온 예약이 없어요.</p>';
}
enter.admin = () => { drawAdmin(); editor($('#editor')); };
$('[data-view=admin]').addEventListener('change', e => {
  const d = e.target.dataset, v = Math.max(0, Math.floor(+e.target.value || 0));
  if (d.o) { const o = orders(); o.find(x => x.id === d.o).st = v; store.set('orders', o); toast('주문 상태를 바꿨어요.'); }
  else if (d.pp) { setP(d.pp, { p: v }); toast('가격을 저장했어요.'); } else if (d.ps) { setP(d.ps, { s: v }); toast('재고를 저장했어요.'); } else if (d.pf) { setP(d.pf, { off: !e.target.checked }); toast(e.target.checked ? '다시 팔기 시작했어요.' : '판매를 멈췄어요.'); } else return;
  drawAdmin(); drawHero(); drawList(); drawHome();
});
$('#aq').addEventListener('submit', e => { e.preventDefault(); const a = $('input', e.target).value.trim(); if (!a) return; const l = store.get('asks', []); l.find(x => x.id === e.target.dataset.a).a = a; store.set('asks', l); drawAdmin(); drawAsk(); toast('답변을 올렸어요.'); });
$('#pf').onsubmit = e => { e.preventDefault(); const n = $('#pn').value.trim(), p = +$('#pp').value, s = +$('#ps').value; if (!n || !(p > 0) || !(s >= 0)) return toast('이름, 가격, 재고를 모두 적어 주세요.'); const c = $('#pc').value; store.set('padd', [...store.get('padd', []), { id: 'new' + Date.now(), n, c, p, s: Math.floor(s), k: $('#pk').value, d: '', t: c === '펜' ? 'pen' : c === '종이' ? 'book' : undefined }]); e.target.reset(); drawAdmin(); drawHero(); drawList(); toast('상품을 추가했어요.'); };
const drawHome = () => {
  $('#hp').innerHTML = live().filter(x => x.c !== '잉크').slice(0, 6).map(card).join('');
  $('#lns').innerHTML = LINES.map(([n, id, d]) => `<a href="#shop" data-line="${n}"><span class="wash" style="--c:${P(id).k}"></span><b>${t(n)}</b><span>${t(d)}</span><span class="dots">${inks().filter(x => x.l === n).map(x => `<i style="background:${x.k}"></i>`).join('')}</span></a>`).join('');
};
enter.shop = drawList; enter.home = () => { drawHero(); drawHome(); };
onRender(() => { $('#memo').value = memoOwn ?? t(MEMO); drawHero(); drawHome(); drawList(); drawAuth(); drawAsk(); cal.draw(); drawTt(); setCart(cart()); const v = $('[data-view]:not([hidden])')?.dataset.view; if (v === 'product') drawPd(); else if (['cart', 'my', 'checkout'].includes(v)) enter[v](); else if (v === 'done') enter.done(location.hash.slice(3)); });
boot();
