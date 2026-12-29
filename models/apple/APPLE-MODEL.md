# Apple Marina Bay Sands

For a portable copy, use the [project rebuild instructions](../REBUILD.md). The individual generator commands below describe the underlying process.

The centre of the pavilion at the visible waterline is the origin. In the GLB, one unit is a metre, Y points up and the photograph faces +Z. In Blender, Z points up and the photograph faces −Y. This local orientation describes the model, without assigning a geographic bearing. The GLB omits the preview lights, cameras and water.

## What the sources establish

- [Eckersley O’Callaghan, structural and façade engineers](https://www.eocengineers.com/projects/apple-marina-bay-sands-421/) and [the Institution of Structural Engineers](https://www.istructe.org/structural-awards/projects/2021/apple-marina-bay-sands/) give a 30 m diameter and 17 m dome height. The model uses those nominal values. The [engineers’ paper](https://doi.org/10.1007/s40940-022-00196-8) gives 18 m. The reason for the discrepancy remains uncertain.
- [Apple](https://www.apple.com/newsroom/2020/09/apple-marina-bay-sands-opens-thursday-in-singapore/) describes ten narrow mullions, 114 pieces of glass, the oculus and internal shades. The paper describes 113 conical panels plus one curved oculus, with eleven circular steel transoms. [Foster + Partners’ project description](https://www.archilovers.com/projects/276775/apple-marina-bay-sands.html) describes black glass below the dome. A [contemporary site report](https://coconuts.co/singapore/lifestyle/in-pictures-journey-to-the-new-apples-core-at-marina-bay-sands/) gives 25 shade rings.

## How the model was built

The geometry uses ten meridian ribs, eleven transoms, eleven conical glass courses, an independent curved oculus, 25 interior shades, a floor plane and a tapered dark plinth. The continuous glass courses simplify the 114 pieces. The additional seams beyond the regular structural grid are unverified and omitted. The model approximates ring elevations, widths, slope, oculus size, member profiles and glass appearance. The plinth rises about 4.5 m from the water to the floor, estimated from the photograph. The overall nominal height is therefore 21.5 m.

A separate curved mesh named `SM_Measured_view_07` carries a UV projection of photo 07 over at most 120° of the lower front. Seven manually fitted image positions follow the course lines from the floor to the upper silhouette. Vertex opacity fades towards the sides and top. The view is most convincing near the photographed direction. Reflections and visible people within the photograph stay fixed. Hide this mesh to see the underlying geometry. The other sides and roof use representative glass and structure. They do not have photographic coverage. The model omits the bridge, doors, tunnel, foundations and shop fit-out. The floor is a visual reference. No walkable collision is supplied.

The rendered previews show the model on illustrative water under studio lighting. The water, lighting and framing are independent of the rendered game. This is an exterior visualisation with estimated dimensions. It cannot serve as an as-built survey.

## Credit and licence

[Glass dome of Apple Marina Bay Sands on the water, Singapore - September 2024](https://commons.wikimedia.org/wiki/File:Glass_dome_of_Apple_Marina_Bay_Sands_on_the_water,_Singapore_-_September_2024.jpg), by Tetiana Stepanets, 14 September 2024, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Wikimedia’s 1,280 × 1,707 JPEG preview is embedded unchanged. The curved projection, blending, model and preview renders are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep this credit, indicate changes and retain the licence when redistributing the adaptation.

## Rebuild and verify

1. Use Blender 5.3.1 with the bundled glTF exporter. Run from the project folder, adjusting the script path if needed. The photo argument may point directly to the numbered Apple daylight JPEG in the photo pack.
2. Run `blender -b --factory-startup --python-exit-code 1 -P apple.py -- --photo .cache/07.jpg --out dist --render`. Omit `--render` to skip the two PNGs.
3. Open the resulting GLB in a clean scene. Check the +Z view, orbit to the rear and inspect the oculus from above. If transparent surfaces obscure the photograph, draw the photo mesh after the glass.
4. Check the JSON alongside the model. The verified GLB has eleven meshes and 85,512 triangles. Including thin steel edges and the photo layer, its X, Y and Z extents are approximately 30.04, 21.50 and 30.06 m. The generator checks topology, embedded image bytes, alpha range and bounds. A fresh Blender import found all eleven meshes and one image.
