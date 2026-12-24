(() => {
 const { $, el, won, md } = OAP;
 const p = OAP.cur, total = OAP.total(p);
 const start = OAP.date(p.start), valid = new Date(start); valid.setDate(valid.getDate() + 14);
 $('#qNo').textContent = 'OA-' + p.start.replace(/-/g, '') + '-' + p.id.toUpperCase();
 $('#qDate').textContent = md(p.start).replace(/^/, start.getFullYear() + '년 ');
 $('#qValid').textContent = valid.getFullYear() + '년 ' + md(OAP.iso(valid)) + '까지';
 $('#qTo').textContent = p.client + ' (가상) 귀하';
 $('#qRev').textContent = p.revTotal;
 $('#qItems').replaceChildren(...p.items.map(([n, q, u]) => el('tr', {}, el('td', { text: n }), el('td', { class: 'n', text: q }), el('td', { class: 'n', text: u ? won(u) : '포함' }), el('td', { class: 'n', text: u ? won(q * u) : '0원' }))));
 $('#qTotal').textContent = won(total);
 // 50/30/20, 천원 단위 반올림, 잔금이 나머지
 const a = Math.round(total * .5 / 1000) * 1000, b = Math.round(total * .3 / 1000) * 1000, c = total - a - b;
 const paid = OAP.paid(p);
 const rows = [['계약금 50%', '계약 시', a], ['중도금 30%', '디자인 시안 확정 후', b], ['잔금 20%', '최종 검수 후 공개 전', c]];
 let acc = 0;
 $('#qPay').replaceChildren(...rows.map(([n, w, v]) => { acc += v; const done = paid >= acc; return el('tr', {}, el('td', { text: n }), el('td', { text: w }), el('td', { class: 'n', text: won(v) }), el('td', {}, el('span', { class: 'chip ' + (done ? 'ok' : ''), text: done ? '입금 완료' : '예정' }))); }));
 $('#print').addEventListener('click', () => window.print());
 document.title = '견적서 ' + $('#qNo').textContent + ' | 오안나니 (데모)';
})();
