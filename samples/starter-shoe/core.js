/* 공통 기능: 화면 전환(#이름), 저장, 4개 국어, 달력, 알림, 문구·이미지 관리자 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => n.toLocaleString('ko-KR');
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const seed = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

const SITE = document.documentElement.dataset.site;
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(`${SITE}:${k}`); return v === null ? d : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(`${SITE}:${k}`, JSON.stringify(v)); return true; } catch { return false; } }
};

/* 알림 */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = t(msg); el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600);
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); toast('복사했어요.'); }
  catch { toast('복사하지 못했어요. 내용을 직접 선택해 주세요.'); }
}

/* 4개 국어: window.DICT = { '한국어 문장': ['English','日本語','中文'] } */
const LANGS = ['ko', 'en', 'ja', 'zh'];
let lang = window.DICT ? store.get('lang', 'ko') : 'ko';
if (!LANGS.includes(lang)) lang = 'ko';
const missing = new Set();
function t(s, v) {
  const i = LANGS.indexOf(lang) - 1;
  let out = s;
  if (i >= 0) { const d = window.DICT && window.DICT[s]; if (d) out = d[i]; else if (/[가-힣]/.test(s)) missing.add(s); }
  return v ? out.replace(/\{(\w+)\}/g, (_, k) => v[k]) : out;
}
const orig = new WeakMap();
function trNode(n) {
  if (!orig.has(n)) { if (!/[가-힣]/.test(n.data) || n.parentElement?.closest('[data-ko],script,style')) return; orig.set(n, { src: n.data, out: n.data }); }
  const o = orig.get(n);
  if (n.data !== o.out && n.data !== o.src) { orig.delete(n); return trNode(n); }
  const m = o.src.match(/^(\s*)([\s\S]*?)(\s*)$/);
  o.out = m[1] + t(m[2].replace(/\s+/g, ' ')) + m[3];
  if (n.data !== o.out) n.data = o.out;
}
const ATTR = ['placeholder', 'aria-label', 'alt', 'title'];
function trTree(root) {
  if (!window.DICT) return;
  if (root.nodeType === 3) return trNode(root);
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, 4); while (w.nextNode()) trNode(w.currentNode);
  for (const el of [root, ...$$('[placeholder],[aria-label],[alt],[title]', root)]) {
    if (el.closest('[data-ko]')) continue;
    for (const a of ATTR) {
      const v = el.getAttribute(a); if (!v) continue;
      const k = `ko${a.replace('-', '')}`;
      if (!el.dataset[k]) { if (!/[가-힣]/.test(v)) continue; el.dataset[k] = v; }
      const n = t(el.dataset[k]); if (n !== v) el.setAttribute(a, n);
    }
  }
}
const renders = [];
const onRender = f => { renders.push(f); };
function setLang(l) {
  lang = l; store.set('lang', l); document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l;
  renders.forEach(f => f()); trTree(document.body);
}

/* 화면 전환 */
const enter = {}, prefix = {};
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let name = h || 'home', param = '';
  for (const p in prefix) if (h.startsWith(p)) { name = prefix[p]; param = h.slice(p.length); }
  let view = $(`[data-view="${CSS.escape(name)}"]`), target = null;
  if (!view) { target = document.getElementById(name); view = target?.closest('[data-view]') || $('[data-view]'); }
  const changed = view.hidden || param;
  $$('[data-view]').forEach(v => { v.hidden = v !== view; });
  $$('.nav a').forEach(a => a.getAttribute('href') === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('.nav')?.classList.remove('on'); $('.menu')?.setAttribute('aria-expanded', 'false');
  enter[view.dataset.view]?.(param);
  if (target) target.scrollIntoView();
  else if (changed || !h) { scrollTo(0, 0); if (route.ran) { view.tabIndex = -1; view.style.outline = 'none'; view.focus({ preventScroll: true }); } }
  route.ran = true;
}
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* 달력 */
const WD = ['일', '월', '화', '수', '목', '금', '토'];
function dateText(s) { const d = new Date(s + 'T00:00'); return `${s.replace(/-/g, '.')} (${t(WD[d.getDay()])})`; }
function calendar(el, { value, closed, onPick, days = 60 }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const last = new Date(today); last.setDate(last.getDate() + days);
  let cur = value ? new Date(value + 'T00:00') : new Date(today), sel = value;
  let m = new Date(cur.getFullYear(), cur.getMonth(), 1);
  const draw = () => {
    const first = m.getDay(), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let h = `<header><button type="button" data-m="-1" aria-label="이전 달" ${m <= today ? 'disabled' : ''}>‹</button><span>${m.getFullYear()}. ${m.getMonth() + 1}</span><button type="button" data-m="1" aria-label="다음 달" ${new Date(m.getFullYear(), m.getMonth() + 1, 1) > last ? 'disabled' : ''}>›</button></header><div class="g">`;
    h += WD.map(d => `<span>${d}</span>`).join('') + '<i></i>'.repeat(first);
    for (let i = 1; i <= n; i++) {
      const d = new Date(m.getFullYear(), m.getMonth(), i), k = ymd(d), off = d <= today || d > last || closed(d);
      h += `<button type="button" data-d="${k}" aria-label="${esc(dateText(k))}" aria-pressed="${k === sel}" ${off ? 'disabled' : ''}>${i}</button>`;
    }
    el.classList.add('cal'); el.innerHTML = h + '</div>';
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { m = new Date(m.getFullYear(), m.getMonth() + +b.dataset.m, 1); draw(); $(`[data-m="${b.dataset.m}"]`, el)?.focus(); }
    if (b.dataset.d) { sel = b.dataset.d; draw(); $(`[data-d="${sel}"]`, el).focus(); onPick(sel); }
  };
  draw(); return { draw, set(v) { sel = v; const d = new Date(v + 'T00:00'); m = new Date(d.getFullYear(), d.getMonth(), 1); draw(); } };
}

/* 문구·이미지 관리자: data-e(문구), data-ei(이미지)가 붙은 요소를 고칩니다 */
function applyEdits() {
  const ed = store.get('edit', {});
  $$('[data-e]').forEach(el => { el._base ??= el.textContent; el.textContent = ed[el.dataset.e] ?? el._base; });
  $$('[data-ei]').forEach(el => { el._base ??= el.getAttribute('src'); el.src = ed[el.dataset.ei] ?? el._base; });
}
function editor(box) {
  const els = $$('[data-e]'), im = $$('[data-ei]'), ed = store.get('edit', {});
  box.innerHTML = `<form class="adm">${els.map((el, i) => `<div><label for="ed${i}">${esc(el.dataset.l)}</label><textarea id="ed${i}" data-k="${el.dataset.e}" style="min-height:76px">${esc(ed[el.dataset.e] ?? el._base)}</textarea></div>`).join('')}
  ${im.map((el, i) => `<div><label for="ei${i}">${esc(el.dataset.l)}</label><img src="${el.src}" alt="현재 이미지"><input type="file" accept="image/*" id="ei${i}" data-k="${el.dataset.ei}"></div>`).join('')}</form>
  <div class="row"><button class="btn" type="button" data-s>저장하고 반영하기</button><button class="btn ln" type="button" data-r>처음 상태로 되돌리기</button></div>
  <p class="note">샘플이라 지금 보고 있는 브라우저에만 저장돼요. 실제 납품에서는 로그인한 관리자만 열 수 있어요.</p>`;
  const next = { ...ed };
  box.onchange = async e => {
    const f = e.target.files?.[0]; if (!f) return;
    try {
      const b = await createImageBitmap(f), s = Math.min(1, 1400 / b.width), c = document.createElement('canvas');
      c.width = b.width * s; c.height = b.height * s; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      next[e.target.dataset.k] = c.toDataURL('image/jpeg', .8); e.target.previousElementSibling.src = next[e.target.dataset.k];
    } catch { toast('이미지를 읽지 못했어요. JPG나 PNG 파일을 골라 주세요.'); }
  };
  box.onclick = e => {
    if (e.target.closest('[data-s]')) {
      $$('textarea', box).forEach(x => { const el = els.find(a => a.dataset.e === x.dataset.k), v = x.value.trim(); if (v && v !== el._base) next[x.dataset.k] = v; else delete next[x.dataset.k]; });
      const ok = store.set('edit', next); applyEdits(); toast(ok ? '저장했어요. 사이트에 바로 반영됐어요.' : '이 브라우저에는 저장할 수 없어 새로고침하면 사라져요.');
    }
    if (e.target.closest('[data-r]')) { store.set('edit', {}); applyEdits(); editor(box); toast('처음 상태로 되돌렸어요.'); }
  };
}

function boot() {
  applyEdits();
  $('.menu')?.addEventListener('click', e => { const on = $('.nav').classList.toggle('on'); e.currentTarget.setAttribute('aria-expanded', on); });
  addEventListener('hashchange', route);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
  const sel = $('.lang'); if (sel) { sel.value = lang; sel.onchange = () => setLang(sel.value); }
  if (window.DICT) new MutationObserver(ms => { if (lang === 'ko') return; for (const m of ms) m.addedNodes.forEach(trTree); }).observe(document.body, { childList: true, subtree: true });
  setLang(lang); route();
  /* 작성 중이던 입력값 보관 (비밀번호 제외) */
  const keep = $$('[data-keep]'), dr = store.get('draft', {});
  keep.forEach(x => { if (dr[x.id]) x.value = dr[x.id]; x.addEventListener('input', () => { const d = store.get('draft', {}); d[x.id] = x.value; store.set('draft', d); }); });
}
const clearDraft = () => { store.set('draft', {}); $$('[data-keep]').forEach(x => { x.value = ''; }); };
