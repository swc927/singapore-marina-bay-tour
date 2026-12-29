"""Assemble only the declared public files after building the guide and nine models."""

import hashlib
import re
import shutil
import subprocess
import zipfile
from pathlib import Path

import build

ROOT = build.ROOT
DIST = ROOT / 'dist'
SITE = DIST / 'site'
CACHE = ROOT / '.cache'
ASSETS = ROOT / 'models/built'
NAMES = sorted(row['asset'] for row in build.table('models/PLACEMENT.tsv'))
if len(set(NAMES)) != 9 or sorted(p.stem for p in ASSETS.glob('*.glb')) != NAMES:
    raise ValueError('Expected nine models in models/built matching PLACEMENT.tsv')
if any(not (ASSETS / (name + '.blend')).is_file() for name in NAMES):
    raise ValueError('Missing Blender model')

build.build(CACHE, DIST, True)
subprocess.run(['node', 'preview/pack.mjs'], cwd=ROOT, check=True)
shutil.copyfile(ROOT / 'preview/home.html', SITE / 'index.html')
shutil.copyfile(DIST / build.PROMPT, SITE / build.PROMPT)
shutil.copyfile(ROOT / 'MAP-LICENCE.md', SITE / 'MAP-LICENCE.md')
payload = []
files = ['index.html', 'guide.html', 'light.html', 'MAP-LICENCE.md', build.PROMPT]
files += ['models/' + name + '.glb' for name in NAMES]
(SITE / 'photos').mkdir(exist_ok=True)
for row in build.table('photos.tsv'):
    item = build.photo(row, CACHE, True)[0]
    fn = row['id'] + '.jpg'
    path = fn if row['id'] in ('04', '06', '33') else 'photos/' + fn
    shutil.copyfile(CACHE / fn, SITE / path)
    files.append(path)
    item['src'] = './' + path
    payload.append(item)
values = {'__SG_PROMPT__': (ROOT / 'prompt.txt').read_text(encoding='utf-8'),
          '__SG_RESEARCH__': build.table('research.tsv'),
          '__SG_ANCHORS__': build.table('anchors.tsv'), '__SG_PAYLOAD__': payload}
template = (ROOT / 'viewer.html').read_text(encoding='utf-8')
template = template.replace('<span>Singapore</span>',
                            '<span><a style="color:inherit" href="./">Singapore</a></span>')
guide = re.sub('|'.join(values), lambda m: build.embedded(values[m.group()]), template)
(SITE / 'guide.html').write_text(guide, encoding='utf-8')
with zipfile.ZipFile(DIST / 'Singapore-Models.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for name in NAMES:
        for suffix in ('.blend', '.glb'):
            archive.write(ASSETS / (name + suffix), name + suffix)
    for p in sorted((ROOT / 'models').rglob('*.md')):
        if p.parent != ASSETS:
            archive.write(p, p.relative_to(ROOT))
    for fn in ('models/PLACEMENT.tsv', 'photos.tsv', 'anchors.tsv', 'MAP-LICENCE.md'):
        archive.write(ROOT / fn, fn)
    with zipfile.ZipFile(DIST / build.PACK) as references:
        for name in ('Photo-Index.txt', 'Research-Sources.txt'):
            archive.writestr(name, references.read(name))
    archive.writestr('START.txt', '''Open a .blend in Blender or import a .glb into a 3D scene.
Read models/REBUILD.md and models/PLACEMENT.tsv for coordinates and individual model notes.
Retain the credits, licence links, source tables and model notes when redistributing.
The source scripts and geographic data can be found at
https://github.com/swc927/singapore-marina-bay-tour
''')
with zipfile.ZipFile(DIST / 'Singapore-Site.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for fn in sorted(files):
        assert (SITE / fn).is_file() and not (SITE / fn).is_symlink()
        archive.write(SITE / fn, fn)
for fn in ('Singapore-Site.zip', 'Singapore-Models.zip', build.PACK):
    with zipfile.ZipFile(DIST / fn) as archive:
        items = archive.namelist()
        assert len(items) == len(set(items)) and archive.testzip() is None
        print(fn, len(items), 'files', hashlib.sha256((DIST / fn).read_bytes()).hexdigest())
