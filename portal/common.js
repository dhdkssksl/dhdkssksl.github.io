/* 공통: 가상 데이터 저장소(이 브라우저에만 저장) · 금액 · 날짜 · 진행률 */
(() => {
 const KEY = 'oa-portal-demo';
 const D = window.OA_DEMO;
 const clone = o => JSON.parse(JSON.stringify(o));
 function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === D.version) return s; } catch (e) {}
  return clone(D);
 }
 let db = load();
 const P = window.OAP = {
  get db() { return db; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } },
  reset() { try { localStorage.removeItem(KEY); } catch (e) {} db = clone(D); },
  $: (s, r = document) => r.querySelector(s),
  $$: (s, r = document) => [...r.querySelectorAll(s)],
  el(tag, attrs = {}, ...kids) { // textContent만 사용 (HTML 삽입 없음)
   const e = document.createElement(tag);
   for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k === 'width') e.style.width = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
   }
   for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
   return e;
  },
  won: n => Math.round(n).toLocaleString('ko-KR') + '원',
  today() { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); },
  date: s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); },
  iso: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
  md(s) { const d = P.date(s); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; },
  dday(s) { const n = Math.round((P.date(s) - P.today()) / 864e5); return n === 0 ? 'D-day' : n > 0 ? 'D-' + n : 'D+' + (-n); },
  days: s => Math.round((P.date(s) - P.today()) / 864e5),
  proj: id => db.projects.find(p => p.id === id),
  total: p => p.items.reduce((s, [, q, u]) => s + q * u, 0),
  paid: p => p.pays.reduce((s, x) => s + x[1], 0),
  pct(p) {
   const w = db.weights; let s = 0;
   for (let i = 0; i < w.length; i++) s += i < p.step ? w[i] : i === p.step ? w[i] / 2 : 0;
   return Math.round(s);
  },
  stepName: p => p.step >= db.steps.length ? '공개 완료' : db.steps[p.step],
  ST: { wait: '접수', doing: '진행 중', done: '완료' },
  uid: pre => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  toast(msg) {
   let t = P.$('#toast'); if (!t) { t = P.el('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
   t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
  }
 };
 // 데모 초기화 버튼
 document.addEventListener('click', e => {
  const b = e.target.closest('[data-reset]'); if (!b) return;
  if (confirm('이 브라우저에 저장된 데모 변경 내용을 지우고 처음 상태로 되돌릴까요?')) { P.reset(); location.reload(); }
 });
})();
