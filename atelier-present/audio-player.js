(function () {
  'use strict';

  let active = null;

  function recordingURL(key) {
    const recordings = window.COURSE_RECORDINGS;
    if (typeof key !== 'string' || !key.trim() || !recordings ||
        typeof recordings !== 'object' || Array.isArray(recordings) ||
        !Object.prototype.hasOwnProperty.call(recordings, key)) return null;

    const value = recordings[key];
    if (typeof value !== 'string') return null;
    const path = value.trim();

    // Accept only a path on this site, never a scheme or a different origin.
    if (!path || /^[a-z][a-z\d+.-]*:/i.test(path) || path.startsWith('//') ||
        /^[?#]/.test(path) || /[\\\u0000-\u001f\u007f]/.test(path)) return null;

    try {
      const url = new URL(path, window.location.href);
      return /^https?:$/.test(url.protocol) && url.origin === window.location.origin
        ? url.href
        : null;
    } catch (_) {
      return null;
    }
  }

  function notifyError(callback, error) {
    if (typeof callback !== 'function') return;
    try { callback(error); } catch (_) { /* Do not propagate UI callback errors. */ }
  }

  function stop() {
    const previous = active;
    active = null;
    if (!previous) return;
    previous.cleanup();
    try { previous.audio.pause(); } catch (_) {}
    try { previous.audio.currentTime = 0; } catch (_) {}
  }

  async function play(key, onError) {
    stop();
    const url = recordingURL(key);
    if (!url) {
      notifyError(onError, new Error('Cet enregistrement n’est pas encore disponible.'));
      return false;
    }

    let audio;
    try {
      audio = new Audio();
      audio.preload = 'none';
      audio.src = url;
    } catch (error) {
      notifyError(onError, error);
      return false;
    }

    const playback = { audio, cleanup: function () {} };
    function failed(error) {
      if (active !== playback) return;
      stop();
      notifyError(onError, error instanceof Error ? error : new Error('Impossible de lire cet enregistrement.'));
    }
    function ended() {
      if (active !== playback) return;
      active = null;
      playback.cleanup();
    }
    playback.cleanup = function () {
      audio.removeEventListener('error', failed);
      audio.removeEventListener('ended', ended);
    };
    audio.addEventListener('error', failed);
    audio.addEventListener('ended', ended);
    active = playback;

    try {
      await audio.play();
      return active === playback;
    } catch (error) {
      // A replaced or stopped clip may reject its pending play() promise.
      failed(error);
      return false;
    }
  }

  window.CourseAudio = Object.freeze({
    has: function (key) { return recordingURL(key) !== null; },
    play,
    stop
  });
}());
