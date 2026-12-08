/* À propos : l'enseignant reste affiché, coEnergy et DeepTMS s'ouvrent en sous-onglets. */
(() => {
  const section = document.querySelector('.site-about');
  if (!section) return;
  const group = section.querySelector('.site-about-subtabs');
  if (!group) return;
  const buttons = [...group.querySelectorAll('button')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  function open(index) {
    buttons.forEach((button, i) => {
      const shown = i === index;
      button.setAttribute('aria-expanded', String(shown));
      panels[i].hidden = !shown;
    });
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => open(button.getAttribute('aria-expanded') === 'true' ? -1 : index)));

  function openLinkedPanel() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (index >= 0) open(index);
  }

  open(-1);
  openLinkedPanel();
  group.hidden = false;
  section.classList.add('about-enhanced');
  window.addEventListener('hashchange', openLinkedPanel);
})();
