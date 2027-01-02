/* 검색 로봇처럼 스크립트를 실행하지 않는 방문자도 가격표와 질문 답변을 읽도록, 같은 내용을 HTML 안에 미리 적어 둔다.
   화면에서는 assets/site.js와 rates.js가 같은 모양으로 다시 채운다. 두 파일의 모양을 바꾸면 여기도 함께 바꾼다.
   - 관리자 페이지: 저장할 때 자동으로 갱신
   - content.js를 직접 고쳤을 때: 저장소 폴더에서 `node admin/static.js` 실행 */
(function (root) {
 const list = (l) => '<ul>' + l.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
 const fee = (p) => p[3] ? Number(p[2].replace(/,/g, '')) / 10000 + '만원~' : p[2];
 const lite = (d) => d.plans.length - 1; // LITE는 목록 끝에 있고 화면에서는 맨 앞
 const BLOCKS = {
  'faq.html': {
   qa: (d) => d.qa.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('\n'),
  },
  'pricing.html': {
   rateGrid: (d) => [lite(d), ...d.plans.keys()].slice(0, d.plans.length).map((i) => d.plans[i]).map((p) => `<article><a href="#quoteStart"><span>${p[4]}<small>${p[1]}</small></span><b>${fee(p)}</b><div>${d.days[p[1]]}<br>${p[5].join(', ')}</div></a></article>`).join('\n'),
   opts: (d) => d.addons.map(([a, s, b], k) => `<div><span>${a}<span>${s}${k === 0 ? '' : k <= 3 ? ' · BUSINESS부터 포함' : ' · PROFESSIONAL부터 포함'}</span></span><b>${b}</b></div>`).join('\n'),
   care: (d) => d.care.map(([t, p, l]) => `<div><p class="t">${t}<span>${p}</span></p>${list(l)}</div>`).join('\n'),
   policy: (d) => d.policy.map((x) => `<li>${x}</li>`).join('\n'),
  },
 };
 const mark = (id) => new RegExp(`(<!--static:${id}-->)[\\s\\S]*?(<!--/static-->)`);
 // file의 미리 적어 둔 내용을 data에 맞게 바꾼다. 표시가 없으면 그대로 둔다.
 function fill(file, html, data) {
  for (const [id, make] of Object.entries(BLOCKS[file] || {})) html = html.replace(mark(id), (_, a, b) => a + make(data) + b);
  return html;
 }
 // 저장 때 자동으로 바뀌는 부분이라 "직접 적힌 금액" 찾기에서는 뺀다. 글자 위치는 그대로 둔다.
 const blank = (html) => html.replace(/<!--static:\w+-->[\s\S]*?<!--\/static-->/g, (x) => ' '.repeat(x.length));
 const api = { fill, blank, files: Object.keys(BLOCKS) };
 if (typeof module === 'object' && module.exports) {
  module.exports = api;
  if (require.main === module) {
   const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..'), win = {};
   new Function('window', fs.readFileSync(path.join(dir, 'assets/content.js'), 'utf8'))(win);
   for (const f of api.files) {
    const p = path.join(dir, f), old = fs.readFileSync(p, 'utf8'), now = fill(f, old, win.OA_CONTENT);
    if (now !== old) { fs.writeFileSync(p, now); console.log('갱신: ' + f); }
   }
  }
 } else root.OA_STATIC = api;
})(this);
