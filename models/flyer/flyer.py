"""Create a static, metre-scale Singapore Flyer reference from published figures and two photos.

blender -b --factory-startup --python-exit-code 1 -P flyer.py -- --out dist --render
"""
import argparse
import json
import struct
import sys
from math import sqrt, atan2, cos, degrees, pi, sin, tau, tan, radians
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Run in a separate background Blender process.")
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--out", type=Path, default=Path("dist"))
cli.add_argument("--render", action="store_true")
options = cli.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
dest = options.out.resolve()
dest.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = "Singapore Flyer | static exterior"
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1
scene["Origin"] = "1.2894104 N, 103.8631253 E at ground. X east, Y north, Z up."
scene["References"] = "Singapore Flyer operator, Arup, SKF and reference photographs 20 and 21."
attr = ("Map data © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright "
        "W230082125 and W51761904. Model measurements include visual estimates.")
scene["Map"] = attr
# Direction of the long edge of OpenStreetMap way 230082125, in local east/north metres.
A = atan2(646.60-556.14, 403.27-287.44)
U = Vector((cos(A), sin(A), 0))
V = Vector((-sin(A), cos(A), 0))
Z = Vector((0, 0, 1))
HUB = 85.0
RIM = 75.0
POD = 78.0
COUNT = 28
# OpenStreetMap way 51761904, 28 Dec 2026. East/north metres measured from model origin.
TERMINAL = [
    (-23.47,28.06),(-18.76,35.67),(-10.57,44.04),(-2.08,48.89),(7.79,52.13),(14.35,52.79),
    (21.84,51.54),(29.19,48.23),(35.56,43.11),(39.90,36.46),(44.14,31.64),(59.90,19.76),
    (63.57,14.82),(67.35,7.39),(68.70,-.30),(68.77,-8.67),(67.78,-16.19),(64.75,-25.43),
    (59.51,-33.56),(53.13,-38.88),(47.08,-42.87),(36.21,-46.19),(21.69,-48.58),(3.59,-50.31),
    (-15.48,-50.25),(-30.59,-49.22),(-40.67,-47.03),(-47.83,-42.14),(-52.45,-36.36),
    (-53.94,-30.57),(-52.91,-23.91),(-50.29,-13.71),(-44.28,-4.06),(-35.30,6.38),
    (-30.47,14.0),(-25.98,24.04)
]


def group(label):
    c = bpy.data.collections.new("COL_"+label)
    scene.collection.children.link(c)
    return c


wheel = group("Wheel")
support = group("Support")
capsules = group("Passenger_capsules")
terminal = group("Terminal")
studio = group("Preview_only")


def material(name, rgb, metal, roughness):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*rgb, 1)
    p = m.node_tree.nodes["Principled BSDF"]
    for key, value in [("Base Color", (*rgb, 1)), ("Metallic", metal), ("Roughness", roughness)]:
        p.inputs[key].default_value = value
    return m


white = material("Off-white coated steel", (.76, .79, .80), .25, .33)
cable = material("Steel cable", (.17, .20, .23), .69, .25)
bearing = material("Bearing housing", (.37, .42, .45), .64, .20)
tint = material("Capsule | dark cyan reflective glazing", (.008, .066, .091), .44, .16)
tint.surface_render_method = "BLENDED"
tint.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = .69
seal = material("Capsule | charcoal frames", (.009, .019, .028), .36, .34)
window = material("Terminal | shaded glazing", (.032, .062, .074), .39, .21)
terrace = material("Terminal | muted warm edge", (.218, .083, .062), .12, .52)
roof = material("Terminal | roof plane", (.147, .171, .118), .05, .68)
origin = Vector((0, 0, 0))


def local(u, v, z):
    return u*U+v*V+z*Z


def point(a, r=RIM, y=0):
    return local(r*sin(a), y, HUB+r*cos(a))


class Geometry:
    def __init__(self):
        self.v, self.f, self.paints, self.idx = [], [], [], []

    def patch(self, points, faces, mat):
        if mat not in self.paints:
            self.paints.append(mat)
        offset = len(self.v)
        self.v.extend(points)
        self.f.extend(tuple(i + offset for i in f) for f in faces)
        self.idx.extend([self.paints.index(mat)]*len(faces))

    def loft(self, rings, mat, closed=False):
        n = len(rings[0])
        faces = []
        for j in range(len(rings) if closed else len(rings)-1):
            a, b = n*j, n*((j+1)%len(rings))
            for i in range(n):
                k = (i+1)%n
                faces.append((a+i, a+k, b+k, b+i))
        if not closed:
            faces.extend([tuple(range(n)), tuple(range(n*(len(rings)-1), n*len(rings)))])
        self.patch([p for row in rings for p in row], faces, mat)

    def tube(self, start, end, radius, mat, n=10):
        d = (end-start).normalized()
        p = d.orthogonal().normalized()
        q = d.cross(p)
        ring = [radius*(cos(tau*i/n)*p+sin(tau*i/n)*q) for i in range(n)]
        self.loft([[a+r for r in ring] for a in (start, end)], mat)

    def hoop(self, center, radius, section, mat, steps, sides=8):
        rows = []
        for i in range(steps):
            a = tau*i/steps
            d = U*sin(a)+Z*cos(a)
            rows.append([center+d*(radius+section*cos(tau*j/sides))+V*(section*sin(tau*j/sides))
                         for j in range(sides)])
        self.loft(rows, mat, True)

    def box(self, x, y, z, length, width, height, mat):
        self.loft([[local(x+u*length/2,y+v*width/2,h) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                   for h in (z-height/2,z+height/2)], mat)

    def create(self, label, collection):
        me = bpy.data.meshes.new("SM_"+label)
        me.from_pydata(self.v, [], self.f)
        for m in self.paints:
            me.materials.append(m)
        for poly, index in zip(me.polygons, self.idx):
            poly.material_index = index
        assert not me.validate(), label
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        assert all(v.link_faces for v in bm.verts), label
        assert all(e.is_contiguous for e in bm.edges), label
        assert all(f.calc_area() > 1e-9 for f in bm.faces), label
        assert bm.calc_volume(signed=True) > 0, label
        bm.to_mesh(me)
        bm.free()
        me.update()
        for p in me.polygons:
            p.use_smooth = True
        me.set_sharp_from_angle(angle=radians(49))
        obj = bpy.data.objects.new(me.name, me)
        collection.objects.link(obj)
        return obj


# Two CHS rim chords with crosspieces, diagonals and outboard capsule yokes.
chords, spokes, truss, yokes = Geometry(), Geometry(), Geometry(), Geometry()
HALF = 3.13
for sign in (-1, 1):
    chords.hoop(local(0, sign*HALF, HUB), RIM, .432, white, COUNT*12, 12)
for i in range(COUNT):
    a = i*tau/COUNT
    for j in range(2):
        b = a+j*pi/COUNT
        direction = 1 if j else -1
        truss.tube(point(b, RIM, -HALF), point(b, RIM, HALF), .17, white)
        truss.tube(point(b, RIM, direction*HALF), point(b+pi/COUNT, RIM, -direction*HALF), .13, white)
    for s in (-1, 1):
        # A same-side and crossed cable per side, ending near each cradle.
        for cross in (-1, 1):
            start = point(a+.022*cross, 2.25, 9.20*s)
            tip = point(a+.025*cross, RIM-.36, s*cross*HALF)
            spokes.tube(start, tip, .0375, cable, 6)
            unit = (tip-start).normalized()
            spokes.tube(start, start+unit*.75, .095, bearing, 8)
            spokes.tube(tip-unit*.75, tip, .095, bearing, 8)
        centre = point(a, POD, s*2.38)
        for direction in (-1, 1):
            tangent = U*cos(a)-Z*sin(a)
            yokes.tube(point(a+direction*.040,RIM,s*HALF),
                       centre+direction*1.48*tangent-1.08*(U*sin(a)+Z*cos(a)), .14, white)
chords.create("Twin_rim_chords", wheel)
truss.create("Ladder_truss", wheel)
spokes.create("112_spoke_cables", wheel)
yokes.create("Outboard_carriers", wheel)

# Two supporting pylons and four sets of six fixed stays.
legs, stays, hub = Geometry(), Geometry(), Geometry()
hub.tube(local(0,-15.6,HUB),local(0,15.6,HUB),1.48,white,36)
for s in (-1, 1):
    foot = local(0,s*(14+HUB*tan(radians(2))),0)
    top = local(0,s*14,HUB)
    legs.tube(foot,top,1.425,white,32)
    legs.tube(foot,foot+.018*(top-foot),1.61,bearing,32)
    legs.tube(top-.054*(top-foot),top,1.63,white,28)
    for y, radius, length, mat in [(14,2.35,3.2,white),(11.86,1.83,1.25,bearing),
                                   (9.2,2.46,2.15,white),(7.95,2.12,.34,bearing)]:
        hub.tube(local(0,s*(y-length/2),HUB),local(0,s*(y+length/2),HUB),radius,mat,32)
    for side in (-1, 1):
        anchor = local(side*36,s*(19 if s==1 else 24),.23)
        stays.box(side*36,s*(19 if s==1 else 24),.24,2,2,.48,bearing)
        for x in (-1,0,1):
            for col in (-1,1):
                offset = local(.47*x,.30*col,0)
                stays.tube(top+offset,anchor+offset,.05,cable,6)
legs.create("Two_leaning_pylons", support)
stays.create("Four_cable_stays", support)
hub.create("Spindle_and_hubs", support)

# A shared 7 x 4 x 4 m level capsule, its long axis parallel to the spindle.
# Thin dark longitudinal ribs, hoop frames and two 3.8 m bearing rings are separately modelled.
pod = Geometry()
pod.tube(-3.47*V,3.47*V,1.935,tint,40)
for y in (-3.42,-2.38,-1.20,0,1.20,2.38,3.42):
    large = abs(y) == 2.38
    pod.hoop(y*V,1.90 if large else 1.944,.10 if large else .055,seal,28,6)
for s in (-1,1):
    for d in (-1,1):
        pod.tube(local(s*.61,3.48*d,-1.76),local(s*.61,3.48*d,1.76),.036,seal,6)
        pod.tube(local(-1.75,3.48*d,s*.64),local(1.75,3.48*d,s*.64),.036,seal,6)
    for a in (-.63,.02,.60,1.02):
        x, z = s*1.94*cos(a),1.94*sin(a)
        pod.tube(local(x,-3.44,z),local(x,3.44,z),.049,seal,6)
capsule = pod.create("Capsule_01", capsules)
for i in range(COUNT):
    obj = capsule if not i else bpy.data.objects.new("SM_Capsule_%02d" % (i+1), capsule.data)
    if i:
        capsules.objects.link(obj)
    obj.location = point(i*tau/COUNT, POD)
    obj["Station"] = i+1

# Stacked set-backs and internal court seen in photograph 21. Only the outer plan is mapped.
base = Geometry()
def terrace_band(z, height, outer, inner, mat):
    rows = []
    for x,y in TERMINAL:
        p = Vector((x,y,0))
        u, v = p.dot(U),p.dot(V)
        # An estimated ellipse leaves the rotor path and support legs unobstructed.
        d = 1/sqrt((u/39)**2+(v/19.5)**2)
        q = p*d*inner
        rows.append([p*outer+z*Z,p*outer+(z+height)*Z,q+(z+height)*Z,q+z*Z])
    base.loft(rows, mat, True)

for level in range(3):
    z = level*4.65
    size = 1-level*.048
    terrace_band(z, .28,size,1,white)
    terrace_band(z+.28,3.90,size-.040,1.025,window)
    terrace_band(z+4.18,.47,size,1,white)
    terrace_band(z+4.65,.025,size-.01,1.04,terrace if level<2 else roof)
for s in (-1,1):
    base.box(0,s*11.92,5.33,25,15.6,.40,white)
base.create("Terminal_and_boarding_decks",terminal)

# Count instances as drawn. The GLB stores a single shared capsule mesh.
bpy.context.view_layer.update()
assert len(capsules.objects) == 28
for i, obj in enumerate(capsules.objects):
    assert abs((obj.location-HUB*Z).length-POD) < .0001
    assert obj.matrix_world.to_3x3().is_identity
vertices = [obj.matrix_world @ Vector(corner) for obj in scene.objects for corner in obj.bound_box]
assert abs(max(p.z for p in vertices)-165) < .001
assert min(p.z for p in vertices) > -.1
glb = dest/"Singapore-Flyer.glb"
bpy.ops.export_scene.gltf(filepath=str(glb),export_format="GLB",export_yup=True,
                          export_copyright=attr,export_extras=True,export_animations=False)
raw = glb.read_bytes()
assert raw[:4] == b"glTF" and len(raw) == struct.unpack_from("<I",raw,8)[0]
length = struct.unpack_from("<I",raw,12)[0]
doc = json.loads(raw[20:20+length])
cabins = [n for n in doc["nodes"] if n["name"].startswith("SM_Capsule_")]
assert len(cabins)==28 and len(set(c["mesh"] for c in cabins))==1
def triangles(node):
    return sum(doc["accessors"][p["indices"]]["count"]//3 for p in doc["meshes"][node["mesh"]]["primitives"])
report = dict(model=glb.name, centre=[1.2894104,103.8631253], units="metres",
              longAxisDegreesCounterclockwiseFromEast=round(degrees(A),5),
              rimDiameter=150, overallHeight=165, supportColumns=2, spokeCables=112,
              capsules=len(cabins), instances=len(doc["nodes"]), uniqueMeshes=len(doc["meshes"]),
              drawnTriangles=sum(triangles(n) for n in doc["nodes"]), mapCredit=attr)
(dest/"Singapore-Flyer.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
print(report,flush=True)

# Neutral inspection setup. No water, roads, skyline or additional structures are part of this asset.
world = bpy.data.worlds.new("Diffuse daylight")
scene.world = world
world.use_nodes = True
world.node_tree.nodes.get("Background").inputs["Color"].default_value = (.57,.72,.91,1)
world.node_tree.nodes.get("Background").inputs["Strength"].default_value = .86
scene.render.engine = "CYCLES"
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.threads_mode = "FIXED"
scene.render.threads = 6
scene.render.resolution_x = 1060
scene.render.resolution_y = 1180
scene.render.resolution_percentage = 100
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.filepath = "//Singapore-Flyer.png"
sun = bpy.data.lights.new("Daylight", "SUN")
sun.energy,sun.angle = 3.2,.041
light = bpy.data.objects.new("Daylight",sun)
studio.objects.link(light)
light.rotation_euler = Vector((.4, .35, -.82)).to_track_quat("-Z","Y").to_euler()
lens = bpy.data.cameras.new("Inspect the wheel")
lens.lens = 66
camera = bpy.data.objects.new(lens.name,lens)
studio.objects.link(camera)
camera.location = local(-211,-272,165)
camera.rotation_euler = (Z*77-camera.location).to_track_quat("-Z","Y").to_euler()
scene.camera = camera
bpy.ops.wm.save_as_mainfile(filepath=str(dest/"Singapore-Flyer.blend"), compress=True)
if options.render:
    scene.render.filepath = str(dest/"Singapore-Flyer.png")
    bpy.ops.render.render(write_still=True)
