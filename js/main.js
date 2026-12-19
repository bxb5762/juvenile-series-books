(function () {
  const idx     = SEARCH_INDEX;
  const input   = document.getElementById('search-input');
  const grid    = document.getElementById('results-grid');
  const meta    = document.getElementById('results-meta');
  const countEl = document.getElementById('results-count');
  const noRes   = document.getElementById('no-results');
  const emptyEl = document.getElementById('empty-state');

  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function highlight(text, terms) {
    let out = escHtml(text);
    terms.forEach(t => {
      if (!t) return;
      const re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function runSearch(raw) {
    const q = raw.trim().toLowerCase();

    if (!q) {
      grid.innerHTML = '';
      meta.style.display = 'none';
      noRes.style.display = 'none';
      emptyEl.style.display = '';
      return;
    }

    emptyEl.style.display = 'none';

    const terms = q.split(/\s+/);

    const scored = idx.map(item => {
      const blob = [
        item.title, item.author, item.notes,
        item.books.join(' '), item.publishers.join(' ')
      ].join(' ').toLowerCase();

      const matches = terms.filter(t => blob.includes(t));
      if (matches.length < terms.length) return null;

      let score = 0;
      if (item.title.toLowerCase().includes(q))  score += 10;
      if (item.author.toLowerCase().includes(q)) score += 5;
      score += matches.length;

      const matchingBooks = item.books
        .filter(b => terms.some(t => b.toLowerCase().includes(t)))
        .slice(0, 4);

      return { item, score, matchingBooks };
    }).filter(Boolean).sort((a, b) => b.score - a.score);

    countEl.textContent = scored.length === 1 ? '1 series found' : `${scored.length} series found`;
    meta.style.display = scored.length ? 'flex' : 'none';
    noRes.style.display  = scored.length ? 'none' : 'block';

    grid.innerHTML = scored.slice(0, 60).map(({ item, matchingBooks }) => `
      <a class="result-card" href="${escHtml(item.file)}">
        <div class="result-card-title">${highlight(item.title, terms)}</div>
        ${item.author ? `<div class="result-card-author">${highlight(item.author, terms)}</div>` : ''}
        ${matchingBooks.length
          ? `<div class="result-card-books">${matchingBooks.map(b => highlight(b, terms)).join(' &middot; ')}</div>`
          : ''}
      </a>`
    ).join('');
  }

  input.addEventListener('input', e => runSearch(e.target.value));
}());
