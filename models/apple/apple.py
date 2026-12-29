"""Generate the Apple Marina Bay Sands exterior study in background Blender 5.3.

blender -b --factory-startup --python-exit-code 1 -P apple.py -- --photo .cache/07.jpg --out dist --render
"""
import argparse
import hashlib
import json
from math import acos, asin, cos, degrees, pi, radians, sin, sqrt, tau
from pathlib import Path
import struct
import sys

import bpy
import bmesh
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Run in a new background instance of Blender.")

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--photo", type=Path, default=Path(".cache/07.jpg"))
parser.add_argument("--out", type=Path, default=Path("dist"))
parser.add_argument("--render", action="store_true")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
photo = args.photo.resolve()
out = args.out.resolve()
out.mkdir(exist_ok=True, parents=True)
name = "Apple-Marina-Bay-Sands"
source = ("https://commons.wikimedia.org/wiki/File:Glass_dome_of_Apple_Marina_Bay_Sands_"
          "on_the_water,_Singapore_-_September_2024.jpg")
credit = ("Photo by Tetiana Stepanets, 14 September 2024. Glass dome of Apple Marina Bay Sands "
          "on the water, Singapore - September 2024. " + source +
          " | UV projection, edge blending and 3D adaptation under CC BY-SA 4.0, "
          "https://creativecommons.org/licenses/by-sa/4.0/")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0
scene.name = "Apple Marina Bay Sands | exterior study"
scene["Licence"] = credit
scene["Dimensions"] = "Glass dome 30 m by 17 m. Plinth height approximately 4.5 m. Water at Z = 0."
scene["Coverage"] = "Partial photo projection on -Y. Other faces use representative tinted glass."
scene.render.image_settings.file_format = "PNG"
bpy.context.preferences.filepaths.save_version = 0


def collection(label):
    c = bpy.data.collections.new("COL_" + label)
    scene.collection.children.link(c)
    return c


geo = collection("Exterior")
structure = collection("Steel_and_sunshades")
projection = collection("Photo_07_projection")
studio = collection("Preview_only")
art = []


def finish(label, rgb, metal=0.0, roughness=0.3, opacity=1.0):
    material = bpy.data.materials.new(label)
    material.use_nodes = True
    material.diffuse_color = (*rgb, opacity)
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1.0)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Alpha"].default_value = opacity
    if opacity < 1:
        material.surface_render_method = "BLENDED"
        material.use_backface_culling = True
    return material


def model(group, label, points, faces, mat, smooth=False, open_surface=False):
    """Build at world scale with identity transforms, check topology before export."""
    mesh = bpy.data.meshes.new("SM_" + label)
    mesh.from_pydata(points, [], faces)
    if mesh.validate(verbose=True):
        raise ValueError(label + " needed topology repairs")
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    group.objects.link(obj)
    obj.data.materials.append(mat)
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    bm = bmesh.new()
    bm.from_mesh(mesh)
    try:
        assert all(v.link_faces for v in bm.verts), label + " contains loose vertices"
        assert all(f.calc_area() > 1e-10 for f in bm.faces), label + " contains a degenerate face"
        assert all(e.is_contiguous or (open_surface and e.is_boundary) for e in bm.edges), label
        if not open_surface:
            assert bm.calc_volume(signed=True) > 0, label + " has reversed normals"
    finally:
        bm.free()
    if group != studio:
        art.append(obj)
    return obj


def xyz(r, z, angle):
    return r * sin(angle), -r * cos(angle), z


def sweep(group, label, profiles, mat, segments=200, smooth=False):
    """Revolve one or more closed meridian outlines. Each outline has positive signed area."""
    verts, faces = [], []
    for profile in profiles:
        offset, n = len(verts), len(profile)
        for j in range(segments):
            verts.extend(xyz(r, z, tau*j/segments) for r, z in profile)
            a, b = offset+j*n, offset+((j+1) % segments)*n
            for k in range(n):
                h = (k+1) % n
                faces.append((a+k, b+k, b+h, a+h))
    obj = model(group, label, verts, faces, mat, smooth)
    if not smooth:
        obj.data.set_sharp_from_angle(angle=radians(27))
        for f in obj.data.polygons:
            f.use_smooth = True
    return obj


def disk(group, label, r, bottom, top, mat, n=200):
    v = [xyz(r, z, tau*j/n) for z in (bottom, top) for j in range(n)]
    f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    f.extend([tuple(reversed(range(n))), tuple(range(n, 2*n))])
    return model(group, label, v, f, mat)


def band(r, z, width, depth, slope=0):
    """A ring extending inward from its outside radius r."""
    a, b = cos(slope), sin(slope)
    return [(r+x*a-y*b, z+x*b+y*a)
            for x, y in [(-width, -depth/2), (0, -depth/2), (0, depth/2), (-width, depth/2)]]


# Published values: 30 m across, 17 m dome height, 10 mullions, 11 circular transoms.
# Section radii between transoms are linear, giving conical glass courses.
# Course elevations, plinth, oculus size, steel sections and baffles are estimates.
FLOOR = 4.50
R = 15.0
CENTRE = FLOOR + 2.0
AXES = [radians(-9 + 36*i) for i in range(10)]
PHI = [-asin(2/R)] + [radians(v) for v in (3.8, 15.1, 26.3, 37.2, 47.5, 56.7, 64.8, 71.4, 76.7, 80.8, 84.0)]
PROFILE = [(R*cos(p), CENTRE + R*sin(p)) for p in PHI]
# Make the widest sampled ring exactly 30 m across.
PROFILE[1] = (R, PROFILE[1][1])


def lerp(x, y, f):
    return x + (y-x)*f


def profile_at(t):
    i = min(len(PROFILE)-2, int(t))
    return tuple(lerp(a, b, t-i) for a, b in zip(PROFILE[i], PROFILE[i+1]))


black = finish("Black glass | plinth", (.005, .013, .015), .61, .11)
trim = finish("Perimeter reveals | charcoal", (.011, .016, .020), .68, .21)
mullion = finish("Glazing frame | graphite steel", (.018, .024, .031), .72, .23)
steel = finish("Brushed edge | stainless steel", (.22, .25, .29), .83, .25)
shade = finish("Acoustic sunshades | soft white", (.70, .69, .64), .04, .48)
floor_mat = finish("Floor plane | neutral", (.36, .34, .30), .09, .40)
glass = [finish("Glass | " + lab, color, .33, .15, alpha) for lab, color, alpha in [
    ("view level", (.071, .118, .149), .48),
    ("mid courses", (.104, .169, .245), .63),
    ("upper courses", (.165, .244, .341), .74),
    ("crown", (.222, .315, .407), .83),
    ("oculus", (.095, .155, .211), .62),
]]

# The dark plinth is modelled down to its visible waterline. The foundation is omitted.
base_profile = [(13.48, 0), (13.54, .20), (13.59, .29), (13.74, .34), (14.27, 1.58),
                (14.29, 1.66), (14.32, 1.77), (14.865, 4.32), (14.865, 4.50),
                (14.50, 4.50), (14.50, 4.32), (13.16, 0)]
sweep(geo, "Black_glass_plinth", [base_profile], black)
sweep(geo, "Plinth_recesses", [band(13.62, .22, .19, .12), band(14.36, 1.68, .16, .13),
                              band(14.91, 4.40, .13, .16)], trim)
sweep(geo, "Plinth_edge_returns", [band(14.37, 1.72, .15, .024),
                                    band(14.93, 4.48, .15, .027)], steel)
disk(geo, "Floor_datum", 14.73, 4.28, FLOOR, floor_mat)
disk(geo, "Waterline_cap", 13.41, 0, .05, trim)

# The shell is a continuous open-bottom skin with pre-cut courses for frame registration.
N = 200
vv, ff = [], []
for i, (r, z) in enumerate(PROFILE):
    vv.extend(xyz(r, z, tau*j/N) for j in range(N))
    if i:
        for j in range(N):
            a, b = (i-1)*N+j, (i-1)*N+(j+1) % N
            ff.append((a, b, b+N, a+N))
body = model(geo, "Conical_glass_courses", vv, ff, glass[0], True, True)
for m in glass[1:4]:
    body.data.materials.append(m)
for face in body.data.polygons:
    face.material_index = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3][face.index // N]
body["Reference"] = "114 real panes including the oculus. Glazing grouped by course for rendering."

# Oculus cap, modeled independently so its profile reads correctly from above.
vv, ff = [], []
for k in range(5):
    p = lerp(PHI[-1], pi/2, k/5)
    vv.extend(xyz(R*cos(p), CENTRE+R*sin(p), tau*j/N) for j in range(N))
    if k:
        for j in range(N):
            a, b = (k-1)*N+j, (k-1)*N+(j+1) % N
            ff.append((a, b, b+N, a+N))
vv.append((0, 0, CENTRE+R))
ff.extend((4*N+j, 4*N+(j+1) % N, len(vv)-1) for j in range(N))
model(geo, "Oculus", vv, ff, glass[4], True, True)

# Steel support grid. Each rib has a closed rectangular cross-section.
rings = []
for i, (r, z) in enumerate(PROFILE[1:], 1):
    p = PHI[i]
    rings.append(band(r + .018*cos(p), z + .018*sin(p), .135, .060 if i > 1 else .106, p))
sweep(structure, "11_circular_transoms", rings, mullion, 200)
verts, faces = [], []
for theta in AXES:
    start = len(verts)
    for k, ((r, z), p) in enumerate(zip(PROFILE, PHI)):
        for d, x in [(.024, -.038), (.024, .038), (-.142, .038), (-.142, -.038)]:
            verts.append(xyz(r+d*cos(p), z+d*sin(p), theta + x/r))
        if k:
            a = start+4*(k-1)
            for j in range(4):
                b, c = a+j, a+(j+1) % 4
                faces.append((b, c, c+4, b+4))
    end = len(verts)-4
    faces.extend([(start+3, start+2, start+1, start), (end, end+1, end+2, end+3)])
model(structure, "10_meridian_mullions", verts, faces, mullion)
# Approximate the white circumferential shades as 25 independent tapering rings.
fins = []
for i in range(25):
    t = 1 + 9.85*(i/24)**1.16
    r, z = profile_at(t)
    phi = lerp(PHI[int(t)], PHI[int(t)+1], t % 1)
    fins.append(band(r-.12*cos(phi), z-.12*sin(phi), .95-.52*(i/24), .105-.03*(i/24), phi*.94))
sweep(structure, "Interior_shade_rings", fins, shade, 160)

# Panel-aware photo mapping. Each observed ring has a measured screen-space crown,
# two azimuthal scale controls and curvature in the supplied 1280 x 1707 image.
# The overlay fades before the source image reaches the silhouette. It never repeats.
# The seven knots describe elevations 0 through 6. Remaining courses use PBR glass.
rows = [
    (1118, 544, .44, 5, 1),
    (916, 540, .44, 23, 12),
    (737, 526, .42, 39, 14),
    (606, 487, .386, 54, 23),
    (522, 435, .342, 76, 33),
    (477, 363, .292, 108, 50),
    (459, 300, .24, 134, 61),
]


def smoothstep(x):
    a = max(0, min(1, x))
    return a*a*(3-2*a)


def on_photo(row, theta):
    y_mid, scale, ratio, curve, extra = row
    x = scale * sin(theta)/(1 - ratio*cos(theta))
    t = (x/500)**2
    return 649 + x, y_mid + curve*t + extra*t*t - .006*x


bitmap = bpy.data.images.load(str(photo))
assert tuple(bitmap.size) == (1280, 1707), "Expected the supplied 1280 x 1707 photo 07"
bitmap.name = "Tetiana Stepanets - Apple Marina Bay Sands - 2024"
bitmap.pack()
bitmap.filepath_raw = "//07.jpg"
image_material = finish("Photo 07 | Tetiana Stepanets | CC BY-SA 4.0", (.2, .2, .2), .08, .30, .85)
nodes = image_material.node_tree.nodes
link = image_material.node_tree.links.new
bsdf = nodes.get("Principled BSDF")
sampler = nodes.new("ShaderNodeTexImage")
sampler.image = bitmap
sampler.location = (-630, 250)
weight = nodes.new("ShaderNodeVertexColor")
weight.layer_name = "Visibility"
weight.location = (-610, -120)
multiply = nodes.new("ShaderNodeMix")
multiply.data_type = "RGBA"
multiply.blend_type = "MULTIPLY"
multiply.inputs[0].default_value = 1
multiply.location = (-325, 270)
link(sampler.outputs["Color"], multiply.inputs[6])
link(weight.outputs["Color"], multiply.inputs[7])
link(multiply.outputs[2], bsdf.inputs["Base Color"])
link(weight.outputs["Alpha"], bsdf.inputs["Alpha"])
verts, faces, uvs, alpha = [], [], [], []
N_X, N_Y = 120, 60
for j in range(N_Y+1):
    t = 6*j/N_Y
    r, z = profile_at(t)
    lo = min(5, int(t))
    p = lerp(PHI[lo], PHI[lo+1], t-lo)
    for i in range(N_X+1):
        a = radians(-60 + 120*i/N_X)
        verts.append(xyz(r + .040*cos(p), z + .040*sin(p), a))
        x0, y0 = on_photo(rows[lo], a)
        x1, y1 = on_photo(rows[lo+1], a)
        uvs.append((lerp(x0, x1, t-lo)/1280, 1-lerp(y0, y1, t-lo)/1707))
        # Correspondence becomes less reliable near the tangency of the camera rays.
        limit = 59 - max(0, t-2)**2*1.7
        fade = smoothstep((limit-abs(degrees(a)))/18)*smoothstep((5.8-t)/1.75)
        alpha.append(.88*fade)
        if i > 0 and j > 0:
            end = len(verts)-1
            faces.append((end-N_X-2, end-N_X-1, end, end-1))
observed = model(projection, "Measured_view_07", verts, faces, image_material, True, True)
observed["Attribution"] = credit
observed["Application"] = "Partial day photograph, independent of structural mesh. Hide this object for the plain shell."
uv = observed.data.uv_layers.new(name="PhotoUV")
for corner in observed.data.loops:
    uv.data[corner.index].uv = uvs[corner.vertex_index]
attribute = observed.data.color_attributes.new(name="Visibility", type="FLOAT_COLOR", domain="POINT")
for w, v in zip(alpha, attribute.data):
    v.color = (1, 1, 1, w)
observed.data.color_attributes.active_color = attribute
observed.visible_shadow = False
bpy.context.view_layer.update()
for obj in art:
    obj.select_set(True)
bpy.context.view_layer.objects.active = body
out_glb = out / (name+".glb")
bpy.ops.export_scene.gltf(filepath=str(out_glb), export_format="GLB", use_selection=True,
                          export_extras=True, export_copyright=credit, export_animations=False,
                          export_yup=True, export_image_format="AUTO", export_apply=True,
                          export_vertex_color="MATERIAL", export_normals=True)

# Check the binary, including actual photographic content, topology and material assignments.
raw = out_glb.read_bytes()
assert raw[:4] == b"glTF" and len(raw) == struct.unpack_from("<I", raw, 8)[0]
length = struct.unpack_from("<I", raw, 12)[0]
doc = json.loads(raw[20:20+length])
bin_start = 28+length
assert len(doc["images"]) == 1
img_view = doc["bufferViews"][doc["images"][0]["bufferView"]]
pos = bin_start + img_view.get("byteOffset", 0)
jpg = raw[pos:pos+img_view["byteLength"]]
assert jpg == photo.read_bytes(), "Source JPEG should be embedded unaltered."
assert len(art) == len(doc["meshes"])
primitives = [p for mesh in doc["meshes"] for p in mesh["primitives"]]
n_tri = sum(doc["accessors"][p["indices"]]["count"]//3 for p in primitives)
front = next(p for p in primitives if "TEXCOORD_0" in p["attributes"])
assert "COLOR_0" in front["attributes"], "Missing photo visibility attribute"
color = doc["accessors"][front["attributes"]["COLOR_0"]]
color_view = doc["bufferViews"][color["bufferView"]]
begin = bin_start+color_view.get("byteOffset",0) + color.get("byteOffset",0)
stride = {5121: 4, 5123: 8}[color["componentType"]]
alpha_bytes = raw[begin+stride-1:begin+stride*color["count"]:stride]
assert color["normalized"] and color["type"] == "VEC4"
assert min(alpha_bytes) == 0 and max(alpha_bytes) in (224, 225), (min(alpha_bytes), max(alpha_bytes))
mat = doc["materials"][front["material"]]
assert mat["alphaMode"] == "BLEND" and "baseColorTexture" in mat["pbrMetallicRoughness"]
positions = [doc["accessors"][p["attributes"]["POSITION"]] for p in primitives]
extent = [round(max(a["max"][axis] for a in positions)-min(a["min"][axis] for a in positions), 3)
          for axis in range(3)]
assert 30 <= extent[0] < 30.2 and 21.49 < extent[1] < 21.52 and 30 <= extent[2] < 30.2
report = {"glb": out_glb.name, "meshCount": len(art), "triangles": n_tri,
          "metresXYZ_Y_up": extent, "embeddedJpegBytes": len(jpg), "credit": credit,
          "sha256": hashlib.sha256(raw).hexdigest(), "sourceJPEGMatches": True,
          "meshCheck": "No degenerate polygons, loose vertices or non-manifold edges. "
                       "Intentional open skin boundaries at the glazing, oculus and overlay."}
(out/(name+".json")).write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
print(report, flush=True)

# Independent studio, excluded from the game asset. Lighting and water are illustrative.
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 14
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.transparent_max_bounces = 10
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.resolution_x, scene.render.resolution_y = 1320, 990
scene.render.resolution_percentage = 100
scene.render.threads_mode = "FIXED"
scene.render.threads = 6
world = bpy.data.worlds.new("Soft daylight")
scene.world = world
world.use_nodes = True
background = world.node_tree.nodes.get("Background")
background.inputs["Color"].default_value = (.66, .78, .97, 1)
background.inputs["Strength"].default_value = .74

def aim(obj, origin, target):
    obj.location = origin
    obj.rotation_euler = (Vector(target) - Vector(origin)).to_track_quat('-Z', 'Y').to_euler()


for label, loc, power, size, color in [
    ("Overcast sky", (-22, -18, 35), 17500, 23, (1, .95, .88)),
    ("Cloud rim", (17, 12, 26), 14300, 19, (.86, .92, 1)),
    ("Side strip", (25, -25, 11), 3500, 13, (1, .91, .77)),
]:
    lamp = bpy.data.lights.new(label, "AREA")
    lamp.energy, lamp.color = power, color
    lamp.shape, lamp.size, lamp.size_y = "RECTANGLE", size, size*.54
    fixture = bpy.data.objects.new(label, lamp)
    studio.objects.link(fixture)
    aim(fixture, loc, (0, 0, 8))

water = finish("Studio only | water", (.018, .067, .081), .42, .17)
water_nodes = water.node_tree.nodes
coords = water_nodes.new("ShaderNodeTexCoord")
tex = water_nodes.new("ShaderNodeTexNoise")
tex.inputs["Scale"].default_value = 1.2
tex.inputs["Detail"].default_value = 4.0
bump = water_nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = .23
bump.inputs["Distance"].default_value = .056
water.node_tree.links.new(coords.outputs["Object"], tex.inputs["Vector"])
water.node_tree.links.new(tex.outputs["Fac"], bump.inputs["Height"])
water.node_tree.links.new(bump.outputs["Normal"], water_nodes.get("Principled BSDF").inputs["Normal"])
model(studio, "Water_preview", [(-2000,-2000,.03),(2000,-2000,.03),(2000,2000,.03),(-2000,2000,.03)],
      [(0, 1, 2, 3)], water, open_surface=True)

def camera(label, location, target, lens):
    data = bpy.data.cameras.new(label)
    data.lens = lens
    data.clip_end = 2600
    obj = bpy.data.objects.new(label, data)
    studio.objects.link(obj)
    aim(obj, location, target)
    return obj


front = camera("01 | Promenade", (4, -52, 8.9), (0, 0, 10.0), 46)
back = camera("02 | Upper shell", (-24, 35, 39), (0, 0, 8.3), 39)
scene.camera = front
scene.render.filepath = "//"+name+".png"
reference = bpy.data.texts.new("SOURCE_AND_SCALE.txt")
reference.write(credit+"\n"+scene["Dimensions"]+"\n"+scene["Coverage"]+"\n")
bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+".blend")), compress=True, relative_remap=False)
if args.render:
    for camera_obj, suffix in ((front, ""), (back, "-Crown")):
        scene.camera = camera_obj
        scene.render.filepath = str(out/(name+suffix+".png"))
        bpy.ops.render.render(write_still=True)
