/*
 * Home page search box. The matching and ranking live in js/search.js;
 * this file only reads the box and draws the results.
 */
(function () {
  const S       = window.SeriesSearch;
  const data    = S.prepare(SEARCH_INDEX);
  const input   = document.getElementById('search-input');
  const grid    = document.getElementById('results-grid');
  const meta    = document.getElementById('results-meta');
  const countEl = document.getElementById('results-count');
  const noRes   = document.getElementById('no-results');
  const emptyEl = document.getElementById('empty-state');

  const MAX_SHOWN = 60;

  function runSearch(raw) {
    const { query, results } = S.search(data, raw);

    if (!query.terms.length) {
      grid.innerHTML = '';
      meta.style.display = 'none';
      noRes.style.display = 'none';
      emptyEl.style.display = '';
      return;
    }

    emptyEl.style.display = 'none';
    countEl.textContent = results.length === 1 ? '1 series found' : `${results.length} series found`;
    meta.style.display  = results.length ? 'flex' : 'none';
    noRes.style.display = results.length ? 'none' : 'block';

    grid.innerHTML = results.slice(0, MAX_SHOWN).map(({ item, entry }) => {
      const books = S.matchingBooks(entry, query, 4);
      return `
      <a class="result-card" href="${S.escHtml(item.file)}">
        <div class="result-card-title">${S.highlight(entry.title, query)}</div>
        ${item.author ? `<div class="result-card-author">${S.highlight(entry.author, query)}</div>` : ''}
        ${books.length
          ? `<div class="result-card-books">${books.map(b => S.highlight(b, query)).join(' &middot; ')}</div>`
          : ''}
      </a>`;
    }).join('');
  }

  input.addEventListener('input', e => runSearch(e.target.value));
}());
