# Marina Bay Sands in the interactive tour

The hotel is an architectural reconstruction using published dimensions, mapped outlines and photographs from several viewpoints. No survey, hotel laser scan or measured as-built mesh was available. The [downloadable Blender models](../models/BAY.md) remain separate. The web and offline previews build the detailed hotel at runtime.

## How to inspect it

1. Open **Marina Bay Sands** and compare the broad west elevation with photos 02 and 52. Move the camera sideways to see the projecting glass fins, their supports and the changing reflection. Change the time to evening to see a second set of texture coordinates light the windows and the SkyPark underside.
2. Fly around the narrow ends to the **Gardens side**. The eastern legs bend outwards by different amounts around the glazed atrium. The recessed doors and projecting planted balcony edges have separate surfaces.
3. Fly above the northern end and descend onto the observation terrace. The centre of this open area is near world coordinates (114.58, 202.90, −109.09) metres. The pool occupies three bays beside the palm row. A separate landing point beside the pool is near (68.80, 202.90, 34.57).

## Standalone daylight GLB

Open `Sands-SkyPark.glb` from the model archive in a glTF 2.0 viewer. In Blender choose **File → Import → glTF 2.0 (.glb/.gltf)**, select the file and switch to **Material Preview**. The detailed hotel and the earlier `Marina-Bay-Sands.glb` study occupy the same location. Load one at a time.

The detailed GLB uses metres, with +X east, +Y up, +Z south and grade at Y = 0. For the tour scene place it at (0, 1.5, 0). Blender converts the axes on import. Its equivalent translation is (0, 0, 1.5) in Blender's Z-up coordinates. The real-time viewing positions above use the tour coordinate system.

The file carries the same daytime geometry as the preview, seven embedded images and source credits in `asset.extras`. The four daytime photos are 02, 51, 52 and 54. The remaining textures are the paving colour and normal maps and the fern colour map with its cutout mask. The exporter converts the UV origin and paving repetitions, and distributes colour multipliers between the embedded photos and vertex colours. The viewer supplies the light and environment. The interactive preview adds the clock, evening photo 06, camera-dependent panorama 01, scene shadows and collision behaviour.

### Rebuild and verify

With the repository dependencies installed, run the following from the repository root. The first six commands prepare the assets. When those caches are ready, only the last command is needed.

```sh
npm ci
python3 build.py
python3 preview/landscape.py
python3 preview/scans.py
python3 preview/atlas.py
node preview/atlas.mjs
node preview/export_sands.mjs
```

[The exporter](export_sands.mjs) writes a temporary binary, decodes every image using Sharp and reloads the file with Three.js GLTFLoader. It compares geometry indices, positions, normals, UV transformations, material settings, image dimensions and the foliage mask with the runtime model. It replaces `.cache/atlas/Sands-SkyPark.glb` after validation. A separate Blender import check found 31 meshes, 119,036 triangles, 31 materials, nine meshes with texture coordinates and seven packed images.

## Geometry and reference controls

[The Arup Journal 1/2012](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf) describes the straight western and curved eastern legs (p. 17), the atrium (pp. 21–23), the SkyPark and its supports (pp. 24–25) and the glass fin system (pp. 64–65). [Safdie Architects](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark) and [Marina Bay Sands](https://www.marinabaysands.com/guides/exceptional-experiences/marina-bay-sands-architecture.html) provide further views and dimensions.

| Part | Reference | Reconstruction choice |
| --- | --- | --- |
| Tower controls | OpenStreetMap ways 116801004, 172307472 and 172307471 in [outlines.json](../models/outlines.json) | Orient each western wall independently. Divide the estimated 183.5 m height below the clerestory into 55 equal intervals. Actual storey heights vary. |
| Atrium | Arup gives approximate widths of 40, 20 and 10 m and a fall from around 20 to six storeys. | Model the extra depth as a quadratic curve that reaches zero at 20, 13 and six storeys respectively. The depths of the individual legs, the narrow glazed slot and the connecting atrium walls are estimates. |
| Curtain wall | Arup describes the fins at 5 m centres at level 5 and 6 m centres at level 55. The glass projects 1.2 m near the ends and 0.6 m near mid-height. | Ten intervals across each tower widen with height. Each fin is a separate projecting surface with an exposed edge and a transom bracket. The secondary mullion spacing follows the rhythm in 52. |
| SkyPark | OpenStreetMap way 116800998, the published 66.5 m cantilever and the aerial views in 49 and 51 | Interpolate 20 cross sections over 340 m. A 10.8 m local westward adjustment aligns the mapped deck with the three support cores. The exact extent past the structural support is uncertain. The terrace is 201.4 m above the group origin. |
| Pool and planting | Arup reports nearly 1,400 m² of pool surface. Photo 51 shows the three water sections, a palm row and the roof arrays. | Three 50 m sections have about 9.4 m of visible water width. The joints, planting, furniture, pavilion heights and roof details are approximate. |

## Photographic surfaces

[The tower module](sandsfinish.js) registers separate corner controls for each tower at its crown, mechanical band and lowest visible band. The high-resolution day crop of 02 spans x 3200–7430 and y 700–3070 in the original image. The evening crop of 06 uses x 465–938 and y 24–348 on a 1280 × 703 reference grid. Lower glazing uses the unobscured street view in 52 as a repeated sample. The central strip of 54 supplies balcony doors and planted edges. The panoramic reflection in 01 varies with view angle. Reflections already in a source image remain fixed.

[The SkyPark module](sandsroof.js) fits a strip from 06 to the curved soffit and samples 51 for the pool and central roof arrays. These are perspective-adjusted, tinted samples. The illumination captures one evening appearance. The roof paving uses Grey Tiles by Amal Kumar. The planting uses colour and cutout maps from Fern 02, scanned by Rob Tuytel and modelled by Rico Cilliers. [Asset credits and licences](SCANS.md) cover both. These materials come from other locations.

Photos 49, 50, 53 and 55 guide the overall profile, rear curvature, narrow ends, roof supports and joints. The [photo register](../photos.tsv) links to the original views. Obstructed walls, interiors, individual room layouts and exact planting are unresolved. Image samples can soften, repeat or meet at a visible seam at close range.

## Checks and integration

Call `finishSands(group, photos, resources)` once after textures load and before creating the terrain index. This replaces the old children of the hotel group, preserving its origin. Call the returned function with daylight and nighttime intensities as time changes. The terrain index uses the six leg envelopes and the terrace surface. Small trim details stay outside the collision index.

Checked individual mesh indices, finite positions, texture bounds, the day and night emissive states, and landing and walking on the terrace. The pool blocked a test landing. Isolated browser views covered both elevations, the roof, the view from below and the illuminated western elevation. These checks establish rendering and navigation behaviour. Real-world accuracy still depends on the visible parts of the references.

## Credits for projected photographs

The image adaptations use the source licences linked below. Retain attribution and share-alike terms for the applicable images and their adaptations.

* 01, [Singapore Marina Bay Aerial](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg) by Omar David Sandoval Sida, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 02, [Marina Bay Sands Hotel and Shopping Complex, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_and_Shopping_Complex,_Singapore_(54146513412).jpg) by Mustang Joe, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* 06, [Marina Bay Sands at night, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night,_Singapore,_20240121_2022_2853.jpg) by Jakub Hałun, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
* 51, [Aerial of the roof top pool Marina Bay Sands Hotel](https://commons.wikimedia.org/wiki/File:Aerial_of_the_roof_top_pool_Marina_Bay_Sands_Hotel_(36592484922)_(2).jpg) by dronepicr, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
* 52, [Marina Bay Sands towers seen from below on a cloudy day](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_towers_seen_from_below_on_a_cloudy_day,_Singapore_-_September_2024.jpg) by Tetiana Stepanets, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 54, [Marina Bay Sands Hotel](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_-_panoramio_(2).jpg) by Richard Horvath, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
* 58, [Marina Bay Sands at night in 2023](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night_in_2023.jpg) by Renek78, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Four clear groups of rooms are repeated behind the eastern balcony edges to approximate the lights visible through trees. The pattern does not represent occupancy.
* Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [map sources and licence](../MAP-LICENCE.md).
