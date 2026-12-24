/* 오안나니 관리자 페이지
   - GitHub 접근 키로 로그인해 assets/content.js(사이트 내용)를 고치고, 한 번의 커밋으로 저장한다.
   - 키는 이 기기 브라우저에만 저장하고 api.github.com 말고는 보내지 않는다. 외부 스크립트 없음.
   - 플랜 · 추가 서비스 · 유지보수는 견적 계산기가 순서로 계산하므로 추가/삭제/순서 변경을 막는다. */
(() => {
'use strict';
const OWNER = 'dhdkssksl', REPO = 'dhdkssksl.github.io', BRANCH = 'main';
const API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
const CONTENT = 'assets/content.js';
const PAGES = ['index.html', 'pricing.html', 'faq.html', 'about.html', 'contact.html']; // content.js를 불러오는 페이지 = 가격 문구를 찾는 곳
const HEADER = '/* 오안나니 사이트 내용 — 관리자 페이지(/admin/)가 이 파일을 고칩니다. 직접 고칠 때는 JSON 형식(큰따옴표, 마지막 쉼표 없음)을 지켜 주세요. */\nwindow.OA_CONTENT = ';
// 가격을 바꿔도 계산으로 나온 숫자는 자동으로 못 바꾸므로 알려 준다
const DERIVED = [
 { when: ['BUSINESS', '예약 시스템'], file: 'index.html', find: '54만원', note: '홈 "병원 소개와 진료 예약" 예시의 합계 (BUSINESS + 예약 시스템)' },
 { when: ['BUSINESS'], file: 'pricing.html', find: '145,000원', note: '가격 페이지 "견적서 예시"의 금액 · 분할 금액 (BUSINESS 기준)' },
];

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } for (const k of kids) if (k != null) e.append(k); return e; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const fmt = (n) => n.toLocaleString('ko-KR');
const num = (s) => { const d = String(s).replace(/[^\d]/g, ''); return d ? Number(d) : null; };

// ── 글자 변환: 사이트에는 HTML로, 화면에는 글자로. 링크는 [글자](주소)
const unesc = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const toEdit = (html) => unesc(String(html).replace(/<a href="([^"]*)" style="text-decoration:underline">(.*?)<\/a>/g, (m, h, t) => '[' + t + '](' + unesc(h) + ')'));
const safeHref = (h) => /^(https:\/\/|[a-z0-9][a-z0-9._\/-]*(\.html)?(#[\w-]+)?$|#[\w-]+$|tel:|sms:)/i.test(h) && !/^\s*javascript:/i.test(h);
const fromEdit = (text) => esc(String(text).trim()).replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, t, h) => { const raw = unesc(h); return safeHref(raw) ? '<a href="' + esc(raw).replace(/"/g, '&quot;') + '" style="text-decoration:underline">' + t + '</a>' : m; });
const lines = (arr) => arr.map(toEdit).join('\n');
const fromLines = (text) => String(text).split('\n').map((x) => x.trim()).filter(Boolean).map(fromEdit);

// ── GitHub
let token = localStorage.getItem('oaToken') || sessionStorage.getItem('oaToken') || '';
async function gh(path, opts = {}, raw = false) {
 const r = await fetch(path.startsWith('http') ? path : API + path, { ...opts, cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } });
 if (!r.ok) { const e = new Error('github ' + r.status); e.status = r.status; try { e.body = await r.json(); } catch { /* */ } throw e; }
 return raw ? r.text() : r.json();
}
const headSha = async () => (await gh('/git/ref/heads/' + BRANCH)).object.sha;
const readAt = (path, sha) => gh('/contents/' + path + '?ref=' + sha, {}, true);

// ── 상태
let base = null;    // { sha, content(text), pages{file:text} }
let saved = null;   // 불러온 내용 (비교용)
let data = null;    // 화면에서 고치는 내용
let samples = [];
let tab = 'plans';

function parseContent(text) {
 const i = text.indexOf('{'), j = text.lastIndexOf('}');
 if (i < 0 || j < 0) throw new Error('content.js 형식을 읽을 수 없어요');
 return JSON.parse(text.slice(i, j + 1));
}
const buildContent = (d) => HEADER + JSON.stringify(d, null, 1) + ';\n';

function status(msg, kind) {
 const b = $('#statusBox'); b.replaceChildren(); b.className = 'status card' + (kind ? ' ' + kind : '');
 if (typeof msg === 'string') b.textContent = msg; else b.append(msg);
}

async function login(e) {
 e && e.preventDefault();
 const m = $('#loginMsg'); m.hidden = true;
 const t = $('#token').value.trim() || token;
 if (!t) return;
 token = t; $('#loginBtn').disabled = true; $('#loginBtn').textContent = '확인 중…';
 try {
  const repo = await gh('');
  if (!repo.permissions || !repo.permissions.push) throw Object.assign(new Error('no push'), { status: 403 });
  (($('#remember').checked) ? localStorage : sessionStorage).setItem('oaToken', token);
  if (!$('#remember').checked) localStorage.removeItem('oaToken');
  $('#token').value = '';
  await load();
  $('#login').hidden = true; $('#editor').hidden = false; $('#savebar').hidden = false; $('#logout').hidden = false;
  if (location.hash === '#crm') mode('crm');
 } catch (err) {
  token = '';
  m.textContent = err.status === 401 ? '키가 올바르지 않거나 만료됐어요. 다시 확인해 주세요.'
   : err.status === 404 ? '이 키로는 dhdkssksl.github.io 저장소에 접근할 수 없어요. 키를 만들 때 이 저장소를 선택했는지 확인해 주세요.'
   : err.status === 403 ? '이 키에는 고치기 권한이 없어요. Contents를 "Read and write"로 설정해 주세요.'
   : '연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요. (' + (err.message || err) + ')';
  m.hidden = false;
 } finally { $('#loginBtn').disabled = false; $('#loginBtn').textContent = '로그인'; }
}

async function load() {
 const sha = await headSha();
 const [content, ...texts] = await Promise.all([readAt(CONTENT, sha), ...PAGES.map((p) => readAt(p, sha))]);
 const list = await gh('/contents/samples?ref=' + sha);
 samples = list.filter((x) => x.type === 'dir').map((x) => x.name).sort();
 base = { sha, content, pages: Object.fromEntries(PAGES.map((p, i) => [p, texts[i]])) };
 saved = parseContent(content); data = clone(saved);
 status('불러왔어요. 고친 뒤 아래 "저장하기"를 누르면 사이트에 반영돼요 (1~2분, 방문자 화면은 최대 10분).');
 render(); dirty();
}

// ── 화면
function field(label, value, onInput, opts = {}) {
 const id = 'f' + Math.random().toString(36).slice(2, 9);
 const input = opts.multi ? el('textarea', { id, rows: opts.rows || 4 }) : el('input', { id, type: 'text', inputmode: opts.inputmode || null });
 input.value = value; input.addEventListener('input', () => { onInput(input.value); dirty(); });
 if (opts.readonly) input.readOnly = true;
 return el('div', {}, el('label', { for: id, text: label }), input, opts.hint ? el('p', { class: 'hint', text: opts.hint }) : null);
}
function select(label, value, options, onChange) {
 const id = 'f' + Math.random().toString(36).slice(2, 9);
 const s = el('select', { id }, ...options.map((o) => el('option', { value: o, text: o })));
 s.value = value; s.addEventListener('change', () => { onChange(s.value); dirty(); });
 return el('div', {}, el('label', { for: id, text: label }), s);
}
function moveTools(arr, i, rerender, removable) {
 const b = (txt, lab, fn, dis) => el('button', { type: 'button', class: 'ghost small', 'aria-label': lab, onclick: fn, disabled: dis || null, text: txt });
 return el('div', { class: 'tools' },
  b('↑', '위로', () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; rerender(); dirty(); }, i === 0),
  b('↓', '아래로', () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; rerender(); dirty(); }, i === arr.length - 1),
  removable ? b('삭제', '삭제', () => { if (confirm('이 항목을 삭제할까요?')) { arr.splice(i, 1); rerender(); dirty(); } }) : null);
}

const priceText = (v) => { const n = num(v); return n ? fmt(n) : '별도 견적'; };
const panels = {
 plans() {
  return [el('p', { class: 'note', text: '플랜 이름 · 순서는 견적 계산기와 연결되어 있어 바꿀 수 없어요. 가격은 숫자만 쓰면 되고, 비우면 "별도 견적"이 돼요.' }),
   ...data.plans.map((p) => el('div', { class: 'item' },
    el('div', { class: 'head' }, el('h3', { text: p[0] + ' · ' + p[1] })),
    el('div', { class: 'grid' },
     field('가격 (원)', num(p[2]) ? fmt(num(p[2])) : '', (v) => { p[2] = priceText(v); p[3] = num(v) ? '원~' : ''; }, { inputmode: 'numeric', hint: '예: 99000 → 99,000원~' }),
     field('제작 기간', data.days[p[1]] || '', (v) => { data.days[p[1]] = v.trim(); }, { hint: '예: 3~7영업일' })),
    field('한 줄 설명', toEdit(p[4]), (v) => { p[4] = fromEdit(v); }),
    field('포함 항목 (한 줄에 하나)', lines(p[5]), (v) => { p[5] = fromLines(v); }, { multi: true, rows: 6 }),
    el('div', { class: 'grid' },
     field('추천 대상', toEdit(p[6]), (v) => { p[6] = fromEdit(v); }),
     field('추천 업종', toEdit(data.inds[p[1]] || ''), (v) => { data.inds[p[1]] = fromEdit(v); })),
    (() => { const id = 'h' + p[1]; const c = el('input', { type: 'checkbox', id }); c.checked = p[7] === 'hot'; c.addEventListener('change', () => { p[7] = c.checked ? 'hot' : ''; dirty(); }); return el('label', { class: 'chk', for: id }, c, '"기업·매장 추천" 표시'); })()))];
 },
 extras() {
  return [el('h2', { text: '추가 서비스' }), el('p', { class: 'note', text: '견적 계산기에서 순서로 쓰여서 항목 추가 · 삭제는 할 수 없어요. 페이지 추가는 개당 단가를 입력하세요. 나머지는 플랜에 포함되지 않을 때만 적용하는 단가입니다. 0원은 무료예요.' }),
   ...data.addons.map((a,i) => el('div', { class: 'item' }, el('div', { class: 'grid' },
    field('이름', toEdit(a[0]), (v) => { a[0] = fromEdit(v); }), field('설명', toEdit(a[1]), (v) => { a[1] = fromEdit(v); })),
    field('가격 (원)', num(a[2]) ? fmt(num(a[2])) : '0', (v) => { a[2] = num(v) ? fmt(num(v)) + '원' : i===0 ? '10,000원' : '선택 시 무료'; }, { inputmode: 'numeric' }))),
   el('h2', { text: '유지보수' }),
   ...data.care.map((c) => el('div', { class: 'item' }, el('div', { class: 'grid' },
    field('이름', toEdit(c[0]), (v) => { c[0] = fromEdit(v); }),
    field('월 요금 (원)', num(c[1]) ? fmt(num(c[1])) : '', (v) => { c[1] = num(v) ? '월 ' + fmt(num(v)) + '원' : '별도 문의'; }, { inputmode: 'numeric' })),
    field('포함 내용 (한 줄에 하나)', lines(c[2]), (v) => { c[2] = fromLines(v); }, { multi: true })))];
 },
 qa() {
  const re = () => render();
  return [el('p', { class: 'note', text: '링크는 [보이는 글자](주소) 형식으로 써요. 예: [가격 안내](pricing.html). 첫 번째 질문은 펼쳐진 상태로 보여요.' }),
   ...data.qa.map((q, i) => el('div', { class: 'item' },
    el('div', { class: 'head' }, el('h3', { text: '질문 ' + (i + 1) }), moveTools(data.qa, i, re, true)),
    field('질문', toEdit(q[0]), (v) => { q[0] = fromEdit(v); }),
    field('답변', toEdit(q[1]), (v) => { q[1] = fromEdit(v); }, { multi: true, rows: 5 }))),
   el('button', { type: 'button', onclick: () => { data.qa.push(['새 질문', '답변을 입력해 주세요.']); re(); dirty(); }, text: '+ 질문 추가' })];
 },
 works() {
  const re = () => render();
  return [el('p', { class: 'note', text: '홈 화면의 대표 포트폴리오예요. 샘플 폴더를 고르면 그 샘플의 화면(thumb.jpg)과 링크가 쓰여요. 4개 기준으로 디자인되어 있어요.' }),
   ...data.works.map((w, i) => el('div', { class: 'item' },
    el('div', { class: 'head' }, el('h3', { text: (i + 1) + '. ' + unesc(w[3]) }), moveTools(data.works, i, re, false)),
    el('div', { class: 'grid' },
     select('샘플 폴더', w[0], samples.includes(w[0]) ? samples : [w[0], ...samples], (v) => { w[0] = v; }),
     select('플랜', w[2], data.plans.map((p) => p[1]), (v) => { w[2] = v; })),
    el('div', { class: 'grid' }, field('이름', toEdit(w[3]), (v) => { w[3] = fromEdit(v); }), field('업종', toEdit(w[1]), (v) => { w[1] = fromEdit(v); })),
    field('주요 기능', toEdit(w[4]), (v) => { w[4] = fromEdit(v); })))];
 },
 policy() {
  return [el('p', { class: 'note', text: '가격 페이지 아래 "안내 사항" 목록이에요. 한 줄에 하나씩 써 주세요.' }),
   el('div', { class: 'item' }, field('안내 사항', lines(data.policy), (v) => { data.policy = fromLines(v); }, { multi: true, rows: 12 }))];
 },
};
function render() {
 for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.tab === tab);
 $('#panel').replaceChildren(...panels[tab]());
}

// ── 바뀐 내용
function changes() {
 const out = [];
 const cmp = (label, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) out.push(label); };
 saved.plans.forEach((p, i) => cmp('플랜 ' + p[1], [p, saved.days[p[1]], saved.inds[p[1]]], [data.plans[i], data.days[p[1]], data.inds[p[1]]]));
 saved.addons.forEach((a, i) => cmp('추가 서비스 ' + unesc(a[0]), a, data.addons[i]));
 saved.care.forEach((c, i) => cmp('유지보수 ' + unesc(c[0]), c, data.care[i]));
 cmp('FAQ', saved.qa, data.qa); cmp('포트폴리오', saved.works, data.works); cmp('안내 문구', saved.policy, data.policy);
 return out;
}
function dirty() {
 const c = data ? changes() : [];
 $('#dirtyMsg').textContent = c.length ? '바뀐 곳 ' + c.length + '개 (저장 전)' : '바뀐 내용 없음';
 $('#dirtyMsg').className = c.length ? 'dirty' : '';
 $('#saveBtn').disabled = !c.length; $('#resetBtn').disabled = !c.length;
}

// 가격 변경 → HTML에 직접 적힌 같은 금액 찾기
function priceChanges() {
 const out = [];
 const add = (label, a, b) => { const x = num(a), y = num(b); if (x && y && x !== y) out.push({ label, old: x, new: y }); };
 saved.plans.forEach((p, i) => add(p[1], p[2], data.plans[i][2]));
 saved.addons.forEach((a, i) => add(unesc(a[0]), a[2], data.addons[i][2]));
 saved.care.forEach((c, i) => add(unesc(c[0]), c[1], data.care[i][1]));
 return out;
}
function allPrices(d) { return [...d.plans.map((p) => num(p[2])), ...d.addons.map((a) => num(a[2])), ...d.care.map((c) => num(c[1]))].filter(Boolean); }
function findMentions(pc) {
 const found = [];
 const counts = {}; for (const v of allPrices(saved)) counts[v] = (counts[v] || 0) + 1;
 for (const ch of pc) {
  const cands = [];
  cands.push([ch.old / 10000 + '만원', ch.new / 10000 + '만원']);
  cands.push([fmt(ch.old) + '원', fmt(ch.new) + '원']);
  for (const file of PAGES) {
   const text = base.pages[file];
   for (const [from, to] of cands) {
    const re = new RegExp('(?<![0-9,.])' + from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'); let m;
    while ((m = re.exec(text))) {
     const ctx = text.slice(Math.max(0, m.index - 70), m.index + from.length + 50).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
     found.push({ file, index: m.index, from, to, label: ch.label, ctx, shared: counts[ch.old] > 1 });
    }
   }
  }
 }
 return found;
}

function confirmSave() {
 const pc = priceChanges(); const mentions = findMentions(pc);
 const body = $('#cfBody'); body.replaceChildren(el('p', { text: '바뀌는 내용:' }), el('ul', { class: 'changes' }, ...changes().map((c) => el('li', { text: c }))));
 const boxes = [];
 if (mentions.length) {
  body.append(el('h3', { text: '페이지에 직접 적힌 같은 금액 (' + mentions.length + '곳)' }),
   el('p', { class: 'hint', text: '검색 결과 · 소개 문장 등에 적힌 금액이에요. 바꿀 곳만 체크하세요. 같은 금액을 쓰는 항목이 여럿이면 기본으로 체크하지 않아요.' }));
  mentions.forEach((m) => {
   const id = 'm' + boxes.length; const c = el('input', { type: 'checkbox', id }); c.checked = !m.shared; boxes.push([c, m]);
   const i = m.ctx.indexOf(m.from);
   body.append(el('label', { class: 'mention', for: id }, c, el('span', {},
    el('b', { text: m.label + ': ' + m.from + ' → ' + m.to }), m.shared ? el('small', { text: '같은 금액을 쓰는 항목이 더 있어요. 문맥을 보고 판단하세요.' }) : null,
    el('small', {}, m.file + ' · …' + m.ctx.slice(0, Math.max(0, i)), el('mark', { text: m.from }), m.ctx.slice(i + m.from.length) + '…'))));
  });
 }
 const changedLabels = pc.map((p) => p.label);
 const warn = DERIVED.filter((d) => d.when.some((w) => changedLabels.includes(w)) && base.pages[d.file].includes(d.find));
 if (warn.length) body.append(el('div', { class: 'note' }, el('b', { text: '계산으로 나온 금액은 자동으로 안 바뀌어요' }), el('ul', { class: 'changes' }, ...warn.map((w) => el('li', { text: w.note + ' — ' + w.file + '의 "' + w.find + '"' }))), el('span', { text: '필요하면 제작자에게 수정을 요청해 주세요.' })));
 const dlg = $('#confirm');
 dlg.onclose = () => { if (dlg.returnValue === 'ok') save(boxes.filter(([c]) => c.checked).map(([, m]) => m)); };
 dlg.returnValue = ''; dlg.showModal();
}

function applyAll(pages, picks, ver) {
 const out = {};
 for (const file of PAGES) {
  let t = pages[file];
  const mine = picks.filter((m) => m.file === file).sort((a, b) => b.index - a.index);
  for (const m of mine) { if (t.substr(m.index, m.from.length) !== m.from) throw new Error('mention moved'); t = t.slice(0, m.index) + m.to + t.slice(m.index + m.from.length); }
  t = t.replace(/assets\/content\.js\?v=[\w-]*/g, 'assets/content.js?v=' + ver); // 방문자 브라우저가 새 내용을 받게
  if (t !== pages[file]) out[file] = t;
 }
 return out;
}

async function commit(baseSha, files, message) {
 const treeSha = (await gh('/git/commits/' + baseSha)).tree.sha;
 const tree = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: treeSha, tree: Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })) }) });
 const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [baseSha] }) });
 await gh('/git/refs/heads/' + BRANCH, { method: 'PATCH', body: JSON.stringify({ sha: c.sha, force: false }) });
 return c.sha;
}

async function save(picks) {
 const btn = $('#saveBtn'); btn.disabled = true; btn.textContent = '저장 중…';
 const what = changes();
 try {
  const ver = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
  const files = { [CONTENT]: buildContent(data), ...applyAll(base.pages, picks, ver) };
  const msg = '관리자 페이지에서 내용 수정: ' + what.join(', ').slice(0, 120);
  let sha;
  try { sha = await commit(base.sha, files, msg); }
  catch (err) {
   if (err.status !== 422 && err.status !== 409) throw err;
   // 그 사이 다른 곳(다른 기기 · 다른 도구)에서 저장소가 바뀜 → 이번에 고치는 파일들이 그대로면 최신 위에 다시 저장
   const now = await headSha();
   const same = await Promise.all(Object.keys(files).map(async (p) => (await readAt(p, now)) === (p === CONTENT ? base.content : base.pages[p])));
   if (!same.every(Boolean)) { const e = new Error('conflict'); e.conflict = true; throw e; }
   sha = await commit(now, files, msg);
  }
  base = { sha, content: files[CONTENT], pages: { ...base.pages, ...Object.fromEntries(Object.entries(files).filter(([p]) => p !== CONTENT)) } };
  saved = clone(data); dirty(); render();
  const check = el('button', { type: 'button', class: 'ghost small', text: '반영 확인', onclick: () => verify(files[CONTENT], check) });
  status(el('span', {}, '저장했어요 (' + what.join(', ') + '). 1~2분 뒤 사이트에 반영돼요. ',
   el('a', { href: 'https://github.com/' + OWNER + '/' + REPO + '/commit/' + sha, target: '_blank', rel: 'noopener', text: '저장 기록 보기' }), ' ', check), 'ok');
 } catch (err) {
  status(err.conflict ? '다른 곳에서 같은 파일이 먼저 바뀌었어요. 고친 내용은 저장하지 않았어요. 바뀐 내용을 메모해 두고 새로고침한 뒤 다시 고쳐 주세요.'
   : err.status === 401 ? '로그인이 만료됐어요. 로그아웃 후 다시 로그인해 주세요. (저장 안 됨)'
   : err.status === 403 || err.status === 404 ? '저장 권한이 없어요. 키의 Contents 권한이 "Read and write"인지 확인해 주세요. (저장 안 됨)'
   : '저장하지 못했어요. 잠시 후 다시 시도해 주세요. (' + (err.message || err) + ')', 'err');
 } finally { btn.textContent = '저장하기'; dirty(); }
}

async function verify(expect, btn) {
 btn.disabled = true; btn.textContent = '확인 중…';
 try {
  const live = await (await fetch('../' + CONTENT + '?t=' + Date.now(), { cache: 'no-store' })).text();
  btn.textContent = live === expect ? '✓ 사이트에 반영됨' : '아직 반영 전 · 1분 뒤 다시 눌러 주세요';
 } catch { btn.textContent = '확인 실패 · 다시 눌러 주세요'; }
 btn.disabled = false;
}

// ── 사이트 내용 ↔ 상담 · 프로젝트 (crm.js)
function mode(m) {
 for (const b of document.querySelectorAll('.modes button')) b.setAttribute('aria-pressed', b.dataset.mode === m);
 $('#siteMode').hidden = m !== 'site'; $('#savebar').hidden = m !== 'site';
 if (m === 'crm') { history.replaceState(null, '', '#crm'); window.OA_CRM.show(); }
 else { history.replaceState(null, '', location.pathname); window.OA_CRM.hide(); }
}
for (const b of document.querySelectorAll('.modes button')) b.addEventListener('click', () => mode(b.dataset.mode));

// ── 연결
$('#loginForm').addEventListener('submit', login);
$('#logout').addEventListener('click', () => { if ((changes().length || (window.OA_CRM && OA_CRM.dirty())) && !confirm('저장하지 않은 내용이 있어요. 로그아웃할까요?')) return; localStorage.removeItem('oaToken'); sessionStorage.removeItem('oaToken'); location.reload(); });
$('#saveBtn').addEventListener('click', confirmSave);
$('#resetBtn').addEventListener('click', () => { if (confirm('저장하지 않은 수정을 모두 되돌릴까요?')) { data = clone(saved); render(); dirty(); } });
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => { tab = b.dataset.tab; render(); });
addEventListener('beforeunload', (e) => { if (data && changes().length) { e.preventDefault(); e.returnValue = ''; } });
if (token) { $('#remember').checked = !!localStorage.getItem('oaToken'); login(); }
window.__oa = { toEdit, fromEdit, findMentions: (pc) => findMentions(pc) }; // 시험용
})();
