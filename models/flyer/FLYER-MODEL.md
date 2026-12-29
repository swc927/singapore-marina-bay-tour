# Singapore Flyer

For a portable copy, use the [project rebuild instructions](../REBUILD.md). The individual generator commands below describe the underlying process.

This static exterior model uses a ground origin of 1.2894104° N, 103.8631253° E. One unit is a metre. In Blender, X points east, Y north and Z up. In the GLB, X points east, Y up and −Z north. The wheel plane follows the long mapped edge, approximately 37.99° counterclockwise from east. The spindle runs perpendicular to that edge.

## Dimensions and evidence

- The [operator’s specifications](https://www.singaporeflyer.com/en/fun-facts) give a height of 165 m, a wheel diameter of 150 m and 28 passenger capsules, each 4 m by 7 m. They identify the narrow ladder truss.
- The [Singapore Structural Steel Society construction account](https://www.ssss.org.sg/~ssssorgs/images/stories/docs/newsletter/imageSNN_May_071.pdf#page=8) places the two support columns at about 85 m. [The construction hoist supplier](https://www.worldconstructionnetwork.com/contractors/data//pressreleases/press19/) describes two-degree inclinations. The [engineering paper](https://www.aesynced.com/wp-content/uploads/2018/12/flyer-paper.pdf) describes the 2.85 m column diameter, the 864 mm rim chord section, four stays of six 100 mm cables, and selective crossing of cable spokes.
- The [Arup Journal, 2008 issue 2, page 13](https://kohadoc.nantes.archi.fr/fichiers/Arup_Journal_2_2008_1.pdf#page=13) reports 112 spokes and 75 mm cable diameter. [SKF](https://evolution.skf.com/en/a-view-from-the-top/) identifies two 3.8 m outside-diameter positioning bearings per capsule.
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The direction follows [way 230082125](https://www.openstreetmap.org/way/230082125). The external ground-floor perimeter follows [way 51761904](https://www.openstreetmap.org/way/51761904), converted to local metres and rounded. The source map snapshot is dated 28 December 2026. Preserve these credits when reusing map data.

## Photographic references

The photos informed the proportions, colours, arrangement of the supports, cylindrical cabins and terminal terraces. Neither image is embedded in the asset.

- Photo 20, [Singapore Flyer Viewed From Gardens by the Bay](https://commons.wikimedia.org/wiki/File:Singapore_Flyer_Viewed_From_Gardens_by_the_Bay.jpg), ScribblingGeek, 2022, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Photo 21, [Singapore (SG), View from Marina Bay Sands, Singapore Flyer -- 2019 -- 4720](https://commons.wikimedia.org/wiki/File:Singapore_%28SG%29,_View_from_Marina_Bay_Sands,_Singapore_Flyer_--_2019_--_4720.jpg), Dietmar Rabich, 2019, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Limits of the reconstruction

The model places the axle at 85 m, the rim centreline at a 75 m radius and the capsule centres at a 78 m radius. Adding a capsule radius of 2 m gives 165 m at the top. The outboard offset, pylon separation, spindle dimensions, stay anchorage, cable routing, cabin framing, materials and support connections are visual estimates. All 28 capsules share one level mesh. The wheel is stationary. The nominal reference diameter takes priority over the map polygon’s shorter approximate length.

The three-level terminal simplifies roof terraces, glazing, boarding decks and the courtyard opening using the elevated photograph. Only the outer footprint comes from the map. Interiors, drive equipment, detailed boarding mechanisms, underground foundations, surrounding roads and landscaping are omitted. The model is for visual reference. It does not provide engineering or navigation data.

## Rebuild and check

1. Run `blender -b --factory-startup --python-exit-code 1 -P flyer.py -- --out dist --render` with Blender 5.3.1. The portable script has no external asset dependencies. Omitting `--render` skips the PNG.
2. Open `Singapore-Flyer.glb` in a clean scene. Verify two parallel rim chords, the steel ladder truss, two columns, outboard level capsules and the tilted viewing angle. The neutral preview lights and camera live only in the editable Blender file.
3. Compare the generated JSON report with the model. A fresh import recovered 28 linked capsules, 36 nodes and 9 unique meshes. All instances together draw 117,740 triangles. The generator checks closed mesh edges, loose vertices, face areas, nominal maximum height, level cabin transforms and GLB instance sharing.
