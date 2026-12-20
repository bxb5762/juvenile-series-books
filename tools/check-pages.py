"""Check every series page for tag and structure mistakes.

    python3 tools/check-pages.py

The allowed series types and genres are read from docs/series-tags.md, so
that file stays the one place they're defined.

Errors (the tool exits with status 1, and update-site.py stops):
- data-page-id isn't "series-page"
- data-series-id doesn't match the file name
- data-series-type isn't one of the series types
- data-genres is empty, has a genre not in the list, repeats one, has more
  than 4, or mixes TBD with real genres
- text directly inside <body> (outside the header, main and footer)
- not exactly one <h1>, or no books
- the complete list links to a page that doesn't exist
- a renamed-page redirect in 404.html points to a page that doesn't exist,
  or the old address still exists

Warnings (reported, but don't stop anything):
- a page that the complete list doesn't link to (left out of search)
- no "By ..." author line
- placeholder text visitors can see, like FIX or XXX (hidden comments are fine)

Needs BeautifulSoup (pip3 install beautifulsoup4).
"""
import glob, os, re, sys
from bs4 import BeautifulSoup, Comment, NavigableString

MAX_GENRES = 4
PLACEHOLDER = re.compile(r'\b(FIX|XXX|TODO|TBD)\b')


def allowed_tags(root):
    """(series types, genres) from the tables in docs/series-tags.md."""
    text = open(os.path.join(root, 'docs/series-tags.md'), encoding='utf-8').read()
    def section(title):
        m = re.search(rf'^## {title}\n(.*?)(?=^## |\Z)', text, re.S | re.M)
        if not m:
            sys.exit(f'docs/series-tags.md has no "## {title}" section')
        return set(re.findall(r'^\| `([a-z0-9-]+)` \|', m.group(1), re.M))
    types, genres = section('Series types'), section('Genres')
    if not types or not genres:
        sys.exit('could not read the series types or genres from docs/series-tags.md')
    return types, genres


def visible_text(el):
    """The text visitors see: no comments, scripts or styles."""
    parts = []
    for s in el.find_all(string=True):
        if isinstance(s, Comment) or s.parent.name in ('script', 'style'):
            continue
        parts.append(s)
    return ' '.join(' '.join(parts).split())


def check_page(path, types, genres):
    errors, warnings = [], []
    name = os.path.basename(path)[:-5]
    soup = BeautifulSoup(open(path, encoding='utf-8').read(), 'html.parser')
    body = soup.body
    if body is None:
        return ['no <body>'], []

    if body.get('data-page-id') != 'series-page':
        errors.append(f'data-page-id is "{body.get("data-page-id", "")}", should be "series-page"')
    if body.get('data-series-id') != name:
        errors.append(f'data-series-id is "{body.get("data-series-id", "")}", should be "{name}" (the file name)')
    t = body.get('data-series-type', '')
    if t not in types:
        errors.append(f'data-series-type "{t}" isn\'t one of: {", ".join(sorted(types))}')

    g = body.get('data-genres', '').split()
    if not g:
        errors.append('data-genres is empty (use TBD if unsure)')
    elif 'TBD' in g:
        if g != ['TBD']:
            errors.append(f'data-genres mixes TBD with genres: "{" ".join(g)}"')
    else:
        bad = [x for x in g if x not in genres]
        if bad:
            errors.append(f'genre(s) not in docs/series-tags.md: {", ".join(bad)}')
        if len(set(g)) != len(g):
            errors.append(f'data-genres repeats a genre: "{" ".join(g)}"')
        if len(g) > MAX_GENRES:
            errors.append(f'{len(g)} genres; the most is {MAX_GENRES}')

    stray = [s.strip() for s in body.children
             if isinstance(s, NavigableString) and not isinstance(s, Comment) and s.strip()]
    if stray:
        errors.append(f'text directly inside <body>: "{stray[0][:50]}"')

    h1 = soup.find_all('h1')
    if len(h1) != 1:
        errors.append(f'{len(h1)} <h1> headings (should be 1)')
    if not soup.select('li.book-entry'):
        errors.append('no books (li.book-entry)')
    if not soup.select_one('.series-author'):
        warnings.append('no author line (p.series-author)')

    main = soup.find('main')
    if main:
        m = PLACEHOLDER.search(visible_text(main))
        if m:
            warnings.append(f'visible placeholder text "{m.group()}"')
    return errors, warnings


def check_site(root):
    errors, warnings = [], []
    on_disk = {os.path.basename(f) for f in glob.glob(os.path.join(root, 'pages/series/*.html'))}
    listing = open(os.path.join(root, 'pages/complete-series-list.html'), encoding='utf-8').read()
    listed = set(re.findall(r'href="series/([^"]+\.html)"', listing))
    for f in sorted(listed - on_disk):
        errors.append(f'complete-series-list.html links to missing page series/{f}')
    for f in sorted(on_disk - listed):
        warnings.append(f'pages/series/{f} isn\'t in complete-series-list.html, so search and the sitemap skip it')
    not_found = open(os.path.join(root, '404.html'), encoding='utf-8').read()
    block = re.search(r'var moved = \{(.*?)\}', not_found, re.S)
    for old, new in re.findall(r"'(/[^']+\.html)'\s*:\s*'(/[^']+\.html)'",
                               block.group(1) if block else ''):
        if not os.path.exists(os.path.join(root, new.lstrip('/'))):
            errors.append(f'404.html redirects {old} to {new}, which doesn\'t exist')
        if os.path.exists(os.path.join(root, old.lstrip('/'))):
            errors.append(f'404.html redirects {old}, but that page still exists')
    return errors, warnings


def main(root):
    types, genres = allowed_tags(root)
    n_err = n_warn = 0
    pages = sorted(glob.glob(os.path.join(root, 'pages/series/*.html')))
    for path in pages:
        errors, warnings = check_page(path, types, genres)
        rel = os.path.relpath(path, root)
        for e in errors:
            print(f'  ERROR    {rel}: {e}')
        for w in warnings:
            print(f'  warning  {rel}: {w}')
        n_err += len(errors)
        n_warn += len(warnings)
    errors, warnings = check_site(root)
    for e in errors:
        print(f'  ERROR    {e}')
    for w in warnings:
        print(f'  warning  {w}')
    n_err += len(errors)
    n_warn += len(warnings)
    print(f'checked {len(pages)} pages: {n_err} errors, {n_warn} warnings')
    if n_err:
        sys.exit(1)


if __name__ == '__main__':
    # Site root defaults to the folder above tools/, so this runs from anywhere.
    main(sys.argv[1] if len(sys.argv) > 1 else
         os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
