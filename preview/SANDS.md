# Marina Bay Sands photographic details

[The preview module](sandsfinish.js) adds five surfaces to the local hotel group. Call `finishSands(group, photos)` after the original tower night coordinates are assigned, and call the returned function with the solar daylight and night intensities. The [original Blender generator and GLB](../models/BAY.md) remain separate.

* The west faces of Towers 1, 2 and 3 extend from the existing 69 m boundary to 39, 43 and 42 m above the local base. Each lower strip starts at the eleven actual boundary vertices in the GLB. Its width follows the same taper as [bay.py](../models/bay.py). The daytime image comes from photo 01, using the full panorama with coordinates read on a 1,512 × 756 reference grid. RGB multipliers approximate the brightness of the neighbouring 02 glazing. The night coordinates start at the existing edge of 06 and end above the roofs that obscure lower windows.
* The west edge of the SkyPark uses actual triangles from the deck, fascia and sloping underside. Nine longitudinal stations connect the separate 02 and 06 image features. The coloured illumination records one photographed moment. The north end of Tower 3’s straight leg uses the visible illuminated end panel from 04 after dark.
* Obstructed lower floors, the opposite elevations, the pool deck and the hidden underside have no additional projection. The apparent profile, lighting, reflections and window spacing vary across views. These are visually selected texture samples. Portions of the source strips span few pixels and can soften or stretch close up. Daytime transitions can show a seam where different exposures meet.

## Checks

A numerical import of the built Marina-Bay-Sands.glb using the Three.js GLTFLoader verified all five surfaces. Across all 33 shared vertices the lower positions and night UVs matched the upper edges exactly. The added attributes were finite, both texture-coordinate sets remained within the image bounds, and the solar update disabled all five emissive contributions at full daylight. This checks mesh alignment. It cannot establish the real-world locations of individual windows.

## Sources and reuse

Selected regions are projected onto 3D surfaces with perspective, tint and illumination adjustments. The photographic adaptations of 01 and 04 are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve the credits and linked terms when sharing.

* 01, [Singapore Marina Bay Aerial](https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg) by Omar David Sandoval Sida, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 02, [Marina Bay Sands Hotel and Shopping Complex, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_and_Shopping_Complex,_Singapore_(54146513412).jpg) by Mustang Joe, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* 04, [Puente Helix, museo ArtScience y hotel Marina Bay Sands, Marina Bay, Singapur](https://commons.wikimedia.org/wiki/File:Puente_Helix,_museo_ArtScience_y_hotel_Marina_Bay_Sands,_Marina_Bay,_Singapur,_2023-08-17,_DD_67-69_HDR.jpg) by Diego Delso, [delso.photo](https://delso.photo/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
* 06, [Marina Bay Sands at night, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night,_Singapore,_20240121_2022_2853.jpg) by Jakub Hałun, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
* Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [map sources and licence](../MAP-LICENCE.md).
