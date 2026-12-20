"""Run every site tool, in the right order. Use this after editing pages:

    python3 tools/update-site.py

1. check-pages.py         tag and structure mistakes (stops here if any)
2. update-page-head.py    page titles, descriptions and other <head> lines
3. build-search-index.py  the home page's search data and browse counts
4. build-sitemap.py       sitemap.xml and robots.txt
5. build-review-lists.py  docs/review-lists.md (pages that need work)

Stops at the first tool that fails.
"""
import os, subprocess, sys

TOOLS = ['check-pages.py', 'update-page-head.py', 'build-search-index.py', 'build-sitemap.py',
         'build-review-lists.py']

here = os.path.dirname(os.path.abspath(__file__))
for tool in TOOLS:
    print(f'== {tool}', flush=True)
    result = subprocess.run([sys.executable, os.path.join(here, tool)] + sys.argv[1:])
    if result.returncode:
        sys.exit(f'{tool} failed; stopping.')
