(() => {
 const { $, $$, db, el, won, md, dday, pct, stepName, ST } = OAP;
 const id = new URLSearchParams(location.search).get('id'), p = OAP.proj(id), N = db.steps.length;
 $$('.side nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.sec === 'projects'));
 if (!p) { $('#noP').hidden = false; $('#body').hidden = true; return; }
 $('#asCust').href = 'index.html?p=' + p.id; $('#asQuote').href = 'quote.html?p=' + p.id;
 document.title = p.client + ' 프로젝트 관리 | 오안나니 (데모)';
 const num = s => Number(String(s).replace(/[^\d]/g, '')) || 0;
 function draw() {
  const v = pct(p), t = OAP.total(p), pd = OAP.paid(p);
  $('#pjT').textContent = p.client + ' (가상)';
  $('#pjSub').textContent = p.plan + ' · ' + md(p.start) + ' 시작 · 납품 예정 ' + md(p.due) + (p.step < N ? ' (' + dday(p.due) + ')' : '');
  $('#pjPct').textContent = v + '% · ' + stepName(p); $('#pjFill').style.width = v + '%';
  $('#pjSteps').replaceChildren(...db.steps.map((s, i) => { const c = i < p.step ? 'done' : i === p.step ? 'cur' : '';
   return el('li', { class: c }, el('span', { class: 'dot', 'aria-hidden': 'true', text: i < p.step ? '✓' : String(i + 1) }), el('b', { text: s }), el('span', { class: 'chip ' + (c === 'done' ? 'ok' : c === 'cur' ? 'or' : ''), text: c === 'done' ? '완료' : c === 'cur' ? '진행 중' : '예정' })); }));
  $('#stBack').disabled = p.step <= 0; $('#stNext').disabled = p.step >= N;
  $('#stNext').textContent = p.step === N - 1 ? '공개 완료로 표시' : '다음 단계로';
  $('#pjMoney').replaceChildren(...[['계약 금액', won(t)], ['결제 완료', won(pd)], ['미수금', won(t - pd), t - pd > 0]].map(([k, val, hl]) => el('div', { class: hl ? 'hl' : '' }, el('span', { text: k }), el('b', { text: val }))));
  $('#pjPays').replaceChildren(...(p.pays.length ? p.pays.map(([d, a, m]) => el('li', {}, el('span', { text: m }), el('span', { class: 'sub', text: md(d) + ' · ' + won(a) }))) : [el('li', { class: 'empty', text: '입금 기록이 없어요.' })]));
  $('#pjItems').replaceChildren(...p.items.map((it, i) => { const b = el('button', { type: 'button', class: 'btn sm', text: '삭제', 'aria-label': it[0] + ' 삭제', disabled: p.items.length <= 1 });
   b.addEventListener('click', async () => { if (confirm('"' + it[0] + '" 항목을 지울까요?')) { p.items.splice(i, 1); if (!await OAP.save(p.id)) return; draw(); } });
   return el('tr', {}, el('td', { text: it[0] }), el('td', { class: 'n', text: it[2] ? won(it[1] * it[2]) : '포함' }), el('td', {}, b)); }));
  $('#pjLeft').textContent = '남은 수정 ' + p.revLeft + ' / ' + p.revTotal + '회';
  const rq = db.requests.filter(r => r.pid === p.id).sort((a, b) => b.d.localeCompare(a.d));
  $('#pjReqs').replaceChildren(...(rq.length ? rq.map(r => { const s = el('select', { class: 'st', 'aria-label': r.page + ' 요청 상태' }, ...Object.entries(ST).map(([k, v]) => el('option', { value: k, text: v, selected: k === r.st })));
   s.addEventListener('change', async () => { r.st = s.value; if (!await OAP.save(r.pid)) return; draw(); });
   return el('li', {}, el('div', {}, el('b', { text: r.page + ' · ' + md(r.d) }), el('p', { class: 'sub', text: r.text })), s); }) : [el('li', { class: 'empty', text: '수정 요청이 없어요.' })]));
  $('#pjNotes').replaceChildren(...(p.notes.length ? [...p.notes].reverse().map(([d, t]) => el('li', {}, el('span', { text: t }), el('span', { class: 'sub', text: md(d) }))) : [el('li', { class: 'empty', text: '메모가 없어요.' })]));
  $('#pjInfo').replaceChildren(...[['플랜', p.plan], ['페이지', p.pages.join(', ')], ['확정 시안', p.approved || '미확정'], ['도메인', p.domain ? p.domain.name + ' (만료 ' + p.domain.exp + ')' : '없음'], ['유지보수', p.maint ? '계약 중' : '없음']]
   .map(([k, v]) => el('div', {}, el('span', { text: k }), el('b', { text: v, class: 'r' }))));
 }
 $('#stNext').addEventListener('click', async () => { if (p.step < N) { p.step++; if (!await OAP.save(p.id)) return; draw(); OAP.toast('단계를 "' + stepName(p) + '"(으)로 바꿨어요.'); } });
 $('#stBack').addEventListener('click', async () => { if (p.step > 0) { p.step--; if (!await OAP.save(p.id)) return; draw(); OAP.toast('단계를 "' + stepName(p) + '"(으)로 되돌렸어요.'); } });
 $('#payAmt').addEventListener('input', e => { const v = num(e.target.value); e.target.value = v ? v.toLocaleString('ko-KR') : ''; });
 $('#payF').addEventListener('submit', async e => { e.preventDefault(); const a = num($('#payAmt').value);
  if (!a) { $('#payAmt').focus(); return OAP.toast('입금액을 넣어 주세요.'); }
  if (OAP.paid(p) + a > OAP.total(p) && !confirm('계약 금액보다 많아져요. 그래도 기록할까요?')) return;
  p.pays.push([OAP.iso(OAP.today()), a, $('#payMemo').value]); if (!await OAP.save(p.id)) return; e.target.reset(); draw(); OAP.toast(won(a) + ' 입금을 기록했어요.'); });
 $('#itAmt').addEventListener('input', e => { const v = num(e.target.value); e.target.value = v ? v.toLocaleString('ko-KR') : ''; });
 $('#itF').addEventListener('submit', async e => { e.preventDefault(); const n = $('#itName').value.trim(), a = num($('#itAmt').value);
  if (n.length < 2) { $('#itName').focus(); return OAP.toast('항목 이름을 2자 이상 적어 주세요.'); }
  p.items.push([n, 1, a]); if (!await OAP.save(p.id)) return; e.target.reset(); draw(); OAP.toast('견적 항목을 추가했어요.'); });
 $('#ntF').addEventListener('submit', async e => { e.preventDefault(); const t = $('#ntIn').value.trim(); if (!t) return $('#ntIn').focus();
  p.notes.push([OAP.iso(OAP.today()), t]); if (!await OAP.save(p.id)) return; e.target.reset(); draw(); });
 draw();
})();
