(() => {
  const narrow = matchMedia('screen and (max-width: 767px)');
  const home = document.querySelector('.phoneHome');
  const folds = [];
  function fold(selector, title) {
    const nodes = [...document.querySelectorAll(selector)];
    if (!nodes.length) return;
    const el = document.createElement('details');
    el.className = 'phoneFold';
    const label = document.createElement('summary');
    label.textContent = title;
    el.append(label);
    nodes[0].before(el);
    el.append(...nodes);
    folds.push(el);
  }
  const cleanup = [];
  function compactPages() {
    const one = q => document.querySelector(q);
    const all = q => [...document.querySelectorAll(q)];
    for (const [selector,title] of [
      ['#price h1','가격과 견적'],['#contact h1','간편 견적 문의'],['#faq h1','자주 묻는 질문'],
      ['#why h1','오안나니 소개'],['#process h2','제작 과정'],['#trust h2','계약과 사후관리']
    ]) {
      const h = one(selector);
      if (!h) continue;
      const original = [...h.childNodes];
      h.textContent = title;
      cleanup.push(()=>h.replaceChildren(...original));
    }
    for (const d of all('#extras, #qa>details')) {
      const initial = d.open;
      d.open = false;
      cleanup.push(()=>{d.open = initial});
    }
    for (const step of all('#steps article')) {
      const d = document.createElement('details'), label = document.createElement('summary');
      label.append(...step.querySelectorAll('.dot,h3'));
      d.append(label, ...step.childNodes);
      step.append(d);
      cleanup.push(()=>step.replaceChildren(...label.childNodes,...[...d.children].slice(1)));
    }
    const groups = all('#groups .grp');
    if (groups.length) {
      const controls = groups.map(group=>{
        const heading = group.querySelector('h2'), list = group.querySelector('.list');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'planToggle';
        button.append(...heading.childNodes);
        heading.append(button);
        list.id = group.id+'-items';
        button.setAttribute('aria-controls',list.id);
        const setOpen = open=>{
          list.classList.toggle('planClosed',!open);
          button.setAttribute('aria-expanded',String(open));
        };
        button.onclick=()=>setOpen(list.classList.contains('planClosed'));
        cleanup.push(()=>{heading.replaceChildren(...button.childNodes);list.classList.remove('planClosed');list.removeAttribute('id')});
        return setOpen;
      });
      function refresh() {
        const key = location.hash.slice(1);
        const selected = groups.findIndex(g=>g.id===key);
        const filtered = all('#groups .item[hidden]').length>0;
        controls.forEach((fn,i)=>fn(filtered || i===Math.max(0,selected)));
      }
      for(const [target,event] of [[one('#categories'),'click'],[one('#sector'),'change'],[window,'hashchange']]){
        target.addEventListener(event,refresh);
        cleanup.push(()=>target.removeEventListener(event,refresh));
      }
      refresh();
    }
  }
  function enter() {
    compactPages();
    if (home) {
      const labels = ['템플릿 1페이지', '랜딩페이지', '기업·매장', '콘텐츠 관리형', '쇼핑몰', '맞춤 개발'];
      const list = document.querySelector('#phonePlans');
      list.replaceChildren();
      document.querySelectorAll('#plans .plan').forEach((plan,i) => {
        const row = document.createElement('a');
        row.href = 'pricing.html?plan=' + Number(plan.querySelector('[data-quote]').dataset.quote) + '#quoteStart';
        const amount = document.createElement('b');
        const fee = plan.querySelector('.amt').textContent.replace(/[^0-9]/g,'');
        amount.textContent = fee ? Number(fee)/10000 + '만원~' : '별도 견적';
        if (plan.querySelector('h3').textContent === 'STARTER' && fee) home.querySelector('strong').textContent = Number(fee)/10000 + '만원';
        row.append(labels[i], amount);
        list.append(row);
      });
    }
    if (document.querySelector('#goal') && !document.querySelector('#rateGrid')) {
      fold('#plans','플랜별 포함 항목 보기');
      fold('#cmp, .inc','가격 비교표와 기본 구성');
      fold('.extra, .policy','추가 서비스와 유지보수');
      fold('#contract .trust, #contract .careDocs','계약·결제·환불 자세히 보기');
    }
    fold('#why .wl','오안나니의 제작 방식');
  }
  function change() {
    if (narrow.matches) enter();
    else {
      for (const undo of cleanup.splice(0)) undo();
      for (const el of folds.splice(0)) el.replaceWith(...[...el.children].slice(1));
    }
  }
  function anchor() {
    if (!narrow.matches) return;
    const id = location.hash.slice(1);
    if (home && id==='work') document.querySelector('#phoneWork').scrollIntoView();
    if (home && id==='beforeTitle') location.replace('faq.html');
    if (home && id==='exampleTitle') location.replace('pricing.html#quoteStart');
    if (['quoteStart','contract','process','trust','price','faq','contact'].includes(id))
      document.getElementById(id)?.scrollIntoView();
  }
  // Carry the estimate through the mobile inquiry shortcut as well.
  const quote = document.getElementById('useBill');
  if (quote) document.querySelector('.mbar .b-or')?.addEventListener('click', event => {
    if (!narrow.matches || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    quote.click();
  });
  change();
  narrow.addEventListener('change', change);
  window.addEventListener('hashchange',anchor);
  if (location.hash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward')
    requestAnimationFrame(anchor);
})();
