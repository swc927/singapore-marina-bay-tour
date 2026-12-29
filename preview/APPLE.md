# Apple Marina Bay Sands in the interactive tour

The browser starts from the [pavilion GLB](../models/apple/APPLE-MODEL.md). The standalone model contains a camera-specific projection. In the interactive tour, [apple.js](apple.js) removes that overlay and renders reflections from the surrounding scene. As the visitor moves, reflections slide across the glass and the trees move relative to the tables behind them. The projection remains in the standalone GLB for comparison.

## What was measured or observed

- The [engineers](https://www.eocengineers.com/projects/apple-marina-bay-sands-421/) give a 30 m diameter and 17 m dome height. The [underlying model notes](../models/apple/APPLE-MODEL.md) cover the ten meridian supports, eleven transoms, 25 internal shade rings, oculus and discrepancies among published dimensions. The glass is grouped into courses. There is no claim to reproduce every pane or joint.
- [Apple's store photographs and captions](https://www.apple.com/sg/retail/marinabaysands/) describe the transparency gradient, the bridge, twelve perimeter trees and retail displays. [Apple's opening photographs](https://www.apple.com/newsroom/2020/09/apple-marina-bay-sands-opens-thursday-in-singapore/) show the Forum, the oculus and how the internal sunshades work in daylight and after dark. [An opening-day visit](https://rachelrawr.wordpress.com/2020/09/10/apple-marina-bay-sands/) places the illuminated mark on the mirror behind the Forum screen. These links serve as visual references. No images from these pages are embedded.
- The entrance faces the [mapped door](https://www.openstreetmap.org/node/7672940921) from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The bridge and door share a floor elevation estimated at 4.5 m above the model waterline. The door width, threshold, frame profiles and handle positions are estimates.

## Photographs and material rights

Coordinates below are in the 1280-pixel-wide project copies, measured from the top left. The two photographic adaptations are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain the source, attribution, change description and licence when reusing them.

| Photograph | How the browser uses it |
|---|---|
| [07 · Glass dome of Apple Marina Bay Sands on the water, September 2024](https://commons.wikimedia.org/wiki/File:Glass_dome_of_Apple_Marina_Bay_Sands_on_the_water,_Singapore_-_September_2024.jpg) by Tetiana Stepanets, CC BY-SA 4.0 | A 191 × 111 pixel sample at (530, 1165) supplies the dark plinth surface. The shader repeats it around the base. |
| [08 · Apple Marina Bay Sands at night, August 2023](https://commons.wikimedia.org/wiki/File:Apple_Marina_Bay_Sands,_Marina_Bay,_Singapur,_2023-08-16,_DD_105-107_HDR.jpg) by [Diego Delso](https://delso.photo), CC BY-SA 4.0 | A 36 × 21 pixel foliage sample at (209, 368) supplies colour variation for the modelled leaves. A 36 × 19 pixel screen sample at (624, 423) supplies the broad colours on the Forum display. The visible lighting, supports, planters and tables guided the fit-out. |
| [09 · Apple Store, Singapore](https://commons.wikimedia.org/wiki/File:Apple_Store,_Singapore_(54149741336).jpg) by Mustang Joe, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | The north-eastern promenade view places the luminous mark just right of the dome axis. The Forum faces the entrance, with its mirror towards this walk, consistent with the opposite view of the screen in 08. This is a reference only. |

The floor and timber use [the project's CC0 Poly Haven textures](LANDSCAPE.md). They depict similar materials. The Apple mark identifies the building and belongs to Apple. This is an independent project.

## Scope and checks

The browser approximates glass using per-pixel reflection directions, stronger reflection towards grazing angles and a transparent view of the geometry behind the glass. A single local environment sample cannot reproduce all nearby parallax, internal reflections, refraction or moving visitors. Ring brightness and exposure respond to the tour clock. The fit-out is an exterior-view approximation. Planter, table, screen and seating positions, tree forms, lighting levels and material parameters have not been surveyed. The below-water tunnel, escalators and lower floor are omitted.

1. Build the preview with `node preview/pack.mjs --web-only` after [restoring the project assets](../models/REBUILD.md).
2. Walk towards the glass entry and fly around the dome. Check the bridge threshold, the changing reflections on all sides and the separate glass oculus overhead.
3. Change from noon to 20:00 Singapore time. Check for warm edges under the rings, visible planters and a bright mark on the back of the Forum wall. Compare against 07, 08 and 09 from their respective directions.

For the separate, enterable pavilion, see [the walk-in reconstruction](RETAILAPPLE.md). The exterior model described above remains in use during city flight.
