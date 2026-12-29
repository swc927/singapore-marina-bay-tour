# National Stadium exterior in the browser

The [roof model notes](../models/stadium/STADIUM.md) cover the dimensions, local axes, source geometry and original southwest camera. The browser adds two photographic views to parts of the fixed shell. The original textured moving panels and the open end remain in place. The lighter diagonal strips and dark louvre headers follow the contrast visible in the southwest photograph.

## Sources and changes

- [Photo 43, Singapore Sports Hub with National Stadium, 20 February 2015](https://commons.wikimedia.org/wiki/File:Singapore_Singapore-Sports-Hub-with-National-Stadium-01.jpg). **Photo by CEphoto, Uwe Aranas**, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The southwest view is scaled to 1280 × 738, masked to the roof, mapped to the curved surface and colour adjusted.
- [Photo 46, Blazing hot day Singapore Sports Hub dome, 22 May 2022](https://commons.wikimedia.org/wiki/File:Blazing_hot_day_Singapore_Sports_Hub_dome.jpg). **Jnzl's Photos**, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The oblique side view is scaled to 1280 × 853, masked, projected, colour adjusted and blended with photo 43.

The combined photographic adaptation is shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep both photographer credits and licence links with the adaptation. Images record daylight in different years. The simulation retains some lighting and shadows from those dates.

## Registration and limits

The browser reverses the model's 50.2° bearing to recover local roof coordinates in metres. Each of the two cameras projects those coordinates to image pixels. Polygon masks trace interior patches of the fixed shell clear of the skyline, trees, opening and movable panels. The projection fades over seven pixels at the mask boundaries and towards grazing angles. Plain cladding remains outside the supported areas. No signage, pitch, seating, interior or new building mass was inferred.

Photo 43 reuses the fitted SkyPark camera. Photo 46 has an estimated camera fitted to three points on the end of the retractable canopy at (710,269), (885,279) and (795,250), plus eleven points along the fixed and moving silhouettes. The fit gives an approximate range of 1.53 km and a projected scale of 2.70 pixels per metre at the ring centre. This second camera has no surveyed position. The largest discrepancy at those three canopy controls is about 11 pixels on one axis. Rib locations and the transition between the two viewpoints may differ from the actual building.

For a numerical check, load the National Stadium GLB with Three.js GLTFLoader, call `finishStadium(group,photos)` after the materials are initialised, and inspect `viewA` and `viewB` on the four fixed skin meshes. Each attribute contains the UV pair and a blend weight. The 21,681 vertices tested all have values in [0,1]. For 8,640 vertices at least one view has positive weight. Photo 43 coordinates agree with the original GLB's projection within 0.001 source pixel after accounting for the different vertical texture conventions. This checks the implementation against the original fit, without independently establishing survey accuracy.

When checking the silhouette in the city view, omit the separate OpenStreetMap stepped roof parts from the city extrusions. The site data includes 21 overlapping parts with IDs in the range 530727673 through 530727727. They obscure the curved GLB when drawn together. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
