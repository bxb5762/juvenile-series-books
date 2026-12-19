/*
 * Home page: search box, series-type and genre filters, and the result cards.
 * The matching and ranking live in js/search.js; this file reads the controls
 * and draws the results.
 *
 * Filters:
 *  - Series type: one of All / Boys / Girls / Boys & Girls / Family.
 *  - Genres: any number; a series must have ALL the picked genres.
 *  - Filters work with or without a search. With an empty search box they
 *    list every matching series A-Z, so people can browse by type and genre.
 *
 * The search and filters are kept in the page address, e.g.
 *   index.html?q=tom+swift&type=boys-series&genres=scouting,mystery
 * so a search can be bookmarked or shared, Back from a series page returns
 * to it, and the search boxes on other pages can open results here.
 */
(function () {
  const S        = window.SeriesSearch;
  const data     = S.prepare(SEARCH_INDEX);
  const $        = id => document.getElementById(id);
  const input    = $('search-input');
  const grid     = $('results-grid');
  const meta     = $('results-meta');
  const countEl  = $('results-count');
  const noRes    = $('no-results');
  const emptyEl  = $('empty-state');
  const moreWrap = $('show-more-wrap');
  const moreBtn  = $('show-more');
  const typeBox  = $('type-filters');
  const genreBtn = $('genre-toggle');
  const genreBox = $('genre-panel');
  const activeBox= $('active-genres');
  const clearBtn = $('clear-filters');
  const didYouMean = $('did-you-mean');
  const NO_RESULTS = noRes.textContent.trim();

  const BATCH = 60;   // results drawn at a time; "Show more" adds another batch

  // Labels for data-series-type values (see docs/series-tags.md).
  const TYPE_LABELS = {
    'boys-series':   'Boys',
    'girls-series':  'Girls',
    'mixed-series':  'Boys & Girls',
    'family-series': 'Family'
  };
  const TYPES = Object.keys(TYPE_LABELS);

  // Every genre used in the data, A-Z, so new genres show up automatically.
  const GENRES = [...new Set(SEARCH_INDEX.flatMap(i => i.genres || []))].sort();
  const genreLabel = g => g.replace(/-/g, ' ');

  // Everything, for browsing with an empty search box: A-Z by title.
  const ALL = data
    .map(e => ({ item: e.item, entry: e, score: 0, phrase: false }))
    .sort((a, b) => S.sortKey(a.item.title)
      .localeCompare(S.sortKey(b.item.title), 'en', { sensitivity: 'base' }));

  const filters = { type: '', genres: new Set() };
  let current = { query: null, results: [] };
  let shown = 0;

  /* ---------- filtering ---------- */

  function hasType(r, type) { return !type || r.item.type === type; }
  function hasGenres(r, genres) {
    const g = r.item.genres || [];
    for (const x of genres) if (!g.includes(x)) return false;
    return true;
  }
  function filtersOn() { return !!filters.type || filters.genres.size > 0; }

  /* ---------- filter controls ---------- */

  function filterButton(attr, value, label, count, pressed) {
    const disabled = count === 0 && !pressed;
    return `<button type="button" class="filter-btn${pressed ? ' is-on' : ''}"
      data-${attr}="${S.escHtml(value)}" aria-pressed="${pressed}"${disabled ? ' disabled' : ''}>
      ${S.escHtml(label)} <span class="filter-count">${count}</span></button>`;
  }

  // Counts show how many series each choice would give, given everything else.
  function drawFilters(base) {
    const inGenres = base.filter(r => hasGenres(r, filters.genres));
    typeBox.innerHTML =
      filterButton('type', '', 'All', inGenres.length, !filters.type) +
      TYPES.map(t => filterButton('type', t, TYPE_LABELS[t],
        inGenres.filter(r => hasType(r, t)).length, filters.type === t)).join('');

    const inType = base.filter(r => hasType(r, filters.type));
    genreBox.innerHTML = GENRES.map(g => {
      const on = filters.genres.has(g);
      const wanted = on ? filters.genres : new Set([...filters.genres, g]);
      return filterButton('genre', g, genreLabel(g),
        inType.filter(r => hasGenres(r, wanted)).length, on);
    }).join('');

    const n = filters.genres.size;
    genreBtn.textContent = n ? `Genres (${n})` : 'Genres';
    activeBox.innerHTML = [...filters.genres].map(g =>
      `<button type="button" class="active-genre" data-genre="${S.escHtml(g)}"
         aria-label="Remove ${S.escHtml(genreLabel(g))} filter">${S.escHtml(genreLabel(g))} ×</button>`
    ).join('');
    clearBtn.style.display = filtersOn() ? '' : 'none';
  }

  /* ---------- result cards ---------- */

  function tagsHtml(item) {
    const tags = [];
    if (TYPE_LABELS[item.type]) {
      tags.push(`<span class="tag tag-type">${TYPE_LABELS[item.type]}</span>`);
    }
    (item.genres || []).forEach(g => {
      const on = filters.genres.has(g) ? ' tag-on' : '';
      tags.push(`<span class="tag${on}">${S.escHtml(genreLabel(g))}</span>`);
    });
    return tags.length ? `<div class="result-card-tags">${tags.join('')}</div>` : '';
  }

  const DEFAULT_BOOKS = 3;   // books listed on a card when nothing more specific matched

  // "6 books · 1912–1937"
  function infoLine(item) {
    const parts = [];
    if (item.count) parts.push(item.count === 1 ? '1 book' : `${item.count} books`);
    const y = item.years || [];
    if (y.length) parts.push(y[0] === y[1] ? String(y[0]) : `${y[0]}–${y[1]}`);
    return parts.length ? `<div class="result-card-info">${parts.join(' · ')}</div>` : '';
  }

  function bookList(items, query, extra) {
    return `<ul class="result-card-books">${
      items.map(b => `<li>${S.highlight(b, query)}</li>`).join('')
    }${extra ? `<li class="more-books">${extra}</li>` : ''}</ul>`;
  }

  // The series' first books in order, then "+ N more". Book titles come first
  // in entry.books (alternate titles follow them), so slicing is safe.
  function defaultBooks(item, entry, query) {
    const n = Math.min(DEFAULT_BOOKS, item.count || 0);
    if (!n) return '';
    const rest = (item.count || 0) - n;
    return bookList(entry.books.slice(0, n), query, rest > 0 ? `+ ${rest} more` : '');
  }

  function cardHtml({ item, entry, phrase }, fullQuery) {
    // Phrase results highlight only the phrase ("Tom S" in "Tom Slade"); the
    // other results skip one-letter words, so the "s" in "tom s" doesn't mark
    // every word starting with S.
    const query = phrase ? S.phraseOnly(fullQuery) : S.withoutShortWords(fullQuery);
    const searching = fullQuery.terms.length > 0;
    const books = searching ? S.matchingBooks(entry, query, 4) : [];
    const why   = searching ? S.explain(entry, query, books) : null;
    // Searching: the matching books. Otherwise (browsing by filter, or the
    // match was only in the notes or publisher): the series' first books.
    const booksHtml = books.length ? bookList(books, query) : defaultBooks(item, entry, query);
    return `
      <a class="result-card" href="${S.escHtml(item.file)}">
        <div class="result-card-title">${S.highlight(entry.title, query)}</div>
        ${item.author ? `<div class="result-card-author">${S.highlight(entry.author, query)}</div>` : ''}
        ${infoLine(item)}
        ${tagsHtml(item)}
        ${booksHtml}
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

  /* ---------- the page address ---------- */

  function readUrl() {
    const p = new URLSearchParams(location.search);
    input.value = p.get('q') || '';
    filters.type = TYPES.includes(p.get('type')) ? p.get('type') : '';
    filters.genres = new Set((p.get('genres') || '').split(',').filter(g => GENRES.includes(g)));
  }

  function writeUrl() {
    const parts = [];
    const q = input.value.trim();
    if (q) parts.push('q=' + encodeURIComponent(q).replace(/%20/g, '+'));
    if (filters.type) parts.push('type=' + filters.type);
    if (filters.genres.size) parts.push('genres=' + [...filters.genres].join(','));
    const url = location.pathname + (parts.length ? '?' + parts.join('&') : '') + location.hash;
    // replaceState: typing doesn't add a Back-button step per letter.
    if (url !== location.pathname + location.search + location.hash) {
      history.replaceState(null, '', url);
    }
  }

  /* ---------- "Did you mean...?" ---------- */

  function showSuggestion(found) {
    // Wait for the notes before suggesting: the word may be in them.
    const fix = found.query.terms.length && !found.results.length && data.notesLoaded
      ? S.suggest(data, input.value) : null;
    didYouMean.innerHTML = fix
      ? `Did you mean <button type="button" class="suggestion">${S.escHtml(fix)}</button>?`
      : '';
    didYouMean.style.display = fix ? '' : 'none';
  }

  /* ---------- update everything ---------- */

  // keepShown: redraw with at least as many results as are on screen now
  // (used when the notes arrive, so the list doesn't jump back to 60).
  function update(keepShown) {
    const before = keepShown === true ? shown : 0;
    writeUrl();
    const found = S.search(data, input.value);
    showSuggestion(found);
    const searching = found.query.terms.length > 0;
    const base = searching ? found.results : ALL;

    drawFilters(base);

    current = {
      query: found.query,
      results: base.filter(r => hasType(r, filters.type) && hasGenres(r, filters.genres))
    };
    shown = 0;
    grid.innerHTML = '';

    if (!searching && !filtersOn()) {
      meta.style.display = 'none';
      noRes.style.display = 'none';
      moreWrap.style.display = 'none';
      emptyEl.style.display = '';
      return;
    }

    emptyEl.style.display = 'none';
    meta.style.display  = current.results.length ? 'flex' : 'none';
    noRes.style.display = current.results.length ? 'none' : 'block';
    noRes.textContent = data.notesLoaded || !searching ? NO_RESULTS : 'Searching the series notes…';
    do { showNextBatch(); } while (shown < before && shown < current.results.length);
  }

  /* ---------- events ---------- */

  input.addEventListener('input', update);
  didYouMean.addEventListener('click', e => {
    const b = e.target.closest('button.suggestion');
    if (!b) return;
    input.value = b.textContent;
    update();
    input.focus();
  });
  moreBtn.addEventListener('click', showNextBatch);

  typeBox.addEventListener('click', e => {
    const b = e.target.closest('button[data-type]');
    if (!b) return;
    filters.type = b.dataset.type;
    update();
  });

  function toggleGenre(e) {
    const b = e.target.closest('button[data-genre]');
    if (!b || b.disabled) return;
    const g = b.dataset.genre;
    if (filters.genres.has(g)) filters.genres.delete(g); else filters.genres.add(g);
    update();
  }
  genreBox.addEventListener('click', toggleGenre);
  activeBox.addEventListener('click', toggleGenre);

  genreBtn.addEventListener('click', () => {
    const open = genreBtn.getAttribute('aria-expanded') !== 'true';
    genreBtn.setAttribute('aria-expanded', String(open));
    genreBox.style.display = open ? '' : 'none';
  });

  clearBtn.addEventListener('click', () => {
    filters.type = '';
    filters.genres.clear();
    update();
  });

  /* ---------- "Browse the collection" (shown before a search) ---------- */

  // Series counts on the type cards, and the most-used genres as links.
  document.querySelectorAll('[data-count-type]').forEach(el => {
    const t = el.dataset.countType;
    el.textContent = `${SEARCH_INDEX.filter(i => i.type === t).length} series`;
  });
  const countAll = $('count-all');
  if (countAll) countAll.textContent = `${SEARCH_INDEX.length} series`;
  const tiles = $('genre-tiles');
  if (tiles) {
    const counts = {};
    SEARCH_INDEX.forEach(i => (i.genres || []).forEach(g => { counts[g] = (counts[g] || 0) + 1; }));
    tiles.innerHTML = Object.keys(counts)
      .sort((a, b) => counts[b] - counts[a])
      .slice(0, 14)
      .map(g => `<a href="?genres=${g}">${S.escHtml(genreLabel(g))} <span>${counts[g]}</span></a>`)
      .join('');
  }

  readUrl();  // a search from the page address, a bookmark, or Back
  update();   // draw the filter buttons with their starting counts

  // Load the notes in the background (js/search-notes.js, the largest part of
  // the search data). Until they arrive, searches cover everything but the
  // notes; then the current search runs again to include them.
  const notesScript = document.createElement('script');
  notesScript.src = 'js/search-notes.js';
  notesScript.onload = () => {
    S.addNotes(data, window.SEARCH_NOTES);
    if (input.value.trim()) update(true);
  };
  document.body.appendChild(notesScript);
}());
