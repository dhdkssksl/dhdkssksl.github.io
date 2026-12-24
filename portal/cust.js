/* 고객 화면 공통: 데모 고객 선택 · 메뉴 링크에 프로젝트 번호 유지 (개인정보는 주소에 넣지 않음) */
(() => {
 const { $, $$, db, el } = OAP;
 const q = new URLSearchParams(location.search).get('p');
 const pid = db.projects.some(p => p.id === q) ? q : 'p1';
 OAP.pid = pid; OAP.cur = OAP.proj(pid);
 const sel = $('#pickP');
 db.projects.forEach(p => sel.append(el('option', { value: p.id, text: p.client + ' (가상)', selected: p.id === pid })));
 sel.addEventListener('change', () => { const u = new URL(location.href); u.searchParams.set('p', sel.value); location.href = u.pathname.split('/').pop() + u.search + u.hash; });
 const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
 $$('a[href$=".html"], a[href*=".html#"]').forEach(a => {
  const h = a.getAttribute('href'); if (/^(index|proof|quote)\.html/.test(h)) { const [f, hash] = h.split('#'); a.href = f + '?p=' + pid + (hash ? '#' + hash : ''); }
 });
 $$('[data-nav]').forEach(a => { if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); });
})();
