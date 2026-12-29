# The first 100 metres and Marina Bay Sands

[Start on the bay](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.4.0) · [Fly around MBS](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.4.0&start=hotel) · [Walk the terrace](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.4.0&start=deck) · [Walk beside Apple](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.4.0&start=walk)

The playable view reconstructs the architecture from photographs, engineering descriptions and OpenStreetMap geometry. The 100 m follows the water edge on Olympic Walk. The hotel is further inland. A free flight or a menu change takes you between them.

## A repeatable visual check

1. Choose **MBS flight**. The 46-second loop climbs from the water, passes the cantilever, crosses the eastern side of the hotel and returns to the same view. Drag to orbit manually, or press F to take over at the current position. WASD steers and E and Q adjust height. V switches between eye level and the visible visitor.
2. Select **Sands • Gardens side**. Compare with **Real photo**, starting with photo 49. Check the changing tower widths, the terrace projection and the different curves near the ground. Use **Next photo** for a closer view from below. **Walk on roof** starts by the northern terrace. The pool blocks landing.
3. Pick **Walk 100 m**, then use **Apple 360°** to check the dome from the opposite bank of the footbridge. Under **Time of day**, compare noon, sunset, dusk and night. **Real photo** includes six views of Apple. The full [guide](https://swc927.github.io/singapore-marina-bay-tour/guide.html) has 61 dated photographs. Compare similar times and bearings. The photographs span different years.
4. For a fixed start, set the URL parameter `start` to `sands`, `hotel`, `roof`, `east`, `deck`, `apple`, `walk`, `orbit`, `bridge` or `door`. Add `light=gold`, `light=noon` or `light=night` to override twilight. For the four detailed hotel angles, use `elevation`, `fins`, `gardens` or `balconies`. Use `link` for the eastern approach or `crossing` to walk on it. For offline use, open Singapore-Light-Study.html and choose the equivalent controls.

## Comparing the hotel

Try **Sands • bay elevation** first. It frames the central crop of 02 with a shifted lens. Look across the plant intake bands at level 23. **Sands • glass fins** looks up toward the overhang. Use **Sands • looking up** to compare the tower curves with 56 and **Sands • balconies** to see door, guard and planter depth beside 54. Press F to fly from the current position. The field of view changes to a navigation lens. See [dimensions and camera checks](SANDS.md).

## How the photographs were used

- [Hotel](SANDS.md) documents the three independently oriented tower pairs and the terrace. The daytime glass and two cloud regions come from the 10,690 × 3,917 original of photo 02. The openings under the SkyPark and the window lights use separate texture coordinates from 06. The lower daytime sample comes from 52. Below the direct coverage of 06 the renderer repeats a darker section of the same façade. The east side also uses strips of 49, detail from 54 and 55, and lit room groups from 58. The pool and roof equipment use 51. Much of the structure is estimated.
- The earlier v1.3 aerial camera study used six crown corners and six lower corners on the 1,280 px aerial view in [49, dronepicr, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Luftbild_Marina_Bay_Sands_Hotel_Singapur_(36365614580)_(2).jpg). The fitted camera was near (370, 356, 84) m east, up and south, with a vertical field of view near 39°. The coordinate residual was about 13 px RMS for the points used in the fit. The in-game angle is levelled and slightly wider. This comparison guides framing only. The corner selection, perspective, variable floors and building positions introduce error. Repeated window features gave unreliable automatic stereo matches, so these were excluded.
- [The Shoppes](SHOPPES.md) has separate glass, transoms and roof trim. Its stepped roof lights use the three colours seen in 06 as a particular evening example. [Other building surfaces](FACADES.md) use higher-resolution versions of 09 and 32 where available. The bay reflects the live scene. Four moving wave scales, local attenuation near ten mapped bridge supports and glints approximate its surface. The clouds and moving ripples are simulations.
- [Scan provenance](SCANS.md) covers the cedar material, fern meshes, bark and paving. [The visitor](VISITOR.md) has an articulated digital body, measured fabric detail and animated hair. No verified redistributable on-site point cloud of this hotel or the visitor was available. Material samples from elsewhere cannot establish exact local timber, paving, vegetation or weather. The trees beside the eastern legs represent the planted strips in 49 and 54. Their positions are estimates.

## Build and checks

Run `python3 package_site.py` after the inputs described in the [README](../README.md) are ready. The build checks pinned input files and exercises the character, tower meshes, three rooftop landings, pool exclusion, stairs, bridge, guided walking and narrow railings. It reads the exported Sands-SkyPark.glb back into Three.js and checks its geometry and materials. The static export contains the daytime hotel. The running browser adds moving reflections, night projection and the rest of the city.

Use WebGL 2 with graphics acceleration. The first visit includes large downloads and shader compilation. A phone-sized browser viewport only tests framing. Performance on a physical phone will depend on its GPU and available memory.

Keep image licences, model credits and [map attribution](../MAP-LICENCE.md) with copies. The tour is independent. Walkable areas, lighting and date settings do not predict access or actual conditions.
