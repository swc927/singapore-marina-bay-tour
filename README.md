# Singapore · After the Rain

[Enter the public tour](https://swc927.github.io/singapore-marina-bay-tour/) · [Open the 3D view](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.2.0) · [View the 360° photograph](https://swc927.github.io/singapore-marina-bay-tour/guide.html) · [Download models and offline editions](https://github.com/swc927/singapore-marina-bay-tour/releases/latest)

Open at eye height on Olympic Walk, looking across the water towards Apple Marina Bay Sands. [Walk the first 100 m](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.2.0&start=walk) or [circle the dome at golden hour](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.2.0&start=orbit&light=gold). The cover is a [2024 photograph by Mustang Joe](https://commons.wikimedia.org/wiki/File:Apple_Store,_Singapore_(54149741336).jpg) (CC0). The interactive scene is an independent reconstruction.

## Try the Apple waterfront

Choose **Walk 100 m** for a guided walk. Drag to look around, then use WASD to steer. **360° flight** circles the store once. Press **F** to take over in midair. The opening clock follows the selected day's evening twilight.

1. Open the 3D view in a WebGL 2 browser with hardware acceleration. The first visit loads roughly 60 MB of models and images. Use **WASD** to walk, drag to look in any direction and scroll to change the camera distance. Drag around the standing visitor to see her face. **G** waves and **V** switches between third and first person. Touch controls appear on small screens.
2. Press **F** to take off. Use **E** and **Q** to rise and descend, or use Space and C. Hold Shift to travel faster. Press **F** above a clear path or deck to land. If a canopy blocks the way, move to a gap first. Use **Reset** to return to a walking position for the selected destination.
3. Pick one of 18 starting points. **Overview** orbits a landmark and **Walk here** places the visitor at its starting point. Look for an **Instant** transfer or press **T** near a Helix or Skyway endpoint. These four shortcuts bridge missing ramps and lifts. **Real photo** opens a credited photograph of the selected stop. Use **Next photo** at Apple to compare three views. The historic photograph has its own camera position and year.
4. Open **Time of day** and scrub the Singapore clock, change the date or choose **Now**. Pick **Spectra** for the bay or **Garden Rhapsody** for the grove. The short, original, silent light studies run for 48 and 72 seconds per loop. They have no official soundtrack, choreography or live data. Choose **Walk here** to join the scene at night.

### What matches the photographs

The [waterfront](preview/WATERFRONT.md) includes two promenade levels, the [bridge and stairs](preview/WHARF.md), the [dome](preview/APPLE.md) and the [Shoppes](preview/SHOPPES.md). Look for moving reflections in the glass and on the bay. The door stays closed. The site and offline light study build these details at runtime. The model archive contains the original landmark studies and notes on the extra browser layers.

The [visitor](preview/VISITOR.md) uses a textured, 80-joint game rig. The [landscape](preview/LANDSCAPE.md) follows mapped waterfront edges, green areas, streets and paths. The [surrounding city](preview/FACADES.md) uses 47 photographic sections on 32 mapped building or building-part IDs. The [Sands](preview/SANDS.md), [Grove](preview/GROVE.md) and [Stadium](preview/STADIUM.md) have additional photo treatments in the browser. The model package contains the original architectural assets and the visitor. The website package includes the extra runtime projections.

Most city volumes still have plain sides. Many roofs, backs, entrances and interiors have no matching photography. Some projections contain fixed highlights or features that changed between years. The plants and ground materials are representative. [Movement](preview/TERRAIN.md) covers mapped land, the waterfront and the Helix and Skyway decks. Buildings and water can block landings. A walkable surface in the preview does not imply public access in Singapore.

[Read the game prompt](prompt.txt) · [Explore 48 photographs](photos.tsv) · [Check 33 locations](anchors.tsv) · [Read the research](research.tsv)

Start by [looking all the way around the bay](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg). The original spherical photograph by Omar David Sandoval Sida is 8192 × 4096 pixels, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Use it to compare sightlines with the other views. You cannot walk inside a single panorama.

## How to use the references

1. Start with views 01–06 for the horizon and roof silhouette. Compare 07–19 from the promenade.
2. Turn towards the other bank using 20–32, then cross to the Gardens in 33–40. Follow 41–48 towards Kallang.
3. Check geometry with dated site plans and the linked map features. An older photograph can confirm a roof profile while showing an obsolete construction site. Verify the observation year before using it.

## Rights and scope

The original photographs stay with their respective creators on Wikimedia Commons. Follow each file page for attribution and licence terms. Credit the photographer, link the licence, document modifications and apply share-alike conditions where applicable. The reference photos come from different years. Building names identify real places. No affiliation with the operators is implied.

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See [map sources and licence](MAP-LICENCE.md) for locations and distance checks. This study does not establish survey accuracy, site access or a finished game.

[Project handover](PROJECT_HANDOVER.md)

## Photo guide and models

Run `python3 build.py` to create the offline photo guide, reference ZIP and plain-text brief in `dist/`. The first run downloads public Wikimedia Commons images. Run `python3 build.py --offline` for subsequent builds with a full local cache. The guide includes the 8K spherical view and the latest project research links.

Follow [Rebuild the models](models/REBUILD.md) for nine editable Blender studies and matching glTF binaries. [Placement coordinates](models/PLACEMENT.tsv) locate them in the same scene. Five models use projected or sampled photography. The others use geometry informed by references. Some surfaces remain unmodelled. See each model’s notes for the evidence and gaps.


## Reproduce the website

Use Python 3, Blender 5.3, Node.js 22.12 or newer and npm with the supplied lockfile. Run these commands from the project root.

```sh
python3 build.py
python3 models/rebuild.py
npm ci
python3 package_site.py
python3 -m http.server 8279 --bind 127.0.0.1 --directory dist/site
```

The packager restores the pinned visitor and six CC0 texture files, then runs `node preview/test_visitor.mjs` and `node preview/test_terrain.mjs`. Open http://127.0.0.1:8279/ in a browser. The local server only serves the website directory. Open either standalone HTML download directly for offline viewing. The website ZIP requires a web server to load its separate GLBs. Release and deployment instructions are in the [handover](PROJECT_HANDOVER.md).
