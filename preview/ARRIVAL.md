# Tower 1 arrival court

The web and offline tours now show the hotel entrance at the short, southern end of Tower 1. The address is on Bayfront Avenue. The curved driveway here meets Sheares Link, so this entrance faces away from the long bay elevation.

## Evidence

- [Marina Bay Sands parking and valet information](https://www.marinabaysands.com/company-information/parking-at-marina-bay-sands.html) identifies the drop-off outside Hotel Tower 1. The contractor's [hotel book, printed p. 41](https://www.ssyenc.com/file/pds/20120821_MBS_ArtBook_English.pdf#page=21) describes the glass visor here. The archival PDF sometimes redirects.
- The approach follows [driveway 541141636](https://www.openstreetmap.org/way/541141636) and [Tower 1 footprint 116801004](https://www.openstreetmap.org/way/116801004). See [local coordinates](../MAP-LICENCE.md) and the stored road line in [landscape.json](landscape.json). The lane count, tapers, kerbs and widths under the visor are inferred. Map data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright).
- [Photo 62 by William Cho](https://commons.wikimedia.org/wiki/File:MarinaBaySandsHotel-Singapore-20100427.jpg), 27 April 2010, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). This oblique daylight photograph shows the atrium's sloping edge, white galleries, sign and glass canopy. The model samples the pane near x 420–482, y 442–520 on the 1280 × 849 image. Two perspective-adjusted sections repeat behind the door framing and in the upper glass.
- [Photo 63 by Jacklee](https://commons.wikimedia.org/wiki/File:MarinaBaySandsHotel-sign-20100730.jpg), 30 July 2010, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The opposite night angle shows the paired lamps and illuminated letters. A tinted warm interior sample from x 144–248, y 54–140 on the 1280 × 857 image is mapped separately and fades in at dusk. Retain the original licences for the corresponding adapted photographs.
- [Waiting for the Taxi, atmtx](https://blog.atmtxphoto.com/2025/09/03/waiting-for-the-taxi/), a 2023 scene published in 2025, shows the glazed truss grid above a polished apron, metal bollards, a marked crossing, dark pavers and a lower outer shelter. Its exact bay is unconfirmed. It informed detailing only. No part of the picture ships in the project.

## Model and limits

[The module](arrival.js) uses the tower profile to position the wall in local metres. Along the short façade the centre of the door group is about 33 m from the west corner. The canopy is modelled 42 m wide, projecting 18.8 m with an outer edge about 8.5 m high. Those dimensions, door spacing, hand-shaped sign lettering, lights, bed positions and finish colours are visual estimates from photographs. The historical views predate subsequent renovations. There is no site scan here. The interior remains closed.

At close range the lower glazing reflects the rendered court and visor using [a separate planar mirror](SANDS.md#reflections-in-version-15). Steelwork, the canopy and the floor use a camera-dependent sample of [panorama 01](SANDS.md#credits-for-projected-photographs). It does not reproduce passing vehicles, people or exact nearby reflections. The court uses two scales of Amal Kumar's [Grey Tiles](LANDSCAPE.md) surface with different roughness. The floor illumination is a shader approximation. The paving and planting are representative samples.

## Check the result

Call addArrival on the hotel group after finishSands, before terrain indexing. Pass the same images and material dictionary. Apply the returned function with day and night strengths whenever the clock changes. The meshes carry walkable and obstruction flags. The daytime hotel export includes the entrance and photo 62. The planted beds, moving reflections and lit surfaces are interactive additions.

1. View from the left of the sign, then orbit towards the opposite end. Check that the lettering reads across the glass canopy and the trusses sit below its surface.
2. At x 0.10, z 189.64 walk towards x 10.70, z 173.87. The route crosses the stripes, rises from world height 1.66 m to 1.76 m and stops at the closed doors after about 17.7 m. Check both bollard clearance and the approach in reverse.
3. Compare the same position at noon and 21:00. Look for the lit letters, paired canopy lamps and warm patches underfoot.
