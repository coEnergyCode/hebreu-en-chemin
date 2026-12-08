(() => {
  'use strict';

  const legacyViews = new Set(['apprendre', 'pratiquer', 'decouvrir']);
  const currentHash = () => decodeURIComponent(window.location.hash.slice(1));

  function redirectLegacyView() {
    const view = currentHash();
    if (!legacyViews.has(view)) return false;
    const destination = new URL('gn01.html', window.location.href);
    destination.hash = view;
    window.location.replace(destination.href);
    return true;
  }

  if (redirectLegacyView()) return;

  // Accueil : chaque étape a sa page. Les anciennes ancres (étape, fiches, découverte) y conduisent.
  const anchors = document.getElementById('stage-anchors');
  if (anchors) {
    const stageOf = JSON.parse(anchors.textContent);
    const follow = () => {
      if (redirectLegacyView()) return;
      const hash = currentHash();
      const group = stageOf[hash];
      if (group) window.location.replace(`etape-${group}.html` + (hash === group ? '' : '#' + hash));
    };
    follow();
    window.addEventListener('hashchange', follow);
    return;
  }

  // Page d'une étape : recherche dans les fiches, et ouverture de la découverte visée par un lien.
  const panel = document.querySelector('.course-panel[data-course-panel]');
  if (!panel) return;
  const search = document.getElementById('fiche-search');
  const searchStatus = document.getElementById('search-status');
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  function filterLessons() {
    if (!search) return;
    const query = normalize(search.value);
    let count = 0;
    panel.querySelectorAll('.topic-card').forEach(topic => {
      const lessons = [...topic.querySelectorAll('.lesson-ready')];
      lessons.forEach(lesson => { lesson.hidden = Boolean(query) && !normalize(lesson.dataset.search).includes(query); if (!lesson.hidden) count++; });
      const planned = topic.querySelector('.planned-lessons');
      if (planned) planned.hidden = Boolean(query);
      topic.hidden = Boolean(query) && !lessons.some(lesson => !lesson.hidden);
    });
    searchStatus.textContent = query ? (count ? `${count} résultat${count > 1 ? 's' : ''} dans cette étape.` : 'Aucun résultat ici. Essayez un autre mot ou choisissez une autre étape.') : '';
  }
  search?.addEventListener('input', filterLessons);

  function reveal() {
    const target = document.getElementById(currentHash());
    if (!target || !panel.contains(target) || target === panel) return;
    // Une découverte visée par un lien s'ouvre d'elle-même.
    if (target.tagName === 'DETAILS') target.open = true;
    target.tabIndex = -1;
    target.scrollIntoView({block: 'start', behavior: 'auto'});
  }
  window.addEventListener('hashchange', reveal);
  if (currentHash()) {
    requestAnimationFrame(reveal);
    // Les images et les polices déplacent la page en se chargeant : on replace l'ancre une fois tout arrivé.
    if (document.readyState !== 'complete') window.addEventListener('load', reveal, {once: true});
  }
})();
