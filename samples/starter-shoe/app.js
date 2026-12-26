/* 한땀구두: 부위별 수선비 계산, 가격표, 영업 상태 */
const PARTS = {
  heel: ['굽', '굽 갈이', 8000, 0], sole: ['밑창', '밑창 교체', 45000, 4], upper: ['겉가죽', '염색과 광택', 25000, 3],
  lace: ['끈과 구멍', '끈과 구멍 교체', 6000, 0], lining: ['안감', '뒤꿈치 안감 보강', 15000, 2]
};
const MORE = [['반창 보강', 20000, 2], ['발볼 늘림', 15000, 2], ['지퍼 교체', 30000, 3], ['가방 손잡이 교체', 40000, 5]];
const HOURS = { 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 16] };
const day = n => n ? t('{n}일', { n }) : t('당일');
const W = n => t('{p}원', { p: won(n) });
const picked = new Set(store.get('parts', ['heel', 'sole']));

function sum() {
  const p = [...picked].map(k => PARTS[k]);
  return { p, won: p.reduce((a, x) => a + x[2], 0), days: Math.max(0, ...p.map(x => x[3])) };
}
function drawFix() {
  $$('#shoe [data-p]').forEach(x => x.setAttribute('aria-pressed', picked.has(x.dataset.p)));
  $$('#parts button').forEach(x => x.setAttribute('aria-pressed', picked.has(x.dataset.p)));
  const s = sum();
  $('#lines').innerHTML = s.p.map(x => `<li><span>${t(x[1])}</span><b>${W(x[2])}</b></li>`).join('') || `<li>${t('아직 고른 곳이 없어요.')}</li>`;
  $('#total').textContent = W(s.won);
  $('#dayt').textContent = !s.p.length ? t('고칠 곳을 하나 이상 골라 주세요.') : s.days ? t('맡긴 날부터 약 {n}일 걸려요.', { n: s.days }) : t('당일에 찾아가실 수 있어요.');
  $('#cp').disabled = !s.p.length;
}
$('#parts').innerHTML = Object.entries(PARTS).map(([k, v]) => `<button type="button" data-p="${k}">${v[0]}</button>`).join('');
$('.fix').addEventListener('click', e => {
  const k = e.target.closest('[data-p]')?.dataset.p; if (!k) return;
  picked.has(k) ? picked.delete(k) : picked.add(k);
  store.set('parts', [...picked]); drawFix();
});
$('#cp').onclick = () => { const s = sum(); copyText(t('안녕하세요, 구두 수선 문의드려요. 고칠 곳은 {a}이고, 홈페이지 예상 금액은 {p}원이에요. 사진도 함께 보내드릴게요.', { a: s.p.map(x => t(x[1])).join(', '), p: won(s.won) })); };
const drawPrice = () => { $('#ptb').innerHTML = [...Object.values(PARTS).map(x => x.slice(1)), ...MORE].map(x => `<li><b>${t(x[0])}</b><i></i><span>${day(x[2])}</span><em>${W(x[1])}</em></li>`).join(''); };

function openState() {
  const n = new Date(), h = HOURS[n.getDay()], at = n.getHours() + n.getMinutes() / 60;
  let s;
  if (h && at >= h[0] && at < h[1]) s = t('지금 열려 있어요. {h}시까지 해요', { h: h[1] });
  else if (h && at < h[0]) s = t('오늘은 {h}시에 열어요', { h: h[0] });
  else { let i = 1; while (!HOURS[(n.getDay() + i) % 7]) i++; s = t('지금은 닫았어요. {d}요일 10시에 열어요', { d: t(WD[(n.getDay() + i) % 7]) }); }
  $('#now').textContent = $('#open').textContent = s;
}
setInterval(openState, 60000);
onRender(() => { drawFix(); drawPrice(); openState(); });
enter.admin = () => editor($('#editor'));
boot();
