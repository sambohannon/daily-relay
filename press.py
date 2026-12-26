"""Build a self-contained newspaper from an edition JSON file."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlparse

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('edition', nargs='?', type=Path, default=here/'sample.json')
parser.add_argument('--out', type=Path, help='Output file (default: index.html for sample, newspaper.html otherwise)')
args = parser.parse_args()
if not args.out:
    args.out = here/('index.html' if args.edition.resolve()==here/'sample.json' else 'newspaper.html')
data = json.loads(args.edition.read_text(encoding='utf8'))
for story in data['stories']:
    url = urlparse(story['url'])
    if url.scheme not in ('http', 'https') or not url.hostname or url.username or url.password:
        parser.error('Each story needs a public HTTP or HTTPS URL.')
    for field in ('title', 'section', 'source', 'about'):
        if not isinstance(story.get(field), str):
            parser.error(f'Missing text field: {field}')
if data['color'] not in ('Rust','Forest','Ocean','Plum','Ink'):
    parser.error('Unknown accent color.')
page = (here/'paper.html').read_text(encoding='utf8')
for key, file in [('ART','engraving.js'), ('EDITOR','editor.js'), ('SOURCES','sources.js')]:
    page = page.replace('/*'+key+'*/', (here/file).read_text(encoding='utf8'))
page = page.replace('/*ISSUE*/', json.dumps(data).replace('<', r'\u003c'))
args.out.write_text(page, encoding='utf8')
print(f"{len(data['stories'])} stories → {args.out.name}")
