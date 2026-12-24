(() => {
 const { $, db, el, won, md, dday, pct, stepName, ST } = OAP;
 const p = OAP.cur;
 const total = OAP.total(p), paid = OAP.paid(p), v = pct(p);
 $('#plan').textContent = p.plan + ' 플랜 · ' + md(p.start) + ' 시작';
 $('#hi').textContent = '안녕하세요, ' + p.client + ' ' + p.who;
 $('#pct').textContent = v + '%';
 $('#pfill').style.width = v + '%';
 $('#pbar').setAttribute('aria-valuenow', v);
 $('#dueTxt').textContent = p.step >= db.steps.length ? '공개 완료' : '납품 예정 ' + md(p.due) + ' (' + dday(p.due) + ')';
 $('#nowTxt').textContent = p.step >= db.steps.length ? '홈페이지가 공개됐어요.' : '지금 단계: ' + stepName(p);
 if (!p.proofs.length) { $('#goProof').textContent = '시안 준비 중'; }
 // 결제 · 수정
 const left = total - paid;
 $('#money').replaceChildren(...[['계약 금액', won(total)], ['결제 완료', won(paid)], ['남은 금액', won(left), left > 0], ['남은 수정 횟수', p.revLeft + '회 / ' + p.revTotal + '회']]
  .map(([k, val, hl]) => el('div', { class: hl ? 'hl' : '' }, el('span', { text: k }), el('b', { text: val }))));
 // 단계
 $('#steps').replaceChildren(...db.steps.map((s, i) => {
  const c = i < p.step ? 'done' : i === p.step ? 'cur' : '';
  return el('li', { class: c }, el('span', { class: 'dot', 'aria-hidden': 'true', text: i < p.step ? '✓' : String(i + 1) }), el('b', { text: s }),
   el('span', { class: 'chip ' + (c === 'done' ? 'ok' : c === 'cur' ? 'or' : ''), text: c === 'done' ? '완료' : c === 'cur' ? '진행 중' : '예정' }));
 }));
 // 요청
 const rq = db.requests.filter(r => r.pid === p.id).sort((a, b) => b.d.localeCompare(a.d));
 $('#reqs').replaceChildren(...(rq.length ? rq.slice(0, 4).map(r => el('li', {}, el('div', {}, el('b', { text: r.page }), el('p', { class: 'sub', text: r.text })),
  el('span', { class: 'chip ' + (r.st === 'done' ? 'ok' : r.st === 'doing' ? 'or' : ''), text: ST[r.st] }))) : [el('li', { class: 'empty', text: '아직 보낸 요청이 없어요.' })]));
 // 소식 (결제 · 시안 · 요청을 날짜순으로)
 const ev = [...p.pays.map(([d, a, m]) => [d, m + ' 입금 확인 (' + won(a) + ')']), ...p.proofs.map(([vv, d, m]) => [d, '시안 ' + vv + ' 공유: ' + m]),
  ...rq.filter(r => r.st === 'done').map(r => [r.d, '수정 완료: ' + r.page])].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5);
 $('#acts').replaceChildren(...(ev.length ? ev.map(([d, t]) => el('li', {}, el('span', { text: t }), el('span', { class: 'sub', text: md(d) }))) : [el('li', { class: 'empty', text: '계약이 시작되면 소식이 여기에 모여요.' })]));
 $('#sms').href = 'sms:01053084833?body=' + encodeURIComponent('[오안나니 문의] ' + p.client + ' 홈페이지 관련 문의드립니다.\n');
})();
