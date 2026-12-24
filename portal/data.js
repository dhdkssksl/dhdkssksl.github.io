/* 오안나니 고객 · 관리 시제품 — 가상 데이터만 사용합니다. 실제 고객 정보를 넣지 마세요.
   실제 운영 전에는 서버 인증과 접근 권한(고객은 자기 프로젝트만, 관리자는 전체)을 따로 만들어야 합니다. */
window.OA_DEMO = {
 version: 3,
 steps: ['계약 완료', '자료 수집', '디자인 시안 확정', '메인 페이지 제작', '하위 페이지 제작', '최종 검수', '홈페이지 공개'],
 // 단계별 비중(합 100). 진행 중인 단계는 절반만 반영
 weights: [10, 10, 15, 25, 20, 15, 5],
 projects: [
  { id: 'p1', client: '온유필라테스', who: '원장님', plan: 'BUSINESS', step: 4, start: '2026-12-02', due: '2027-01-08',
    revTotal: 3, revLeft: 2, maint: true, health: 'ok', preview: '../preview/onyu/index.html',
    pages: ['메인', '수업 안내', '강사 소개', '공간 소개', '체험 신청'],
    domain: { name: 'onyu-pilates.example', exp: '2027-12-20' },
    items: [['BUSINESS 플랜 (최대 5페이지)', 1, 190000], ['체험 신청 알림 메일 연결', 1, 0]],
    pays: [['2026-12-02', 95000, '계약금 50%'], ['2026-12-16', 57000, '중도금 30%']],
    proofs: [['v1', '2026-12-10', '첫 시안: 밝은 우드 톤'], ['v2', '2026-12-18', '메인 사진 교체 · 버튼 색 조정']], approved: 'v2',
    notes: [['2026-12-20', '하위 페이지 사진 3장 추가로 받기로 함']] },
  { id: 'p2', client: '솔빛 로스터리', who: '대표님', plan: 'STARTER', step: 2, start: '2026-12-15', due: '2026-12-30',
    revTotal: 2, revLeft: 2, maint: false, health: 'none', preview: '../samples/starter-cafe/index.html',
    pages: ['메인 (1페이지)'], domain: null,
    items: [['STARTER 플랜 (1페이지)', 1, 90000], ['지도 · 영업시간 표시', 1, 0]],
    pays: [['2026-12-15', 45000, '계약금 50%']], proofs: [['v1', '2026-12-22', '첫 시안']], approved: '', notes: [] },
  { id: 'p3', client: '바른셈 세무회계', who: '세무사님', plan: 'BUSINESS', step: 5, start: '2026-11-18', due: '2026-12-26',
    revTotal: 3, revLeft: 0, maint: true, health: 'ok', preview: '../samples/business-tax/index.html',
    pages: ['메인', '사무소 소개', '서비스', '세무 안내', '상담 신청'], domain: { name: 'bareunsem.example', exp: '2027-01-12' },
    items: [['BUSINESS 플랜 (최대 5페이지)', 1, 190000], ['기장료 계산기', 1, 40000]],
    pays: [['2026-11-18', 115000, '계약금 50%'], ['2026-12-05', 69000, '중도금 30%']],
    proofs: [['v1', '2026-11-28', '첫 시안'], ['v2', '2026-12-03', '색상 블루로 변경']], approved: 'v2', notes: [['2026-12-21', '공개 전 최종 확인 통화 예정']] },
  { id: 'p4', client: '채움 부동산', who: '대표님', plan: 'PROFESSIONAL', step: 7, start: '2026-10-20', due: '2026-12-05',
    revTotal: 5, revLeft: 1, maint: true, health: 'warn', preview: '../samples/business-realty/index.html',
    pages: ['메인', '매물 찾기', '동네 정보', '중개 서비스', '상담'], domain: { name: 'chaeum-realty.example', exp: '2027-02-03' },
    items: [['PROFESSIONAL 플랜 (최대 10페이지)', 1, 390000], ['매물 관리 화면', 1, 60000]],
    pays: [['2026-10-20', 225000, '계약금 50%'], ['2026-11-12', 135000, '중도금 30%'], ['2026-12-05', 90000, '잔금 20%']],
    proofs: [['v1', '2026-11-02', '첫 시안']], approved: 'v1', notes: [['2026-12-23', '문의 폼 전송 지연 신고 → 확인 중']] },
  { id: 'p5', client: '몽글 펫살롱', who: '원장님', plan: 'STARTER', step: 0, start: '2026-12-23', due: '2027-01-10',
    revTotal: 2, revLeft: 2, maint: false, health: 'none', preview: '../samples/starter-pet/index.html',
    pages: ['메인 (1페이지)'], domain: null, items: [['STARTER 플랜 (1페이지)', 1, 90000]], pays: [], proofs: [], approved: '', notes: [] }
 ],
 requests: [
  { id: 'r1', pid: 'p1', d: '2026-12-12', page: '메인', text: '첫 화면 사진을 밝은 것으로 바꿔 주세요.', st: 'done' },
  { id: 'r2', pid: 'p1', d: '2026-12-22', page: '수업 안내', text: '그룹 수업 시간표에 토요일 오전반을 추가해 주세요.', st: 'doing' },
  { id: 'r3', pid: 'p3', d: '2026-12-19', page: '서비스', text: '법인 기장 가격 문구 수정 요청', st: 'wait' },
  { id: 'r4', pid: 'p4', d: '2026-12-23', page: '상담', text: '상담 신청을 보내도 알림이 늦게 와요.', st: 'wait' }
 ],
 events: [
  { d: '2026-12-26', pid: 'p3', t: '공개 (납품 예정)' }, { d: '2026-12-28', pid: 'p2', t: '시안 확정 회의' },
  { d: '2026-12-30', pid: 'p2', t: '납품 예정' }, { d: '2027-01-05', pid: 'p1', t: '최종 검수' },
  { d: '2027-01-08', pid: 'p1', t: '납품 예정' }, { d: '2027-01-10', pid: 'p5', t: '납품 예정' }
 ],
 outages: [
  { id: 'o1', pid: 'p4', d: '2026-12-23', t: '상담 신청 알림 메일 지연', st: 'open' },
  { id: 'o2', pid: 'p3', d: '2026-12-08', t: '모바일 메뉴가 열리지 않음 (수정 완료)', st: 'done' }
 ]
};
