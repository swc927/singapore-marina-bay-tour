# Inside Marina Bay Sands

The corridor opens into two example rooms. Start facing the king room, walk forward through the door and turn towards the bed after the tall lacquer cabinet. The side opening before the cabinet leads into the bathroom. Return through the doorway and walk along the corridor towards the two-bed pictogram to visit the second room. The doors open on approach in either direction.

## Evidence

- The hotel’s [Sands Premier Room specification and gallery](https://www.marinabaysands.com/hotel/rooms-suites/sands-premier-room.html) gives an average of 45 square metres. Options include one king or two queen beds. The model uses both configurations. It includes a 75-inch-class television with sound bar, armoire, drinks trolley, two vanities, tub and rain shower. The operator notes that room layouts, views and finishes vary.
- The renovation [design notes](https://www.multivu.com/players/English/9163951-marina-bay-sands-singapore-luxury-hospitality/) and [photographs on pages 1–2](https://www.multivu.com/players/English/9163951-marina-bay-sands-singapore-luxury-hospitality/docs/Japanese_1682437639970-2106315939.pdf#page=1) inform the headboard, brass edges, patterned carpets, lacquer panels with gold ornament, window seating and cushions.
- The project’s [earlier review of the visitor footage](ROOMS17.md) covers the [entrance and room approach](https://www.youtube.com/watch?v=Yu8_Yg-9XxY&t=145s), [cabinet and stone top](https://www.youtube.com/watch?v=Yu8_Yg-9XxY&t=193s), [gold detailing](https://www.youtube.com/watch?v=Yu8_Yg-9XxY&t=491s) and [evening visit](https://www.youtube.com/watch?v=Yu8_Yg-9XxY&t=702s). Additional descriptions from a [Sands Premier Gardens-view tour](https://www.youtube.com/watch?v=weVEdZup_Gk) and [Elite Luxury Escapes](https://www.youtube.com/watch?v=-Vpx3lptJno) describe the marble bathroom and furnishings. All media is for study only.

## Assumptions and controls

Each room occupies a 4.5 by 10 metre rectangle before partitions, chosen to approximate the published average. The proportions, corridor, room placement, decorative patterns and lighting are reconstructions. Bed symbols identify the two doors. There are no real room numbers or guest data. Proximity opening is a tour convenience. The windows show the interactive city. Bathroom mirror surfaces and the TV are decorative. The bathroom is a partial model. Fittings, furniture, minibar and curtains are static.

The local positive Z direction runs from the corridor to the bay. [suite.js](suite.js) builds geometry, computes motion and limits the camera. It sweeps movement in small increments to prevent walking through obstacles. [suiteprops.js](suiteprops.js) batches the furniture by material, paints original finishes and calculates local lamp, cove and window light. The window term decreases after sunset. The daylight and contact shading are visual estimates. This scene is separate from the far-view [illustrated windows](ROOMS17.md) and the static hotel export.

Run `node preview/test_suite.mjs` to verify the closed and open doors, both routes to the glazing, bed edges, access to the tub and vanities, camera clearances and room boundaries. Check a first-person walk from the carpet to each bay window and the return journey after dark.

## Further photo study

The cabinet interior in the king room now shows a coffee machine, tea service, refreshments and drawers. The other room keeps the decorative cabinet front. Both have a round tiered trolley, fluted tub detail, suspended vanities, mirrors and accessories. See [Tatler Asia’s gallery with hotel-supplied photographs](https://www.tatlerasia.com/lifestyle/travel/hotel-review-marina-bay-sands-singapore-new-look) and [the hotel’s photographs of the trolley, marble vanities, corridor and bath](https://www.multivu.com/players/English/9163951-marina-bay-sands-singapore-luxury-hospitality/). These describe representative finishes across the hotel. The exact positions, contents and room combinations are illustrative. No source photos were redistributed in the new interiors.
