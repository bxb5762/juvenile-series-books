# To-Do

Everything that still needs fixing, filling in or deciding for the site, plus a
record of what's been done.

**After editing pages,** run `python3 tools/update-site.py` (it checks the
pages, then updates page heads, search data, sitemap and review lists), then
commit. Pushing to `main` publishes the site.

**How to use this file:**

- **New problem:** add it under [Open issues](#open-issues) as a `- [ ]` item.
  If it affects specific pages, also add them to
  [Files that need fixing](#files-that-need-fixing).
- **Finished:** move the item to [Closed issues](#closed-issues) with the date.
- **Page lists** under [Missing information](#missing-information) were last
  counted on the date shown. Recount them when you update this file. The
  TBD-genre and missing-summary lists are in [review-lists.md](review-lists.md),
  which `tools/update-site.py` rebuilds.
- **A page that needs fixing or research:** put a hidden note in it,
  `<!-- NEEDS-REVIEW: what to check -->`. Visitors and search don't see it, and
  it's listed under "Needs review" in [review-lists.md](review-lists.md).
  Remove the note once it's settled.

Tag values (genres and series types) are defined in
[series-tags.md](series-tags.md).

_Last updated: 2026-12-19_

---

## Open issues

### Needs a decision

- [ ] **Research `frontier-series.html`: it may be a mistaken copy.** Its heading and notes
  say "Flag Of Freedom Series", but its books are the Flag and Frontier titles.
  Compare it with `flag-and-frontier.html` and `flag-of-freedom.html`. The
  page has a hidden `NEEDS-REVIEW` note.
- [ ] **Use `domestic-fiction` on `TBD` pages?** Many of the 114 pages with
  `TBD` genres are home and family stories (Dotty Dimple, Little Prudy, Five
  Little Peppers) that `domestic-fiction` now covers. Decided 2026-12-19:
  leave them `TBD` for now and come back to it.

### Content to fill in

- [ ] **Research `mystery-and-adventure-burt.html`:** what was the original
  series name and publisher? The page has a hidden `NEEDS-REVIEW` note.
- [ ] **Goodreads links (30 pages).** Leave for now (2026-12-19). These links are commented out until the
  real URLs are known. To restore one, put in the URL and delete the
  `<!--` and `-->` around it. See [Hidden Goodreads links](#hidden-goodreads-links).
- [ ] **Series overviews (13 pages).** These say "Series Overview Needed..."
  instead of notes. Leave for now (2026-12-19). See
  [Series overview needed](#series-overview-needed).
- [ ] **Book summaries (318 pages).** These have no summary under any book.
  Listed with author, type, book count and years in
  [review-lists.md](review-lists.md#no-book-summaries).
- [ ] **Genres marked `TBD` (114 pages).** Listed in
  [review-lists.md](review-lists.md#genres-marked-tbd).
- [ ] **Spot-check the tags added on 2026-12-19.** Claude chose the series
  type and genres for 603 pages from each page's content. Check a sample,
  especially the 27 `mixed-series` and 5 `family-series` pages.

### Publishing

- [ ] **Check Google Search Console in about a week** (around 2026-12-27):
  Indexing → Pages shows how many pages Google has indexed and why any
  aren't. "Discovered – currently not indexed" is normal for a new site.

---

## Files that need fixing

Single pages with a specific problem. Pages with a shared problem, such as a
missing summary, are under [Missing information](#missing-information).

| File | Problem |
|------|---------|
| `pages/series/frontier-series.html` | Heading and notes may belong to a different series (research) |
| `pages/series/mystery-and-adventure-burt.html` | Original series name and publisher unknown (research; `NEEDS-REVIEW` note) |

---

## Missing information

_Counted on 2026-12-19._

| What's missing | Pages |
|----------------|-------|
| Goodreads link (hidden `FIX` link) | 30 |
| Series overview ("Series Overview Needed...") | 13 |
| Genres (`TBD`) | 114 |
| Book summaries (no `book-entry-blurb`) | 318 |

### Hidden Goodreads links

<details>
<summary>Pages (30 pages)</summary>

`alvin-fernald`, `bob-knight`, `boys-adventure-series-whitman`, `boys-book-of`, `brad-forrest-adventure`, `camp-and-trail`, `chicken-little-jane`, `eagle-lake`, `frank-and-andy`, `frontier-boys`, `gmans-son`, `jack-heaton-series`, `jack-straw`, `little-woodcrafters`, `log-cabin-to-white-house`, `motion-picture-comrades`, `motor-boys-series`, `moving-picture-boys-appleton`, `ned-beals-series`, `noank-series`, `pacific-series`, `prue-series`, `radio-boys-duffield`, `red-gilbert`, `roger-baxter`, `skylarking-comrades`, `uncle-sam`, `united-states-midshipman`, `white-ribbon-boys`, `whitman-2300`

</details>

### Series overview needed

<details>
<summary>Pages (13 pages)</summary>

`boy-scouts-lerrigo`, `highwood-series`, `hillsfield-series`, `jim-ellis-series`, `joyce-and-the-secret-squadron`, `kidnapped-campers`, `mace-donegan-series`, `margery-morris-series`, `princess-polly`, `rival-campers`, `walt-henley`, `western-and-adventure`, `whitman-2300`

</details>

### Genres marked TBD

See [review-lists.md](review-lists.md#genres-marked-tbd).

### No book summaries

See [review-lists.md](review-lists.md#no-book-summaries).

---

## Closed issues

### 2026-12-19 (search)

- [x] Search matches the start of words only, so "war" no longer finds
  "Edward" and "air" no longer finds "fair".
- [x] Spaces, hyphens and punctuation are ignored: "campfire", "camp fire" and
  "Camp-Fire" find the same series.
- [x] Plurals match singulars: "scouts" = "scout", "stories" = "story".
- [x] Results are ranked by where the words match (title, then author, book
  titles, publishers, notes). Ties sort alphabetically, ignoring a leading
  "The" or "A".
- [x] Moved the search logic into `js/search.js`, separate from the page code
  in `js/main.js`.
- [x] Added a "Show more" button: results come in batches of 60, and the count
  reads "Showing 60 of 188 series".
- [x] Result cards show why they matched: a publisher, another book title or a
  short excerpt from the notes, when the title and books shown don't explain it.
- [x] Result cards show the series type and genres. The search data now
  includes `type` and `genres`.
- [x] Searches of two or more words list phrase matches first (the words
  together, in order, with the last word unfinished: "tom s" = "Tom S..."),
  then "Other series with all these words" below a divider.
- [x] Matching book titles on result cards are listed one per line instead of
  one long line separated by dots.
- [x] Fixed blank result cards: series that match a phrase only in their notes
  now show the notes excerpt.
- [x] Added series-type filter buttons (All, Boys, Girls, Boys & Girls,
  Family) and a "Genres" list to the home page. Picking several genres shows
  series that have all of them. Each button shows how many series it would
  give, and genres that would give none are greyed out. Filters also work with
  an empty search box, to browse A–Z.
- [x] Result cards always show a summary: the number of books and the years
  ("6 books · 1912–1937"), and the series' first 3 books with "+ N more" when
  no specific books matched (browsing by filter, or a match only in the notes
  or publisher). The search data now includes `count` and `years`, and lists
  book titles in series order before alternate titles.
- [x] Fixed the year typo on `wilderness-mystery.html`: "The Diamond Cave
  Mystery" was dated 1562, now 1962.
- [x] The search and filters are kept in the page address
  (`index.html?q=tom+swift&type=boys-series&genres=scouting,mystery`), so a
  search can be bookmarked or shared, and Back from a series page returns to it.
- [x] "Did you mean…?" for typos: with no results, misspelled words are
  replaced with the closest word in the collection ("stratemyer" →
  stratemeyer, "tom swfit" → tom swift).
- [x] Search box in the header of every series page and the complete list. It
  opens the home page's results.
- [x] Text in quotes must match exactly: the same whole words in the same
  order, with no plural folding or unfinished words. `"bob's"` finds "Bob's"
  but not "Bob" or "Bobby". (Without quotes, "tom s" still lists Tom S…
  series first.) "Did you mean" also completes half-typed quoted words:
  `"bobs hil"` → "bobs hill".
- [x] The "Other series with all these words" group no longer highlights
  one-letter words like the "s" in "tom s".
- [x] A one-letter last search word must start its own word: "tom s" finds
  Tom Slade but no longer "Uncle Tom's Cabin".
- [x] Publishers: "and" changed to "&" in the publisher part of every
  `book-entry-meta` line (289 entries on 57 pages), and the rebuild tool splits
  publishers on commas ("Cupples & Leon, Grosset & Dunlap" is two) while
  keeping names like "Lothrop, Lee & Shepard" whole.
- [x] Publisher spellings made consistent on about 115 pages (650+ book
  entries): one spelling per publisher ("A.L. Burt", "M.A. Donohue & Co.",
  "Lothrop, Lee & Shepard", "Co." always with a period) and typos fixed
  ("Grosseet", "J.P. Lippincott", "Whiteman", "Doubley", "Dodd, Mead anc Co.",
  "Grosset * Dunlap", "alfield" and others). "Grosset & Leon" became
  "Cupples & Leon" on `bomba.html` and "Grosset & Dunlap" on
  `boys-of-columbia-high.html`.
- [x] Decided to keep publisher names with and without "Co." as they are
  ("Lothrop, Lee & Shepard" / "Lothrop, Lee & Shepard Co.", "Whitman
  Publishing" / "Whitman Publishing Co.", "World Syndicate Publishing" /
  "... Co.", "Hearst's International Library" / "... Co."), since the firms
  may have used both names.
- [x] Whitman Authorized Edition numbers all written as "#2300" (the eight
  "[2303]"-style numbers on `gene-autry.html` changed).
- [x] New home page layout ("Search, then browse"): the search box, then a
  "Browse the collection" section with series-type cards (with counts), the
  14 most-used genres and an A–Z card. The filter buttons appear once there
  are results. Removed the repeated "browse the complete series list" links
  and the "Enter a search term above" sentence.
- [x] Header link renamed "Browse All Series" → "All Series A–Z" on every page.
- [x] The two identical page templates (`pages/series/TEMP.html` and
  `_TEMP.html`) replaced by one, `templates/book-series-template.html`, now in
  GitHub. It matches the current pages (body tags, header search box, "All
  Series A–Z" link), shows the optional book parts, and has instructions at
  the top.
- [x] A–Z order ignores leading punctuation: `The "Little Girl" Series` files
  under L, `(Harper's) Camp Life` under H.
- [x] Deleted `pat-collins-series.html` (an unfilled template: `TITLE`,
  `AUTHOR`, `BOOK_1`…) and took it off the complete list (now 951 series).
- [x] Removed "illustrators" from the home page description; the site doesn't
  cover illustrators.
- [x] Published on GitHub Pages at `https://juvenilebookseries.com/`
  (domain at Squarespace, DNS pointed to GitHub; `CNAME` and `.nojekyll`
  added to the repo).
- [x] Every page has a search-engine description (written by the new
  `tools/update-page-head.py` from the notes, or from the book list when the
  notes are a placeholder) and the site name in its title: "Tom Swift
  Series — Victor Appleton | Juvenile Series Books".
- [x] Canonical links, site icons (`favicon.ico`, `assets/images/icons/`),
  link-preview tags with a share image (`assets/images/social-card.png`) and
  site-name data on the home page, all written by `tools/update-page-head.py`.
- [x] `sitemap.xml` and `robots.txt`, written by the new
  `tools/build-sitemap.py`. `tools/update-site.py` runs all the tools.
- [x] All CSS combined into `css/main.css`; Google Fonts linked from each page
  instead of loaded through a chain of `@import`s.
- [x] `404.html` page with the site header and search box.
- [x] Publishing through a GitHub Actions workflow
  (`.github/workflows/pages.yml`) that publishes only the website files;
  `docs/`, `tools/` and `templates/` are no longer on the site.
- [x] Fixed "Their is" on `bonita-granville.html`; `virginia.html` author is
  Helen Sherman Griffith.
- [x] Speed and readability (from PageSpeed): home page counts and genre
  links written into `index.html` by `build-search-index.py`; scripts load
  with `defer`; fonts hosted on the site (`assets/fonts/`, with their
  licenses); gray text and footer text darkened/lightened to pass contrast.
- [x] New page `pages/other-sites.html` ("Other Series Book Sites"): 10 sites
  in four groups (catalogs, single-series collector sites, free e-books,
  booksellers). Linked from the footer of every page and from "More resources"
  on the home page; in the sitemap.
- [x] Redesigned `404.html`: bookshelf drawing, large search box filled in
  from the bad address, browse cards. Fixed the site name disappearing from
  the header on phones on pages without a header search box.
- [x] PageSpeed rechecked after the speed fixes: scores look good.
- [x] Domain auto-renew confirmed on at Squarespace.
- [x] Renamed run-together file names: `frontierboys` → `frontier-boys`,
  `hunniwellboys` → `hunniwell-boys`, `princesspolly` → `princess-polly`.
  `404.html` forwards the old addresses to the new pages.
- [x] New `tools/check-pages.py`, run first by `update-site.py`: checks series
  types and genres against `series-tags.md`, `data-series-id`, stray text,
  missing books, list links and the 404 redirects. All 951 pages pass.
- [x] `build-search-index.py` reports compressed sizes and warns past 250 KB
  (index) or 600 KB (notes). Replaces the "Watch the search file sizes" item.
- [x] Merged the two "run the tools after editing" reminders into one note at
  the top of this file.
- [x] `www.juvenilebookseries.com` now redirects to `juvenilebookseries.com`
  (301), checked 2026-12-19.
- [x] `README.md` at the repo root: overview, folders, commands, publishing,
  Squarespace DNS, Google Search Console, page-writing rules, troubleshooting.
- [x] `melody-lane-mystery-stories.html` author is Lilian Garis (was "Lilian
  Garis Grosset").
- [x] `jack-harkaway-library.html` is titled "Jack Harkaway Library" (the
  24-volume Federal Book Co. edition), so it no longer shares a title with
  `jack-harkaway-series.html`.
- [x] `terry-and-the-pirates.html` is a girls' series.
- [x] `mystery-and-adventure-burt.html`: the visible "FIX" note is now a
  hidden `NEEDS-REVIEW` note.
- [x] New `docs/review-lists.md` (pages needing review, TBD genres, no book
  summaries), built by `tools/build-review-lists.py`.
- [x] Removed stray characters: "维修" on `pioneer-boys.html` and an invisible
  placeholder (U+FFFC) on `north-pole-series.html`.
- [x] Google Search Console set up: Domain property for
  `juvenilebookseries.com`, verified with a DNS TXT record in Squarespace;
  sitemap submitted (status: Success).
- [x] Full notes are searchable. The search data is split in two:
  `js/search-index.js` (loads with the page) and `js/search-notes.js` (the
  notes, loaded in the background).

### 2026-12-19

- [x] Rebuilt the search index from the series pages, because 946 of 958 pages
  weren't searchable. Added `tools/build-search-index.py` to rebuild it.
- [x] Fixed 8 broken links in the complete series list, and added the missing
  Log Cabin Series (Ellis).
- [x] Corrected the series count on the list page (777 → 952).
- [x] Deleted duplicate pages: `roger_pauldin`, `air_mail`, `boys_of_business`
  and `boys_of_pluck`.
- [x] Fixed spelling: Christy Mathewson, "Flying for Uncle Sam",
  `glenloch-girls`, `summer-vacation`.
- [x] Renamed all files from underscores to hyphens and updated every link.
- [x] Fixed the `xhttps://` link on `helping-hand.html`.
- [x] Put the site under git and on GitHub (`bxb5762/juvenile-series-books`).
  (The page templates were kept local at first; see the template entry
  above.)
- [x] Replaced placeholder notes ("XXX", "xxxx", "No notes available",
  "No Notes", "No Information") with "Series Overview Needed...".
- [x] Commented out 31 Goodreads links that pointed to `FIX`.
- [x] Added series type and genres to 603 untagged pages.
- [x] Added `science-fiction`, `motor-adventure`, `radio` and
  `domestic-fiction` to the genre list.
- [x] Replaced the `GENRE` placeholder on 10 pages, and the `PAGE` series ID
  placeholder on 3 pages.
- [x] Made `data-series-id` match the file name on 44 pages.
- [x] Removed stray text and duplicate `<body>` tags that showed on
  `american-trail-blazers`, `home-run-series`, `scout-patrol-boys` and
  `tom-slade`.
