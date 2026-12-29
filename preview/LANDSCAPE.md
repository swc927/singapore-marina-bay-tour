# Marina Bay ground, roads and planting

The preview uses mapped shorelines, streets, pedestrian alignments, planting areas and individual tree points. The ground materials are photographs of similar surfaces. The plants are illustrative 3D instances. The model does not establish exact finishes, tree species, heights, canopy extent or pedestrian access.

## Restore the six source textures

From the repository root, run `python3 preview/landscape.py`. This standard-library command downloads the original 1K JPEG files under `.cache/landscape/` and checks their SHA-256 digests. It checks existing files without overwriting them. If a digest changes, inspect the provider's current asset before accepting a new version. The six files occupy 5,143,753 bytes in total. The browser reads local textures with no live API dependency.

| Material and creator | Photographic maps | Repeat span |
|---|---|---|
| [Grey Tiles by Amal Kumar](https://polyhaven.com/a/grey_tiles) | Diffuse and OpenGL normal | 2.2 m |
| [Leafy Grass by Charlotte Baglioni](https://polyhaven.com/a/leafy_grass) | Diffuse and OpenGL normal | 2 m |
| [Asphalt 02 by Rob Tuytel](https://polyhaven.com/a/asphalt_02) | Diffuse | 3 m |
| [Wood Floor Deck by Dimitrios Savva](https://polyhaven.com/a/wood_floor_deck) | Diffuse | 1.8 m |

[Poly Haven](https://polyhaven.com) releases these assets under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See [the provider licence](https://polyhaven.com/license) and [API terms](https://polyhaven.com/our-api). Each download uses the official asset host. The helper contains the exact byte hashes and a project-specific User-Agent. RGB colour and linear normal data are handled separately. Ground colour and normal strengths are adjusted in the renderer. The name, precise source and SHA-256 for each JPEG follow.

- [wood_floor_deck_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_floor_deck/wood_floor_deck_diff_1k.jpg) `1f2c623e87b0ee905f6f4ec8664dd19b4b135207c96e86198ff2919770b47166`
- [grey_tiles_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/grey_tiles/grey_tiles_diff_1k.jpg) `17369bca024842b44c25b57fa943ea7d676994245d1f029ef6b481c1d3bf8ae3`
- [grey_tiles_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/grey_tiles/grey_tiles_nor_gl_1k.jpg) `3937ee2e30904351572aed1ebb30c2dcd07c1d38c377c73860df39845f0c401e`
- [leafy_grass_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_diff_1k.jpg) `cfa40bc9d9417d1852db8753a8d5917f110c40101179f63543c382e39bc05e4a`
- [leafy_grass_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_nor_gl_1k.jpg) `832328216adc0a7e1f70a31d5ee48c9ab7f2152d83816122736cf42ac4b2ebd6`
- [asphalt_02_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg) `1aa5ce99f58a625c71d48cfc3e68b65ca85ccb00f39e045c0a928608a0ea25ed`

## Geographic data

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database in [landscape.json](landscape.json) is supplied under ODbL 1.0. Retain the map credit and link with rendered uses. [Map documentation](../MAP-LICENCE.md) records the companion site data. The [Overpass](https://overpass-api.de/) snapshot date was 28 December 2026, 20:36 UTC.

- Local metres use east = (longitude − 103.860) × 111292 and north = (latitude − 1.284) × 110575. Three.js uses X east, Y up and Z south. The original land and park geometry is extruded to 1.50 m and 1.53 m above the local water plane. Additional green areas are 1.535 m. Path surfaces are at 1.61 m.
- The roads layer has 5,285 source ways and 5,290 strips after clipping. It excludes underground, tunnel and some private or parking approaches. Pavement width uses explicit width tags where available. Fallbacks use 3.2 m per tagged lane plus 0.3 m, or 4 m for services and one-way streets and 6.2 m for other roads. Lane separators only appear on tagged multi-lane roads. They are schematic and do not reproduce signs, road markings or junction rules. The 85 mapped bridge strips retain their crossings at a schematic height of 1.65 m. Other roads sit at 1.57 m. Bridge clearances, supports, ramps, vehicle access and traffic are unresolved.
- The pedestrian layer clips 1,743 of the 1,754 source lines to land, producing 1,796 strips. Missing widths use representative values from 1.7 m for a trail to 4.2 m for a pedestrian street. Asphalt and timber tags select dedicated materials. Unclassified walks and steps use the neutral paving texture and remain flat. Clipping and approximate widths can cause small overlaps or gaps.
- Of 659 mapped tree points, 648 remain at their recorded coordinates after land and major overlap checks. Representative spacing places another 246 plants on 35 tree rows. An additional 1,751 representative plants lie inside 40 mapped gardens, woodlands and scrub polygons. These are deterministic samples that avoid mapped obstructions, paths and the central Grove opening. The 2,645 plants include 67 palm forms. Canopy sizes, colours and heights are estimates. The palm shapes draw on [the waterfront palm row](https://www.openstreetmap.org/way/687912601), [World of Palms](https://www.openstreetmap.org/way/171979091) and [the official garden guide](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/world-of-plants.html). Other mapped examples include [the Chinese Garden](https://www.openstreetmap.org/way/171979089) and [Serene Garden](https://www.openstreetmap.org/way/1101905284).
- Road, green, row and stand records begin with the OSM way ID. Tree point records begin with the OSM node ID. Walk records begin with the zero-based path index in the companion site file. The final item of each strip or planting group lists metre coordinates. Tree type 0 means broadleaf, 1 palm and 2 scrub.

## Reproduction and validation

1. Use the committed JSON for the recorded snapshot. For a deliberate data refresh in a separate checkout, install Shapely 2.x and run `python3 preview/landscape.py --maps`. This overwrites the generated JSON using current map data. The three exact queries live in the helper. To use archived responses, append `--offline DIRECTORY` with files named `landscape-overpass.json`, `landscape-roads.json` and `water.json`. Source responses containing extra metadata are excluded from distribution.
2. Call `createLandscape(scene, site, resources)` with the original site object and a dictionary of Three.js textures keyed by JPEG filename. The returned group contains terrain, five surface layers plus land and park geometry, and instanced vegetation in spatial cells. Building generation stays in the host scene.
3. Compare the boardwalk, World of Palms and Supertree Grove from low and aerial viewpoints. Check that the palms and their shadows follow the waterfront, the main Grove opening stays clear, and walking surfaces and roads remain distinct. The mapped layer does not supply collision or navigation data.

## Contact shadows

The renderer builds a shared ambient occlusion texture from the low building footprints and the actual positions of the tree instances. It fades indirect light near walls and under foliage across the roads, paving and park materials. This is a soft approximation in addition to the moving sun shadow. It is independent of the historic photographs.
