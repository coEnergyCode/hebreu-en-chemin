(() => {
  'use strict';

  const data = window.HEBREU_INFOS_PRATIQUES;
  const grid = document.getElementById('infos-calendar-grid');
  const sessions = document.getElementById('infos-month-sessions');
  if (!data || !grid || !sessions || !Array.isArray(data.events)) return;

  const statusLabels = {
    regular: ['Créneau habituel', 'Créneau', 'H'],
    remote: ['Cours à distance', 'À distance', 'D'],
    in_person: ['Présentiel', 'Présentiel', 'P'],
    cancelled: ['Annulé', 'Annulé', '×'],
    closed: ['Pas de cours', 'Pas de cours', '–']
  };
  const weekdays = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const monthTitle = document.getElementById('infos-calendar-month');
  const summary = document.getElementById('infos-month-summary');
  const announcement = document.getElementById('infos-calendar-status');
  const controls = document.getElementById('infos-calendar-controls');
  const previous = document.getElementById('infos-previous-month');
  const next = document.getElementById('infos-next-month');
  const current = document.getElementById('infos-current-month');
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
  const timeLabel = value => value.replace(':', ' h ');
  const monthIndex = value => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1;
  const monthKey = index => `${String(Math.floor(index / 12)).padStart(4, '0')}-${String(index % 12 + 1).padStart(2, '0')}`;
  const atNoon = value => new Date(`${value}T12:00:00Z`);
  const monthFormatter = new Intl.DateTimeFormat('fr-FR', {month: 'long', year: 'numeric', timeZone: 'Europe/Paris'});
  const dateFormatter = new Intl.DateTimeFormat('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris'});
  const monthLabel = value => monthFormatter.format(atNoon(`${value}-01`));
  const dateLabel = value => dateFormatter.format(atNoon(value));
  const kindOf = event => ['regular', 'cancelled', 'closed'].includes(event.status) ? event.status : event.mode;
  const events = data.events.map((event, index) => ({...event, id: `infos-session-${event.date}-${event.time.replace(':', '')}-${index}`}));
  const firstMonth = monthIndex(data.calendar.start_month);
  const lastMonth = monthIndex(data.calendar.end_month);
  const parts = new Intl.DateTimeFormat('en-CA', {year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Europe/Paris'}).formatToParts(new Date());
  const todayPart = type => parts.find(part => part.type === type).value;
  const today = `${todayPart('year')}-${todayPart('month')}-${todayPart('day')}`;
  const actualMonth = monthIndex(today);
  let selectedMonth = Math.max(firstMonth, Math.min(lastMonth, actualMonth));

  function badge(kind) {
    const [label, , symbol] = statusLabels[kind];
    return `<span class="infos-badge infos-badge-${kind}"><span aria-hidden="true">${symbol}</span>${escape(label)}</span>`;
  }

  function describeMonth(entries) {
    const counts = {regular: 0, remote: 0, in_person: 0, cancelled: 0, closed: 0};
    const nouns = {
      regular: ['créneau habituel', 'créneaux habituels'],
      remote: ['cours à distance', 'cours à distance'],
      in_person: ['cours en présentiel', 'cours en présentiel'],
      cancelled: ['annulation', 'annulations'],
      closed: ['jour sans cours', 'jours sans cours']
    };
    entries.forEach(event => { counts[kindOf(event)] += 1; });
    return Object.entries(counts).filter(([, count]) => count).map(([kind, count]) => `${count} ${nouns[kind][count === 1 ? 0 : 1]}`).join(' · ') || 'Dates à préciser';
  }

  function calendarMarkup(month, entries) {
    const [year, number] = month.split('-').map(Number);
    const firstDay = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
    const totalCells = Math.ceil((firstDay + days) / 7) * 7;
    const byDate = new Map();
    entries.forEach(event => {
      if (!byDate.has(event.date)) byDate.set(event.date, []);
      byDate.get(event.date).push(event);
    });
    let cells = '';
    for (let slot = 0; slot < totalCells; slot += 1) {
      if (slot % 7 === 0) cells += '<tr>';
      const day = slot - firstDay + 1;
      if (day < 1 || day > days) {
        cells += '<td class="infos-day-outside"></td>';
      } else {
        const iso = `${month}-${String(day).padStart(2, '0')}`;
        const dayEvents = byDate.get(iso) || [];
        const isToday = iso === today;
        const links = dayEvents.map(event => {
          const kind = kindOf(event);
          const [label, shortLabel, symbol] = statusLabels[kind];
          const accessible = `${dateLabel(iso)}, ${timeLabel(event.time)}, heure de Paris : ${label}. ${event.title}. Voir le détail.`;
          return `<a class="infos-day-event infos-day-event-${kind}" href="#${event.id}" aria-label="${escape(accessible)}"><span class="infos-day-event-label"><span class="infos-day-symbol" aria-hidden="true">${symbol}</span><span class="infos-day-word" aria-hidden="true">${escape(shortLabel)}</span></span><span class="infos-day-hour" aria-hidden="true">${event.time}</span></a>`;
        }).join('');
        cells += `<td class="infos-day${isToday ? ' infos-day-today' : ''}${dayEvents.length ? ' infos-day-with-event' : ''}"><time class="infos-day-number" datetime="${iso}"${isToday ? ' aria-current="date"' : ''}>${day}${isToday ? '<span class="infos-sr-only">, aujourd’hui</span>' : ''}</time>${links}</td>`;
      }
      if (slot % 7 === 6) cells += '</tr>';
    }
    const headings = weekdays.map(name => `<th scope="col"><abbr title="${name}">${name.slice(0, 3)}.</abbr></th>`).join('');
    return `<table class="infos-calendar-table"><caption class="infos-sr-only">Calendrier de ${escape(monthLabel(month))}. Horaires en heure de Paris.</caption><thead><tr>${headings}</tr></thead><tbody>${cells}</tbody></table>`;
  }

  function sessionsMarkup(entries) {
    if (!entries.length) return '<p class="infos-month-empty">Les dates de ce mois seront précisées.</p>';
    const cards = entries.map(event => {
      const kind = kindOf(event);
      const place = kind === 'in_person' ? `<p class="infos-session-place">${escape(data.location.name)}</p>` : '';
      const note = event.note ? `<p class="infos-session-note">${escape(event.note)}</p>` : '';
      return `<li><article class="infos-session infos-session-${kind}" id="${event.id}" tabindex="-1"><div class="infos-session-heading"><h4><time datetime="${event.date}">${escape(dateLabel(event.date))}</time></h4>${badge(kind)}</div><p class="infos-session-title">${escape(event.title)}</p><p class="infos-session-time"><time datetime="${event.time}">${escape(timeLabel(event.time))}</time> <span>· heure de Paris</span></p>${place}${note}</article></li>`;
    }).join('');
    return `<ul class="infos-session-list">${cards}</ul>`;
  }

  function render(announce = false) {
    const month = monthKey(selectedMonth);
    const entries = events.filter(event => event.date.startsWith(month));
    const label = monthLabel(month);
    const details = describeMonth(entries);
    monthTitle.textContent = label;
    summary.textContent = details;
    grid.innerHTML = calendarMarkup(month, entries);
    sessions.innerHTML = sessionsMarkup(entries);
    previous.disabled = selectedMonth <= firstMonth;
    next.disabled = selectedMonth >= lastMonth;
    current.disabled = actualMonth < firstMonth || actualMonth > lastMonth || selectedMonth === actualMonth;
    if (announce) announcement.textContent = `${label}. ${details}.`;
  }

  function showLinkedSession() {
    const target = events.find(event => `#${event.id}` === window.location.hash);
    if (!target) return;
    const targetMonth = monthIndex(target.date);
    if (selectedMonth !== targetMonth) {
      selectedMonth = targetMonth;
      render(true);
    }
    document.getElementById(target.id)?.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }

  previous.addEventListener('click', () => {
    if (selectedMonth > firstMonth) { selectedMonth -= 1; render(true); }
  });
  next.addEventListener('click', () => {
    if (selectedMonth < lastMonth) { selectedMonth += 1; render(true); }
  });
  current.addEventListener('click', () => {
    if (actualMonth >= firstMonth && actualMonth <= lastMonth) { selectedMonth = actualMonth; render(true); }
  });
  render();
  controls.hidden = false;
  showLinkedSession();
  window.addEventListener('hashchange', showLinkedSession);
})();
