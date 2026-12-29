# Project handover

## Visitor edition in development

The stable tag at the start of this update was v1.0.0. The feature branch adds an 80-joint visitor with walking, flight and first-person switching, six CC0 landscape textures, mapped streets and foliage, and an expanded dataset of 1,904 building or part records. Recreate the assets and run the motion tests as described in [the visitor notes](preview/VISITOR.md) and [the landscape notes](preview/LANDSCAPE.md). The integrated development scene loaded in Chrome and showed the character in third person, takeoff and aerial movement. Finish integrating the verified deck surfaces and photo-projected façades and repeat the release checks before updating the live version.

## Purpose and scope
Develop a documented, photo-informed design for a free walking and flying tour from Singapore’s Marina Bay to Kallang. The target setting is late 2026. Public repository on main. The game itself remains a design target.

## Files and verification
The plain-text prompt is self-contained. Use the three UTF-8 tab-delimited files for named photos, geographic points and research. Photos 01–48 have been checked visually. Map coordinates were checked against the linked OpenStreetMap objects, including a 2.61 km plan distance between the observation deck and the National Stadium. No installation is required to read the source tables.

## Guide and models
The guide generator, Blender model generators and derived map data live in this repository. Build instructions and credit links are in the README and models/REBUILD.md. Generated binary assets and the photograph cache stay outside source control. Tested the gallery and spherical view in Chrome, generated 48 indexed photos and 53 research links, checked nine pairs through Blender 5.3.1 and checked all nine GLBs for embedded assets and nonempty reimports. The Helix and conservatory groups have geometry checks. The rendered studies remain approximations.

## Current limits and next work
Detailed views do not cover every side of the structures. Keep proposals and archived building states separate from present geometry. The hotel, museum and tree crowns rely on interpolated geometry. The stadium study covers roof structure. The LV pavilion has open areas at the back and roof. Walking follows the main bridge only. The game brief describes a larger work than these studies. Next priorities are measured coverage for entrances, the podium and missing façades, followed by connected collision surfaces, a rigged visitor and performance tests on physical phones.

## Runtime

The [public site](https://swc927.github.io/singapore-marina-bay-tour/) serves three static pages. The landing page separates supplied photographs from simulated views. The guide uses an equirectangular panorama, searchable source photos, geographic anchors and the full prompt. The scene uses Three.js with a reflected camera and animated water distortion. SunCalc supplies degrees from north and solar elevation for UTC+8. Emission, exposure, colour and haze are artistic approximations. The map and 3D model translations are documented in MAP-LICENCE.md and models/PLACEMENT.tsv.

The walk module uses the same fitted arc and crown as the bridge generator. A 1.63 m camera remains within 2.45 m of the centreline. A check against the exported deck at 840 stations across three tracks found a maximum height discrepancy under 0.3 mm. This tests internal consistency only. The independent silent studies in preview/spectra.js and preview/rhapsody.js use particle and point shaders. There is no recorded media or live control feed. The motion-reduction preference skips automatic show playback.

## Release process

Use the README build from a clean checkout. The guide generator verifies the numbered images. The Blender runner checks each pair before replacing the selected outputs. The packager bundles the local scene, creates a separate lightweight HTML entry point for hosted assets and tests each ZIP. Inspect the exact staged diff and scan the binaries for local paths and credentials before release.

1. In Chrome check the home links, photo 01, 48 gallery entries, 53 research entries, 33 locations, credit details and the prompt text. Check both light effects, pause, dated sunrise and sunset, the 24-hour slider, Walk Helix, takeoff and return to orbit. Verify viewport fit on a narrow screen. Expect a slower first load on software graphics.
2. Publish the reviewed commit on main. Create a new versioned GitHub Release containing only the six named deliverables from dist. These are Singapore-Game-Prompt.txt, Singapore-Models.zip, Singapore-Reference-Pack.zip, Singapore-Site.zip, Singapore-Photo-Guide.html and Singapore-Light-Study.html. Keep all author credits, licences and source links. Each public download should match the local SHA256 digest.
3. With Pages configured for GitHub Actions, dispatch the workflow using the versioned tag and the SHA256 for the matching site ZIP. For example, for v1.0.0 use the command below. The workflow verifies the checksum before uploading the static files. It has no build-time service credentials. The second job deploys to the github-pages environment.
4. Inspect the workflow result and check all three public pages and release links in a fresh browser context. To revert, dispatch the workflow with the previous release and that release’s checksum. Homepage download links follow the latest GitHub Release.

```sh
gh workflow run pages.yml --ref main -f tag=v1.0.0 -f checksum="$(shasum -a 256 dist/Singapore-Site.zip | cut -d' ' -f1)"
```
