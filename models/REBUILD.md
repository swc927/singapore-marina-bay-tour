# Rebuild the Singapore models

Use Python 3 and Blender with its bundled glTF importer and exporter. The complete build was tested with Blender 5.3.1. Run these commands from the project root.

```sh
python3 build.py
python3 models/rebuild.py
```

1. The first command retrieves the Commons photographs and metadata into `.cache/` and builds the guide. Skip it when the numbered JPEGs are already present. To check the entire photo cache without downloading, use `python3 build.py --offline`.
2. The second command runs Blender in the background without network access. Use `--blender` followed by the executable path if Blender is outside your command path. For an alternative photo directory, pass `--cache` to both commands. The models use the guide’s 1,280-pixel-wide previews, including both Louis Vuitton photos.
3. Open the resulting `.blend` files for editing or import the matching `.glb` files in a 3D viewer. Both contain their required images. Keep the linked credits, adaptation notes and [map licence](../MAP-LICENCE.md) with shared copies.

The default destination is `models/built/`. A successful run replaces the selected pairs there. To check a subset without touching those files, for example, run `python3 models/rebuild.py --only apple lv --out models/built/test`.

| Group for `--only` | Filename before extension | Photos packed in Blender | Use in GLB |
|---|---|---|---|
| [bay](BAY.md) | Marina-Bay-Sands | 02 | Texture |
| bay | ArtScience-Museum | 15 | Texture |
| bay | Supertree-Grove | — | — |
| [apple](apple/APPLE-MODEL.md) | Apple-Marina-Bay-Sands | 07 | Texture |
| [helix](helix/SOURCES.md) | Helix | 17 | Blender reference only |
| [gardens](gardens/SOURCES.md) | Conservatories | 33, 38 | Blender references only |
| [stadium](stadium/STADIUM.md) | National-Stadium | 43 | Texture |
| [lv](lv/LV.md) | North-Crystal-Pavilion | 13 (S2), 12 (A3) | Textures |
| [flyer](flyer/FLYER-MODEL.md) | Singapore-Flyer | — | — |

## Verification and scope

The rebuild stages files in a fresh working directory, runs the Helix and conservatory geometry checks for those groups, then reopens each Blender file. It verifies photo bytes against the cache and checks that stored paths are relative, such as `//07.jpg`. It checks the GLB header, embedded resources and image count, imports each GLB into a fresh scene and checks for nonempty meshes. The final line reports the number of verified pairs. A complete run should report nine.

These are exterior studies in metres. Check each linked note for the origin, orientation, coverage and inferred geometry. Blender uses Z up and the GLBs use Y up. The generators reuse recorded geometry and fitted points. Recomputing the optional garden and pavilion fits requires NumPy and SciPy. Changes to Blender versions or source JPEGs can change the exported files.

## Assembling the scene

[PLACEMENT.tsv](PLACEMENT.tsv) gives the translation of each asset in metres east, north and up from the water at 1.284° N, 103.860° E. Use these values directly as X, Y and Z in Blender. For native glTF use east, up and negative north as X, Y and Z. Keep the scale at one and the original orientation. The placements are approximate. Files in the download use the same base name for each pair.

The [public project](https://github.com/swc927/singapore-marina-bay-tour) provides the generator scripts and editable geographic data. Photo-Index.txt in the model download supplies original titles, credits and licence links. The Apple and LV photo-textured adaptations are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), the stadium adaptation under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep the individual notes with each model. Other image, data and software licences remain separate.
