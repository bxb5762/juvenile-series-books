"""Rebuild js/search-index.js from the pages in pages/series/.

Run after adding, removing, or editing series pages:

    python3 tools/build-search-index.py

Requires BeautifulSoup:  pip3 install beautifulsoup4

Only pages linked from pages/complete-series-list.html are indexed, so search and
the browse list always agree. Unlisted pages and broken list links are reported.
Writes two files:
  js/search-index.js  SEARCH_INDEX: title, author, file, type, genres, count,
                      years, books, publishers (one record per series)
  js/search-notes.js  SEARCH_NOTES: {file: full notes text}, loaded by the
                      home page in the background
"""
import glob, json, os, re, sys
from bs4 import BeautifulSoup

YEAR = re.compile(r'^\d{4}s?$')

def clean(el):
    return ' '.join(el.get_text().split()) if el else ''

# Publisher names that contain a comma: "Lothrop, Lee & Shepard",
# "Little, Brown & Co.", "Dodd, Mead & Co." and so on. When a comma-separated
# piece follows one of these first words, it is part of the same name.
COMMA_NAMES = {'lothrop', 'lothrop lee', 'little', 'dodd', 'doubleday', 'duell',
               'farrar', 'harcourt', 'holt', 'small', 'ward'}
# A piece like "& Shepard", "Inc." or "Publisher" also belongs to the name before it.
NAME_TAIL = re.compile(r'(?i)^(&|and\b|inc\b|ltd\b|publishers?$)')

def split_publishers(text):
    """'Cupples & Leon, Grosset & Dunlap' -> two publishers, but
    'Lothrop, Lee & Shepard' stays one."""
    names = []
    for piece in (x.strip() for x in text.split(',')):
        if not piece:
            continue
        if names and (names[-1].lower() in COMMA_NAMES or NAME_TAIL.match(piece)):
            names[-1] += ', ' + piece
        else:
            names.append(piece)
    return names

def publishers_from(meta):
    parts = [p.strip() for p in meta.split('·')]
    if not parts or not YEAR.match(parts[0]):
        return []
    out = []
    for p in parts[1:]:
        if p and not re.match(r'(?i)(read it online|illustrated|by |frontispiece)', p):
            out += split_publishers(p)
    return out

def record(path, root):
    s = BeautifulSoup(open(path, encoding='utf-8'), 'html.parser')
    author = clean(s.select_one('.series-author'))
    author = re.sub(r'^By\s+', '', author)
    books, akas, pubs, years = [], [], [], []
    entries = s.select('.book-entry')
    for e in entries:
        t = clean(e.select_one('.book-entry-title'))
        if t: books.append(t)
        for a in e.select('.aka-title'):
            a = clean(a)
            if a and a not in akas: akas.append(a)
        meta = clean(e.select_one('.book-entry-meta'))
        y = re.match(r'(\d{4})s?\b', meta)
        if y: years.append(int(y.group(1)))
        for p in publishers_from(meta):
            if p not in pubs: pubs.append(p)
    # Book titles in series order first, then any alternate titles, so the
    # first few entries are always the series' first books.
    books += [a for a in akas if a not in books]
    notes = clean(s.select_one('.notes-content'))
    body = s.find('body') or {}
    genres = [g for g in body.get('data-genres', '').split() if g != 'TBD']
    return {
        'title': clean(s.select_one('.series-hero h1')),
        'author': author,
        'file': os.path.relpath(path, root).replace(os.sep, '/'),
        'type': body.get('data-series-type', ''),
        'genres': genres,
        'count': len(entries),
        'years': [min(years), max(years)] if years else [],
        'books': books,
        'publishers': pubs,
        'notes': notes,
    }

def write(path, name, data):
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(f'var {name}=')
        json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write(';\n')
    print(f'wrote {len(data)} records to {path} ({os.path.getsize(path) // 1024} KB)')

def main(root):
    on_disk = {os.path.basename(f) for f in glob.glob(os.path.join(root, 'pages/series/*.html'))}
    listing = open(os.path.join(root, 'pages/complete-series-list.html'), encoding='utf-8').read()
    listed = set(re.findall(r'href="series/([^"]+\.html)"', listing))
    for f in sorted(listed - on_disk):  print('  BROKEN list link:', f)
    for f in sorted(on_disk - listed):  print('  not listed (skipped):', f)
    files = [os.path.join(root, 'pages/series', f) for f in sorted(listed & on_disk)]
    recs = [record(f, root) for f in files]
    recs.sort(key=lambda r: r['title'].lower())
    # Two files: the notes (the largest part) load in the background after the
    # page is up, so title, author, book and publisher search is ready sooner.
    notes = {r['file']: r.pop('notes') for r in recs}
    write(os.path.join(root, 'js/search-index.js'), 'SEARCH_INDEX', recs)
    write(os.path.join(root, 'js/search-notes.js'), 'SEARCH_NOTES', notes)
    for r in recs:
        if not r['title'] or not r['books']:
            print('  check:', r['file'], '(missing title or books)')

if __name__ == '__main__':
    # Site root defaults to the folder above tools/, so this runs from anywhere.
    main(sys.argv[1] if len(sys.argv) > 1 else
         os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
