/* 반달고개 천문대: 하늘 계산, 예약, 회원, 일지, 소식 */
const R = Math.PI / 180, LAT = 37.6, LON = 128.4;
const kst = ms => new Date(ms + 9 * 36e5); /* getUTC*로 읽으면 한국시간 */
const hm = ms => { const d = kst(ms); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
const D2000 = ms => ms / 864e5 - 10957.5;
/* 관측 밤의 기준: 오늘 한국시간 18시 (새벽 6시 전이면 어제 밤) */
function night(d) {
  if (d) return Date.UTC(...d.split('-').map((x, i) => +x - (i === 1)), 9);
  const k = kst(Date.now()), back = k.getUTCHours() < 6 ? 1 : 0;
  return Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - back, 9);
}
function altaz(ra, dec, ms) {
  const lst = (280.46061837 + 360.98564736629 * D2000(ms) + LON) % 360, H = (lst - ra * 15) * R, d = dec * R, p = LAT * R;
  const alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H));
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H));
  return [alt / R, (az / R + 360) % 360];
}
function ecl(lon, lat) {
  const e = 23.439 * R, l = lon * R, b = lat * R;
  return [((Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / R + 360) % 360) / 15, Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / R];
}
function sunLon(ms) { const n = D2000(ms), g = (357.528 + .9856003 * n) * R; return 280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g); }
function moon(ms) {
  const n = D2000(ms), M = (134.963 + 13.064993 * n) * R, F = (93.272 + 13.22935 * n) * R, l = 218.316 + 13.176396 * n + 6.289 * Math.sin(M), el = ((l - sunLon(ms)) % 360 + 360) % 360;
  return { pos: ecl(l, 5.128 * Math.sin(F)), el, lit: (1 - Math.cos(el * R)) / 2 };
}
function crossing(fn, from, to, target) { for (let m = from; m < to; m += 3e5) if ((fn(m) - target) * (fn(m + 3e5) - target) <= 0) return m; return null; }
const sunAlt = ms => altaz(...ecl(sunLon(ms), 0), ms)[0], moonAlt = ms => altaz(...moon(ms).pos, ms)[0];
const phase = el => ['그믐 무렵', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달'][Math.floor(((el + 22.5) % 360) / 45)];
function moonSvg(el) {
  const a = el % 360, k = Math.cos(a * R), r = 40, wax = a < 180, rx = Math.abs(k) * r;
  /* 밝은 반원 + 명암 경계 타원 */
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="#2c3835"/><path d="M50 10A40 40 0 0 ${wax ? 1 : 0} 50 90A${rx} 40 0 0 ${wax === (k > 0) ? 0 : 1} 50 10Z" fill="var(--pri)"/></svg>`;
}

/* ---- 별자리 지도 ---- */
const cv = $('#cv'), c = cv.getContext('2d'); let dir = 128, spots = [], pickd = null;
const DIRS = [['동', 90], ['남', 180], ['서', 270], ['북', 0]];
const faint = Array.from({ length: 1500 }, (_, i) => { const a = seed('a' + i * 7919) % 1e4 / 1e4, b = seed('q' + i * 104729) % 1e4 / 1e4; return [a * 24, Math.asin(b * 2 - 1) / R, 3.9 + (i % 9) / 5]; });
/* 밝은 별의 실제 색조 */
const HUE = { bet: '#ffb27a', ald: '#ffbe8a', pol: '#ffd9a8', cap: '#fff0c8', rig: '#bcd0ff', sir: '#d5e2ff', arc: '#ffc48a', ant: '#ff9d72' };
const T = () => night() + +$('#tm').value * 3e5;
function sky() {
  const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (!w) return;
  if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  c.setTransform(r, 0, 0, r, 0, 0);
  const css = getComputedStyle(document.documentElement), red = document.documentElement.classList.contains('red-on'), ink = red ? '#ff6a52' : '#fff', ms = T(), sa = sunAlt(ms);
  const g = c.createLinearGradient(0, 0, 0, h), glow = Math.max(0, Math.min(1, (sa + 18) / 18));
  if (red) { g.addColorStop(0, '#0b0202'); g.addColorStop(1, '#2a0a06'); }
  else { g.addColorStop(0, `rgb(${5 + glow * 44},${9 + glow * 69},${20 + glow * 90})`); g.addColorStop(1, `rgb(${30 + glow * 194},${44 + glow * 104},${66 + glow * 24})`); }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const hor = h * .9, ppd = Math.max(w / 130, hor / 88), P = (alt, az) => { let d = ((az - dir + 540) % 360) - 180; return [w / 2 + d * ppd * .92, hor - alt * (hor / 90)]; };
  const fade = 1 - glow * .85;
  c.fillStyle = ink;
  for (const s of faint) { const [a, z] = altaz(s[0], s[1], ms); if (a < 0) continue; const [x, y] = P(a, z); if (x < 0 || x > w) continue; c.globalAlpha = (6.4 - s[2]) * .3 * fade; const z2 = .7 + (6 - s[2]) * .35; c.fillRect(x, y, z2, z2); }
  const at = {}; for (const k in STAR) { const [a, z] = altaz(STAR[k][1], STAR[k][2], ms); at[k] = [a, ...P(a, z)]; }
  c.textAlign = 'center'; c.font = '600 14px Pretendard Variable,Pretendard,sans-serif';
  for (const [n, ...ls] of CONST) {
    const all = [...new Set(ls.join(' ').split(' '))].map(k => at[k]); if (all.some(p => p[0] < 1)) continue;
    const xs = all.map(p => p[1]); if (Math.max(...xs) - Math.min(...xs) > w * .7) continue;
    c.globalAlpha = .38 * fade; c.strokeStyle = css.getPropertyValue('--pri'); c.lineWidth = 1.2; c.beginPath();
    for (const l of ls) l.split(' ').forEach((k, i) => i ? c.lineTo(at[k][1], at[k][2]) : c.moveTo(at[k][1], at[k][2])); c.stroke();
    c.globalAlpha = fade; c.fillStyle = css.getPropertyValue('--pri'); const mx = xs.reduce((a, b) => a + b) / xs.length, my = Math.max(...all.map(p => p[2])) + 22; if (mx > 30 && mx < w - 30 && my < hor) c.fillText(t(n), mx, my);
  }
  spots = []; c.fillStyle = ink;
  for (const k in STAR) { const [a, x, y] = at[k]; if (a < 0 || x < -9 || x > w + 9) continue; const m = STAR[k][3]; const rr = Math.max(1.1, 4 - m * .9), hue = red ? ink : HUE[k] || '#f3f6ff'; c.globalAlpha = Math.min(1, fade * 1.2); if (m < 2.6) { const g = c.createRadialGradient(x, y, 0, x, y, rr * 5); g.addColorStop(0, hue + 'aa'); g.addColorStop(.3, hue + '33'); g.addColorStop(1, hue + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr * 5, 0, 7); c.fill(); } c.fillStyle = hue; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); if (STAR[k][0]) spots.push([x, y, k, a]); }
  c.globalAlpha = 1;
  const mo = moon(ms), [ma, mz] = altaz(...mo.pos, ms); if (ma > 0) { const [x, y] = P(ma, mz); c.save(); c.translate(x, y); c.fillStyle = '#2c3835'; c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill(); const kk = Math.cos(mo.el * R), wax = mo.el < 180; c.fillStyle = css.getPropertyValue('--pri'); c.beginPath(); c.arc(0, 0, 15, -Math.PI / 2, Math.PI / 2, !wax); c.ellipse(0, 0, Math.abs(kk) * 15, 15, 0, Math.PI / 2, -Math.PI / 2, wax === (kk > 0)); c.fill(); c.restore(); spots.push([x, y, 'moon', ma]); }
  if (pickd) { const s = spots.find(q => q[2] === pickd); if (s) { c.strokeStyle = css.getPropertyValue('--acc'); c.lineWidth = 2; c.beginPath(); c.arc(s[0], s[1], pickd === 'moon' ? 21 : 12, 0, 7); c.stroke(); } }
  /* 산과 천문대 */
  c.fillStyle = red ? '#120303' : '#0a100f'; c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) { const az = dir + (x - w / 2) / ppd; c.lineTo(x, hor + 4 - 15 * Math.sin(az * R * 5) - 9 * Math.sin(az * R * 13 + 1) - 4 * Math.sin(az * R * 31)); } c.lineTo(w, h); c.fill();
  for (const [n, a] of DIRS) { const x = P(0, a)[0]; if (x > 20 && x < w - 20) { c.fillStyle = css.getPropertyValue('--acc'); c.font = '700 17px Pretendard Variable,sans-serif'; c.fillText(t(n), x, h - 12); } }
  $('#tmo').textContent = hm(ms);
  $$('#dirs button').forEach(b => b.setAttribute('aria-pressed', Math.abs(((dir - b.dataset.v + 540) % 360) - 180) < 1));
  const s = spots.find(q => q[2] === pickd);
  $('#si').textContent = s ? `${pickd === 'moon' ? t('달') : t(STAR[pickd][0])} · ${t('높이 {n}°', { n: Math.round(s[3]) })}` : t('별을 눌러 보세요');
}
let drag = null;
cv.onpointerdown = e => { drag = [e.clientX, dir, 0]; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (!drag) return; const d = e.clientX - drag[0]; if (Math.abs(d) > 5) drag[2] = 1; if (drag[2]) { dir = (drag[1] - d / Math.max(cv.clientWidth / 130, cv.clientHeight * .9 / 88) / .92 + 720) % 360; sky(); } };
cv.onpointerup = e => { if (drag && !drag[2]) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, n = spots.map(s => [Math.hypot(s[0] - x, s[1] - y), s[2]]).sort((a, b) => a[0] - b[0])[0]; pickd = n && n[0] < 32 ? n[1] : null; sky(); } drag = null; };
cv.onpointercancel = () => { drag = null; };
cv.onkeydown = e => { const k = { ArrowLeft: -10, ArrowRight: 10 }[e.key]; if (k) { e.preventDefault(); dir = (dir + k + 360) % 360; sky(); } };
$('#tm').oninput = sky; $('#dirs').onclick = e => { const v = e.target.dataset.v; if (v) { dir = +v; sky(); } };
addEventListener('resize', sky);
/* ---- 첫 화면 접안렌즈: 사진을 배율만큼 키우고, 배율이 오를수록 시야를 조금 어둡게 ---- */
const OBJ = [['달', 'moon', '크레이터 가장자리에 해가 닿는 순간까지 보여요.', '50% 50%', 1.05], ['성운', 'nebula', '눈으로는 흐린 빛, 카메라로는 이런 색으로 담겨요.', '55% 52%', 1.1], ['은하수', 'milky', '달이 없는 여름밤, 맨눈으로 가장 잘 보여요.', '45% 50%', 1.1]];
let ob = 0;
function lens() {
  const o = OBJ[ob], z = +$('#oz').value, i = $('#li');
  $('#ob').innerHTML = OBJ.map((x, n) => `<button type="button" data-v="${n}" aria-pressed="${n === ob}">${t(x[0])}</button>`).join('');
  if (!i.src.endsWith(o[1] + '.webp')) i.src = `img/${o[1]}.webp`;
  i.alt = t(['보름달의 크레이터와 바다', '푸른 거품 모양의 성운', '별이 빽빽한 은하수 중심부'][ob]); i.style.objectPosition = o[3]; i.style.transform = `scale(${o[4] * (1 + (z - 40) / 90)})`; i.style.filter = `brightness(${1.08 - (z - 40) / 700})`;
  $('#od').textContent = t(o[2]); $('#ozo').textContent = z + '×';
}
$('#oz').oninput = lens; $('#ob').onclick = e => { const v = e.target.dataset.v; if (v) { ob = +v; $('#oz').value = 60; lens(); $(`#ob [data-v="${v}"]`).focus(); } };
function tonight() {
  lens();
  const n = night(), set = crossing(sunAlt, n - 36e5 * 3, n + 36e5 * 5, -.83), dark = crossing(sunAlt, n - 36e5, n + 36e5 * 6, -18), mo = moon(n + 36e5 * 3), up = crossing(moonAlt, n - 36e5 * 2, n + 36e5 * 13, 0), rising = up && moonAlt(up + 6e5) > 0;
  const mt = up ? t(rising ? '달 뜨는 시각' : '달 지는 시각') : t('달');
  const mv = up ? hm(up) : t(moonAlt(n + 36e5 * 6) > 0 ? '밤새 떠 있어요' : '밤새 안 떠요');
  $('#tn').innerHTML = `${moonSvg(mo.el)}<p><b>${t(phase(mo.el))}</b>${t('오늘 밤 달, 밝은 면 약 {n}%', { n: Math.round(mo.lit * 100) })}</p><p><b>${hm(dark)}</b>${t('하늘이 완전히 어두워지는 시각')}</p><p><b>${mv}</b>${mt}</p>`;
  $('#facts').innerHTML = [['해 지는 시각', hm(set)], ['완전히 어두워지는 시각', hm(dark)], ['달 모양', t(phase(mo.el))]].map(x => `<div><dt>${t(x[0])}</dt><dd>${x[1]}</dd></div>`).join('') + `<div><dt>${mt}</dt><dd>${mv}</dd></div>`;
}

/* ---- 프로그램과 예약 ---- */
const PG = [{ id: 'walk', n: '별자리 산책', m: 60, p: 12000, c: 30, d: '돗자리에 누워 맨눈으로 별자리를 찾아요. 여섯 살부터 함께할 수 있어요.' }, { id: 'scope', n: '망원경의 밤', m: 90, p: 25000, c: 16, d: '주망원경과 옥상 망원경으로 그날 가장 잘 보이는 대상 다섯 개를 봐요.' }, { id: 'photo', n: '천체사진 교실', m: 150, p: 60000, c: 6, d: '내 카메라로 은하수와 별 궤적을 찍어요. 삼각대는 빌려드려요.' }, { id: 'dome', n: '돔 통째로 빌리기', m: 120, p: 280000, c: 1, d: '한 팀만 쓰는 두 시간이에요. 열 명까지 들어올 수 있고 해설사가 함께해요.' }];
const G = id => PG.find(x => x.id === id), st = { p: 'walk', d: '' };
const user = () => store.get('me', null), users = () => store.get('users', []), books = () => store.get('books', []);
const left = (p, d) => Math.max(0, (p === 'dome' ? seed(d + p) % 2 : seed(d + p) % (G(p).c + 1)) - books().filter(b => b.p === p && b.d === d).reduce((a, b) => a + b.n, 0));
const PA = { walk: '은하수를 손으로 가리키는 두 사람', scope: '별이 뜬 하늘과 망원경의 윤곽', photo: '은하수 아래 세워 둔 삼각대', dome: '검은 산등성이 위로 솟은 은하수' };
function drawPg() { $('#pg').innerHTML = PG.map(x => `<article class="pg"><img src="img/p-${x.id}.webp" alt="${t(PA[x.id])}" width="800" height="600"><p class="m">${x.m}<small> ${t('분')}</small></p><div><h2>${t(x.n)}</h2><p>${t(x.d)}</p></div><div><span class="p">${t('{p}원', { p: won(x.p) })}</span><a class="btn sm" href="#booking" data-p="${x.id}">${t('예약하기')}</a></div></article>`).join(''); }
document.addEventListener('click', e => { const a = e.target.closest('a[data-p]'); if (a) st.p = a.dataset.p; });
function drawBk() {
  $('#bp').innerHTML = PG.map(x => `<button type="button" data-v="${x.id}" aria-pressed="${x.id === st.p}">${t(x.n)}</button>`).join('');
  const l = st.d ? left(st.p, st.d) : G(st.p).c, n = Math.min(+$('#bn').value || 1, Math.max(1, l));
  $('#bn').innerHTML = Array.from({ length: Math.max(1, Math.min(l, 10)) }, (_, i) => `<option value="${i + 1}" ${i + 1 === n ? 'selected' : ''}>${st.p === 'dome' ? t('한 팀') : t('{n}명', { n: i + 1 })}</option>`).join('');
  $('#btot').textContent = t('{p}원', { p: won(G(st.p).p * (+$('#bn').value)) });
  if (!st.d) $('#wx').innerHTML = `<p>${t('날짜를 고르면 그날의 달과 남은 자리를 알려드려요.')}</p>`;
  else { const mo = moon(night(st.d) + 36e5 * 3), cl = seed('cloud' + st.d) % 10 * 10; $('#wx').innerHTML = `${moonSvg(mo.el)}<p><b>${dateText(st.d)}</b><br>${t(phase(mo.el))} · ${t('구름 {n}% (날씨 API 예시 값)', { n: cl })}<br>${l ? t('남은 자리 {n}', { n: l }) : t('이 날은 마감됐어요.')}</p>`; }
}
const cal = calendar($('#cal'), { closed: d => d.getDay() === 1 || d.getDay() === 2, onPick: d => { st.d = d; drawBk(); } });
$('#bp').onclick = e => { const v = e.target.dataset.v; if (v) { st.p = v; drawBk(); } }; $('#bn').onchange = drawBk;
$('#bk').onsubmit = e => {
  e.preventDefault(); const n = +$('#bn').value, er = !st.d ? '날짜를 먼저 골라 주세요.' : left(st.p, st.d) < n ? '이 날은 마감됐어요.' : '';
  $('#berr').textContent = t(er); if (er) return;
  if (!user()) { back = 'booking'; toast('로그인하면 이어서 예약할 수 있어요.'); return go('login'); }
  store.set('books', [...books(), { id: 'B' + Date.now().toString(36).slice(-5).toUpperCase(), u: user(), p: st.p, d: st.d, n }]); st.d = ''; cal.set(''); toast('예약을 받았어요.'); go('my');
};

/* ---- 회원 ---- */
let join = false, back = '';
async function digest(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bandal:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const nameOf = u => users().find(x => x.id === u)?.name || u;
function drawAuth() {
  $('#lh').textContent = $('#lb').textContent = t(join ? '회원가입' : '로그인'); $('#lnw').hidden = !join; $('#lt').textContent = t(join ? '이미 가입했어요. 로그인하기' : '처음이에요. 회원가입하기');
  const w = $('#who'); w.textContent = t(user() ? '내 정보' : '로그인'); w.href = user() ? '#my' : '#login';
}
$('#lt').onclick = () => { join = !join; $('#lerr').textContent = ''; drawAuth(); };
$('#lf').onsubmit = async e => {
  e.preventDefault(); const id = $('#le').value.trim(), pw = $('#lp').value, name = $('#ln').value.trim(), f = users().find(x => x.id === id);
  const h = await digest(id + pw);
  const er = join && !name ? '이름을 적어 주세요.' : !/^[a-z0-9]{4,20}$/i.test(id) ? '아이디는 영문이나 숫자 4자 이상이에요.' : pw.length < 6 ? '비밀번호는 6자 이상이에요.' : join && f ? '이미 있는 아이디예요.' : !join && (!f || f.h !== h) ? '아이디나 비밀번호가 맞지 않아요.' : '';
  $('#lerr').textContent = t(er); if (er) return;
  if (join) store.set('users', [...users(), { id, name, h }]);
  store.set('me', id); e.target.reset(); join = false; drawAuth(); const b = back || 'my'; back = ''; go(b);
};
$('#lo').onclick = () => { store.set('me', null); drawAuth(); toast('로그아웃했어요.'); go('home'); };
enter.my = () => {
  const u = user(); if (!u) return go('login');
  $('#mh').textContent = t('{n}님의 밤하늘', { n: nameOf(u) });
  const b = books().filter(x => x.u === u), p = posts().filter(x => x.u === u);
  $('#mb').innerHTML = b.map(x => `<div class="my"><span><b>${t(G(x.p).n)}</b> · ${dateText(x.d)} · ${x.p === 'dome' ? t('한 팀') : t('{n}명', { n: x.n })} · ${x.id}</span><button class="btn ln sm" type="button" data-c="${x.id}">${t('예약 취소')}</button></div>`).join('') || `<p>${t('아직 예약이 없어요.')} <a href="#booking" style="text-decoration:underline">${t('관측 예약하기')}</a></p>`;
  $('#mp').innerHTML = p.map(x => `<div class="my"><span data-ko>${esc(x.t)}</span><button class="btn ln sm" type="button" data-x="${x.id}">${t('삭제')}</button></div>`).join('') || `<p>${t('아직 쓴 일지가 없어요.')}</p>`;
};
$('[data-view=my]').addEventListener('click', e => { const d = e.target.dataset; if (d.c) { store.set('books', books().filter(x => x.id !== d.c)); toast('예약을 취소했어요.'); enter.my(); } if (d.x) { store.set('posts', store.get('posts', []).filter(x => x.id !== d.x)); toast('일지를 지웠어요.'); enter.my(); } });

/* ---- 일지와 소식 ---- */
const SEED = [{ id: 's1', w: '예시 회원', d: '2026-12-20', t: '구름 사이로 본 오리온', b: '구름이 빠르게 지나가서 10분씩 끊어 봤어요. 오리온 허리띠 아래 뿌연 빛이 성운이라는 걸 처음 알았어요.' }, { id: 's2', w: '예시 회원', d: '2026-12-13', t: '아이와 찾은 카시오페이아', b: 'W자 모양이라 아이가 제일 먼저 찾았어요. 북극성까지 이어 가는 방법도 배웠어요.' }, { id: 's3', w: '예시 회원', d: '2026-11-28', t: '별 궤적 40분 촬영 기록', b: '20초 노출로 120장을 찍어 합쳤어요. 렌즈에 이슬이 맺혀서 핫팩을 감아 두니 괜찮았어요.' }];
const posts = () => [...store.get('posts', []), ...SEED];
function drawBd() {
  const q = $('#bq').value.trim().toLowerCase(), l = posts().filter(x => (x.t + x.b + t(x.t) + t(x.b)).toLowerCase().includes(q));
  $('#bd').innerHTML = l.map((x, i) => { const s = x.id[0] === 's', f = s ? v => esc(t(v)) : esc, k = s ? '' : ' data-ko'; return `<details class="post" ${i ? '' : 'open'}><summary><b${k}>${f(x.t)}</b><span${k}>${s ? t(x.w) : esc(nameOf(x.u))} · ${x.d.replace(/-/g, '.')}</span></summary><p${k}>${f(x.b)}</p></details>`; }).join('') || `<p style="padding:26px 0">${t('찾는 글이 없어요. 다른 낱말로 찾아보세요.')}</p>`;
}
$('#bq').oninput = drawBd;
$('#wr').onclick = () => { if (!user()) { back = 'board'; toast('로그인하면 일지를 쓸 수 있어요.'); return go('login'); } const f = $('#wf'); f.hidden = !f.hidden; if (!f.hidden) $('#wt').focus(); };
$('#wf').onsubmit = e => { e.preventDefault(); const a = $('#wt').value.trim(), b = $('#wb').value.trim(); $('#werr').textContent = a && b ? '' : t('제목과 내용을 모두 적어 주세요.'); if (!a || !b) return; store.set('posts', [{ id: 'p' + Date.now(), u: user(), d: ymd(new Date()), t: a, b }, ...store.get('posts', [])]); clearDraft(); e.target.hidden = true; drawBd(); toast('일지를 올렸어요.'); };
const NEWS = [{ c: '안내', d: '2026-12-24', t: '1월 1일 새벽 특별 개관', b: '새해 첫날에는 새벽 5시에 문을 열어요. 별을 보고 해돋이까지 이어집니다. 예약하신 분만 들어올 수 있어요.' }, { c: '행사', d: '2026-12-18', t: '겨울 별자리 강연 열어요', b: '1월 매주 토요일 저녁 6시, 돔 1층에서 40분 동안 겨울 별자리 이야기를 들려드려요. 프로그램 예약자는 무료예요.' }, { c: '안내', d: '2026-12-10', t: '눈 오는 날 오시는 길', b: '눈이 5cm 넘게 쌓이면 진입로를 막고 예약을 옮겨 드려요. 오후 3시까지 문자로 알려드려요.' }, { c: '행사', d: '2026-11-30', t: '주망원경 거울 다시 코팅했어요', b: '사흘 동안 거울을 새로 코팅했어요. 어두운 은하가 전보다 또렷하게 보여요.' }];
let nc = '전체'; const news = () => [...store.get('news', []), ...NEWS];
function drawNews() {
  $('#nc').innerHTML = ['전체', '안내', '행사'].map(x => `<button type="button" data-v="${x}" aria-pressed="${x === nc}">${t(x)}</button>`).join('');
  const f = x => x.own ? [esc(x.t), ' data-ko'] : [t(x.t), ''];
  $('#nl').innerHTML = news().filter(x => nc === '전체' || x.c === nc).map((x, i) => `<details class="nt" ${i ? '' : 'open'}><summary><b${f(x)[1]}>${f(x)[0]}</b><span>${t(x.c)} · ${x.d.replace(/-/g, '.')}</span></summary><p${f(x)[1]}>${x.own ? esc(x.b) : t(x.b)}</p></details>`).join('');
  $('#hn').innerHTML = news().slice(0, 3).map(x => `<li><a href="#notice"><b${f(x)[1]}>${f(x)[0]}</b><span>${x.d.slice(5).replace('-', '.')}</span></a></li>`).join('');
}
$('#nc').onclick = e => { const v = e.target.dataset.v; if (v) { nc = v; drawNews(); } };

/* ---- 관리자 ---- */
enter.admin = () => { $('#abk').innerHTML = books().length ? `<table><thead><tr><th>번호</th><th>프로그램</th><th>날짜</th><th>회원</th><th class="n">인원</th></tr></thead><tbody>${books().map(x => `<tr><td>${x.id}</td><td>${G(x.p).n}</td><td>${x.d}</td><td>${esc(nameOf(x.u))}</td><td class="n">${x.n}</td></tr>`).join('')}</tbody></table>` : '<p>아직 들어온 예약이 없어요. 회원가입 후 예약해 보면 여기에 나타나요.</p>'; editor($('#editor')); };
$('#anf').onsubmit = e => { e.preventDefault(); const a = $('#ant').value.trim(), b = $('#anb').value.trim(); if (!a || !b) return toast('제목과 내용을 모두 적어 주세요.'); store.set('news', [{ own: 1, c: '안내', d: ymd(new Date()), t: a, b }, ...store.get('news', [])]); clearDraft(); drawNews(); toast('소식을 올렸어요.'); };

const redB = $('.red'); function setRed(v) { document.documentElement.classList.toggle('red-on', v); redB.setAttribute('aria-pressed', v); store.set('red', v); sky(); }
redB.onclick = () => setRed(redB.getAttribute('aria-pressed') !== 'true');
enter.sky = sky; enter.booking = drawBk; enter.board = drawBd;
onRender(() => { $('#dirs').innerHTML = DIRS.map(d => `<button type="button" data-v="${d[1]}">${t(d[0])}</button>`).join(''); tonight(); drawPg(); cal.draw(); drawBk(); drawAuth(); drawBd(); drawNews(); sky(); if (user() && !$('[data-view=my]').hidden) enter.my(); });
boot(); setRed(store.get('red', false)); document.fonts?.ready.then(sky);
