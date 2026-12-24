(() => {
 const { $, $$, db, el, won, md, dday, days, pct, stepName, ST, proj } = OAP;
 const T = OAP.today(), N = db.steps.length;
 $('#today').textContent = T.getFullYear() + '년 ' + md(OAP.iso(T)) + ' 기준 · 가상 데이터';
 const sectionLink = (id) => { $$('.side nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.sec === id)); };
 $$('.side nav a').forEach(a => a.addEventListener('click', () => sectionLink(a.dataset.sec)));
 sectionLink((location.hash || '#dash').slice(1));
 const nextBill = p => { const t = OAP.total(p), pd = OAP.paid(p); const a = Math.round(t * .5 / 1000) * 1000, b = Math.round(t * .3 / 1000) * 1000;
  return pd < a ? ['계약금', a - pd] : pd < a + b ? ['중도금 (시안 확정 후)', a + b - pd] : pd < t ? ['잔금 (공개 전)', t - pd] : ['-', 0]; };
 function draw() {
  const run = db.projects.filter(p => p.step < N), wait = db.requests.filter(r => r.st !== 'done'), open = db.outages.filter(o => o.st === 'open');
  const total = db.projects.reduce((s, p) => s + OAP.total(p), 0), paid = db.projects.reduce((s, p) => s + OAP.paid(p), 0);
  const month = OAP.iso(T).slice(0, 7), mPaid = db.projects.flatMap(p => p.pays).filter(x => x[0].startsWith(month)).reduce((s, x) => s + x[1], 0);
  $('#nP').textContent = run.length; $('#nR').textContent = wait.length; $('#nO').textContent = open.length || '';
  $('#kpi').replaceChildren(...[['제작 중 프로젝트', run.length + '건'], ['이번 달 입금', won(mPaid)], ['처리할 수정 요청', wait.length + '건', wait.length], ['열린 장애', open.length + '건', open.length]]
   .map(([k, v, hot]) => el('div', { class: 'card' + (hot ? ' or' : '') }, el('span', { class: 'sub', text: k }), el('b', { text: v }))));
  // 프로젝트 표
  const f = $('#fSt').value, q = $('#fQ').value.trim();
  const L = db.projects.filter(p => (!f || (f === 'run' ? p.step < N : p.step >= N)) && (!q || p.client.includes(q)));
  $('#pjRows').replaceChildren(...L.map(p => { const v = pct(p), late = p.step < N && days(p.due) < 0;
   return el('tr', {}, el('td', {}, el('b', { text: p.client }), el('div', { class: 'sub', text: '가상 고객' })), el('td', { text: p.plan }),
    el('td', {}, el('span', { class: 'mini', 'aria-hidden': 'true' }, el('i', { width: v + '%' })), el('b', { text: v + '% ' }), el('span', { class: 'sub', text: stepName(p) })),
    el('td', {}, p.step >= N ? el('span', { class: 'chip ok', text: '공개 완료' }) : el('span', { class: 'chip ' + (late ? 'bad' : days(p.due) <= 7 ? 'warn' : ''), text: md(p.due) + ' · ' + dday(p.due) })),
    el('td', { text: p.revLeft + ' / ' + p.revTotal + '회' }), el('td', {}, el('a', { class: 'btn sm', href: 'project.html?id=' + p.id, text: '관리' }))); }));
  $('#pjEmpty').hidden = L.length > 0;
  // 매출
  $('#mKpi').replaceChildren(...[['총 계약 금액', won(total)], ['입금 완료', won(paid)], ['미수금', won(total - paid), true]].map(([k, v, hot]) => el('div', { class: 'card' + (hot ? ' or' : '') }, el('span', { class: 'sub', text: k }), el('b', { text: v }))));
  $('#mRows').replaceChildren(...db.projects.map(p => { const t = OAP.total(p), pd = OAP.paid(p), nb = nextBill(p);
   return el('tr', {}, el('td', { text: p.client }), el('td', { text: won(t) }), el('td', { text: won(pd) }), el('td', {}, el('b', { text: won(t - pd) })), el('td', { text: nb[1] ? nb[0] + ' ' + won(nb[1]) : '완납' })); }));
  // 요청
  const R = [...db.requests].sort((a, b) => (a.st === 'done') - (b.st === 'done') || b.d.localeCompare(a.d));
  $('#rRows').replaceChildren(...R.map(r => { const s = el('select', { class: 'st', 'aria-label': (proj(r.pid)?.client || '') + ' 요청 상태' }, ...Object.entries(ST).map(([k, v]) => el('option', { value: k, text: v, selected: k === r.st })));
   s.addEventListener('change', () => { r.st = s.value; OAP.save(); draw(); OAP.toast('요청 상태를 "' + ST[r.st] + '"(으)로 바꿨어요.'); });
   return el('tr', {}, el('td', { text: md(r.d) }), el('td', {}, el('b', { text: proj(r.pid)?.client || '-' }), el('div', { class: 'sub', text: r.page })), el('td', { text: r.text + (r.extra ? ' (추가 수정 · 견적 필요)' : '') }), el('td', {}, s)); }));
  // 문서
  $('#dRows').replaceChildren(...db.projects.map(p => el('tr', {}, el('td', { text: p.client }), el('td', {}, el('a', { href: 'quote.html?p=' + p.id, text: '견적서 보기 · PDF' })),
   el('td', {}, el('span', { class: 'chip ' + (p.pays.length ? 'ok' : 'warn'), text: p.pays.length ? '계약 완료 (계약금 입금)' : '계약 대기' })), el('td', { text: won(OAP.total(p)) }))));
  // 도메인
  const DM = db.projects.filter(p => p.domain).sort((a, b) => a.domain.exp.localeCompare(b.domain.exp));
  $('#dmRows').replaceChildren(...DM.map(p => { const n = days(p.domain.exp);
   return el('tr', {}, el('td', { text: p.domain.name }), el('td', { text: p.client }), el('td', { text: p.domain.exp }), el('td', {}, el('span', { class: 'chip ' + (n < 0 ? 'bad' : n <= 30 ? 'bad' : n <= 60 ? 'warn' : 'ok'), text: dday(p.domain.exp) + (n <= 30 ? ' · 갱신 안내 필요' : '') }))); }));
  // 유지보수
  const H = { ok: ['정상', 'ok'], warn: ['확인 필요', 'warn'], none: ['미공개', ''] };
  $('#mtCards').replaceChildren(...db.projects.filter(p => p.maint).map(p => el('div', { class: 'card' }, el('div', { class: 'row sp' }, el('b', { text: p.client }), el('span', { class: 'chip ' + H[p.health][1], text: H[p.health][0] })),
   el('p', { class: 'sub', text: p.plan + ' · 월 유지보수 (예시)' }), el('p', { class: 'sub', text: p.domain ? '도메인 만료 ' + dday(p.domain.exp) : '도메인 없음' }))));
  // 장애
  $('#oRows').replaceChildren(...db.outages.map(o => { const b = el('button', { type: 'button', class: 'btn sm', text: o.st === 'open' ? '해결로 표시' : '다시 열기' });
   b.addEventListener('click', () => { o.st = o.st === 'open' ? 'done' : 'open'; const p = proj(o.pid); if (p && p.maint) p.health = db.outages.some(x => x.pid === p.id && x.st === 'open') ? 'warn' : 'ok'; OAP.save(); draw(); });
   return el('tr', {}, el('td', { text: md(o.d) }), el('td', { text: proj(o.pid)?.client || '-' }), el('td', { text: o.t }), el('td', {}, el('div', { class: 'row' }, el('span', { class: 'chip ' + (o.st === 'open' ? 'bad' : 'ok'), text: o.st === 'open' ? '처리 중' : '해결' }), b))); }));
  drawCal();
 }
 // 달력
 let view = new Date(T.getFullYear(), T.getMonth(), 1);
 function drawCal() {
  const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate(), f = new Date(y, m, 1).getDay();
  $('#cTitle').textContent = y + '년 ' + (m + 1) + '월';
  const ev = [...db.events, ...db.projects.filter(p => p.domain).map(p => ({ d: p.domain.exp, pid: p.id, t: '도메인 만료' }))];
  const cells = ['일', '월', '화', '수', '목', '금', '토'].map(d => el('div', { class: 'w', text: d, 'aria-hidden': 'true' }));
  for (let i = 0; i < f; i++) cells.push(el('div', { class: 'd x', 'aria-hidden': 'true' }));
  for (let d = 1; d <= n; d++) { const k = OAP.iso(new Date(y, m, d)), E = ev.filter(e => e.d === k);
   cells.push(el('div', { class: 'd' + (k === OAP.iso(T) ? ' t' : '') }, el('b', { text: d }), el('span', { class: 'sr', text: (m + 1) + '월 ' + d + '일' + (E.length ? '' : ' 일정 없음') }), ...E.map(e => el('span', { text: (proj(e.pid)?.client || '') + ' · ' + e.t })))); }
  $('#cGrid').replaceChildren(...cells);
 }
 $('#cPrev').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
 $('#cNext').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
 $('#fSt').addEventListener('change', draw); $('#fQ').addEventListener('input', draw);
 draw();
})();
