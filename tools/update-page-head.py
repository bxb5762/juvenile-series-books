"""Write the <head> of every page: title, description and links for search
engines, browsers and link previews.

Run after adding or editing series pages (along with build-search-index.py):

    python3 tools/update-page-head.py

Requires BeautifulSoup:  pip3 install beautifulsoup4

Series pages get:
  title        "<series> — <author> | Juvenile Series Books"
  description  the start of the page's notes (whole sentences, at most 160
               characters), or, when the notes are only a placeholder such as
               "Series Overview Needed...", a summary built from the books:
               "Tom Swift Series by Victor Appleton: 40 books, 1910–1941.
               Includes Tom Swift and His Motor-Cycle, ..."
The home page, the complete list and the other-sites page get fixed text
(HOME, LIST and OTHER below).

Every page also gets: a canonical link (its address on BASE_URL), the site
icons, Open Graph tags for link previews (title, description, the share image
assets/images/social-card.png), font preloads and the css/main.css link, and
on the home page a schema.org WebSite block with the site name.

These lines are rewritten on every run; the rest of each page is left exactly
as it is. Running it twice changes nothing the second time.
"""
import glob, html, json, os, re, sys
from bs4 import BeautifulSoup, Comment

SITE = 'Juvenile Series Books'
BASE_URL = 'https://juvenilebookseries.com/'   # the live site; canonical and share links use it
MAX_DESC = 160           # Google shows roughly the first 155-160 characters
MIN_NOTES = 70           # shorter notes aren't enough to describe a series

HOME = (f'{SITE} | American Girls’ and Boys’ Series Books, 1880–1960',
        'Search and browse American girls’ and boys’ series books from '
        '1880–1960: {count} series, with their books, authors, publishers '
        'and notes.')
LIST = (f'Complete Series List | {SITE}',
        'All {count} juvenile series in the collection, A–Z, from the Bobbsey '
        'Twins to Tom Swift: American girls’ and boys’ series books, 1880–1960.')
OTHER = (f'Other Series Book Sites | {SITE}',
         'Other websites for vintage juvenile series books: series catalogs, '
         'collector guides for single series, free e-books and booksellers.')

PLACEHOLDERS = re.compile(r'(?i)^(series overview needed|xxx|no notes|no information|fix\b)')
# Words ending in "." that don't end a sentence.
ABBREV = re.compile(r'(?:\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Co|Bros|Inc|Ltd|Vol|vs|No|Mt|Ft|Capt|Lt|Lieut|Com|Comdr|Cmdr|Sgt|Maj|Adm|Gen|Col|Rev|Prof|Hon|Pvt|Ens)|\b[A-Z])$')


def clean(text):
    return ' '.join(text.split())


def sentences(text):
    """Split text into sentences, keeping abbreviations and initials whole."""
    out, start = [], 0
    for m in re.finditer(r'[.!?]["”’)]?(?=\s+["“(]?[A-Z0-9])', text):
        before = text[start:m.start()]
        if ABBREV.search(before):
            continue
        out.append(text[start:m.end()].strip())
        start = m.end()
    rest = text[start:].strip()
    if rest:
        out.append(rest)
    return out


def shorten(text, limit=MAX_DESC):
    """Whole sentences up to `limit`; else cut at a word and add "…"."""
    text = clean(text)
    if len(text) <= limit:
        return text
    out = ''
    for s in sentences(text):
        if len(out) + len(s) + 1 > limit:
            break
        out = (out + ' ' + s).strip()
    if len(out) >= MIN_NOTES:   # a very short first sentence isn't enough
        return out
    cut = text[:limit - 1].rsplit(' ', 1)[0].rstrip(',;:—–- ')
    return cut + '…'


def notes_text(soup):
    """The notes, without links ("Goodreads URL") or HTML comments."""
    notes = soup.select_one('.notes-content')
    if not notes:
        return ''
    for el in notes.find_all(string=lambda s: isinstance(s, Comment)):
        el.extract()
    for a in notes.find_all('a'):
        a.decompose()
    return clean(notes.get_text(' '))


def books_summary(title, author, soup):
    entries = soup.select('.book-entry')
    books = [clean(e.select_one('.book-entry-title').get_text(' '))
             for e in entries if e.select_one('.book-entry-title')]
    years = []
    for e in entries:
        meta = e.select_one('.book-entry-meta')
        m = re.match(r'(\d{4})', clean(meta.get_text(' ')) if meta else '')
        if m:
            years.append(int(m.group(1)))
    head = title + (f' by {author}' if author else '')
    n = len(books)
    facts = [f'{n} book' + ('' if n == 1 else 's')] if n else []
    if years:
        lo, hi = min(years), max(years)
        facts.append(str(lo) if lo == hi else f'{lo}–{hi}')
    text = head + (': ' + ', '.join(facts) + '.' if facts else '.')
    if books:
        # "Includes A, B, C…", stopping before the limit
        listed = ''
        for b in books:
            # drop "; or, The ..." subtitles to fit more titles
            b = re.split(r';\s*or,', b)[0].strip()
            nxt = (listed + ', ' + b) if listed else b
            if len(text) + len(' Includes ') + len(nxt) + 1 > MAX_DESC:
                break
            listed = nxt
        if listed:
            more = len(books) > listed.count(', ') + 1
            text += ' Includes ' + listed + ('…' if more else '.')
    return shorten(text)


def describe_series(soup):
    title = clean(soup.select_one('.series-hero h1').get_text(' '))
    author_el = soup.select_one('.series-hero .series-author')
    author = re.sub(r'^By\s+', '', clean(author_el.get_text(' '))) if author_el else ''
    # Three or more authors: name the first, so the title stays readable.
    names = [a.strip() for a in author.split(',') if a.strip()]
    byline = f'{names[0]} and others' if len(names) >= 3 else author
    page_title = f'{title} — {byline} | {SITE}' if author else f'{title} | {SITE}'
    notes = notes_text(soup)
    summary = books_summary(title, author, soup)
    if len(notes) >= MIN_NOTES and not PLACEHOLDERS.match(notes):
        return page_title, shorten(notes), summary
    return page_title, summary, summary


# Everything this tool writes into <head>. Lines of these kinds are removed
# and written again on every run, so the head stays consistent.
MANAGED = re.compile(
    r'^[ \t]*(?:'
    r'<title>.*?</title>'
    r'|<meta\b[^>]*(?:name="description"|property="og:|name="twitter:)[^>]*>'
    r'|<link\b[^>]*rel="(?:stylesheet|canonical|icon|apple-touch-icon|preconnect|preload)"[^>]*>'
    r'|<script type="application/ld\+json">.*?</script>'
    r')[ \t]*\n', re.S | re.M)


def head_block(kind, page_title, desc, url, prefix, close, indent):
    """The managed <head> lines for one page."""
    a = lambda s: html.escape(s, quote=True)
    og_title = page_title.replace(f' | {SITE}', '') if kind != 'home' else SITE
    lines = [
        f'<title>{html.escape(page_title, quote=False)}</title>',
        f'<meta name="description" content="{a(desc)}"{close}',
        f'<link rel="canonical" href="{url}"{close}',
        f'<link rel="icon" href="{prefix}favicon.ico" sizes="48x48"{close}',
        f'<link rel="icon" href="{prefix}assets/images/icons/favicon.svg" type="image/svg+xml"{close}',
        f'<link rel="apple-touch-icon" href="{prefix}assets/images/icons/apple-touch-icon.png"{close}',
        f'<meta property="og:type" content="website"{close}',
        f'<meta property="og:site_name" content="{SITE}"{close}',
        f'<meta property="og:title" content="{a(og_title)}"{close}',
        f'<meta property="og:description" content="{a(desc)}"{close}',
        f'<meta property="og:url" content="{url}"{close}',
        f'<meta property="og:image" content="{BASE_URL}assets/images/social-card.png"{close}',
        f'<meta property="og:image:width" content="1200"{close}',
        f'<meta property="og:image:height" content="630"{close}',
        f'<meta name="twitter:card" content="summary_large_image"{close}',
        f'<link rel="preload" href="{prefix}assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin{close}',
        f'<link rel="preload" href="{prefix}assets/fonts/lora-latin.woff2" as="font" type="font/woff2" crossorigin{close}',
        f'<link rel="stylesheet" href="{prefix}css/main.css"{close}',
    ]
    if kind == 'home':
        data = {'@context': 'https://schema.org', '@type': 'WebSite',
                'name': SITE, 'url': BASE_URL, 'description': desc}
        lines.append('<script type="application/ld+json">')
        lines.append(json.dumps(data, ensure_ascii=False, indent=2).replace('\n', '\n' + indent))
        lines.append('</script>')
    return ''.join(f'{indent}{line}\n' for line in lines)


def set_head(raw, kind, page_title, desc, url, prefix):
    """Replace the managed lines in <head>, keeping everything else as is."""
    head_end = raw.index('</head>')
    head, rest = raw[:head_end], raw[head_end:]
    vp = re.search(r'^([ \t]*)<meta\b[^>]*name="viewport"[^>]*>[ \t]*\n', head, re.M)
    if not vp:
        raise ValueError('no viewport meta')
    indent = vp.group(1)
    close = ' />' if re.search(r'/>', vp.group(0)) else '>'
    before, after = head[:vp.end()], head[vp.end():]
    before = MANAGED.sub('', before)
    after = MANAGED.sub('', after)
    return before + head_block(kind, page_title, desc, url, prefix, close, indent) + after + rest


def main(root):
    changed = 0
    series = sorted(glob.glob(os.path.join(root, 'pages/series/*.html')))
    count = len(series)
    jobs = [(p, 'series', None) for p in series]
    jobs.append((os.path.join(root, 'index.html'), 'home', HOME))
    jobs.append((os.path.join(root, 'pages/complete-series-list.html'), 'list', LIST))
    jobs.append((os.path.join(root, 'pages/other-sites.html'), 'list', OTHER))
    heads = {}
    for path, kind, fixed in jobs:
        if fixed:
            heads[path] = (fixed[0], fixed[1].format(count=count), '')
        else:
            raw = open(path, encoding='utf-8').read()
            heads[path] = describe_series(BeautifulSoup(raw, 'html.parser'))
    # Related series sometimes share the same notes. Each page needs its own
    # description, so those pages use their book summary instead.
    seen = {}
    for path, (_, desc, _) in heads.items():
        seen.setdefault(desc, []).append(path)
    for desc, paths in seen.items():
        if len(paths) > 1:
            for path in paths:
                t, _, summary = heads[path]
                if summary:
                    heads[path] = (t, summary, summary)
    for path, kind, _ in jobs:
        rel = os.path.relpath(path, root).replace(os.sep, '/')
        url = BASE_URL if rel == 'index.html' else BASE_URL + rel
        prefix = '../' * rel.count('/')
        raw = open(path, encoding='utf-8').read()
        page_title, desc, _ = heads[path]
        new = set_head(raw, kind, page_title, desc, url, prefix)
        if new != raw:
            with open(path, 'w', encoding='utf-8') as fh:
                fh.write(new)
            changed += 1
    print(f'checked {len(jobs)} pages, updated {changed}')


if __name__ == '__main__':
    # Site root defaults to the folder above tools/, so this runs from anywhere.
    main(sys.argv[1] if len(sys.argv) > 1 else
         os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
