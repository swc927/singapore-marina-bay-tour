"""Assemble only the declared public files after building the guide and nine models."""

import hashlib
import re
import shutil
import subprocess
import zipfile
from pathlib import Path
import sys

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
for helper in ('visitor_asset.py','character13.py','landscape.py','scans.py','atlas.py'):
    subprocess.run([sys.executable,'preview/'+helper],cwd=ROOT,check=True)
subprocess.run(['node','preview/atlas.mjs'],cwd=ROOT,check=True)
for test in ('test_signage.mjs','test_pavilionlogos.mjs','test_towerlogos.mjs','test_mallwalk.mjs','test_merchandise.mjs','test_boutiques.mjs','test_gallery.mjs','test_frontage.mjs','test_retail.mjs','test_retailapple.mjs','test_retaillv.mjs','test_retaillobby.mjs',
             'test_suite.mjs','test_horizon.mjs','test_sailing.mjs','test_yacht.mjs','test_yachtwater.mjs','test_helm.mjs','test_offshore.mjs','test_strait.mjs','test_swimsuit.mjs','test_visitor.mjs','test_terrain.mjs','test_sands.mjs','test_reflection.mjs','test_water.mjs','test_pool.mjs','test_fireworks.mjs',
             'test_visitorreflection.mjs','test_swimming.mjs','test_city18.mjs',
             'test_fullerton17.mjs','test_rooms17.mjs','test_skypark17.mjs','export_park.mjs','export_sands.mjs'):
    subprocess.run(['node','preview/'+test],cwd=ROOT,check=True)
subprocess.run(['node', 'preview/pack.mjs'], cwd=ROOT, check=True)
subprocess.run(['node', 'preview/walkguide.mjs'], cwd=ROOT, check=True)
shutil.copyfile(ROOT / 'preview/home.html', SITE / 'index.html')
shutil.copyfile(DIST / build.PROMPT, SITE / build.PROMPT)
shutil.copyfile(ROOT / 'MAP-LICENCE.md', SITE / 'MAP-LICENCE.md')
docs = ['SIGNAGE.md','lettering.json','TOWERLOGOS.md','PAVILIONLOGOS.md','GALLERY.md','MERCHANDISE.md','INTERIORS.md','CLOTHIERS.md','ISLANDS.md','VANITIES.md','SANCTUARY.md','TIMEPIECES.md','COUTURE.md','TEAHOUSES.md','PERFUMERY.md','ACCESSORIES.md','COLLECTIONS.md','HOROLOGY.md','RUNWAY.md','DINING.md','TAILORS.md','JEWELLERS.md','RESTAURANTS.md','RETAILGUIDE.md','RETAILAPPLE.md','RETAILLV.md','RETAILLOBBY.md',
        'SAILING.md','YACHT.md','SUITE.md','SWIMSUIT.md','VISITOR-LICENSE.txt','VISITOR.md','LANDSCAPE.md','TERRAIN.md','GROVE.md','FACADES.md','SANDS.md','STADIUM.md','WHARF.md','APPLE.md','SHOPPES.md','WATERFRONT.md','SCANS.md','SANDS-FLIGHT.md','ARRIVAL.md','WATER.md','POOL.md','FIREWORKS.md',
        'MERLION.md','FULLERTON17.md','ROOMS17.md','SKYPARK17.md','CITY18.md','SWIMMING.md','VISITOR-REFLECTION.md']
(SITE / 'preview').mkdir(exist_ok=True)
for name in docs:
    shutil.copyfile(ROOT / 'preview' / name, SITE / 'preview' / name)
payload = []
files = ['terrain/plants.json','models/horizon.bin','photos/sky.jpg','photos/lettering.webp','index.html', 'walks.html', 'guide.html', 'light.html', 'MAP-LICENCE.md', build.PROMPT]
files += ['models/Visitor.glb', *['preview/' + name for name in docs]]
files += ['terrain/' + p.name for p in sorted((CACHE / 'landscape').glob('*.jpg'))]
files += ['terrain/' + p.name for p in sorted((CACHE / 'scans').glob('*.jpg'))]
files += ['photos/' + key + '.jpg' for key in ('MBS','MBSnight','offices','skyline','crowns','cloudEast','cloudWest')]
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
    archive.write(SITE / 'models/Visitor.glb','Visitor.glb')
    archive.write(CACHE / 'atlas/Sands-SkyPark.glb','Sands-SkyPark.glb')
    archive.write(CACHE / 'atlas/Merlion-Park.glb','Merlion-Park.glb')
    for note in docs:
        archive.write(SITE / 'preview' / note, 'preview/'+note)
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
    archive.writestr('START.txt', '''Open any of the nine .blend studies in Blender or import their .glb files into a 3D scene.
Merlion-Park.glb includes the waterfront study and fountain sculpture. The jet runs in the browser.
For the updated hotel, import Sands-SkyPark.glb instead of the earlier Marina-Bay-Sands.glb.
Read preview/SANDS.md and preview/ARRIVAL.md for the geometry, daylight materials and credits.
The hotel includes the Tower 1 entrance and SkyPark details. The walk-in rooms, swimwear and sailboat run in the browser. The curved mall roofs and dynamic mirrors run in the tour.
Visitor.glb is the additional rigged character. Keep preview/VISITOR-LICENSE.txt with it.
The visitor's custom flight controls, maps, façade projections, ground and light effects
and the detailed Apple waterfront are rendered by the public website code. See preview/VISITOR.md for the animation setup.
See preview/SIGNAGE.md for shop, pavilion, hotel and skyline sign references.
Read preview/WATERFRONT.md for the interactive waterfront details.
See preview/WATER.md, preview/POOL.md and preview/FIREWORKS.md for browser-only effects.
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
