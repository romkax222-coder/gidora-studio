(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.live-gallery').forEach(gallery => {
    const slides = [...gallery.querySelectorAll('.gallery-slide')];
    const thumbs = [...gallery.querySelectorAll('.gallery-thumb')];
    const controls = gallery.querySelector('.gallery-controls');
    const play = gallery.querySelector('.gallery-play');
    const count = gallery.querySelector('.gallery-count');
    const status = gallery.querySelector('.gallery-status');
    let current = 0, timer = null, playing = !reduced.matches && !window.matchMedia("(pointer: coarse)").matches, inView = true, hovering = false, focused = false;
    function show(index, announce = false) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)));
      count.textContent = String(current + 1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
      if (announce) status.textContent = slides[current].querySelector('h3').textContent;
    }
    function schedule() {
      if (timer) clearInterval(timer);
      timer = null;
      play.textContent = playing ? 'Ⅱ' : '▶';
      play.setAttribute('aria-label', playing ? 'Остановить автоматическое переключение' : 'Включить автоматическое переключение');
      if (playing && inView && !hovering && !focused && !document.hidden)
        timer = setInterval(() => show(current + 1), 7000);
    }
    controls.hidden = false;
    show(0);
    thumbs.forEach((thumb,i) => thumb.addEventListener('click', () => {show(i,true);schedule();}));
    gallery.querySelector('.gallery-prev').addEventListener('click', () => {show(current-1,true);schedule();});
    gallery.querySelector('.gallery-next').addEventListener('click', () => {show(current+1,true);schedule();});
    play.addEventListener('click', () => {playing=!playing;schedule();});
    gallery.addEventListener('mouseenter', () => {hovering=true;schedule();});
    gallery.addEventListener('mouseleave', () => {hovering=false;schedule();});
    gallery.addEventListener('focusin', () => {focused=true;schedule();});
    gallery.addEventListener('focusout', e => {focused=gallery.contains(e.relatedTarget);schedule();});
    gallery.addEventListener('keydown', e => {
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1),true);schedule();
      }
    });
    let startX = null, startY = null;
    const stage = gallery.querySelector('.gallery-stage');
    stage.addEventListener('touchstart', e => {startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY;},{passive:true});
    stage.addEventListener('touchend', e => {
      if (startX===null) return;
      const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
      if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) {show(current+(dx<0?1:-1),true);schedule();}
      startX=null;startY=null;
    },{passive:true});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {inView=entries[0].isIntersecting;schedule();}).observe(gallery);
    }
    document.addEventListener('visibilitychange',schedule);
    if (reduced.addEventListener) reduced.addEventListener('change',()=>{if(reduced.matches)playing=false;schedule();});
    schedule();
  });
})();
