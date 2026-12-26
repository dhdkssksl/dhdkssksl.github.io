/* 마루리프트: 배차 그림, 대수 계산, 현장 검색, 고장 접수 */
/* ---- 첫 화면 건물: 층을 누르면 도착 예상 시간이 가장 짧은 칸이 갑니다 ---- */
const FN = 16, FH = 40, Y0 = 694, SX = [250, 330, 410], fy = f => Y0 - f * FH;
const CAR = [{ f: 1, q: [] }, { f: 7, q: [] }, { f: 13, q: [] }].map(c => ({ ...c, wait: 0 }));
const slow = matchMedia('(prefers-reduced-motion:reduce)');
let bldRaf = 0, lastT = 0, auto = 0, said = null;
function buildB() {
  let s = `<rect x="30" y="${fy(FN) - 14}" width="500" height="${FN * FH + 14}" fill="#fbfaf8"/>`;
  for (let f = 1; f <= FN; f++) {
    const y = fy(f), win = [108, 158, 480].map((x, i) => `<rect x="${x}" y="${y + 9}" width="36" height="22" fill="${seed('w' + f * 13 + i * 7) % 3 ? '#d9d7d1' : '#f0d08a'}"/>`).join('');
    s += `<g data-ko class="fl" data-f="${f}" tabindex="0" role="button"><rect class="hit" x="30" y="${y}" width="500" height="${FH}" fill="#0000"/>${win}<path d="M30 ${y + FH}h500" stroke="#c9c5bc" stroke-width="1"/><text x="50" y="${y + 27}" font-size="19" font-weight="700" fill="#14161b">${f}</text></g>`;
  }
  s += SX.map((x, i) => `<g pointer-events="none"><rect x="${x - 28}" y="${fy(FN) - 6}" width="56" height="${FN * FH + 6}" fill="#1d2027"/><path id="rope${i}" stroke="#8d8f96" stroke-width="2.5"/><g id="car${i}"><rect x="${x - 22}" y="3" width="44" height="35" fill="#fff"/><rect class="dl" x="${x - 19}" y="6" width="18" height="29" fill="#d9a441"/><rect class="dr" x="${x + 1}" y="6" width="18" height="29" fill="#d9a441"/></g></g>`).join('');
  s += `<path d="M0 694h560v26H0z" fill="#14161b"/><path d="M20 ${fy(FN) - 14}h520v-14H20z" fill="#14161b"/>`;
  $('#bld').innerHTML = s; labels(); drawB();
}
const labels = () => $$('.fl').forEach(g => g.setAttribute('aria-label', t('{n}층에서 부르기', { n: g.dataset.f })));
function drawB() {
  CAR.forEach((c, i) => {
    const y = fy(c.f); $('#car' + i).setAttribute('transform', `translate(0 ${y})`); $('#rope' + i).setAttribute('d', `M${SX[i]} ${fy(FN) - 6}V${y + 4}`);
    const o = c.wait > 0 ? Math.min(1, c.wait * 2, (1.6 - c.wait) * 2) * 15 : 0; $('#car' + i + ' .dl').setAttribute('width', 18 - o); const r = $('#car' + i + ' .dr'); r.setAttribute('width', 18 - o); r.setAttribute('x', SX[i] + 1 + o);
  });
  $$('.fl').forEach(g => g.classList.toggle('on', CAR.some(c => c.q.includes(+g.dataset.f))));
}
function cost(c, f) { let at = c.f, s = c.wait; for (const q of c.q) { s += Math.abs(q - at) / 3 + 1.6; at = q; } return s + Math.abs(f - at) / 3; }
function call(f, byUser) {
  if (CAR.some(c => c.q.includes(f))) return;
  const i = CAR.map((c, i) => [cost(c, f), i]).sort((a, b) => a[0] - b[0])[0][1], s = Math.max(0, Math.round(cost(CAR[i], f)));
  CAR[i].q.push(f);
  if (byUser) { said = [i + 1, f, s]; saying(); auto = 6; if (slow.matches) { CAR[i].f = f; CAR[i].q = []; drawB(); } }
}
const saying = () => { $('#say').textContent = said ? t('{a}호기가 {b}층으로 가요. 약 {c}초 뒤에 도착해요.', { a: said[0], b: said[1], c: said[2] }) : t('아직 부른 층이 없어요. 세 대 중 가장 빨리 갈 수 있는 칸이 움직여요.'); };
function stepB(ms) {
  if (!$('#bld').getClientRects().length || slow.matches) { bldRaf = 0; return; }
  const dt = Math.min(.05, (ms - lastT) / 1000 || 0); lastT = ms;
  auto -= dt; if (auto < 0) { auto = 2.6; call(1 + Math.floor(Math.random() * FN)); }
  for (const c of CAR) { if (c.wait > 0) { c.wait -= dt; continue; } if (!c.q.length) continue; const d = c.q[0] - c.f; if (Math.abs(d) <= dt * 3) { c.f = c.q.shift(); c.wait = 1.6; } else c.f += Math.sign(d) * dt * 3; }
  drawB(); bldRaf = requestAnimationFrame(stepB);
}
$('#bld').onclick = e => { const g = e.target.closest('.fl'); if (g) call(+g.dataset.f, true); };
$('#bld').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const g = e.target.closest('.fl'); if (g) call(+g.dataset.f, true); } };
/* 화면 오른쪽 승강로: 읽은 만큼 칸이 내려갑니다 */
addEventListener('scroll', () => { const d = document.documentElement, m = d.scrollHeight - innerHeight; $('.shaft').style.setProperty('--y', m > 0 ? scrollY / m : 0); }, { passive: true });
enter.home = () => { if (!bldRaf) bldRaf = requestAnimationFrame(stepB); };

/* ---- 제품 ---- */
const CAB = { E1: '흰 벽 로비에 나란히 있는 승강기 두 대', O3: '스테인리스와 나무로 마감한 승강기 내부', H5: '문이 넓은 승강기가 있는 콘크리트 로비', F7: '노란 문을 단 승강기' };
const cab = m => `<img src="img/${m.id.toLowerCase()}.webp" alt="${t(CAB[m.id])}" width="1500" height="1050">`;
function drawPl() { $('#pl').innerHTML = MODEL.map(m => `<article class="pd">${cab(m)}<div><h2><small>${m.id} · ${t(m.u)}</small>${t(m.n)}</h2><p style="margin-top:8px">${t(m.d)}</p></div><dl><div><dt>${t('맞는 높이')}</dt><dd>${t(m.f)}</dd></div><div><dt>${t('속도')}</dt><dd>${m.v}</dd></div><div><dt>${t('정원')}</dt><dd>${t(m.p)}</dd></div></dl></article>`).join(''); }

/* ---- 대수 계산: RTT = 2·H·tv + (S+1)·ts + 2·P·tp ---- */
const USE = { '아파트': [.06, 13, 'E1', 60], '오피스': [.12, 17, 'O3', 32], '병원': [.1, 20, 'H5', 45] }; /* 5분 수송률, 정원, 모델, 목표 간격(초) */
let use = '오피스';
function plan(u, F, pop) {
  const [pct, cap, model, goal] = USE[u], N = F - 1, P = cap * .8, v = F <= 10 ? 1 : F <= 20 ? 1.75 : F <= 30 ? 2.5 : F <= 45 ? 4 : 6;
  let H = N; for (let i = 1; i < N; i++) H -= Math.pow(i / N, P);
  const S = N * (1 - Math.pow(1 - 1 / N, P)), rtt = 2 * H * 3 / v + (S + 1) * (v / .9 + 4.5) + 2 * P * 1.1;
  const n = Math.max(1, Math.ceil(pop * pct * rtt / (300 * P)), Math.ceil(rtt / goal));
  return { n, v: Math.round(v * 60), cap, model, gap: Math.round(rtt / n), can: Math.round(300 * P * n / rtt), need: Math.ceil(pop * pct) };
}
function drawPlan() {
  $('#pu').innerHTML = Object.keys(USE).map(x => `<button type="button" data-v="${x}" aria-pressed="${x === use}">${t(x)}</button>`).join('');
  const F = +$('#pf').value, p = +$('#pp').value, r = plan(use, F, p), m = MODEL.find(x => x.id === r.model);
  $('#pfo').textContent = t('{n}층', { n: F }); $('#ppo').textContent = t('{n}명', { n: won(p) });
  $('#pr').innerHTML = `<p><b>${t('추천 대수')}</b></p><p class="n">${t('{n}대', { n: r.n })}</p><div class="cars" aria-hidden="true">${'<i></i>'.repeat(Math.min(r.n, 40))}</div><dl class="kv"><div><dt>${t('모델')}</dt><dd>${t(m.n)} ${m.id}</dd></div><div><dt>${t('속도와 정원')}</dt><dd>${r.v} m/min · ${t('{n}명', { n: r.cap })}</dd></div><div><dt>${t('평균 도착 간격')}</dt><dd>${t('{n}초', { n: r.gap })}</dd></div><div><dt>${t('붐비는 5분에 옮기는 사람')}</dt><dd>${t('{a}명 (필요 {b}명)', { a: r.can, b: r.need })}</dd></div></dl>${r.n > 8 ? `<p style="margin-top:14px">${t('여덟 대가 넘으면 저층과 고층을 나눠 운행하는 방식을 함께 검토해요.')}</p>` : ''}`;
}
$('#pu').onclick = e => { const v = e.target.dataset.v; if (v) { use = v; drawPlan(); } }; $('#pf').oninput = $('#pp').oninput = drawPlan;

/* ---- 설치 현장 ---- */
function drawSel() { for (const [id, i, all] of [['#jr', 1, '모든 지역'], ['#ju', 2, '모든 용도']]) { const v = $(id).value; $(id).innerHTML = `<option value="">${t(all)}</option>` + [...new Set(SITES.map(s => s[i]))].map(x => `<option value="${x}">${t(x)}</option>`).join(''); $(id).value = v; } }
function drawJ() {
  const q = $('#jq').value.trim().toLowerCase(), r = $('#jr').value, u = $('#ju').value, l = SITES.filter(s => (s[0] + t(s[0])).toLowerCase().includes(q) && (!r || s[1] === r) && (!u || s[2] === u));
  $('#jn').textContent = t('{a}곳, {b}대', { a: l.length, b: l.reduce((a, s) => a + s[5], 0) });
  $('#jb').innerHTML = l.map(s => `<tr><td>${t(s[0])}</td><td>${t(s[1])}</td><td>${t(s[2])}</td><td class="n">${s[3]}</td><td>${t(MODEL.find(m => m.id === s[4]).n)} ${s[4]}</td><td class="n">${s[5]}</td><td class="n">${s[6]}</td></tr>`).join('') || `<tr><td colspan="7">${t('조건에 맞는 현장이 없어요. 지역이나 용도를 바꿔 보세요.')}</td></tr>`;
}
$('#jq').oninput = $('#jr').onchange = $('#ju').onchange = drawJ;

/* ---- 고장 접수 ---- */
const ST = ['접수', '배정', '출동', '완료'], SYM = ['문이 안 닫혀요', '버튼이 안 눌려요', '소리가 나요', '멈췄어요'];
const TK0 = [{ id: 'ML-1001', e: '3302-004', s: '소리가 나요', d: '2026-12-24', st: 3, x: '도어 롤러 교체' }, { id: 'ML-1002', e: '1180-021', s: '버튼이 안 눌려요', d: '2026-12-26', st: 1, x: '' }];
const tks = () => store.get('tks', TK0), unit = id => UNITS.find(u => u[0] === id);
let sym = '';
function drawS() {
  const v = $('#se').value; $('#se').innerHTML = UNITS.map(u => `<option value="${u[0]}">${u[0]} · ${t(u[1])}</option>`).join(''); if (v) $('#se').value = v;
  $('#ss').innerHTML = SYM.map(x => `<button type="button" data-v="${x}" aria-pressed="${x === sym}">${t(x)}</button>`).join('');
}
function drawR() {
  const id = $('#sn').value.trim().toUpperCase(); if (!id) { $('#sr').innerHTML = `<p class="note">${t('예시 번호 ML-1001, ML-1002로도 확인해 볼 수 있어요.')}</p>`; return; }
  const k = tks().find(x => x.id === id);
  $('#sr').innerHTML = k ? `<h3 style="margin-top:26px">${k.id} · ${t(unit(k.e)[1])}</h3><p>${k.e} · ${t(k.s)} · ${k.d.replace(/-/g, '.')}</p><div class="stp">${ST.map((s, i) => `<span class="${i <= k.st ? 'on' : ''}">${t(s)}</span>`).join('')}</div>` : `<p style="margin-top:20px">${t('이 번호로 접수된 건이 없어요. ML-로 시작하는 번호를 확인해 주세요.')}</p>`;
}
$('#ss').onclick = e => { const v = e.target.dataset.v; if (v) { sym = v; drawS(); } };
$('#sq').onsubmit = e => { e.preventDefault(); drawR(); };
$('#sf').onsubmit = e => {
  e.preventDefault(); const p = $('#sp').value.trim(), er = !sym ? '증상을 골라 주세요.' : !/^[\d-]{9,14}$/.test(p) ? '연락받을 번호를 숫자로 적어 주세요.' : '';
  $('#serr').textContent = t(er); if (er) return;
  const id = 'ML-' + (1001 + tks().length); store.set('tks', [...tks(), { id, e: $('#se').value, s: sym, d: ymd(new Date()), st: 0, x: $('#sd').value.trim(), p }]);
  if (typeof audit === 'function') audit('홈페이지', id + ' 고장 접수');
  sym = ''; clearDraft(); drawS(); $('#sn').value = id; drawR(); toast('접수했어요. 번호로 상태를 확인할 수 있어요.');
};

/* ---- 소식과 채용 ---- */
const news = () => [...store.get('news', []), ...NEWS0];
function drawN() {
  const f = (x, k) => x.own ? esc(x[k]) : t(x[k]), a = x => x.own ? ' data-ko' : '';
  $('#nl').innerHTML = news().map((x, i) => `<details class="nt" ${i ? '' : 'open'}><summary><b${a(x)}>${f(x, 't')}</b><span>${x.d.replace(/-/g, '.')}</span></summary><p${a(x)}>${f(x, 'b')}</p></details>`).join('');
  $('#hn').innerHTML = news().slice(0, 3).map(x => `<li><a href="#news"><b${a(x)}>${f(x, 't')}</b><span>${x.d.slice(5).replace('-', '.')}</span></a></li>`).join('');
  $('#hj').innerHTML = JOBS.map(j => `<li><a href="#careers"><b>${t(j[0])}</b><span>${t(j[1])}</span></a></li>`).join('');
  $('#cl').innerHTML = JOBS.map((j, i) => `<details class="jb" ${i ? '' : 'open'}><summary><b>${t(j[0])}</b><span>${t(j[1])}</span></summary><p>${t(j[2])}</p></details>`).join('') + `<p class="note">${t('지원은 careers@example.com으로 받아요. 샘플용 주소예요.')}</p>`;
}
buildB(); if (slow.matches) CAR[1].f = 7;
onRender(() => { labels(); saying(); drawPl(); drawPlan(); drawSel(); drawJ(); drawS(); drawR(); drawN(); });
