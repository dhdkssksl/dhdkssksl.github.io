/* 오안나니 관리자 — 상담 · 프로젝트 관리 (2단계)
   - 고객 정보는 이 브라우저에서 암호(대표님만 아는 문장)로 암호화한 뒤, 전용 비공개 저장소 oannani-crm의 crm.enc.json 한 파일에 저장한다.
   - 암호와 풀린 내용은 메모리에만 둔다 (저장소 · 브라우저 저장 공간 · 커밋 메시지에 남기지 않음). 새로고침 · 잠그기 · 15분 미사용이면 사라진다.
   - 암호화: PBKDF2-SHA256(600,000회)로 키를 만들고 AES-GCM 256으로 암호화. 암호를 잊으면 아무도 복구할 수 없다.
   - 저장소가 공개로 되어 있으면 저장하지 않는다. */
(() => {
'use strict';
const OWNER = 'dhdkssksl', REPO = 'oannani-crm', PATH = 'crm.enc.json';
const API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
const ITER = 600000, MINLEN = 10, IDLE_MS = 15 * 60 * 1000;
const AAD = new TextEncoder().encode('oannani-crm/v1');
const CS = ['신규', '상담 중', '견적 발송', '계약', '보류', '종료'], CS_ACTIVE = CS.slice(0, 3);
const PS = ['계약', '제작 중', '검수 중', '고객 검수', '납품 완료', '유지보수', '중단'], PS_ACTIVE = PS.slice(0, 4);
const PLANS = ['미정', 'STARTER', 'BUSINESS', 'PROFESSIONAL', 'E-COMMERCE', 'ENTERPRISE'];
const CHANNELS = ['문자', '전화', '소개', '홈페이지', '기타'];
const PAYS = [['계약금 50%', 0.5], ['중도금 30%', 0.3], ['잔금 20%', 0.2]];

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } for (const k of kids) if (k != null && k !== false) e.append(k); return e; };
const fmt = (n) => (Number(n) || 0).toLocaleString('ko-KR');
const num = (s) => { const d = String(s ?? '').replace(/[^\d]/g, ''); return d ? Number(d) : 0; };
const uid = () => Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
const fid = () => 'c' + Math.random().toString(36).slice(2, 9);
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const dday = (s) => { if (!s) return ''; const n = Math.round((new Date(s + 'T00:00:00') - new Date(ymd() + 'T00:00:00')) / 864e5); return n === 0 ? 'D-day' : n > 0 ? 'D-' + n : Math.abs(n) + '일 지남'; };
const telDigits = (s) => String(s || '').replace(/[^\d+]/g, '');

// ── 암호화
const b64 = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function deriveKey(pass, salt, iter) {
 const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
 return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(obj, k, kd) {
 const iv = crypto.getRandomValues(new Uint8Array(12));
 const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: AAD }, k, new TextEncoder().encode(JSON.stringify(obj)));
 return JSON.stringify({ format: 'oannani-crm', v: 1, note: '암호화된 상담·프로젝트 기록입니다. 직접 고치지 마세요 (고치면 열 수 없게 됩니다).', kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: kd.iterations, salt: kd.salt }, cipher: { name: 'AES-GCM', iv: b64(iv) }, data: b64(ct) }, null, 1) + '\n';
}
function parseFile(text) {
 const f = JSON.parse(text);
 if (f.format !== 'oannani-crm' || f.v !== 1 || !f.kdf || !f.cipher || !f.data) throw new Error('format');
 return f;
}
async function unseal(f, k) {
 const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.cipher.iv), additionalData: AAD }, k, unb64(f.data));
 return JSON.parse(new TextDecoder().decode(pt));
}

// ── GitHub
const token = () => localStorage.getItem('oaToken') || sessionStorage.getItem('oaToken') || '';
async function gh(path, opts = {}) {
 const r = await fetch(API + path, { ...opts, cache: 'no-store', headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } });
 if (!r.ok) { const e = new Error('github ' + r.status); e.status = r.status; throw e; }
 return r.json();
}
let branch = 'main';
async function getFile() { // { text, sha } 또는 null(아직 없음). 파일이 1MB를 넘으면 raw로 받는다
 try {
  const j = await gh('/contents/' + PATH + '?ref=' + encodeURIComponent(branch));
  let text = j.content ? new TextDecoder().decode(unb64(j.content.replace(/\s/g, ''))) : '';
  if (!text) { const r = await fetch(API + '/contents/' + PATH + '?ref=' + encodeURIComponent(branch), { cache: 'no-store', headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github.raw+json' } }); text = await r.text(); }
  return { text, sha: j.sha };
 } catch (e) { if (e.status === 404) return null; throw e; }
}
async function putFile(text, sha, message) {
 const r = await gh('/contents/' + PATH, { method: 'PUT', body: JSON.stringify({ message, content: b64(new TextEncoder().encode(text)), branch, ...(sha ? { sha } : {}) }) });
 return r.content.sha;
}

// ── 상태
let phase = 'idle';  // idle · checking · noaccess · public · readonly · setup · locked · open · error
let phaseMsg = '';
let key = null, kdf = null, file = null; // file = { text, sha }
let db = null, savedJson = '';
const changed = new Set(), deleted = new Set();
let tab = 'summary', editing = null, q = '', cFilter = '진행 중', pFilter = '진행 중';
let lastAct = Date.now(), busy = false;

const isDirty = () => !!db && (JSON.stringify(db) !== savedJson);
function touch(rec) { rec.updated = new Date().toISOString(); changed.add(rec.id); bar(); }
function bar() {
 const b = $('#crmBar'); if (!b) return;
 b.hidden = phase !== 'open' || !visible;
 const d = isDirty();
 $('#crmMsg').textContent = busy ? '저장 중…' : d ? '저장하지 않은 수정이 있어요' : '모두 저장됨';
 $('#crmMsg').className = d ? 'dirty' : '';
 $('#crmSave').disabled = !d || busy;
}
function say(msg, kind) { const s = $('#crmStatus'); if (!s) return; s.textContent = msg; s.className = 'status card' + (kind ? ' ' + kind : ''); s.hidden = !msg; }

// ── 시작: 저장소 확인 → 파일 확인
let visible = false;
async function show() {
 visible = true; $('#crm').hidden = false;
 if (phase === 'idle' || phase === 'noaccess' || phase === 'error') await check(); else render();
}
function hide() { visible = false; $('#crm').hidden = true; bar(); }
async function check() {
 phase = 'checking'; render();
 try {
  const repo = await gh('');
  branch = repo.default_branch || 'main';
  if (!repo.private) { phase = 'public'; return render(); }
  if (!repo.permissions || !repo.permissions.push) { phase = 'readonly'; return render(); }
  file = await getFile();
  if (!file) phase = 'setup';
  else { parseFile(file.text); phase = 'locked'; }
 } catch (e) {
  if (e.status === 404 || e.status === 403) phase = 'noaccess';
  else if (e.message === 'format' || e instanceof SyntaxError) { phase = 'error'; phaseMsg = '저장된 파일(crm.enc.json)의 형식이 맞지 않아요. 누군가 직접 고쳤을 수 있어요. 제작자에게 문의해 주세요 — 저장소의 이전 기록으로 되돌릴 수 있어요.'; }
  else if (e.status === 401) { phase = 'error'; phaseMsg = '로그인이 만료됐어요. 로그아웃 후 다시 로그인해 주세요.'; }
  else { phase = 'error'; phaseMsg = '연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'; }
 }
 render();
}

async function setup(pass) {
 const salt = crypto.getRandomValues(new Uint8Array(16));
 kdf = { iterations: ITER, salt: b64(salt) };
 key = await deriveKey(pass, salt, ITER);
 const empty = { v: 1, consults: [], projects: [] };
 const text = await seal(empty, key, kdf);
 const sha = await putFile(text, null, '상담·프로젝트 기록 파일 만들기 (암호화)');
 file = { text, sha }; db = empty; savedJson = JSON.stringify(db); changed.clear(); deleted.clear();
 phase = 'open'; tab = 'summary'; lastAct = Date.now();
}
async function unlock(pass) {
 file = await getFile() || file;
 const f = parseFile(file.text);
 const k = await deriveKey(pass, unb64(f.kdf.salt), f.kdf.iterations);
 let d; try { d = await unseal(f, k); } catch { const e = new Error('wrong'); e.wrong = true; throw e; }
 key = k; kdf = { iterations: f.kdf.iterations, salt: f.kdf.salt };
 db = { v: 1, consults: d.consults || [], projects: d.projects || [] }; savedJson = JSON.stringify(db); changed.clear(); deleted.clear();
 phase = 'open'; lastAct = Date.now();
}
function lock(reason) {
 key = null; db = null; savedJson = ''; changed.clear(); deleted.clear(); editing = null;
 phase = 'locked'; render(); if (reason) say(reason);
}

// ── 저장 (다른 기기에서 먼저 저장했으면 기록 단위로 합친다)
function merge(remote, local) {
 const out = { v: 1, consults: [], projects: [] };
 for (const kind of ['consults', 'projects']) {
  const map = new Map((remote[kind] || []).map((r) => [r.id, r]));
  for (const r of local[kind]) if (changed.has(r.id)) map.set(r.id, r);
  for (const id of deleted) map.delete(id);
  out[kind] = [...map.values()];
 }
 return out;
}
async function save() {
 if (!isDirty() || busy) return;
 busy = true; bar();
 const msg = '관리자: 상담·프로젝트 기록 저장 (암호화)';
 try {
  let toSave = db, text = await seal(toSave, key, kdf), sha, merged = false;
  try { sha = await putFile(text, file.sha, msg); }
  catch (e) {
   if (e.status !== 409 && e.status !== 422) throw e;
   const cur = await getFile(); if (!cur) throw e;
   let remote; try { remote = await unseal(parseFile(cur.text), key); } catch { const x = new Error('pass changed'); x.passChanged = true; throw x; }
   toSave = merge(remote, db); text = await seal(toSave, key, kdf);
   sha = await putFile(text, cur.sha, msg);
   db = toSave; if (editing && !findRec(editing.kind, editing.id)) editing = null;
   merged = true;
  }
  file = { text, sha }; savedJson = JSON.stringify(db); changed.clear(); deleted.clear();
  render(); say(merged ? '다른 기기에서 먼저 저장한 내용이 있어서 함께 합쳐 저장했어요.' : '저장했어요.', 'ok');
 } catch (e) {
  say(e.passChanged ? '다른 기기에서 암호가 바뀌었어요. 이번 수정은 저장하지 않았어요. 고친 내용을 메모한 뒤 잠그고 새 암호로 다시 열어 주세요.'
   : e.status === 401 ? '로그인이 만료됐어요. 고친 내용은 저장하지 않았어요. 이 화면을 닫지 말고 다른 탭에서 다시 로그인한 뒤 저장해 보세요.'
   : e.status === 403 || e.status === 404 ? '저장 권한이 없어요. 접근 키에 oannani-crm 저장소와 Contents "Read and write" 권한이 있는지 확인해 주세요. (저장 안 됨)'
   : '저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요. (저장 안 됨)', 'err');
 } finally { busy = false; bar(); }
}

async function changePass(oldPass, newPass) {
 const f = parseFile(file.text);
 const k = await deriveKey(oldPass, unb64(f.kdf.salt), f.kdf.iterations);
 try { await unseal(f, k); } catch { const e = new Error('wrong'); e.wrong = true; throw e; }
 const salt = crypto.getRandomValues(new Uint8Array(16));
 const nk = { iterations: ITER, salt: b64(salt) }, nkey = await deriveKey(newPass, salt, ITER);
 const text = await seal(db, nkey, nk);
 const sha = await putFile(text, file.sha, '관리자: 상담·프로젝트 기록 암호 변경');
 key = nkey; kdf = nk; file = { text, sha };
}

// ── 기록
const findRec = (kind, id) => db[kind].find((r) => r.id === id);
function newConsult() {
 const now = new Date().toISOString();
 const c = { id: uid(), created: now, updated: now, date: ymd(), name: '', phone: '', channel: '문자', industry: '', plan: '미정', budget: '', status: '신규', next: '', memo: '', projectId: '' };
 db.consults.unshift(c); touch(c); return c;
}
function newProject(from) {
 const now = new Date().toISOString();
 const p = { id: uid(), created: now, updated: now, name: from ? (from.name || '고객') + ' 홈페이지' : '', client: from ? from.name : '', phone: from ? from.phone : '', plan: from && from.plan !== '미정' ? from.plan : 'STARTER', amount: 0,
  pays: (from?.plan==='STARTER' ? [['계약금 50%'],['잔금 50%']] : PAYS).map(([label]) => ({ label, amount: 0, due: '', paid: '' })), status: '계약', start: ymd(), due: '', preview: '', care: 0, memo: '', consultId: from ? from.id : '' };
 db.projects.unshift(p); touch(p);
 if (from) { from.projectId = p.id; if (from.status !== '계약') from.status = '계약'; touch(from); }
 return p;
}
function remove(kind, id) {
 db[kind] = db[kind].filter((r) => r.id !== id); changed.delete(id); deleted.add(id);
 if (kind === 'projects') for (const c of db.consults) if (c.projectId === id) { c.projectId = ''; touch(c); }
 bar();
}
const paidSum = (p) => p.pays.reduce((s, x) => s + (x.paid ? x.amount : 0), 0);

// ── 화면 조각
function field(rec, k, label, opt = {}) {
 const id = fid(); let input;
 if (opt.options) { input = el('select', { id }, ...opt.options.map((o) => el('option', { value: o, text: o }))); input.value = rec[k] ?? ''; }
 else if (opt.multi) { input = el('textarea', { id, rows: opt.rows || 4 }); input.value = rec[k] || ''; }
 else { input = el('input', { id, type: opt.type || 'text', inputmode: opt.money ? 'numeric' : opt.inputmode || null, autocomplete: 'off', placeholder: opt.ph || null }); input.value = opt.money ? (rec[k] ? fmt(rec[k]) : '') : (rec[k] || ''); }
 const on = () => { const v = opt.money ? num(input.value) : input.value; if (rec[k] === v) return; rec[k] = v; touch(opt.owner || rec); if (opt.after) opt.after(); };
 input.addEventListener('input', on); input.addEventListener('change', on);
 if (opt.money) input.addEventListener('blur', () => { input.value = rec[k] ? fmt(rec[k]) : ''; });
 return el('div', { class: opt.cls || null }, el('label', { for: id, text: label }), input, opt.hint ? el('p', { class: 'hint', text: opt.hint }) : null);
}
const btn = (text, onclick, cls = 'ghost small', extra = {}) => el('button', { type: 'button', class: cls, onclick, text, ...extra });
function quick(rec) { // 연락처를 넣는 즉시 문자 · 전화 링크
 const box = el('p', { class: 'quick' });
 const upd = () => { const d = telDigits(rec.phone); box.hidden = d.length < 8; box.replaceChildren(el('a', { href: 'sms:' + d, text: '문자 보내기' }), el('a', { href: 'tel:' + d, text: '전화 걸기' })); };
 upd(); return [box, upd];
}
const badge = (s) => el('span', { class: 'badge b' + Math.max(0, [...CS, ...PS].indexOf(s)), text: s });
function open(kind, id) { editing = { kind, id }; render(); const h = $('#crm h2[tabindex]'); if (h) h.focus(); }
function back() { editing = null; render(); }

function summary() {
 const T = ymd(), M = T.slice(0, 7);
 const act = db.consults.filter((c) => CS_ACTIVE.includes(c.status));
 const call = act.filter((c) => c.next && c.next <= T).sort((a, b) => a.next.localeCompare(b.next));
 const pAct = db.projects.filter((p) => PS_ACTIVE.includes(p.status));
 const dueSoon = pAct.filter((p) => p.due && p.due <= addDays(T, 14)).sort((a, b) => a.due.localeCompare(b.due));
 const unpaid = []; let unpaidSum = 0, gotMonth = 0;
 for (const p of db.projects) for (const x of p.pays) {
  if (x.paid && x.paid.startsWith(M)) gotMonth += x.amount;
  if (!x.paid && x.amount > 0 && p.status !== '중단') { unpaidSum += x.amount; if (x.due && x.due <= T) unpaid.push([p, x]); }
 }
 const months = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(ymd(d).slice(0, 7)); }
 const cnt = (m) => db.consults.filter((c) => (c.date || '').startsWith(m)).length;
 const max = Math.max(1, ...months.map(cnt));
 const kpi = (n, label, sub) => el('div', { class: 'kpi' }, el('b', { text: n }), el('span', { text: label }), sub ? el('small', { text: sub }) : null);
 const row = (kind, r, right, late) => el('li', {}, btn((kind === 'consults' ? r.name : r.name || r.client) || '(이름 없음)', () => { tab = kind === 'consults' ? 'consults' : 'projects'; open(kind, r.id); }, 'link'), el('span', { class: late ? 'late' : '', text: right }));
 return [
  el('div', { class: 'kpis' },
   kpi(cnt(M) + '건', '이번 달 문의', '지난달 ' + cnt(months[4]) + '건'),
   kpi(act.length + '건', '진행 중 상담'),
   kpi(pAct.length + '건', '진행 중 프로젝트'),
   kpi(fmt(unpaidSum) + '원', '받을 금액', '이번 달 입금 ' + fmt(gotMonth) + '원')),
  el('div', { class: 'item' }, el('h3', { text: '연락할 상담 (오늘까지)' }), call.length ? el('ul', { class: 'todo' }, ...call.map((c) => row('consults', c, c.next + ' · ' + dday(c.next), c.next < T))) : el('p', { class: 'hint', text: '오늘 연락할 상담이 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '납품 예정 (2주 이내 · 지난 것 포함)' }), dueSoon.length ? el('ul', { class: 'todo' }, ...dueSoon.map((p) => row('projects', p, p.status + ' · ' + p.due + ' · ' + dday(p.due), p.due < T))) : el('p', { class: 'hint', text: '2주 안에 납품할 프로젝트가 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '입금 예정일이 된 금액' }), unpaid.length ? el('ul', { class: 'todo' }, ...unpaid.map(([p, x]) => row('projects', p, x.label + ' ' + fmt(x.amount) + '원 · ' + x.due, x.due < T))) : el('p', { class: 'hint', text: '밀린 입금이 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '월별 문의 수 (상담 접수일 기준)' }),
   el('table', { class: 'months' }, el('caption', { class: 'sr', text: '최근 6개월 문의 수' }), el('tbody', {}, ...months.map((m) => el('tr', {}, el('th', { scope: 'row', text: m.replace('-', '.') }), el('td', {}, el('span', { class: 'barfill', 'data-w': Math.round(cnt(m) / max * 100) })), el('td', { text: cnt(m) + '건' })))))),
 ];
}

function listTools(kind) {
 const opts = kind === 'consults' ? ['진행 중', '전체', ...CS] : ['진행 중', '전체', ...PS];
 const sid = fid(), qid = fid();
 const s = el('select', { id: sid }, ...opts.map((o) => el('option', { value: o, text: o }))); s.value = kind === 'consults' ? cFilter : pFilter;
 s.addEventListener('change', () => { if (kind === 'consults') cFilter = s.value; else pFilter = s.value; render(); });
 const i = el('input', { id: qid, type: 'search', placeholder: '이름 · 연락처 · 메모', autocomplete: 'off' }); i.value = q;
 i.addEventListener('input', () => { q = i.value; const keep = i.selectionStart; render(); const n = $('#' + qid); if (n) { n.focus(); n.setSelectionRange(keep, keep); } });
 return el('div', { class: 'grid tools2' }, el('div', {}, el('label', { for: sid, text: '보기' }), s), el('div', {}, el('label', { for: qid, text: '찾기' }), i));
}
const matchQ = (r) => !q || [r.name, r.client, r.phone, r.memo, r.industry].some((v) => String(v || '').toLowerCase().includes(q.toLowerCase()));

function consults() {
 const T = ymd();
 const rows = db.consults.filter((c) => (cFilter === '전체' || (cFilter === '진행 중' ? CS_ACTIVE.includes(c.status) : c.status === cFilter)) && matchQ(c))
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
 return [el('button', { type: 'button', class: 'wide', onclick: () => { const c = newConsult(); open('consults', c.id); }, text: '+ 새 상담 기록' }), listTools('consults'),
  rows.length ? el('ul', { class: 'cards' }, ...rows.map((c) => el('li', {}, el('button', { type: 'button', class: 'cardbtn', onclick: () => open('consults', c.id) },
   el('span', { class: 'l1' }, el('b', { text: c.name || '(이름 없음)' }), badge(c.status)),
   el('span', { class: 'l2', text: [c.date, c.channel, c.plan !== '미정' ? c.plan : '', c.industry].filter(Boolean).join(' · ') }),
   c.next && CS_ACTIVE.includes(c.status) ? el('span', { class: 'l2' + (c.next < T ? ' late' : ''), text: '다음 연락 ' + c.next + ' (' + dday(c.next) + ')' }) : null))))
   : el('p', { class: 'hint', text: db.consults.length ? '조건에 맞는 상담이 없어요.' : '아직 상담 기록이 없어요. 문자 상담이 오면 "+ 새 상담 기록"으로 적어 두세요.' })];
}
function consultForm(c) {
 const [qbox, qupd] = quick(c);
 const proj = c.projectId && findRec('projects', c.projectId);
 return [el('div', { class: 'head2' }, btn('← 목록', back), el('h2', { tabindex: '-1', text: c.name || '새 상담' })),
  el('div', { class: 'item' },
   el('div', { class: 'grid' }, field(c, 'name', '이름 · 상호', { after: () => { $('#crm h2').textContent = c.name || '새 상담'; } }), field(c, 'phone', '연락처', { type: 'tel', inputmode: 'tel', ph: '010-0000-0000', after: qupd })),
   qbox,
   el('div', { class: 'grid' }, field(c, 'date', '접수일', { type: 'date' }), field(c, 'channel', '들어온 곳', { options: CHANNELS })),
   el('div', { class: 'grid' }, field(c, 'status', '상태', { options: CS, after: render }), field(c, 'next', '다음 연락일', { type: 'date' })),
   el('div', { class: 'grid' }, field(c, 'industry', '업종'), field(c, 'plan', '관심 플랜', { options: PLANS })),
   field(c, 'budget', '예산 · 원하는 일정'),
   field(c, 'memo', '상담 메모', { multi: true, rows: 6, hint: '요청 사항, 참고 사이트, 견적 내용 등' })),
  el('div', { class: 'row3' },
   proj ? btn('연결된 프로젝트 열기', () => { tab = 'projects'; open('projects', proj.id); }, '')
    : btn('계약 → 프로젝트로 만들기', () => { const p = newProject(c); tab = 'projects'; open('projects', p.id); }, ''),
   btn('이 상담 삭제', () => { if (confirm('이 상담 기록을 삭제할까요? 저장하기를 눌러야 반영돼요.')) { remove('consults', c.id); back(); } }, 'ghost danger'))];
}

const stageStatus=[0,1,1,2,2,2,3,3,4];
function position(p){
 const i=PS.indexOf(p.status);
 return stageStatus[p.step]===i?p.step:[0,2,3,6,8,8,null][i];
}
function meter(p){
 const n=position(p);
 if(n==null)return el('span',{class:'l2',text:'진행 중단'});
 return el('span',{class:'track'},el('span',{text:(oaSteps[n]||'납품 완료')+' · '+Math.round(n*100/8)+'%'}),
 el('progress',{max:8,value:n,'aria-label':'완료 단계'}),p.found?el('small',{text:'오류 '+fmt(num(p.found))+'건 · 수정 확인 '+fmt(num(p.resolved))+'건'}):null);
}
function tracking(p){
 const box=el('section',{class:'item'});
 const draw=()=>{
  const n=position(p), pick=el('select',{id:'workStep'},...[...oaSteps,'납품 완료'].map((s,i)=>el('option',{value:i,text:i===3?'Claude · 자체 검수':i===4?'ChatGPT · 교차 검수':s})));
  box.replaceChildren(el('h3',{text:'제작 진행률'}),meter(p));
  if(n==null)return;
  if(p.step==null)box.append(el('p',{class:'hint',text:'진행 상태를 기준으로 추정했어요. 공유 전에 현재 단계를 확인하세요.'}));
  pick.value=n;
  pick.onchange=()=>{p.step=Number(pick.value);p.status=PS[stageStatus[p.step]];touch(p);render();$('#workStep').focus()};
  if(p.status==='유지보수')pick.disabled=true;
  const preview=el('input',{type:'checkbox'}),result=el('div',{role:'status'});
  const link=()=>{
   const q=new URLSearchParams({step:position(p),at:Date.now()});
   if(p.due)q.set('due',p.due);
   if(preview.checked){
    const url=oaPreview(p.preview);
    if(!url){result.textContent='같은 사이트의 /preview/ 또는 /samples/ 아래 공개 주소만 가능해요. 검색 조건과 #은 빼 주세요.';return ''}
    q.set('view',url);
   }
   return location.origin+'/progress/#'+q;
  };
  box.append(el('label',{for:'workStep',text:'현재 단계 · 직접 업데이트'}),pick,
   el('p',{class:'hint',text:'8단계 중 완료한 단계 비율입니다. AI 실행률은 자동 수집하지 않아요. 단계 변경 후 저장하세요.'}),
   el('div',{class:'grid'},field(p,'found','발견한 오류 수',{inputmode:'numeric'}),field(p,'resolved','수정 확인 수',{inputmode:'numeric'})),
   el('h3',{text:'고객에게 공유'}),el('p',{class:'hint',text:'현재 화면의 단계와 예정일을 링크에 담아요. 링크를 가진 누구나 볼 수 있고, 변경하면 새 링크를 보내야 해요.'}),
   el('label',{class:'chk'},preview,'공개 시안 주소도 포함'),el('div',{class:'shareTools'},
    btn('고객 화면 보기',()=>{const url=link();if(url)window.open(url,'_blank','noopener,noreferrer')}),
    btn('진행 링크 복사',async()=>{const url=link();if(!url)return;
     try{await navigator.clipboard.writeText(url);result.textContent='링크를 복사했어요.'}
     catch{const input=el('input',{type:'text',readonly:true,value:url,'aria-label':'공유 링크'});result.replaceChildren(input);input.select()}
    },'')),result);
 };
 draw();return box;
}
function recent(){
 const list=el('ol');
 const box=el('details',{class:'item'},el('summary',{text:'공식 사이트 · 최근 GitHub 변경'}),list);
 box.ontoggle=async()=>{
  if(!box.open || list.children.length)return;
  list.textContent='확인 중…';
  try{
   const r=await fetch('https://api.github.com/repos/dhdkssksl/dhdkssksl.github.io/commits?sha=main&per_page=5',{credentials:'omit'});
   if(!r.ok)throw Error();
   list.replaceChildren(...(await r.json()).map(c=>el('li',{},el('a',{href:'https://github.com/dhdkssksl/dhdkssksl.github.io/commit/'+c.sha,target:'_blank',rel:'noopener',text:c.sha.slice(0,7)+' · '+c.commit.message.split('\n')[0]}))));
  }catch{list.replaceChildren(el('a',{href:'https://github.com/dhdkssksl/dhdkssksl.github.io/commits/main/',target:'_blank',rel:'noopener',text:'변경 내역을 GitHub에서 확인하세요'}))}
 };
 return box;
}

function projects() {
 const T = ymd();
 const rows = db.projects.filter((p) => (pFilter === '전체' || (pFilter === '진행 중' ? PS_ACTIVE.includes(p.status) : p.status === pFilter)) && matchQ(p))
  .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
 return [recent(),el('button', { type: 'button', class: 'wide', onclick: () => { const p = newProject(null); open('projects', p.id); }, text: '+ 새 프로젝트' }), listTools('projects'),
  rows.length ? el('ul', { class: 'cards' }, ...rows.map((p) => el('li', {}, el('button', { type: 'button', class: 'cardbtn', onclick: () => open('projects', p.id) },
   el('span', { class: 'l1' }, el('b', { text: p.name || p.client || '(이름 없음)' }), badge(p.status)),
   el('span', { class: 'l2', text: [p.client, p.plan, p.amount ? fmt(p.amount) + '원' : ''].filter(Boolean).join(' · ') }),
   el('span', { class: 'l2', text: '입금 ' + fmt(paidSum(p)) + ' / ' + fmt(p.amount) + '원' }),
   meter(p),p.due && PS_ACTIVE.includes(p.status) ? el('span', { class: 'l2' + (p.due < T ? ' late' : ''), text: '납품 예정 ' + p.due + ' (' + dday(p.due) + ')' }) : null))))
   : el('p', { class: 'hint', text: db.projects.length ? '조건에 맞는 프로젝트가 없어요.' : '아직 프로젝트가 없어요. 상담에서 "프로젝트로 만들기"를 누르거나 새로 추가하세요.' })];
}
function projectForm(p) {
 const [qbox, qupd] = quick(p);
 const cons = p.consultId && findRec('consults', p.consultId);
 const payBox = el('div');
 const sumLine = el('p', { class: 'hint' });
 const updSum = () => { const s = p.pays.reduce((a, x) => a + x.amount, 0); sumLine.textContent = '나눈 금액 합계 ' + fmt(s) + '원' + (p.amount && s !== p.amount ? ' — 총액 ' + fmt(p.amount) + '원과 달라요' : '') + ' · 입금 완료 ' + fmt(paidSum(p)) + '원'; sumLine.className = 'hint' + (p.amount && s !== p.amount ? ' late' : ''); };
 const drawPays = () => {
  payBox.replaceChildren(...p.pays.map((x) => el('fieldset', { class: 'pay' }, el('legend', { text: x.label }),
   el('div', { class: 'grid3' }, field(x, 'amount', '금액 (원)', { money: true, owner: p, after: updSum }), field(x, 'due', '입금 예정일', { type: 'date', owner: p }), field(x, 'paid', '입금 확인일', { type: 'date', owner: p, after: updSum, hint: '비우면 미입금' })))));
  updSum();
 };
 drawPays();
 return [el('div', { class: 'head2' }, btn('← 목록', back), el('h2', { tabindex: '-1', text: p.name || '새 프로젝트' })),
  el('div', { class: 'item' },
   el('div', { class: 'grid' }, field(p, 'name', '프로젝트 이름', { after: () => { $('#crm h2').textContent = p.name || '새 프로젝트'; } }), field(p, 'status', '진행 상태', { options: PS, after:()=>{delete p.step;render()} })),
   el('div', { class: 'grid' }, field(p, 'client', '고객 이름 · 상호'), field(p, 'phone', '연락처', { type: 'tel', inputmode: 'tel', after: qupd })),
   qbox,
   el('div', { class: 'grid' }, field(p, 'start', '시작일', { type: 'date' }), field(p, 'due', '납품 예정일', { type: 'date' })),
   el('div', { class: 'grid' }, field(p, 'plan', '플랜', { options: PLANS }), field(p, 'care', '월 유지보수 (원)', { money: true, hint: '없으면 비워 두세요' })),
   field(p, 'preview', '검수용 미리보기 주소', { type: 'url', inputmode: 'url', ph: 'https://' }),
   field(p, 'memo', '메모', { multi: true, rows: 5, hint: '요구 사항, 수정 요청, 납품물 등' })),
  tracking(p),el('div', { class: 'item' }, el('h3', { text: '금액 · 입금 (계좌이체)' }),
   field(p, 'amount', '총 계약 금액 (원)', { money: true, after: updSum }),
   btn('플랜 기준 분납액 계산', () => {
    if (!p.amount) return alert('총 계약 금액을 먼저 넣어 주세요.');
    const starter = p.plan === 'STARTER';
    const parts = starter ? [['계약금 50%',.5],['잔금 50%',.5]] : PAYS;
    if (p.plan === 'ENTERPRISE' || p.plan === '미정') return alert('분납 조건을 협의한 뒤 금액을 직접 입력해 주세요.');
    if (p.pays.some(x=>x.paid)) return alert('입금 내역이 있어 자동 재계산할 수 없어요.');
    if (p.pays.length !== parts.length && p.pays.some(x=>x.due)) return alert('예정일을 확인하고 기존 일정을 비운 뒤 계산해 주세요.');
    if (!confirm((starter?'50 / 50':'50 / 30 / 20')+'으로 금액을 다시 계산할까요?')) return;
    p.pays = parts.map(([label],i)=>({label,amount:0,due:p.pays[i]?.due||'',paid:''}));
    let rest = p.amount; p.pays.forEach((x, i) => { x.amount = i === p.pays.length - 1 ? rest : Math.round(p.amount * parts[i][1]); rest -= x.amount; });
    touch(p); drawPays();
   }), payBox, sumLine),
  el('div', { class: 'row3' },
   cons ? btn('원래 상담 기록 열기', () => { tab = 'consults'; open('consults', cons.id); }, '') : null,
   btn('이 프로젝트 삭제', () => { if (confirm('이 프로젝트를 삭제할까요? 저장하기를 눌러야 반영돼요.')) { remove('projects', p.id); back(); } }, 'ghost danger'))];
}

// ── 문의 현황 (3단계): 상담 · 프로젝트 기록으로 계산. 방문 통계는 통계 서비스 연결 후
let statsOn = false; // 사이트의 assets/stats.js에 측정 토큰이 들어 있으면 true
fetch('../assets/stats.js?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.ok ? r.text() : '').then((t) => { statsOn = /var TOKEN = '[^']+'/.test(t); if (phase === 'open' && tab === 'stats') render(); }).catch(() => {});
const PERIODS = ['이번 달', '지난달', '최근 3개월', '올해', '전체'];
let period = '이번 달';
function range(name) {
 const d = new Date(), y = d.getFullYear(), m = d.getMonth();
 const first = (yy, mm) => ymd(new Date(yy, mm, 1)), last = (yy, mm) => ymd(new Date(yy, mm + 1, 0));
 if (name === '이번 달') return [first(y, m), last(y, m)];
 if (name === '지난달') return [first(y, m - 1), last(y, m - 1)];
 if (name === '최근 3개월') return [first(y, m - 2), last(y, m)];
 if (name === '올해') return [y + '-01-01', y + '-12-31'];
 return ['0000-00-00', '9999-12-31'];
}
const won = (n) => fmt(n) + '원';
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0) + '%';
const isWon = (c) => c.status === '계약' || !!c.projectId;
function barTable(caption, rows, unit = '건') {
 const max = Math.max(1, ...rows.map((r) => r[1]));
 return el('table', { class: 'months' }, el('caption', { class: 'sr', text: caption }),
  el('tbody', {}, ...rows.map(([k, v]) => el('tr', {}, el('th', { scope: 'row', text: k }), el('td', {}, el('span', { class: 'barfill', 'data-w': Math.round(v / max * 100) })), el('td', { text: v + unit })))));
}
function stats() {
 const [from, to] = range(period); const inR = (s) => !!s && s >= from && s <= to;
 const cs = db.consults.filter((c) => inR(c.date));
 const won1 = cs.filter(isWon).length, lost = cs.filter((c) => c.status === '종료').length;
 const count = (arr, f, order) => { const m = new Map((order || []).map((k) => [k, 0])); for (const x of arr) { const k = (f(x) || '').trim() || '미입력'; m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()]; };
 const byChannel = count(cs, (c) => c.channel, CHANNELS);
 const byPlan = count(cs, (c) => c.plan, PLANS);
 const byInd = count(cs, (c) => c.industry).sort((a, b) => b[1] - a[1]).slice(0, 5);
 const ps = db.projects.filter((p) => inR(p.start) && p.status !== '중단');
 const contractSum = ps.reduce((a, p) => a + (p.amount || 0), 0);
 let paid = 0; for (const p of db.projects) for (const x of p.pays) if (inR(x.paid)) paid += x.amount;
 const sel = fid(); const s = el('select', { id: sel }, ...PERIODS.map((o) => el('option', { value: o, text: o }))); s.value = period;
 s.addEventListener('change', () => { period = s.value; render(); const n = $('#crm select'); if (n) n.focus(); });
 const kpi = (n, label, sub) => el('div', { class: 'kpi' }, el('b', { text: n }), el('span', { text: label }), sub ? el('small', { text: sub }) : null);
 const months = []; for (let i = 11; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(ymd(d).slice(0, 7)); }
 const mRow = (m) => { const c = db.consults.filter((x) => (x.date || '').startsWith(m)); let pd = 0; for (const p of db.projects) for (const x of p.pays) if ((x.paid || '').startsWith(m)) pd += x.amount; return [m.replace('-', '.'), c.length, c.filter(isWon).length, pd]; };
 return [
  el('div', { class: 'grid tools2' }, el('div', {}, el('label', { for: sel, text: '기간' }), s), el('p', { class: 'hint', text: from === '0000-00-00' ? '모든 기록' : from + ' ~ ' + to }) ),
  el('div', { class: 'kpis' },
   kpi(cs.length + '건', '문의', '상담 접수일 기준'),
   kpi(pct(won1, cs.length), '계약률', '계약 ' + won1 + '건 · 종료 ' + lost + '건'),
   kpi(won(contractSum), '계약 금액', '프로젝트 ' + ps.length + '건 (시작일 기준)'),
   kpi(won(paid), '입금', '입금 확인일 기준')),
  el('div', { class: 'item' }, el('h3', { text: '들어온 곳' }), cs.length ? barTable('들어온 곳별 문의 수', byChannel) : el('p', { class: 'hint', text: '이 기간의 문의가 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '관심 플랜' }), cs.length ? barTable('관심 플랜별 문의 수', byPlan) : el('p', { class: 'hint', text: '이 기간의 문의가 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '많이 문의한 업종 (상위 5)' }), byInd.length ? barTable('업종별 문의 수', byInd) : el('p', { class: 'hint', text: '이 기간의 문의가 없어요.' })),
  el('div', { class: 'item' }, el('h3', { text: '최근 12개월' }),
   el('div', { class: 'scrollx' }, el('table', { class: 'trend' }, el('caption', { class: 'sr', text: '최근 12개월 문의 · 계약 · 입금' }),
    el('thead', {}, el('tr', {}, ...['월', '문의', '계약', '입금'].map((h) => el('th', { scope: 'col', text: h })))),
    el('tbody', {}, ...months.map(mRow).reverse().map(([m, a, b, c]) => el('tr', {}, el('th', { scope: 'row', text: m }), el('td', { text: a }), el('td', { text: b }), el('td', { text: c ? won(c) : '-' }))))))),
  el('div', { class: 'item' }, el('h3', { text: '홈페이지 방문 통계' }),
   statsOn ? el('p', { class: 'hint', text: '방문 수 · 많이 본 페이지 · 들어온 경로는 Cloudflare 화면에서 봐요 (쿠키 없이 집계, 개인 식별 안 함).' })
    : el('p', { class: 'hint', text: '아직 연결 전이에요. Cloudflare Web Analytics 측정 코드를 사이트에 넣으면 여기에 바로가기가 생겨요. 문의 수는 위처럼 상담 기록으로 계산해요.' }),
   statsOn ? el('a', { class: 'btnlink', href: 'https://dash.cloudflare.com/?to=/:account/web-analytics', target: '_blank', rel: 'noopener noreferrer', text: 'Cloudflare에서 방문 통계 보기' }) : null),
 ];
}

function settings() {
 const o = fid(), n1 = fid(), n2 = fid();
 const msg = el('p', { class: 'msg', role: 'alert', hidden: true });
 const form = el('form', { onsubmit: async (e) => {
  e.preventDefault(); msg.hidden = true;
  if (isDirty()) { msg.textContent = '먼저 저장하기를 눌러 수정한 내용을 저장해 주세요.'; msg.hidden = false; return; }
  const a = $('#' + n1).value, b = $('#' + n2).value;
  if (a.length < MINLEN) { msg.textContent = '새 암호는 ' + MINLEN + '자 이상으로 해 주세요.'; msg.hidden = false; return; }
  if (a !== b) { msg.textContent = '새 암호 두 칸이 서로 달라요.'; msg.hidden = false; return; }
  const sb = form.querySelector('button[type=submit]'); sb.disabled = true; sb.textContent = '바꾸는 중…';
  try { await changePass($('#' + o).value, a); form.reset(); msg.textContent = '암호를 바꿨어요. 다른 기기에서도 새 암호로 열어야 해요.'; msg.className = 'msg ok'; }
  catch (err) { msg.className = 'msg'; msg.textContent = err.wrong ? '지금 암호가 맞지 않아요.' : err.status === 409 || err.status === 422 ? '다른 기기에서 먼저 저장했어요. 잠갔다가 다시 연 뒤 바꿔 주세요.' : '바꾸지 못했어요. 다시 시도해 주세요.'; }
  msg.hidden = false; sb.disabled = false; sb.textContent = '암호 바꾸기';
 } },
 el('label', { for: o, text: '지금 암호' }), el('input', { id: o, type: 'password', autocomplete: 'current-password', required: true }),
 el('label', { for: n1, text: '새 암호 (' + MINLEN + '자 이상)' }), el('input', { id: n1, type: 'password', autocomplete: 'new-password', required: true }),
 el('label', { for: n2, text: '새 암호 한 번 더' }), el('input', { id: n2, type: 'password', autocomplete: 'new-password', required: true }),
 el('button', { type: 'submit', class: 'wide', text: '암호 바꾸기' }), msg);
 const download = (name, text, type) => { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
 const csv = () => {
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = [['구분', '이름', '연락처', '상태', '날짜', '플랜', '금액', '입금', '메모'].map(cell).join(',')];
  for (const c of db.consults) rows.push(['상담', c.name, c.phone, c.status, c.date, c.plan, '', '', c.memo].map(cell).join(','));
  for (const p of db.projects) rows.push(['프로젝트', p.name || p.client, p.phone, p.status, p.due, p.plan, p.amount, paidSum(p), p.memo].map(cell).join(','));
  return '\ufeff' + rows.join('\r\n');
 };
 return [el('div', { class: 'item' }, el('h3', { text: '백업' }),
   el('p', { class: 'hint', text: '저장소에 저장할 때마다 이전 기록이 자동으로 남아요. 따로 보관하고 싶으면 내려받으세요.' }),
   el('div', { class: 'row3' },
    btn('암호화된 백업 내려받기', () => download('oannani-crm-backup-' + ymd() + '.json', file.text, 'application/json'), ''),
    btn('엑셀용 CSV 내려받기 (암호 없음)', () => { if (confirm('CSV 파일은 암호 없이 고객 이름 · 연락처가 그대로 들어 있어요. 이 기기에 저장해도 될까요? 다 쓰면 지워 주세요.')) download('oannani-crm-' + ymd() + '.csv', csv(), 'text/csv;charset=utf-8'); }))),
  el('div', { class: 'item' }, el('h3', { text: '암호 바꾸기' }), el('p', { class: 'hint', text: '암호를 잊으면 아무도 기록을 열 수 없어요. 새 암호는 종이 등 안전한 곳에 적어 두세요.' }), form)];
}

// ── 그리기
function gate(title, body, actions = []) { return [el('div', { class: 'card' }, el('h2', { text: title }), ...body, ...actions)]; }
function passForm(kind) {
 const p1 = fid(), p2 = fid(), ck = fid();
 const msg = el('p', { class: 'msg', role: 'alert', hidden: true });
 const f = el('form', { onsubmit: async (e) => {
  e.preventDefault(); msg.hidden = true;
  const a = $('#' + p1).value;
  if (kind === 'setup') {
   if (a.length < MINLEN) { msg.textContent = '암호는 ' + MINLEN + '자 이상으로 해 주세요. 문장처럼 길게 쓰면 기억하기 쉽고 안전해요.'; msg.hidden = false; return; }
   if (a !== $('#' + p2).value) { msg.textContent = '두 칸의 암호가 서로 달라요.'; msg.hidden = false; return; }
   if (!$('#' + ck).checked) { msg.textContent = '암호를 잊으면 복구할 수 없다는 안내에 체크해 주세요.'; msg.hidden = false; return; }
  }
  const sb = f.querySelector('button[type=submit]'); sb.disabled = true; sb.textContent = kind === 'setup' ? '만드는 중…' : '여는 중…';
  try { if (kind === 'setup') await setup(a); else await unlock(a); say(''); render(); }
  catch (err) {
   msg.textContent = err.wrong ? '암호가 맞지 않아요.' : err.status === 422 || err.status === 409 ? '다른 기기에서 먼저 만들었어요. 새로고침한 뒤 그 암호로 열어 주세요.' : err.status === 403 || err.status === 404 ? '저장 권한이 없어요. 접근 키 설정을 확인해 주세요.' : '처리하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';
   msg.hidden = false; sb.disabled = false; sb.textContent = kind === 'setup' ? '기록 시작하기' : '열기';
  }
 } },
 el('label', { for: p1, text: kind === 'setup' ? '새 암호 (' + MINLEN + '자 이상)' : '암호' }),
 el('input', { id: p1, type: 'password', autocomplete: kind === 'setup' ? 'new-password' : 'current-password', required: true }),
 kind === 'setup' ? el('label', { for: p2, text: '암호 한 번 더' }) : null,
 kind === 'setup' ? el('input', { id: p2, type: 'password', autocomplete: 'new-password', required: true }) : null,
 kind === 'setup' ? el('label', { class: 'chk', for: ck }, el('input', { type: 'checkbox', id: ck }), '암호를 잊으면 제작자도 복구할 수 없다는 것을 이해했어요') : null,
 el('button', { type: 'submit', class: 'wide', text: kind === 'setup' ? '기록 시작하기' : '열기' }), msg);
 return f;
}
function render() {
 const root = $('#crm'); if (!root) return;
 const keepStatus = $('#crmStatus');
 const status = keepStatus || el('div', { id: 'crmStatus', class: 'status card', role: 'status', 'aria-live': 'polite', hidden: true });
 let body;
 if (phase === 'checking' || phase === 'idle') body = [el('p', { class: 'card', text: '상담 기록 저장소를 확인하는 중…' })];
 else if (phase === 'noaccess') body = gate('상담 기록 저장소에 연결할 수 없어요', [
  el('p', { text: '고객 정보는 사이트 저장소가 아닌 전용 비공개 저장소 oannani-crm에 암호화해서 저장해요. 처음 한 번 아래 두 가지가 필요해요.' }),
  el('ol', {}, el('li', {}, 'GitHub에 비공개(Private) 저장소 ', el('code', { text: 'oannani-crm' }), ' 이 있어야 해요 (없으면 제작자에게 요청하거나 New repository로 만들기).'),
   el('li', {}, '접근 키 수정: Settings → Developer settings → Fine-grained tokens → "오안나니 관리자" → ', el('b', { text: 'Edit' }), ' → Repository access에 ', el('code', { text: 'oannani-crm' }), ' 추가 → Save. 키 값은 그대로라 다시 넣을 필요 없어요.'))],
  [btn('다시 확인', check, '')]);
 else if (phase === 'public') body = gate('저장소가 공개로 되어 있어요', [el('p', { text: 'oannani-crm 저장소가 공개(Public) 상태라 고객 정보를 저장하지 않아요. GitHub에서 저장소 Settings → Danger Zone → Change visibility로 비공개(Private)로 바꾼 뒤 다시 확인해 주세요.' })], [btn('다시 확인', check, '')]);
 else if (phase === 'readonly') body = gate('저장 권한이 없어요', [el('p', { text: '접근 키의 oannani-crm 저장소 권한을 Contents: Read and write로 바꿔 주세요.' })], [btn('다시 확인', check, '')]);
 else if (phase === 'error') body = gate('문제가 생겼어요', [el('p', { text: phaseMsg })], [btn('다시 확인', check, '')]);
 else if (phase === 'setup') body = gate('상담 기록 시작하기', [
  el('p', { text: '상담 · 프로젝트 기록을 열 때 쓸 암호를 정해 주세요. 접근 키와 별개로, 이 암호가 있어야만 고객 정보를 볼 수 있어요.' }),
  el('ul', { class: 'changes' }, el('li', { text: '암호는 어디에도 저장되지 않아요. 잊으면 제작자도 복구할 수 없어요 — 종이 등 안전한 곳에 적어 두세요.' }), el('li', { text: '예: "우리집 강아지 이름은 콩이 2026" 처럼 문장으로 길게 쓰면 좋아요.' })),
  passForm('setup')]);
 else if (phase === 'locked') body = gate('상담 · 프로젝트 기록 열기', [el('p', { text: '처음 정한 상담 기록 암호를 넣어 주세요. 15분 동안 사용하지 않으면 자동으로 잠겨요.' }), passForm('unlock')]);
 else {
  const tabs = [['summary', '요약'], ['consults', '상담 ' + db.consults.filter((c) => CS_ACTIVE.includes(c.status)).length], ['projects', '프로젝트 ' + db.projects.filter((p) => PS_ACTIVE.includes(p.status)).length], ['stats', '현황'], ['settings', '백업 · 암호']];
  const rec = editing && findRec(editing.kind, editing.id);
  body = [el('div', { class: 'head2' }, el('nav', { class: 'tabs', 'aria-label': '상담 · 프로젝트' }, ...tabs.map(([k, t]) => el('button', { type: 'button', 'aria-current': tab === k && !rec ? 'page' : null, class: tab === k ? 'on' : null, onclick: () => { tab = k; editing = null; render(); }, text: t }))),
   btn('잠그기', () => { if (isDirty() && !confirm('저장하지 않은 수정이 있어요. 잠그면 사라져요. 잠글까요?')) return; lock('잠갔어요.'); }, 'ghost small lockbtn')),
   ...(rec ? (editing.kind === 'consults' ? consultForm(rec) : projectForm(rec)) : tab === 'summary' ? summary() : tab === 'consults' ? consults() : tab === 'projects' ? projects() : tab === 'stats' ? stats() : settings())];
 }
 root.replaceChildren(status, ...body);
 for (const s of root.querySelectorAll('.barfill')) s.style.width = s.dataset.w + '%'; // CSP: 인라인 style 속성 대신 CSSOM
 bar();
}

// ── 연결
addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });
for (const ev of ['pointerdown', 'keydown', 'input']) addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true });
const idleCheck = () => { if (phase === 'open' && !isDirty() && !busy && Date.now() - lastAct > IDLE_MS) lock('15분 동안 사용하지 않아 잠갔어요.'); };
setInterval(idleCheck, 30000);
$('#crmSave').addEventListener('click', save); // 이 스크립트는 body 끝에서 불러온다

window.OA_CRM = { show, hide, dirty: isDirty, __test: { merge, lock: () => lock(''), setIdle: (ms) => { lastAct = Date.now() - ms; }, idleCheck } };
})();
