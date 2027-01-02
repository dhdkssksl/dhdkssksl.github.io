/* 파도결 서프: 강습 목록, 파도 읽기, 예약 */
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

/* 파도 읽기: 그림은 wave.js(이 화면을 열 때만 받음), 판단과 글자는 여기 */
const sea = { ready: false, on: 0, pick: 0 };
const NAMES = [
  ['어깨', '아직 부서지지 않은 옆부분이에요. 서퍼는 늘 이쪽을 향해 달려요.', -.74, .12],
  ['앞면', '보드가 미끄러지는 비탈이에요. 매끈할수록 타기 쉬워요.', -.44, .62],
  ['마루', '가장 먼저 부서지는 꼭대기예요. 여기 너무 가까우면 파도와 함께 떨어져요.', .1, 0],
  ['거품', '이미 부서진 물이에요. 입문 체험은 해변 가까이 온 작은 거품에서 시작해요.', .44, .5]
];
function verdict() {
  const H = +$('#wh').value, W = +$('#ww').value, on = sea.on, rest = W > 10 || H > 2.2;
  $('#who').textContent = H.toFixed(1) + ' m'; $('#wwo').textContent = W + ' m/s';
  $$('.wavep input[type=range]').forEach(r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%'));
  const v = rest ? ['오늘은 쉬는 날', '초보자도 경험자도 위험한 바다예요. 강습을 열지 않고 전액 돌려드려요.', '']
    : H < .5 ? ['잔잔한 바다', '파도가 작아 일어서기 연습에 좋아요. 처음이라면 이런 날이 가장 편해요.', 'first']
    : H <= 1 ? ['처음 타기 좋은 파도', '허리 높이라 넘어져도 부담이 적어요. 입문 체험을 추천해요.', 'first']
    : H <= 1.6 ? ['초급 정규에 맞는 파도', '가슴 높이예요. 혼자 일어설 수 있다면 재미있는 날이에요.', 'green']
    : ['경험자에게 맞는 파도', '키 높이에 가까워요. 1:1 강습으로만 나가요.', 'solo'];
  const wind = rest || W < 3 ? '' : on ? (W > 6 ? '바람이 있어 물결이 조금 거칠어요.' : '') : W > 6 ? '먼바다로 밀리기 쉬운 바람이라 해변 가까이에서만 타요.' : '바람이 파도 앞면을 매끈하게 다듬어 줘요.';
  $('#vt').textContent = t(v[0]); $('#vd').textContent = t(v[1]) + (wind ? ' ' + t(wind) : '');
  $('#vb').hidden = !v[2]; $('#vb').dataset.l = v[2];
  const say = { first: H > 1 ? '파도가 커요' : '', green: H < .5 ? '파도가 작아요' : H > 1.6 ? '파도가 커요' : '', solo: '' };
  $('#fit').innerHTML = LESSON.map(x => { const no = rest ? '쉬어요' : say[x.id]; return `<li class="${no ? 'no' : ''}"><b>${t(x.n)}</b><span>${t(no || '탈 수 있어요')}</span></li>`; }).join('');
  $('#tn').textContent = H.toFixed(1) + ' m';
  $('#tb').textContent = t(H <= .3 ? '발목 높이' : H <= .6 ? '무릎 높이' : H <= 1 ? '허리 높이' : H <= 1.6 ? '가슴 높이' : H <= 2 ? '머리 높이' : '머리 위');
  $('#nm').textContent = t(sea.pick ? '이름 닫기' : '파도 이름 보기'); $('#nm').setAttribute('aria-pressed', !!sea.pick);
  $('#nt').hidden = !sea.pick; if (sea.pick) $('#nt').textContent = t(NAMES[sea.pick - 1][1]);
  $('#pins').innerHTML = NAMES.map((n, i) => `<button type="button" data-i="${i + 1}" aria-pressed="${sea.pick === i + 1}">${t(n[0])}</button>`).join('');
  if (sea.ready) Wave.set({ H, W, On: on, G: Math.min(1, Math.max(0, (W - 6) / 5, (H - 1.7) / .6)) ** 1.5, K: rest ? 0 : 1 });
}
/* 파도를 그릴 때마다 높이 표시와 이름표를 제자리에 맞춥니다 */
function place() {
  const w = cv.clientWidth, h = cv.clientHeight, at = (el, p, dy = 0) => { const q = Wave.project(p); el.style.transform = `translate(${q[0] * w}px,${q[1] * h + dy}px)`; return q; };
  const a = Wave.shape(-.3 * Wave.span, 0), el = $('#tall'), q = at(el, a), b = Wave.project([a[0], a[1] - Wave.cur.H, a[2]]);
  el.style.setProperty('--h', Math.max(4, (b[1] - q[1]) * h) + 'px'); el.hidden = !!sea.pick;
  $('#pins').hidden = !sea.pick;
  if (sea.pick) $$('#pins button').forEach((x, i) => { /* 화면 밖으로 나가지 않게 */
    const p = Wave.project(Wave.shape(NAMES[i][2] * Wave.span, NAMES[i][3])), bw = x.offsetWidth;
    x.style.transform = `translate(${Math.min(w - bw - 8, Math.max(8, p[0] * w - bw / 2))}px,${Math.min(h - 130, p[1] * h - 22)}px)`;
  });
}
const cv = $('#sea');
let seaLoad;
function openSea() {
  return seaLoad ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'wave.js?v=20270102'; s.onload = ok; s.onerror = no; document.head.append(s); })
    .then(() => Wave.init(cv, place)).then(() => {
      sea.ready = true; $('#stage').classList.add('live'); verdict();
      new IntersectionObserver(([e]) => e.isIntersecting ? Wave.start() : Wave.stop()).observe(cv);
      addEventListener('resize', () => { if (cv.offsetParent && !Wave.moving) Wave.start(); });
    }).catch(() => { $('#stage').classList.add('flat'); }); /* 입체 화면을 못 쓰는 기기: 사진과 판단만 */
}
enter.wave = () => { verdict(); openSea(); };
$('#wh').oninput = $('#ww').oninput = verdict;
$('.dir').onclick = e => { const b = e.target.closest('button'); if (!b) return; sea.on = +b.dataset.on; $$('.dir button').forEach(x => x.setAttribute('aria-pressed', x === b)); verdict(); };
const pickName = n => { sea.pick = n; verdict(); if (sea.ready) place(); };
$('#nm').onclick = () => pickName(sea.pick ? 0 : 2);
$('#pins').onclick = e => { const i = e.target.closest('button')?.dataset.i; if (i) { pickName(+i); $(`#pins [data-i="${i}"]`).focus(); } };

enter.booking = () => { drawBook(); drawMine(); };
enter.admin = () => {
  const b = books();
  $('#abk').innerHTML = b.length ? `<table><thead><tr><th>번호</th><th>강습</th><th>일시</th><th>이름</th><th class="n">인원</th></tr></thead><tbody>${b.map(x => `<tr><td>${x.id}</td><td>${L(x.lesson).n}</td><td>${x.date} ${x.time}</td><td>${esc(x.name)}</td><td class="n">${x.n}명</td></tr>`).join('')}</tbody></table>` : '<p>아직 들어온 예약이 없어요. 예약 화면에서 하나 잡아 보면 여기에 나타나요.</p>';
  editor($('#editor'));
};
enter.home = drawHome;
onRender(() => { drawHome(); drawLessons(); cal.draw(); drawBook(); drawMine(); verdict(); });
boot();
