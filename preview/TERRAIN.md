# Exploring Marina Bay on foot and in flight

The visitor can walk on the [Apple waterfront](WHARF.md), mapped land, the Helix Bridge and the OCBC Skyway. The four bay-facing Helix viewing pods and the short Bayfront junction are part of the walking surface. Choose the Helix view to start on the northern part of the deck. The Garden Rhapsody view starts on the Skyway. At either end of the Helix and on the two Skyway loops, an optional instant transfer connects the deck and the path below. Flight also works wherever there is sufficient clearance.

The model covers part of Singapore. It does not include continuous ramps or elevators between all levels. This is a visual exploration of approximate architecture. Ground coverage says nothing about actual public access, traffic, barriers, opening hours or safe real-world routes.

## Integration

1. Build the landscape and place the nine landmark GLBs at their final transforms. Pass the loaded landmark groups to `createTerrain(scene, loaded)` once. Keep the moving character outside the set of static groups.
2. Use `spawn(i)` and `heading(i)` for the initial foot position and facing of any viewpoint from 0 to 17. At angle zero the visitor faces positive Z. Forward motion has components `sin(angle), 0, cos(angle)`.
3. Call `move(foot, delta, flying)` with a world-space displacement in metres each frame. It updates the supplied Three.js vector and returns whether the feet have reached a walkable surface. Flight can climb from the deck in a gap, descend to it or continue above water.
4. Call `land(foot.clone())` to check a proposed vertical descent. A successful call moves its argument to the floor. A roof, canopy or other obstruction cancels the descent. A false result leaves its argument unchanged. Use `surface(x, z, y)` to obtain the highest clear walking surface up to the given height. The default ceiling is infinity. A missing floor returns `null`.
5. Call `camera(pivot, desired)` after computing the chase camera. It shortens the supplied camera position toward the pivot if the sightline is obstructed.

## Optional instant transfers

[The transfer module](transfers.js) adds no ramps, lifts or other geometry. Call `createTransfers(terrain)` once, then pass the visitor’s foot position to the returned function while walking. A nearby transfer returns a button label and a fresh destination vector. Move the visitor only after they select the button. Elsewhere the function returns `null`.

| Model connection | Horizontal distance between stops | Height change | Ground path |
| --- | ---: | ---: | --- |
| South Helix to Bayfront | 6.48 m | 3.97 m | [Paved footway](https://www.openstreetmap.org/way/164881552) |
| North Helix to Youth Olympic Park | 4.70 m | 3.96 m | [Shared pedestrian and cycle path](https://www.openstreetmap.org/way/149965090) |
| Southern Skyway loop to the grove | 5.28 m | 21.89 m | [Path around the southern tree](https://www.openstreetmap.org/way/172297173) |
| Northern Skyway loop to the grove | 6.49 m | 21.89 m | [Path around the northern tree](https://www.openstreetmap.org/way/172297192) |

Both bridge ends project onto mapped land. The nearest path centrelines are about 0.17 m and 2.61 m away in plan, but the modelled deck is about 3.8 m above path height. The upper stops sit 2 m inside each end, with lower stops at mapped path vertices clear of the bridge structure. The [Skyway](https://www.openstreetmap.org/way/687915906) stops follow the [southern](https://www.openstreetmap.org/way/741171247) and [northern](https://www.openstreetmap.org/way/741171246) path spurs. The distances describe game shortcuts only. They do not identify real entrances or accessible routes.

The terrain checks confirmed all eight destinations, both directions of each pair, 200 positions near the bridge ends and 48 points on the Skyway loops. No shortcut appeared mid-span, over the water or suspended above a stop.

## Sources and approximations

- [Site geometry](../models/site.json) supplies the land polygons, water holes, parks and extruded buildings. [Landscape geometry](landscape.js) supplies the visible heights of roads, paths and planted areas over land. Local X points east, Y is elevation and Z points south. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](../MAP-LICENCE.md).
- Floors above ground are sampled directly from the transformed triangles of the [Helix](../models/helix/SOURCES.md) and [Skyway](../models/BAY.md). The test allows for a 6 mm tessellation seam at the Helix pod entrances. The bridge's elevation profile and Skyway model are approximations.
- At two Skyway loop entrances the original ribbon mesh carries intersecting interior handrails across the path. The preview shortens four runs to their existing geometric intersections on a copy of the rail mesh. The downloaded GLB retains its original shape. If the topology changes, revisit the segment indices in `joinRails`.
- Mesh collision uses a 1.82 m tall upright box with a 0.285 m half-width, a 0.30 m step limit and substeps no longer than 0.24 m. These are gameplay settings. Some enclosed landmark footprints use a conservative convex boundary. Static scenery such as decorative vegetation is excluded. Building roofs, open water and unmodelled approach spans are excluded from walking.
- Horizontal flight limits come from the mapped extent. The study uses a 1,900 m ceiling and 0.55 m minimum foot height over water. These are camera-world settings. They do not represent flight regulations.

## Current waterfront tests

Load the reconstructed Apple, Shoppes and wharf groups before indexing the terrain. The automated test checks 18 starting positions, 1,080 initial steps, both directions on five walking lines, flight and landing, the closed entrance and guardrails. It also exercises the guided walk at 60 steps per second and at 0.12 seconds per step. See [WHARF.md](WHARF.md) for the detailed results.

## Earlier checks on the original 16 starts

The checks used the exported landmark GLBs, the 1,904 building records in the site file and the landscape surface geometry. Textures and plant drawing were omitted in the Node tests. The figures describe agreement with this digital model, not survey precision.

| Check | Result |
| --- | --- |
| Five transverse offsets along the Helix deck, every 0.25 m | 5,605 of 5,605 supported |
| Four pod entrances and the junction, every 0.10 m | 633 of 633 supported |
| Both loops and main span of the Skyway, spacing at most 0.20 m | 1,148 of 1,148 supported |
| Movement along the deck in both directions, pod and junction crossings, both Skyway directions | 2,900 of 2,900 steps within 2 cm of the reference track |
| Initial visitor movement | All 16 starts allowed 4 m forward |
| Seeded walk and camera trials around the 16 starts | 2,400 of 2,400 retained floor support |

For a short manual check, walk from each deck start, approach a rail and turn the camera. Fly from open ground over the bay, descend toward the water and try landing. The visitor should remain airborne. Return to an unobstructed promenade and descend to the paving. At the Skyway, check that ground beneath the deck can be reached independently and that a descent directly through the bridge or a tree branch is refused.
