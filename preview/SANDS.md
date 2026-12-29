# Marina Bay Sands in the interactive tour

The hotel is an architectural reconstruction using published dimensions, mapped outlines and photographs from several viewpoints. No survey, hotel laser scan or measured as-built mesh was available. The [downloadable Blender models](../models/BAY.md) remain separate. The web and offline previews build the detailed hotel at runtime.

## How to inspect it

1. Open **Marina Bay Sands** and compare the broad west elevation with photos 02 and 52. Move the camera sideways to see the projecting glass fins, their supports and the changing reflection. Change the time to evening to see a second set of texture coordinates light the windows and the SkyPark underside.
2. Fly around the narrow ends to the **Gardens side**. The eastern legs bend outwards by different amounts around the glazed atrium. The recessed doors and projecting planted balcony edges have separate surfaces.
3. Fly above the northern end and descend onto the observation terrace. The centre of this open area is near world coordinates (114.58, 192.50, −109.09) metres. The pool occupies three bays beside the palm row. A separate landing point beside the pool is near (68.80, 192.50, 34.57).

## Standalone daylight GLB

Open `Sands-SkyPark.glb` from the model archive in a glTF 2.0 viewer. In Blender choose **File → Import → glTF 2.0 (.glb/.gltf)**, select the file and switch to **Material Preview**. The detailed hotel and the earlier `Marina-Bay-Sands.glb` study occupy the same location. Load one at a time.

The detailed GLB uses metres, with +X east, +Y up, +Z south and grade at Y = 0. For the tour scene place it at (0, 1.5, 0). Blender converts the axes on import. Its equivalent translation is (0, 0, 1.5) in Blender's Z-up coordinates. The real-time viewing positions above use the tour coordinate system.

The file carries the same daytime geometry as the preview, ten embedded images and source credits in `asset.extras`. The seven daytime photos are 02, 49, 51, 52, 54, 55 and 62. The remaining textures are the paving colour and normal maps and the fern colour map with its cutout mask. The exporter converts the UV origin and paving repetitions, and distributes colour multipliers between the embedded photos and vertex colours. The viewer supplies the light and environment. The interactive preview adds the clock, evening photo 06, camera-dependent panorama 01, scene shadows and collision behaviour.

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

[The exporter](export_sands.mjs) writes a temporary binary, decodes every image using Sharp and reloads the file with Three.js GLTFLoader. It compares geometry indices, positions, normals, UV transformations, material settings, image dimensions and the foliage mask with the runtime model. It replaces `.cache/atlas/Sands-SkyPark.glb` after validation. A separate Blender import check found 61 meshes, 224,804 triangles, 61 materials, 22 meshes with texture coordinates and ten packed images.

## Geometry and reference controls

[The Arup Journal 1/2012](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf) describes the straight western and curved eastern legs (p. 17), the atrium (pp. 21–23), the SkyPark and its supports (pp. 24–25) and the glass fin system (pp. 64–65). [Safdie Architects](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark) and [Marina Bay Sands](https://www.marinabaysands.com/guides/exceptional-experiences/marina-bay-sands-architecture.html) provide further views and dimensions.

### Dimensions used in version 1.4

[Arup, pp. 17–23](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=17) gives the structural arrangement. [Safdie’s account in the CTBUH Journal, pp. 13–14](https://architecture-history.org/library/AJ/Marina%20Bay%20Sands%2C%20Singapore.pdf#page=2) describes the curtain wall and relative twist of the slabs. The [contractor’s illustrated book, p. 41](https://www.ssyenc.com/file/pds/20120821_MBS_ArtBook_English.pdf#page=21) identifies 12 lines of shading glass. The same pattern is visible in 02 and 52. The contractor's archival PDF may redirect.

| Element | Published or observed evidence | Reconstruction and limits |
| --- | --- | --- |
| Tower profile | OpenStreetMap ways 116801004, 172307472 and 172307471 in [outlines.json](../models/outlines.json). Arup describes one straight and one bowed slab per tower. | [Profiles](sandsprofile.js) retain separate axes. The three eastern curves have independent falloffs, slight twists and widening glazed end recesses. Their rates and the 13 m leg depths are fitted estimates. |
| Floor rhythm | Typical glazing spans 3 m. The spandrel is 350 mm deep in elevation. Arup puts the plant trusses at level 23. The upper five courses in 02 are about 1.28 times the ordinary pitch. | Use a 3 m typical pitch, larger base and plant courses, and 3.85 m upper courses. The level 23 belt at 74 m and crown at 175.25 m are reconstructed heights. The model has no floor-by-floor survey. |
| West fins | Arup pp. 64–65 gives pitches of 5 m at level 5 and 6 m at level 55, and projections from 0.6 to 1.2 m. | Eleven intervals between 12 fins imply about 55 and 66 m across the west face. These are inferred widths. Brackets follow the transoms. The separate roughly 1.56 m mullion rhythm, intake blades and low glazing are estimates. |
| Atrium | Arup pp. 21–23 gives approximate widths of 40, 20 and 10 m and inter-tower wall truss extremes of 47 and 27 m. | Five folds on each east wall, a pitched glazed roof and a planar screen to the west. The two inner endpoints at 37.5 and 36 m are interpolations. The interior connection, entrance details and individual kinetic flaps remain unresolved. |
| Roof | [Arup pp. 24–30 and 66](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=30) gives 340 m overall, 40 m maximum width, a 66.5 m overhang, the 191 m observation deck and 40/100 mm panel gaps. | 23 mapped sections based on way 116800998, with the prior 10.8 m westwards shift. The upper terrace is now 191 m above model grade. The hull tapers over the last 66.5 m. Dark strips simulate the plate gaps. Their distribution is approximate. |
| Supports | [JFE, figures 1 and 2, p. 5](https://www.jisf.or.jp/en/activity/sctt/documents/SCTT34.pdf#page=6) shows a 51 m bridge, 38 m section, 54.6 m tower-top steel length and 20 m between the outer girder lines on Tower 3. | Place 51 m bridge intervals between estimated breaks. W-shaped support frames meet the curved underside. The 54.6 m length guides the last pair of support stations, independently of the wider curtain wall. The steel drawing's 67.7 m projection and Arup's exterior overhang describe different controls. Positions of bearings, tubes and joints are approximations. |
| Water | Arup reports almost 1,400 m² and a 146 m infinity edge. | Three sections in a 150 m enclosure, with a 146 m longitudinal lip. Water faces cover 1,411 m². The water, equipment, planting and furniture are visual approximations. |

[The contractor](https://www.ssyenc.com/en/business/masterpiece/marina-bay-sands-hotel) gives a 206 m hotel height and a 12,408 m² SkyPark. The model reaches about 205.5 m at the highest roof enclosure. The tessellated terrace has a gross projected area of 12,558 m², about 1.2% larger. These are scale checks. The boundaries and height datums may differ.

### Hotel approach

The [garden link](sandsapproach.js) follows the east-side alignment in [the map notes](../MAP-LICENCE.md). Photo 49 locates the connection relative to the first two towers. It also shows the parallel bands of vegetation and the roof equipment on the long 22 m annex beside Tower 3. The annex gets a new outer skin and circular plant outlines. The gross depth of the bridge, 7.3 m width, 15.6 m deck level, 4.48 m clear path, pier positions, leaf shapes and equipment spacing are visual estimates. The link stops at the modelled section. No lift, full lower level, interior passage or route through the hotel is simulated. The game checks 108.8 m of this elevated walkway in both directions.

### Check the west view

Select **Sands • bay elevation** and **Real photo**. The view fits a central crop of photo 02. The photo dialog displays the wider original, including the museum. Run `node preview/test_sands.mjs` to reproduce the fixed-camera point errors, contact tests against the roof triangles, area and texture checks.

On a 1692 × 948 grid, minimise the squared image distances to the six upper corners and six ends of the plant bands. Constrain the camera to a 600 m horizontal radius about (48, 14), 5 m eye elevation, pitch −0.0035 rad and zero roll. Vary position along the circle, yaw, focal length and vertical lens shift. The position is chosen for visibility and repeatability. On the same grid and with each model fitted separately, point RMS fell from 29.84 to 19.94 px on the twelve fitted points, and from 34.27 to 21.11 px on six lower corners left out of the camera solve. Those points also help register the texture. This test evaluates one projection and does not give positional accuracy in metres.

## Reflections in version 1.5

[The mirror renderer](sandsmirror.js) builds a reflected camera for each of the three separately oriented west faces. Its off-centre frustum passes through the glass perimeter. A separate local plane covers the base of Tower 1 at [the arrival court](ARRIVAL.md). The door leaves share one approximate depth. Time changes and camera movement refresh visible mirrors. A stationary view can reuse them. Secondary water and Apple captures fall back to standard materials. The tower captures omit the hotel itself, dense vegetation, visitor and recursive water reflections. The door capture retains the court, supporting trusses and planter geometry. Small changes in panel reflection and brightness are simulated.

[UOB Plaza 1](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Sands_viewed_from_UOB_Plaza_1.jpg), [UOB Plaza 2](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Sands_viewed_from_UOB_Plaza_2.jpg) and [The Stamford](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Sands_viewed_from_The_Stamford_2.jpg) by Zairon, 2015, show the changing reflections and the stepped roof. Compare [the glass from below](https://commons.wikimedia.org/wiki/File:Viewing_up_Marina_Bay_Sands.jpg). These are visual references. The panorama preset is a virtual telephoto view. It is not surveyed to the photographer's position. See [the source list](../photos.tsv) and the photo guide for all credits and dates.

Run `node preview/test_reflection.mjs` to compare 48 mathematical ray intersections with projected coordinates. It also checks invalidation when moving or changing time, visibility restoration and near-door activation. The test addresses mirror geometry only. Some original highlights are fixed in the photographs and off-axis views have limited resolution. The sky, water colour and surface response are simulated.

[ARTESCAN's 2012 brochure, p. 4](https://www.artescan.net/files/temps/documentos/1371475862_artescan_brochure_en_2012_lq.pdf#page=4) illustrates a point cloud of MBS. We found no usable underlying points with redistribution rights. No dimensions were inferred from that illustration. [The scan register](SCANS.md) describes the representative plant assets.

## Photographic surfaces

[The tower module](sandsfinish.js) registers separate corner controls for each tower at its crown, mechanical band and lowest visible band. The high-resolution day crop of 02 spans x 3200–7430 and y 700–3070 in the original image. The evening crop of 06 uses x 465–938 and y 24–348 on a 1280 × 703 reference grid. Lower glazing uses the unobscured street view in 52 as a repeated sample. The central strip of 54 supplies balcony doors and planted edges. Upper glazing, end cladding, the glazed ribbon and rear clerestory use samples of 55. Strips of 49 supply the folded east glass between the towers. The panoramic reflection in 01 varies with view angle. Reflections already in a source image remain fixed.

[The SkyPark module](sandsroof.js) fits a strip from 06 to the curved soffit and samples 51 for the pool and central roof arrays. These are perspective-adjusted, tinted samples. The illumination captures one evening appearance. The roof paving uses Grey Tiles by Amal Kumar. The planting uses colour and cutout maps from Fern 02, scanned by Rob Tuytel and modelled by Rico Cilliers. [Asset credits and licences](SCANS.md) cover both. These materials come from other locations.

Photos 49, 50, 53, 55 and 56 guide the overall profile, rear curvature, narrow ends, roof supports and joints. The [photo register](../photos.tsv) links to the original views. Obstructed walls, interiors, individual room layouts and exact planting are unresolved. Image samples can soften, repeat or meet at a visible seam at close range.

## Checks and integration

Call `finishSands(group, photos, resources)` once after textures load and before creating the terrain index. This replaces the old children of the hotel group, preserving its origin. Call the returned function with daylight and nighttime intensities as time changes. The terrain index uses the six leg envelopes and the terrace surface. Small trim details stay outside the collision index.

Checked individual mesh indices, finite positions, texture bounds, the day and night emissive states, and landing and walking on the terrace. The pool blocked a test landing. Isolated browser views covered both elevations, the roof, the view from below and the illuminated western elevation. These checks establish rendering and navigation behaviour. Real-world accuracy still depends on the visible parts of the references.

## Credits for projected photographs

The Tower 1 entrance uses [photos 62 and 63](ARRIVAL.md#evidence), by William Cho and Jacklee respectively. Their crops retain the original CC BY-SA 2.0 and CC BY-SA 3.0 terms. Only 62 is included in the static model. See [The Shoppes](SHOPPES.md) for 64 and 65.

The image adaptations use the source licences linked below. Retain attribution and share-alike terms for the applicable images and their adaptations.

* 01, [Singapore Marina Bay Aerial](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg) by Omar David Sandoval Sida, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 02, [Marina Bay Sands Hotel and Shopping Complex, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_and_Shopping_Complex,_Singapore_(54146513412).jpg) by Mustang Joe, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* 06, [Marina Bay Sands at night, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night,_Singapore,_20240121_2022_2853.jpg) by Jakub Hałun, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
* 49, [Luftbild Marina Bay Sands Hotel Singapur](https://commons.wikimedia.org/wiki/File:Luftbild_Marina_Bay_Sands_Hotel_Singapur_(36365614580)_(2).jpg) by dronepicr, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0).
* 51, [Aerial of the roof top pool Marina Bay Sands Hotel](https://commons.wikimedia.org/wiki/File:Aerial_of_the_roof_top_pool_Marina_Bay_Sands_Hotel_(36592484922)_(2).jpg) by dronepicr, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
* 52, [Marina Bay Sands towers seen from below on a cloudy day](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_towers_seen_from_below_on_a_cloudy_day,_Singapore_-_September_2024.jpg) by Tetiana Stepanets, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 54, [Marina Bay Sands Hotel](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_-_panoramio_(2).jpg) by Richard Horvath, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
* 55, [Marina Bay Sands Hotel](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_-_panoramio_(204).jpg) by Андрей Бобровский, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0).
* 58, [Marina Bay Sands at night in 2023](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night_in_2023.jpg) by Renek78, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Four clear groups of rooms are repeated behind the eastern balcony edges to approximate the lights visible through trees. The pattern does not represent occupancy.
* Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [map sources and licence](../MAP-LICENCE.md).
