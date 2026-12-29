# Apple waterfront and the two levels of Olympic Walk

The promenade follows **100 metres of mapped water edge**. Its inner walking lines take a slightly longer route around the bend. The geometry combines map data, a published structural section and visual estimates from local photographs. This is an architectural reconstruction. It has no site survey or photogrammetric capture.

## Evidence

- [Photo 09, looking along the promenade](https://commons.wikimedia.org/wiki/File:Apple_Store,_Singapore_(54149741336).jpg) guided the camera, stone terrace, planters, shelters, palm row and two levels of lighting.
- [Photo 08, bridge and bay rail](https://commons.wikimedia.org/wiki/File:Apple_Marina_Bay_Sands,_Marina_Bay,_Singapur,_2023-08-16,_DD_105-107_HDR.jpg) shows the bent steel posts, tension wires, low L-shaped lamps and timber orientation. [Photo 07](https://commons.wikimedia.org/wiki/File:Glass_dome_of_Apple_Marina_Bay_Sands_on_the_water,_Singapore_-_September_2024.jpg) places the approach above the dark plinth. [The aerial view](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg) supplies context for the shoreline and mall. The project photo viewer gives the image credits.
- [The Arup Journal, issue 1/2012, pp. 58–59, figures 11–14](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=58) documents the original Crystal Pavilion footbridges. Its 3.5 m section, central spine, transverse crossheads and ten slender piers inform the visible bridge. The paper predates the Apple refit. The current support positions, bend and elevation profile remain estimates.
- [Japanese Cedar Planks and Grey Tiles](SCANS.md) provide CC0 samples of comparable surfaces. Their grain, diffuse colour and paving normals combine with generated board joints, fasteners, contact shading, damp patches and warm light pools. The material photographs were taken elsewhere. Lighting and wetness are artistic approximations.

## Map geometry and estimates

Coordinates derive from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, snapshot 2026-12-28 20:36 UTC. See [map licence](../MAP-LICENCE.md). Local x equals 111292 times longitude minus the 103.86° origin, with the subtraction performed first. Local z equals 110575 times the difference between the 1.284° origin and latitude. Positive y points up. One unit represents one metre.

| Input | Use in the scene |
| --- | --- |
| [Water edge 1313321632](https://www.openstreetmap.org/way/1313321632) | Follow the edge for 100 m starting 10 m along the segment from local x −213.83, z 40.60. Add half a metre of timber beyond each end for the visitor's footprint. |
| [Lower Olympic Walk 162525974](https://www.openstreetmap.org/way/162525974), [upper walk 528509258](https://www.openstreetmap.org/way/528509258) | Timber below and paving above, with a stepped connection and sheltered upper walk. |
| [Steps 1460669044](https://www.openstreetmap.org/way/1460669044), [lower link](https://www.openstreetmap.org/way/1460669046), [upper link](https://www.openstreetmap.org/way/1460669045) | Sixteen mapped risers. Assumed 0.14 m each, from scene y 1.68 to 3.92. The visitor follows a smooth collision surface over the visible treads. |
| [Approach 821764693](https://www.openstreetmap.org/way/821764693), [shop entrance 7672940921](https://www.openstreetmap.org/node/7672940921) | The over-water curve covers 39.06 m in plan, including its overlap at the door. It rises to scene y 4.5. The final bend is fitted to the entrance direction to avoid a sharp corner. The glass entrance stays closed. |

The 9.5 m lower deck width, site elevations, handrail height, board sizes, plant locations, shelter spacing, fixture brightness and finishes are inferred. Actual public access, grades and accessibility cannot be inferred from the walk simulation.

## Reproduce and verify

1. Follow the project setup in [README](../README.md). Supply the local texture dictionary to `createWharf(scene, photos, resources)` and store the group as `loaded.Wharf` before building the terrain index. Call `loaded.Wharf.userData.light(day, night)` when the sun changes. The existing transfer buttons remain available at Helix and the Skyway. Walking the waterfront needs no transfer.
2. From the repository root run `node preview/test_terrain.mjs`. It loads the nine landmark models, applies the Apple and Shoppes geometry, and checks 18 starts, 1,080 movement updates, the four original transfer pairs, closed-door and rail collision, and vertical takeoff and landing. Texture stubs keep the geometry checks independent of WebGL.
3. Inspect the promenade, bridge and door views in the browser. The visitor starts are 2, 16 and 17. Try walking across the stairs and bridge, flying over the handrail and returning to land. Day and night change the light falling across the planks.

The test sums actual 3D movement in both directions. One-way distances are 101.48 m on the lower walking line, 106.43 m on the upper walking line, 3.85 m across the lower approach, 38.26 m from the quay to the stopping point before the closed door and 14.30 m over the stairs including both landings. These distances describe the model.
