(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const data = window.LESSON;
  const esc = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const mixed = text => esc(text).replace(/[\u0590-\u05ff]+(?:\s+[\u0590-\u05ff]+)*/g, word => `<bdi class="he" lang="he" dir="rtl">${word}</bdi>`);
  const he = text => `<span class="he" lang="he" dir="rtl">${esc(text)}</span>`;
  const feminineWord = (word, extraClass = '') => `<span class="he${extraClass ? ` ${extraClass}` : ''}" lang="he" dir="rtl">${esc(word.slice(0, -1))}<span class="ending-letter">${esc(word.slice(-1))}</span></span>`;
  const phonetic = word => `<span class="phonetic" dir="ltr">${esc(data.vocabulaire.find(entry => entry.hebrew === word)?.phonetic || '')}</span>`;
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\u05be-]/g, ' ').trim().replace(/\s+/g, ' ');
  const storageKey = 'hebreu-en-chemin-gn01-v3';
  let storageAvailable = true;
  let progress = {learn: false, practice: false, discover: false, best: 0};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const key of ['learn', 'practice', 'discover']) progress[key] = saved[key] === true;
    progress.best = Number.isInteger(saved.best) ? Math.max(0, Math.min(data.qcm.length, saved.best)) : 0;
  } catch { storageAvailable = false; }
  function saveProgress() {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch { storageAvailable = false; }
    renderProgress();
  }
  function renderProgress() {
    const count = ['learn', 'practice', 'discover'].filter(key => progress[key]).length;
    $('#progress-text').textContent = `${count} étape${count > 1 ? 's' : ''} sur 3 explorée${count > 1 ? 's' : ''}`;
    $$('[data-dot]').forEach(dot => dot.classList.toggle('done', progress[dot.dataset.dot]));
    $('#storage-note').textContent = storageAvailable ? 'Votre progression reste dans ce navigateur.' : 'La progression est conservée seulement pendant cette visite.';
    if (progress.discover) $('#discover-done').textContent = 'Escale découverte ✓';
  }

  function selectTab(name, moveFocus = false, scroll = false) {
    if (!['apprendre', 'pratiquer', 'decouvrir'].includes(name)) name = 'apprendre';
    $$('[data-tab]').forEach(button => {
      const selected = button.dataset.tab === name;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $$('.panel').forEach(panel => panel.hidden = panel.id !== `panel-${name}`);
    try { history.replaceState(null, '', `#${name}`); } catch {}
    if (moveFocus) $(`#tab-${name}`).focus({preventScroll: true});
    if (scroll) $('#lesson').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  $$('[data-tab]').forEach(button => {
    button.addEventListener('click', () => selectTab(button.dataset.tab));
    button.addEventListener('keydown', event => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const names = ['apprendre', 'pratiquer', 'decouvrir'];
      let index = names.indexOf(button.dataset.tab);
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = 2;
      else index = (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
      selectTab(names[index], true);
    });
  });
  $$('[data-go]').forEach(button => button.addEventListener('click', () => selectTab(button.dataset.go, true, true)));
  window.addEventListener('hashchange', () => selectTab(location.hash.slice(1)));
  $('#learn-done').addEventListener('click', () => { progress.learn = true; saveProgress(); selectTab('pratiquer', true, true); });
  $('#discover-done').addEventListener('click', () => { progress.discover = true; saveProgress(); });
  $('#phonetic-toggle').addEventListener('change', event => document.body.classList.toggle('hide-phonetic', !event.target.checked));

  const audioIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l4-4v12l-4-4H3zM13 7q4 3 0 6m2-9q7 6 0 12"/></svg>';
  const speechValues = Object.fromEntries(data.vocabulaire.map(entry => [entry.hebrew, entry.speech || entry.hebrew]));
  if (data.culture?.hebrew) speechValues[data.culture.hebrew] = data.culture.speech || data.culture.hebrew;
  const firstPair = data.pairs[0];
  const forms = [
    {word: firstPair.feminine, label: 'Féminin', meaning: firstPair.french_feminine, feminine: true},
    {word: firstPair.masculine, label: 'Masculin', meaning: firstPair.french_masculine, feminine: false}
  ];
  $('#forms-grid').innerHTML = forms.map(form => `<article class="form-card"><span class="form-label">${form.label}</span>${form.feminine ? feminineWord(form.word, 'form-word') : `<span class="he form-word" lang="he" dir="rtl">${esc(form.word)}</span>`}${phonetic(form.word)}<span class="form-meaning">${esc(form.meaning)}</span><button class="listen" data-speak="${esc(form.word)}" aria-label="Écouter ${esc(form.word)}" disabled>${audioIcon}</button></article>`).join('');
  $('#feminine-list').innerHTML = data.pairs.map(pair => `<div class="feminine-row"><div>${feminineWord(pair.feminine)}${phonetic(pair.feminine)}<small>${esc(pair.french_feminine)}</small></div><span aria-hidden="true">←</span><div>${he(pair.masculine)}${phonetic(pair.masculine)}<small>${esc(pair.french_masculine)}</small></div></div>`).join('');

  let hebrewVoice = null;
  function configureVoices() {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      $('#audio-status').textContent = 'La lecture vocale n’est pas disponible ici. L’aide de lecture reste accessible.';
      return;
    }
    const voices = speechSynthesis.getVoices();
    hebrewVoice = voices.find(voice => /^(he|iw)(-|_|$)/i.test(voice.lang)) || null;
    $$('[data-speak]').forEach(button => button.disabled = !hebrewVoice);
    $('#audio-status').textContent = hebrewVoice ? 'Écoute : voix de synthèse hébraïque de votre navigateur. La prononciation peut varier.' : 'Aucune voix hébraïque disponible dans ce navigateur. Vous pouvez utiliser l’aide de lecture.';
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-speak]');
    if (!button || button.disabled || !hebrewVoice) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speechValues[button.dataset.speak] || button.dataset.speak);
    utterance.voice = hebrewVoice;
    utterance.lang = hebrewVoice.lang;
    utterance.rate = .82;
    utterance.onerror = () => $('#audio-status').textContent = 'La lecture vocale n’a pas démarré. Vous pouvez réessayer ou utiliser l’aide de lecture.';
    speechSynthesis.speak(utterance);
  });
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', configureVoices);
  configureVoices();
  setTimeout(configureVoices, 1200);

  function setMode(mode) {
    $$('[data-mode]').forEach(button => { const active = button.dataset.mode === mode; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
    for (const name of ['quiz', 'writing', 'memory']) $(`#mode-${name}`).hidden = name !== mode;
  }
  $$('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  let quizIndex = 0;
  let quizScore = 0;
  let answered = false;
  function renderQuiz() {
    if (quizIndex >= data.qcm.length) return renderQuizResults();
    answered = false;
    const q = data.qcm[quizIndex];
    $('#quiz-area').innerHTML = `<div class="quiz-card"><div class="quiz-top"><span>QUESTION ${quizIndex + 1} / ${data.qcm.length}</span><span>${quizScore} bonne${quizScore > 1 ? 's' : ''} réponse${quizScore > 1 ? 's' : ''}</span></div><div class="quiz-progress" aria-hidden="true"><span style="width:${quizIndex / data.qcm.length * 100}%"></span></div><h3 id="quiz-question">${mixed(q.prompt)}</h3>${q.hebrew ? `<div class="he quiz-hebrew" lang="he" dir="rtl">${esc(q.hebrew)}</div>` : '<div style="height:19px"></div>'}<div class="quiz-options" role="group" aria-labelledby="quiz-question">${q.options.map((option,index) => `<button class="quiz-option${/[\u0590-\u05ff]/.test(option) ? ' he' : ' french-option'}" ${/[\u0590-\u05ff]/.test(option) ? 'lang="he" dir="rtl"' : ''} data-answer="${index}">${esc(option)}</button>`).join('')}</div><div id="quiz-feedback" aria-live="polite"></div><div class="quiz-actions"><button id="next-question" class="primary" disabled>${quizIndex === data.qcm.length - 1 ? 'Voir mon bilan' : 'Question suivante'} →</button></div></div>`;
    $$('[data-answer]').forEach(button => button.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const selected = Number(button.dataset.answer);
      const correct = selected === q.answer_index;
      if (correct) quizScore++;
      $$('[data-answer]').forEach(option => { option.disabled = true; if (Number(option.dataset.answer) === q.answer_index) option.classList.add('correct'); });
      if (!correct) button.classList.add('wrong');
      $('#quiz-feedback').innerHTML = `<div class="feedback${correct ? '' : ' wrong'}"><strong>${correct ? 'Oui, c’est juste.' : 'À retenir pour la prochaine fois.'}</strong>${mixed(q.explanation)}</div>`;
      $('#next-question').disabled = false;
    }));
    $('#next-question').addEventListener('click', () => { quizIndex++; renderQuiz(); $('#quiz-question')?.setAttribute('tabindex', '-1'); $('#quiz-question')?.focus({preventScroll: true}); });
  }
  function renderQuizResults() {
    progress.practice = true;
    progress.best = Math.max(progress.best, quizScore);
    saveProgress();
    const readyForWriting = quizScore >= Math.ceil(data.qcm.length * .8);
    $('#quiz-area').innerHTML = `<div class="quiz-card quiz-results"><span class="eyebrow green">LE BILAN</span><div class="result-number">${quizScore}<small> / ${data.qcm.length}</small></div><h3>${readyForWriting ? 'Vous reconnaissez le féminin.' : 'Vous avez de nouveaux repères.'}</h3><p>${readyForWriting ? 'Passez maintenant à l’écriture pour retrouver les mots sans les propositions.' : 'Relisez les quatre exemples, puis essayez à nouveau à votre rythme.'}</p><p class="caption">Meilleur résultat dans ce navigateur : ${progress.best} / ${data.qcm.length}</p><div class="result-buttons"><button id="restart-quiz" class="primary">Recommencer</button><button id="try-writing" class="subtle">Essayer l’écriture →</button></div></div>`;
    $('#restart-quiz').addEventListener('click', () => { quizIndex = 0; quizScore = 0; renderQuiz(); });
    $('#restart-quiz').focus({preventScroll: true});
    $('#try-writing').addEventListener('click', () => { setMode('writing'); $('#answer-t1').focus(); });
  }

  let activeInput = null;
  const writtenCorrect = new Set();
  $('#writing-area').innerHTML = data.ecriture.map((q, index) => `<article class="writing-card"><label for="answer-${q.id}">${index + 1}. ${esc(q.prompt)}</label><div class="writing-prompt">${he(q.hebrew)}<span aria-hidden="true">↓</span></div><div class="writing-controls"><input id="answer-${q.id}" lang="he" dir="rtl" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="write-feedback-${q.id}" placeholder="…"><button class="primary" data-check="${q.id}">Vérifier</button></div><div id="write-feedback-${q.id}" aria-live="polite"></div><button class="text-button" data-reveal="${q.id}">Voir la réponse</button></article>`).join('');
  data.ecriture.forEach(q => {
    const input = $(`#answer-${q.id}`);
    input.addEventListener('focus', () => activeInput = input);
    const check = () => {
      if (!input.value.trim()) {
        $(`#write-feedback-${q.id}`).innerHTML = '<div class="feedback">Écrivez d’abord une réponse. Le clavier hébreu est disponible juste en dessous.</div>';
        input.focus();
        return;
      }
      const correct = (q.accepted || [q.answer]).some(answer => normalize(input.value) === normalize(answer));
      if (correct) writtenCorrect.add(q.id);
      input.setAttribute('aria-invalid', String(!correct));
      $(`#write-feedback-${q.id}`).innerHTML = `<div class="feedback${correct ? '' : ' wrong'}"><strong>${correct ? 'C’est juste.' : 'Pas encore. Regardez la fin du mot.'}</strong>${correct ? mixed(q.explanation) : mixed('Ajoutez ה à la fin du mot, puis vérifiez.')}</div>`;
      if (writtenCorrect.size === data.ecriture.length) { progress.practice = true; saveProgress(); }
    };
    $(`[data-check="${q.id}"]`).addEventListener('click', check);
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); check(); } });
    $(`[data-reveal="${q.id}"]`).addEventListener('click', () => {
      $(`#write-feedback-${q.id}`).innerHTML = `<div class="feedback"><strong>${he(q.answer)}</strong>${mixed(q.explanation)}</div>`;
    });
  });
  const alphabet = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'.split('');
  $('#hebrew-keyboard').innerHTML = alphabet.map(letter => `<button type="button" data-key="${letter}" aria-label="Lettre ${letter}">${letter}</button>`).join('') + '<button type="button" class="keyboard-control" data-key="space">Espace</button><button type="button" class="keyboard-control" data-key="backspace">Effacer</button>';
  $$('[data-key]').forEach(button => {
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('click', () => {
      if (!activeInput) activeInput = $('#answer-t1');
      activeInput.focus({preventScroll: true});
      const start = activeInput.selectionStart ?? activeInput.value.length;
      const end = activeInput.selectionEnd ?? start;
      if (button.dataset.key === 'backspace') activeInput.setRangeText('', start === end ? Math.max(0, start - 1) : start, end, 'end');
      else activeInput.setRangeText(button.dataset.key === 'space' ? ' ' : button.dataset.key, start, end, 'end');
      activeInput.dispatchEvent(new Event('input', {bubbles: true}));
    });
  });

  let memoryCards = [];
  let opened = [];
  let matchedPairs = 0;
  let memoryBusy = false;
  let memoryTimer = null;
  let moves = 0;
  function newMemory() {
    clearTimeout(memoryTimer);
    opened = []; matchedPairs = 0; memoryBusy = false; moves = 0;
    memoryCards = data.memory.flatMap(pair => [
      {word: pair.masculine, pairId: pair.id, label: 'masculin', matched: false, open: false},
      {word: pair.feminine, pairId: pair.id, label: 'féminin', matched: false, open: false}
    ]);
    for (let i = memoryCards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [memoryCards[i], memoryCards[j]] = [memoryCards[j], memoryCards[i]]; }
    renderMemory();
  }
  function renderMemory() {
    $('#memory-board').innerHTML = memoryCards.map((card, index) => `<button class="memory-card${card.open ? ' open' : ''}${card.matched ? ' matched' : ''}" data-memory="${index}" aria-label="${card.open || card.matched ? `${card.word}, ${card.label}${card.matched ? ', paire trouvée' : ''}` : `Carte ${index + 1}, retourner`}" ${card.matched ? 'disabled' : ''}>${card.open || card.matched ? `<span lang="he" dir="rtl">${card.word}</span><small>${card.label}</small>` : '<span aria-hidden="true">א</span>'}</button>`).join('');
    $('#memory-status').textContent = matchedPairs === data.memory.length ? `Les ${data.memory.length} paires sont retrouvées, en ${moves} essais.` : `${matchedPairs} paire${matchedPairs > 1 ? 's' : ''} trouvée${matchedPairs > 1 ? 's' : ''} sur ${data.memory.length} · ${moves} essai${moves > 1 ? 's' : ''}`;
    $$('[data-memory]').forEach(button => button.addEventListener('click', () => flipMemory(Number(button.dataset.memory))));
  }
  function flipMemory(index) {
    const card = memoryCards[index];
    if (memoryBusy || card.open || card.matched) return;
    card.open = true;
    opened.push(index);
    renderMemory();
    if (opened.length !== 2) { $(`[data-memory="${index}"]`)?.focus({preventScroll: true}); return; }
    moves++;
    const [first, second] = opened;
    if (memoryCards[first].pairId === memoryCards[second].pairId) {
      memoryCards[first].matched = true; memoryCards[second].matched = true;
      matchedPairs++; opened = [];
      renderMemory();
      $$('.memory-card:not(:disabled)')[0]?.focus({preventScroll: true});
      if (matchedPairs === data.memory.length) { progress.practice = true; saveProgress(); $('#restart-memory').focus({preventScroll: true}); }
    } else {
      memoryBusy = true;
      renderMemory();
      $(`[data-memory="${index}"]`)?.focus({preventScroll: true});
      memoryTimer = setTimeout(() => {
        memoryCards[first].open = false; memoryCards[second].open = false;
        opened = []; memoryBusy = false; renderMemory();
        $(`[data-memory="${index}"]`)?.focus({preventScroll: true});
      }, 1200);
    }
  }
  $('#restart-memory').addEventListener('click', newMemory);

  const observation = data.observation.activities.slice(1, 3);
  const observationDone = new Set();
  $('#observation-quiz').innerHTML = observation.map((item,index) => `<div class="observation-item"><p id="observation-q-${index}">${index + 1}. ${mixed(item.prompt)}</p><div class="observation-options" role="group" aria-labelledby="observation-q-${index}">${item.options.map((option,choice) => `<button class="french-option" lang="fr" dir="ltr" data-observation="${index}" data-choice="${choice}">${esc(option)}</button>`).join('')}</div><div id="observation-feedback-${index}" aria-live="polite"></div></div>`).join('');
  $$('[data-observation]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.observation);
    const item = observation[index];
    const correct = Number(button.dataset.choice) === item.answer_index;
    $$(`[data-observation="${index}"]`).forEach(option => option.classList.remove('correct', 'wrong'));
    button.classList.add(correct ? 'correct' : 'wrong');
    $(`#observation-feedback-${index}`).innerHTML = `<div class="feedback${correct ? '' : ' wrong'}"><strong>${correct ? 'Exactement.' : 'Relisez le repère, puis réessayez.'}</strong>${mixed(item.explanation)}</div>`;
    if (correct) observationDone.add(index);
    if (observationDone.size === observation.length) { progress.practice = true; saveProgress(); }
  }));

  renderProgress();
  renderQuiz();
  newMemory();
  selectTab(location.hash.slice(1));
})();
