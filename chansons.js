(() => {
  'use strict';
  const links = [...document.querySelectorAll('[data-song-link]')];
  const readers = [...document.querySelectorAll('.song-reader')];
  const search = document.getElementById('song-search');
  const status = document.getElementById('songs-search-status');
  const index = document.querySelector('.songs-index');
  const count = document.getElementById('songs-index-count');
  const moodChoices = [...document.querySelectorAll('[data-mood-choice]')];
  const moodGroups = [...document.querySelectorAll('[data-song-group]')];
  const workspace = document.querySelector('.songs-workspace');
  if (!links.length || !readers.length) return;
  const byId = new Map(readers.map(reader => [reader.id, reader]));
  const rememberedSongs = new Map(moodChoices.map(choice => [choice.dataset.moodChoice, choice.dataset.firstSong]));
  let activeMood = readers[0].dataset.mood;
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'\u05f3\u05f4-]/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
  const searchable = new Map(readers.map(reader => [reader.id,normalize(reader.textContent)]));
  function updateIndex() {
    const query = normalize(search.value);
    const words = query.split(' ').filter(Boolean);
    let visible = 0;
    links.forEach(link => {
      const matches = query ? words.every(word => searchable.get(link.dataset.songLink).includes(word)) : link.dataset.mood === activeMood;
      link.parentElement.hidden = !matches;
      if (matches) visible++;
    });
    moodGroups.forEach(group => {
      const shown = [...group.querySelectorAll('li')].filter(item => !item.hidden).length;
      group.hidden = shown === 0;
      group.querySelector('h2 span').textContent = `${shown} titre${shown > 1 ? 's' : ''}`;
    });
    count.textContent = `${visible} titre${visible > 1 ? 's' : ''}`;
    status.textContent = query
      ? (visible ? `${visible} chanson${visible > 1 ? 's' : ''} trouvée${visible > 1 ? 's' : ''} dans les deux ambiances.` : 'Aucune chanson trouvée. Essayez un autre mot.')
      : `${visible} chansons dans cette ambiance.`;
  }
  function setSongView(reader, view) {
    const tabs = [...reader.querySelectorAll('[data-song-view]')];
    const selected = tabs.length && view === 'couleurs' ? 'couleurs' : 'lecture';
    reader.dataset.view = selected;
    tabs.forEach(tab => {
      const active = tab.dataset.songView === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    reader.querySelectorAll('[data-song-view-panel]').forEach(panel => { panel.hidden = panel.dataset.songViewPanel !== selected; });
    workspace.classList.toggle('grammar-mode', selected === 'couleurs');
    return selected;
  }
  function readRoute() {
    const raw = location.hash.slice(1);
    if (raw.endsWith('-couleurs') && byId.has(raw.slice(0, -9))) return {id:raw.slice(0, -9), view:'couleurs'};
    return {id:raw, view:'lecture'};
  }
  function showSong(id, {focus=false, scroll=false, collapseIndex=true, view='lecture'}={}) {
    const selected = byId.get(id) || readers[0];
    activeMood = selected.dataset.mood;
    rememberedSongs.set(activeMood, selected.id);
    document.body.dataset.mood = activeMood;
    document.querySelector('meta[name="theme-color"]').content = activeMood === 'festive' ? '#a65338' : '#52746f';
    moodChoices.forEach(choice => {
      const active = choice.dataset.moodChoice === activeMood;
      choice.setAttribute('aria-pressed', String(active));
      choice.querySelector('.mood-choice-state').textContent = active ? 'Ambiance choisie' : 'Choisir cette ambiance';
    });
    readers.forEach(reader => { reader.hidden = reader !== selected; });
    setSongView(selected, view);
    links.forEach(link => {
      if (link.dataset.songLink === selected.id) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    updateIndex();
    if (focus) selected.focus({preventScroll:true});
    if (scroll) selected.scrollIntoView({block:'start',behavior:'auto'});
    if (collapseIndex && matchMedia('(max-width:780px)').matches) index.open = false;
    return selected;
  }
  moodChoices.forEach(choice => choice.addEventListener('click', () => {
    search.value = '';
    const selected = showSong(rememberedSongs.get(choice.dataset.moodChoice), {collapseIndex:false});
    index.open = true;
    document.querySelector('.songs-index nav').scrollTop = 0;
    if (location.hash !== `#${selected.id}`) history.pushState(null, '', `#${selected.id}`);
  }));
  links.forEach(link => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    showSong(link.dataset.songLink,{focus:true,scroll:location.hash.slice(1)===link.dataset.songLink});
  }));
  window.addEventListener('hashchange', () => {
    const {id, view} = readRoute();
    if (byId.has(id)) showSong(id,{scroll:true,view});
    else if (!id) showSong(readers[0].id);
    else if (id==='repertoire') index.open = true;
  });
  document.querySelectorAll('.songs-back-index').forEach(link => link.addEventListener('click', () => { index.open = true; }));
  document.querySelectorAll('.song-view-tabs').forEach(tablist => {
    const reader = tablist.closest('.song-reader');
    const tabs = [...tablist.querySelectorAll('[data-song-view]')];
    function activate(tab, focus=false) {
      const view = setSongView(reader, tab.dataset.songView);
      history.replaceState(null, '', `#${reader.id}${view === 'couleurs' ? '-couleurs' : ''}`);
      if (focus) tab.focus({preventScroll:true});
      reader.scrollIntoView({block:'start',behavior:'auto'});
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        activate(tabs[next], true);
      });
    });
    tablist.hidden = false;
  });
  document.querySelectorAll('.grammar-word').forEach(word => word.addEventListener('click', () => {
    const panel = word.closest('.song-grammar-panel');
    panel.querySelectorAll('.grammar-word').forEach(item => item.classList.toggle('selected', item === word));
    panel.querySelector('[data-grammar-selection]').textContent = `${word.textContent} · ${word.dataset.grammarLabels}`;
    panel.querySelector('[data-grammar-description]').textContent = word.dataset.grammarNote;
  }));
  document.querySelectorAll('[data-return-to-index]').forEach(button => button.addEventListener('click', () => {
    setSongView(button.closest('.song-reader'), 'lecture');
    index.open = true;
    location.hash = 'repertoire';
  }));
  document.querySelectorAll('[data-grammar-link]').forEach(link => link.addEventListener('click', () => {
    if (location.hash === link.hash) showSong('ha-oto-shelanu', {view:'couleurs',scroll:true});
  }));
  search.addEventListener('input', updateIndex);
  document.querySelectorAll('.print-song').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => window.print());
  });
  const initial = readRoute();
  showSong(initial.id, {view:initial.view});
  if (location.hash==='#repertoire') index.open = true;
  if (byId.has(initial.id)) requestAnimationFrame(() => showSong(initial.id,{view:initial.view,scroll:true}));
})();
