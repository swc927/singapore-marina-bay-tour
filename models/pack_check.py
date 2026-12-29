"""Normalize image and workspace paths in freshly staged Blender files and check paired GLBs."""
from collections import Counter
from pathlib import Path
import json
import struct
import sys
import bpy

if not bpy.app.background:
    raise RuntimeError("This check requires a background process.")
stage = Path(sys.argv[sys.argv.index("--")+1])
manifest = json.loads((stage/"manifest.json").read_text(encoding="utf-8"))
bpy.context.preferences.filepaths.save_version = 0
for name, spec in manifest.items():
    blend = stage/(name+".blend")
    bpy.ops.wm.open_mainfile(filepath=str(blend), load_ui=True, use_scripts=False)
    photos = spec["photos"]
    # Match bytes instead of assuming that the Blender image collection preserves load order.
    data = { (stage/".cache"/(key+".jpg")).read_bytes():key for key in photos }
    # Blender uses fixed-size character arrays. Overwrite stale suffixes before assigning
    # short relative names so the unused bytes cannot retain a previous machine path.
    filler = "//" + "_"*1000
    for image in bpy.data.images:
        if image.source != "FILE":
            continue
        assert image.packed_file, name + " contains an external file"
        relative = "//" + data[image.packed_file.data] + ".jpg"
        image.filepath_raw = filler
        image.filepath_raw = relative
        for part in image.packed_files:
            part.filepath = filler
            part.filepath = relative
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == "FILE_BROWSER" and space.params:
                    space.params.directory = filler.encode("ascii")
                    space.params.directory = b"//"
    bpy.context.scene.render.filepath = "//" + name + ".png"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend), compress=True, relative_remap=False)
    bpy.ops.wm.open_mainfile(filepath=str(blend), load_ui=True, use_scripts=False)
    packed = []
    for image in bpy.data.images:
        if image.source == "FILE":
            assert image.packed_file
            assert image.size[0] == 1280, (name, "use the 1,280 px guide preview")
            key = data[image.packed_file.data]
            assert image.filepath == f"//{key}.jpg"
            assert all(part.filepath == image.filepath for part in image.packed_files)
            packed.append(key)
    assert Counter(packed) == Counter(photos), (name, packed, photos)
    assert all(p.startswith("//") for p in bpy.utils.blend_paths(absolute=False, packed=True))
    glb = stage/(name+".glb")
    raw = glb.read_bytes()
    assert raw[:4] == b"glTF" and struct.unpack_from("<II",raw,4) == (2,len(raw))
    doc = json.loads(raw[20:20+struct.unpack_from("<I",raw,12)[0]])
    assert len(doc.get("images", [])) == spec["textures"], name
    assert all("uri" not in item for item in doc.get("images", [])+doc["buffers"])
    assert not doc.get("cameras") and not doc.get("animations")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    assert meshes and all(o.data.polygons for o in meshes)
    print("Verified", name, len(meshes), "mesh instances,", len(packed), "packed photos")
