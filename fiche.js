(() => {
  'use strict';
  const data = window.LESSON_DATA;
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const progressKey = `hebreu-en-chemin-${data.id.toLowerCase()}-v1`;
  let progress = {learn: false, practice: false, discover: false};
  let storageOK = true;
  try { const saved = JSON.parse(localStorage.getItem(progressKey)); if (saved && typeof saved === 'object') for (const key of Object.keys(progress)) progress[key] = saved[key] === true; } catch (_) { storageOK = false; }
  function updateProgress() {
    $$('[data-dot]').forEach(dot => dot.classList.toggle('done', progress[dot.dataset.dot]));
    const completed = Object.values(progress).filter(Boolean).length;
    $('#progress-text').textContent = `${completed} étape${completed > 1 ? 's' : ''} sur 3 explorée${completed > 1 ? 's' : ''}`;
    if (!storageOK) $('#storage-note').textContent = 'La progression est conservée pendant cette visite.';
  }
  function mark(key) { progress[key] = true; try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch (_) { storageOK = false; } updateProgress(); }
  const tabs = ['apprendre', 'pratiquer', 'decouvrir'];
  function selectTab(name, scroll = false) {
    if (!tabs.includes(name)) name = 'apprendre';
    $$('[data-tab]').forEach(button => { const active = button.dataset.tab === name; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1; });
    tabs.forEach(tab => { $(`#panel-${tab}`).hidden = tab !== name; });
    if (window.location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
    if (scroll) $('#lesson').scrollIntoView({block: 'start', behavior: 'auto'});
  }
  $$('[data-tab]').forEach(button => {
    button.addEventListener('click', () => selectTab(button.dataset.tab));
    button.addEventListener('keydown', event => {
      let index = tabs.indexOf(button.dataset.tab);
      if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') index = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = tabs.length - 1;
      else return;
      event.preventDefault(); selectTab(tabs[index]); $(`#tab-${tabs[index]}`).focus();
    });
  });
  $$('[data-go]').forEach(button => button.addEventListener('click', () => selectTab(button.dataset.go, true)));
  $('#learn-done').addEventListener('click', () => { mark('learn'); selectTab('pratiquer', true); });
  $('#discover-done').addEventListener('click', event => { mark('discover'); event.currentTarget.textContent = 'Découverte lue ✓'; });
  $('#phonetic-toggle').addEventListener('change', event => document.body.classList.toggle('hide-phonetic', !event.target.checked));
  window.addEventListener('hashchange', () => selectTab(location.hash.slice(1)));

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }
  function pureHebrew(value) { return /[\u0590-\u05ff]/u.test(value) && !/[A-Za-zÀ-ž]/u.test(value); }
  function hebrewNode(value, className = '') { const element = node('bdi', `he ${className}`, value); element.dir = 'rtl'; element.lang = 'he'; return element; }
  // The same lesson-scoped rules are used by scripts/phonetic_markup.py.
  // Strings declare unambiguous terms; objects keep exact text and may require
  // literal before/after context. Example transcriptions never ignore case.
  const frenchHomographs = new Set(('a à as au aux ce ces ça de des du elle elles en est et il ils je la le les ' +
    'ma mes mi mon ne ni non nos notre nous on ou où sa se ses si son sur ta te ' +
    'tes toi ton tu un une vos votre vous y').split(' '));
  const phoneticTerms = [];
  (data.phonetic_terms || []).forEach(term => {
    if (typeof term === 'string' && term) {
      const variants = new Set([term, term.toLowerCase(), term[0].toUpperCase() + term.slice(1).toLowerCase(), term.toUpperCase()]);
      variants.forEach(text => phoneticTerms.push({text}));
    } else if (term && typeof term.text === 'string' && term.text) phoneticTerms.push(term);
  });
  data.examples.forEach(example => {
    const text = example.phonetic;
    if (typeof text === 'string' && text.length > 1 && !frenchHomographs.has(text.toLowerCase())) phoneticTerms.push({text});
  });
  const phoneticByText = new Map();
  phoneticTerms.forEach(term => {
    if (!phoneticByText.has(term.text)) phoneticByText.set(term.text, []);
    phoneticByText.get(term.text).push(term);
  });
  const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const phoneticAlternatives = [...phoneticByText.keys()].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0)).map(escapePattern).join('|');
  const mixedPattern = new RegExp('([\\u0590-\\u05ff]+(?:[ \\u05be]+[\\u0590-\\u05ff]+)*)' + (phoneticAlternatives ? '|(' + phoneticAlternatives + ')' : ''), 'gu');
  const wordCharacter = value => /[\p{L}\p{M}\p{N}_\-‐‑–—]/u.test(value);
  const contexts = value => typeof value === 'string' ? [value] : Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
  function phoneticAllowed(value, start, end, term) {
    if ((start > 0 && wordCharacter(value[start - 1])) || (end < value.length && wordCharacter(value[end]))) return false;
    const before = contexts(term.before), after = contexts(term.after);
    if (!before.length && !after.length && !('standalone' in term)) return true;
    return before.some(prefix => value.slice(0, start).endsWith(prefix)) || after.some(suffix => value.slice(end).startsWith(suffix)) ||
      Boolean(term.standalone && start === 0 && end === value.length);
  }
  function phoneticNode(value, tag = 'span') { const element = node(tag, 'phonetic-inline', value); element.dir = 'ltr'; return element; }
  function mixedNode(tag, className, value) {
    const element = node(tag, className);
    value = String(value);
    let cursor = 0;
    for (const match of value.matchAll(mixedPattern)) {
      if (match.index > cursor) element.append(document.createTextNode(value.slice(cursor, match.index)));
      let end = match.index + match[0].length;
      let found = match[0];
      // Un ? ou un ! collé à la phrase hébraïque reste dans le segment droite-gauche.
      if (match[1] !== undefined && /[?!]/.test(value[end] || '') && (end + 1 < value.length || value.slice(0, match.index).includes(':') || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(value))) { found += value[end]; end += 1; }
      if (match[1] !== undefined) element.append(hebrewNode(found, 'inline-he'));
      else if (phoneticByText.get(match[0]).some(term => phoneticAllowed(value, match.index, end, term))) element.append(phoneticNode(match[0]));
      else element.append(document.createTextNode(match[0]));
      cursor = end;
    }
    if (cursor < value.length) element.append(document.createTextNode(value.slice(cursor)));
    return element;
  }
  function action(label, className, handler) { const button = node('button', className, label); button.type = 'button'; button.addEventListener('click', handler); return button; }
  let quizIndex = 0, quizScore = 0, quizComplete = false;
  const writtenCorrect = new Set();
  function summary() {
    $('#practice-summary').textContent = `${quizComplete ? 'Choisir terminé' : 'Choisir en cours'} · ${writtenCorrect.size}/${data.practice.writing.length} réponses écrites réussies`;
    if (quizComplete && writtenCorrect.size === data.practice.writing.length) mark('practice');
  }
  function setMode(mode) {
    for (const name of ['quiz', 'writing', 'memory', 'atelier']) { const panel = $(`#mode-${name}`); if (panel) panel.hidden = name !== mode; }
    $$('[data-mode]').forEach(button => { const active = button.dataset.mode === mode; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  }
  $$('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  // Jeu de mémoire, repris du Moodle du cours : chaque mot hébreu de la fiche retrouve sa prononciation.
  (function memoryGame() {
    const seenHe = new Set(), seenPh = new Set();
    const pairs = (data.examples || []).filter(e => { if (!e.hebrew || !e.phonetic || seenHe.has(e.hebrew) || seenPh.has(e.phonetic)) return false; seenHe.add(e.hebrew); seenPh.add(e.phonetic); return true; }).slice(0, 6);
    const modes = $('.practice-modes'), writing = $('#mode-writing');
    if (pairs.length < 3 || !modes || !writing) return;
    const button = node('button', '', `Mémoire · ${pairs.length} paires`); button.type = 'button'; button.dataset.mode = 'memory'; button.setAttribute('aria-pressed', 'false'); modes.append(button);
    const panel = node('div', 'memory-mode'); panel.id = 'mode-memory'; panel.hidden = true; writing.after(panel);
    button.addEventListener('click', () => { setMode('memory'); if (!panel.childElementCount) deal(); });
    function deal() {
      panel.replaceChildren();
      panel.append(node('h3', '', 'Retrouvez les paires'), node('p', 'memory-help', 'Retournez deux cartes : un mot en hébreu et sa prononciation.'));
      const status = node('p', 'memory-status', ''); status.setAttribute('role', 'status');
      const grid = node('div', 'memory-grid');
      const cards = pairs.flatMap((pair, key) => [{ key, kind: 'he', text: pair.hebrew }, { key, kind: 'ph', text: pair.phonetic }]);
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      let open = [], found = 0, tries = 0, locked = false;
      const show = (el, card, visible) => {
        el.classList.toggle('is-open', visible); el.replaceChildren();
        if (visible) { const face = node(card.kind === 'he' ? 'bdi' : 'span', card.kind === 'he' ? 'he' : 'phonetic-inline', card.text); if (card.kind === 'he') { face.lang = 'he'; face.dir = 'rtl'; } el.append(face); }
        el.setAttribute('aria-label', visible ? `Carte ${el.dataset.n} : ${card.text}` : `Carte ${el.dataset.n}, cachée`);
      };
      cards.forEach((card, index) => {
        const el = node('button', 'memory-card', ''); el.type = 'button'; el.dataset.n = String(index + 1); show(el, card, false);
        el.addEventListener('click', () => {
          if (locked || el.classList.contains('is-open')) return;
          show(el, card, true); open.push({ el, card });
          if (open.length < 2) return;
          tries++; const [first, second] = open; open = [];
          if (first.card.key === second.card.key && first.card.kind !== second.card.kind) {
            found++; first.el.classList.add('is-found'); second.el.classList.add('is-found'); first.el.disabled = second.el.disabled = true;
            status.textContent = found === pairs.length ? `Bravo ! ${pairs.length} paires retrouvées en ${tries} essais.` : `${found} sur ${pairs.length}. ${pairs[first.card.key].translation || ''}`;
            if (found === pairs.length) panel.append(action('Rejouer', 'secondary', deal));
          } else {
            locked = true; status.textContent = 'Pas encore. Regardez bien, puis réessayez.';
            setTimeout(() => { show(first.el, first.card, false); show(second.el, second.card, false); locked = false; }, 1100);
          }
        });
        grid.append(el);
      });
      panel.append(grid, status);
    }
  })();
  // Ateliers repris du Moodle du cours : trier des mots par genre et par nombre, compléter des phrases.
  (function atelier() {
    const spec = data.atelier, modes = $('.practice-modes'), anchor = $('#mode-memory') || $('#mode-writing');
    if (!spec || !modes || !anchor) return;
    const button = node('button', '', spec.label); button.type = 'button'; button.dataset.mode = 'atelier'; button.setAttribute('aria-pressed', 'false'); modes.append(button);
    const panel = node('div', 'atelier-mode'); panel.id = 'mode-atelier'; panel.hidden = true; anchor.after(panel);
    const shuffle = list => { const copy = [...list]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; };
    let queue = [], index = 0, score = 0;
    button.addEventListener('click', () => { setMode('atelier'); if (!panel.childElementCount) start(false); });
    function start(moveFocus) { queue = shuffle(spec.items).slice(0, spec.round || spec.items.length); index = 0; score = 0; show(moveFocus); }
    function focusTitle(card, moveFocus) { if (!moveFocus) return; const title = $('h3', card); title.tabIndex = -1; title.focus({preventScroll: true}); }
    function show(moveFocus) {
      panel.replaceChildren();
      const card = node('div', 'bulk-quiz'); panel.append(card);
      if (index >= queue.length) {
        card.append(node('div', 'score-number', `${score} / ${queue.length}`), node('h3', '', 'La série est terminée.'), mixedNode('p', 'score-copy', spec.closing || ''));
        const actions = node('div', 'score-actions');
        actions.append(action(spec.round && spec.round < spec.items.length ? 'Tirer une nouvelle série' : 'Rejouer', 'primary', () => start(true)));
        card.append(actions); if (spec.credit) panel.append(node('p', 'atelier-credit', spec.credit));
        focusTitle(card, moveFocus); return;
      }
      const item = queue[index], sorting = spec.type === 'tri';
      card.append(node('div', 'question-count', `Question ${index + 1} sur ${queue.length}`), node('h3', '', spec.title), node('p', 'atelier-help', spec.help));
      card.append(hebrewNode(sorting ? item.hebrew : item.gap, sorting ? 'question-hebrew atelier-word' : 'question-hebrew'));
      if (!sorting && item.translation) card.append(node('p', 'atelier-translation', item.translation));
      const options = node('div', 'bulk-options'); options.setAttribute('role', 'group'); options.setAttribute('aria-label', 'Réponses proposées');
      const feedback = node('div', 'answer-feedback'); feedback.setAttribute('role', 'status');
      const next = action(index + 1 < queue.length ? 'Suivant →' : 'Voir le bilan →', 'primary quiz-next', () => { index++; show(true); }); next.hidden = true;
      const choices = sorting ? spec.bins.map(bin => ({label: bin.label, ok: bin.id === item.bin})) : shuffle(item.options).map(text => ({label: text, ok: text === item.answer}));
      choices.forEach((choice, position) => {
        const option = action('', 'bulk-option', () => {
          if (choice.ok) score++;
          [...options.children].forEach((other, k) => { other.disabled = true; if (choices[k].ok) other.classList.add('correct'); });
          if (!choice.ok) option.classList.add('wrong');
          feedback.className = `answer-feedback ${choice.ok ? 'good' : 'again'}`;
          const line = node('p', '');
          line.append(document.createTextNode(choice.ok ? 'Oui. ' : 'Pas tout à fait. '), hebrewNode(sorting ? item.hebrew : item.full.replace(/\.$/u, ''), 'inline-he'), document.createTextNode(' ('), phoneticNode(item.phonetic), document.createTextNode(sorting ? `), « ${item.translation} ».` : ').'));
          feedback.replaceChildren(line, mixedNode('p', '', item.explanation));
          next.hidden = false; next.focus();
        });
        const value = pureHebrew(choice.label) ? hebrewNode(choice.label, 'bulk-option-text') : node('span', 'bulk-option-text', choice.label);
        option.append(node('span', 'bulk-option-letter', String.fromCharCode(65 + position)), value); options.append(option);
      });
      card.append(options, feedback, next);
      if (spec.credit) panel.append(node('p', 'atelier-credit', spec.credit));
      focusTitle(card, moveFocus);
    }
  })();
  function showQuiz(moveFocus = false) {
    const area = $('#quiz-area'); area.replaceChildren();
    const card = node('div', 'bulk-quiz'); area.append(card);
    if (quizIndex >= data.practice.choices.length) {
      quizComplete = true;
      card.append(node('div', 'score-number', `${quizScore} / ${data.practice.choices.length}`), node('h3', '', 'La série est terminée.'), node('p', 'score-copy', 'Les corrections expliquent chaque réponse. Vous pouvez refaire la série ou passer à l’écriture.'));
      const actions = node('div', 'score-actions');
      actions.append(action('Recommencer', 'primary', () => { quizIndex = 0; quizScore = 0; quizComplete = false; showQuiz(true); summary(); }), action('Passer à l’écriture', 'text-button', () => setMode('writing')));
      card.append(actions); summary();
      if (moveFocus) { const title = $('h3', card); title.tabIndex = -1; title.focus({preventScroll: true}); }
      return;
    }
    const question = data.practice.choices[quizIndex];
    card.append(node('div', 'question-count', `QUESTION ${quizIndex + 1} / ${data.practice.choices.length}`), mixedNode('h3', '', question.prompt));
    if (question.hebrew) card.append(hebrewNode(question.hebrew, 'question-hebrew'));
    const options = node('div', 'bulk-options'); options.setAttribute('role', 'group'); options.setAttribute('aria-label', 'Réponses proposées');
    const feedback = node('div', 'answer-feedback'); feedback.setAttribute('role', 'status');
    const next = action(quizIndex + 1 < data.practice.choices.length ? 'Question suivante →' : 'Voir le bilan →', 'primary quiz-next', () => { quizIndex++; showQuiz(true); }); next.hidden = true;
    question.options.forEach((option, index) => {
      const button = action('', 'bulk-option', () => {
        const correct = index === question.answer;
        if (correct) quizScore++;
        [...options.children].forEach((item, answerIndex) => { item.disabled = true; if (answerIndex === question.answer) item.classList.add('correct'); });
        if (!correct) button.classList.add('wrong');
        feedback.className = `answer-feedback ${correct ? 'good' : 'again'}`;
        next.hidden = false;
        feedback.replaceChildren(mixedNode('p', '', (correct ? 'Oui. ' : 'La bonne réponse est ' + question.options[question.answer] + (/[.?!…]$/u.test(question.options[question.answer]) ? ' ' : '. ')) + question.explanation));
        next.focus();
      });
      const value = pureHebrew(option) ? hebrewNode(option, 'bulk-option-text') : mixedNode('span', 'bulk-option-text', option);
      button.append(node('span', 'bulk-option-letter', String.fromCharCode(65 + index)), value); options.append(button);
    });
    card.append(options, feedback, next);
    if (moveFocus) { const title = $('h3', card); title.tabIndex = -1; title.focus({preventScroll: true}); }
  }
  const normalize = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '').replace(/[\u05be–—-]/gu, ' ').replace(/[.,!?;:״׳"']/gu, '').toLowerCase().trim().replace(/\s+/gu, ' ');
  // Nomme l'erreur la plus probable d'un débutant au lieu d'un simple « encore un essai ».
  const finals = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'};
  const foldFinals = text => normalize(text).replace(/[ךםןףץ]/gu, letter => finals[letter]);
  const reverseWords = text => normalize(text).split(' ').map(word => [...word].reverse().join('')).join(' ');
  function diagnose(given, answers) {
    const expectsHebrew = answers.some(answer => /[\u0590-\u05ff]/u.test(answer));
    if (expectsHebrew && !/[\u0590-\u05ff]/u.test(given)) return 'La réponse s’écrit en lettres hébraïques. Le clavier se trouve sous les questions.';
    if (answers.some(answer => foldFinals(answer) === foldFinals(given))) return 'Presque. Pensez à la forme finale : en fin de mot, כ מ נ פ צ deviennent ך ם ן ף ץ, et seulement en fin de mot.';
    if (answers.some(answer => normalize(answer) === reverseWords(given))) return 'Les bonnes lettres, dans l’ordre inverse. On commence à droite : la première lettre du mot se tape en premier.';
    if (answers.some(answer => normalize(answer).split(' ').sort().join(' ') === normalize(given).split(' ').sort().join(' '))) return 'Les bons mots, mais pas dans le bon ordre. Relisez le modèle.';
    return 'Pas encore. Regardez le modèle ou ouvrez l’indice.';
  }
  let activeInput = null;
  function showWriting() {
    const area = $('#writing-area'); area.replaceChildren();
    data.practice.writing.forEach((question, index) => {
      const card = node('article', 'bulk-writing');
      card.append(mixedNode('h3', '', `${index + 1}. ${question.prompt}`));
      if (question.hebrew) card.append(hebrewNode(question.hebrew, 'question-hebrew'));
      const isHebrew = question.answers.some(answer => /[\u0590-\u05ff]/u.test(answer));
      const isPhonetic = data.id === 'LS-11' && !isHebrew;
      const id = `answer-${index}`; const label = node('label', '', isHebrew ? 'Votre réponse en hébreu' : 'Votre réponse en lettres latines'); label.htmlFor = id;
      const input = node('input', isHebrew ? '' : 'writing-latin' + (isPhonetic ? ' phonetic-input' : '')); input.id = id; input.dir = isHebrew ? 'rtl' : 'ltr'; input.lang = isHebrew ? 'he' : 'fr'; input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('aria-describedby', `feedback-${index}`);
      input.addEventListener('focus', () => { if (isHebrew) activeInput = input; });
      input.addEventListener('input', () => { writtenCorrect.delete(index); feedback.textContent = ''; summary(); });
      const feedback = node('div', 'answer-feedback'); feedback.id = `feedback-${index}`; feedback.setAttribute('role', 'status');
      const check = () => {
        if (!normalize(input.value)) { feedback.textContent = 'Écrivez une réponse, puis cliquez sur Vérifier.'; input.focus(); return; }
        const correct = question.answers.some(answer => normalize(answer) === normalize(input.value));
        feedback.className = `answer-feedback ${correct ? 'good' : 'again'}`;
        if (correct) { writtenCorrect.add(index); feedback.replaceChildren(mixedNode('p', '', 'Oui. ' + question.explanation)); }
        else { writtenCorrect.delete(index); feedback.replaceChildren(mixedNode('p', '', diagnose(input.value, question.answers))); }
        summary();
      };
      input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); check(); } });
      const hint = mixedNode('p', 'writing-hint', question.hint || 'Relisez les modèles dans Apprendre.'); hint.hidden = true;
      const actions = node('div', 'writing-actions'); actions.append(action('Vérifier', 'check-writing', check), action('Un indice', '', () => { hint.hidden = !hint.hidden; }), action('Voir le corrigé', '', () => { feedback.className = 'answer-feedback'; feedback.replaceChildren(isHebrew ? hebrewNode(question.answers[0], 'question-hebrew') : isPhonetic ? phoneticNode(question.answers[0], 'strong') : node('strong', '', question.answers[0]), mixedNode('p', '', question.explanation)); }));
      card.append(label, input, actions, hint, feedback); area.append(card);
    });
    if (!data.practice.writing.some(question => question.answers.some(answer => /[\u0590-\u05ff]/u.test(answer)))) return;
    const keyboard = node('div', 'bulk-keyboard'); keyboard.append(node('p', '', 'Cliquez dans une réponse, puis utilisez ce clavier si besoin. Les points-voyelles ne sont pas demandés.'));
    const keys = node('div', 'keyboard-keys'); keys.setAttribute('role', 'group'); keys.setAttribute('aria-label', 'Clavier hébreu');
    function insert(value, erase = false) {
      if (!activeInput) activeInput = $('#writing-area input');
      if (!activeInput) return;
      const start = activeInput.selectionStart ?? activeInput.value.length, end = activeInput.selectionEnd ?? start;
      const from = erase && start === end ? Math.max(0, start - 1) : start;
      activeInput.setRangeText(erase ? '' : value, from, end, 'end'); activeInput.focus(); activeInput.dispatchEvent(new Event('input', {bubbles: true}));
    }
    [...'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'].forEach(letter => keys.append(action(letter, '', () => insert(letter))));
    keys.append(action('Espace', 'key-action', () => insert(' ')), action('Effacer', 'key-action', () => insert('', true))); keyboard.append(keys); area.append(keyboard);
  }
  let voice = null;
  const ambiguousExamples = new Set(data.examples.map((example, index) => data.examples.some((other, otherIndex) => otherIndex !== index && !example.speech && normalize(other.hebrew) === normalize(example.hebrew) && other.phonetic !== example.phonetic) ? index : -1).filter(index => index >= 0));
  function setVoices() {
    if (!document.querySelector('#audio-status')) return;
    voice = window.speechSynthesis?.getVoices().find(item => /^(he|iw)(-|_)?/i.test(item.lang));
    $$('[data-speak]').forEach(button => { const ambiguous = ambiguousExamples.has(Number(button.dataset.speak)); button.disabled = !voice || ambiguous; if (ambiguous) button.title = 'Plusieurs prononciations pour cette écriture : suivez la phonétique du modèle.'; });
    $('#audio-status').textContent = voice ? 'Écoute : voix de synthèse hébraïque de votre navigateur.' + (ambiguousExamples.size ? ' Les formes à plusieurs lectures se travaillent avec la phonétique.' : '') : 'Ce navigateur ne propose pas de voix hébraïque. La phonétique reste disponible sous chaque modèle.';
  }
  $$('[data-speak]').forEach(button => button.addEventListener('click', () => { if (!voice) return; window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(data.examples[Number(button.dataset.speak)].speech || data.examples[Number(button.dataset.speak)].hebrew); utterance.voice = voice; utterance.lang = voice.lang; utterance.rate = .8; window.speechSynthesis.speak(utterance); }));
  if (window.speechSynthesis) window.speechSynthesis.addEventListener('voiceschanged', setVoices);
  setVoices(); updateProgress(); showQuiz(); showWriting(); summary(); selectTab(location.hash.slice(1), ['pratiquer', 'decouvrir'].includes(location.hash.slice(1)));
})();
