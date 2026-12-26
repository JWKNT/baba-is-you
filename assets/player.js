(() => {
  'use strict';

  const video = document.querySelector('#video');
  const status = document.querySelector('#player-status');
  const player = document.querySelector('#player');
  const rows = [...document.querySelectorAll('[data-level]')];
  const notes = document.querySelector('#level-notes');
  const panels = notes ? [...notes.querySelectorAll('[data-notes-id]')] : [];
  const navigation = document.querySelector('#clip-navigation');
  const previous = document.querySelector('#previous-clip');
  const next = document.querySelector('#next-clip');
  let selected = null;

  function labelButton(button, row, direction) {
    button.disabled = !row;
    button.title = row ? row.dataset.title : '';
    button.setAttribute('aria-label', direction + ' recording' + (row ? ', ' + row.dataset.title : ''));
  }

  function select(row, announce = false) {
    if (row) window.BabaWorldBrowser?.reveal(row);
    if (!row || row === selected) return;
    selected = row;
    const index = rows.indexOf(row);
    labelButton(previous, rows[index - 1], 'Previous');
    labelButton(next, rows[index + 1], 'Next');
    if (notes) notes.dataset.enhanced = 'true';
    for (const panel of panels) {
      panel.hidden = panel.dataset.notesId !== row.dataset.level;
      panel.open = !panel.hidden;
    }
    video.pause();

    const link = row.querySelector('[data-watch]');
    const number = String(row.dataset.number ?? row.dataset.level.slice(6)).padStart(2, '0');
    const label = row.dataset.label || `Level ${number}`;
    video.poster = row.dataset.poster;
    video.src = link.getAttribute('href');
    video.load();
    document.querySelector('#playing-title').textContent = row.dataset.title;
    document.querySelector('#playing-number').textContent = label;
    document.querySelector('#playing-duration').textContent = row.querySelector('.duration').textContent;

    for (const item of rows) {
      const watch = item.querySelector('[data-watch]');
      if (item === row) watch.setAttribute('aria-current', 'true');
      else watch.removeAttribute('aria-current');
    }

    status.className = 'sr-only';
    const spokenLabel = label.replace(/^(Level|Secret hunt) /, part => part.toLowerCase());
    status.textContent = announce ? `Selected ${spokenLabel}: ${row.dataset.title}.` : '';
    const title = row.dataset.title === 'Baba Is You' ? label : row.dataset.title;
    document.title = `${title} — Baba Is You · jehlp.net`;
  }

  function choose(row) {
    select(row, true);
    const hash = `#${row.dataset.level}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }

  for (const [button, offset] of [[previous, -1], [next, 1]]) {
    button.addEventListener('click', () => {
      const row = rows[rows.indexOf(selected) + offset];
      if (!row) return;
      choose(row);
      if (button.disabled) (button === next ? previous : next).focus({preventScroll: true});
    });
  }
  navigation.hidden = rows.length < 2;

  for (const row of rows) {
    row.querySelector('[data-watch]').addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(row);
      player.focus({preventScroll: true});
      player.scrollIntoView({block: 'nearest', behavior: 'instant'});
    });
  }

  function fromHash() {
    const row = rows.find(item => `#${item.dataset.level}` === location.hash);
    if (row) select(row);
    else if (!selected || !location.hash) select(rows[0]);
  }

  window.addEventListener('popstate', fromHash);
  window.addEventListener('hashchange', fromHash);
  fromHash();

  video.addEventListener('error', () => {
    status.className = '';
    status.textContent = 'This clip could not be loaded. Reload the page or choose another recording.';
  });

})();
