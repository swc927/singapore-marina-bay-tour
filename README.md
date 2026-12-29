# Singapore · After the Rain

[Enter the public tour](https://swc927.github.io/singapore-marina-bay-tour/) · [Open the 3D view](https://swc927.github.io/singapore-marina-bay-tour/light.html) · [View the 360° photograph](https://swc927.github.io/singapore-marina-bay-tour/guide.html) · [Download models and offline editions](https://github.com/swc927/singapore-marina-bay-tour/releases/latest)

Walk the Helix Bridge at eye level, then fly over Marina Bay towards the Gardens and Kallang. This independent architectural preview uses real photographs, engineering references and map geometry. The cover is a photograph by [Diego Delso](https://delso.photo/). The 3D scene is a partial reconstruction. The prompt describes the intended full game.

## Building the visitor edition

This branch adds an articulated [visitor](preview/VISITOR.md), [mapped terrain](preview/LANDSCAPE.md) and expanded building coverage to the original preview. The latest tagged version remains available while release testing is underway. The visitor’s MIT notices travel with the model. Rebuild its GLB with `python3 preview/visitor_asset.py`, restore the six CC0 ground maps with `python3 preview/landscape.py`, then run `node preview/test_visitor.mjs` after installing the npm dependencies.

## Try it

1. Open the 3D view in a WebGL 2 browser. Allow about 30 MB for models. Select **Walk Helix** and hold W or S to travel along the bridge, A or D to step sideways. Drag to look around. Walking after dark starts at 09:15 for visibility. The time control lets you return to night.
2. Press **F** to fly from the deck. Steer with WASD, use E or Q for height and hold Shift for speed. On touchscreens drag and use the movement buttons. Choose a viewpoint to return to orbit. Use **Hide** for a clean view and **Show controls** to return.
3. Select **Spectra** for the view across the bay or **Garden Rhapsody** to stand among the trees. Choose **Event Plaza** in the menu to look towards the fountains. These original silent studies run for 48 and 72 seconds per loop. They use example start times and have no official soundtracks or control data.
4. Open **Time of day** during a show. Scrub the Singapore clock or choose sunrise, noon, sunset, dusk, night or **Now**. The date changes the solar angles. Lighting levels, haze and water movement remain simulated.

There is no animated avatar, citywide pedestrian network or flight collision. The background contains simplified map volumes. Missing details include full shop interiors, the stadium bowl and several sides of the waterfront buildings. The photo guide is useful for comparisons and works independently of the model viewer.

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

Use Python 3, Blender 5.3, Node.js and npm with the supplied lockfile. Run these commands from the project root.

```sh
python3 build.py
python3 models/rebuild.py
npm ci
python3 package_site.py
python3 -m http.server 8279 --bind 127.0.0.1 --directory dist/site
```

Open http://127.0.0.1:8279/ in a browser. The local server only serves the website directory. Open either standalone HTML download directly for offline viewing. The website ZIP requires a web server to load its separate GLBs. Release and deployment instructions are in the [handover](PROJECT_HANDOVER.md).
