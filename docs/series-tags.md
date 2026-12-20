# Series Page Tags

The reference list of tags that go on every series page: the allowed series
types and genres, and how to write them. When you tag a page, take the values
from here.

For open tagging work (pages still marked `TBD`, tags to review), see
[TODO.md](TODO.md). To start a new series page, copy
[`templates/book-series-template.html`](../templates/book-series-template.html);
it has these tags ready to fill in.

---

## The body tag

Every page in `pages/series/` starts its `<body>` tag like this:

```html
<body
    data-page-id="series-page"
    data-series-id="glenloch-girls"
    data-series-type="girls-series"
    data-genres="travel camp"
  >
```

| Attribute | Value |
|-----------|-------|
| `data-page-id` | Always `series-page`. |
| `data-series-id` | The page's file name without `.html`, e.g. `glenloch-girls.html` → `glenloch-girls`. If you rename the file, change this too. |
| `data-series-type` | Exactly one [series type](#series-types). |
| `data-genres` | 1 to 4 [genres](#genres), separated by spaces, or `TBD`. |

Rules:

- **At most 4 genres.** Put the most important one first.
- **Use `TBD` when you can't tell** what the genre is. Don't guess, and don't
  mix `TBD` with real genres.
- **Use only values from the lists below.** To add a genre, add it to the list
  first, then use it on pages.
- **Keep the layout:** one attribute per line, and the closing `>` on its own
  line. Make sure there's exactly one `<body>` tag and that nothing sits
  between it and `<header>`, because stray text there shows up on the page.

---

## Series types

| Value | Use it when | Examples |
|-------|-------------|----------|
| `boys-series` | The main characters are boys, and the books were written for boys. | Hardy Boys, Rover Boys, Tom Swift |
| `girls-series` | The main characters are girls, and the books were written for girls. | Nancy Drew, Ruth Fielding, Camp Fire Girls |
| `mixed-series` | The series has both boy and girl main characters, such as a brother-and-sister pair or a group of children. | Bunny Brown and His Sister Sue, Six Little Bunkers, Riddle Club |
| `family-series` | The stories follow a whole family rather than one main character. | Five Little Peppers, Sheldon Six, Campbell Family |

---

## Genres

32 genres, in alphabetical order:

| Genre | Use it for |
|-------|------------|
| `adventure` | General action and adventure, when nothing more specific fits |
| `aviation` | Airplanes, pilots, airships, air mail |
| `baseball` | Baseball stories |
| `boarding-school` | Life at a boarding school, academy or military school |
| `boy-scout` | Boy Scouts of America series by name |
| `camp` | Summer camps and camping trips |
| `college` | College and university life |
| `detective-fiction` | A detective character solving crimes |
| `domestic-fiction` | Home and family life, everyday childhood |
| `exploration` | Expeditions, lost worlds, unexplored places |
| `football` | Football stories |
| `funny` | Mainly humorous stories |
| `girl-scout` | Girl Scouts series by name |
| `historical-fiction` | Stories set in a real past period or event |
| `hunting` | Hunting, trapping, big game |
| `military` | Soldiers, sailors, cadets, armed forces life |
| `motor-adventure` | Cars, motorboats and other motor vehicles |
| `motorcycle` | Motorcycles |
| `mystery` | A mystery to solve |
| `outdoor-adventure` | Woods, mountains, rivers, wilderness living |
| `radio` | Wireless radio and radio technology |
| `railroad` | Railroads and railroad work |
| `ranch` | Ranch life |
| `school-story` | Day school or high school life |
| `science-fiction` | Inventions, space, future technology |
| `scouting` | Scouting in general, including Camp Fire and similar groups |
| `sea-story` | Ships, sailors, the ocean |
| `sports` | Sports in general, or sports other than baseball and football |
| `travel` | Travel to other places and countries |
| `war` | A real or imagined war |
| `western` | The American West, cowboys, the frontier |
| `woodcraft` | Woodcraft, nature lore, wilderness skills |

`science-fiction`, `motor-adventure`, `radio` and `domestic-fiction` were added
to the list on 2026-12-19, because older pages already used them.

---

## Checking the tags

`python3 tools/check-pages.py` (run first by `tools/update-site.py`) checks
every page against the tables above: an unknown or misspelled series type or
genre, a repeated genre, more than 4 genres, `TBD` mixed with genres, or a
`data-series-id` that doesn't match the file name. To add a genre, add a row
to the Genres table first.

To list every genre in use and how many pages use it:

```sh
grep -ho 'data-genres="[^"]*"' pages/series/*.html \
  | sed 's/data-genres="//;s/"//' | tr ' ' '\n' | sort | uniq -c | sort -rn
```
