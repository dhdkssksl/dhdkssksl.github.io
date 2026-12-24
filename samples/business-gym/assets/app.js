/* 단단짐 피트니스 (BUSINESS 샘플) — 가상 매장 데이터 */
(function(){
 'use strict';
 var $=function(s,r){return (r||document).querySelector(s)};
 var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
 var won=function(n){return n.toLocaleString('ko-KR')+'원'};

 /* 모바일 메뉴 */
 var menu=$('.menu'),mnav=$('#mnav');
 if(menu&&mnav){
  menu.addEventListener('click',function(){
   var open=menu.getAttribute('aria-expanded')!=='true';
   menu.setAttribute('aria-expanded',open);
   menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
   mnav.classList.toggle('open',open);
  });
  document.addEventListener('keydown',function(e){
   if(e.key==='Escape'&&mnav.classList.contains('open')){menu.click();menu.focus();}
  });
 }

 /* 나타나기 */
 var ups=$$('.rv-up');
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px'});
  ups.forEach(function(el){io.observe(el)});
 }else ups.forEach(function(el){el.classList.add('in')});

 /* 영업시간: 0=일 … 6=토 (공휴일은 일요일과 같음) */
 var HOURS={0:[9,20],1:[6,24],2:[6,24],3:[6,24],4:[6,24],5:[6,24],6:[8,22]};
 var DAYS=['일','월','화','수','목','금','토'];
 var now=new Date(),dow=now.getDay(),h=now.getHours()+now.getMinutes()/60;
 var open=h>=HOURS[dow][0]&&h<HOURS[dow][1];

 /* 시간대별 평균 이용 인원 (가상 통계) */
 var CURVE=[0,0,0,0,0,0,18,34,28,16,12,14,22,20,14,12,16,30,52,60,48,34,20,10];
 var WEEKEND=[0,0,0,0,0,0,0,0,14,24,30,32,28,26,24,22,20,16,12,8,4,0,0,0];
 var curve=(dow===0||dow===6)?WEEKEND:CURVE;

 var st=$('[data-live]');
 if(st){
  var label=$('.dot',st),num=$('.crowd b',st),desc=$('.crowd span',st),bars=$('.bars',st);
  var hr=now.getHours();
  if(open){
   var n=curve[hr]||8,max=64,ratio=n/max;
   label.textContent='지금 운영 중';
   num.textContent=n+'명';
   desc.textContent=ratio<.35?'여유 · 바로 운동하기 좋아요':ratio<.7?'보통 · 인기 기구는 잠깐 대기':'혼잡 · 30분 뒤가 더 여유로워요';
  }else{
   label.textContent='지금은 운영 시간이 아니에요';
   label.classList.add('off');
   num.textContent='—';
   var t=dow,nx=(h<HOURS[dow][0])?dow:(dow+1)%7;
   desc.textContent=(nx===dow?'오늘 ':'내일 ')+HOURS[nx][0]+'시에 문을 열어요';
  }
  var start=HOURS[dow][0],end=HOURS[dow][1],html='';
  for(var i=start;i<end;i++){
   var v=curve[i]||6;
   html+='<i style="height:'+Math.max(8,Math.round(v/64*100))+'%"'+(open&&i===hr?' class="now"':'')+' title="'+i+'시 평균 '+v+'명"></i>';
  }
  bars.innerHTML=html;
  bars.setAttribute('aria-label',DAYS[dow]+'요일 시간대별 평균 이용 인원 그래프, '+start+'시부터 '+end+'시까지');
  $('.bars-x',st).innerHTML='<span>'+start+'시</span><span>'+Math.round((start+end)/2)+'시</span><span>'+(end===24?'24':end)+'시</span>';
 }

 /* 영업시간 표: 오늘 강조 */
 $$('.hours tr[data-d]').forEach(function(tr){
  if(tr.getAttribute('data-d').split(',').indexOf(String(dow))>-1){tr.classList.add('today');tr.setAttribute('aria-current','date');}
 });

 /* 탭 */
 $$('[role=tablist]').forEach(function(list){
  var tabs=$$('[role=tab]',list);
  function sel(t,focus){
   tabs.forEach(function(x){
    var on=x===t;
    x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;
    $('#'+x.getAttribute('aria-controls')).hidden=!on;
   });
   if(focus)t.focus();
   if(t.dataset.hash&&history.replaceState)history.replaceState(null,'','#'+t.dataset.hash);
  }
  tabs.forEach(function(t,i){
   t.addEventListener('click',function(){sel(t)});
   t.addEventListener('keydown',function(e){
    var k=e.key,j=null;
    if(k==='ArrowRight')j=(i+1)%tabs.length;else if(k==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;else if(k==='Home')j=0;else if(k==='End')j=tabs.length-1;
    if(j!==null){e.preventDefault();sel(tabs[j],true);}
   });
  });
  var hs=location.hash.slice(1);
  var hit=tabs.filter(function(t){return t.dataset.hash===hs})[0];
  if(hit)sel(hit);
 });

 /* 시간표: 오늘 요일 강조 */
 var tt=$('.tt');
 if(tt){
  var col=dow===0?7:dow; /* 표는 월(1)~일(7) */
  var th=$$('thead th',tt)[col];
  if(th){th.classList.add('today');th.setAttribute('aria-current','date');th.textContent+=' · 오늘';}
 }

 /* 회원권 계산기 */
 var calc=$('#calc');
 if(calc){
  var PLAN={1:99000,3:249000,6:429000,12:690000};
  var ADD={locker:[10000,'개인 락커'],wear:[10000,'운동복 · 수건'],gx:[30000,'GX 무제한'],pt:[550000,'PT 10회(1회 55,000원)']};
  var out=$('#sum');
  function render(){
   var m=+$('input[name=months]:checked',calc).value;
   var base=PLAN[m],total=base,rows='<li><span>헬스 '+m+'개월</span><b>'+won(base)+'</b></li>';
   $$('input[name=add]:checked',calc).forEach(function(c){
    var a=ADD[c.value],p=c.value==='pt'?a[0]:a[0]*m;
    total+=p;rows+='<li><span>'+a[1]+(c.value==='pt'?'':' × '+m+'개월')+'</span><b>'+won(p)+'</b></li>';
   });
   var save=PLAN[1]*m-base;
   $('.total',out).textContent=won(total);
   $('.per',out).textContent='월 '+won(Math.round(total/m/100)*100)+(save>0?' · 1개월권보다 '+won(save)+' 절약':'');
   $('ul',out).innerHTML=rows;
   try{sessionStorage.setItem('dd-plan',JSON.stringify({m:m,total:total}))}catch(e){}
  }
  calc.addEventListener('change',render);
  render();
 }

 /* 무료 체험 신청 폼 (샘플: 실제로 전송하지 않고 이 브라우저에만 저장) */
 var form=$('#apply');
 if(form){
  var sets=$$('fieldset',form),bar=$$('.fstep i',form),step=0;
  try{
   var plan=JSON.parse(sessionStorage.getItem('dd-plan')||'null');
   if(plan){$('#memo').value='회원권 계산기: '+plan.m+'개월, 예상 '+won(plan.total);}
  }catch(e){}
  var q=new URLSearchParams(location.search).get('p');
  if(q){var r=$('input[name=goal][value="'+q+'"]',form);if(r)r.checked=true;}
  var d=$('#date');
  if(d){var t=new Date();t.setDate(t.getDate()+1);d.min=t.toISOString().slice(0,10);}

  function check(fs){
   var ok=true;
   $$('[data-req]',fs).forEach(function(f){
    var el=$('input,select',f),v;
    if(el.type==='radio'||el.type==='checkbox'){v=$$('input:checked',f).length>0;}
    else{v=el.value.trim();if(el.id==='phone')v=/^01[016789]-?\d{3,4}-?\d{4}$/.test(v);}
    f.classList.toggle('bad',!v);
    if(el.type!=='radio')el.setAttribute('aria-invalid',!v);
    if(!v&&ok){ok=false;el.focus();}
   });
   return ok;
  }
  function go(n){
   sets[step].hidden=true;step=n;sets[step].hidden=false;
   bar.forEach(function(b,i){b.classList.toggle('on',i<=step)});
   var lg=$('legend',sets[step]);if(lg){lg.tabIndex=-1;lg.focus();}
  }
  $$('[data-next]',form).forEach(function(b){b.addEventListener('click',function(){if(check(sets[step]))go(step+1)})});
  $$('[data-prev]',form).forEach(function(b){b.addEventListener('click',function(){go(step-1)})});
  $('#phone').addEventListener('input',function(e){
   var v=e.target.value.replace(/\D/g,'').slice(0,11);
   e.target.value=v.length>7?v.slice(0,3)+'-'+v.slice(3,v.length-4)+'-'+v.slice(-4):v.length>3?v.slice(0,3)+'-'+v.slice(3):v;
  });
  form.addEventListener('submit',function(e){
   e.preventDefault();
   if(!check(sets[step]))return;
   var data={name:$('#name').value.trim(),goal:($('input[name=goal]:checked',form)||{}).value,date:$('#date').value,time:$('#time').value,at:new Date().toISOString()};
   try{var l=JSON.parse(localStorage.getItem('dd-apply')||'[]');l.push({goal:data.goal,date:data.date,time:data.time,at:data.at});localStorage.setItem('dd-apply',JSON.stringify(l.slice(-5)))}catch(err){}
   form.innerHTML='<div class="done" role="status" tabindex="-1"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0b0c0a" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></div><h3>'+data.name.replace(/[<>&"]/g,'')+'님, 신청이 접수됐어요</h3><p>'+data.date.replace(/-/g,'. ')+' '+data.time+' 체험으로 접수했어요.<br>방문 전날 문자로 한 번 더 알려드려요.</p><p class="note">샘플 사이트라 실제로 전송되지 않았어요. 이름과 연락처는 저장하지 않아요.</p></div>';
   $('.done',form).focus();
  });
 }
})();
