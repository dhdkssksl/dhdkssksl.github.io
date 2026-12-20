(function(){
 var f=document.getElementById('trialForm');if(!f)return;
 var t0=Date.now();
 var phone=document.getElementById('fPhone');
 phone.addEventListener('input',function(){var d=phone.value.replace(/\D/g,'').slice(0,11);
  phone.value=d.length<4?d:d.length<8?d.slice(0,3)+'-'+d.slice(3):d.slice(0,3)+'-'+d.slice(3,d.length-4)+'-'+d.slice(-4)});
 function val(n){var el=f.querySelector('[name='+n+']:checked');return el?el.value:''}
 function vals(n){return [].map.call(f.querySelectorAll('[name='+n+']:checked'),function(e){return e.value})}
 var rules={name:function(){return f.name.value.trim().length>0},phone:function(){return /^01[016789]-?\d{3,4}-?\d{4}$/.test(phone.value)},
  cls:function(){return !!val('cls')},when:function(){return vals('when').length>0},agree:function(){return document.getElementById('fAgree').checked}};
 function check(k){var ok=rules[k](),box=f.querySelector('[data-f='+k+']');box.classList.toggle('err',!ok);
  var inp=box.querySelector('.inp');if(inp)inp.setAttribute('aria-invalid',!ok);return ok}
 Object.keys(rules).forEach(function(k){var box=f.querySelector('[data-f='+k+']');box.addEventListener('change',function(){if(box.classList.contains('err'))check(k)});box.addEventListener('input',function(){if(box.classList.contains('err'))check(k)})});
 f.addEventListener('submit',function(e){e.preventDefault();var first=null;
  Object.keys(rules).forEach(function(k){if(!check(k)&&!first)first=f.querySelector('[data-f='+k+']')});
  if(first){first.scrollIntoView({behavior:'smooth',block:'center'});var x=first.querySelector('input,textarea');if(x)x.focus({preventScroll:true});return}
  var esc=function(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var rows=[['이름',f.name.value.trim()],['연락처',phone.value],['희망 수업',val('cls')],['시간대',vals('when').join(', ')]];
  document.getElementById('doneSum').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('');
  function done(){f.style.display='none';var d=document.getElementById('done');d.classList.add('show');d.focus();scrollTo({top:d.getBoundingClientRect().top+scrollY-120,behavior:'smooth'})}
  var ep=f.getAttribute('data-endpoint'),demo=!ep||location.protocol==='file:'||/github\.io$/.test(location.hostname);
  if(demo){document.getElementById('fDemo').hidden=false;done();return}
  var btn=document.getElementById('fSubmit'),err=document.getElementById('fErr'),label=btn.textContent;
  btn.disabled=true;btn.textContent='보내는 중…';err.hidden=true;
  var data={name:f.name.value.trim(),phone:phone.value,cls:val('cls'),when:vals('when'),exp:val('exp'),memo:f.memo.value.trim(),agree:document.getElementById('fAgree').checked,website:f.website.value,elapsed:Date.now()-t0};
  var ts=f.querySelector('[name="cf-turnstile-response"]');if(ts)data.turnstile=ts.value;
  // 서버는 3초 미만 제출을 봇으로 보고 메일을 보내지 않으므로, 자동완성으로 빨리 쓴 사람도 놓치지 않게 3초가 지날 때까지 기다렸다 보냄
  var wait=Math.max(0,3200-(Date.now()-t0));
  new Promise(function(r){setTimeout(r,wait)}).then(function(){data.elapsed=Date.now()-t0;
   return fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})})
   .then(function(r){if(!r.ok)throw new Error(r.status);done()})
   .catch(function(){err.hidden=false;err.focus&&err.scrollIntoView({block:'center'});if(window.turnstile)try{turnstile.reset()}catch(x){}})
   .then(function(){btn.disabled=false;btn.textContent=label});
 });
})();
/* 수업 페이지에서 넘어오면 해당 수업 자동 선택 */
(function(){
 var f=document.getElementById('trialForm');if(!f)return;
 var map={private:'1:1',duet:'2:1',group:'6:1'},k=new URLSearchParams(location.search).get('cls');
 if(!map[k])return;
 f.querySelectorAll('input[name=cls]').forEach(function(r){if(r.value.indexOf(map[k])===0){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}});
})();
