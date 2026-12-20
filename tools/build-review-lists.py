"""Write docs/review-lists.md: series pages that need work, as lists to go
through later.

    python3 tools/build-review-lists.py

Lists:
- Needs review: pages with a hidden note <!-- NEEDS-REVIEW: what to check -->
- Genres marked TBD: pages whose data-genres is TBD
- No book summaries: pages where no book has a summary (book-entry-blurb)

The file is rebuilt from the pages each time; don't edit it by hand. Needs
BeautifulSoup (pip3 install beautifulsoup4).
"""
import glob, os, re, sys
from bs4 import BeautifulSoup

REVIEW = re.compile(r'<!--\s*NEEDS-REVIEW:?\s*(.*?)\s*-->', re.S)
TYPES = {'boys-series': 'Boys', 'girls-series': 'Girls',
         'mixed-series': 'Boys & Girls', 'family-series': 'Family'}


def text(el):
    return ' '.join(el.get_text().split()) if el else ''


def cell(s):
    return s.replace('|', '\\|')


def page_info(path):
    raw = open(path, encoding='utf-8').read()
    soup = BeautifulSoup(raw, 'html.parser')
    body = soup.body
    books = soup.select('li.book-entry')
    years = sorted(int(m.group()) for b in books
                   for m in [re.search(r'\b1[89]\d\d|\b20\d\d', text(b.select_one('.book-entry-meta')))] if m)
    author = re.sub(r'^By\s+', '', text(soup.select_one('.series-author')))
    return {
        'file': os.path.basename(path),
        'title': text(soup.h1),
        'author': author,
        'type': TYPES.get(body.get('data-series-type', ''), body.get('data-series-type', '')),
        'genres': body.get('data-genres', '').split(),
        'books': len(books),
        'blurbs': sum(1 for b in books if b.select_one('.book-entry-blurb')),
        'years': f'{years[0]}–{years[-1]}' if len(years) > 1 and years[0] != years[-1]
                 else (str(years[0]) if years else ''),
        'review': [' '.join(m.split()) for m in REVIEW.findall(raw)],
    }


def sort_key(title):
    """A-Z as on the site: ignore a leading The/A/An, "(The)" and punctuation."""
    t = re.sub(r'^[^\w]+', '', title.lower())
    t = re.sub(r'^(?:\(the\)|the|an?)\s+', '', t)
    return re.sub(r'^[^\w]+', '', t)


def pages_count(n):
    return f'{n} page' if n == 1 else f'{n} pages'


def link(p):
    return f'[{cell(p["title"] or p["file"])}](../pages/series/{p["file"]})'


def table(header, rows):
    out = ['| ' + ' | '.join(header) + ' |', '|' + '---|' * len(header)]
    out += ['| ' + ' | '.join(r) + ' |' for r in rows]
    return '\n'.join(out)


def main(root):
    pages = [page_info(p) for p in sorted(glob.glob(os.path.join(root, 'pages/series/*.html')))]
    pages.sort(key=lambda p: sort_key(p['title'] or p['file']))
    review = [p for p in pages if p['review']]
    tbd = [p for p in pages if p['genres'] == ['TBD']]
    no_blurbs = [p for p in pages if p['books'] and not p['blurbs']]

    parts = [
        '# Review lists',
        '',
        'Series pages that need work. Built from the pages by '
        '`tools/build-review-lists.py` (run by `tools/update-site.py`), so '
        "don't edit this file by hand: fix a page, rerun the tool, and the "
        'page drops off its list.',
        '',
        f'- [Needs review](#needs-review): {pages_count(len(review))}',
        f'- [Genres marked TBD](#genres-marked-tbd): {pages_count(len(tbd))}',
        f'- [No book summaries](#no-book-summaries): {pages_count(len(no_blurbs))}',
        '',
        '## Needs review',
        '',
        'Pages with a hidden note `<!-- NEEDS-REVIEW: what to check -->`. '
        "Visitors don't see it; remove it once the question is settled.",
        '',
        table(['Series', 'What to check'],
              [[link(p), cell('; '.join(p['review']) or '(no details)')] for p in review])
        if review else '_None._',
        '',
        '## Genres marked TBD',
        '',
        '`data-genres="TBD"`: choose up to 4 genres from `docs/series-tags.md`.',
        '',
        table(['Series', 'Author', 'Type', 'Books', 'Years'],
              [[link(p), cell(p['author']), p['type'], str(p['books']), p['years']] for p in tbd]),
        '',
        '## No book summaries',
        '',
        'No book on the page has a summary (`book-entry-blurb`).',
        '',
        table(['Series', 'Author', 'Type', 'Books', 'Years'],
              [[link(p), cell(p['author']), p['type'], str(p['books']), p['years']] for p in no_blurbs]),
        '',
    ]
    path = os.path.join(root, 'docs/review-lists.md')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(parts))
    print(f'wrote docs/review-lists.md: {len(review)} needs review, '
          f'{len(tbd)} genres TBD, {len(no_blurbs)} no book summaries')


if __name__ == '__main__':
    # Site root defaults to the folder above tools/, so this runs from anywhere.
    main(sys.argv[1] if len(sys.argv) > 1 else
         os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
