(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.section-head, .service-list > a, .work-card, .price-grid > a, .contact > *, .beta-order .order-form, .beta-order .order-result, .service-v2 .section > h2, .service-v2 .section > .eyebrow, .service-v2 .section article, .service-v2 .section .actions');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.08});
    targets.forEach((el, i) => {
      el.style.setProperty('--reveal-delay', (i % 3) * 55 + 'ms');
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
  const sky = document.querySelector('.hero, .beta-order');
  if (sky && !reduced.matches && window.matchMedia('(pointer: fine)').matches) {
    sky.addEventListener('pointermove', e => {
      const r = sky.getBoundingClientRect();
      sky.style.setProperty('--drift-x', ((e.clientX-r.left)/r.width-.5)*18 + 'px');
      sky.style.setProperty('--drift-y', ((e.clientY-r.top)/r.height-.5)*14 + 'px');
    });
    sky.addEventListener('pointerleave', () => {
      sky.style.setProperty('--drift-x','0px');
      sky.style.setProperty('--drift-y','0px');
    });
  }
})();