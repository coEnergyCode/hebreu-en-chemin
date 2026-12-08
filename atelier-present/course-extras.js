(function () {
  'use strict';

  function start() {
    const lesson = window.LESSON;
    const ui = window.CourseUI;
    if (!lesson || !ui || document.getElementById('lex-dialog')) return;

    const escape = ui.escapeHTML;
    const speaker = ui.SPEAKER || '';
    const audio = () => window.CourseAudio;
    const hasAudio = key => Boolean(audio() && audio().has(key));
    const stopAudio = () => { if (audio()) audio().stop(); };
    const normalize = text => String(text || '').normalize('NFD')
      .replace(/[\u0300-\u036f\u0591-\u05c7]/g, '')
      .replace(/[’']/g, '').toLocaleLowerCase('fr').trim();

    const entries = [];
    function addEntries(items, category, prefix) {
      (Array.isArray(items) ? items : []).forEach(item => {
        if (!item || !item.id || !item.he) return;
        const aliases = Array.isArray(item.aliases) ? item.aliases : [item.aliases];
        entries.push({
          item,
          category: category || (item.category === 'noms' ? 'names' : 'words'),
          audioKey: item.audioKey || prefix + item.id,
          search: normalize([item.he, item.phon, item.fr].concat(aliases).filter(Boolean).join(' '))
        });
      });
    }
    addEntries(lesson.vocabulary, null, 'w-');
    addEntries(lesson.pronouns, 'pronouns', 'pr-');
    addEntries(lesson.prefixes, 'prefixes', 'p-');
    addEntries(lesson.interrogatives, 'questions', 'i-');

    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'lex-launch';
    launcher.textContent = 'Vocabulaire du cours';
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-controls', 'lex-dialog');

    const dialog = document.createElement('dialog');
    dialog.id = 'lex-dialog';
    dialog.className = 'lex-dialog';
    dialog.setAttribute('aria-labelledby', 'lex-title');
    dialog.innerHTML = '<div class="lex-header"><div><h2 id="lex-title">Vocabulaire du cours</h2>' +
      '<p>Retrouve un mot sans quitter ton exercice.</p></div>' +
      '<button type="button" class="lex-close" aria-label="Fermer le vocabulaire">×</button></div>' +
      '<label class="lex-search-label" for="lex-search">Chercher en français ou en hébreu</label>' +
      '<input class="lex-search" id="lex-search" type="search" placeholder="Un mot en français ou en hébreu…" autocomplete="off">' +
      '<div class="lex-filters" role="group" aria-label="Catégories de vocabulaire"></div>' +
      '<p class="lex-count" aria-live="polite"></p><div class="lex-list"></div>' +
      '<p class="lex-audio-status" role="status"></p>' +
      '<div class="lex-footer"><p>' + (entries.some(entry => hasAudio(entry.audioKey))
        ? 'Écoute les enregistrements de Michaël avec les boutons disponibles.'
        : 'L’écoute sera disponible après l’ajout des enregistrements du professeur.') + '</p>' +
      '</div>';
    document.body.append(launcher, dialog);

    const categories = [
      ['words', 'Mots'], ['names', 'Noms propres'], ['pronouns', 'Pronoms'],
      ['prefixes', 'Lettres de service'], ['questions', 'Questions']
    ];
    let category = 'words';
    const filters = dialog.querySelector('.lex-filters');
    const search = dialog.querySelector('.lex-search');
    const list = dialog.querySelector('.lex-list');
    const count = dialog.querySelector('.lex-count');
    const status = dialog.querySelector('.lex-audio-status');
    filters.innerHTML = categories.map(([id, label]) => '<button class="lex-filter" type="button" data-lex-filter="' +
      id + '" aria-pressed="' + (id === category) + '">' + label + '</button>').join('');

    function renderLexicon() {
      const query = normalize(search.value);
      const results = entries.filter(entry => entry.category === category && (!query || entry.search.includes(query)));
      count.textContent = results.length + (results.length === 1 ? ' entrée' : ' entrées');
      status.textContent = '';
      list.innerHTML = results.length ? results.map(entry => {
        const item = entry.item;
        return '<div class="lex-entry"><div class="lex-entry-word"><span class="lex-he he" lang="he" dir="rtl">' +
          escape(item.he) + '</span><span class="lex-phon phonetic' +
          (entry.category === 'prefixes' || item.category === 'adjectifs' ? ' sound-required' : '') + '">' + lexiconPhonetic(item) + '</span></div>' +
          '<div class="lex-meaning">' + escape(item.fr || '') + '</div>' +
          '<button class="lex-audio" type="button" data-lex-audio="' + escape(entry.audioKey) + '"' +
          (hasAudio(entry.audioKey) ? '' : ' disabled') + ' aria-label="Écouter : ' + escape(item.fr || item.he) + '">' +
          speaker + '<span>Écouter</span></button></div>';
      }).join('') : '<p class="lex-empty">Aucun résultat dans cette catégorie.</p>';
    }

    function lexiconPhonetic(item) {
      const phonetic = String(item.phon || '');
      if (item.category !== 'adjectifs') return escape(phonetic);
      const match = /[aéèoiu](?=[^aéèoiu]*$)/i.exec(phonetic);
      if (!match) return escape(phonetic);
      return escape(phonetic.slice(0, match.index)) + '<strong class="lex-vowel">' + escape(match[0]) +
        '</strong>' + escape(phonetic.slice(match.index + match[0].length));
    }

    launcher.addEventListener('click', () => {
      renderLexicon();
      dialog.showModal();
    });
    dialog.querySelector('.lex-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', stopAudio);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    search.addEventListener('input', renderLexicon);
    filters.addEventListener('click', event => {
      const button = event.target.closest('[data-lex-filter]');
      if (!button) return;
      category = button.dataset.lexFilter;
      filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderLexicon();
    });
    list.addEventListener('click', event => {
      const button = event.target.closest('[data-lex-audio]');
      if (!button || button.disabled || !hasAudio(button.dataset.lexAudio)) return;
      status.textContent = '';
      audio().play(button.dataset.lexAudio, () => {
        status.textContent = 'Cet enregistrement n’a pas pu être lu. Tu peux réessayer.';
      });
    });

    const target = document.getElementById('panel-sentences');
    const interrogatives = (Array.isArray(lesson.interrogatives) ? lesson.interrogatives : []).slice(0, 5);
    const interrogativeMap = new Map(interrogatives.map(item => [item.id, item]));
    const questions = (Array.isArray(lesson.questions) ? lesson.questions : [])
      .filter(item => item && interrogativeMap.has(item.wh)).slice(0, 10);
    if (!target || !questions.length) return;

    const workshop = document.createElement('section');
    workshop.className = 'qwork-section';
    workshop.setAttribute('aria-labelledby', 'qwork-title');
    workshop.innerHTML = '<div class="qwork-heading"><div><h3 id="qwork-title">Poser une question</h3>' +
      '<p>Retrouve le mot interrogatif à partir de la traduction.</p></div><p class="qwork-counter"></p></div>' +
      '<div class="qwork-card"></div>';
    target.append(workshop);
    const card = workshop.querySelector('.qwork-card');
    const counter = workshop.querySelector('.qwork-counter');
    let questionIndex = 0;
    let selected = null;
    let solved = false;
    let mistakes = new Set();

    function sentenceMarkup(question, reveal) {
      const interrogative = interrogativeMap.get(question.wh);
      const verb = ui.verbs.find(item => item.id === question.verb);
      const form = Number(question.form);
      const expectedVerb = verb && verb.forms[form];
      let replacedInterrogative = false;
      let coloredVerb = false;
      return String(question.he || '').trim().split(/\s+/).map(token => {
        const punctuation = (token.match(/[?!.,;:…]+$/) || [''])[0];
        const core = punctuation ? token.slice(0, -punctuation.length) : token;
        if (!replacedInterrogative && normalize(core) === normalize(interrogative.he)) {
          replacedInterrogative = true;
          return reveal ? '<span class="qwork-interrogative he" lang="he" dir="rtl">' + escape(token) + '</span>' :
            '<span class="qwork-gap" aria-label="Mot interrogatif à trouver">…</span>';
        }
        if (!coloredVerb && expectedVerb && normalize(core) === normalize(expectedVerb)) {
          coloredVerb = true;
          return '<span class="qwork-verb" dir="rtl">' + ui.renderWord(verb, form) +
            (punctuation ? '<span class="qwork-punctuation">' + escape(punctuation) + '</span>' : '') + '</span>';
        }
        return '<span class="qwork-neutral he" lang="he" dir="rtl">' + escape(token) + '</span>';
      }).join('');
    }

    function questionPhonetic(question, reveal) {
      return reveal ? question.phon || '' : String(question.phon || '').replace(/^\S+\s*/, '… ');
    }

    function questionPhoneticMarkup(question, reveal) {
      const text = questionPhonetic(question, reveal);
      const verb = ui.verbs.find(item => item.id === question.verb);
      if (!verb || typeof ui.renderPhon !== 'function') return escape(text);
      const form = Number(question.form);
      const spokenVerb = String(verb.phon[form] || '').replace(/<[^>]*>/g, '');
      const index = text.indexOf(spokenVerb);
      if (!spokenVerb || index < 0) return escape(text);
      return escape(text.slice(0, index)) + ui.renderPhon(verb, form) + escape(text.slice(index + spokenVerb.length));
    }

    function needsSound(question) {
      const verb = ui.verbs.find(item => item.id === question.verb);
      return verb && verb.family === 'a' && Number(question.form) < 2;
    }

    function renderQuestion() {
      selected = null;
      solved = false;
      mistakes = new Set();
      if (questionIndex >= questions.length) {
        counter.textContent = 'Série terminée';
        card.innerHTML = '<div class="qwork-finish"><h4>Les questions sont terminées.</h4>' +
          '<p>Tu peux refaire la série en masquant la transcription.</p>' +
          '<button class="qwork-primary" type="button" data-qwork-replay>Rejouer les questions</button></div>';
        return;
      }
      const question = questions[questionIndex];
      counter.textContent = 'Question ' + (questionIndex + 1) + ' / ' + questions.length;
      card.innerHTML = '<h4 class="qwork-translation">' + escape(question.fr || '') + '</h4>' +
        '<div class="qwork-sentence" dir="rtl" aria-live="polite">' + sentenceMarkup(question, false) + '</div>' +
        '<p class="qwork-phonetic phonetic' + (needsSound(question) ? ' sound-required' : '') + '">' + questionPhoneticMarkup(question, false) + '</p>' +
        '<div class="qwork-choices" role="group" aria-label="Les cinq mots interrogatifs">' +
        interrogatives.map(item => '<button type="button" class="qwork-choice" data-qwork-choice="' + escape(item.id) +
          '" aria-pressed="false"><span class="he" lang="he" dir="rtl">' + escape(item.he) +
          '</span><span class="phonetic">' + escape(item.phon || '') + '</span></button>').join('') + '</div>' +
        '<div class="qwork-feedback" role="status">Choisis un mot, puis vérifie ta réponse.</div>' +
        '<div class="qwork-actions"><button type="button" class="qwork-primary" data-qwork-check disabled>Vérifier</button>' +
        '<button type="button" class="qwork-secondary" data-qwork-next disabled>' +
        (questionIndex === questions.length - 1 ? 'Terminer la série' : 'Question suivante') + '</button>' +
        '<button type="button" class="qwork-audio" data-qwork-audio disabled aria-label="Écouter la question">' +
        speaker + '<span>Écouter</span></button></div>';
    }

    function choose(button) {
      if (solved || button.disabled) return;
      selected = button.dataset.qworkChoice;
      card.querySelectorAll('[data-qwork-choice]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      card.querySelector('[data-qwork-check]').disabled = false;
      const feedback = card.querySelector('.qwork-feedback');
      feedback.className = 'qwork-feedback';
      feedback.textContent = 'Vérifie ta réponse quand tu es prêt.';
    }

    function checkAnswer() {
      if (solved || !selected) return;
      const question = questions[questionIndex];
      const feedback = card.querySelector('.qwork-feedback');
      if (selected !== question.wh) {
        mistakes.add(selected);
        card.querySelectorAll('[data-qwork-choice]').forEach(button => {
          if (!mistakes.has(button.dataset.qworkChoice)) return;
          button.classList.add('qwork-wrong');
          button.disabled = true;
          button.setAttribute('aria-pressed', 'false');
        });
        selected = null;
        card.querySelector('[data-qwork-check]').disabled = true;
        feedback.className = 'qwork-feedback qwork-feedback-wrong';
        feedback.textContent = 'Pas encore. Relis le mot interrogatif dans la traduction française, puis essaie un autre choix.';
        return;
      }
      solved = true;
      card.querySelectorAll('[data-qwork-choice]').forEach(button => {
        button.disabled = true;
        if (button.dataset.qworkChoice === question.wh) button.classList.add('qwork-correct');
      });
      card.querySelector('.qwork-sentence').innerHTML = sentenceMarkup(question, true);
      card.querySelector('.qwork-phonetic').innerHTML = questionPhoneticMarkup(question, true);
      card.querySelector('[data-qwork-check]').disabled = true;
      card.querySelector('[data-qwork-next]').disabled = false;
      card.querySelector('[data-qwork-audio]').disabled = !hasAudio('q-' + question.id);
      feedback.className = 'qwork-feedback qwork-feedback-correct';
      feedback.textContent = 'Oui, c’est le bon mot interrogatif.' + (question.note ? ' ' + question.note : ' Lis maintenant la question entière à voix haute.');
    }

    card.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.hasAttribute('data-qwork-choice')) choose(button);
      else if (button.hasAttribute('data-qwork-check')) checkAnswer();
      else if (button.hasAttribute('data-qwork-next') && solved) {
        stopAudio();
        questionIndex++;
        renderQuestion();
        const first = card.querySelector('[data-qwork-choice], [data-qwork-replay]');
        if (first) first.focus({ preventScroll: true });
      } else if (button.hasAttribute('data-qwork-replay')) {
        stopAudio();
        questionIndex = 0;
        renderQuestion();
        const first = card.querySelector('[data-qwork-choice]');
        if (first) first.focus({ preventScroll: true });
      } else if (button.hasAttribute('data-qwork-audio') && solved) {
        const key = 'q-' + questions[questionIndex].id;
        if (hasAudio(key)) audio().play(key, () => {
          card.querySelector('.qwork-feedback').textContent = 'Cet enregistrement n’a pas pu être lu. Tu peux réessayer.';
        });
      }
    });
    renderQuestion();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}());
