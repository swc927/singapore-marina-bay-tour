"""Independent background Blender check of the packed file and round-tripped GLB."""
import bpy, os, sys, json, math, struct
from pathlib import Path
from mathutils import Vector
if not bpy.app.background:raise RuntimeError('Use background Blender only.')
os.chdir(Path(__file__).resolve().parent)
bpy.ops.wm.open_mainfile(filepath=str(Path('Helix.blend').resolve()))
print(bpy.utils.blend_paths(absolute=False,packed=True));assert not any(p.startswith('/') and not p.startswith('//') for p in bpy.utils.blend_paths(absolute=False,packed=True))
assert sum(bool(p.packed_file) for p in bpy.data.images)==1
raw=Path('Helix.glb').read_bytes()
assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
header=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert not header.get('images') and not header.get('cameras') and not header.get('animations')
js=json.load(open('geometry.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('Helix.glb').resolve()))
S=bpy.context.scene
deps=bpy.context.evaluated_depsgraph_get()
triangles=sum(len(o.data.polygons) for o in S.objects if o.type=='MESH')
assert triangles==js['triangles']
def p(s,x):
    idx=int(s)
    p0,p1=(Vector(v) for v in js['stations'][idx:idx+2])
    delta=p1-p0
    off=Vector((delta.y,-delta.x,0)).normalized()
    return p0.lerp(p1,s-idx)+x*off
def free(s,x):
    start=p(s,x)+Vector((0,0,.06))
    floor=S.ray_cast(deps,start,Vector((0,0,-1)),distance=.12)
    if not floor[0]:return 'gap'
    r=S.ray_cast(deps,start,Vector((0,0,1)),distance=2.04)
    if r[0]:return r[4].name
    return ''
def record(grp,samples):
    failures=[]
    for s,x in samples:
        f=free(s,x)
        if f:failures.append((s,x,f))
    print(grp,len(samples),'failures',len(failures),failures[:12])
    assert not failures,grp
record('Main deck',[(i*.25,x) for i in range(1,1124) for x in [-2.5,-1,0,1,2.5]])
record('Pod exits',[(s+j/5,-i/4) for s in (43,108,173,238) for i in range(8,52) for j in range(-5,6)])
record('Link',[(108+65/12+j/5,i/4) for i in range(8,44) for j in range(-5,6)])
print('Triangles',triangles,'meshes',len(header['meshes']))
