/* A single silent vector transformation, with an accessible replay button. */
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-letter-melody]').forEach((button) => {
    if (button.dataset.melodyReady) return;
    button.dataset.melodyReady = 'true';
    const shape = button.querySelector('.letter-melody__shape');
    const morph = shape && shape.querySelector('animate');
    if (!shape || !morph) return;
    let finishTimer;

    const staticLetter = () => {
      window.clearTimeout(finishTimer);
      button.classList.remove('is-playing', 'is-finished');
      morph.setAttribute('fill', 'remove');
      if (typeof morph.endElement === 'function') {
        try { morph.endElement(); } catch (_error) { /* Animation has not started. */ }
      }
      shape.setAttribute('d', shape.dataset.alef);
    };

    const play = () => {
      if (reducedMotion.matches) {
        staticLetter();
        return;
      }
      window.clearTimeout(finishTimer);
      button.classList.remove('is-playing', 'is-finished');
      // Restart the short CSS accompaniment when the button is pressed again.
      void button.offsetWidth;
      button.classList.add('is-playing');
      morph.setAttribute('fill', 'freeze');
      if (typeof morph.beginElement === 'function') {
        morph.beginElement();
      } else {
        shape.setAttribute('d', shape.dataset.note);
      }
      finishTimer = window.setTimeout(() => {
        button.classList.remove('is-playing');
        button.classList.add('is-finished');
      }, 4200);
    };

    // Native button activation covers both mouse/touch and Enter/Space.
    button.addEventListener('click', play);
    const motionChanged = () => {
      if (reducedMotion.matches) staticLetter();
    };
    if (typeof reducedMotion.addEventListener === 'function') {
      reducedMotion.addEventListener('change', motionChanged);
    } else if (typeof reducedMotion.addListener === 'function') {
      reducedMotion.addListener(motionChanged);
    }

    if (reducedMotion.matches) {
      staticLetter();
    } else if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        play();
      }, {threshold:0.6});
      observer.observe(button);
    }
    // Without IntersectionObserver the illustration stays still until clicked.
  });
})();
