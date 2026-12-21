// Keep the fixed bar clear of key controls, including after layout shifts.
(() => {
  const bar = document.querySelector('.mbar');
  const controls = [...document.querySelectorAll(document.currentScript.dataset.avoid)];
  if (!bar || !controls.length) return;

  function update() {
    const box = bar.getBoundingClientRect();
    const covered = box.height > 0 && controls.some(control => {
      const rect = control.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > box.top - 4 && rect.top < innerHeight;
    });
    bar.style.visibility = covered ? 'hidden' : '';
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('transitionend', update);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(update);
    [document.body, bar, ...controls].forEach(el => observer.observe(el));
  }
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(update, {threshold: [0, 1]});
    controls.forEach(el => observer.observe(el));
  }
  update();
})();
