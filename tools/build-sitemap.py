"""Write sitemap.xml and robots.txt for search engines.

    python3 tools/build-sitemap.py

The sitemap lists the home page, the complete series list, the other-sites
page and every series
page the complete list links to (the same pages search covers), each with the
date it last changed: the date of its last git commit, or today if it has
changes not yet committed. robots.txt allows everything and points search
engines to the sitemap.

No extra packages needed.
"""
import datetime, os, re, subprocess, sys
from xml.sax.saxutils import escape

BASE_URL = 'https://juvenilebookseries.com/'


def last_changed(root):
    """{path: 'YYYY-MM-DD'} from git: the latest commit date of each file."""
    out = subprocess.run(['git', 'log', '--format=%x00%cs', '--name-only', '--', '.'],
                         cwd=root, capture_output=True, text=True).stdout
    dates = {}
    for chunk in out.split('\x00')[1:]:
        lines = chunk.strip().split('\n')
        for path in lines[1:]:
            if path:
                dates.setdefault(path, lines[0])   # newest commit comes first
    dirty = subprocess.run(['git', 'status', '--porcelain'], cwd=root,
                           capture_output=True, text=True).stdout
    today = datetime.date.today().isoformat()
    for line in dirty.splitlines():
        dates[line[3:].strip().strip('"')] = today
    return dates


def main(root):
    listing = open(os.path.join(root, 'pages/complete-series-list.html'), encoding='utf-8').read()
    series = sorted(set(re.findall(r'href="series/([^"]+\.html)"', listing)))
    pages = ['index.html', 'pages/complete-series-list.html', 'pages/other-sites.html'] + \
            [f'pages/series/{f}' for f in series
             if os.path.exists(os.path.join(root, 'pages/series', f))]
    dates = last_changed(root)
    today = datetime.date.today().isoformat()
    rows = []
    for p in pages:
        url = BASE_URL if p == 'index.html' else BASE_URL + p
        rows.append(f'  <url>\n    <loc>{escape(url)}</loc>\n'
                    f'    <lastmod>{dates.get(p, today)}</lastmod>\n  </url>')
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + '\n'.join(rows) + '\n</urlset>\n')
    with open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf-8') as fh:
        fh.write(xml)
    with open(os.path.join(root, 'robots.txt'), 'w', encoding='utf-8') as fh:
        fh.write('User-agent: *\nAllow: /\n\n'
                 f'Sitemap: {BASE_URL}sitemap.xml\n')
    print(f'wrote sitemap.xml ({len(rows)} pages) and robots.txt')


if __name__ == '__main__':
    # Site root defaults to the folder above tools/, so this runs from anywhere.
    main(sys.argv[1] if len(sys.argv) > 1 else
         os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
