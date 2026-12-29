# The visitor in the glass

Choose **Glass flight** for a view beside Tower 2. Drag to look around or use A and D to slide along the curtain wall. Press V to check the same pane in first person. At normal incidence your back can hide the reflection in third person. A small sideways turn separates the two.

The hotel mirrors render whole elevations, and the Apple store uses a local view of the bay. They omit the visitor and reuse their results across frames. Including a person in those images would produce a small stationary silhouette when the person moves or waves in place.

[visitorreflection.js](visitorreflection.js) indexes triangles from the curtain walls, balcony glazing and entrance at Sands, Apple glass, selected Shoppes panels, the Fullerton frontage and mapped city window surfaces. It mirrors the current camera across the nearest eligible triangle. A separate render target follows the original animated skeleton, clothing and hair. In first person the visitor becomes visible only for this pass. Daylight and the portrait light supply approximate illumination. The material projects a reflected ray through each glass pixel to read that image. Window frames and other opaque structures still occlude it. The figure fades between 13 and 24 metres of reflected path and the pass is skipped in overview and swimming modes.

The method models a single reflection. Flat glass has the most reliable perspective. Curved panes and intersecting windows share one nearby viewpoint and can distort the silhouette. The pass cannot resolve objects between the person and an adjacent pane, multiple bounces or every piece of glass in the city. Water uses its own reflection and refraction calculations. The static daytime GLB contains no live visitor.

## Checks

Run `node preview/test_visitorreflection.mjs`. The test compares 27 ray projections across the three towers and checks exit, opposite sides of a pane, first-person visibility, swimming and state recovery. In the browser, verify both cameras in Glass flight at 15:39 and 21:00 SGT. Move sideways to check that the figure tracks the pose and disappears behind mullions. Switch to Overview, then Swim, and look for stale reflections. Compare against [the room references](ROOMS17.md) for the furnishings and [the rooftop notes](SKYPARK17.md) for the pool deck.
