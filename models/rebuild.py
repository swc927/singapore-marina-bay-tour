#!/usr/bin/env python3
"""Recreate nine Singapore GLBs and their paired editable Blender files from the offline cache."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
# Each tuple names the output, numbered photos packed into the .blend, and number
# of JPEGs expected in the GLB. Some .blend images serve only as reference planes.
MODELS = {
    "bay": [("Marina-Bay-Sands", ["02"], 1), ("ArtScience-Museum", ["15"], 1),
            ("Supertree-Grove", [], 0)],
    "apple": [("Apple-Marina-Bay-Sands", ["07"], 1)],
    "helix": [("Helix", ["17"], 0)],
    "gardens": [("Conservatories", ["33", "38"], 0)],
    "stadium": [("National-Stadium", ["43"], 1)],
    "lv": [("North-Crystal-Pavilion", ["13", "12"], 2)],
    "flyer": [("Singapore-Flyer", [], 0)],
}
INPUTS = {
    "bay": ["outlines.json", "grove.json"],
    "helix": ["centreline.json", "SOURCES.md", "check.py"],
    "gardens": ["footprints.json", "fit.json", "SOURCES.md", "check.py"],
}


def run(args, stage):
    cache = stage/".cache"
    cache.mkdir()
    manifest = {name:dict(photos=ids, textures=count) for group in args.only
                for name, ids, count in MODELS[group]}
    for key in sorted({p for v in manifest.values() for p in v["photos"]}):
        photo = args.cache/(key+".jpg")
        if not photo.is_file():
            raise SystemExit(f"Missing {photo.name}. Populate the project cache with build.py first.")
        shutil.copyfile(photo, cache/photo.name)
    (stage/"manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
    command = [args.blender, "-b", "--factory-startup", "--disable-autoexec", "--python-exit-code", "1"]

    def execute(script, *params):
        print("Running", script.name, flush=True)
        subprocess.run(command + ["-P", str(script), "--", *map(str, params)], cwd=stage, check=True)

    arguments = {
        "apple": ["--photo", cache/"07.jpg"],
        "stadium": ["--photo", cache/"43.jpg"],
        "lv": ["--s2", cache/"13.jpg", "--a3", cache/"12.jpg"],
    }
    for group in args.only:
        target = stage/group
        target.mkdir()
        source = HERE if group=="bay" else HERE/group
        script = target/(group+".py")
        for item in [script.name, *INPUTS.get(group, [])]:
            shutil.copyfile(source/item, target/item)
        if group in ("helix", "gardens"):
            for number in MODELS[group][0][1]:
                shutil.copyfile(cache/(number+".jpg"), target/f"reference-{number}.jpg")
            execute(script)
            execute(target/"check.py")
        elif group == "bay":
            execute(script)
            target = target/"built"
        else:
            execute(script, "--out", target, *arguments.get(group, []))
        for name, _, _ in MODELS[group]:
            for ext in (".blend",".glb"):
                shutil.copyfile(target/(name+ext), stage/(name+ext))
    execute(HERE/"pack_check.py", stage)
    # No output is replaced until every generator and check has succeeded.
    for name in manifest:
        for ext in (".glb",".blend"):
            (stage/(name+ext)).replace(args.out/(name+ext))
    print(f"Verified and wrote {len(manifest)} model pairs to {args.out}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--blender", default="blender", help="Blender 5.3 executable on PATH or a full path")
    cli.add_argument("--cache", type=Path, default=HERE.parent/".cache")
    cli.add_argument("--out", type=Path, default=HERE/"built")
    cli.add_argument("--only", nargs="+", choices=list(MODELS), default=list(MODELS))
    args = cli.parse_args()
    args.only = list(dict.fromkeys(args.only))
    if not shutil.which(args.blender):
        cli.error("Blender was not found. Pass its executable with --blender.")
    args.blender = str(Path(shutil.which(args.blender)).resolve())
    args.out = args.out.resolve()
    args.out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.out, prefix="staging-") as workspace:
        run(args, Path(workspace))
