"""Embed the measured fabric detail layer for the tour's visitor shader."""
import hashlib
import json
from pathlib import Path
import struct
from urllib.request import Request, urlopen
from zipfile import ZipFile

CACHE = Path(__file__).resolve().parents[1] / '.cache'
FABRIC = CACHE / 'character13' / 'Fabric069_1K-JPG.zip'
MODEL = CACHE / 'visitor' / 'Visitor.glb'
SOURCE = 'https://ambientcg.com/get?file=Fabric069_1K-JPG.zip'
NORMAL = 'Fabric069_1K-JPG_NormalGL.jpg'
DIGEST = '7ac3eff8ac3f82f67e752469caa83f078b2d260293db89f273e4eee97ee1166b'


def build():
    FABRIC.parent.mkdir(exist_ok=True)
    if not FABRIC.exists():
        request = Request(SOURCE, headers={
            'User-Agent': 'SingaporeMarinaBayTour/1.3 (+https://github.com/swc927/singapore-marina-bay-tour)'
        })
        with urlopen(request, timeout=100) as response:
            payload = response.read()
        FABRIC.write_bytes(payload)
    with ZipFile(FABRIC) as archive:
        image = archive.read(NORMAL)
    if hashlib.sha256(image).hexdigest() != DIGEST:
        raise ValueError('Fabric069 normal map has changed. Check its source and licence.')

    data = MODEL.read_bytes()
    length = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20+length])
    outfit = next(node for node in doc['nodes'] if node['name'] == 'Outfit_original')
    if 'textileNormal' in outfit.get('extras', {}):
        print('Visitor already includes Fabric069')
        return
    binary = bytearray(data[28+length:])
    assert len(binary) == doc['buffers'][0]['byteLength'] and len(binary) % 4 == 0
    # The original material and rig remain usable in a standard glTF viewer.
    # A custom node property identifies the optional detail layer for Three.js.
    outfit.setdefault('extras', {})['textileNormal'] = len(doc['textures'])
    doc['textures'].append(dict(source=len(doc['images']), sampler=0))
    doc['images'].append(dict(name='ambientCG Fabric069 CC0', mimeType='image/jpeg',
                              bufferView=len(doc['bufferViews'])))
    doc['bufferViews'].append(dict(buffer=0, byteOffset=len(binary), byteLength=len(image)))
    doc['asset']['copyright'] += ' Additional surface normal by ambientCG, Fabric069, CC0.'
    binary.extend(image)
    binary.extend(bytes((-len(binary)) % 4))
    doc['buffers'][0]['byteLength'] = len(binary)
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * ((-len(header)) % 4)
    result = struct.pack('<4sIII4s', b'glTF', 2, len(header)+len(binary)+28, len(header), b'JSON')
    result += header + struct.pack('<I4s', len(binary), b'BIN\0') + binary
    MODEL.write_bytes(result)
    print('Visitor with measured Fabric069', len(result), 'bytes')


if __name__ == '__main__':
    build()
