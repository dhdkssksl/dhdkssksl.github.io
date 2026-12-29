(() => {
 const { $, $$, db, el, md, ST } = OAP;
 const p = OAP.cur;
 let pick = p.approved || (p.proofs.length ? p.proofs[p.proofs.length - 1][0] : '');
 function drawVer() {
  $('#ver').replaceChildren(...p.proofs.map(([v, d, m]) => el('button', { type: 'button', 'aria-pressed': String(v === pick), onclick: () => { pick = v; drawVer(); } },
   el('b', { text: v + (v === p.approved ? ' · 확정' : '') }), el('div', { class: 'sub', text: md(d) + ' · ' + m }))));
  $('#apprTxt').textContent = p.approved ? '확정된 시안: ' + p.approved : '아직 확정한 시안이 없어요.';
  $('#approve').disabled = !pick || pick === p.approved;
  $('#approve').textContent = pick && pick === p.approved ? '확정된 버전이에요' : '이 버전으로 확정';
 }
 if (!p.proofs.length) { $('.pv').hidden = true; $('#noProof').hidden = false; }
 else { $('#ifr').src = p.preview; drawVer(); }
 $('#approve').addEventListener('click', async () => {
  if (!confirm(pick + ' 시안으로 확정할까요? 확정 후 큰 디자인 변경은 수정 횟수를 사용해요.')) return;
  p.approved = pick; if (p.step === 1) p.step = 2; // 디자인 시안 → 홈페이지 제작
  if (!await OAP.save(p.id)) return; drawVer(); OAP.toast(pick + ' 시안을 확정했어요. (데모)');
 });
 $$('.seg button').forEach(b => b.addEventListener('click', () => {
  $$('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#frame').classList.toggle('m', b.dataset.w === 'm');
 }));
 // 수정 요청
 p.pages.forEach(pg => $('#rPage').append(el('option', { text: pg, value: pg })));
 const left = () => { $('#left').textContent = '남은 수정 ' + p.revLeft + '회'; $('#rSend').textContent = p.revLeft > 0 ? '요청 보내기' : '추가 수정 견적 요청'; };
 function drawReq() {
  const rq = db.requests.filter(r => r.pid === p.id).sort((a, b) => b.d.localeCompare(a.d));
  $('#reqs').replaceChildren(...(rq.length ? rq.map(r => el('li', {}, el('div', {}, el('b', { text: r.page + ' · ' + md(r.d) }), el('p', { class: 'sub', text: r.text })),
   el('span', { class: 'chip ' + (r.st === 'done' ? 'ok' : r.st === 'doing' ? 'or' : ''), text: ST[r.st] + (r.extra ? ' · 견적 필요' : '') }))) : [el('li', { class: 'empty', text: '아직 보낸 요청이 없어요.' })]));
 }
 $('#rText').addEventListener('input', () => { $('#rCnt').textContent = $('#rText').value.length + ' / 500자'; });
 $('#rf').addEventListener('submit', async e => {
  e.preventDefault();
  const pg = $('#rPage').value, tx = $('#rText').value.trim();
  const a = !!pg, b = tx.length >= 5;
  $('#rPage').closest('.f').classList.toggle('bad', !a); $('#rPageE').hidden = a; $('#rPage').setAttribute('aria-invalid', String(!a));
  $('#rText').closest('.f').classList.toggle('bad', !b); $('#rTextE').hidden = b; $('#rText').setAttribute('aria-invalid', String(!b));
  if (!a) return $('#rPage').focus(); if (!b) return $('#rText').focus();
  const extra = p.revLeft <= 0;
  if (!extra) p.revLeft--;
  db.requests.push({ id: OAP.uid('r'), pid: p.id, d: OAP.iso(OAP.today()), page: pg, text: tx, st: 'wait', extra });
  if (!await OAP.save(p.id)) return; e.target.reset(); $('#rCnt').textContent = '0 / 500자'; left(); drawReq();
  OAP.toast(extra ? '추가 수정 요청을 받았어요. 견적을 먼저 안내드릴게요. (데모)' : '수정 요청을 받았어요. 남은 수정 ' + p.revLeft + '회 (데모)');
 });
 left(); drawReq();
})();
