(function(){
 var f=document.getElementById('trialForm');if(!f)return;
 f.noValidate=true; // 스크립트가 켜져 있으면 화면 안내로 검사 (스크립트가 없으면 브라우저 기본 검사 + POST 전송)
 var t0=Date.now(),sending=false;
 var btn=document.getElementById('fSubmit'),err=document.getElementById('fErr'),errMsg=document.getElementById('fErrMsg');
 btn.disabled=false;
 // 신청 번호: 같은 신청을 다시 보내도 메일이 한 번만 가게 하는 값 (개인정보 아님)
 var rid=(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));
 if(f.rid)f.rid.value=rid;
 var phone=document.getElementById('fPhone');
 phone.addEventListener('input',function(){var d=phone.value.replace(/\D/g,'').slice(0,11);
  phone.value=d.length<4?d:d.length<8?d.slice(0,3)+'-'+d.slice(3):d.slice(0,3)+'-'+d.slice(3,d.length-4)+'-'+d.slice(-4)});
 function val(n){var el=f.querySelector('[name='+n+']:checked');return el?el.value:''}
 function vals(n){return [].map.call(f.querySelectorAll('[name='+n+']:checked'),function(e){return e.value})}
 var rules={name:function(){return f.name.value.trim().length>0},phone:function(){return /^01[016789]-?\d{3,4}-?\d{4}$/.test(phone.value)},
  cls:function(){return !!val('cls')},when:function(){return vals('when').length>0},agree:function(){return document.getElementById('fAgree').checked}};
 function check(k){var ok=rules[k](),box=f.querySelector('[data-f='+k+']');box.classList.toggle('err',!ok);
  // 스크린리더용: 오류일 때만 칸(또는 선택지 묶음)에 오류 상태와 안내 문구를 연결 (평소에는 숨긴 문구를 읽지 않게)
  var t=box.querySelector('.inp,[role=radiogroup],[role=group]')||box.querySelector('input'),m=box.querySelector('.emsg');
  if(t){t.setAttribute('aria-invalid',!ok);if(!ok&&m&&m.id)t.setAttribute('aria-describedby',m.id);else t.removeAttribute('aria-describedby')}return ok}
 Object.keys(rules).forEach(function(k){var box=f.querySelector('[data-f='+k+']');box.addEventListener('change',function(){if(box.classList.contains('err'))check(k)});box.addEventListener('input',function(){if(box.classList.contains('err'))check(k)})});
 function fail(msg){errMsg.textContent=msg;err.hidden=false;err.scrollIntoView({block:'center'});if(window.turnstile)try{turnstile.reset()}catch(x){}}
 f.addEventListener('submit',function(e){e.preventDefault();if(sending)return;var first=null;
  Object.keys(rules).forEach(function(k){if(!check(k)&&!first)first=f.querySelector('[data-f='+k+']')});
  if(first){first.scrollIntoView({behavior:'smooth',block:'center'});var x=first.querySelector('input,textarea');if(x)x.focus({preventScroll:true});return}
  var esc=function(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var rows=[['이름',f.name.value.trim()],['연락처',phone.value],['희망 수업',val('cls')],['시간대',vals('when').join(', ')]];
  function done(){document.getElementById('doneSum').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('');
   f.style.display='none';var d=document.getElementById('done');d.classList.add('show');d.focus();scrollTo({top:d.getBoundingClientRect().top+scrollY-120,behavior:'smooth'})}
  var ep=f.getAttribute('data-endpoint'),demo=!ep||location.protocol==='file:'||/github\.io$/.test(location.hostname);
  if(demo){document.getElementById('fDemo').hidden=false;done();return}
  var label=btn.textContent;sending=true;btn.disabled=true;btn.textContent='보내는 중…';err.hidden=true;
  var data={name:f.name.value.trim(),phone:phone.value,cls:val('cls'),when:vals('when'),exp:val('exp'),memo:f.memo.value.trim(),agree:document.getElementById('fAgree').checked,hp_field:f.hp_field.value,rid:rid};
  var ts=f.querySelector('[name="cf-turnstile-response"]');if(ts)data.turnstile=ts.value;
  // 서버는 3초 미만 제출을 '확인 필요'로 표시하므로, 자동완성으로 빨리 쓴 사람도 정상 처리되게 3초가 지날 때까지 기다렸다 보냄
  var wait=Math.max(0,3200-(Date.now()-t0)),limit=window.TRIAL_TIMEOUT_MS||15000,ctl=window.AbortController?new AbortController():null,timer;
  new Promise(function(r){setTimeout(r,wait)}).then(function(){data.elapsed=Date.now()-t0;
    timer=setTimeout(function(){if(ctl)ctl.abort()},limit);
    return fetch(ep,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),signal:ctl?ctl.signal:undefined})})
   .then(function(r){ // 200이어도 JSON이 아니거나 ok:true가 아니면 실패로 봄 (점검 페이지 등)
     if(!/application\/json/.test(r.headers.get('content-type')||''))throw new Error('not_json');
     return r.json().then(function(j){if(!r.ok||!j||j.ok!==true)throw new Error(j&&j.error||'fail');done()})})
   .catch(function(x){fail(x&&x.name==='AbortError'?'응답이 늦어 신청을 확인하지 못했어요.':'신청을 보내지 못했어요.')})
   .then(function(){clearTimeout(timer);sending=false;btn.disabled=false;btn.textContent=label});
 });
})();
/* 수업 페이지에서 넘어오면 해당 수업 자동 선택 */
(function(){
 var f=document.getElementById('trialForm');if(!f)return;
 var map={private:'1:1',duet:'2:1',group:'6:1'},k=new URLSearchParams(location.search).get('cls');
 if(!map[k])return;
 f.querySelectorAll('input[name=cls]').forEach(function(r){if(r.value.indexOf(map[k])===0){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}});
})();
