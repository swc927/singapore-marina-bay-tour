"""Build the public terrain texture set and the bundled fern geometry from CC0 sources."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from hashlib import sha256
from base64 import b64encode
from time import sleep
import json

CACHE=Path(__file__).resolve().parent.parent/'.cache'/'scans'
BASE='https://dl.polyhaven.org/file/ph-assets/'
USER_AGENT='MarinaBayTour-reference-preview/1.3 (https://github.com/swc927/singapore-marina-bay-tour)'
SOURCES={
  "Textures/jpg/1k/japanese_cedar_planks/japanese_cedar_planks_diff_1k.jpg": "cce8e8c5e5e6ba7956a6edf9fa6121c57fa2bfab0ebd672951bede9e053cbec4",
  "Textures/jpg/1k/japanese_cedar_planks/japanese_cedar_planks_nor_gl_1k.jpg": "2537ec9d8589caf8a89ef4e733d015318030d9ee9e2c2fdfa1471154770ebbea",
  "Textures/jpg/1k/japanese_cedar_planks/japanese_cedar_planks_disp_1k.jpg": "e738884ad2156c1655ad193f42ff91b0e563a26aac9297e7069318c75cefc3a1",
  "Textures/jpg/1k/japanese_cedar_planks/japanese_cedar_planks_arm_1k.jpg": "b58d152975965c71dfc9b219c6a80b4d2718b7d6c144682d794dd6a11061cfb4",
  "Textures/jpg/1k/grey_tiles/grey_tiles_arm_1k.jpg": "6b7f2501b650d0740c95ba1870c50c2a07a42289afa434b152876ca577a68860",
  "Models/jpg/1k/fern_02/fern_02_alpha_1k.jpg": "4d8c4d57373651e500f1a3b2071cd59d2d9cc031bc30ff73bc8a5d2b2c91571a",
  "Models/jpg/1k/fern_02/fern_02_diff_1k.jpg": "a828a6e7b4c01c826911e2eac4b3afc7457dab7b3b392a31c681ed88b7d50029",
  "Models/jpg/1k/fern_02/fern_02_nor_gl_1k.jpg": "45bce132c6e96a0864bc89ab5da51361ab3f4afa83a6669ae499ab5ca811f621",
  "Models/jpg/1k/fern_02/fern_02_arm_1k.jpg": "ebfb5d76ce9cbdaec20bcd22dce9b755f0b1b8650ef29ca13555e3e6961025d7",
  "Textures/jpg/1k/palm_bark/palm_bark_diff_1k.jpg": "80cbe5ee11af799db082cdb342601a70b81a5f54b98eb587e87dcb5bf5e1f395",
  "Textures/jpg/1k/palm_bark/palm_bark_disp_1k.jpg": "efa4418129d1461a5ec441a6a246e9ee70f7ec3347b9f3664761c18bb7b13409",
  "Models/gltf/1k/fern_02/fern_02_1k.gltf": "33974295ee19670af4877705fc7d91f33f42d6302f0d44a625e072271223031f",
  "Models/gltf/8k/fern_02/fern_02.bin": "fe1abb762bcbbc7ad9e86925c8080437a62add257d9280e9142fdc85c226e64c"
}

def load(relative):
    path=CACHE/Path(relative).name
    if path.exists():
        data=path.read_bytes()
    else:
        for attempt in range(3):
            try:
                req=Request(BASE+relative,headers={'User-Agent':USER_AGENT})
                with urlopen(req,timeout=90) as response:
                    data=response.read()
                break
            except OSError:
                if attempt==2:raise
                sleep(2**attempt)
    if sha256(data).hexdigest()!=SOURCES[relative]:
        raise ValueError(f'Unexpected asset bytes for {path.name}. Inspect the source before updating its digest.')
    if not path.exists():path.write_bytes(data)
    return path

def ferns():
    # The source glTF lays four plant variants out in a grid. Keep the native
    # local-space geometry only. Strip the demo layout and external image URLs.
    doc=json.loads((CACHE/'fern_02_1k.gltf').read_text())
    binary=(CACHE/'fern_02.bin').read_bytes()
    assert len(doc['meshes'])==4 and doc['buffers'][0]['byteLength']==len(binary)
    def extract(index,kind):
        entry=doc['accessors'][index]
        shape,component,width={'p':('VEC3',5126,12),'n':('VEC3',5126,12),
                               'uv':('VEC2',5126,8),'i':('SCALAR',5123,2)}[kind]
        block=doc['bufferViews'][entry['bufferView']]
        assert (entry['type'],entry['componentType'])==(shape,component)
        assert not block.get('byteStride') and block['buffer']==0
        start=block.get('byteOffset',0)+entry.get('byteOffset',0)
        count=entry['count']*width
        chunk=binary[start:start+count]
        assert len(chunk)==count
        return b64encode(chunk).decode('ascii')
    records=[]
    for mesh in doc['meshes']:
        face,=mesh['primitives']
        attr=face['attributes']
        data={'p':attr['POSITION'],'n':attr['NORMAL'],'uv':attr['TEXCOORD_0'],'i':face['indices']}
        records.append({key:extract(value,key) for key,value in data.items()})
    target=CACHE/'ferns.json'
    target.write_text(json.dumps(records,separators=(',',':'))+'\n')
    return target.stat().st_size

if __name__=='__main__':
    CACHE.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        files=list(pool.map(load,SOURCES))
    images=[p for p in files if p.suffix=='.jpg']
    assert set(images)==set(CACHE.glob('*.jpg'))
    size=sum(p.stat().st_size for p in images)
    print(f'Verified {len(images)} terrain maps, {size} bytes and four fern meshes, {ferns()} bundled bytes.')
