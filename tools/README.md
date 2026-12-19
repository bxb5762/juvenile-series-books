# Tools

Helper scripts for maintaining the Juvenile Series Books site. Nothing in this
folder is part of the website itself, and no page links here.

Run every tool from the project root (the folder that contains `index.html`).
Each one also works from any other folder, because it finds the site on its own.

| Tool | What it does |
|------|--------------|
| [`build-search-index.py`](#build-search-indexpy) | Rebuilds the home page's search data from the series pages |

---

## build-search-index.py

Regenerates the data the home page search box uses, by reading every series
page linked from `pages/complete-series-list.html`. It writes two files:

- `js/search-index.js`: everything except the notes. Loads with the home page.
- `js/search-notes.js`: the full notes of every series. The home page loads it
  in the background, so search is ready before the notes arrive.

### When to run it

After any change that affects what search should find:

- adding, removing, or renaming a series page
- adding or removing an entry in `pages/complete-series-list.html`
- editing a series page's title, author, book titles, alternate titles,
  publishers, notes, series type or genres

The search index is not updated automatically. Until you run this, search will
show the old data.

### How to run it

```sh
python3 tools/build-search-index.py
```

To build the index for a copy of the site somewhere else, pass that folder:

```sh
python3 tools/build-search-index.py /path/to/site
```

### Dependencies

- **Python 3** (tested with 3.13)
- **BeautifulSoup 4** for reading the HTML pages:

  ```sh
  pip3 install beautifulsoup4
  ```

### What it reads and writes

- **Reads:** `pages/complete-series-list.html`, to get the list of series, and
  each `pages/series/*.html` page that list links to.
- **Writes:** `js/search-index.js` and `js/search-notes.js`, which it
  overwrites completely. Don't edit those files by hand, because the next run
  will replace your changes.

For each series it records:

| Field | Taken from |
|-------|------------|
| `title` | The page's `<h1>` inside `.series-hero` |
| `author` | `.series-author`, with the leading "By " removed |
| `file` | The page's path, e.g. `pages/series/slim-tyler.html` |
| `type` | The `data-series-type` on the page's `<body>` tag, e.g. `girls-series` |
| `genres` | The `data-genres` on the `<body>` tag as a list, leaving out `TBD` |
| `count` | The number of `.book-entry` items (books in the series) |
| `years` | `[first, last]`: the earliest and latest year that starts a `.book-entry-meta` line, or `[]` if none |
| `books` | Each `.book-entry-title` in series order, then any `.aka-title` alternate titles |
| `publishers` | The parts after the year in each `.book-entry-meta` line (e.g. `1930 · Cupples & Leon`), split on commas, so `Cupples & Leon, Grosset & Dunlap` is two publishers. Names that contain a comma (`Lothrop, Lee & Shepard`, `Little, Brown & Co.`, `Dodd, Mead & Co.`) stay whole: see `COMMA_NAMES` in the script. Each publisher is listed once per series. |
| `notes` | The full text of `.notes-content`. Written to `js/search-notes.js` (as `SEARCH_NOTES`, keyed by `file`), not to `js/search-index.js` |

### Output and warnings

A normal run ends with a line like:

```
wrote 952 records to .../js/search-index.js (539 KB)
wrote 952 records to .../js/search-notes.js (791 KB)
```

It may also print:

- **`BROKEN list link: <file>`**: the complete series list links to a page
  that doesn't exist. Fix the link in `pages/complete-series-list.html`.
- **`not listed (skipped): <file>`**: a page exists in `pages/series/` but the
  complete series list doesn't link to it, so it isn't searchable. This is
  expected for the `TEMP.html` and `_TEMP.html` templates. For any other page,
  add it to the list if it should be searchable.
- **`check: <file> (missing title or books)`**: the page was indexed but has no
  title or no book entries. Its HTML probably doesn't follow the standard
  series-page layout.

### Things to know

- Only pages in the complete series list are searchable, which keeps search and
  the browse list in agreement.
- The full notes are searchable, but only once `js/search-notes.js` has loaded,
  usually within a second. Until then the home page shows "Searching the
  series notes…" instead of "no results".
- Publisher text such as "Read it online!" or illustrator credits is filtered
  out of the publisher list.

---

## Adding a new tool

When you add a script here:

1. Name it with hyphens (e.g. `check-links.py`), like the rest of the site.
2. Add a row to the table at the top of this file.
3. Add a section below that covers what it does, when to run it, how to run it,
   and its dependencies.
