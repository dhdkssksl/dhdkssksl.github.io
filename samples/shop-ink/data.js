/* 기본 상품과 상품 사진. 관리자에서 바꾼 가격과 재고는 브라우저에 따로 저장됩니다 */
const BASE = [
  { id: 'dawn', c: '잉크', l: '새벽선', n: '새벽 네 시', k: '#1f3a6e', p: 14000, s: 24, d: '가로등 꺼지기 직전의 남색. 일기와 서명에 두루 써요.' },
  { id: 'bus', c: '잉크', l: '새벽선', n: '첫차', k: '#2f62a8', p: 16000, s: 18, d: '첫 버스가 헤드라이트를 켜는 순간의 파랑. 매일 쓰는 글씨에 질리지 않아요.' },
  { id: 'frost', c: '잉크', l: '새벽선', n: '겨울 창문', k: '#446f8f', p: 16000, s: 14, d: '성에 낀 유리 너머의 푸른 회색. 물을 섞으면 안개처럼 퍼져요.' },
  { id: 'deep', c: '잉크', l: '새벽선', n: '깊은 바다', k: '#0f2c4a', p: 18000, s: 20, d: '검정에 가까운 남색. 굵은 촉으로 쓰면 푸른빛이 드러나요.' },
  { id: 'quilt', c: '잉크', l: '새벽선', n: '남보라 이불', k: '#4a4a9c', p: 16000, s: 11, d: '늦은 밤에 덮는 보랏빛 파랑. 편지의 첫 줄에 잘 어울려요.' },
  { id: 'hydra', c: '잉크', l: '새벽선', n: '수국 길', k: '#5d62b0', p: 16000, s: 9, d: '장마철 수국의 연보라. 물에 닿으면 분홍빛이 갈라져 나와요.' },
  { id: 'moss', c: '잉크', l: '숲길선', n: '이끼 담장', k: '#3e5b34', p: 14000, s: 18, d: '비 맞은 담장의 초록. 마르면 회색빛이 살짝 돌아요.' },
  { id: 'rain', c: '잉크', l: '숲길선', n: '비 온 뒤', k: '#21677a', p: 14000, s: 21, d: '하늘이 개기 전의 청록. 농담이 가장 크게 나타나요.' },
  { id: 'pine', c: '잉크', l: '숲길선', n: '소나무 그늘', k: '#1d4a3c', p: 18000, s: 16, d: '한낮에도 어두운 숲의 초록. 계약서와 서명에 묵직하게 남아요.' },
  { id: 'olive', c: '잉크', l: '숲길선', n: '올리브 절임', k: '#66662a', p: 16000, s: 13, d: '노랑이 섞인 카키. 갱지나 크라프트지 위에서 특히 좋아요.' },
  { id: 'pond', c: '잉크', l: '숲길선', n: '연못 바닥', k: '#2b7566', p: 16000, s: 10, d: '맑은 물 아래 비치는 청록. 천천히 쓰면 색이 층을 이뤄요.' },
  { id: 'mug', c: '잉크', l: '숲길선', n: '쑥떡', k: '#5f7350', p: 16000, s: 12, d: '부드러운 쑥색. 오래 읽어도 편해서 필사에 알맞아요.' },
  { id: 'plum', c: '잉크', l: '노을선', n: '자두 껍질', k: '#6d1f3f', p: 14000, s: 9, d: '붉은 보라. 획이 겹치면 검붉은 테두리가 생겨요.' },
  { id: 'brick', c: '잉크', l: '노을선', n: '젖은 벽돌', k: '#9c3826', p: 14000, s: 15, d: '차분한 붉은색. 교정 볼 때 눈이 덜 피로해요.' },
  { id: 'tange', c: '잉크', l: '노을선', n: '감귤 상자', k: '#b34c08', p: 14000, s: 3, d: '밑줄과 제목에 어울리는 주황. 밝은 종이에서 잘 보여요.' },
  { id: 'camel', c: '잉크', l: '노을선', n: '동백', k: '#a81e33', p: 16000, s: 17, d: '눈 위에 떨어진 꽃의 빨강. 짧은 축하 인사를 또렷하게 써요.' },
  { id: 'rose', c: '잉크', l: '노을선', n: '장미 담장', k: '#b03a63', p: 16000, s: 8, d: '오월 담장의 진분홍. 마르면서 살짝 어두워져요.' },
  { id: 'quince', c: '잉크', l: '노을선', n: '모과청', k: '#8f6212', p: 16000, s: 15, d: '유리병 속 진한 금빛 갈색. 햇빛 아래에서 가장 예뻐요.' },
  { id: 'cloud', c: '잉크', l: '밤길선', n: '먹구름', k: '#4a4f57', p: 14000, s: 30, d: '검정보다 부드러운 회색. 연필처럼 가볍게 써져요.' },
  { id: 'tea', c: '잉크', l: '밤길선', n: '보리차', k: '#74491a', p: 14000, s: 0, d: '오래된 편지 같은 갈색. 미색 종이와 잘 맞아요.' },
  { id: 'stone', c: '잉크', l: '밤길선', n: '벼루', k: '#1b1b1f', p: 18000, s: 32, d: '갈아 낸 먹처럼 깊은 검정. 어떤 종이에도 단정하게 남아요.' },
  { id: 'grape', c: '잉크', l: '밤길선', n: '포도밭', k: '#4b2a5e', p: 18000, s: 10, d: '해가 진 뒤의 보라. 획 끝에 붉은 윤기가 맺혀요.' },
  { id: 'chest', c: '잉크', l: '밤길선', n: '군밤', k: '#4e2f22', p: 16000, s: 14, d: '껍질째 구운 밤의 갈색. 검정 대신 매일 쓰기 좋아요.' },
  { id: 'dried', c: '잉크', l: '밤길선', n: '마른 장미', k: '#84505a', p: 16000, s: 7, d: '책 사이에서 찾은 꽃잎 색. 여백이 많은 글에 어울려요.' },
  { id: 'glass', c: '펜', n: '나무 딥펜', k: '#21677a', p: 22000, s: 12, d: '나무 축에 금속 촉을 끼운 펜. 잉크에 찍어 쓰고 물에 헹구면 색을 금방 바꿀 수 있어요.', t: 'glass' },
  { id: 'fine', c: '펜', n: '가는 선 만년필', k: '#1a1b1f', p: 38000, s: 8, d: 'EF 촉. 작은 글씨를 쓰는 분께 맞아요. 컨버터가 들어 있어요.', t: 'pen' },
  { id: 'pocket', c: '펜', n: '은빛 만년필', k: '#6b7680', p: 19000, s: 16, d: '금속 몸통이라 묵직하게 잡혀요. M 촉이라 획이 넉넉해요.', t: 'pen' },
  { id: 'book', c: '종이', n: '번지지 않는 노트', k: '#3e5b34', p: 9000, s: 40, d: 'A5, 160쪽. 잉크가 뒷면에 거의 비치지 않는 종이예요.', t: 'book' },
  { id: 'letter', c: '종이', n: '낱장 편지지', k: '#6d1f3f', p: 6000, s: 25, d: '스무 장 묶음. 줄 간격 9mm라 글씨가 커도 편해요.', t: 'letter' },
  { id: 'daily', c: '종이', n: '날짜 없는 일기장', k: '#1f3a6e', p: 13000, s: 11, d: '쓰고 싶은 날만 써도 되는 일기장. 하루 한 쪽씩 200일.', t: 'book' }
];
/* 잉크 노선 네 갈래: 이름, 대표 잉크, 소개 */
const LINES = [['새벽선', 'deep', '해 뜨기 전의 파랑과 남색'], ['숲길선', 'pine', '비 맞은 잎과 물가의 초록'], ['노을선', 'camel', '꽃과 흙, 저녁 하늘의 붉은색'], ['밤길선', 'grape', '먹과 나무, 늦은 밤의 색']];
const shade = (c, w) => `color-mix(in srgb,${c} ${100 - Math.abs(w)}%,${w > 0 ? '#fff' : '#000'})`;
/* 사진이 있는 상품은 사진, 관리자에서 새로 넣은 상품은 색과 종류에 맞춘 그림을 보여 줍니다 */
const PHOTO = { glass: 'dip', fine: 'fine', pocket: 'silver', book: 'book', letter: 'letter', daily: 'daily' };
BASE.filter(x => x.c === '잉크').forEach(x => { PHOTO[x.id] = 'ink-' + x.id; });
const pic = (x, alt = '') => PHOTO[x.id] ? `<img src="img/${PHOTO[x.id]}.webp" alt="${alt}" width="820" height="885">` : x.c === '잉크' ? `<img src="img/ink-any.webp" alt="${alt}" width="760" height="900" style="background:${/^#[0-9a-f]{6}$/i.test(x.k) ? x.k : '#444444'}">` : art(x);
let artN = 0;
function art(x) {
  const k = /^#[0-9a-f]{6}$/i.test(x.k) ? x.k : '#444444', id = 'ink' + (++artN), S = b => `<svg viewBox="0 0 200 220" aria-hidden="true">${b}</svg>`;
  if (x.t === 'pen') return S(`<g transform="rotate(38 100 110)"><rect x="86" y="8" width="28" height="104" rx="13" style="fill:${k}"/><rect x="92" y="14" width="6" height="92" rx="3" fill="#fff" opacity=".28"/><rect x="112" y="16" width="5" height="58" rx="2" fill="#c9b27a"/><rect x="85" y="104" width="30" height="9" fill="#c9b27a"/><path d="M88 113h24l-4 46H92z" style="fill:${shade(k, -25)}"/><path d="M92 159h16l-3 26-5 18-5-18z" fill="#d6c08a"/><path d="M100 172v30" stroke="#6b5a2c" stroke-width="1.4"/><circle cx="100" cy="172" r="2.4" fill="#6b5a2c"/></g>`);
  if (x.t === 'glass') return S(`<g transform="rotate(38 100 110)"><path d="M94 8h12l3 128H91z" style="fill:${shade(k, 62)}"/><path d="M98 10l-1 124M103 10l2 124" style="stroke:${shade(k, 20)}" stroke-width="2"/><circle cx="100" cy="142" r="11" style="fill:${shade(k, 40)}"/><path d="M91 152h18l2 18-11 36-11-36z" style="fill:${shade(k, 50)}"/><path d="M96 154l4 48 4-48M91 168l9 34 9-34" fill="none" style="stroke:${k}" stroke-width="1.8"/></g>`);
  if (x.t === 'book') return S(`<path d="M46 26h112v176H46z" fill="#fff"/><path d="M158 26v176h-8V26z" fill="#d8d6cc"/><path d="M38 20h112v176H38z" style="fill:${k}"/><path d="M38 20h16v176H38z" style="fill:${shade(k, -28)}"/><rect x="74" y="52" width="58" height="34" fill="#fbf9f1"/><path d="M82 64h42M82 74h26" stroke="#8d8e8a" stroke-width="2.4"/><path d="M136 20v176" stroke="#fff" opacity=".7" stroke-width="4"/>`);
  if (x.t === 'letter') return S(`<path d="M52 30l110 8-10 160-110-8z" fill="#e4e0d2"/><path d="M40 24h112v164H40z" fill="#fffdf6" stroke="#d8d6cc"/><path d="M54 54h84M54 74h84M54 94h84M54 114h84M54 134h84M54 154h84" style="stroke:${shade(k, 60)}" stroke-width="1.6"/><path d="M56 48c12-10 10 8 22 0s14 6 26-2 10 5 22 0M56 68c10-9 14 7 24-1s12 5 22 0" fill="none" style="stroke:${k}" stroke-width="3" stroke-linecap="round"/>`);
  return S(`<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" style="stop-color:${shade(k, -30)}"/><stop offset=".25" style="stop-color:${shade(k, 14)}"/><stop offset="1" style="stop-color:${shade(k, -18)}"/></linearGradient></defs><rect x="66" y="14" width="68" height="46" rx="5" fill="#1a1b1f"/><rect x="73" y="18" width="7" height="38" fill="#fff" opacity=".22"/><path d="M74 60h52v12c24 5 40 18 40 40v78c0 9-7 16-16 16H50c-9 0-16-7-16-16v-78c0-22 16-35 40-40z" fill="#dfe5e6"/><path d="M78 84h44c20 4 34 14 34 30v74c0 5-4 9-9 9H53c-5 0-9-4-9-9v-74c0-16 14-26 34-30z" fill="url(#${id})"/><path d="M50 116c2-12 10-18 20-21" stroke="#fff" opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="62" y="122" width="76" height="52" fill="#fbf9f1"/><circle cx="78" cy="148" r="8" style="fill:${k}"/><path d="M92 142h36M92 153h24" stroke="#1a1b1f" stroke-width="3"/>`);
}
