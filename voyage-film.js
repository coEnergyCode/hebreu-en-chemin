/* Original-quality voyage film. HLS.js 1.7.4 is served by this Site. */
(() => {
  'use strict';

  document.querySelectorAll('video[data-hls-src]').forEach((video) => {
    if (video.dataset.hlsReady) return;
    video.dataset.hlsReady = 'true';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.autoplay = false;
    video.removeAttribute('autoplay');

    const source = video.dataset.hlsSrc;
    const status = document.createElement('p');
    status.className = 'travel-film-error';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.hidden = true;
    video.insertAdjacentElement('afterend', status);

    const showError = () => {
      status.textContent = 'Le film n’a pas pu être chargé. Actualise la page pour réessayer.';
      status.hidden = false;
    };
    const clearError = () => {
      status.hidden = true;
      status.textContent = '';
    };
    video.addEventListener('error', showError);
    video.addEventListener('playing', clearError);

    if (!source) {
      showError();
      return;
    }

    // Safari can read the same original-quality stream without a JS decoder.
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      return;
    }

    if (!window.Hls || !window.Hls.isSupported()) {
      status.textContent = 'Ce navigateur ne peut pas lire le film. Essaie avec un navigateur récent.';
      status.hidden = false;
      return;
    }

    const hls = new window.Hls({
      autoStartLoad: false,
      workerPath: 'vendor/hls-1.7.4.worker.js',
      maxBufferLength: 18,
      maxMaxBufferLength: 36,
      backBufferLength: 18
    });
    let loadingStarted = false;
    let mediaRecoveryAttempted = false;

    // Fetch the playlist, then wait for Play before downloading video segments.
    // There is no autoplay and the poster remains visible until playback starts.
    video.addEventListener('play', () => {
      if (!loadingStarted) {
        loadingStarted = true;
        hls.startLoad();
      }
    });
    hls.on(window.Hls.Events.MEDIA_ATTACHED, () => hls.loadSource(source));
    hls.on(window.Hls.Events.ERROR, (_event, data) => {
      if (!data.fatal) return;
      if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR && !mediaRecoveryAttempted) {
        mediaRecoveryAttempted = true;
        hls.recoverMediaError();
        return;
      }
      showError();
      hls.destroy();
    });
    hls.attachMedia(video);
  });
})();
