# Merlion Park and the Fullerton waterfront

[fullerton17.js](fullerton17.js) reconstructs the promenade, viewing pier, bridge approaches, the support beneath the Merlion’s blue waves and the building fronts. The stone drum, steps and viewing deck are separate from the sculpture and its water jet. Coordinates are metres east, up and south of 1.284° N, 103.860° E. Height zero is the tour’s common water plane. This is a visual study. It cannot establish tide, accessibility or clearance.

## Evidence and interpretation

| Element | Source | Applied to the scene |
| --- | --- | --- |
| Merlion Park | [URA annual report](https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Annual-Reports/PDFs/AnnualReport_2002-2003.pdf#page=47) and [the project contractor](https://www.antarakoh.com.sg/projects-singapore-merlion-marine-bay.php) | A stepped river edge, shaded plaza and a pier. The builder reports a 70.4 × 6 m approach and 22.5 × 10.9 m viewing platform. The mesh follows the mapped outline, including the angled corner where the two meet. |
| Sculpture support | [Map footprint](https://www.openstreetmap.org/way/182819157) and the photographs below | The mapped centre is X −611.72, Z −307.75. The pedestal is wider than the mapped sculpture. Its oval radii of 4.10 and 2.84 m and top at 2.85 m are visual estimates. The long axis points out from the mapped river wall. |
| Jubilee Bridge | [URA Skyline](https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Skyline/Skyline-PDFs/Skyline_Issue_02.pdf#page=8) and [the engineering award booklet](https://isomer-user-content.by.gov.sg/338/dac91c84-0a6e-4f4a-ac83-439188651bd4/desea_2016-e-booklet.pdf#page=11) | The published bridge length is 220 m. The curved pedestrian strip is 6 m wide, with three spans and two piers. The curve follows mapped locations. Its crown height, support stations and the tapered underside are estimates. |
| Esplanade Bridge | [National Archives](https://www.nas.gov.sg/archivesonline/data/pdfdoc/1997080102/mbt19970801s.pdf#page=1) and [Singapore River Cruise](https://rivercruise.com.sg/our-bridges/) | Two four-lane carriageways and seven low spans. Published lengths differ, so the model follows the street geometry. Bridge elevation, thickness, pavement and lighting are approximations. The road bridge is scenery. |
| The Fullerton Hotel | [Fullerton Heritage](https://www.fullertonhotels.com/the-fullerton-heritage-singapore/about-us) and images 26, 27 and 31 in the [photo register](../photos.tsv) | The existing 25 m mapped mass has projecting shafts, trim bands, a clay-coloured roof strip, framed upper openings, lettering and evening lights. Bay spacing and decorative profiles are approximations. |
| One Fullerton | [Building](https://www.openstreetmap.org/way/46595394) and [north end](https://www.openstreetmap.org/way/407926390) | The existing 12 m mapped volume carries dark glazing, slender window frames, an awning and light-coloured curved roof wings. The map labels the north roof as sloped. Its transverse profile and overhang follow the photos approximately. The small central roof structures and shop interiors are omitted. |

The plaza is at 2.68 m, with fourteen shallow treads down to 0.88 m. The subdivision is chosen for reliable character stepping. The full-size site has broader seating tiers. The paving repeats an existing Poly Haven tile material. The street trees reuse the tour’s foliage geometry. Locations, species, rail profiles, pier spacing, lighting, sign lettering and night colours are estimated. Crowds, traffic, signage for individual tenants and river taxis are omitted.

## Photographs and rights

[Photo 27](https://commons.wikimedia.org/wiki/File:Hotel_The_Fullerton_y_puente_Cavenagh,_Marina_Bay,_Singapur,_2023-08-18,_DD_36-38_HDR.jpg), The Fullerton Hotel, Marina Bay, Singapore, by Diego Delso, 18 August 2023, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). A lit window sample near x 765–782 and y 467–499 on the 1280 × 853 preview is repeated, colour-modulated and lit in the upper colonnade. Retain this attribution and licence on the adapted texture. The source shows the Cavenagh side. Comparable openings on other sides are inferred.

These additional angles informed the geometry. Their images are not embedded by this module.

- [Aerial panorama of Merlion Park and its surrounds](https://commons.wikimedia.org/wiki/File:Aerial_Panorama_of_Merlion_Park_and_its_surrounds.jpg) for the angled pier, terrace turn, tree rows, bridge, roof wings and hotel.
- [November 2023](https://commons.wikimedia.org/wiki/File:Merlion_Park_09-11-2023%283%29.jpg) for the piles, guardrails, road bridge and One Fullerton gable. Temporary scaffolding was excluded.
- [May 2024, lateral](https://commons.wikimedia.org/wiki/File:Merlion_Park_12-05-2024%2811%29.jpg) for the stone drum, illuminated blue waves and walkway rail.
- [May 2024, frontal](https://commons.wikimedia.org/wiki/File:Merlion_Park_12-05-2024%2817%29.jpg) for the relative lighting of the stepped edge, tree canopies, shopfront and hotel.

## Map data and integration

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The additional Overpass snapshot is dated 29 December 2026, 07:56 UTC. It covers 1.28514–1.28834° N and 103.85188–103.85546° E. Relevant ways include [Merlion Park 687917300](https://www.openstreetmap.org/way/687917300), shoreline 687912605, walkways 164881352 and 164881353, Jubilee Bridge 315739150, 395113918 and 1160850805, Esplanade Drive 35037536, 35037538 and 763010995, and Fullerton Hotel 46595395. See [map credits](../MAP-LICENCE.md) for the original site, street and building extracts.

1. Call `prepareFullerton()` before building the landscape. It trims the original dry-land and grass rings under the pier in memory, shortens one overlapping pedestrian line and removes the three original flat road ribbons under the raised road bridge. The stored map files are unchanged.
2. Call `const update = installFullerton(scene, resources, photos)` after the landscape. Set `loaded.Fullerton = update.walkable` before terrain indexing. The separate group limits collision checks to the relevant walking surfaces and obstructions. Use `update(day, night)` as the clock changes.
3. Run `node preview/test_fullerton17.mjs` from the repository root. The test checks day and night material changes, land and water, plinth blocking, and return walks over the pier, promenade, stairs and Jubilee Bridge. Route totals include approaches and both directions. They are not structural lengths.
