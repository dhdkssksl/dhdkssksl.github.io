window.oaSteps=['계약 및 자료 준비','디자인 시안','홈페이지 제작','제작자 자체 검수','교차 검수','오류 수정 및 재확인','고객 최종 검수','배포 및 납품'];
window.oaPreview=value=>{
 try{
  const u=new URL(value);
  return u.origin===location.origin && /^\/(preview|samples)\//.test(u.pathname) && !u.username && !u.password && !u.search && !u.hash ? u.href : '';
 }catch{return ''}
};
