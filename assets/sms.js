(()=>{
const box=document.getElementById('smsDraft'),field=document.getElementById('smsText'),open=document.getElementById('smsOpen'),status=document.getElementById('smsStatus'),hint=status.textContent;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const canvas=document.getElementById('smsQR'),tip=document.getElementById('smsTip'),desktop=matchMedia('(min-width:760px) and (pointer:fine)');
let timer;
function drawQR(){
 if(!desktop.matches)return;
 try{
  if(!window.qrcode)throw Error('load');
  qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
  const code=qrcode(0,'M');
  code.addData(document.getElementById('directSMS').checked?'sms:01053084833?body='+encodeURIComponent(field.value):'https://dhdkssksl.github.io/sms.html#'+btoa(String.fromCharCode(...new TextEncoder().encode(field.value))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''),'Byte');code.make();
  const n=code.getModuleCount(),size=Math.max(2,Math.floor(320/(n+8)));
  canvas.width=canvas.height=(n+8)*size;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(code.isDark(r,c))ctx.fillRect((c+4)*size,(r+4)*size,size,size);
  canvas.hidden=false;
  tip.textContent=document.getElementById('directSMS').checked?'문자 앱이 열리지 않으면 체크를 해제해 주세요.':'스캔한 링크에서 ‘문자 앱 열기’를 누르세요.';
 }catch(err){canvas.hidden=true;tip.textContent=window.qrcode?'내용이 너무 길어요. 줄이거나 양식을 복사해 주세요.':'QR코드를 불러오지 못했어요. 양식을 복사해 주세요.'}
}
function refreshQR(){
 clearTimeout(timer);canvas.hidden=true;
 status.textContent=desktop.matches?'QR코드에 작성 내용이 담겨요. 다른 사람이 스캔하지 않도록 주의해 주세요.':hint;
 if(desktop.matches){tip.textContent='QR코드 생성 중…';timer=setTimeout(drawQR,180)}
}
desktop.addEventListener('change',refreshQR);
window.addEventListener('load',()=>{if(box.open)refreshQR()});
function sync(){open.href='sms:01053084833'+(ios?'&':'?')+'body='+encodeURIComponent(field.value);refreshQR()}
document.getElementById('directSMS').onchange=refreshQR;
field.oninput=sync;
document.getElementById('smsClose').onclick=()=>box.close();
document.getElementById('smsCopy').onclick=async()=>{
 try{await navigator.clipboard.writeText(field.value);status.textContent='복사했어요. 문자 앱에 붙여 넣어 주세요.'}
 catch{field.focus();field.select();status.textContent='선택된 내용을 직접 복사해 주세요.'}
};
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="sms:"]');
 if(!link||link===open||!box.showModal)return;
 e.preventDefault();
 const read=id=>document.getElementById(id)?.value.trim()||'';
 const quote=link.id==='smsBill', bill=document.getElementById('useBill');
 const note=quote?bill.dataset.note:document.getElementById('attached')?.firstChild?.nodeValue||'';
 const plan=quote?bill.dataset.plan:read('f-opt');
 const budget=document.querySelector('input[name=bud]:checked')?.value||'';
 const blank=x=>x==='상담 후 결정'?'':x;
 const draft=['[오안나니 홈페이지 제작 문의]','업종 / 상호: '+read('f-name'),'희망 플랜: '+blank(plan),...(note?['선택 내역: '+note]:[]),'예산: '+blank(budget),'희망 일정: '+read('f-when'),'참고 사이트: '+read('f-ref'),'문의 내용: '+read('f-msg')].join('\n');
 if(field.dataset.original!==draft){field.value=draft;field.dataset.original=draft}
 sync();box.showModal();
});
})();
