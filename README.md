# Singapore · After the Rain

Walk from the glass dome on Marina Bay to the Helix, look over the edge of the SkyPark and follow the water to Kallang. This is an independent study for a future interactive Singapore tour.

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
