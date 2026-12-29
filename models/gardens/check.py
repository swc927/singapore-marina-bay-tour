"""Independent background Blender check of the packed file and round-tripped GLB."""
import bpy, os, sys, json, math, struct
from pathlib import Path
from mathutils import Vector
if not bpy.app.background:raise RuntimeError('Use background Blender only.')
os.chdir(Path(__file__).resolve().parent)
bpy.ops.wm.open_mainfile(filepath=str(Path('Conservatories.blend').resolve()))
print(bpy.utils.blend_paths(absolute=False,packed=True));assert not any(p.startswith('/') and not p.startswith('//') for p in bpy.utils.blend_paths(absolute=False,packed=True))
assert sum(bool(p.packed_file) for p in bpy.data.images)==2
raw=Path('Conservatories.glb').read_bytes()
assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
header=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert not header.get('images') and not header.get('cameras') and not header.get('animations')
js=json.load(open('geometry.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('Conservatories.glb').resolve()))
S=bpy.context.scene
deps=bpy.context.evaluated_depsgraph_get()
triangles=sum(len(o.data.polygons) for o in S.objects if o.type=='MESH')
assert triangles==js['triangles']
for name,count,height in [('Flower Dome',16,38),('Cloud Forest',12,58)]:
    arches=[o for o in S.objects if name+' arch' in o.name]
    assert len(arches)==count
    high=max(v.co.z for o in arches for v in o.data.vertices)
    assert abs(high-height)<.3
    print(name,count,round(high,3))
print('Triangle count',triangles)
