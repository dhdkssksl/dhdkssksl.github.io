/* 그린라인 비거리 체험: 탄도 계산, 조작, 결과 표시. 입체 화면은 range.js가 맡고, 못 쓰는 기기에서는 2D 그림(.fl)이 대신 나와요. */
(() => {
const root = document.querySelector('.sim'); if (!root) return;
const q = s => root.querySelector(s);
const T = {
 ko: { club: ['드라이버', '3번 우드', '5번 아이언', '7번 아이언', '9번 아이언', '웨지'], on: '온 그린!', long: n => n + 'm 길어요', short: n => n + 'm 짧아요', target: '목표', carry: '캐리', apex: '최고',
  high: c => `${c}치고 발사 각도가 높아요. 공이 뜨기만 하고 멀리 안 가요. 레슨에서 손목 각도부터 봐요.`, low: c => `${c}치고 발사 각도가 낮아요. 탄도를 올리면 캐리가 늘어요.`, good: '좋아요! 이 조합이면 목표에 떨어져요.', near: (c, a) => `${c} 평균 발사 각도(${a}°) 근처예요. 목표에 맞추려면 클럽이나 스피드를 바꿔 보세요.` },
 en: { club: ['Driver', '3-wood', '5-iron', '7-iron', '9-iron', 'Wedge'], on: 'On the green!', long: n => n + 'm long', short: n => n + 'm short', target: 'Target', carry: 'Carry', apex: 'Apex',
  high: c => `That's a high launch for a ${c}. The ball balloons and doesn't travel. In a lesson we'd start with your wrist angle.`, low: c => `That's a low launch for a ${c}. A higher flight would add carry.`, good: 'Nice! With this combo, the ball lands on target.', near: (c, a) => `Close to the average ${c} launch angle (${a}°). To hit the target, try a different club or speed.` },
 ja: { club: ['ドライバー', '3番ウッド', '5番アイアン', '7番アイアン', '9番アイアン', 'ウェッジ'], on: 'オングリーン!', long: n => n + 'mオーバー', short: n => n + 'mショート', target: '目標', carry: 'キャリー', apex: '最高',
  high: c => `${c}にしては打ち出し角が高いです。ボールが上がるだけで遠くへ飛びません。レッスンでは手首の角度から見ます。`, low: c => `${c}にしては打ち出し角が低いです。弾道を上げるとキャリーが伸びます。`, good: 'いいですね! この組み合わせなら目標に落ちます。', near: (c, a) => `${c}の平均打ち出し角(${a}°)付近です。目標に合わせるにはクラブかスピードを変えてみてください。` },
 zh: { club: ['一号木', '3号木', '5号铁', '7号铁', '9号铁', '挖起杆'], on: '上果岭！', long: n => '远了' + n + 'm', short: n => '近了' + n + 'm', target: '目标', carry: '落点', apex: '最高',
  high: c => `对${c}来说发射角度偏高。球只往上飘，不往远飞。课上会先看手腕角度。`, low: c => `对${c}来说发射角度偏低。提高弹道可以增加飞行距离。`, good: '不错！这个组合能落在目标上。', near: (c, a) => `接近${c}的平均发射角度（${a}°）。想命中目标，可以换球杆或调整速度。` }
}[(document.documentElement.lang || 'ko').slice(0, 2)];
/* 클럽별 [평균 스피드 mph, 평균 발사 각도, 스핀 계수, 저항 보정]. 보정값은 평균 입력이 아래 평균표의 캐리와 같아지도록 맞춘 값 */
const CL = [[95, 12, 2.6, .995], [90, 13, 3.4, .996], [82, 16, 5, 1.035], [76, 19, 6.8, .959], [70, 25, 8.6, .959], [64, 32, 10, 1.057]];
const G = 9.81, DT = .01;
function fly(i, mph, deg) {
 const c = CL[i], v = mph * (1.5 - i * .05) * .44704, a = deg * Math.PI / 180, k = .0048 * (1 + c[2] * .1) * c[3], L = .004 * (1 + c[2] / 10);
 let x = 0, y = 0, vx = v * Math.cos(a), vy = v * Math.sin(a), H = 0, Hx = 0, t = 0; const p = [[0, 0]];
 while (t < 20) {
  const s = Math.hypot(vx, vy); vx += -k * s * vx * DT; vy += (-G + L * s * s - k * s * vy) * DT;
  const px = x, py = y; x += vx * DT; y += vy * DT; t += DT;
  if (y < 0) { const f = py / (py - y); x = px + (x - px) * f; t += DT * (f - 1); p.push([x, 0]); break }
  if (y > H) { H = y; Hx = x } p.push([x, y])
 }
 /* 떨어진 뒤 몇 번 튀고 구르는 모습 (화면용) */
 const r = [[x, 0]]; let bx = x, by = 0, bvx = vx * .34, bvy = -vy * .3;
 for (let n = 0; n < 900; n++) {
  if (by > 0 || bvy > .6) { bvy -= G * DT; bx += bvx * DT; by += bvy * DT; if (by < 0) { by = 0; bvy = -bvy * .34; bvx *= .62 } }
  else { by = 0; bvx -= 3.4 * DT; if (bvx <= 0) break; bx += bvx * DT }
  r.push([bx, by])
 }
 return { p, r, carry: x, H, Hx, time: t, speed: v * 3.6 }
}
const clubs = [...root.querySelectorAll('input[name=club]')], spd = q('#spd'), ang = q('#ang'), tgt = q('#tgt'), hit = q('#hit'), say = q('#simsay');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let view = null, shot, busy = false;
/* 휴대폰에서는 조작판까지 내려오면 코스가 화면 밖이라, 칠 때 코스로 올려 줘요 */
const stage = q('.stage'), seen = () => { const b = stage.getBoundingClientRect(); return b.bottom - Math.max(b.top, 60) > b.height * .55 };
const club = () => +clubs.find(c => c.checked).value;
const fill = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');
function result() { const d = Math.round(shot.carry) - +tgt.value; return Math.abs(d) <= 5 ? T.on : d > 0 ? T.long(d) : T.short(-d) }
function show(c, h, done) {
 q('#rC').textContent = Math.round(c) + 'm'; q('#rH').textContent = Math.round(h) + 'm'; q('#rB').textContent = Math.round(shot.speed) + 'km/h';
 q('#rT').textContent = done ? result() : '…'; root.classList.toggle('on', done && Math.abs(Math.round(shot.carry) - tgt.value) <= 5)
}
function flat() { /* 2D 대체 화면 */
 const X = m => 40 + m * 3.1, Y = m => 320 - m * 5;
 q('#tr').setAttribute('d', 'M' + shot.p.filter((_, i, a) => i % 5 === 0 || i === a.length - 1).map(([x, y]) => X(x).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L'));
 q('#ball').setAttribute('cx', X(shot.carry)); q('#flag').setAttribute('transform', `translate(${X(+tgt.value)} 320)`)
}
function read() {
 const i = club(), a = +ang.value, d = Math.round(shot.carry) - tgt.value, n = T.club[i], m = CL[i][1];
 q('#spdv').textContent = spd.value + ' mph'; q('#angv').textContent = a + '°'; q('#tgtv').textContent = tgt.value + 'm'; [spd, ang, tgt].forEach(fill);
 q('#tip').textContent = a > m + 6 ? T.high(n) : a < m - 5 ? T.low(n) : Math.abs(d) <= 5 ? T.good : T.near(n, m)
}
function update() { shot = fly(club(), +spd.value, +ang.value); if (busy && view) view.stop(); busy = false; root.classList.remove('fly'); read(); show(shot.carry, shot.H, true); flat(); view && view.set(shot, +tgt.value) }
function swing() {
 const end = () => { busy = false; root.classList.remove('fly'); show(shot.carry, shot.H, true); say.textContent = `${T.carry} ${Math.round(shot.carry)}m. ${result()}` };
 say.textContent = ''; if (!view || calm.matches) { end(); return }
 busy = true; root.classList.add('fly'); let top = 0; show(0, 0, false);
 view.hit((x, y, landed) => { if (!busy) return; if (landed) end(); else show(x, top = Math.max(top, y), false) })
}
clubs.forEach(c => c.addEventListener('change', () => { spd.value = CL[club()][0]; ang.value = CL[club()][1]; update(); if (seen()) swing() }));
[spd, ang, tgt].forEach(e => e.addEventListener('input', update)); hit.addEventListener('click', () => { if (busy) update(); if (!seen()) stage.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); swing() });
const vs = [...root.querySelectorAll('[data-view]')];
vs.forEach(b => b.addEventListener('click', () => { vs.forEach(x => x.setAttribute('aria-pressed', x === b)); view && view.mode(b.dataset.view) }));
let yd = ''; for (let m = 50; m <= 300; m += 50) yd += `<path d="M${40 + m * 3.1} 320v8"/><text x="${40 + m * 3.1}" y="346">${m}m</text>`; q('#yd').innerHTML = yd;
update();
/* 입체 화면은 가까이 왔을 때만 받아요 */
const src = new URL('range.js?v=20270101a', document.currentScript.src).href;
const load = () => import(src).then(m => m.create(q('.stage'), T)).then(v => { view = v; view.set(shot, +tgt.value); root.classList.add('ready'); root.classList.remove('flat') }).catch(() => root.classList.add('flat'));
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); load() } }, { rootMargin: '500px' }); io.observe(root) } else load();
})();
