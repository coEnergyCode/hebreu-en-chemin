(function () {
  'use strict';

  function start() {
    const host = document.getElementById('existenceLesson');
    const data = window.LESSON && window.LESSON.existence;
    const ui = window.CourseUI;
    if (!host || !data || !ui || host.dataset.ready === 'true') return;
    const people = Array.isArray(data.people) ? data.people : [];
    const objects = Array.isArray(data.objects) ? data.objects : [];
    if (!people.length || !objects.length) return;
    host.dataset.ready = 'true';
    host.className = 'ex-lesson';

    const escape = ui.escapeHTML;
    const plain = value => String(value || '').replace(/<[^>]*>/g, '');
    const verbs = new Map(ui.verbs.map(verb => [verb.id, verb]));
    const examples = Array.isArray(data.examples) ? data.examples : [];
    const questions = Array.isArray(data.quiz) ? data.quiz : [];
    const state = {
      exists: true,
      object: Math.max(0, objects.findIndex(object => object.id === 'bicycle')),
      person: Math.max(0, people.findIndex(person => person.id === 'elise')),
      hasPerson: false
    };

    function audioButton(key, label, text) {
      const available = Boolean(window.CourseAudio && window.CourseAudio.has(key));
      return '<button type="button" class="ex-audio" data-ex-audio="' + escape(key) +
        '" aria-label="' + escape('Écouter ' + label + ', voix de Michaël') + '"' +
        (available ? '' : ' disabled') + '>' + (ui.SPEAKER || '') + '<span>' +
        escape(text || 'Écouter ' + label) + '</span></button>';
    }

    function stopAudio() {
      if (window.CourseAudio) window.CourseAudio.stop();
    }

    const choiceAudioKeys = new Map([['יש', 'x-yesh'], ['אין', 'x-ein']]);
    people.forEach(person => choiceAudioKeys.set('ל' + person.he, 'x-le-' + person.id));

    function prefixedName(person) {
      return '<span class="ex-prefixed" lang="he" dir="rtl" aria-label="' + escape('ל' + person.he) +
        '"><span class="ex-lamed">ל</span>' + escape(person.he) + '</span>';
    }

    function hebrewText(value) {
      return String(value || '').split(/(\s+)/).map(token => {
        const match = /^([?.!,;:«»…]*)([\u05d0-\u05ea]+)([?.!,;:«»…]*)$/.exec(token);
        if (!match) return escape(token);
        const person = people.find(item => 'ל' + item.he === match[2]);
        const word = person ? prefixedName(person)
          : match[2] === 'יש' || match[2] === 'אין'
            ? '<strong class="ex-existence-word">' + escape(match[2]) + '</strong>'
            : escape(match[2]);
        return escape(match[1]) + word + escape(match[3]);
      }).join('');
    }

    function lineVerb(line) {
      if (!line.verb) return null;
      const verb = verbs.get(line.verb.id);
      const form = Number(line.verb.form);
      return verb && Number.isInteger(form) && form >= 0 && form < 4 ? { verb, form } : null;
    }

    function sentenceHTML(line) {
      const context = lineVerb(line);
      if (!context) return hebrewText(line.he);
      const word = context.verb.forms[context.form];
      const index = String(line.he).indexOf(word);
      if (index < 0) return hebrewText(line.he);
      return hebrewText(line.he.slice(0, index)) + ui.renderWord(context.verb, context.form) +
        hebrewText(line.he.slice(index + word.length));
    }

    function phoneticHTML(line) {
      const context = lineVerb(line);
      if (!context) return escape(line.phon || '');
      const markup = ui.renderPhon(context.verb, context.form);
      const word = plain(markup);
      const phonetic = String(line.phon || '');
      const index = phonetic.toLocaleLowerCase('fr').indexOf(word.toLocaleLowerCase('fr'));
      if (index < 0) return escape(phonetic);
      return escape(phonetic.slice(0, index)) + markup + escape(phonetic.slice(index + word.length));
    }

    const drawings = {
      bicycle: '<circle cx="39" cy="79" r="26"/><circle cx="121" cy="79" r="26"/><path d="M39 79l25-43 26 43H39l49-35 33 35M58 31h20M88 44l-5-17h20"/>',
      telephone: '<rect x="50" y="9" width="60" height="104" rx="13"/><path d="M72 21h16M70 100h20"/><rect x="59" y="33" width="42" height="52" rx="4"/>',
      phone: '<rect x="50" y="9" width="60" height="104" rx="13"/><path d="M72 21h16M70 100h20"/><rect x="59" y="33" width="42" height="52" rx="4"/>',
      house: '<path d="M18 62l62-47 62 47M32 55v53h96V55M67 108V75h26v33"/><rect x="44" y="64" width="15" height="17" rx="2"/><rect x="102" y="64" width="15" height="17" rx="2"/>',
      radio: '<rect x="22" y="44" width="116" height="65" rx="11"/><circle cx="57" cy="77" r="21"/><path d="M108 44l25-30M92 66h30M92 76h22"/><circle cx="103" cy="93" r="5"/><circle cx="121" cy="93" r="5"/>'
    };

    function drawing(object) {
      const shape = drawings[object.id];
      return shape ? '<svg class="ex-object-drawing" viewBox="0 0 160 122" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + '</svg>'
        : '<span class="ex-object-fallback he" lang="he" dir="rtl">' + escape(object.he) + '</span>';
    }

    host.innerHTML = '<header class="ex-heading"><p class="ex-eyebrow">Pour terminer le cours</p>' +
      '<h2>Il y a. Il n’y a pas.</h2><p>Un objet existe. Puis on précise pour qui.</p></header>' +
      '<div class="ex-definitions"><article class="ex-definition"><span class="ex-definition-he he" lang="he" dir="rtl">יש</span>' +
      '<span class="ex-definition-phon">yésh</span><h3>Il y a</h3><p>On affirme une présence, une existence.</p>' + audioButton('x-yesh', 'yésh') + '</article>' +
      '<article class="ex-definition"><span class="ex-definition-he he" lang="he" dir="rtl">אין</span>' +
      '<span class="ex-definition-phon">èn</span><h3>Il n’y a pas</h3><p>Le <strong>n</strong> s’entend : on ne prononce pas le « en » nasal du français.</p>' + audioButton('x-ein', 'èn') + '</article></div>' +
      '<section class="ex-workshop" aria-labelledby="ex-workshop-title"><div class="ex-section-heading"><h3 id="ex-workshop-title">Fais exister la phrase.</h3>' +
      '<p>Choisis un objet, fais-le apparaître ou disparaître, puis ajoute une personne.</p></div>' +
      '<div class="ex-simulator"><div class="ex-controls"><span class="ex-control-label" id="ex-polarity-label">L’existence</span>' +
      '<div class="ex-polarity" role="group" aria-labelledby="ex-polarity-label">' +
      '<button class="ex-polarity-button" type="button" data-ex-polarity="yes" aria-pressed="true" aria-label="יש, il y a"><span class="he" lang="he" dir="rtl">יש</span><span>yésh</span></button>' +
      '<button class="ex-polarity-button" type="button" data-ex-polarity="no" aria-pressed="false" aria-label="אין, il n’y a pas"><span class="he" lang="he" dir="rtl">אין</span><span>èn</span></button></div>' +
      '<label class="ex-control-label" for="ex-object-select">Quel objet ?</label><div class="ex-select-wrap"><select id="ex-object-select">' +
      objects.map((object, index) => '<option value="' + index + '">' + escape(object.fr) + ' · ' + escape(object.he) + '</option>').join('') +
      '</select></div><button class="ex-person-toggle" type="button" aria-controls="ex-person-picker" aria-expanded="false">Ajouter une personne</button>' +
      '<div class="ex-people" id="ex-person-picker" role="group" aria-label="Pour qui ?" hidden>' +
      people.map((person, index) => '<button class="ex-person" type="button" data-ex-person="' + index + '" aria-pressed="' + (index === state.person) + '"><span>' + escape(person.fr) + '</span><span class="he" lang="he" dir="rtl">' + escape(person.he) + '</span></button>').join('') +
      '</div><p class="ex-controls-note">Ici, <span class="he" lang="he">יש</span> et <span class="he" lang="he">אין</span> ne changent pas avec l’objet ou la personne.</p></div>' +
      '<div class="ex-stage"><div class="ex-scene" aria-hidden="true"><div class="ex-object-illustration"></div><div class="ex-empty-scene" hidden><span>Il n’y en a pas.</span></div><span class="ex-person-badge" hidden></span></div>' +
      '<div class="ex-live-sentence" aria-live="polite" aria-atomic="true"><div class="ex-sentence he" lang="he" dir="rtl"></div><div class="ex-sentence-phon"></div><p class="ex-literal"></p></div><div class="ex-phrase-audio ex-literal-audio"></div>' +
      '<div class="ex-natural-order" hidden><p class="ex-order-caption">Un ordre courant pour dire « avoir »</p><div class="ex-common-sentence he" lang="he" dir="rtl"></div><div class="ex-common-phon"></div><p class="ex-natural-fr"></p><div class="ex-phrase-audio ex-common-audio"></div></div></div></div>' +
      '<div class="ex-meaning-note"><span class="ex-note-lamed he" lang="he" dir="rtl">ל</span><div><h4>Relier la chose à la personne</h4>' +
      '<p>Les mots de cette construction, <span class="he" lang="he" dir="rtl">יש / אין</span> et <span class="he ex-lamed" lang="he" dir="rtl">ל</span>, disent littéralement l’existence et le lien « à / pour » : ils ne comportent pas de verbe « posséder ». On exprime ainsi « avoir » en disant que <strong>quelque chose existe pour quelqu’un</strong> : « il y a un vélo pour Élise ».</p>' +
      '<div class="ex-meaning-example"><span class="he" lang="he" dir="rtl">יש אופניים לאליז</span><span class="ex-phon phonetic">yésh ofanayim lé-Élise</span>' +
      audioButton('x-sim-yes-bicycle-elise-literal', 'יש אופניים לאליז', 'Écouter la phrase') + '</div>' +
      '<p class="ex-meaning-reflection">Cette construction nous invite à voir la chose comme <strong>mise à disposition, destinée à l’usage de quelqu’un</strong>. Une belle manière de penser notre lien aux choses à partir de leur existence et de leur usage plutôt que par leur possession.</p></div></div>' +
      '<div class="ex-name-audio-grid" aria-label="Écouter les prénoms avec et sans la lettre ל">' +
      people.map(person => '<div class="ex-name-audio"><div><span class="he" lang="he" dir="rtl">' + escape(person.he) + '</span>' + audioButton('x-' + person.id, person.fr, person.fr) + '</div>' +
        '<div>' + prefixedName(person) + audioButton('x-le-' + person.id, 'pour ' + person.fr, 'Pour ' + person.fr) + '</div></div>').join('') + '</div></section>' +
      '<section class="ex-examples" aria-labelledby="ex-examples-title"><div class="ex-section-heading"><h3 id="ex-examples-title">Chloé et Élise font vivre les mots.</h3>' +
      '<p>Écoute et lis ces petites scènes inventées, puis révèle leur traduction.</p></div><div class="ex-example-grid"></div></section>' +
      (questions.length ? '<section class="ex-quiz" aria-labelledby="ex-quiz-title"><div class="ex-section-heading ex-quiz-heading"><div><h3 id="ex-quiz-title">À toi de compléter.</h3><p>Écoute les propositions, puis choisis celle qui correspond à la situation.</p></div><span class="ex-quiz-count"></span></div><progress class="ex-progress" value="0" max="' + questions.length + '" aria-label="Progression dans les questions"></progress><div class="ex-quiz-card"></div></section>' : '') +
      '<aside class="ex-recording-note"><p>Écoute les mots et les phrases avec la voix de Michaël, puis redis-les à ton tour.</p></aside>' +
      (data.historyHTML ? '<section class="ex-history" aria-label="Pour finir : ex nihilo et יש מאין">' + data.historyHTML + '</section>' : '') +
      '<p class="toast ex-audio-feedback" role="status" hidden></p>';

    const readingNote = host.querySelector('.ex-history-reading[aria-label="Èn et a-yin : deux lectures"]');
    if (readingNote) readingNote.insertAdjacentHTML('beforeend', '<div class="ex-audio-pair">' +
      audioButton('x-ein', 'èn') + audioButton('x-ayin', 'a-yin') + '</div>' +
      '<div class="ex-reading-example"><span class="he" lang="he" dir="rtl">אין אופניים</span><span class="ex-phon phonetic sound-required">èn ofanayim</span>' +
      audioButton('x-sim-no-bicycle-none-literal', 'אין אופניים', 'Écouter la phrase') + '</div>');
    const finalExpression = host.querySelector('.ex-history-card h3[lang="he"]');
    if (finalExpression) finalExpression.closest('.ex-history-card').insertAdjacentHTML('beforeend',
      audioButton('x-yesh-meayin', 'yésh mé-a-yin', 'Écouter l’expression'));
    const audioFeedback = host.querySelector('.ex-audio-feedback');
    let feedbackTimer;
    host.addEventListener('click', event => {
      const button = event.target.closest('[data-ex-audio]');
      if (!button || button.disabled || !window.CourseAudio) return;
      clearTimeout(feedbackTimer);
      audioFeedback.hidden = true;
      window.CourseAudio.play(button.dataset.exAudio, () => {
        audioFeedback.textContent = 'Cet enregistrement n’a pas pu être lu. Tu peux réessayer.';
        audioFeedback.hidden = false;
        feedbackTimer = setTimeout(() => { audioFeedback.hidden = true; }, 5000);
      });
    });

    const objectSelect = host.querySelector('#ex-object-select');
    objectSelect.value = String(state.object);
    const personToggle = host.querySelector('.ex-person-toggle');
    const personPicker = host.querySelector('.ex-people');
    const stage = host.querySelector('.ex-stage');

    function renderSimulator() {
      const object = objects[state.object];
      const person = people[state.person];
      const existence = state.exists ? 'יש' : 'אין';
      const sound = state.exists ? 'yésh' : 'èn';
      const before = state.exists ? 'Il y a ' + object.fr : 'Il n’y a pas ' + object.frNegative;
      const prefixPhon = person.prefixPhon || 'lé-' + person.phon;
      const literalSentence = existence + ' ' + object.he + (state.hasPerson ? ' ל' + person.he : '');
      const commonSentence = existence + ' ל' + person.he + ' ' + object.he;
      const audioKeyBase = 'x-sim-' + (state.exists ? 'yes' : 'no') + '-' + object.id + '-' + (state.hasPerson ? person.id : 'none');
      host.querySelectorAll('[data-ex-polarity]').forEach(button => button.setAttribute('aria-pressed', String((button.dataset.exPolarity === 'yes') === state.exists)));
      host.querySelectorAll('[data-ex-person]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.exPerson) === state.person)));
      personPicker.hidden = !state.hasPerson;
      personToggle.textContent = state.hasPerson ? 'Retirer la personne' : 'Ajouter une personne';
      personToggle.setAttribute('aria-expanded', String(state.hasPerson));
      const illustration = host.querySelector('.ex-object-illustration');
      illustration.innerHTML = drawing(object);
      illustration.hidden = !state.exists;
      host.querySelector('.ex-empty-scene').hidden = state.exists;
      const badge = host.querySelector('.ex-person-badge');
      badge.hidden = !state.hasPerson;
      badge.textContent = state.hasPerson ? 'Pour ' + person.fr : '';
      stage.classList.toggle('ex-stage-absent', !state.exists);
      host.querySelector('.ex-sentence').innerHTML = '<strong>' + existence + '</strong> <span>' + escape(object.he) + '</span>' + (state.hasPerson ? ' ' + prefixedName(person) : '');
      host.querySelector('.ex-sentence-phon').textContent = [sound, object.phon, state.hasPerson ? prefixPhon : ''].filter(Boolean).join(' · ');
      host.querySelector('.ex-literal').textContent = before + (state.hasPerson ? ' pour ' + person.fr : '') + '.';
      host.querySelector('.ex-literal-audio').innerHTML = audioButton(audioKeyBase + '-literal', literalSentence, 'Écouter la phrase');
      host.querySelector('.ex-natural-order').hidden = !state.hasPerson;
      host.querySelector('.ex-common-sentence').innerHTML = '<strong>' + existence + '</strong> ' + prefixedName(person) + ' ' + escape(object.he);
      host.querySelector('.ex-common-phon').textContent = [sound, prefixPhon, object.phon].join(' · ');
      host.querySelector('.ex-natural-fr').textContent = person.fr + (state.exists ? ' a ' + object.fr : ' n’a pas ' + object.frNegative) + '.';
      host.querySelector('.ex-common-audio').innerHTML = state.hasPerson
        ? audioButton(audioKeyBase + '-common', commonSentence, 'Écouter la phrase') : '';
    }

    host.querySelector('.ex-polarity').addEventListener('click', event => {
      const button = event.target.closest('[data-ex-polarity]');
      if (!button) return;
      stopAudio();
      state.exists = button.dataset.exPolarity === 'yes';
      renderSimulator();
    });
    objectSelect.addEventListener('change', () => {
      stopAudio();
      state.object = Number(objectSelect.value);
      renderSimulator();
    });
    personToggle.addEventListener('click', () => {
      stopAudio();
      state.hasPerson = !state.hasPerson;
      renderSimulator();
    });
    personPicker.addEventListener('click', event => {
      const button = event.target.closest('[data-ex-person]');
      if (!button) return;
      stopAudio();
      state.person = Number(button.dataset.exPerson);
      renderSimulator();
    });
    renderSimulator();

    host.querySelector('.ex-example-grid').innerHTML = examples.map((example, index) => {
      const lines = Array.isArray(example.lines) ? example.lines : [];
      const context = lines.map(lineVerb).find(Boolean);
      return '<article class="ex-example' + (context ? ' ex-family-' + context.verb.family : '') + '"><h4>' + escape(example.title || 'Une petite scène') + '</h4>' +
        lines.map((line, lineIndex) => {
          const item = lineVerb(line);
          const required = item && item.verb.family === 'a' && item.form < 2;
          return '<div class="ex-example-line"><div class="ex-example-he he" lang="he" dir="rtl">' + sentenceHTML(line) + '</div>' +
            '<div class="ex-phon phonetic' + (required ? ' sound-required' : '') + '">' + phoneticHTML(line) + '</div>' +
            '<div class="ex-phrase-audio">' + audioButton('x-scene-' + example.id + '-' + lineIndex, line.he, 'Écouter la phrase') + '</div></div>';
        }).join('') +
        '<details class="ex-translation" id="ex-translation-' + index + '"><summary>Voir la traduction</summary><div>' +
        lines.map(line => '<p>' + escape(line.fr || '') + '</p>').join('') + '</div></details></article>';
    }).join('');
    host.querySelectorAll('.ex-translation').forEach(details => details.addEventListener('toggle', () => {
      details.querySelector('summary').textContent = details.open ? 'Masquer la traduction' : 'Voir la traduction';
    }));

    if (!questions.length) return;
    const quizCard = host.querySelector('.ex-quiz-card');
    const quizCount = host.querySelector('.ex-quiz-count');
    const quizProgress = host.querySelector('.ex-progress');
    let questionIndex = 0;
    let score = 0;
    let solved = false;
    let tried = false;
    let wrong = new Set();

    function answerIndex(question) {
      if (Number.isInteger(question.answer)) return question.answer;
      return question.choices.findIndex(choice => choice.he === question.answer || choice.id === question.answer);
    }

    function renderQuiz(moveFocus) {
      if (moveFocus) stopAudio();
      const question = questions[questionIndex];
      const before = String(question.heBefore || '').trim();
      const after = String(question.heAfter || '').trim();
      solved = false;
      tried = false;
      wrong = new Set();
      quizCount.textContent = 'Question ' + (questionIndex + 1) + ' sur ' + questions.length;
      quizProgress.value = questionIndex;
      quizCard.innerHTML = '<h4 class="ex-quiz-prompt" tabindex="-1">' + escape(question.prompt) + '</h4>' +
        '<div class="ex-question-he he" lang="he" dir="rtl">' + hebrewText(before) + (before ? ' ' : '') +
        '<span class="ex-question-gap" aria-label="Élément à trouver">…</span>' + (/^[\u05d0-\u05ea]/.test(after) ? ' ' : '') + hebrewText(after) + '</div>' +
        '<div class="ex-quiz-choices" role="group" aria-label="Propositions">' + question.choices.map((choice, index) => {
          const key = choiceAudioKeys.get(choice.he);
          return '<div class="ex-choice-option"><button class="ex-quiz-choice" type="button" data-ex-answer="' + index + '" aria-pressed="false"><span class="he" lang="he" dir="rtl">' +
            hebrewText(choice.he) + '</span><span class="ex-option-phon">' + escape(choice.phon || '') + '</span></button>' +
            (key ? audioButton(key, choice.he, 'Écouter') : '') + '</div>';
        }).join('') + '</div>' +
        '<p class="ex-quiz-feedback" role="status">Choisis une proposition.</p><div class="ex-quiz-answer-audio" hidden></div><div class="ex-quiz-actions"><button class="ex-next" type="button" data-ex-next hidden>' +
        (questionIndex === questions.length - 1 ? 'Voir mon bilan' : 'Question suivante') + '</button></div>';
      if (moveFocus) quizCard.querySelector('.ex-quiz-prompt').focus({ preventScroll: true });
    }

    function checkAnswer(index) {
      if (solved) return;
      const question = questions[questionIndex];
      const correct = answerIndex(question);
      const button = quizCard.querySelector('[data-ex-answer="' + index + '"]');
      if (!button || wrong.has(index)) return;
      stopAudio();
      const feedback = quizCard.querySelector('.ex-quiz-feedback');
      if (index !== correct) {
        tried = true;
        wrong.add(index);
        button.classList.add('ex-answer-wrong');
        button.disabled = true;
        button.setAttribute('aria-pressed', 'true');
        feedback.className = 'ex-quiz-feedback ex-feedback-try';
        feedback.textContent = 'Essaie encore. Relis la situation, puis choisis une autre proposition.';
        return;
      }
      solved = true;
      if (!tried) score++;
      quizProgress.value = questionIndex + 1;
      button.classList.add('ex-answer-correct');
      button.setAttribute('aria-pressed', 'true');
      quizCard.querySelectorAll('[data-ex-answer]').forEach(item => { item.disabled = true; });
      const gap = quizCard.querySelector('.ex-question-gap');
      gap.innerHTML = hebrewText(question.choices[index].he);
      gap.classList.add('ex-question-filled');
      gap.removeAttribute('aria-label');
      feedback.className = 'ex-quiz-feedback ex-feedback-correct';
      feedback.textContent = 'Oui. ' + (question.explanation || 'C’est la bonne proposition.');
      const completeSentence = [question.heBefore, question.choices[index].he, question.heAfter]
        .filter(Boolean).map(part => String(part).trim()).join(' ').replace(/\s+([?.!,;:])/g, '$1');
      const answerAudio = quizCard.querySelector('.ex-quiz-answer-audio');
      answerAudio.innerHTML = audioButton('x-quiz-' + question.id, completeSentence, 'Écouter la phrase complète');
      answerAudio.hidden = false;
      quizCard.querySelector('[data-ex-next]').hidden = false;
    }

    function finishQuiz() {
      stopAudio();
      quizCount.textContent = questions.length + ' questions parcourues';
      quizProgress.value = questions.length;
      quizCard.innerHTML = '<div class="ex-quiz-finish"><p class="ex-result-score">' + score + '<span> / ' + questions.length + '</span></p>' +
        '<h4 tabindex="-1">Tu relies maintenant une chose à une personne.</h4><p>' + score + ' ' + (score === 1 ? 'réponse juste' : 'réponses justes') +
        ' du premier coup. Les reprises font aussi partie de l’apprentissage.</p><p><span class="he" lang="he">יש</span> pour affirmer l’existence, <span class="he" lang="he">אין</span> pour la nier, <span class="he ex-lamed" lang="he">ל</span> pour préciser pour qui.</p>' +
        '<button class="ex-restart" type="button" data-ex-restart>Rejouer les questions</button></div>';
      quizCard.querySelector('h4').focus({ preventScroll: true });
    }

    quizCard.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.hasAttribute('data-ex-audio')) return;
      if (button.hasAttribute('data-ex-answer')) checkAnswer(Number(button.dataset.exAnswer));
      else if (button.hasAttribute('data-ex-next') && solved) {
        if (questionIndex === questions.length - 1) finishQuiz();
        else { questionIndex++; renderQuiz(true); }
      } else if (button.hasAttribute('data-ex-restart')) {
        questionIndex = 0;
        score = 0;
        renderQuiz(true);
      }
    });
    renderQuiz();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}());
