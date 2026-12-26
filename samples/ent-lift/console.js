/* 고객 센터: 권한별 운영 화면. 역할에 따라 볼 수 있는 메뉴와 할 수 있는 일이 다릅니다 */
const ROLE = {
  client: ['고객사 담당자', '우리 건물 승강기 상태와 접수 내역을 봐요. 바꾸는 권한은 없어요.', ['승강기', '접수']],
  tech: ['서비스 기사', '배정된 접수의 단계를 바꾸고 고친 내용을 남겨요.', ['승강기', '접수']],
  hq: ['본사 관리자', '전체 현황, 소식, 홈페이지 문구, 권한과 활동 기록을 관리해요.', ['승강기', '접수', '소식', '문구', '권한', '활동 기록']]
};
let role = '', tab = '승강기', live = 0;
const audits = () => store.get('audit', []);
function audit(who, what) { const n = new Date(); store.set('audit', [{ w: who, a: what, d: `${ymd(n)} ${pad(n.getHours())}:${pad(n.getMinutes())}` }, ...audits()].slice(0, 100)); }
const perms = () => store.get('perm', { tech: true });
const mine = () => role === 'client' ? UNITS.filter(u => u[1] === '한빛마루 아파트') : UNITS;
/* 승강기 상태: 실제로는 외부 관제 API가 들어올 자리. 시간에 따라 바뀌는 예시 값 */
function state(u) { const s = seed(u[0]), k = Math.floor(Date.now() / 3000) + s, open = tks().filter(x => x.e === u[0] && x.st < 3); return { f: 1 + seed('f' + Math.floor(k / 2) * 31 + s) % u[2], mv: k % 3 ? '운행 중' : '문 열림', t: 24 + s % 9 + k % 2, bad: open.length ? 'w' : '' }; }
function gate() {
  $('#cg').hidden = !!role; $('#cm').hidden = !role;
  if (!role) $('#cg').innerHTML = `<h1>고객 센터</h1><p class="lead">역할을 골라 들어가 보세요. 역할마다 보이는 메뉴가 달라요.</p><div class="roles">${Object.entries(ROLE).map(([k, r]) => `<button type="button" data-r="${k}"><b>${r[0]}</b>${r[1]}</button>`).join('')}</div><p class="note">샘플이라 로그인 없이 열려요. 실제 납품에서는 회사 계정으로 로그인하고 서버에서 권한을 확인해요.</p>`;
}
$('#cg').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { role = b.dataset.r; tab = '승강기'; audit(ROLE[role][0], '고객 센터 들어옴'); gate(); drawC(); } };
$('#co').onclick = () => { audit(ROLE[role][0], '고객 센터 나감'); role = ''; clearInterval(live); gate(); };
$('#ct').onclick = e => { const v = e.target.dataset.v; if (v) { tab = v; drawC(); } };
function unitsHtml() {
  const l = mine(), o = tks().filter(k => l.some(u => u[0] === k.e) && k.st < 3);
  return `<div class="kp"><span><b>${l.length}대</b>관리 중</span><span><b>${l.filter(u => !state(u).bad).length}대</b>정상</span><span><b>${o.length}건</b>처리 중인 접수</span></div><div class="scroll"><table><thead><tr><th>승강기</th><th>건물</th><th>상태</th><th class="n">현재 층</th><th>움직임</th><th class="n">기계실</th></tr></thead><tbody>${l.map(u => { const s = state(u); return `<tr><td><b>${u[0]}</b></td><td>${u[1]}</td><td><span class="st ${s.bad}">${s.bad ? '점검 필요' : '정상'}</span></td><td class="n">${s.f}층</td><td>${s.mv}</td><td class="n">${s.t}℃</td></tr>`; }).join('')}</tbody></table></div><p class="note">3초마다 바뀌는 예시 값이에요. 실제로는 관제 API를 연결해요.</p>`;
}
function drawC() {
  clearInterval(live); const r = ROLE[role]; $('#ch').textContent = r[0] + ' 화면';
  $('#ct').innerHTML = r[2].map(x => `<button type="button" data-v="${x}" aria-pressed="${x === tab}">${x}</button>`).join('');
  const b = $('#cb'), can = role === 'hq' || (role === 'tech' && perms().tech); b.onclick = b.onchange = null;
  if (tab === '승강기') { b.innerHTML = unitsHtml(); live = setInterval(() => { if ($('#cb').offsetParent && tab === '승강기') { const x = $('.scroll', b)?.scrollLeft; b.innerHTML = unitsHtml(); $('.scroll', b).scrollLeft = x; } }, 3000); }
  if (tab === '접수') { const l = tks().filter(k => mine().some(u => u[0] === k.e)).reverse(); b.innerHTML = l.length ? `<div class="scroll"><table><thead><tr><th>번호</th><th>승강기</th><th>증상</th><th>내용</th><th>접수일</th><th>단계</th></tr></thead><tbody>${l.map(k => `<tr><td><b>${k.id}</b></td><td>${k.e}<br>${unit(k.e)[1]}</td><td>${k.s}</td><td>${esc(k.x || '-')}</td><td>${k.d}</td><td>${can ? `<select class="in-f" data-k="${k.id}" aria-label="${k.id} 단계">${ST.map((s, i) => `<option value="${i}" ${i === k.st ? 'selected' : ''}>${s}</option>`).join('')}</select>` : ST[k.st]}</td></tr>`).join('')}</tbody></table></div>${can ? '' : '<p class="note">이 역할은 단계를 바꿀 수 없어요.</p>'}` : '<p>접수된 건이 없어요. 홈페이지의 고장 접수에서 한 건 넣어 보세요.</p>'; }
  if (tab === '소식') b.innerHTML = '<h2>소식 올리기</h2><form id="nf"><div class="fd"><label for="nt">제목</label><input id="nt"></div><div class="fd"><label for="nb">내용</label><textarea id="nb"></textarea></div><button class="btn">올리기</button></form>' + store.get('news', []).map(x => `<p style="padding:14px 0;border-bottom:1px solid var(--line)"><b>${esc(x.t)}</b> <button class="btn ln sm" type="button" data-del="${x.id}">삭제</button></p>`).join('');
  if (tab === '문구') { b.innerHTML = '<h2>홈페이지 문구</h2><div id="editor"></div>'; editor($('#editor')); }
  if (tab === '권한') b.innerHTML = `<h2>권한</h2><p style="margin-bottom:14px">서비스 기사가 접수 단계를 직접 바꿀 수 있는지 정해요.</p><label><input type="checkbox" id="pt" ${perms().tech ? 'checked' : ''}>서비스 기사에게 단계 변경 허용</label><div class="scroll" style="margin-top:20px"><table><thead><tr><th>할 수 있는 일</th><th>고객사</th><th>기사</th><th>본사</th></tr></thead><tbody>${[['승강기 상태 보기', '우리 건물', '전체', '전체'], ['접수 단계 바꾸기', '불가', perms().tech ? '가능' : '불가', '가능'], ['소식과 문구 바꾸기', '불가', '불가', '가능'], ['활동 기록 보기', '불가', '불가', '가능']].map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (tab === '활동 기록') b.innerHTML = `<h2>활동 기록</h2>${audits().map(x => `<p style="padding:10px 0;border-bottom:1px solid var(--line)">${x.d} · <b>${esc(x.w)}</b> · ${esc(x.a)}</p>`).join('') || '<p>아직 기록이 없어요.</p>'}`;
}
$('#cb').addEventListener('change', e => {
  const k = e.target.dataset.k; if (k) { const l = tks(), x = l.find(i => i.id === k); audit(ROLE[role][0], `${k} 단계 변경: ${ST[x.st]}에서 ${ST[+e.target.value]}(으)로`); x.st = +e.target.value; store.set('tks', l); toast('단계를 바꿨어요. 고객 화면에도 바로 보여요.'); drawR(); }
  if (e.target.id === 'pt') { store.set('perm', { tech: e.target.checked }); audit(ROLE[role][0], '기사 단계 변경 권한 ' + (e.target.checked ? '허용' : '해제')); drawC(); toast('권한을 바꿨어요.'); }
});
$('#cb').addEventListener('submit', e => { if (e.target.id !== 'nf') return; e.preventDefault(); const a = $('#nt').value.trim(), b = $('#nb').value.trim(); if (!a || !b) return toast('제목과 내용을 모두 적어 주세요.'); store.set('news', [{ id: 'o' + Date.now(), own: 1, d: ymd(new Date()), t: a, b }, ...store.get('news', [])]); audit(ROLE[role][0], '소식 등록: ' + a); drawN(); drawC(); toast('소식을 올렸어요.'); });
$('#cb').addEventListener('click', e => { const d = e.target.dataset.del; if (d) { store.set('news', store.get('news', []).filter(x => x.id !== d)); audit(ROLE[role][0], '소식 삭제'); drawN(); drawC(); toast('소식을 지웠어요.'); } if (e.target.closest('[data-s]')) audit(ROLE[role][0], '홈페이지 문구 변경'); });
enter.console = () => { gate(); if (role) drawC(); };
boot();
