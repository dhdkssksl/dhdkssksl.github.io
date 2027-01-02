// LITE 템플릿 공통 부분. 글·색·버튼·검색 정보는 여기서 처리하고, 화면 배치는 templates/ 안의 파일이 맡습니다.
// 브라우저와 Node 양쪽에서 그대로 실행됩니다(외부 라이브러리 없음).

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** 줄바꿈(\n)만 <br>로 바꿔 줍니다. */
export const br = s => esc(s).replace(/\n/g, '<br>');
export const each = (a, f) => (a || []).map(f).join('');

// ── 색 ────────────────────────────────────────────
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
/** 배경 위에서 글자가 읽힐 때까지(명암비 4.6) 색을 어둡게 또는 밝게 만듭니다. */
const readable = (c, bg) => { const to = lum(bg) > .18 ? '#000000' : '#ffffff'; for (let t = 0; t <= 1; t += .04) { const x = mix(c, to, t); if (contrast(x, bg) >= 4.6) return x; } return to; };

export function palette(brand, paper = '#ffffff', dark = '#16181b') {
  if (!/^#[0-9a-f]{6}$/i.test(brand)) throw new Error(`브랜드 색은 #1f4d3a 같은 6자리 색상 코드여야 합니다: ${brand}`);
  // 흰 글자와 검은 글자 중 더 잘 읽히는 쪽. 어느 쪽이든 명암비 4.5 이상이 됩니다.
  const on = contrast(brand, '#ffffff') >= 4.5 ? '#ffffff' : contrast(brand, '#111111') >= 4.5 ? '#111111' : '#000000';
  const tint = mix(paper, brand, .09);
  return { b: brand, on, ink: readable(brand, tint), lite: readable(brand, dark), tint, line: mix(paper, brand, .24) };
}
export const paletteCss = p => `--b:${p.b};--on:${p.on};--bi:${p.ink};--bl:${p.lite};--bt:${p.tint};--bd:${p.line}`;

// ── 조각 ──────────────────────────────────────────
const digits = s => String(s || '').replace(/[^0-9+]/g, '');
export const tel = d => `tel:${digits(d.phone)}`;
export const mapUrl = d => d.mapUrl || `https://map.naver.com/p/search/${encodeURIComponent(d.address)}`;

/** 사진. eager=true는 첫 화면 사진에만 씁니다. */
export const pic = (p, o = {}) => p ? `<img class="${o.c || ''}" src="${esc(p.src)}" alt="${esc(p.alt)}"${p.w ? ` width="${p.w}" height="${p.h}"` : ''}${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}${o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>` : '';

const out = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
/** 문의 버튼. 예약 주소가 있으면 예약 버튼이 먼저, 전화가 다음입니다. */
export const btns = (d, o = {}) => {
  const a = [];
  if (d.booking?.url) a.push(`<a class="bt" href="${esc(d.booking.url)}"${out(d.booking.url)}>${esc(d.booking.label || '네이버 예약')}</a>`);
  a.push(`<a class="bt${a.length ? ' b2' : ''}" href="${tel(d)}">전화 ${esc(d.phone)}</a>`);
  if (d.sms && !o.short) a.push(`<a class="bt b2" href="sms:${digits(d.sms)}">문자 문의</a>`);
  return `<div class="bts">${a.join('')}</div>`;
};
/** 가격 줄. {n:이름, p:가격, d:설명} */
export const rows = items => `<ul class="pr">${each(items, i => `<li><span class="n">${esc(i.n)}${i.d ? `<small>${esc(i.d)}</small>` : ''}</span><i></i><b>${esc(i.p)}</b></li>`)}</ul>`;
/** 표. {head:[...], rows:[[...]]} 첫 칸은 줄 제목입니다. */
export const table = (t, cap) => `<div class="tb" tabindex="0" role="region" aria-label="${esc(cap)}"><table><thead><tr>${each(t.head, h => `<th scope="col">${esc(h)}</th>`)}</tr></thead><tbody>${each(t.rows, r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`)}</tbody></table></div>`;
/** 주소·시간·주차 안내 */
export const info = d => `<dl class="in">${[['주소', d.address], ...(d.hours || []), ['쉬는 날', d.closed], ['주차', d.parking], ['오는 길', d.way]].filter(x => x[1]).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${br(b)}</dd></div>`).join('')}</dl>`;
export const links = d => `<p class="lk"><a href="${esc(mapUrl(d))}" target="_blank" rel="noopener">네이버 지도에서 보기</a>${d.instagram ? `<a href="${esc(d.instagram)}" target="_blank" rel="noopener">인스타그램</a>` : ''}${d.blog ? `<a href="${esc(d.blog)}" target="_blank" rel="noopener">블로그</a>` : ''}</p>`;
/** 머리글. logo 사진이 있으면 글자 대신 보여 줍니다. */
export const head = (d, nav) => `<header class="hd${([...d.name].length > 9 || d.name.split(' ').some(w => [...w].length > 6)) && !d.logo ? ' lg' : ''}"><a class="nm" href="#top">${d.logo ? `<img src="${esc(d.logo.src)}" alt="${esc(d.name)}"${d.logo.w ? ` width="${d.logo.w}" height="${d.logo.h}"` : ''}>` : esc(d.name)}</a><nav aria-label="페이지 안 이동">${each(nav, ([t, h]) => `<a href="#${h}">${esc(t)}</a>`)}</nav></header>`;

const BASE = `*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px;-webkit-text-size-adjust:100%}body{margin:0;word-break:keep-all;overflow-wrap:anywhere;line-height:1.65;font-size:17px;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0;padding:0}ul,ol{list-style:none}h1,h2,h3{line-height:1.2;text-wrap:balance}img{display:block;max-width:100%;height:auto}a{color:inherit}table{border-collapse:collapse;width:100%}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}.w{width:min(1180px,100% - 40px);margin-inline:auto}section{position:relative}
.sk{position:absolute;left:-999px;top:0;z-index:9;background:#111;color:#fff;padding:12px 18px}.sk:focus{left:0}
.hd{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:72px}.nm{font-weight:800;font-size:20px;text-decoration:none;white-space:nowrap}.nm img{height:36px;width:auto}.hd nav{display:flex;gap:26px;font-size:16px}.hd nav a{text-decoration:none;padding:10px 0}.hd nav a:hover{text-decoration:underline;text-underline-offset:6px}
.bts{display:flex;flex-wrap:wrap;gap:10px}.bt{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 26px;background:var(--b);color:var(--on);border:1.5px solid var(--b);text-decoration:none;font-weight:700;font-size:17px;white-space:nowrap}.bt.b2{background:transparent;color:inherit;border-color:currentColor}.bt:hover{text-decoration:underline;text-underline-offset:4px}
.pr li{display:flex;align-items:baseline;gap:12px;padding:13px 0}.pr .n{font-weight:600}.pr small{display:block;font-weight:400;font-size:15px;opacity:.78}.pr i{flex:1;min-width:16px;border-bottom:1.5px dotted currentColor;opacity:.35}.pr b{flex:none;white-space:nowrap;font-variant-numeric:tabular-nums}
.tb{overflow-x:auto}.tb th,.tb td{text-align:left;padding:15px 12px;border-bottom:1px solid var(--bd);white-space:nowrap;font-variant-numeric:tabular-nums}.tb thead th{font-size:15px}
.in div{display:grid;grid-template-columns:104px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln,var(--bd))}.in dt{font-weight:700}.lk{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:18px}.lk a{text-underline-offset:5px;padding:8px 0;font-weight:600}
.nt{font-size:15px;opacity:.82;margin-top:18px}.ft{padding:30px 0 34px;font-size:15px}.ft .w{display:flex;flex-wrap:wrap;gap:4px 20px}.bar{display:none}
@media(max-width:760px){body{font-size:16px;padding-bottom:calc(58px + env(safe-area-inset-bottom))}.hd{min-height:62px}.hd nav{gap:16px;font-size:15px}.hd nav a:nth-child(n+3),.hd.lg nav{display:none}.hd.lg .nm{white-space:normal;line-height:1.3}.bt{flex:1 1 auto;padding:0 18px}.tb th,.tb td{padding:13px 6px;font-size:15px}
.bar{position:fixed;inset:auto 0 0;z-index:5;display:flex;background:var(--b);color:var(--on);padding-bottom:env(safe-area-inset-bottom);border-top:1px solid color-mix(in srgb,var(--on) 22%,transparent)}.bar a{flex:1;display:grid;place-items:center;min-height:58px;text-decoration:none;font-weight:700}.bar a+a{border-left:1px solid color-mix(in srgb,var(--on) 30%,transparent)}}
@media print{.bar,.sk{display:none!important}}`;

const ld = d => JSON.stringify({ '@context': 'https://schema.org', '@type': d.schema || 'LocalBusiness', name: d.name, description: d.seo?.description || d.intro, telephone: d.phone, address: { '@type': 'PostalAddress', streetAddress: d.address, addressCountry: 'KR' }, ...(d.url ? { url: d.url, image: new URL('share.jpg', d.url).href } : {}), ...(d.instagram ? { sameAs: [d.instagram] } : {}) }).replace(/</g, '\\u003c');

/** 완성된 HTML 한 장을 돌려줍니다. t는 templates/의 모듈, d는 고객 정보입니다. */
export function render(t, d) {
  const sec = t.sections(d).filter(Boolean);
  if (sec.length > 5) throw new Error(`LITE는 섹션 5개까지입니다. 지금 ${sec.length}개`);
  const title = d.seo?.title || `${d.name} | ${d.area} ${d.type}`, desc = d.seo?.description || d.intro;
  const p = palette(d.brand || t.brand, t.paper, t.dark);
  const nav = t.nav(d);
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${d.demo ? '<meta name="robots" content="noindex">' : ''}${d.url ? `<link rel="canonical" href="${esc(d.url)}">
<meta property="og:url" content="${esc(d.url)}"><meta property="og:image" content="${esc(new URL('share.jpg', d.url).href)}">` : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${esc(d.name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="${p.b}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${p.b}"/><text x="16" y="23" font-size="19" font-weight="700" font-family="sans-serif" text-anchor="middle" fill="${p.on}">${esc(d.name[0])}</text></svg>`)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts.map(f => 'family=' + f.replace(/ /g, '+')).join('&amp;')}&amp;display=swap">
<style>:root{${paletteCss(p)}}
${BASE}
${t.css.trim()}</style>
${d.demo ? '' : `<script type="application/ld+json">${ld(d)}</script>`}
</head>
<body>
<a class="sk" href="#main">본문으로 건너뛰기</a>
${t.header ? t.header(d, nav) : head(d, nav)}
<main id="main">
${sec.join('\n')}
</main>
<footer class="ft"><div class="w"><b>${esc(d.name)}</b><span>${esc(d.address)}</span><span>${esc(d.phone)}</span>${d.biz ? `<span>${esc(d.biz)}</span>` : ''}${d.demo ? '<span>예시 화면입니다. 상호, 가격, 연락처는 실제가 아닙니다.</span>' : ''}</div></footer>
<nav class="bar" aria-label="바로 문의">${d.booking?.url ? `<a href="${esc(d.booking.url)}"${out(d.booking.url)}>${esc(d.booking.label || '네이버 예약')}</a>` : d.sms ? `<a href="sms:${digits(d.sms)}">문자 문의</a>` : ''}<a href="${tel(d)}">전화하기</a></nav>
</body>
</html>
`;
}
