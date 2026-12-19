/*
 * Search engine for the series index. No page code here: js/main.js draws the
 * results. Works in the browser (window.SeriesSearch) and in Node (module.exports),
 * so it can be tested outside a page.
 *
 * Matching rules:
 *  - A search word must match the START of a word: "war" finds "wartime" but
 *    not "Edward".
 *  - Spaces, hyphens and punctuation are ignored, so "campfire", "camp fire",
 *    "Camp·Fire" and "Camp-Fire" all match each other.
 *  - Simple plurals match singulars: "scouts" = "scout", "stories" = "story".
 *  - Every search word must match somewhere in the series (title, author, book
 *    titles, publishers or notes), unless the whole search matches as a phrase.
 *  - Two or more words are also tried as a phrase: the words together, in
 *    order, with the last one allowed to be unfinished ("tom s" = "Tom S...").
 *    Phrase matches are listed first, then series that only contain the words.
 *
 * Ranking: matches in the title count most, then author, book titles,
 * publishers, and notes least. A whole-word match beats a partial one.
 */
(function (root) {
  'use strict';

  // How much a match in each field is worth.
  var WEIGHTS = { title: 10, author: 6, books: 4, publishers: 2, notes: 1 };
  var PARTIAL = 0.6;           // a partial-word match ("wart" in "wartime") is worth less
  var PHRASE_BONUS = 1.5;      // extra weight when the whole search matches as a phrase
  var ALL_IN_TITLE_BONUS = 8;  // every search word is in the title

  var WORD_RE = /[\p{L}\p{N}'’‘`]+/gu;

  /* Lowercase, strip accents and apostrophes: "O'Brien" -> "obrien". */
  function norm(word) {
    return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
               .toLowerCase().replace(/['’‘`]/g, '');
  }

  /* Very small plural folding, applied the same way to text and searches. */
  function stem(w) {
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 3 && w.endsWith('s') &&
        !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) {
      return w.slice(0, -1);
    }
    return w;
  }

  /*
   * Split text into words, keeping each word's position in the original text
   * (for highlighting). Also builds two "squashed" strings with the spaces
   * removed, one plain and one with plurals folded, plus where each word starts
   * in them. Matching against squashed text is what lets "campfire" match
   * "camp fire" and the reverse.
   */
  function tokenize(text) {
    text = text || '';
    var tokens = [];
    var m;
    WORD_RE.lastIndex = 0;
    while ((m = WORD_RE.exec(text)) !== null) {
      var w = norm(m[0]);
      if (w) tokens.push({ start: m.index, end: m.index + m[0].length, w: w, s: stem(w) });
    }
    return {
      text: text,
      tokens: tokens,
      raw: squash(tokens, 'w'),
      stem: squash(tokens, 's')
    };
  }

  function squash(tokens, key) {
    var str = '', starts = [], at = {};
    for (var i = 0; i < tokens.length; i++) {
      at[str.length] = i;
      starts.push(str.length);
      str += tokens[i][key];
    }
    return { str: str, starts: starts, at: at };
  }

  /*
   * Every place a (squashed) query appears in a tokenized field, starting at
   * the beginning of a word. Returns [{from, to, exact}] as word indexes;
   * exact = the match ends exactly at the end of a word.
   */
  function findIn(field, q) {
    var hits = [];
    if (!q.raw && !q.stem) return hits;
    [['raw', q.raw, q.lastRaw], ['stem', q.stem, q.lastStem]].forEach(function (pair) {
      var sq = field[pair[0]], needle = pair[1], lastLen = pair[2];
      if (!needle) return;
      var idx = sq.str.indexOf(needle);
      while (idx !== -1) {
        var from = sq.at[idx];
        if (from !== undefined) {
          var endPos = idx + needle.length;
          var to = from;
          while (to + 1 < sq.starts.length && sq.starts[to + 1] < endPos) to++;
          var wordEnd = to + 1 < sq.starts.length ? sq.starts[to + 1] : sq.str.length;
          var exact = endPos === wordEnd;
          // A match running across words must end at a word end: "campfire"
          // matches "Camp Fire", but "scouts" must not match "Scout Series".
          // Exception: in a typed phrase the LAST word may be unfinished, as
          // long as it starts at the start of a word: "tom s" matches
          // "Tom Slade", but "campfire girls" must not match "Girl Series".
          var unfinishedLast = q.prefix && endPos - lastLen === sq.starts[to];
          if (to === from || exact || unfinishedLast) {
            hits.push({ from: from, to: to, exact: exact });
          }
        }
        idx = sq.str.indexOf(needle, idx + 1);
      }
    });
    return hits;
  }

  /* Turn the typed search into terms (and the whole thing as one phrase). */
  function parseQuery(raw) {
    var t = tokenize(raw).tokens;
    var terms = t.map(function (x) { return { raw: x.w, stem: x.s }; });
    var phrase = null;
    if (terms.length > 1) {
      // The words together, in order; the last one may be unfinished.
      // Plurals are folded word by word, so the "s" in "tom s" stays an "s".
      var last = t[t.length - 1];
      phrase = {
        raw:  t.map(function (x) { return x.w; }).join(''),
        stem: t.map(function (x) { return x.s; }).join(''),
        lastRaw: last.w.length, lastStem: last.s.length,
        prefix: true
      };
    }
    return { terms: terms, phrase: phrase };
  }

  /* The same search, matching only as a phrase (used to highlight phrase results). */
  function phraseOnly(query) {
    return query.phrase ? { terms: [], phrase: query.phrase } : query;
  }

  /* Prepare the index once: tokenize every field of every series. */
  function prepare(index) {
    return index.map(function (item) {
      return {
        item: item,
        title: tokenize(item.title),
        author: tokenize(item.author),
        books: (item.books || []).map(tokenize),
        publishers: (item.publishers || []).map(tokenize),
        notes: tokenize(item.notes)
      };
    });
  }

  /* Best score a query gets in one field (0 = no match). */
  function fieldScore(fields, q, weight) {
    var best = 0;
    for (var i = 0; i < fields.length; i++) {
      var hits = findIn(fields[i], q);
      for (var j = 0; j < hits.length; j++) {
        var s = weight * (hits[j].exact ? 1 : PARTIAL);
        if (s > best) best = s;
      }
    }
    return best;
  }

  function scoreEntry(e, query) {
    var groups = [
      [[e.title], WEIGHTS.title], [[e.author], WEIGHTS.author],
      [e.books, WEIGHTS.books], [e.publishers, WEIGHTS.publishers],
      [[e.notes], WEIGHTS.notes]
    ];
    function best(q) {
      var b = 0;
      groups.forEach(function (g) { b = Math.max(b, fieldScore(g[0], q, g[1])); });
      return b;
    }

    var termScores = query.terms.map(best);
    var phraseScore = query.phrase ? best(query.phrase) : 0;
    var allTerms = termScores.every(function (s) { return s > 0; });
    if (!allTerms && !phraseScore) return null;

    var score = termScores.reduce(function (a, b) { return a + b; }, 0);
    score += phraseScore * PHRASE_BONUS;
    if (query.terms.every(function (t) { return findIn(e.title, t).length; })) {
      score += ALL_IN_TITLE_BONUS;
    }
    return { score: score, phrase: phraseScore > 0 };
  }

  /* Title for alphabetical order, ignoring a leading "The", "A" or "(The)". */
  function sortKey(title) {
    return title.replace(/^\s*\(?(the|a|an)\)?\s+/i, '');
  }

  /*
   * Run a search. Returns {query, results: [{item, score, phrase, entry}]}.
   * For a search of two or more words, series containing the words as a
   * phrase (phrase: true) come first, then series that only contain all the
   * words somewhere. Within each group, best score first.
   */
  function search(prepared, raw) {
    var query = parseQuery(raw);
    if (!query.terms.length) return { query: query, results: [] };
    var results = [];
    prepared.forEach(function (e) {
      var r = scoreEntry(e, query);
      if (r) results.push({ item: e.item, score: r.score, phrase: r.phrase, entry: e });
    });
    results.sort(function (a, b) {
      return (b.phrase - a.phrase) || (b.score - a.score) ||
             sortKey(a.item.title).localeCompare(sortKey(b.item.title), 'en', { sensitivity: 'base' });
    });
    return { query: query, results: results };
  }

  /* Book titles in a result that match the search, best first (max `limit`). */
  function matchingBooks(entry, query, limit) {
    var qs = query.terms.concat(query.phrase ? [query.phrase] : []);
    return entry.books
      .map(function (b) {
        var n = 0;
        qs.forEach(function (q) { if (findIn(b, q).length) n++; });
        return { field: b, n: n };
      })
      .filter(function (x) { return x.n > 0; })
      .sort(function (a, b) { return b.n - a.n; })
      .slice(0, limit || 4)
      .map(function (x) { return x.field; });
  }

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /*
   * HTML for a tokenized field with the matching words wrapped in <mark>.
   * With `from`/`to` (word indexes), only that stretch of words is returned.
   */
  function highlight(field, query, from, to) {
    var marked = {};
    var qs = query.terms.concat(query.phrase ? [query.phrase] : []);
    qs.forEach(function (q) {
      findIn(field, q).forEach(function (h) {
        for (var i = h.from; i <= h.to; i++) marked[i] = true;
      });
    });
    var text = field.text, toks = field.tokens;
    var ranged = from !== undefined && toks.length;
    var pos = ranged ? toks[from].start : 0;
    var stop = ranged ? toks[to].end : text.length;
    var out = '';
    toks.forEach(function (t, i) {
      if (!marked[i] || t.start < pos || t.end > stop) return;
      out += escHtml(text.slice(pos, t.start)) +
             '<mark>' + escHtml(text.slice(t.start, t.end)) + '</mark>';
      pos = t.end;
    });
    return out + escHtml(text.slice(pos, stop));
  }

  /*
   * Why did this series match? If some search words don't already show on the
   * card (title, author, the book titles shown), find them elsewhere and return
   * { label, html } for a short excerpt, or null if the card already explains it.
   */
  var SNIPPET_BEFORE = 8, SNIPPET_AFTER = 18;

  function explain(entry, query, shownBooks) {
    var visible = [entry.title, entry.author].concat(shownBooks || []);
    function shows(q) {
      return visible.some(function (f) { return findIn(f, q).length; });
    }
    if (query.phrase && shows(query.phrase)) return null;
    // What to look for: the search words not visible on the card, or, for a
    // phrase-only search (phrase results), the phrase itself.
    var missing = query.terms.length
      ? query.terms.filter(function (t) { return !shows(t); })
      : (query.phrase ? [query.phrase] : []);
    if (!missing.length) return null;
    function has(f) {
      return missing.some(function (t) { return findIn(f, t).length; });
    }

    var pubs = entry.publishers.filter(has);
    if (pubs.length) {
      return { label: pubs.length > 1 ? 'Publishers' : 'Publisher',
               html: pubs.map(function (p) { return highlight(p, query); }).join(', ') };
    }

    var other = entry.books.filter(function (b) {
      return (shownBooks || []).indexOf(b) === -1 && has(b);
    });
    if (other.length) {
      return { label: 'Also', html: '<ul class="snippet-books">' +
        other.slice(0, 2).map(function (b) {
          return '<li>' + highlight(b, query) + '</li>'; }).join('') + '</ul>' };
    }

    var n = entry.notes, first = null;
    missing.forEach(function (t) {
      var h = findIn(n, t)[0];
      if (h && (first === null || h.from < first.from)) first = h;
    });
    if (!first) return null;
    var from = Math.max(0, first.from - SNIPPET_BEFORE);
    var to = Math.min(n.tokens.length - 1, first.to + SNIPPET_AFTER);
    // Trailing "…" unless the excerpt reaches a real end of the notes (the
    // index keeps only the start of long notes, so the text may stop mid-sentence).
    var endsCleanly = to === n.tokens.length - 1 && /[.!?"”)]\s*$/.test(n.text);
    return { label: 'Notes',
             html: (from > 0 ? '&hellip;' : '') + highlight(n, query, from, to) +
                   (endsCleanly ? '' : '&hellip;') };
  }

  var api = {
    prepare: prepare, search: search, matchingBooks: matchingBooks,
    highlight: highlight, explain: explain, phraseOnly: phraseOnly, escHtml: escHtml,
    sortKey: sortKey,
    _internal: { tokenize: tokenize, parseQuery: parseQuery, stem: stem, norm: norm }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SeriesSearch = api;
}(typeof window !== 'undefined' ? window : this));
