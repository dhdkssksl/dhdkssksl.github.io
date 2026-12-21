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
  function enter() {
    if (home) {
      const labels = ['랜딩페이지', '기업·매장', '콘텐츠 관리형', '쇼핑몰', '맞춤 개발'];
      const list = document.querySelector('#phonePlans');
      list.replaceChildren();
      document.querySelectorAll('#plans .plan').forEach((plan,i) => {
        const row = document.createElement('a');
        row.href = 'pricing.html?plan=' + (i+1) + '#quoteStart';
        const amount = document.createElement('b');
        const fee = plan.querySelector('.amt').textContent.replace(/[^0-9]/g,'');
        amount.textContent = fee ? Number(fee)/10000 + '만원~' : '별도 견적';
        if (!i && fee) home.querySelector('strong').textContent = Number(fee)/10000 + '만원';
        row.append(labels[i], amount);
        list.append(row);
      });
    }
    if (document.querySelector('#goal')) {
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
