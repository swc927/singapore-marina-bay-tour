# Merlion Park

Choose **Merlion** for a three-quarter view of the fountain. Try **Walk in park** and turn back towards the Fullerton waterfront. The viewpoint list also offers the view from the bay and a view towards the hotel. **Real photo** shows the credited scene and a second photograph across the river.

## Reference and scale

- [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/marina-bay/merlion-park/) and the [National Heritage Board](https://www.roots.gov.sg/collection-landing/listing/1181273) describe the 8.6 m high sculpture, built by Lim Nang Seng. The [OSM object](https://www.openstreetmap.org/way/182819157) anchors the model. The study treats 8.6 m as the vertical distance from the join with the coloured waves to the crown. The exact survey datum, internal structure and nozzle specifications remain unknown.
- [Tour From Home TV, 2022, from 8:14](https://www.youtube.com/watch?v=J2HTFR3zDAQ&t=494s) informed the framing towards MBS, the thin stream under the muzzle and the open steps on either side of the stone drum. [From the pier at approximately 9:30](https://www.youtube.com/watch?v=J2HTFR3zDAQ&t=570s) the arch overlaps the waterfront. The jet becomes white spray near the waterline. The video was viewed for comparison only.
- [Photo 26 by Saptarshi2005, 2 November 2024](https://commons.wikimedia.org/wiki/File:Merlion_seen_alongside_Central_Business_District_(CBD)_near_Fullerton_Hotel_in_Singapore.jpg) shows the cheek, whisker cuts, side fin, folded mane and the rows of fish scales. The full image is included as a comparison under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Opposite bank and pier view](https://commons.wikimedia.org/wiki/File:MerLion_(32148514186).jpg), [reverse and cub](https://commons.wikimedia.org/wiki/File:Merlion_-_panoramio_(6).jpg), [evening profile](https://commons.wikimedia.org/?curid=148494673) and [aerial view](https://commons.wikimedia.org/?curid=73640282) were used for visual study only. They inform the rear mane tiers, wave bands, direction of the shadow and shape of the supporting drum. No new video stills or third-party 3D models were copied into the scene.

## Construction

[merlion.js](merlion.js) sweeps the body through elliptical sections. Scalloped relief, folds of the mane, rolled fins and mouth details use their own curved surfaces. The coloured wave plinth has ceramic bands, seams and a simulated glaze. Daylight comes from the tour clock. A warm light gradient represents evening uplights. The jet uses an estimated 13.58 m throw from the lip, a parabolic centre line, dispersing droplets, impact spray and ripples. These are visual estimates. This reconstruction does not contain a measured site scan, represent fountain operating status or reproduce every individual tile.

The [park model](FULLERTON17.md) supplies the stepped shore, building fronts, deck and walking surface. The static Merlion-Park.glb retains the surrounding context in tour world coordinates. Its materials use daylight colours. The moving water, tile joints, window photographs, lighting changes and signage run in the browser. The sculpture appears as a part of the independent waterfront study. No venue or agency endorsement is implied. See [STB guidance](https://www.stb.gov.sg/about-stb/stb-brand-assets/) before adapting this scene for another purpose.

Run `node preview/export_park.mjs` to check the crown, stream, night response, mesh indices and GLB reload. Run `node preview/test_fullerton17.mjs` to check the walkable approaches, steps and shoreline.
