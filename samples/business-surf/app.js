/* 파도결 서프: 강습 목록, 파도 시뮬레이션, 예약 */
const LESSON = [
  { id: 'first', n: '입문 체험', d: '처음 타는 분을 위한 2시간. 모래 위 연습부터 일어서기까지 해요.', h: 2, p: 60000 },
  { id: 'green', n: '초급 정규', d: '일어설 수 있는 분을 위한 3시간. 방향 바꾸기와 파도 고르기를 배워요.', h: 3, p: 90000 },
  { id: 'solo', n: '1:1 집중', d: '강사와 둘이서 2시간. 영상을 찍어 자세를 바로 고쳐요.', h: 2, p: 150000 }
];
const TIMES = ['09:00', '12:00', '15:00'];
const st = { lesson: 'first', date: '', time: '' };
const L = id => LESSON.find(x => x.id === id);
const books = () => store.get('books', []);
/* 남은 자리: 날짜와 시간에서 정해지는 예시 값에서 이 브라우저의 예약 인원을 뺍니다 */
const cap = l => l === 'solo' ? 1 : 8;
function left(l, d, tm) {
  const base = l === 'solo' ? (seed(d + tm + l) % 3 ? 1 : 0) : 8 - seed(d + tm + l) % 9;
  return Math.max(0, base - books().filter(b => b.lesson === l && b.date === d && b.time === tm).reduce((a, b) => a + b.n, 0));
}

const LP = { first: ['first', '보드를 들고 바다로 들어가는 사람들'], green: ['ride', '푸른 파도 면을 타고 내려오는 서퍼'], solo: ['solo', '물보라 속에서 균형을 잡는 서퍼'] };
function drawLessons() {
  $('#ls').innerHTML = LESSON.map(x => `<article><img src="img/${LP[x.id][0]}.webp" alt="${t(LP[x.id][1])}" width="800" height="600"><h2>${t(x.n)}</h2><p>${t(x.d)}</p><div><span class="p">${t('{p}원', { p: won(x.p) })}</span><a class="btn sm" href="#booking" data-l="${x.id}">${t('이 강습 예약하기')}</a></div></article>`).join('');
}
/* 첫 화면: 자리가 남은 가장 가까운 입문 체험 세 번과 강습 사진 */
function drawHome() {
  const out = [], d = new Date();
  for (let i = 1; i < 30 && out.length < 3; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (x.getDay() === 3) continue;
    const k = ymd(x), tm = TIMES.find(q => left('first', k, q) > 0); if (tm) out.push([k, tm, left('first', k, tm)]);
  }
  $('#nx').innerHTML = out.map(([k, tm, n]) => `<a href="#booking" data-day="${k}" data-tm="${tm}"><b>${dateText(k)}</b><span>${tm} · ${t('{n}자리', { n })}</span></a>`).join('');
  $('#hl').innerHTML = LESSON.map(x => `<a href="#booking" data-l="${x.id}"><img src="img/${LP[x.id][0]}.webp" alt="${t(LP[x.id][1])}" width="800" height="1000" loading="lazy"><b>${t(x.n)}</b><span>${t(x.d)}</span><em>${t('{p}원', { p: won(x.p) })}</em></a>`).join('');
}
document.addEventListener('click', e => { const a = e.target.closest('[data-day]'); if (a) { st.lesson = 'first'; st.date = a.dataset.day; st.time = a.dataset.tm; cal.set?.(st.date); drawBook(); } });
document.addEventListener('click', e => { const a = e.target.closest('a[data-l]'); if (a) { st.lesson = a.dataset.l; st.time = ''; drawBook(); } });

function drawBook() {
  $('#bl').innerHTML = LESSON.map(x => `<button type="button" data-v="${x.id}" aria-pressed="${x.id === st.lesson}">${t(x.n)}</button>`).join('');
  $('#bt').innerHTML = st.date ? TIMES.map(x => { const n = left(st.lesson, st.date, x); return `<button type="button" data-v="${x}" aria-pressed="${x === st.time}" ${n ? '' : 'disabled'}>${x} · ${n ? t('{n}자리', { n }) : t('마감')}</button>`; }).join('') : `<p>${t('날짜를 먼저 골라 주세요.')}</p>`;
  const max = st.time ? Math.max(1, left(st.lesson, st.date, st.time)) : cap(st.lesson), cur = Math.min(+$('#bn').value || 1, max);
  $('#bn').innerHTML = Array.from({ length: max }, (_, i) => `<option value="${i + 1}" ${i + 1 === cur ? 'selected' : ''}>${t('{n}명', { n: i + 1 })}</option>`).join('');
  $('#btot').textContent = t('{p}원', { p: won(L(st.lesson).p * cur) });
}
const cal = calendar($('#cal'), { closed: d => d.getDay() === 3, onPick: d => { st.date = d; st.time = ''; drawBook(); } });
$('#bl').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { st.lesson = v; st.time = ''; drawBook(); } };
$('#bt').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) { st.time = v; drawBook(); } };
$('#bn').onchange = drawBook;
$('#bk').onsubmit = e => {
  e.preventDefault();
  const name = $('#bname').value.trim(), pin = $('#bpin').value, n = +$('#bn').value;
  const er = !st.date ? '날짜를 먼저 골라 주세요.' : !st.time ? '시간을 골라 주세요.' : n > left(st.lesson, st.date, st.time) ? '남은 자리보다 인원이 많아요.' : !name ? '이름을 적어 주세요.' : !/^\d{4}$/.test(pin) ? '조회용 숫자 4자리를 적어 주세요.' : '';
  $('#berr').textContent = t(er); if (er) return;
  const b = { id: 'P' + Date.now().toString(36).slice(-5).toUpperCase(), ...st, n, name, pin };
  store.set('books', [...books(), b]);
  $('#bok').hidden = false;
  $('#bok').innerHTML = `<h2>${t('예약을 받았어요')}</h2><p style="margin-top:8px">${t('예약 번호')} <b>${b.id}</b> · ${t(L(b.lesson).n)} · ${dateText(b.date)} ${b.time} · ${t('{n}명', { n })}</p>`;
  $('#bok').focus(); st.time = ''; clearDraft(); $('#bpin').value = ''; drawBook(); drawMine();
};
function drawMine() {
  const b = books();
  $('#mine').innerHTML = b.length ? b.map(x => `<div class="my"><span><b>${t(L(x.lesson).n)}</b> · ${dateText(x.date)} ${x.time} · ${t('{n}명', { n: x.n })} · ${x.id}</span><span class="row"><input aria-label="${t('조회용 숫자 4자리')}" placeholder="${t('숫자 4자리')}" inputmode="numeric" maxlength="4" style="width:130px" id="c-${x.id}"><button type="button" class="btn ln sm" data-c="${x.id}">${t('예약 취소')}</button></span></div>`).join('') : `<p>${t('아직 예약이 없어요. 위에서 날짜를 골라 보세요.')}</p>`;
}
$('#mine').onclick = e => {
  const id = e.target.closest('[data-c]')?.dataset.c; if (!id) return;
  if ($('#c-' + id).value !== books().find(x => x.id === id).pin) return toast('예약할 때 적은 숫자 4자리를 넣어 주세요.');
  store.set('books', books().filter(x => x.id !== id)); $('#bok').hidden = true; drawMine(); drawBook(); toast('예약을 취소했어요.');
};

/* 파도 */
const cv = $('#sea'), cx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)');
let raf = 0, H = .8, W = 4;
function verdict() {
  H = +$('#wh').value; W = +$('#ww').value;
  $('#who').textContent = H.toFixed(1) + ' m'; $('#wwo').textContent = W + ' m/s';
  const v = W > 10 || H > 2.2 ? ['오늘은 쉬는 날', '초보자도 경험자도 위험한 바다예요. 강습을 열지 않고 전액 돌려드려요.', '']
    : H < .5 ? ['잔잔한 바다', '파도가 작아 일어서기 연습에 좋아요. 처음이라면 이런 날이 가장 편해요.', 'first']
    : H <= 1 ? ['처음 타기 좋은 파도', '허리 높이라 넘어져도 부담이 적어요. 입문 체험을 추천해요.', 'first']
    : H <= 1.6 ? ['초급 정규에 맞는 파도', '가슴 높이예요. 혼자 일어설 수 있다면 재미있는 날이에요.', 'green']
    : ['경험자에게 맞는 파도', '키 높이에 가까워요. 1:1 강습으로만 나가요.', 'solo'];
  $('#vt').textContent = t(v[0]); $('#vd').textContent = t(v[1]) + (W > 6 && v[2] ? ' ' + t('바람이 있어 물결이 조금 거칠어요.') : '');
  $('#vb').hidden = !v[2]; $('#vb').dataset.l = v[2];
  if (still.matches) sea(1200);
}
function sea(ms) {
  const r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (!w) return;
  if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  cx.setTransform(r, 0, 0, r, 0, 0);
  const m = h * .2, base = h * .74, T = ms / 1000; /* m: 1미터의 화면 높이 */
  const sky = cx.createLinearGradient(0, 0, 0, base); [[0, '#1f5b73'], [.45, '#7f93a8'], [.75, '#f0a9a0'], [1, '#ffd9a8']].forEach(q => sky.addColorStop(...q)); cx.fillStyle = sky; cx.fillRect(0, 0, w, h);
  const sun = cx.createRadialGradient(w * .8, base - h * .1, 0, w * .8, base - h * .1, h * .6); sun.addColorStop(0, '#fff6dcff'); sun.addColorStop(.08, '#ffeab8e0'); sun.addColorStop(.4, '#ffc99a55'); sun.addColorStop(1, '#ffc99a00'); cx.fillStyle = sun; cx.fillRect(0, 0, w, h);
  /* 1미터마다 긋는 높이 선 */
  const g = base + h * .1; cx.font = '600 14px Pretendard Variable,sans-serif'; cx.lineWidth = 1;
  for (let k = 1; k <= 3; k++) { cx.strokeStyle = '#ffffff66'; cx.setLineDash([2, 7]); cx.beginPath(); cx.moveTo(0, g - k * m); cx.lineTo(w, g - k * m); cx.stroke(); cx.fillStyle = '#fff'; cx.textAlign = 'right'; cx.fillText(k + ' m', w - 18, g - k * m - 7); } cx.setLineDash([]); cx.textAlign = 'left';
  /* 물결: 멀리 다섯 겹, 가까울수록 크고 짙다. 앞쪽 마루가 뾰족하도록 위상을 비튼다 */
  const y = (x, k) => { const L = w * (.075 + k * .022) + 60, p = x / L - T * (1.25 - k * .1) + k * 2.1, s = (Math.sin(p + .55 * Math.sin(p)) + 1) / 2, big = .72 + .28 * Math.sin(x / (w * .31) + k + T * .12); return base + (k - 2) * h * .05 - Math.pow(s, 2.1) * H * m * (.35 + k * .163) * (k === 4 ? 1 : big) + (Math.sin(x / 19 + T * 2.6 + k * 3) + Math.sin(x / 7 - T * 3.4 + k)) * W * .13 * (.4 + k * .15); };
  [['#5b8a94', '#3b7480'], ['#2f7480', '#1c5a68'], ['#1b6470', '#0d4653'], ['#0f5560', '#073641'], ['#0a4752', '#03222a']].forEach(([c1, c2], k) => {
    const top = base + (k - 2) * h * .05 - H * m, gr = cx.createLinearGradient(0, top, 0, h); gr.addColorStop(0, c1); gr.addColorStop(.55, c2); gr.addColorStop(1, c2);
    const path = new Path2D(); path.moveTo(-4, h); for (let x = -4; x <= w + 6; x += 5) path.lineTo(x, y(x, k)); path.lineTo(w + 6, h); cx.fillStyle = gr; cx.fill(path);
    /* 마루의 햇빛과 거품 */
    for (let x = 0; x < w; x += 5) { const a = y(x, k), up = (base + (k - 2) * h * .05 - a) / (H * m + 1), lit = Math.max(0, 1 - Math.abs(x - w * .8) / (w * .4)); if (up > .12) { cx.fillStyle = `rgba(255,${205 + lit * 20 | 0},${175 + lit * 10 | 0},${Math.min(.75, up * (.12 + lit * .55))})`; cx.fillRect(x, a - .5, 6, 1.4 + k * .3); } if (W > 6 && up > .35 + (x * 7 % 13) / 40) { cx.fillStyle = '#ffffffb0'; cx.fillRect(x, a - 1, 4 + W * .4, 1.5 + W * .16); } }
  });
  /* 서퍼 */
  const sx = w * .58, sy = y(sx, 4), a = Math.atan2(y(sx + 14, 4) - y(sx - 14, 4), 28) * .8, u = m * .92, S = (...p) => { cx.beginPath(); cx.moveTo(p[0] * u, p[1] * u); for (let i = 2; i < p.length; i += 4) cx.quadraticCurveTo(p[i] * u, p[i + 1] * u, p[i + 2] * u, p[i + 3] * u); cx.stroke(); };
  cx.save(); cx.translate(sx, sy - 1); cx.rotate(a); cx.lineCap = cx.lineJoin = 'round';
  cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(-u * 1.02, -u * .02); cx.quadraticCurveTo(0, u * .12, u * 1.06, -u * .12); cx.quadraticCurveTo(0, -u * .06, -u * 1.02, -u * .02); cx.fill();
  cx.strokeStyle = cx.fillStyle = '#04181d'; cx.lineWidth = u * .115; S(-.34, -.06, -.36, -.3, -.12, -.44); S(-.12, -.44, .2, -.42, .22, -.08);
  cx.lineWidth = u * .17; S(-.11, -.48, -.06, -.7, .07, -.86); cx.lineWidth = u * .07; S(.04, -.84, -.24, -.84, -.42, -.64); S(.08, -.84, .3, -.72, .52, -.78);
  cx.beginPath(); cx.ellipse(u * .15, -u * 1.05, u * .095, u * .12, .2, 0, 7); cx.fill(); cx.restore();
  /* 키 170cm 사람: 물가에 선 뒷모습 */
  const gx = Math.max(40, w * .07), p = 1.7 * m; cx.save(); cx.translate(gx, g - p); cx.scale(p / 170, p / 170); cx.fillStyle = '#04181d';
  cx.beginPath(); cx.ellipse(0, 12, 9.5, 12, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(-5, 24); cx.quadraticCurveTo(-22, 28, -23, 42); cx.lineTo(-25, 86); cx.lineTo(-19, 86); cx.lineTo(-15, 50); cx.lineTo(-14, 92); cx.lineTo(-13, 170); cx.lineTo(-3, 170); cx.lineTo(0, 102); cx.lineTo(3, 170); cx.lineTo(13, 170); cx.lineTo(14, 92); cx.lineTo(15, 50); cx.lineTo(19, 86); cx.lineTo(25, 86); cx.lineTo(23, 42); cx.quadraticCurveTo(22, 28, 5, 24); cx.fill(); cx.restore();
  cx.fillStyle = '#fff'; cx.fillText('170 cm', gx + p * .2, g - p + 14);
}
function loop(ms) { sea(ms); raf = cv.offsetParent && !still.matches ? requestAnimationFrame(loop) : 0; }
enter.wave = () => { verdict(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
addEventListener('resize', () => { if (cv.offsetParent && still.matches) sea(1200); });
$('#wh').oninput = $('#ww').oninput = verdict;

enter.booking = () => { drawBook(); drawMine(); };
enter.admin = () => {
  const b = books();
  $('#abk').innerHTML = b.length ? `<table><thead><tr><th>번호</th><th>강습</th><th>일시</th><th>이름</th><th class="n">인원</th></tr></thead><tbody>${b.map(x => `<tr><td>${x.id}</td><td>${L(x.lesson).n}</td><td>${x.date} ${x.time}</td><td>${esc(x.name)}</td><td class="n">${x.n}명</td></tr>`).join('')}</tbody></table>` : '<p>아직 들어온 예약이 없어요. 예약 화면에서 하나 잡아 보면 여기에 나타나요.</p>';
  editor($('#editor'));
};
enter.home = drawHome;
onRender(() => { drawHome(); drawLessons(); cal.draw(); drawBook(); drawMine(); verdict(); });
boot();
