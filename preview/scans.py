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
USER_AGENT='MarinaBayTour-reference-preview/1.5 (https://github.com/swc927/singapore-marina-bay-tour)'
SOURCES={
  "Models/gltf/1k/pachira_aquatica_01/pachira_aquatica_01_1k.gltf": "e73b77c0ffadd8b9fa686faabfecf37799123fe4bc756f816145a4f8c9f53364",
  "Models/gltf/8k/pachira_aquatica_01/pachira_aquatica_01.bin": "a803777635a4744cc304bd936806242d8875430cc588295c9fa2792a64747c8e",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_leaves_diff_1k.jpg": "b3211c240dd2ea7913326e7f21f9db9d029ee487b5e59d58d0e10c8cc77d203f",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_leaves_alpha_1k.jpg": "d731bbbe0c241842a2293367a0e343af7e0504eaf94ac0aca910502e5217b4e2",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_leaves_arm_1k.jpg": "42824afde27e7f0111a2e673f0a7cfe0b18bc21d2201b85d9737fce48c1016a3",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_leaves_nor_gl_1k.jpg": "3a442aa75df0e6f37bb7410f8ae09927b419d2dba202943cda40f52a7194804c",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_bark_diff_1k.jpg": "9ca175a1c105a3555c47626ebead36505c29482ea0018f4c6e9a5828ce6d7b25",
  "Models/jpg/1k/pachira_aquatica_01/pachira_aquatica_01_bark_nor_gl_1k.jpg": "389b0f8cc3e8bf4ee78ea12c367ff3003d69d8e83de8baf908e6f2e123d1e6a8",
  "Textures/jpg/1k/asphalt_02/asphalt_02_nor_gl_1k.jpg": "42a1c381b53204e83a982db2864479a30bc127bbdeebb1006f8ee51bff099df3",
  "Textures/jpg/1k/asphalt_02/asphalt_02_arm_1k.jpg": "56bd8e591a3db579846fcb5185f60b0651e0bd4ea85c3529c339e6746243c9cf",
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

def plants(asset,count,keep,target_name):
    # The sources lay plant variants out in a grid. Keep the native
    # local-space geometry only. Strip the demo layout and external image URLs.
    doc=json.loads((CACHE/(asset+'_1k.gltf')).read_text())
    binary=(CACHE/(asset+'.bin')).read_bytes()
    assert len(doc['meshes'])==count and doc['buffers'][0]['byteLength']==len(binary)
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
    for index in keep:
        mesh=doc['meshes'][index]
        face,=mesh['primitives']
        attr=face['attributes']
        data={'p':attr['POSITION'],'n':attr['NORMAL'],'uv':attr['TEXCOORD_0'],'i':face['indices']}
        records.append({key:extract(value,key) for key,value in data.items()})
    target=CACHE/target_name
    target.write_text(json.dumps(records,separators=(',',':'))+'\n')
    return target.stat().st_size

if __name__=='__main__':
    CACHE.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        files=list(pool.map(load,SOURCES))
    images=[p for p in files if p.suffix=='.jpg']
    assert set(images)==set(CACHE.glob('*.jpg'))
    size=sum(p.stat().st_size for p in images)
    fern_size=plants('fern_02',4,range(4),'ferns.json')
    # Samples A and B are the lightest two leafy meshes. Bark and crown
    # pairs share their original relative coordinates in the source file.
    tree_size=plants('pachira_aquatica_01',8,[0,4,1,5],'pachira.json')
    print(f'Verified {len(images)} terrain maps, {size} bytes. Ferns {fern_size}, Pachira {tree_size} bytes.')
