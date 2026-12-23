/* 방문 통계 (Cloudflare Web Analytics) — 쿠키를 쓰지 않고 페이지 방문 수 · 경로만 집계합니다.
   TOKEN이 비어 있으면 아무 요청도 하지 않습니다. 실제 주소(dhdkssksl.github.io)에서만 동작합니다 (작업 · 시험 중 방문은 세지 않음).
   TOKEN은 Cloudflare 대시보드 → Web Analytics → 사이트 추가 후 나오는 코드의 "token" 값입니다. 공개되어도 되는 값입니다. */
(function () {
 var TOKEN = 'a8ec0efd4705438f87fa28a89e671295';
 if (!TOKEN || location.hostname !== 'dhdkssksl.github.io') return;
 var s = document.createElement('script');
 s.type = 'module'; // Cloudflare가 안내한 코드와 같은 방식
 s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
 s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
 document.head.appendChild(s);
 function note() { // 방문 통계 사용 안내 (바닥글)
  var cp = document.querySelector('footer .cp');
  if (!cp || cp.querySelector('.stats-note')) return;
  var n = document.createElement('span'); n.className = 'stats-note';
  n.textContent = '방문 통계: 쿠키 없이 방문 수만 집계 (Cloudflare Web Analytics)';
  cp.appendChild(n);
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', note); else note();
})();
