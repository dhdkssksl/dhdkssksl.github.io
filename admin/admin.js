/* 오안나니 관리자 페이지
   - GitHub 접근 키로 로그인해 assets/content.js(사이트 내용)를 고치고, 한 번의 커밋으로 저장한다.
   - 키는 이 기기 브라우저에만 저장하고 api.github.com 말고는 보내지 않는다. 외부 스크립트 없음.
   - 플랜 · 추가 서비스 · 유지보수는 견적 계산기가 순서로 계산하므로 추가/삭제/순서 변경을 막는다. */
(() => {
'use strict';
const OWNER = 'dhdkssksl', REPO = 'dhdkssksl.github.io', BRANCH = 'main';
const API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
const CATALOG = 'assets/catalog.js';
const CONTENT = 'assets/content.js';
const PAGES = ['index.html', 'pricing.html', 'faq.html', 'about.html', 'contact.html', 'samples/index.html']; // content.js를 불러오는 페이지 = 가격 문구를 찾는 곳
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
 const [content, catalog, ...texts] = await Promise.all([readAt(CONTENT, sha), readAt(CATALOG, sha), ...PAGES.map((p) => readAt(p, sha))]);
 const list = await gh('/contents/samples?ref=' + sha);
 samples = list.filter((x) => x.type === 'dir').map((x) => x.name).sort();
 base = { sha, content, pages: Object.fromEntries(PAGES.map((p, i) => [p, texts[i]])) };
 base.pages[CATALOG]=catalog;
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
   const text = OA_STATIC.blank(base.pages[file]);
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
 if(data.plans.some((p,i)=>p[2]!==saved.plans[i][2]))body.append(el('p',{class:'note',text:'샘플 목록과 샘플 정보 창의 플랜 가격도 함께 저장해요.'}));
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
  t = OA_STATIC.fill(file, t, data); // 검색 로봇용으로 미리 적어 둔 가격표와 질문 답변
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

// Keep standalone sample dialogs in sync even when they load only catalog.js.
function syncCatalog(files) {
 let text=base.pages[CATALOG],changed=false;
 for(const [i,p] of data.plans.entries()){
  const old=saved.plans[i],price=p[2]+p[3];
  if(price===old[2]+old[3])continue;
  const prefix="['"+old[1]+"','";
  if(old[1]==='LITE')continue; // LITE 템플릿은 샘플 목록이 아니라 lite/에 있음
  const needle=prefix+old[2]+old[3]+"',";
  if(text.split(needle).length!==2||! /^(?:[0-9,]+원~|별도 견적)$/.test(price)){
   throw new Error('샘플 목록의 '+old[1]+' 가격을 확인해 주세요. 자동 변경을 중지했어요.');
  }
  text=text.replace(needle,prefix+price+"',");changed=true;
 }
 if(changed)files[CATALOG]=text;
}

async function save(picks) {
 $('#editor').inert=true; $('#resetBtn').disabled=true; $('#logout').disabled=true;
 const btn = $('#saveBtn'); btn.disabled = true; btn.textContent = '저장 중…';
 const what = changes();
 try {
  const ver = String(Date.now());
  const files = { [CONTENT]: buildContent(data), ...applyAll(base.pages, picks, ver) };
  syncCatalog(files);
  const msg = '관리자 페이지에서 내용 수정: ' + what.join(', ').slice(0, 120);
  let sha;
  try { sha = await commit(base.sha, files, msg); }
  catch (err) {
   if (err.status !== 422 && err.status !== 409) throw err;
   // 그 사이 다른 곳(다른 기기 · 다른 도구)에서 저장소가 바뀜 → 불러온 파일이 모두 그대로면 최신 위에 다시 저장
   const now = await headSha();
   const same = await Promise.all([CONTENT, ...Object.keys(base.pages)].map(async (p) => (await readAt(p, now)) === (p === CONTENT ? base.content : base.pages[p])));
   if (!same.every(Boolean)) { const e = new Error('conflict'); e.conflict = true; throw e; }
   sha = await commit(now, files, msg);
  }
  base = { sha, content: files[CONTENT], pages: { ...base.pages, ...Object.fromEntries(Object.entries(files).filter(([p]) => p !== CONTENT)) } };
  saved = clone(data); assistantReset(); dirty(); render();
  const check = el('button', { type: 'button', class: 'ghost small', text: '반영 확인', onclick: () => verify(files[CONTENT], check) });
  status(el('span', {}, '저장했어요 (' + what.join(', ') + '). 1~2분 뒤 사이트에 반영돼요. ',
   el('a', { href: 'https://github.com/' + OWNER + '/' + REPO + '/commit/' + sha, target: '_blank', rel: 'noopener', text: '저장 기록 보기' }), ' ', check), 'ok');
 } catch (err) {
  status(err.conflict ? '다른 곳에서 같은 파일이 먼저 바뀌었어요. 고친 내용은 저장하지 않았어요. 바뀐 내용을 메모해 두고 새로고침한 뒤 다시 고쳐 주세요.'
   : err.status === 401 ? '로그인이 만료됐어요. 로그아웃 후 다시 로그인해 주세요. (저장 안 됨)'
   : err.status === 403 || err.status === 404 ? '저장 권한이 없어요. 키의 Contents 권한이 "Read and write"인지 확인해 주세요. (저장 안 됨)'
   : '저장하지 못했어요. 편집 내용은 남아 있어요. 잠시 후 다시 시도해 주세요. (' + (err.message || err) + ')', 'err');
  const backup=el('button',{type:'button',class:'ghost small',text:'수정 내용 백업',onclick:()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
   const link=el('a',{href:url,download:'oannani-draft-'+Date.now()+'.json'});
   link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }});
  $('#statusBox').append(' ',backup);
  $('#statusBox').scrollIntoView({block:'center'});
 } finally { $('#editor').inert=false; $('#logout').disabled=false; btn.textContent = '저장하기'; dirty(); }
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

// Local intent retrieval. Only allowlisted fields can produce a draft.
const assistantReset = (() => {
 const box=$('#oaPrompt'), reply=$('#oaReply'), undo=$('#oaUndo');
 let historyEntry=null;
 const normalize=s=>s.toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
 const fail=message=>{throw new Error(message)};
 const names=[['스타터','스타터플랜','스타터형'],['비즈니스','비지니스'],['프로페셔널','프로페셔날'],['이커머스','쇼핑몰'],['엔터프라이즈'],['라이트']];
 const copy=[
  ['사업의 핵심 정보를 한 페이지에 담아 방문자를 상담으로 연결합니다.','한 페이지로 가게를 소개하세요.'],
  ['기업 소개와 위치 안내, 상담 접수를 한곳에 구성합니다.','소개부터 상담까지 한곳에서.'],
  ['게시판과 브랜드 콘텐츠를 직접 운영할 수 있는 홈페이지를 구축합니다.','콘텐츠를 직접 관리하세요.'],
  ['상품과 재고, 주문 및 결제를 통합 관리하는 쇼핑몰을 구축합니다.','상품부터 주문까지 한눈에.'],
  ['기업의 운영 환경에 맞춰 내부 시스템과 외부 서비스를 연동합니다.','사내 시스템과 서비스를 연결하세요.'],
  ['업종별 템플릿에 가게 정보를 담아 빠르게 홈페이지를 완성합니다.','템플릿으로 빠르게 시작하세요.']
 ];
 const training={
  price:['가격','요금','비용','금액','기본가','판매가','단가','얼마','가격을 수정','가격을 바꿔줘','가격 변경','월 요금'],
  period:['제작 기간','작업 기한','개발 기간','납기','소요 시간','제작일','제작 일정','며칠 걸려'],
  intro:['설명','소개','소개 문구','한 줄 요약','카피','한줄 설명','홍보 문구','설명을 바꿔줘','문구를 변경'],
  audience:['추천 대상','주요 고객','고객층','추천 고객','타깃','대상'],
  industry:['추천 업종','업종','분야','사업 분야'],
  title:['이름','상호','브랜드명','제목'],
  features:['주요 기능','기능','기능 소개']
 };
 // Character bigram nearest neighbour, fitted from Korean command examples.
 function features(s){
  const a=new Map(),t=normalize(s);
  for(let i=0;i<t.length;i++)for(const size of [1,2]){
   if(i+size>t.length)continue;
   const k=t.slice(i,i+size);a.set(k,(a.get(k)||0)+size);
  }
  const len=Math.hypot(...a.values())||1;
  for(const [k,v] of a)a.set(k,v/len);
  return a;
 }
 const examples=Object.entries(training).flatMap(([key,list])=>list.map(s=>[key,features(s)]));
 function classify(query){
  const x=features(query),scores={};
  for(const [key,y] of examples){
   let dot=0;for(const [k,v] of y)dot+=v*(x.get(k)||0);
   scores[key]=Math.max(scores[key]||0,dot);
  }
  const ranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]);
  return ranked[0][1]>=.46 && ranked[0][1]-ranked[1][1]>.09?ranked[0][0]:null;
 }
 const textValue=s=>{
  if(!s||s.length>360||/[<>]/.test(s))fail('새 문구를 360자 이내의 일반 텍스트로 입력해 주세요.');
  return esc(s);
 };
 function money(t,old){
  const invalid=()=>fail('최종 가격을 원 단위로 적어 주세요. 예시 12만원, 12만 5천원, 125,000원');
  if(/[+%/억백조~$€¥₩]|할인|인상|인하|줄여|늘려|추가로|마이너스|[-−]\s*\d|씩|만큼|더\s*(?:올|내)|달러|퍼센트|엔화|위안|개월|[0-9]\s*(?:배|회|주|일|개|년|페이지)|(?:올려|내려|올리|내리)/.test(t.replace(/조정/g,'').replace(/(?:으로|로)\s*(?:올려|내려|올리|내리)/g,'')))invalid();
  const tokens=[...t.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(만|천)?\s*(?:원)?/g)];
  if(!tokens.length)return null;
  const parts=t.split(/에서|→|->/);
  if(parts.length>2)invalid();
  const amounts=parts.map(part=>{
   const start=part.search(/\d/);
   if(start<0||/[.,-]\s*$/.test(part.slice(0,start)))invalid();
   const match=part.slice(start).match(/^(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d+))?\s*(?:(만)(?:\s*([1-9])\s*천)?|(천))?\s*(?:원)?\s*(?:(?:으로|로|에|부터)\s*)?(?:(?:변경|수정|설정|조정|바꿔|바꾸어|올려|내려|맞춰|해)\s*(?:해\s*)?(?:줘요?|주세요|주세요\.)?)?[.! ]*$/);
   if(!match)invalid();
   const [,whole,fraction,man,extra,thousand]=match;
   const places=man?4:thousand?3:0;
   if(fraction&&(!places||fraction.length>places||extra))invalid();
   const amount=Number(whole.replace(/,/g,'')+(fraction||'').padEnd(places,'0'))+Number(extra||0)*1000;
   if(!Number.isSafeInteger(amount)||amount<1||amount>999999999)invalid();
   return amount;
  });
  if(amounts.length===2&&amounts[0]!==num(old))fail('현재 금액은 '+old+'입니다. 시작 금액을 확인해 주세요.');
  return fmt(amounts.at(-1));
 }
 function parse(line,d){
  const quote=line.match(/["“'‘]([^"”'’]+)["”'’]/);
  const head=(quote?line.slice(0,quote.index):line).trim();
  if(quote && /말고|하지\s*마|바꾸지|변경하지/.test(line.slice(quote.index+quote[0].length)))fail('변경할 문구 한 개만 입력해 주세요.');
  const h=normalize(head);
  if((line.match(/["“”]/g)||[]).length>2&&!/^FAQ\s*추가/i.test(head))fail('한 줄에는 변경할 새 문구만 한 쌍의 따옴표로 묶어 주세요.');
  if(/삭제|취소|말고|하지마|바꾸지|변경하지|코드|비밀번호|토큰|일괄|전체변경/.test(h))fail('삭제나 일괄 수정은 지원하지 않아요. 바꿀 항목만 적어 주세요.');
  const result=(key,label,before,after,tab,set)=>{
   if(after==null)return {key,label,before,tab};
   if(before===after)fail(label+'은 이미 같은 값이에요.');
   set(after);return {key,label,before,after,tab};
  };
  function prose(key,label,row,col,tab,value=quote?.[1]){
   return result(key,label,toEdit(row[col]),value==null?null:toEdit(textValue(value)),tab,()=>{row[col]=textValue(value)});
  }
  if(/^(faq|자주묻는질문|질문|답변)/.test(h)){
   const pair=line.match(/^(?:FAQ|자주\s*묻는\s*질문)\s*추가\s*[:：]?\s*(.+?)\s*\|\s*(.+)$/i);
   if(pair){
    if(d.qa.some(x=>normalize(toEdit(x[0]))===normalize(pair[1])))fail('같은 질문이 이미 있어요.');
    const q=[textValue(pair[1]),textValue(pair[2])];
    return result('new'+d.qa.length,'FAQ 추가','새 항목',pair[1]+'\n'+pair[2],'qa',()=>d.qa.push(q));
   }
   const n=h.match(/^(?:faq|자주묻는질문|질문|답변)(\d+)/);
   const term=h.replace(/^(faq|자주묻는질문|질문|답변)/,'').replace(/(찾아줘|보여줘|알려줘|검색|질문|답변|수정|변경|을|를)+$/,'');
   const hits=d.qa.map((q,i)=>[i,q]).filter(([i,q])=>n?i+1===Number(n[1]):term&&normalize(q[0]).includes(term));
   if(hits.length!==1)fail(hits.length?'질문 번호를 골라 다시 입력해 주세요.\n'+hits.map(([i,q])=>(i+1)+'. '+toEdit(q[0])).join('\n'):'FAQ 1번 답변을 “새 답변”으로 변경 또는 FAQ 추가 질문 | 답변 형식으로 적어 주세요.');
   const [i,q]=hits[0],col=/질문(?:을|만)?$/.test(h)?0:1;
   return prose('qa'+i+col,'FAQ '+(i+1)+' · '+toEdit(q[0])+(col?' 답변':' 질문'),q,col,'qa');
  }
  const numbered=h.match(/^(안내문구|안내사항|정책|포트폴리오|대표작)(\d+)/);
  if(numbered){
   const i=Number(numbered[2])-1;
   if(!/포트폴리오|대표작/.test(numbered[1])){
    if(!d.policy[i])fail('안내 문구 번호를 확인해 주세요.');
    return prose('policy'+i,'안내 문구 '+(i+1),d.policy,i,'policy');
   }
   const col={title:3,features:4,industry:1}[classify(h.slice(numbered[0].length))];
   if(!d.works[i]||!col)fail('포트폴리오 번호와 이름, 업종, 주요 기능 중 하나를 적어 주세요.');
   return prose('works'+i+col,'포트폴리오 '+(i+1)+' · '+({1:'업종',3:'이름',4:'주요 기능'})[col],d.works[i],col,'works');
  }
  const targets=[];
  function add(group,rows,aliases){
   rows.forEach((row,i)=>{
    const label=toEdit(row[group==='plans'?1:0]);
    const alias=[label,...aliases[i]].map(normalize).filter(Boolean).sort((a,b)=>b.length-a.length).find(a=>h.includes(a));
    if(alias)targets.push({group,i,label,alias,row});
   });
  }
  add('plans',d.plans,names);
  add('addons',d.addons,[['페이지추가'],['애니메이션'],['다국어'],['예약기능','예약시스템'],['회원가입'],['api연동']]);
  add('care',d.care,[['베이직'],['스탠다드','스탠더드'],['프리미엄']]);
  if(targets.length!==1)fail(targets.length?'여러 항목을 찾았어요. 한 줄에 하나씩 나눠 주세요.':'대상을 찾지 못했어요. 플랜 이름, 옵션 이름 또는 FAQ 번호를 적어 주세요.');
  const {group,i,label,alias,row}=targets[0],key=group+i;
  const plan=group==='plans',tab=plan?'plans':'extras';
  const rest=h.replace(alias,'').replace(/^(플랜|유지보수|의|을|를|은|는)+/,'');
  const kind=classify(rest.replace(/\d+.*$/,'').replace(/(으로|으로좀|을|를|좀|더|보여줘|찾아줘|알려줘)$/,''));
  const period=head.match(/(\d{1,3})\s*(?:[~～-]\s*(\d{1,3}))?\s*(영업일|일|주)/);
  if(plan&&(kind==='period'||period)){
   if(period&&(/(?:[-−.]\s*\d+)(?:영업일|일|주)/.test(head.replace(/\d+\s*-\s*\d+/,'1'))||/늘려|줄여|단축|연장|추가로|더\s*길게|가격|요금/.test(head)))fail('증감 기간이 아닌 최종 기간을 적어 주세요.');
   if(period&&head.replace(period[0],'').match(/\d/))fail('최종 제작 기간 하나만 입력해 주세요.');
   if(period&&(+period[1]<1||+period[1]>+(period[2]||period[1])||/원/.test(head)))fail('제작 기간을 하나만 정확히 입력해 주세요.');
   return result(key+'days',label+' 제작 기간',d.days[label],period?period[0].replace(/\s/g,''):null,tab,v=>{d.days[label]=v});
  }
  if(quote&&kind==='price')fail('금액은 따옴표 없이 입력해 주세요.');
  if(kind==='price'||(!quote&&/\d/.test(head)&&!kind)){
   if(/수정횟수|페이지수|개국어|사진|색상|할부|분납|개월/.test(h)||(!kind&&!/원|만원|천원|만\s*(?:으로|$)/.test(head)))fail('가격인지 확인할 수 없어요. 항목과 최종 금액을 적어 주세요.');
   const col=group==='care'?1:2,old=row[col],value=money(head,old);
   const after=value==null?null:plan?value:group==='care'?'월 '+value+'원':value+'원';
   const change=result(key+'price',label+' 가격',old,after,tab,v=>{row[col]=v;if(plan)row[3]='원~'});
   if(plan){change.before=old+(num(old)?'원~':'');if(after)change.after+='원~'}
   return change;
  }
  if(plan&&kind==='industry')return prose(key+'inds',label+' 추천 업종',d.inds,label,tab);
  if(plan&&kind==='audience')return prose(key+'who',label+' 추천 대상',row,6,tab);
  if(plan&&(/전문적|짧게|간결하게/.test(h)||kind==='intro')){
   const v=quote?.[1]??(/전문적/.test(h)?copy[i][0]:/짧게|간결하게/.test(h)?copy[i][1]:null);
   return prose(key+'intro',label+' 한 줄 설명',row,4,tab,v);
  }
  if(group==='addons'&&kind==='intro')return prose(key+'intro',label+' 설명',row,1,tab);
  fail('수정할 항목과 값을 적어 주세요. 예시 버튼을 누르면 입력 방법을 볼 수 있어요.');
 }
 const tell=(...nodes)=>{reply.hidden=false;reply.replaceChildren(...nodes)};
 function problem(message,index){
  const edit=el('button',{type:'button',text:'입력한 줄 수정',onclick:()=>{
   const lines=box.value.split('\n');
   let start=0,remaining=index;
   for(const line of lines){
    if(line.trim()&&remaining--===0){box.focus();box.setSelectionRange(start,start+line.length);break}
    start+=line.length+1;
   }
  }});
  tell(el('p',{text:message}),edit);
  reply.scrollIntoView({block:'nearest'});
 }
 const snapshot=()=>JSON.stringify(data);
 // Index editable copy only. Never index credentials, free-form HTML, or CRM records.
 function lookup(term){
  const needle=normalize(term),hits=[];
  if(needle.length<2)return tell('찾을 문구를 두 글자 이상 적어 주세요.');
  const add=(target,current,cmd=target)=>{
   const value=toEdit(current);
   if(normalize(target+' '+value).includes(needle))hits.push({target,value,cmd});
  };
  data.plans.forEach(p=>{
   const name=p[1];
   add(name+' 설명',p[4]);add(name+' 추천 대상',p[6]);add(name+' 추천 업종',data.inds[name]||'');
   add(name+' 가격',p[2]+p[3]);add(name+' 제작 기간',data.days[name]||'');
  });
  data.addons.forEach(a=>{add(toEdit(a[0])+' 설명',a[1]);add(toEdit(a[0])+' 가격',a[2])});
  data.care.forEach(c=>add(toEdit(c[0])+' 월 요금',c[1]));
  data.qa.forEach(([q,a],i)=>{
   const name='FAQ '+(i+1)+'번';
   add(name+' 질문',q);add(name+' 답변 · '+toEdit(q),a,name+' 답변');
  });
  data.policy.forEach((x,i)=>add('안내 문구 '+(i+1)+'번',x));
  data.works.forEach((w,i)=>['이름','업종','주요 기능'].forEach((k,j)=>add('포트폴리오 '+(i+1)+'번 '+k,w[[3,1,4][j]])));
  if(!hits.length)return tell('편집 가능한 내용에서 찾지 못했어요. 더 짧은 검색어로 시도해 주세요.');
  const results=hits.map(({target,value,cmd})=>{
   const use=el('button',{type:'button',text:'이 항목 수정',onclick:()=>{
    const numeric=/(가격|요금|기간)$/.test(cmd);
    const part=numeric?value.replace(/~$/,''):value;
    const prefix=cmd+' '+(numeric?'':'“');
    fill(prefix+part+(numeric?'':'”'));
    box.setSelectionRange(prefix.length,prefix.length+part.length);
    box.scrollIntoView({block:'center'});
   }});
   return el('div',{class:'oa-match'},el('strong',{text:target}),el('p',{text:value}),use);
  });
  tell('검색 결과 '+hits.length+'건',...results);
 }

 const reset=()=>{historyEntry=null;undo.hidden=true;reply.hidden=true;reply.replaceChildren();box.value=''};
 const fill=value=>{box.value=value;reply.hidden=true;box.focus()};
 for(const button of $('#oaExamples').children)button.onclick=()=>fill(button.dataset.example);
 for(const example of ['추가 페이지 가격을 15,000원으로','베이직 월 요금 12,000원','비즈니스 설명을 “브랜드와 고객을 연결합니다”로 변경','FAQ 1번 답변을 “사진이 없어도 상담할 수 있어요.”로 변경','FAQ 추가 방문 상담도 가능한가요? | 방문 전 문자로 일정을 확인해 주세요.','포트폴리오 1번 이름을 “솔빛 카페”로 변경','안내 문구 1번 보여줘']){
  $('#oaMore').append(el('button',{type:'button',text:example,onclick:()=>fill(example)}));
 }
 box.oninput=()=>{reply.hidden=true;reply.replaceChildren()};
 box.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('#oaAsk').requestSubmit()}};
 undo.onclick=()=>{
  if(!historyEntry)return;
  if(snapshot()!==historyEntry.after)return tell('직접 편집한 내용이 있어요. 이후 수정 사항을 보호하기 위해 취소하지 않았어요.');
  data=historyEntry.before;render();dirty();reset();tell('직전 요청을 취소했어요. 그 전에 편집한 내용은 유지했어요.');
 };
 $('#oaAsk').onsubmit=e=>{
  e.preventDefault();
  if(!data)return;
  const request=box.value.trim(),rows=request.split(/\n/).map(x=>x.trim()).filter(Boolean);
  if(!rows.length||rows.length>8)return tell('한 번에 1~8줄까지 요청할 수 있어요.');
  const search=request.match(/^(?:검색|찾기)\s*[:：]?\s*(.+)$/i)||request.match(/^(.+?)\s*(?:문구를? )?찾아줘$/);
  if(rows.length===1&&search)return lookup(search[1].replace(/^FAQ\s+/i,''));
  const before=snapshot(),draft=clone(data),list=[];
  for(const line of rows){
   try{
    const item=parse(line,draft);
    if(list.some(other=>other.key===item.key))fail('같은 항목은 한 번만 적어 주세요.');
    if(rows.length>1&&item.after==null)fail('변경할 값이 빠졌어요.');
    list.push(item);
   }catch(error){return problem((rows.length>1?(list.length+1)+'번째 줄 · ':'')+error.message,list.length)}
  }
  if(list[0].after==null){
   const a=list[0];
   return tell(el('strong',{text:a.label}),a.before,el('p',{text:'조회만 했어요. 문구 변경은 새 내용을 따옴표로 감싸 주세요.'}));
  }
  const checks=list.map(item=>el('input',{type:'checkbox',checked:true,'aria-label':item.label+' 적용'}));
  const accept=el('button',{type:'button',class:'oa-accept',text:'편집기에 적용',onclick:()=>{
   if(snapshot()!==before||box.value.trim()!==request)return tell('편집 내용이 달라졌어요. 변경안 보기를 다시 눌러 주세요.');
   const chosen=rows.filter((_,i)=>checks[i].checked);
   if(!chosen.length)return;
   const next=clone(data);
   let applied;
   try { applied=chosen.map(line=>parse(line,next)); }
   catch {return tell('선택한 항목이 서로 연결되어 있어요. 한 건씩 다시 검토해 주세요.')}
   historyEntry={before:data,after:JSON.stringify(next)};
   data=next;tab=applied[0].tab;render();dirty();
   box.value=rows.filter((_,i)=>!checks[i].checked).join('\n');undo.hidden=false;
   tell(applied.length+'건을 편집기에 적용했어요.'+(box.value?' 선택하지 않은 요청은 입력란에 남겼어요.':'')+' 하단 저장하기에서 최종 확인하면 공개 사이트에 반영돼요.');
   undo.focus({preventScroll:true});
  }});
  function count(){
   const n=checks.filter(c=>c.checked).length;
   accept.disabled=!n;
   accept.textContent=n?'선택 '+n+'건 적용':'항목을 선택해 주세요';
  }
  checks.forEach(c=>c.onchange=count);count();
  tell(el('p',{text:'변경안 '+list.length+'건 · 아직 저장되지 않았어요.'}),
   ...list.flatMap((a,i)=>[el('label',{class:'oa-pick'},checks[i],a.label),el('del',{text:'현재  '+a.before}),el('ins',{text:'변경  '+a.after})]),
   el('div',{class:'oa-actions'},el('button',{type:'button',text:'취소',onclick:()=>{reply.hidden=true;reply.replaceChildren();box.focus()}}),accept));
  reply.scrollIntoView({block:'nearest'});
 };
 return reset;
})();

// ── 연결
$('#loginForm').addEventListener('submit', login);
$('#logout').addEventListener('click', () => { if ((changes().length || (window.OA_CRM && OA_CRM.dirty())) && !confirm('저장하지 않은 내용이 있어요. 로그아웃할까요?')) return; localStorage.removeItem('oaToken'); sessionStorage.removeItem('oaToken'); location.reload(); });
$('#saveBtn').addEventListener('click', confirmSave);
$('#resetBtn').addEventListener('click', () => { if (confirm('저장하지 않은 수정을 모두 되돌릴까요?')) { data = clone(saved); assistantReset(); render(); dirty(); } });
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => { tab = b.dataset.tab; render(); });
addEventListener('beforeunload', (e) => { if (data && changes().length) { e.preventDefault(); e.returnValue = ''; } });
if (token) { $('#remember').checked = !!localStorage.getItem('oaToken'); login(); }
window.__oa = { toEdit, fromEdit, findMentions: (pc) => findMentions(pc) }; // 시험용
})();
