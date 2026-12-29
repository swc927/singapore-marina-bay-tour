# Project handover

## Connected pavilion routes v1.11.0

Start with [Apple](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.11.0&start=apple), [Louis Vuitton](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.11.0&start=lv) or the [reference index](https://swc927.github.io/singapore-marina-bay-tour/walks.html). The [walkthrough](preview/GALLERY.md) describes manual and guided movement. **Walk here** follows the navigation graph. **Start here** and the location menu intentionally restart a visit. The lobby, guest floor and flights remain separate.

### Architecture and data

- [mallwalk.js](preview/mallwalk.js) transforms the pavilions into the gallery frame. Collision is sampled every 7.5 cm or less. A shared graph connects the two passages, two bridges, five shopping levels and every shop. Its controller supplies velocity, yaw and pitch to the visitor. It never places the visitor at a crossing. Manual movement cancels guidance. Dragging releases the camera.
- [retail.js](preview/retail.js) handles placement, the directory, water visibility and restoration of the exterior models. [gallery.js](preview/gallery.js) creates the architectural shell, glazed doors and railings. It builds merchandise and signage near the current 40 m section. [galleryfinish.js](preview/galleryfinish.js) batches instanced geometry and renders the canal and polished stone reflections. [merchandise.js](preview/merchandise.js) defines the per-business evidence and 23 display families. [walkguide.mjs](preview/walkguide.mjs) writes a standalone reference index into the site stage.
- The directory covers 245 businesses including seven waterfront restaurants and the two pavilions. Its 230 venue references include older views and frontages. Two links show products only. Thirteen are descriptions. Store placement, product models, upper bridges, escalator slopes and kiosks are approximate. The canal occupies the southern portion. The cutaway sits above exterior terrain and adjusts the bay plane while active. Use the resort map for real directions.

### Build, verification and next steps

Restore assets via [the rebuild guide](models/REBUILD.md). Run `node preview/test_mallwalk.mjs`, `node preview/test_merchandise.mjs`, `node preview/test_retail.mjs` and `python3 package_site.py`. The package runs all four and the wider regression suite. Verification covers 245 round trips, guidance across levels and both pavilion passages, room clearances, material and source counts, plus interactive Chrome walks through both passages and into Zara. Check the guide counts on mobile and desktop, including the 245 distinct launch targets. The 89-second video is an in-engine preview captured before the final palette, soffit and reflection adjustments. It shortens capture stalls and cuts between routes.

Start-up remains hardware dependent. Two local Chrome tests of Apple after deferring distant merchandise took about 127 and 162 seconds to reach the interactive state. Loading and shader compilation still dominate. Next, split the skyline and Apple launch assets further, check the remaining text and product-only venues against dated photos, and use permission-cleared surveys for accurate room envelopes, displays and product shapes. Preserve original credits and retain the earlier release for historical comparison.

## Historical release v1.10.0 · Waterfront and hotel interiors

Use main and the links in [README](README.md). [The Shoppes](preview/GALLERY.md) covers the three-level walkthrough and the scope of the cutaway. The phone and keyboard share the same controls. From **Shoppes**, **Store guide** or the location picker, choose the Tower 1 lobby, one of the two separate pavilions, an entrance, Bay Level, Galleria or the canal. Guest lifts, tunnels and the transitions to the two pavilions are instant. The guest floor is still the default.

[retail.js](preview/retail.js) maps the current interior into world space, restores the outdoor model on exit and connects the directory. [scene.js](preview/scene.js) routes the visitor, hotspots, cameras and solar updates. The early skyline is enough for shopping. Full streets load on request. [gallery.js](preview/gallery.js) uses shared geometry batches, local collision tests and an animated projected reflection on the canal. The lobby and each pavilion have their own geometry, circulation and evidence notes. [suite.js](preview/suite.js) contains the new minibar, vanity and trolley details. A change to that file requires baking the guest geometry again.

[The directory](preview/RETAILGUIDE.md) covers 245 names. The two dedicated pavilions and 43 sample venues are walkable. The other 200 records are listings. The cutaway sits higher than the real promenade to clear exterior terrain. It compresses the shop order and atrium widths. The hotel lobby skips to example rooms in a different tower. No private-room access, shopping, checkout, real stock or live occupancy is represented.

Restore local inputs as described in [the rebuild guide](models/REBUILD.md). Run node preview/test_gallery.mjs and node preview/test_retail.mjs, then python3 package_site.py for all checks, offline HTML and public archives. Browser acceptance includes mobile directory search, both camera modes, walking through all three main entrances, LV stairs, Apple escalator approach, both mall stairs, waterfront dining, time changes at the canal and transfer to the rooms. Check that the gallery ceiling does not cover the escalators. Verify both offline and public archives and deploy through the manual Pages workflow using the site SHA256 as before. New notes are part of both public archives. This release also has two independent download assets, Inside-Marina-Bay-Sands.html and Inside-Marina-Bay-Sands.mp4. Recover these directly from the v1.10.0 release. They contain review captures and are not generated by the site build.

Next, prioritise a dated, reusable interior survey and shop-by-shop evidence for individual fit-outs. For performance, further split the city collision build and defer fine display batches far from the visitor. Keep evidence, estimated dimensions and illustrative inventory distinct.

## Guest rooms, sailing and swimwear v1.9.0

Use main and the [entry links](README.md). The default is a first-person view facing the king room. Start with room, queen, sail or swim for the smaller map. The former landing view remains available with start=sands. Runtime interaction is in light.html and Singapore-Light-Study.html. The two static landmark GLBs and the original rig keep their previous scope.

[Scene setup](preview/scene.js) loads the horizon and visitor for nearby activities, then the hotel for swimming and the remaining city for flight or street visits. The full city is also available directly. The offline edition embeds the data. The [packer](preview/pack.mjs) makes a reduced sky texture from photo 01 and uses [horizon.mjs](preview/horizon.mjs) to compress the actual geometry. [horizon.js](preview/horizon.js) reads it with DecompressionStream. The full scene reuses the same office buffers. The renderer no longer compiles every material before showing a view. Use the tour performance marks to compare equivalent routes in a new browser context. A cold start can still be slow and the first switch to a more detailed area pauses movement.

[Guest floor](preview/guestfloor.js) transforms indoor movement, camera collision and the two doors to Tower 2. The exterior shell is hidden when inside. See [room sources](preview/SUITE.md), [swimwear](preview/SWIMSUIT.md) and [sailing](preview/SAILING.md). Doors and the corridor are illustrative, fittings are static and the bath is partial. The yacht uses a wave approximation and a shoreline buffer. Board and return are shortcuts. Distant views have fewer details. Use the existing rebuild steps below. After npm ci and cache preparation run python3 package_site.py. Run node preview/test_horizon.mjs for material attributes, geometry parity and world-space movement, plus test_suite.mjs, test_swimsuit.mjs and test_sailing.mjs under preview.

Verify both routes from the corridor to the windows and back, time changes, camera switching, the change of clothes, steering and return to Apple, pool exit, flight, landing, the original 48 stops and the shows. Check the homepage at laptop and phone widths. Publish the six reviewed files with the verified site ZIP digest through pages.yml. Check the 145 website files against the archive. The portal and water interactions were checked with a local Chrome browser. Next, profile shader compilation on a physical phone, improve the distant shoreline and check room finishes against more licensed close-ups.

## Homepage v1.8.1

The expanded action row overlapped the photograph caption at laptop widths. The caption now sits in the reserved space below the links. Check at 941, 1120, 1280 and 1440 pixels and at phone width. Only index.html changes in the published site. The v1.8.0 tour, shader bundle and assets are byte-identical. Keep its link version for browser caches. The release uses the same six download filenames.

## Reflections and swimming v1.8.0

Use the main branch and the [playable links](README.md). The two new buttons are entry modes linked by `start=mirror` and `start=swim`. They share stops 43 and 37 of the 48-position list. The first places the visitor outside a lit Tower 2 window. The second starts in the curved 50 m middle basin. Use 21 to walk on deck. Existing park, show, navigation, solar time and photo controls remain available.

[Scene setup](preview/scene.js) installs the [live visitor pass](preview/VISITOR-REFLECTION.md) after room and environment shaders, then calls it just before the main draw. [Swimming](preview/SWIMMING.md) reads the original pool mesh before subdivision and gives the water shader the head and wrist positions. [City detail](preview/CITY18.md) updates the glass and trims on the mapped skyline. Three overlapping volumes have been removed from the rendering and collision lists. The guide keeps 71 photos. Video is study material only. The static hotel download now includes timber decking and revised palms. It omits dynamic room, reflection, swimming and light effects.

Rebuild with `npm ci` and `python3 package_site.py` using the restore steps below. The packager runs 13 tests plus two GLB export and reimport checks. Inspect Glass flight in both cameras at 15:39 and 21:00 on 22 September 2026. Test Swim, V, W, Exit pool and Fly. Check the park at 09:44, the pool length at 15:42 and phone controls. Publish the six files as a GitHub release, run the existing Pages workflow with the tag and site ZIP SHA256, and compare the 142 deployed files with the archive. The [v1.7 release](https://github.com/swc927/singapore-marina-bay-tour/releases/tag/v1.7.0) preserves the previous study.

Known limits include a large initial WebGL load, a shared reflection viewpoint for neighbouring panes, representative rooms without entry, a single swim basin, the same costume in and out of water, and estimated window schedules. Next, check curved panes at close range on a physical phone and calibrate more façades from additional licensed side views. The entries below describe their own releases.

## Merlion Park, windows and SkyPark v1.7.0

The public release branch is main. [README](README.md) has the playable links. The guide retains 71 photos, 33 locations and 53 sources, with additional evidence for this upgrade in [Merlion](preview/MERLION.md), [Fullerton](preview/FULLERTON17.md), [rooms](preview/ROOMS17.md) and [SkyPark](preview/SKYPARK17.md). The project now has 48 presets. Use 39–42 for the park, 43–44 for the windows and 45–47 for the roof.

The original location list had a fountain record and a photograph. This release places its own sculptural mesh at the map anchor. In preview/scene.js, prepareFullerton adjusts the pier before land generation. The shore and park are registered before terrain indexing. The jet follows the water clock independently of the light shows. The façade shader calculates a separate indoor view at each window. Roof decoration uses the terrace and shell as references. Distant views fall back to a single aluminium skin to avoid subpixel flicker. The walking proxy stays separate from the ornaments.

Run `npm ci` and `python3 package_site.py` with the caches or restore steps below. The packager tests the earlier features, new routes, room mapping and roof, then exports and reopens the two updated GLBs. Check the 139 hosted files, six release assets and exact archive digest. Deploy through the existing Pages workflow using the release tag and site ZIP SHA256. The [previous release](https://github.com/swc927/singapore-marina-bay-tour/releases/tag/v1.6.0) retains the prior hotel. Check the fountain at 09:44, the back view at 15:46, rooms at 21:00 and deck at 15:50 Singapore time on 22 September 2026. Test the park photo switch, both camera modes, a park walk, flight and all three shows at desktop and phone widths.

The sculpture, illumination, buildings and room layouts are approximate. The park has representative façade details and no building interiors. Static exports omit browser-only effects. First load is still slow in cold Chrome sessions. Next priorities are precomputing the dense city and walking data, checking on physical phones, and measuring the park side profiles against orthogonal photographs. Keep the reference images, source notes and attribution intact.

## Water and fireworks v1.6.0

The release branch is main. [README](README.md) has direct links to the new views and instructions. The existing 33 geographic anchors and 71 guide photographs remain unchanged. The game has 39 camera presets. Camera 33 faces across the pool, 34 frames the fireworks, 35 looks out to sea, 36 opens the fictional sunrise passage, 37 looks along the pool and 38 sits at the Apple waterline.

The [scene](preview/scene.js) updates motion separately from the performance clock. The [water surface](preview/baywater.js) uses [graded geometry](preview/swell.js) and [a coast mask](preview/seacoast.js) for separate sea and reservoir conditions. The distant coast and barrage extend the view only. The [SkyPark water](preview/poolwater.js) has its own clipped reflection. [Fireworks](preview/fireworks.js) use procedural 3D particles, drift and smoke, with no video or soundtrack in the game. See [water notes](preview/WATER.md), [pool references](preview/POOL.md) and [display references](preview/FIREWORKS.md).

Run `python3 package_site.py` to include the water, pool, particle and earlier movement checks. Verify a cold load, the first fireworks launch, displays at both the pool and bay, the pause slider, the gold finale and normal camera control after Stop. Switch the daylight clock, try Breeze, fly from Wave passage and check the standard waterfront presets. Compare the pool and waterline on 22 September 2026 at 15:40 and 15:50 Singapore time respectively. Keep the six public downloads and deploy by the exact site checksum as below.

Known limits include slow first load and occasional stalls on first shader use, simplified horizon geometry and an approximation of reflection rays on steep surfaces. The downloadable static hotel retains its previous daylight pool. The next priority is reducing startup cost through prebuilt geometry and checking frame pacing on physical phones. Preserve distinctions between mapped Singapore, simulated lighting and fantasy water.

## Entrances and reflections v1.5.0

The release branch is main. Use [README](README.md) for six new menu angles, download links and build steps. Version 1.4.0 retains the previous hotel. The model archive now includes the reconstructed Tower 1 entrance in Sands-SkyPark.glb. The curved Shoppes roof, interactive planting and moving reflections are browser features. The reusable static hotel was reimported with Blender 5.3.1 at 61 meshes, 224,804 triangles, 22 meshes with UVs and ten embedded images.

The game builds the [arrival court](preview/ARRIVAL.md) before indexing terrain. It assembles the [roof and plaza](preview/SHOPPES.md) from the mapped sections in facades.js. The [mirror renderer](preview/sandsmirror.js) reflects the scene separately for the three hotel walls and the arrival glazing. The [scan script](preview/scans.py) verifies two plant models and texture maps, including the new Pachira meshes. Photos 62–65 are new texture sources and 66–71 are additional comparison angles. Check historical dates, especially the 2010 hotel entrance.

Run `python3 package_site.py` to build the six release files. This includes `node preview/test_reflection.mjs` for 48 mirror sightlines, stationary reuse, date changes and visibility restoration, plus `node preview/test_terrain.mjs` for the closed entrance and the 17.66 m walk in both directions. Inspect the court from below the canopy, the shop sign at both times, the plaza decking and the moving roof reflection. The release process below uses the site ZIP checksum.

A site point cloud was documented but unavailable for redistribution. Prioritise a current measured entrance survey or a licensable overlapping series next. Verify clearances, the ramp, the glass and the plaza edge. The interior remains closed. A cold browser load can take several minutes on slow graphics. Profile initial geometry work, texture decoding and mirror rendering on actual devices before raising the quality settings.

## Hotel elevations v1.4.0

The stable release branch is main. See [README](README.md) for the live views, downloads and setup. Use the six named release files and checksum workflow below. Tag v1.3.0 preserves the previous hotel. The original Blender studies are unchanged. For the updated geometry use the exported Sands-SkyPark.glb or the playable site and offline editions.

Start with [the evidence table](preview/SANDS.md). The new profile module supplies the tower sections, level schedule and fitted camera. The tower module builds the shading fins, plant bands, walls, east terraces and W frames. The roof module supplies the faceted shell and bearing heights. The approach module adds the east link and the outer skin over the mapped north annex. Terrain reuses the terrace and walkway triangles. The renderer and exporter use photographs 49 and 55 in addition to the previous daytime sources. Keep the source and licence links with derivative images.

Run `node preview/test_sands.mjs` for the camera, dimensions, 36 bearing contacts and UV tests. Run `python3 package_site.py` for the full build including visitor, terrain and export checks. Blender reimport verified 47 meshes and nine packed images. The new terrace is 191 m above hotel grade, or 192.5 m on the tour datum. The approach test covers 108.8 m in each direction. Exercise the 27-view menu and compare the west elevation, fins, low view, balconies and garden link in Chrome. Test F at the new starts, rooftop walking and changing the clock.

The 21.11 px RMS on six lower corners is a single-view framing check in the 1692 × 948 west crop. The real wall twists, support stations, lobby, bridge cross section and exact roof boundaries still need survey data. The low glazing includes repeated photo areas and residual lighting seams. The east link stops before the interior. Next, fit another independent rear camera from a measured height and close the gaps in the arrival area from overlapping licensed views.

## Sands and Apple v1.3.0

The public branch is main. The visitor starts with the bay, Apple and all three towers near civil dusk. Use MBS flight for a complete circuit, Walk 100 m for the first-person route and SkyPark for the roof. The [flight notes](preview/SANDS-FLIGHT.md) describe the photo fit, reference angles, sources and remaining gaps. The [hotel notes](preview/SANDS.md) describe the new GLB. The [waterfront notes](preview/WATERFRONT.md) describe the new camera, surfaces, glass, lighting, day and night inputs, routes, evidence and approximations. Follow the README for rebuilding and retain both MIT notices when distributing Visitor.glb. Tag v1.2.0 preserves the previous Apple opening.

The new scene modules build on the original GLBs at runtime. The public site bundle and offline light study carry the full upgrade. The model download includes the Blender source studies and the new static daytime Sands-SkyPark.glb. The export is rebuilt from the same runtime geometry. Browser checks cover the two flights, three hotel angles, the rooftop, six Apple reference images, twilight, daylight, night, mobile framing and a full orbit. The route tests cover the guide at two time steps. On slower systems watch for initial photo decoding, shader compilation and six-direction capture delays. A cold headless Chrome test on the development machine took roughly two minutes. Test actual target devices before making performance claims.

Next work should concentrate on overlapping, licensed street-level and aerial captures, especially the missing sides of surrounding towers. The approximate podium height, interior alignment, sparse street activity, plants, pier details and fixed photographic reflections remain visible limitations. Preserve all original photos and source records when improving alignment.

## Purpose and scope
Develop a documented, photo-informed design for a free walking and flying tour from Singapore’s Marina Bay to Kallang. The target setting is late 2026. Public repository on main. The playable reconstruction covers selected exterior routes.

## Files and verification
The plain-text prompt is self-contained. Use the three UTF-8 tab-delimited files for named photos, geographic points and research. Photos 01–71 have been checked visually. Map coordinates were checked against the linked OpenStreetMap objects, including a 2.61 km plan distance between the observation deck and the National Stadium. No installation is required to read the source tables.

## Guide and models
The guide generator, Blender model generators and derived map data live in this repository. Build instructions and credit links are in the README and models/REBUILD.md. Generated binary assets and the photograph cache stay outside source control. Tested the gallery and spherical view in Chrome, generated 71 indexed photos and 53 research links, checked nine pairs through Blender 5.3.1 and checked all nine GLBs for embedded assets and nonempty reimports. The Helix and conservatory groups have geometry checks. The rendered studies remain approximations.

## Current limits and next work
The source has 1,904 mapped building or part records. The rendered city uses 1,878 volumes after duplicate removal, roof replacement and five additional polygons. The 31 projected façade sections cover only selected elevations. Further treatments use an aerial panorama and evening photos on the Sands, day and night samples on 12 Supertrees and two camera fits on the stadium roof. The corresponding browser modules and notes sit in preview. Coverage gaps include the stadium bowl, LV roof, street-level shopfronts, tower backs and most interiors. The model supplies no building-by-building guarantee of current appearance.

Prioritise additional licensed overlapping street and aerial views, surveyed entrances and continuous changes of level. Check measured reprojection error before adding geometry. Improve foot placement and test memory use, loading and frame rate on physical mobile devices.

## Runtime

The [public site](https://swc927.github.io/singapore-marina-bay-tour/) serves four static pages including the shop reference index. The landing page separates supplied photographs from simulated views. The guide uses an equirectangular panorama, searchable source photos, geographic anchors and the full prompt. The scene uses Three.js with a reflected camera and animated water distortion. SunCalc supplies degrees from north and solar elevation for UTC+8. Emission, exposure, colour and haze are artistic approximations. The map and 3D model translations are documented in MAP-LICENCE.md and models/PLACEMENT.tsv.

The terrain module shares the façade building list with the renderer. It indexes static triangles, mapped footprints, water edges, both elevated decks and the Apple waterfront. Four optional two-way instant transfers reach existing deck or ground positions. Run `node preview/test_terrain.mjs` with the nine GLBs to check 18 existing starts and the rooftop, 1,080 initial walking steps, continuous waterfront routes, deck heights, all four return trips and refusal to land in the bay. Run `node preview/test_visitor.mjs` for rig, motion, first-person switching and landing. The camera and animation code remain in the browser bundle. The GLB can be imported separately with WebP support.

The independent silent studies in preview/spectra.js and preview/rhapsody.js use particle and point shaders. They start on request. They contain no recorded media or live control feed.

## Release process

Use the README build from a clean checkout. The guide generator verifies the numbered images. The Blender runner checks each pair before replacing the selected outputs. The packager bundles the local scene, creates a separate lightweight HTML entry point for hosted assets and tests each ZIP. Inspect the exact staged diff and scan the binaries for local paths and credentials before release.

1. In Chrome check the home links, photo 01, 71 gallery entries, 53 research entries, 33 locations, credit details and the prompt text. Check all three light effects, pause, dated sunrise and sunset, the 24-hour slider, third-person walking, the first-person switch, photo comparison, flight, reset and return to overview. Verify viewport fit on a narrow screen. Expect a slower first load on software graphics.
2. Publish the reviewed commit on main. Create a new versioned GitHub Release containing the six named deliverables from dist and the two checked walk supplements. These are Singapore-Game-Prompt.txt, Singapore-Models.zip, Singapore-Reference-Pack.zip, Singapore-Site.zip, Singapore-Photo-Guide.html and Singapore-Light-Study.html. For v1.11.0 attach dist/site/walks.html as Walking-The-Shoppes.html and the reviewed silent preview as Walking-The-Shoppes.mp4. Keep all author credits, licences and source links. Each public download should match the local SHA256 digest.
3. With Pages configured for GitHub Actions, dispatch the workflow using the versioned tag and the SHA256 for the matching site ZIP. For example, for v1.11.0 use the command below. The workflow verifies the checksum before uploading the static files. It has no build-time service credentials. The second job deploys to the github-pages environment.
4. Inspect the workflow result and check all four public pages and release links in a fresh browser context. To revert, dispatch the workflow with the previous release and that release’s checksum. Homepage download links follow the latest GitHub Release.

```sh
gh workflow run pages.yml --ref main -f tag=v1.11.0 -f checksum="$(shasum -a 256 dist/Singapore-Site.zip | cut -d' ' -f1)"
```
