# To-Do

Everything that still needs fixing, filling in or deciding for the site, plus a
record of what's been done.

**How to use this file:**

- **New problem:** add it under [Open issues](#open-issues) as a `- [ ]` item.
  If it affects specific pages, also add them to
  [Files that need fixing](#files-that-need-fixing).
- **Finished:** move the item to [Closed issues](#closed-issues) with the date.
- **Page lists** under [Missing information](#missing-information) were last
  counted on the date shown. Recount them when you update this file.

Tag values (genres and series types) are defined in
[series-tags.md](series-tags.md).

_Last updated: 2026-12-19_

---

## Open issues

### Needs a decision

- [ ] **Two Jack Harkaway pages have the same title.** `jack-harkaway-library.html`
  (24 books) and `jack-harkaway-series.html` (15 books) are both titled "Jack
  Harkaway Series — Bracebridge Hemyng". Both are kept for now. Review whether
  they're different editions or publishers, and give them distinct titles
  (Google treats pages with identical titles as possible duplicates).
- [ ] **`frontier-series.html` may be a mistaken copy.** Its heading and notes
  say "Flag Of Freedom Series", but its books are the Flag and Frontier titles.
  Compare it with `flag-and-frontier.html` and `flag-of-freedom.html`.
- [ ] **`terry-and-the-pirates.html` series type.** It's tagged `boys-series`,
  but the only book's main character is a girl (April Kane). Consider
  `mixed-series`.
- [ ] **Use `domestic-fiction` on `TBD` pages.** Many of the 114 pages with
  `TBD` genres are home and family stories (Dotty Dimple, Little Prudy, Five
  Little Peppers) that `domestic-fiction` now covers. Review them and tag the
  ones that fit.

### Content to fill in

- [ ] **Stray characters.** `pioneer-boys.html` has two Chinese characters
  (修维) and `north-pole-series.html` has an invisible placeholder character
  (U+FFFC), probably from copy and paste.
- [ ] **Melody Lane author looks wrong.** `melody-lane-mystery-stories.html`
  lists the author as "Lilian Garis Grosset". "Grosset" is probably the
  publisher (Grosset & Dunlap) added by mistake.
- [ ] **`mystery-and-adventure-burt.html` has a visible note.** Its notes begin
  "FIX - What was the original series name and publisher." Find the answer,
  then remove the note.
- [ ] **Goodreads links (30 pages).** These links are commented out until the
  real URLs are known. To restore one, put in the URL and delete the
  `<!--` and `-->` around it. See [Hidden Goodreads links](#hidden-goodreads-links).
- [ ] **Series overviews (13 pages).** These say "Series Overview Needed..."
  instead of notes. See [Series overview needed](#series-overview-needed).
- [ ] **Book summaries (318 pages).** These have no summary under any book.
  See [No book summaries](#no-book-summaries).
- [ ] **Genres marked `TBD` (114 pages).** See [Genres marked TBD](#genres-marked-tbd).
- [ ] **Spot-check the tags added on 2026-12-19.** Claude chose the series
  type and genres for 603 pages from each page's content. Check a sample,
  especially the 27 `mixed-series` and 5 `family-series` pages.

### Search

- [ ] **Watch the search file sizes.** `js/search-index.js` is about 540 KB
  (about 140 KB as sent by a web server, which compresses it) and loads with
  the home page; `js/search-notes.js` is about 790 KB and loads in the
  background. Check them as the collection grows.

### Publishing

- [ ] **Run `python3 tools/update-site.py` after editing pages,** then
  commit: it updates the page heads, search data and sitemap. Pushing to
  `main` publishes the site.
- [ ] **Check Google Search Console in about a week** (around 2026-12-27):
  Indexing → Pages shows how many pages Google has indexed and why any
  aren't. "Discovered – currently not indexed" is normal for a new site.
- [ ] **Recheck speed** with PageSpeed Insights (pagespeed.web.dev). First
  test on 2026-12-19 (mobile): home page 76, series pages 99; SEO 100.
- [ ] **`www` redirect.** `www.juvenilebookseries.com` shows the site instead
  of redirecting to `juvenilebookseries.com`. Harmless (canonical links point
  Google to the main address); recheck later.


### Housekeeping

- [ ] **The search index doesn't rebuild on its own.** Run
  `python3 tools/build-search-index.py` after editing pages, or add a check that
  reminds you before each commit.
- [ ] **Tags aren't checked automatically.** Add a check (for example in the
  rebuild tool) that warns about genres not in `series-tags.md`, more than 4
  genres, a `data-series-id` that doesn't match the file name, or stray text
  after `<body>`.
- [ ] **Some file names run words together,** like `frontierboys.html`,
  `princesspolly.html` and `hunniwellboys.html`. They follow the hyphen rule,
  but `frontier-boys.html` would be easier to read.

---

## Files that need fixing

Single pages with a specific problem. Pages with a shared problem, such as a
missing summary, are under [Missing information](#missing-information).

| File | Problem |
|------|---------|
| `pages/series/jack-harkaway-library.html` | Same title as `jack-harkaway-series.html` |
| `pages/series/jack-harkaway-series.html` | Same title as `jack-harkaway-library.html` |
| `pages/series/frontier-series.html` | Heading and notes may belong to a different series |
| `pages/series/mystery-and-adventure-burt.html` | Visible "FIX" note in the notes |
| `pages/series/terry-and-the-pirates.html` | Series type may be wrong |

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

`alvin-fernald`, `bob-knight`, `boys-adventure-series-whitman`, `boys-book-of`, `brad-forrest-adventure`, `camp-and-trail`, `chicken-little-jane`, `eagle-lake`, `frank-and-andy`, `frontierboys`, `gmans-son`, `jack-heaton-series`, `jack-straw`, `little-woodcrafters`, `log-cabin-to-white-house`, `motion-picture-comrades`, `motor-boys-series`, `moving-picture-boys-appleton`, `ned-beals-series`, `noank-series`, `pacific-series`, `prue-series`, `radio-boys-duffield`, `red-gilbert`, `roger-baxter`, `skylarking-comrades`, `uncle-sam`, `united-states-midshipman`, `white-ribbon-boys`, `whitman-2300`

</details>

### Series overview needed

<details>
<summary>Pages (13 pages)</summary>

`boy-scouts-lerrigo`, `highwood-series`, `hillsfield-series`, `jim-ellis-series`, `joyce-and-the-secret-squadron`, `kidnapped-campers`, `mace-donegan-series`, `margery-morris-series`, `princesspolly`, `rival-campers`, `walt-henley`, `western-and-adventure`, `whitman-2300`

</details>

### Genres marked TBD

<details>
<summary>Pages (114 pages)</summary>

`boy-donald`, `boys-book-of`, `brenda-starr`, `brother-and-sister`, `buddy-books-for-boys`, `bunny-brown-and-his-sister-sue`, `captain-becky`, `career-stories-for-girls`, `carter-girls`, `chicken-little-jane`, `christy-drayton`, `cinda-hollister`, `corner-house-girls`, `cricket-series`, `curlytops-series`, `dandelion-cottage`, `danny-dunn`, `dick-and-daisy`, `dick-and-dolly`, `doctors-little-girl`, `donna-parker`, `dorothy-chester`, `dorothy-dainty`, `dot-and-dash`, `dotty-dimple`, `dria-meredith`, `elizabeth-ann`, `ethel-morton`, `felicia-series`, `five-little-peppers`, `flaxie-frizzle`, `flyaways-series`, `forest-friends`, `four-corners`, `four-little-blossoms`, `friendly-animal`, `friendly-terrace`, `girl-chums-burt`, `girl-comrades`, `glen-hazard-books`, `goldsmith-girls-series`, `grandpas-little-girls`, `greenacres-series`, `gypsy-breynton`, `happy-books-for-happy-girls`, `harry-harding-series`, `headline-books-for-girls`, `helping-hand`, `high-benton`, `hildegarde-series`, `honey-bunch`, `jack-hazard-series`, `jane-stuart-series`, `janice-day-series`, `jean-craig-series`, `jeanne-series`, `jerry-jake-series`, `jolly-good-times`, `jordon-family`, `josephine-lawrence-stories`, `joyce-payton-series`, `judy-jordan-series`, `julia-redfern-series`, `kathies-stories-for-young-people`, `kiddie-wonder`, `knee-time-animal-stories`, `lend-a-hand-boys`, `letty-grey-series`, `lilian-garis-books`, `linda-lane-series`, `little-colonel-series`, `little-jack-rabbit`, `little-journeys-to-happyland`, `little-prudy-series`, `little-prudys-flyaway`, `little-red-house`, `little-runaways`, `little-washingtons`, `lucky-bob-series`, `mace-donegan-series`, `maida-series`, `make-believe-stories`, `margaret-series`, `margery-morris-series`, `marjorie-maynard-series`, `marjorie-philips-series`, `mary-jane-series`, `merryvale-boys-series`, `merryvale-girls-series`, `mildred-keith-series`, `mitten-series`, `mushroom-planet`, `nancy-kimball-series`, `old-farm-series`, `orphelines-series`, `parri-macdonald-series`, `patty-and-ginger`, `patty-fairfield`, `peggy-lane-series`, `peter-pocket-series`, `polly-prentiss-series`, `pop-guns-series`, `princesspolly`, `prue-series`, `puss-in-boots-series`, `quinnebasset-girls-series`, `rainford-series`, `randy-series`, `red-gilbert`, `roy-hillman`, `ruby-and-ruthie`, `safety-first-club`, `sheldon-six`, `sherburne`

</details>

### No book summaries

<details>
<summary>Pages (318 pages)</summary>

`alger-series-street-smith`, `all-american-sports`, `altemus-little-men-and-women`, `american-history-makers`, `auto-boys`, `basketball`, `ben-and-bentie`, `big-league`, `bill-brown`, `billabong`, `bird-boys`, `bob-hanson`, `bonita-granville`, `bound-to-win-donohue`, `bound-to-win-ellis`, `bound-to-win-stratemeyer`, `bound-to-win-street-and-smith`, `bowc-club`, `boy-allies-of-the-army`, `boy-globe-trotters`, `boy-scout-books-shaler`, `boy-scout-durston-1921`, `boy-scout-durston-1927`, `boy-scout-eaton`, `boy-scout-explorers`, `boy-scout-griggs`, `boy-scout-lee`, `boy-scout-life`, `boy-scout-ralphson`, `boy-scout-sherman`, `boy-scout-victor`, `boy-scouts-blaine`, `boy-scouts-durston-1921`, `boy-scouts-durston-maitland`, `boy-scouts-fletcher`, `boy-scouts-lerrigo`, `boy-scouts-otis-sabin`, `boy-spies`, `boy-travellers`, `boys-adventure-series-saalfield`, `boys-big-game`, `boys-book-of`, `boys-of-liberty-street-and-smith`, `boys-own-library-street-and-smith`, `boys-pioneer`, `boys-story-of-the-army`, `braden-series`, `brains-benton-morgan`, `brains-benton-verral`, `brave-and-bold-street-and-smith`, `brenda-starr`, `bright-and-bold`, `brooklyn-dodgers-series`, `brother-and-sister`, `buck-jones`, `buddy-books-for-boys`, `buddy-books-garis`, `buffalo-bill`, `bungalow-boys`, `bunny-brown-and-his-sister-sue`, `camp-and-canoe`, `camp-brady`, `camp-fire-boys-hoover`, `camp-fire-girls-frey`, `camp-fire-girls-lowe`, `camp-fire-girls-sanderson`, `camp-fire-girls-stewart`, `camp-fire-girls-vandercook`, `campbell-family`, `canoe-and-campfire`, `captain-becky`, `career-stories-for-girls`, `carter-girls`, `catamount-camp`, `channery-series`, `cheltham-series`, `chester-boys`, `chicken-little-jane`, `cinda-hollister`, `circus-boys`, `civil-war-altsheler`, `clint-webb`, `cloud-patrol`, `colonial-stratemeyer`, `colonial-tomlinson`, `connie-blair`, `connie-morgan`, `conquest-of-the-us`, `cooper-lake`, `corner-house-girls`, `cricket-series`, `curlytops-series`, `dan-carter-books`, `dandelion-cottage`, `danny-dunn`, `dare-boys`, `darewell-chums`, `dave-darrin-hancock`, `dave-dashaway`, `dave-fearless`, `dave-porter`, `david-series`, `deep-sea-hunters`, `deep-sea-series`, `dick-and-daisy`, `dick-and-dolly`, `dick-hamilton`, `dick-kent`, `dick-tracy`, `dick-travers`, `dig-allen`, `doctors-little-girl`, `don-hale`, `don-winslow`, `donna-parker`, `dorothy-dainty`, `dorothy-dale`, `dorothy-dixon`, `dot-and-dash`, `dotty-dimple`, `dreadnought-boys`, `dria-meredith`, `eagle-lake`, `eagle-scout`, `eddie-wilson`, `elizabeth-ann`, `elm-island`, `encyclopedia-brown`, `ethel-morton`, `ethridge-acres`, `every-boys-library-bsa`, `every-boys-mystery-series`, `exploration-series`, `fairview-boys`, `faith-palmer`, `felicia-series`, `ferry-hill`, `fighters-for-freedom`, `fighting-for-the-flag`, `five-boys`, `five-chums`, `five-little-peppers`, `five-little-starrs`, `five-yard-fuller`, `flag-and-frontier`, `flaxie-frizzle`, `flyaways-series`, `flying-boys`, `flying-machine-boys`, `flying-stories`, `football-eleven`, `foreign-adventure`, `forest-and-prairie`, `forest-friends`, `fortune-hunters`, `four-corners`, `frank-allen`, `frank-and-andy`, `frank-merriwell`, `franklin-high`, `freddy-carr`, `french-and-indian-war`, `friendly-animal`, `friendly-terrace`, `frontier-series`, `frontierboys`, `fun-loving-gang`, `garry-grayson`, `gasoline-alley`, `gene-autry`, `gh-college-girls`, `gh-high-school-girls`, `gh-overland-riders`, `gh-overseas`, `ginger-rogers`, `ginny-gordon`, `girl-chums-burt`, `girl-comrades`, `girl-scout-country-life`, `girl-scouts-lavell`, `girl-scouts-mystery`, `girl-scouts-vandercook`, `girls-of-central-high`, `glen-hazard-books`, `gmans-son`, `gmen-series`, `golden-boy-palmer`, `golden-boys-wyman`, `goldsmith-girls-series`, `grandpas-little-girls`, `great-american-industries-stratemeyer`, `great-american-industries-weir`, `great-brain`, `great-grandmothers-girls`, `great-indian-chiefs`, `great-mcgoniggle`, `great-river`, `great-west-altsheler`, `great-west-sabin`, `greenacres-series`, `greycliffe-girls`, `gridiron-series`, `gypsy-breynton`, `hank-winton-series`, `hardy-boys-original`, `headline-books-for-girls`, `helen-grant-series`, `helping-hand`, `henley-schoolboys`, `herb-kent-series`, `herbert-series`, `hester-series`, `hickory-ridge-boy-scouts`, `high-benton`, `highwood-series`, `hildegarde-series`, `hillsfield-series`, `hillton-series`, `hilltop-boys`, `historical-tales-series`, `hockey-series`, `home-run-series`, `homer-price`, `honey-bunch`, `hot-off-the-gridiron`, `hunniwellboys`, `hurricane-kids-series`, `indian-series`, `iron-boys`, `island-boys-series`, `island-series`, `ivy-hall`, `jack-armstrong`, `jack-books`, `jack-hall`, `jack-harkaway-library`, `jack-harkaway-series`, `jack-hazard-series`, `jack-heaton-series`, `jack-hildreth-series`, `jack-race`, `jack-ranger`, `jane-stuart-series`, `janice-day-series`, `jean-craig-series`, `jean-mary-series`, `jeanne-series`, `jerry-jake-series`, `jim-ellis-series`, `jim-spurling-series`, `jimmy-kirkland-series`, `joe-strong-series`, `john-payne-series`, `jordon-family`, `joseph-hale-series`, `josephine-lawrence-stories`, `joyce-and-the-secret-squadron`, `joyce-payton-series`, `judy-garland-series`, `kathies-stories-for-young-people`, `kid-from-tomkinsville`, `kiddie-wonder`, `knockabout-club`, `labrador-wilds-series`, `lilian-garis-books`, `little-maid-series`, `little-orphan-annie`, `lucky-series`, `lure-of-the-north-books`, `mace-donegan-series`, `margery-morris-series`, `mark-and-bud-champion-mysteries`, `mary-lee`, `missionary-adventure-series`, `motor-matt`, `movie-boys-series-appleton`, `mystery-and-adventure-burt`, `mystery-and-adventure-saalfield`, `mystery-series-ware`, `nancy-drew-case-files`, `nancy-drew-original`, `navy-boys-otis`, `newspaper-boys-series`, `northland-series`, `northwest-series`, `our-own-land`, `peggy-stewart-series`, `plupy-stories`, `polly-the-powers-model`, `princesspolly`, `radio-boys-duffield`, `railroad-series-stevenson`, `roy-rogers`, `sherburne`, `shirley-temple`, `smilin-jack`, `somewhere-series`, `st-timothys`, `stars-and-stripes-over-there`, `steve-knight-flying-stories`, `stratemeyer-popular-series`, `submarine-boys`, `sunny-boy`, `ted-marsh`, `tom-cardiff`, `tom-hunter`, `tommy-rockford`, `two-little-fellows`, `uncle-sams-army-boys`, `venture-boys`, `walt-henley`, `western-and-adventure`, `whitman-1500`, `whitman-2300`, `winner-series`, `young-birdmen`, `young-heroes-library`, `young-heroes-of-our-navy`

</details>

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
