const byId=id=>document.getElementById(id);
function display(){
 const demo=!location.hash, params=new URLSearchParams(location.hash.slice(1));
 const n=demo?4:Number(params.get('step')),at=params.get('at'),due=params.get('due');
 const valid=demo||(/^[0-8]$/.test(params.get('step'))&&/^\d{13}$/.test(at)&&(!due||/^\d{4}-\d\d-\d\d$/.test(due)));
 byId('error').hidden=valid;byId('report').hidden=!valid;
 if(!valid)return;
 byId('tag').textContent=demo?'예시 화면':'제작 현황';
 byId('count').textContent='총 8단계 중 '+n+'단계 완료';
 byId('phase').textContent=oaSteps[n]||'납품 완료';
 byId('percent').textContent=Math.round(n*100/8)+'%';
 byId('bar').value=n;
 byId('date').textContent='납품 예정일  '+(due||'협의 중');
 byId('stamp').textContent=demo?'가상 프로젝트입니다.':new Date(Number(at)).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' 공유 · 한국시간';
 byId('steps').replaceChildren(...oaSteps.map((name,i)=>{
  const li=document.createElement('li');
  li.className=i<n?'done':i===n?'current':'';
  for(const [tag,text] of [['i',i<n?'✓':i+1],['span',name],['small',i<n?'완료':i===n?'진행 중':'예정']]){
   const node=document.createElement(tag);node.textContent=text;li.append(node)
  }
  return li;
 }));
 const url=oaPreview(params.get('view'));
 byId('view').hidden=!url;byId('view').href=url||'#';
 byId('info').textContent=demo?'실제 진행 상황은 담당자가 보낸 전용 링크를 열어 확인하세요.':'공유 당시의 진행 상황입니다. 수정할 페이지와 원하는 변경 내용을 문자로 알려 주세요.';
 byId('request').href=demo?'../contact.html':'sms:01053084833?body='+encodeURIComponent('홈페이지 수정 요청\n페이지명 및 수정 내용: ');
 byId('request').textContent=demo?'상담 안내 보기':'문자로 수정 요청';
}
display();window.addEventListener('hashchange',display);
