(() => {
  'use strict';
  document.querySelectorAll('.travel-carousel').forEach(carousel => {
    const slides = [...carousel.querySelectorAll('[data-travel-slide]')];
    const thumbs = [...carousel.querySelectorAll('[data-travel-thumb]')];
    const counter = carousel.querySelector('[data-photo-count]');
    const play = carousel.querySelector('[data-photo-play]');
    const full = carousel.querySelector('[data-photo-full]');
    if (!slides.length) return;
    let current = 0;
    let wantsAuto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false;
    let timer;
    function updatePlayback() {
      clearInterval(timer);
      const playing = wantsAuto && visible && !document.hidden;
      if (playing) timer = setInterval(() => show(current + 1), 6000);
      play.textContent = playing ? 'Mettre le diaporama en pause' : 'Lancer le diaporama';
      play.setAttribute('aria-pressed', String(playing));
      counter.setAttribute('aria-live', playing ? 'off' : 'polite');
    }
    function pause() { wantsAuto = false; updatePlayback(); }
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)));
      counter.textContent = `${current + 1} / ${slides.length}`;
      full.href = slides[current].querySelector('a').href;
      slides[(current + 1) % slides.length].querySelector('img').loading = 'eager';
    }
    carousel.querySelector('[data-photo-prev]').addEventListener('click', () => { pause(); show(current - 1); });
    carousel.querySelector('[data-photo-next]').addEventListener('click', () => { pause(); show(current + 1); });
    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => { pause(); show(i); }));
    play.addEventListener('click', () => { wantsAuto = !wantsAuto; visible = true; updatePlayback(); });
    carousel.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault(); pause(); show(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    carousel.addEventListener('focusin', event => { if (event.target !== play) pause(); });
    carousel.addEventListener('mouseenter', pause);
    document.addEventListener('visibilitychange', updatePlayback);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; updatePlayback(); }, {threshold:0.25}).observe(carousel);
    }
    show(0);
  });
})();
