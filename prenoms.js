(() => {
  'use strict';
  const key = 'hebreu-en-chemin-at01-v1';
  const form = document.getElementById('research-form');
  const fields = [...document.querySelectorAll('[data-note]')];
  const checks = [...document.querySelectorAll('[data-check]')];
  const status = document.getElementById('draft-status');
  const download = document.getElementById('download-notes');
  if (!form || !status || !download) return;
  let restored = false;
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object') {
      fields.forEach(field => {
        if (typeof saved.notes?.[field.id] === 'string') field.value = saved.notes[field.id];
      });
      checks.forEach(check => { check.checked = saved.checks?.[check.id] === true; });
      restored = fields.some(field => field.value.trim()) || checks.some(check => check.checked);
    }
  } catch (_) { storageAvailable = false; }
  const data = () => ({
    notes: Object.fromEntries(fields.map(field => [field.id, field.value])),
    checks: Object.fromEntries(checks.map(check => [check.id, check.checked]))
  });
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(data()));
      storageAvailable = true;
      status.textContent = 'Brouillon conservé dans ce navigateur. Téléchargez vos notes pour les garder ou changer d’appareil.';
    } catch (_) {
      storageAvailable = false;
      status.textContent = 'La sauvegarde locale est indisponible. Téléchargez vos notes avant de fermer cette page.';
    }
  }
  status.textContent = storageAvailable
    ? (restored ? 'Votre brouillon a été retrouvé dans ce navigateur.' : 'Votre brouillon sera conservé dans ce navigateur. Vous pouvez aussi télécharger vos notes.')
    : 'La sauvegarde locale est indisponible. Téléchargez vos notes avant de fermer cette page.';
  form.addEventListener('submit', event => event.preventDefault());
  fields.forEach(field => field.addEventListener('input', save));
  checks.forEach(check => check.addEventListener('change', save));
  download.hidden = false;
  download.addEventListener('click', () => {
    const lines = ['L’HISTOIRE DE MON PRÉNOM', 'AT-01 · Pratiquer · Hébreu en chemin', ''];
    fields.forEach(field => {
      const label = document.querySelector(`label[for="${field.id}"]`);
      lines.push(label?.textContent.trim() || field.id, field.value.trim() || '(à compléter)', '');
    });
    lines.push('MES REPÈRES');
    checks.forEach(check => lines.push(`${check.checked ? '[x]' : '[ ]'} ${check.parentElement.textContent.trim()}`));
    const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], {type: 'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Histoire_de_mon_prenom_notes.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
