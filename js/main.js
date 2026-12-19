/*
 * Home page search box. The matching and ranking live in js/search.js;
 * this file only reads the box and draws the results.
 */
(function () {
  const S        = window.SeriesSearch;
  const data     = S.prepare(SEARCH_INDEX);
  const input    = document.getElementById('search-input');
  const grid     = document.getElementById('results-grid');
  const meta     = document.getElementById('results-meta');
  const countEl  = document.getElementById('results-count');
  const noRes    = document.getElementById('no-results');
  const emptyEl  = document.getElementById('empty-state');
  const moreWrap = document.getElementById('show-more-wrap');
  const moreBtn  = document.getElementById('show-more');

  const BATCH = 60;   // results drawn at a time; "Show more" adds another batch

  // Labels for data-series-type values (see docs/series-tags.md).
  const TYPE_LABELS = {
    'boys-series':   'Boys',
    'girls-series':  'Girls',
    'mixed-series':  'Boys & Girls',
    'family-series': 'Family'
  };

  let current = { query: null, results: [] };
  let shown = 0;

  function tagsHtml(item) {
    const tags = [];
    if (TYPE_LABELS[item.type]) {
      tags.push(`<span class="tag tag-type">${TYPE_LABELS[item.type]}</span>`);
    }
    (item.genres || []).forEach(g => {
      tags.push(`<span class="tag">${S.escHtml(g.replace(/-/g, ' '))}</span>`);
    });
    return tags.length ? `<div class="result-card-tags">${tags.join('')}</div>` : '';
  }

  function cardHtml({ item, entry, phrase }, fullQuery) {
    // Phrase results highlight only the phrase ("Tom S" in "Tom Slade"),
    // not every word starting with "s".
    const query = phrase ? S.phraseOnly(fullQuery) : fullQuery;
    const books = S.matchingBooks(entry, query, 4);
    const why   = S.explain(entry, query, books);
    return `
      <a class="result-card" href="${S.escHtml(item.file)}">
        <div class="result-card-title">${S.highlight(entry.title, query)}</div>
        ${item.author ? `<div class="result-card-author">${S.highlight(entry.author, query)}</div>` : ''}
        ${tagsHtml(item)}
        ${books.length
          ? `<ul class="result-card-books">${books.map(b => `<li>${S.highlight(b, query)}</li>`).join('')}</ul>`
          : ''}
        ${why
          ? `<div class="result-card-snippet"><span class="snippet-label">${why.label}:</span> ${why.html}</div>`
          : ''}
      </a>`;
  }

  function updateCountAndButton() {
    const total = current.results.length;
    countEl.textContent =
      total === 1 ? '1 series found' :
      shown < total ? `Showing ${shown} of ${total} series` :
      `${total} series found`;

    const remaining = total - shown;
    if (remaining > 0) {
      const next = Math.min(BATCH, remaining);
      moreBtn.textContent = next === remaining
        ? `Show the last ${remaining}`
        : `Show ${next} more (${remaining} remaining)`;
      moreWrap.style.display = '';
    } else {
      moreWrap.style.display = 'none';
    }
  }

  // Divider between phrase matches and series that only contain all the words.
  const DIVIDER = '<div class="results-divider">Other series with all these words</div>';

  function showNextBatch() {
    const results = current.results;
    const firstOther = results.findIndex(r => !r.phrase);
    const html = [];
    const end = Math.min(shown + BATCH, results.length);
    for (let i = shown; i < end; i++) {
      if (i === firstOther && i > 0) html.push(DIVIDER);
      html.push(cardHtml(results[i], current.query));
    }
    grid.insertAdjacentHTML('beforeend', html.join(''));
    shown = end;
    updateCountAndButton();
  }

  function runSearch(raw) {
    current = S.search(data, raw);
    shown = 0;
    grid.innerHTML = '';

    if (!current.query.terms.length) {
      meta.style.display = 'none';
      noRes.style.display = 'none';
      moreWrap.style.display = 'none';
      emptyEl.style.display = '';
      return;
    }

    emptyEl.style.display = 'none';
    meta.style.display  = current.results.length ? 'flex' : 'none';
    noRes.style.display = current.results.length ? 'none' : 'block';
    showNextBatch();
  }

  input.addEventListener('input', e => runSearch(e.target.value));
  moreBtn.addEventListener('click', showNextBatch);
}());
