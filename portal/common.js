/* 공통: 가상 데이터 저장소(이 브라우저에만 저장) · 금액 · 날짜 · 진행률 */
(() => {
 const KEY = 'oa-portal-demo';
 const D = window.OA_DEMO;
 const clone = o => JSON.parse(JSON.stringify(o));
 function load() {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return clone(D);
  const data = JSON.parse(raw);
  // 예전 7단계(version 3)로 저장된 데모 내용을 8단계로 옮김. 다음 저장 때 새 형식으로 기록됨
  if (data.version === 3 && Array.isArray(data.projects)) {
   data.projects.forEach(p => { p.step = [0, 0, 1, 2, 2, 6, 7, 8][p.step] ?? 0; });
   data.steps = clone(D.steps); delete data.weights; data.version = D.version;
  }
  if (data.version !== D.version || !['projects','requests','outages'].every(k => Array.isArray(data[k]))) throw Error('invalid data');
  return data;
 }
 let db, blocked = false;
 try { db = load(); } catch { db = clone(D); blocked = true; }
 let baseline = clone(db);
 // Compare project, requests and outages as one unit. Keep other tabs' projects intact.
 function group(data, id) {
  return [data.projects.find(p => p.id === id), data.requests.filter(r => r.pid === id), data.outages.filter(o => o.pid === id)];
 }
 function stop(message) {
  blocked = true;
  if (!document.getElementById('saveWarning')) {
   const box = document.createElement('div');
   box.id = 'saveWarning'; box.setAttribute('role','alert');
   box.style.cssText = 'position:sticky;top:0;z-index:9999;background:#fff0d7;color:#432712;padding:16px;text-align:center';
   const reload = document.createElement('button');
   reload.textContent = '새로고침'; reload.className = 'btn sm ink';
   reload.onclick = () => location.reload();
   box.append(message + ' 입력한 내용을 복사한 뒤 새로고침해 주세요. ', reload);
   document.body.prepend(box);
   document.querySelectorAll('button:not([data-reset]),select').forEach(b => { if (b !== reload) b.disabled = true; });
  }
  return false;
 }
 async function write(id, reset = false) {
  if (blocked && !reset) return stop('브라우저 저장소를 확인할 수 없어요.');
  const snapshot = clone(db);
  const commit = () => {
   if (reset) {
    const fresh = clone(D);
    fresh.generation = P.uid('reset');
    localStorage.setItem(KEY, JSON.stringify(fresh));
    return true;
   }
   if (blocked) return false;
   const latest = load();
   if (latest.generation !== baseline.generation ||
       JSON.stringify(group(latest,id)) !== JSON.stringify(group(baseline,id))) {
    return stop('다른 탭에서 이 프로젝트를 변경하거나 초기화해 저장하지 않았어요.');
   }
   const [project,requests,outages] = group(snapshot,id);
   if (!project) throw Error('missing project');
   latest.projects = latest.projects.map(p => p.id === id ? project : p);
   for (const [key,rows] of [['requests',requests],['outages',outages]]) {
    const pending = new Map(rows.map(row => [row.id,row]));
    latest[key] = latest[key].map(row => {
     if (row.pid !== id) return row;
     const next = pending.get(row.id); pending.delete(row.id); return next;
    }).concat([...pending.values()]);
   }
   localStorage.setItem(KEY, JSON.stringify(latest));
   baseline = snapshot;
   return true;
  };
  try {
   return navigator.locks ? await navigator.locks.request(KEY,commit) : commit();
  } catch { return stop('저장하지 못했어요. 브라우저의 저장 권한과 여유 공간을 확인해 주세요.'); }
 }
 const P = window.OAP = {
  get db() { return db; },
  save: write,
  reset: () => write(null,true),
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
  pct: p => Math.round(p.step * 100 / db.steps.length), // 완료한 단계 수 기준 (진행 현황과 같은 계산)
  stepName: p => p.step >= db.steps.length ? '공개 완료' : db.steps[p.step],
  ST: { wait: '접수', doing: '진행 중', done: '완료' },
  uid: pre => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  toast(msg) {
   let t = P.$('#toast'); if (!t) { t = P.el('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
   t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
  }
 };
 // 데모 초기화 버튼
 document.addEventListener('click', async e => {
  const b = e.target.closest('[data-reset]'); if (!b) return;
  if (confirm('이 브라우저에 저장된 데모 변경 내용을 지우고 처음 상태로 되돌릴까요?')) { if (await P.reset()) location.reload(); }
 });
})();
