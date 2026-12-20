# Juvenile Series Books

A website for searching and browsing American girls' and boys' series books
from 1880–1960: about 950 series (Tom Swift, the Bobbsey Twins, Ruth Fielding,
the Rover Boys…), each with its books, authors, publishers, years and notes.

**Live site:** <https://juvenilebookseries.com/>

- **How it's built:** plain HTML, CSS and JavaScript, with no framework or
  build step. Each series has its own page in `pages/series/`.
- **Search** runs in the visitor's browser, using search data that a Python
  tool builds from those pages.
- **Hosting:** the site is hosted free on **GitHub Pages**. The domain is
  registered at **Squarespace**, which also runs its DNS.
- **Publishing:** every push to the `main` branch publishes the site
  automatically.

> ⚠️ **Pushing to `main` publishes the live site.** Run
> `python3 tools/update-site.py` before you commit (see
> [Everyday workflow](#everyday-workflow)).

---

## Contents

- [Directory structure](#directory-structure)
- [Everyday workflow](#everyday-workflow)
- [Commands](#commands)
- [How publishing works (GitHub)](#how-publishing-works-github)
- [Domain and DNS (Squarespace)](#domain-and-dns-squarespace)
- [Google Search Console](#google-search-console)
- [Writing series pages](#writing-series-pages)
- [How the site works](#how-the-site-works)
- [Troubleshooting](#troubleshooting)
- [Where to find more](#where-to-find-more)

---

## Directory structure

```
juvenile_series_books/
├── index.html                   Home page: search box and "Browse the collection"
├── 404.html                     "Page not found" page (GitHub shows it for bad addresses)
├── favicon.ico                  Site icon for browser tabs
├── robots.txt                   Tells search engines they may crawl everything   [generated]
├── sitemap.xml                  List of every page for Google                     [generated]
├── CNAME                        The custom domain for GitHub Pages; don't delete
├── README.md                    This file (not published)
├── .gitignore                   Files git ignores (.DS_Store, __pycache__, …)
│
├── pages/
│   ├── complete-series-list.html   All series A–Z: the master list of pages
│   ├── other-sites.html            Other series book sites: links to catalogs, collector sites, e-books
│   └── series/                     One page per series (951), e.g. tom-swift.html
│
├── css/
│   └── main.css                 All site styles, in one file
│
├── js/
│   ├── search.js                The search engine (matching, ranking, highlighting)
│   ├── main.js                  Home page behavior: search box, filters, results
│   ├── search-index.js          Search data: titles, authors, books, publishers  [generated]
│   └── search-notes.js          Search data: the full series notes               [generated]
│
├── assets/
│   ├── fonts/                   Inter and Lora fonts, with their licenses (OFL-*.txt)
│   └── images/
│       ├── social-card.png      Image shown when a page is shared (Facebook, iMessage…)
│       └── icons/               Site icon: SVG, 512px PNG and iPhone home-screen icon
│
├── templates/
│   └── book-series-template.html   Starting point for a new series page (not published)
│
├── tools/                       Python tools that maintain the site (not published)
│   ├── README.md                Details of each tool
│   ├── update-site.py           Runs all the tools below, in order: use this one
│   ├── check-pages.py           Checks pages for tag and structure mistakes
│   ├── update-page-head.py      Writes each page's <head> (title, description, …)
│   ├── build-search-index.py    Builds the search data and the home page counts
│   ├── build-sitemap.py         Writes sitemap.xml and robots.txt
│   └── build-review-lists.py    Writes docs/review-lists.md
│
├── docs/                        Notes for you (not published)
│   ├── TODO.md                  Open issues, decisions and a record of what's done
│   ├── review-lists.md          Pages needing work: NEEDS-REVIEW, TBD genres,
│   │                            no book summaries                                [generated]
│   └── series-tags.md           Allowed series types and genres, and how to tag pages
│
└── .github/
    └── workflows/
        └── pages.yml            Publishes the website files to GitHub Pages on every push
```

**[generated]** files are written by the tools. Don't edit them by hand,
because the next tool run overwrites them. The `<head>` section of each series
page, the home page and the complete list is also written by
`tools/update-page-head.py`.

**Not published:** `docs/`, `tools/`, `templates/`, `README.md` and
`.github/` are in the GitHub repo (which is public), but not on the website.
The publishing workflow copies only the website files (see
[How publishing works](#how-publishing-works-github)).

---

## Everyday workflow

### Edit an existing series page

1. Edit the page in `pages/series/`.
2. Update everything that depends on it:
   ```
   python3 tools/update-site.py
   ```
3. Optional: preview it on your Mac (see [Preview locally](#preview-locally)).
4. Commit and push. This publishes the site:
   ```
   git add -A
   git commit -m "Describe the change"
   git push
   ```
5. About a minute later the change is live. Check progress with
   `gh run list --limit 1`, or on GitHub under **Actions**.

### Add a new series

1. Copy `templates/book-series-template.html` to
   `pages/series/<series-name>.html`. Use lowercase with hyphens, e.g.
   `pages/series/tom-swift.html`.
2. Follow the instructions at the top of the template: fill in the title,
   author, tags, notes and books, then delete the instructions comment.
3. Add a link to the page in `pages/complete-series-list.html`, in
   alphabetical order. **A page that isn't in the complete list is left out
   of search and the sitemap**; `update-site.py` prints
   `not listed (skipped)` for it.
4. Run `python3 tools/update-site.py`, then commit and push.

### Rename a series page

Renaming changes the page's web address. Follow the steps in
[tools/README.md](tools/README.md#renaming-a-series-page):
1. `git mv` the file;
2. update `data-series-id` and the complete list;
3. add the old address to the `moved` list in `404.html`, so old links
   still work;
4. run `update-site.py`.

### Add a site to "Other Series Book Sites"

Edit `pages/other-sites.html`. Each site is a card in the same style as the
home page's search results. Copy a whole `<a class="result-card">` block into
the right group (Series catalogs, Single-series collector sites, Read the books
free online, Booksellers), then change:
- the address (`href`);
- the name, keeping its last word inside `<span class="ext-link">`, which
  adds the external-link icon;
- the domain line;
- one or two tags (the first, highlighted one is the subject; the second is
  lowercase, like the genre tags);
- one short line about what's on the site.

Then commit and push. No tool run is needed: the page's title and description
are fixed in `tools/update-page-head.py` (`OTHER`).

### Flag something to fix or research

Put a hidden note anywhere in the page:

```html
<!-- NEEDS-REVIEW: What was the original series name and publisher? -->
```

Visitors, search and Google don't see it. It's listed under "Needs review" in
`docs/review-lists.md` the next time you run `update-site.py`. Delete the note
once the question is settled.

---

## Commands

Run these from the repo folder
(`cd ~/code/juvenile_series_books`).

### Site tools

| Command | What it does | When to run it |
|---|---|---|
| `python3 tools/update-site.py` | Runs the five tools below, in order, and stops if one fails. | **After any change to pages**, before committing. |
| `python3 tools/check-pages.py` | Checks every series page: series type and genres from `docs/series-tags.md` (misspelled, repeated, more than 4), `data-series-id` matching the file name, stray text, missing books, broken list links, renamed-page redirects. Errors stop `update-site.py`. | Run first by `update-site.py`. |
| `python3 tools/update-page-head.py` | Writes the `<head>` of every page: the title and description Google shows, the canonical link (the page's official address), icons, link-preview tags, font and CSS links. On the home page it also writes site-name data for Google. | Run by `update-site.py`. |
| `python3 tools/build-search-index.py` | Rebuilds `js/search-index.js` and `js/search-notes.js` from the pages, and writes the counts and genre links into the home page's "Browse the collection" section. Warns if the search files get too big for phones. | Run by `update-site.py`. |
| `python3 tools/build-sitemap.py` | Writes `sitemap.xml` (every page with its last-changed date) and `robots.txt`. | Run by `update-site.py`. |
| `python3 tools/build-review-lists.py` | Writes `docs/review-lists.md`: pages with `NEEDS-REVIEW` notes, `TBD` genres, and no book summaries. | Run by `update-site.py`. |

A normal `update-site.py` run prints something like:

```
== check-pages.py
checked 951 pages: 0 errors, 0 warnings
== update-page-head.py
checked 953 pages, updated 2
== build-search-index.py
wrote 951 records to …/js/search-index.js (538 KB, 141 KB compressed)
wrote 951 records to …/js/search-notes.js (791 KB, 266 KB compressed)
browse counts in …/index.html: 951 series, top 14 genres
== build-sitemap.py
wrote sitemap.xml (953 pages) and robots.txt
== build-review-lists.py
wrote docs/review-lists.md: 2 needs review, 114 genres TBD, 318 no book summaries
```

If `check-pages.py` reports an `ERROR`, nothing else runs: fix the page it
names and run again. Running the tools twice in a row changes nothing the
second time. More detail
is in [tools/README.md](tools/README.md).

**One-time setup:** the tools need Python 3 and BeautifulSoup:

```
pip3 install beautifulsoup4
```

### Preview locally

```
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Search works too. Press `Ctrl+C` to stop
the server. (This shows the whole folder, including `docs/` and `tools/`; the
live site doesn't.)

### Git and GitHub

| Command | What it does |
|---|---|
| `git status` | Shows what has changed since the last commit. |
| `git diff` | Shows the changes line by line. |
| `git add -A` then `git commit -m "message"` | Saves all changes as a commit (on your Mac only). |
| `git push` | Sends commits to GitHub, which **publishes the site**. |
| `gh run list --limit 3` | Shows the latest publishing runs and whether they succeeded. |
| `gh run watch` | Follows a publishing run until it finishes. |
| `gh auth status` | Shows your GitHub login for the `gh` command. |
| `gh auth refresh -h github.com -s workflow` | Re-grants permission to change files in `.github/workflows/`. Needed only if a push is rejected with "refusing to allow an OAuth App to create or update workflow". |

The repo is **public** on GitHub: `bxb5762/juvenile-series-books`. Commits
use the git name `bxb5762` and GitHub's private "noreply" email address, so
your personal email isn't shown publicly.

### Speed check

Test the live site at **<https://pagespeed.web.dev/>** (mobile and desktop).
First results, 2026-12-19, after fixes: performance 97–100, accessibility
100, best practices 100, SEO 100.

---

## How publishing works (GitHub)

**Workflow:** `.github/workflows/pages.yml` runs on every push to `main`. It
can also be started by hand with **Actions → Publish site → Run workflow**.
It:

1. copies only the website files into a folder: `index.html`, `404.html`,
   `favicon.ico`, `robots.txt`, `sitemap.xml`, and the `css/`, `js/`,
   `pages/` and `assets/` folders;
2. uploads that folder to GitHub Pages, which publishes it at
   juvenilebookseries.com.

The workflow does **not** run the Python tools. Run `update-site.py` yourself
before committing.

> **Adding a new file or folder at the top level of the site?** Add it to
> the copy step ("Collect the website files") in `pages.yml`, or it won't be
> published. New files inside `pages/`, `css/`, `js/` or `assets/` are
> included automatically.

**GitHub settings already in place** (repo → **Settings → Pages**):

| Setting | Value |
|---|---|
| Source | **GitHub Actions** (not "Deploy from a branch") |
| Custom domain | `juvenilebookseries.com` (also stored in the `CNAME` file) |
| Enforce HTTPS | On |
| Certificate | Let's Encrypt, for `juvenilebookseries.com` and `www.juvenilebookseries.com`; GitHub renews it automatically |

**Verified domain:** `juvenilebookseries.com` is verified in your **GitHub
account** (your profile → **Settings → Pages → Verified domains**), using the
`_github-pages-challenge-bxb5762` TXT record below. This stops anyone else
from publishing a GitHub Pages site on your domain. Keep that record.

---

## Domain and DNS (Squarespace)

The domain is registered at Squarespace, which also hosts its DNS (name
servers `nse1`–`nse4.squarespacedns.com`). DNS is managed in Squarespace under
**Domains → juvenilebookseries.com → DNS → Custom records**. The Squarespace
default records were deleted.

**Current records (all correct; don't change them):**

| Type | Name (Host) | Value (Data) | Purpose |
|---|---|---|---|
| A | `@` | `185.199.108.153` | GitHub Pages server |
| A | `@` | `185.199.109.153` | GitHub Pages server |
| A | `@` | `185.199.110.153` | GitHub Pages server |
| A | `@` | `185.199.111.153` | GitHub Pages server |
| AAAA | `@` | `2606:50c0:8000::153` | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8001::153` | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8002::153` | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8003::153` | GitHub Pages (IPv6) |
| CNAME | `www` | `bxb5762.github.io` | `www.` address; GitHub redirects it to `juvenilebookseries.com` |
| TXT | `_github-pages-challenge-bxb5762` | `73f71c657afaffdb2cb86c2acae1d7` | Proves the domain to GitHub (verified domain) |
| TXT | `@` | `google-site-verification=9szrCNr-gW0kDaFoTP9t0L57q6oLjCQArC8wkRGLQmA` | Proves the domain to Google Search Console |
| TXT | `@` | `v=spf1 -all` | Says the domain sends no email, so others can't fake email from it |

Other notes:

- **TTL** (cache time) is 4 hours. After a DNS change, some devices can keep
  the old answer for up to that long (see [Troubleshooting](#troubleshooting)).
- **DNSSEC** is on. Keep it on.
- **No email** is set up on the domain (no MX records).
- **TXT values** go in the "Text"/"Data" field, complete and exactly as given.
  The **Name** is `@` for the domain itself, unless a service gives you a
  specific name (like GitHub's `_github-pages-challenge-…`).
- **Renewal:** the domain is set to renew automatically at Squarespace
  (confirmed 2026-12-19). Keep it that way: if it lapses, the site goes
  offline.

---

## Google Search Console

Set up 2026-12-19 at <https://search.google.com/search-console>:

- **Property type: Domain** (`juvenilebookseries.com`), which covers `www`,
  `http` and `https` together.
- **Verified** with the `google-site-verification=…` TXT record above. Keep
  that record, or Google loses verification.
- **Sitemap submitted:** `https://juvenilebookseries.com/sitemap.xml`
  (status: Success). You don't need to resubmit it when you add series:
  `update-site.py` updates the file, and Google rechecks it.

**What to check, and when:**

| When | Where | What |
|---|---|---|
| About a week after launch (around 2026-12-27), then monthly | **Indexing → Pages** | How many pages Google has indexed, and why others aren't. "Discovered – currently not indexed" is normal for a new site and clears with time. |
| Monthly | **Performance** | Which Google searches bring people to the site. |
| When Google emails you | **Overview** | Problems Google found. |

**What's on each page for Google** (written by `update-page-head.py`):

- a title and description;
- a canonical link to the page's official `https://juvenilebookseries.com/…`
  address, so `www`, `index.html` and `?q=` variations count as one page;
- link-preview (Open Graph) tags with the share image;
- site icons;
- on the home page, schema.org `WebSite` data with the site name.

---

## Writing series pages

The full rules are in [docs/series-tags.md](docs/series-tags.md) and at the
top of the template. In short:

- **File names:** lowercase words joined by hyphens, e.g.
  `ruth-fielding.html`, with every word separated (`frontier-boys`, not
  `frontierboys`). Renaming a page changes its web address; see
  [Rename a series page](#rename-a-series-page).
- **Body tag:** every series page starts its `<body>` like this:
  ```html
  <body
    data-page-id="series-page"
    data-series-id="tom-swift"
    data-series-type="boys-series"
    data-genres="science-fiction adventure"
  >
  ```
  - `data-series-id` is the file name without `.html`.
  - `data-series-type` is `girls-series`, `boys-series`, `mixed-series` or
    `family-series`.
  - `data-genres` lists up to 4 genres from `docs/series-tags.md`, or `TBD`.
- **Publishers:**
  - Write "&", not "and": "Grosset & Dunlap".
  - "Co." has a period.
  - Use one spelling per publisher: "A.L. Burt", "M.A. Donohue & Co.",
    "Lothrop, Lee & Shepard".
  - Separate several publishers with commas: "1926 · Cupples & Leon,
    Grosset & Dunlap".
  - Whitman Authorized Edition numbers are written "#2300".
  - Names with and without "Co." (Whitman Publishing / Whitman Publishing
    Co.) are both kept as they are.
- **No overview yet:** the notes say `Series Overview Needed...`.
- **No Goodreads link yet:** the link stays hidden in a comment with
  `href="FIX"`. To restore it, put in the URL and delete the `<!--` and `-->`
  around it.
- **Book summaries** (`book-entry-blurb`), alternate titles (`book-entry-aka`)
  and extra info (`book-entry-info`) are optional; see the template.
- **Description:** don't write one; the tool builds it from the notes.

---

## How the site works

### Search (home page)

- **Data:** the search data is in two files:
  - `search-index.js` (titles, authors, books, publishers) loads with the
    page;
  - `search-notes.js` (the full notes) loads in the background right after.
    Until it arrives, a search that finds nothing shows "Searching the series
    notes…".
- **What it searches:** series titles, authors, book titles, publishers and
  notes. Matches start at the beginning of words, and plurals match
  singulars.
- **Punctuation:** spaces, punctuation and apostrophes are ignored
  (`bobs hill` finds "Bob's Hill").
- **Quoted text** matches exact whole words in order: `"bob's"` finds "Bob's"
  but not "Bobby".
- **Results order:** exact phrases come first, then "Other series with all
  these words".
- **Typos:** "Did you mean…" suggests a correction when a search finds
  nothing.
- **Filters:** series type (Boys, Girls, Boys & Girls, Family) and
  **Genres**. A series must have all the selected genres.
- **Shareable searches:** the search and filters are kept in the page address,
  e.g. `/?q=shopton`, `/?type=girls-series`, `/?genres=mystery,camp`, so
  searches can be bookmarked and shared.
- **Empty search box:** the home page shows "Browse the collection" instead:
  type cards with counts, popular genres, and the A–Z list.

### Other pages and features

- **Header:** every series page has a small search box and an **All Series
  A–Z** link.
- **Footer:** every page links to **Other series book sites**
  (`pages/other-sites.html`). The home page also links to it under "More
  resources". Outside links there open in a new tab.
- **404 page:** `404.html` is shown for any address that doesn't exist. It
  has a bookshelf drawing, a search box filled in with a guess from the bad
  address, and browse cards. Its
  links start with `/` because it can appear at any depth. It's the only page
  written that way and isn't managed by the tools. It also forwards the old
  addresses of renamed pages to their new ones (the `moved` list), e.g.
  `frontierboys.html` → `frontier-boys.html`.
- **Fonts:** Inter for text and Lora for headings, hosted with the site (free
  SIL Open Font License, included). The site makes no requests to Google
  Fonts.
- **Icons:** a small shelf of book spines (`favicon.ico` and
  `assets/images/icons/`).
- **Speed:**
  - The home page counts are written into the HTML, so they show without
    waiting for the scripts.
  - The scripts load with `defer`, after the page is shown.
  - The CSS is one file.

---

## Troubleshooting

| Problem | What to do |
|---|---|
| **A push is rejected about `workflow` scope** | Run `gh auth refresh -h github.com -s workflow`, approve in the browser, and push again. |
| **The site didn't update after a push** | `gh run list --limit 1`. If the run failed, `gh run view --log-failed` shows why. Browsers may cache pages for up to 10 minutes; reload, or add `?x=1` to the address. |
| **A device still shows the old Squarespace page** | Old DNS answers can be cached for up to 4 hours. On an iPhone: Airplane Mode on and off, and Settings → Apps → Safari → Clear History and Website Data. On Wi-Fi, restarting the router also helps. |
| **A new page doesn't appear in search** | It must be linked from `pages/complete-series-list.html`. Then run `update-site.py`, which prints `not listed (skipped)` for unlisted pages. |
| **Search shows the old version of a page** | Run `python3 tools/update-site.py`, then commit and push. |
| **`check-pages.py` reports an ERROR** | Fix what it names: usually a misspelled genre or series type, or a `data-series-id` that doesn't match the file name. Allowed values are in `docs/series-tags.md`. |
| **A tool fails with `No module named 'bs4'`** | `pip3 install beautifulsoup4`. |
| **Certificate or HTTPS warnings** | Check repo **Settings → Pages**: the custom domain must be `juvenilebookseries.com`, Enforce HTTPS on. Don't change the DNS records. |
| **Some links to readseries.com don't work** | Known: that site is broken (bad certificate, 404). About 20 pages link to it; they're being left as they are for now. |

---

## Where to find more

| File | What's in it |
|---|---|
| [docs/TODO.md](docs/TODO.md) | Open issues, decisions to make, content to fill in, and a dated record of what's been done |
| [docs/review-lists.md](docs/review-lists.md) | Pages flagged `NEEDS-REVIEW`, pages with `TBD` genres, pages with no book summaries |
| [docs/series-tags.md](docs/series-tags.md) | The allowed series types and 32 genres, with definitions |
| [tools/README.md](tools/README.md) | Each tool in detail |
| [templates/book-series-template.html](templates/book-series-template.html) | New-page template with step-by-step instructions |
