"""Keep the walking rig, matching skin, hair, clothes and animations from the MIT library."""
import hashlib
import json
from pathlib import Path
import struct
from urllib.request import urlopen

SOURCE = 'https://raw.githubusercontent.com/memoriesrohit/avatar-studio/2fd9ec82fbe1613d40ae38aadcca3f410725f740/models/mei_casual.glb'
DIGEST = '8f4a07abd526c5bbd06ecedeea939ef493d513deeb49861d26b59a6ab5ae4e36'
folder = Path(__file__).resolve().parents[1] / '.cache' / 'visitor'
folder.mkdir(parents=True, exist_ok=True)
path = folder / 'source.glb'
if not path.exists():
    with urlopen(SOURCE, timeout=100) as response:
        path.write_bytes(response.read())
data = path.read_bytes()
assert hashlib.sha256(data).hexdigest() == DIGEST
length = struct.unpack_from('<I', data, 12)[0]
doc = json.loads(data[20:20+length])
binary = data[28+length:]
new = bytearray()
indices = {}
def keep(group, index):
    key = group, index
    if key not in indices:
        indices[key] = len(result.setdefault(group, []))
        result[group].append(doc[group][index])
    return indices[key]

result = {k: doc[k] for k in ('asset', 'extensionsUsed', 'extensionsRequired', 'samplers', 'skins', 'scenes', 'scene')}
result['asset']['copyright'] = 'Microsoft (2020) and Rohit Biradar (2026), MIT. See VISITOR-LICENSE.txt.'
result['animations'] = [a for a in doc['animations'] if a['name'] in ('Idle','Walk','Wave')]
for a in result['animations']:
    for track in a['samplers']:
        for key in ('input', 'output'):
            track[key] = keep('accessors', track[key])
for skin in result['skins']:
    skin['inverseBindMatrices'] = keep('accessors', skin['inverseBindMatrices'])
# This pinned asset has its 80 joints before the separate garments, then one parent.
assert len(doc['skins'][0]['joints']) == 80
result['nodes'] = doc['nodes'][:80]
for node in doc['nodes']:
    if node['name'] in ('Body', 'Hair', 'Outfit_original', 'Skin_original'):
        node['mesh'] = keep('meshes', node['mesh'])
        result['nodes'].append(node)
assert len(result['nodes']) == 84
result['nodes'].append(dict(name='Rig',children=[80,81,82,83,79]))
result['scenes'][0]['nodes'] = [84]
for mesh in result['meshes']:
    for p in mesh['primitives']:
        p['indices'] = keep('accessors', p['indices'])
        p['material'] = keep('materials', p['material'])
        for attrs in [p['attributes'], *p.get('targets',[])]:
            for attr in attrs:
                attrs[attr] = keep('accessors', attrs[attr])
for m in result['materials']:
    for attrs in (m, m['pbrMetallicRoughness']):
        for k,v in attrs.items():
            if k.endswith('Texture'):
                v['index'] = keep('textures',v['index'])
for tx in result['textures']:
    e = tx['extensions']['EXT_texture_webp']
    e['source'] = keep('images', e['source'])
for ref in result['accessors'] + result['images']:
    if 'bufferView' in ref:
        ref['bufferView'] = keep('bufferViews',ref['bufferView'])
    if 'sparse' in ref:
        for k in ('indices','values'):
            sub = ref['sparse'][k]
            sub['bufferView'] = keep('bufferViews',sub['bufferView'])
for view in result['bufferViews']:
    start = view.get('byteOffset',0)
    view['byteOffset'] = len(new)
    new.extend(binary[start:start+view['byteLength']])
    new.extend(bytes((-len(new))%4))
result['buffers'] = [dict(byteLength=len(new))]
js = json.dumps(result, separators=(',',':')).encode()
js += b' ' * ((-len(js))%4)
out = struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(new),len(js),b'JSON')+js+struct.pack('<I4s',len(new),b'BIN\0')+new
(folder/'Visitor.glb').write_bytes(out)
print('Visitor',len(out),'bytes,',len(result['images']),'images,',len(result['animations']),'clips')
