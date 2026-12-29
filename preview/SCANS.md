# Scanned materials and planting at Marina Bay

The original waterfront uses two scan-derived assets, a real timber surface and four modelled fern variants made from scanned plants. Each is applied to the [reconstructed waterfront](WHARF.md). Neither asset records the actual Singapore site. The mapped promenade, its two levels and the width of each board come from the reconstruction. The model does not identify the timber species or plant species at the venue.

## Sources and use

All assets below are available from [Poly Haven](https://polyhaven.com/license) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Only the asset files are used. The source pages identify the creators and their contributions.

| Source | Capture and processing | How the visitor sees it |
| --- | --- | --- |
| [Japanese Cedar Planks](https://polyhaven.com/a/japanese_cedar_planks) | Scanned by Charlotte Baglioni and processed by Rico Cilliers | The lower promenade and the entrance bridge use the colour, normal, displacement and packed occlusion and roughness maps. Fourteen individual strips are registered to the seams in the height map. |
| [Fern 02](https://polyhaven.com/a/fern_02) | Scanned by Rob Tuytel and modelled by Rico Cilliers | Four clumps with the original mesh, normals, UVs, indices, cutout mask, colour, surface normals, occlusion and roughness. The fronds are modelled textured surfaces. |
| [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01) | Scanned by Rob Tuytel and modelled by Rico Cilliers | The Tower 1 beds use the first two trunk and leaf pairs. Original glTF geometry, normals, UVs, indices, bark and leaf textures, cutout, roughness and occlusion are retained. |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Additional surface maps | The road material uses the OpenGL normal map and the green roughness channel. The three-metre repeat is a visual estimate. |
| [Palm Bark](https://polyhaven.com/a/palm_bark) | Charlotte Baglioni | Bark colour and height maps wrap the tapered palm trunks. Height changes the trunk outline and the smaller patterns that catch the light. |
| [Grey Tiles](https://polyhaven.com/a/grey_tiles) | Amal Kumar | The upper pavement, retaining wall and stairs use the additional packed map with the [existing colour and normal maps](LANDSCAPE.md). |

The positions of the two vegetation layers follow the palm row and low border visible in [photo 09 by Mustang Joe](https://commons.wikimedia.org/wiki/File:Apple_Store,_Singapore_(54149741336).jpg) (CC0). The count, clump shapes, spacing, wind, leaf colour and night illumination are estimates. The upper walk has 15 modelled palms with individually drawn leaflets. The lower border has 227 instances of the fern meshes, with a gap for the stairs. The palm crowns are generated geometry. The Palm Bark and Grey Tiles sources are credited as material maps because their public pages do not explicitly name a scanning role.

## Surface and performance choices

- [wharf.js](wharf.js) varies the source strip and grain offset per board. The visible surface rises and falls by a few millimetres along the edges. A continuous collision surface underneath keeps the walking camera steady. The boards have simulated dampness, metal fasteners, contact darkening and light falloff. The existing Wood Floor Deck material remains on other paths outside this pass.
- [palms.js](palms.js) instances the four local-space fern meshes and retains their original cutout masks. A small, position-dependent bend moves the foliage. The trunks and crowns share the same transformation so that their silhouettes line up.
- The scan step supplies 19 JPEGs (9,419,447 bytes), four fern meshes and two pairs of trunk and leaf meshes. The [hotel planting](hotelplants.js) puts the trees and understory in the arrival beds and fern clumps beside the garden link. Original local coordinates are scaled and rotated to fill the estimated beds. The sources do not identify species at MBS. These layers are assembled by the web and offline viewers. The earlier individual landmark exports remain separate.

## Reproduction

1. From the repository root run `python3 preview/scans.py`. It downloads the selected 1K maps, two original glTF files and their binary geometry into `.cache/scans`. It checks each SHA-256 against the pinned version and writes `ferns.json` and `pachira.json` with typed geometry data. Existing source files are verified on repeat runs.
2. Build the normal tour. The web packer imports the generated fern geometry and copies the 19 JPEGs into the terrain assets. Pass the texture dictionary to both `createWharf(scene,photos,resources)` and `plantWharf(scene,resources)`.
3. Run `node preview/test_terrain.mjs`. Compare opening, side and downward views in a WebGL 2 browser. Check the seams in daylight, the lights at the bridge and the base of each palm. Use **Real photo** to inspect the original waterfront.
