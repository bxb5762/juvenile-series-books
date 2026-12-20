# Tools

Helper scripts for maintaining the Juvenile Series Books site. Nothing in this
folder is part of the website itself, and no page links here.

Run every tool from the project root (the folder that contains `index.html`).
Each one also works from any other folder, because it finds the site on its own.

| Tool | What it does |
|------|--------------|
| [`update-site.py`](#update-sitepy) | Runs all the tools below, in order. **Use this after editing pages.** |
| [`check-pages.py`](#check-pagespy) | Checks every series page for tag and structure mistakes |
| [`update-page-head.py`](#update-page-headpy) | Writes every page's `<head>`: title, description, canonical link, icons, link previews, styles |
| [`build-search-index.py`](#build-search-indexpy) | Rebuilds the home page's search data from the series pages, and the counts and genre links in its "Browse the collection" section |
| [`build-sitemap.py`](#build-sitemappy) | Writes `sitemap.xml` and `robots.txt` |
| [`build-review-lists.py`](#build-review-listspy) | Writes `docs/review-lists.md`: pages that need review, TBD genres, no book summaries |

After adding or editing series pages, run:

```
python3 tools/update-site.py
```

then commit and push. Every push to `main` publishes the site through
`.github/workflows/pages.yml`, which doesn't run these tools itself.

---

## update-site.py

Runs `check-pages.py`, `update-page-head.py`, `build-search-index.py`,
`build-sitemap.py` and `build-review-lists.py`, in that order, and stops if one fails. Needs BeautifulSoup
(`pip3 install beautifulsoup4`).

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
wrote 951 records to .../js/search-index.js (538 KB, 141 KB compressed)
wrote 951 records to .../js/search-notes.js (791 KB, 266 KB compressed)
browse counts in .../index.html: 951 series, top 14 genres
```

"Compressed" is about what visitors download: GitHub Pages compresses the
files before sending them. It may also print:

- **`WARNING: … KB compressed, over the … KB guide`**: see
  [Watch the search file sizes](#watch-the-search-file-sizes).

- **`BROKEN list link: <file>`**: the complete series list links to a page
  that doesn't exist. Fix the link in `pages/complete-series-list.html`.
- **`not listed (skipped): <file>`**: a page exists in `pages/series/` but the
  complete series list doesn't link to it, so it isn't searchable. Add it to
  the list if it should be searchable.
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

### Watch the search file sizes

`search-index.js` loads with the home page, so its size affects how fast the
page is ready on phones. `search-notes.js` loads in the background. The tool
warns when either passes a guide size, compressed: **250 KB** for the index
and **600 KB** for the notes (`WARN_KB` in the script). On 2026-12-19 they
were 141 KB and 266 KB, for 951 series.

If a warning appears, options include:

- dropping alternate (`aka`) titles or publishers from the index;
- loading the book titles in the background, like the notes;
- splitting the data by first letter.

---

## Adding a new tool

When you add a script here:

1. Name it with hyphens (e.g. `check-links.py`), like the rest of the site.
2. Add a row to the table at the top of this file.
3. Add a section below that covers what it does, when to run it, how to run it,
   and its dependencies.

---

## update-page-head.py

Writes the `<head>` of every series page, the home page and the complete list.
Google shows the title and description as the link text and the short summary
in search results. It also writes:

- **canonical link:** the page's official address on
  `https://juvenilebookseries.com/` (`BASE_URL` in the script), so Google
  treats `www`, `index.html` and `?q=` addresses as the same page;
- **icons:** `favicon.ico` and `assets/images/icons/`;
- **link previews** (Open Graph): title, description, address and the share
  image `assets/images/social-card.png`;
- **fonts and styles:** preloads for the fonts in `assets/fonts/` and the `css/main.css` link;
- **home page only:** a schema.org `WebSite` block with the site name.

`404.html` isn't managed by the tool; edit it by hand.

### When to run it

After adding a series page, or changing a page's title, author, notes or books.

### How to run it

```
python3 tools/update-page-head.py
```

It needs BeautifulSoup, like `build-search-index.py` (`pip3 install beautifulsoup4`).

### What it writes

- **Title:** `<series> — <author> | Juvenile Series Books`. With three or more
  authors, only the first is named, followed by "and others", so the title
  stays readable.
- **Description:** at most 160 characters, taken from:
  - **the notes:** whole sentences from the start of the notes, or the first
    160 characters cut at a word and ending in "…". Links such as "Goodreads
    URL" are left out.
  - **the books,** when the notes are a placeholder ("Series Overview
    Needed...", or starting with "FIX"), shorter than 70 characters, or the
    same as another page's notes: "Highwood Series by Ralph Henry Barbour: 3
    books, 1928–1929. Includes Lovell Leads Off, …".
- **Home page and complete list:** fixed text set at the top of the script
  (`HOME` and `LIST`), with the current series count filled in.

Only these `<head>` lines change; the rest of each page is left exactly as it
is. A second run changes nothing, and it prints how many
pages it updated:

```
checked 953 pages, updated 0
```

---

## build-sitemap.py

Writes `sitemap.xml` and `robots.txt` at the site root.

- **sitemap.xml** lists the home page, the complete series list and every
  series page the complete list links to, each with its last-changed date
  (its last git commit, or today if it has uncommitted changes). Submit it in
  Google Search Console.
- **robots.txt** lets every search engine crawl the whole site and points to
  the sitemap.

No extra packages needed. A normal run ends with:

```
wrote sitemap.xml (953 pages) and robots.txt
```

---

## build-review-lists.py

Writes `docs/review-lists.md`, lists of series pages that need work, each with
a link, author, type, book count and years:

- **Needs review:** pages with a hidden note
  `<!-- NEEDS-REVIEW: what to check -->`. Put one anywhere in a page to flag
  something to fix or research. Visitors, search and the page description
  don't see it. Delete the note when it's settled.
- **Genres marked TBD:** `data-genres="TBD"`.
- **No book summaries:** no book on the page has a `book-entry-blurb`.

The file is rebuilt every time, so don't edit it by hand. A normal run ends
with something like:

```
wrote docs/review-lists.md: 2 needs review, 114 genres TBD, 318 no book summaries
```

---

## check-pages.py

Checks every series page for mistakes. `update-site.py` runs it first and
stops if it finds an error, so a mistake never reaches the search data or the
live site. The allowed series types and genres are read from
`docs/series-tags.md`, so add a new genre there first.

**Errors** (must be fixed):

- `data-page-id` isn't `series-page`;
- `data-series-id` doesn't match the file name;
- `data-series-type` isn't a known series type;
- `data-genres` is empty, has an unknown or misspelled genre, repeats one,
  has more than 4, or mixes `TBD` with real genres;
- text directly inside `<body>`, outside the header, main and footer
  (usually a stray paste);
- not exactly one `<h1>`, or no books;
- `pages/complete-series-list.html` links to a page that doesn't exist;
- a renamed-page redirect in `404.html` points to a page that doesn't exist,
  or the old page still exists.

**Warnings** (worth a look, but they don't stop anything):

- a page not linked from the complete list (search and the sitemap skip it);
- no "By …" author line;
- placeholder text visitors can see: `FIX`, `XXX`, `TODO` or `TBD` in the
  page body. Hidden comments are fine.

A clean run prints:

```
checked 951 pages: 0 errors, 0 warnings
```

---

## Renaming a series page

1. Rename the file with git, so its history follows:
   `git mv pages/series/old-name.html pages/series/new-name.html`.
2. Change `data-series-id` on the page to the new name.
3. Change the link in `pages/complete-series-list.html`, and any links to it
   from other pages.
4. Add the old address to the `moved` list in `404.html`, so bookmarks and
   Google results still reach the page:
   `'/pages/series/old-name.html': '/pages/series/new-name.html',`
5. Run `python3 tools/update-site.py`. `check-pages.py` checks the redirect.

