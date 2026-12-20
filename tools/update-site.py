"""Run every site tool, in the right order. Use this after editing pages:

    python3 tools/update-site.py

1. update-page-head.py    page titles, descriptions and other <head> lines
2. build-search-index.py  the home page's search data
3. build-sitemap.py       sitemap.xml and robots.txt
4. build-review-lists.py  docs/review-lists.md (pages that need work)

Stops at the first tool that fails.
"""
import os, subprocess, sys

TOOLS = ['update-page-head.py', 'build-search-index.py', 'build-sitemap.py',
         'build-review-lists.py']

here = os.path.dirname(os.path.abspath(__file__))
for tool in TOOLS:
    print(f'== {tool}', flush=True)
    result = subprocess.run([sys.executable, os.path.join(here, tool)] + sys.argv[1:])
    if result.returncode:
        sys.exit(f'{tool} failed; stopping.')
