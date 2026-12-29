# SkyPark pool water

The playable tour keeps the [existing 150 m enclosure and 146 m lip](SANDS.md). [The interactive surface](poolwater.js) follows its actual plan in three sections. The [static hotel export](export_sands.mjs) retains the original daytime water photograph and earlier exterior railing. Choose **Swim** to use the [central basin](SWIMMING.md). Walking and landing still use the deck collision surface.

## Evidence and assumptions

- [Marina Bay Sands](https://www.marinabaysands.com/attractions/infinity-pool.html) lists a minimum main depth of 1.2 m and a 0.5 m children's pool near Tower 1. The shader traces a ray to a virtual floor 1.2 m down, using 0.5 m for the southern bay as a visual approximation. The true transition between depths is unverified.
- The [LATICRETE installation report](https://www.laticrete.com/-/media/project/laticrete-international/shared/newsletters/documents/north-america/2011/a-4028-0311_marina-bay-sands-pool-in-the-sky.pdf#page=2) describes predominantly 300 mm stone with glass mosaics set on steel. The 40 mm glass pieces, border width, individual colours, joint spacing and underwater lamp placement in the tour are estimates.
- [Photo 03, Sarah_Ackerman, 2013](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_-_Rooftop_-_SkyPark_Infinity_Pool_(view_from_the_side).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), shows the service strip and barrier below the overflow from the northern end. It informs geometry only. In the playable view the top of the western screen drops below the lip along the pool, removing the earlier obstruction. The model estimates that offset.
- [Photo 51, dronepicr, 2017](https://commons.wikimedia.org/wiki/File:Aerial_of_the_roof_top_pool_Marina_Bay_Sands_Hotel_(36592484922)_(2).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), establishes the aerial plan and water tint. The existing perspective-adjusted crop in [sandsroof.js](sandsroof.js) provides subtle variations in the virtual floor pigment. No moving water was extracted from a video.

## Rendering and checks

Three intersecting waves displace the mesh. Filtered smaller waves bend reflected rays and refract the tiled floor. The sun direction and palm shadows modulate the highlights and simulated caustics. A fourth, independent effect gives the water a soft glow near the submerged edges at night. The optional swell control increases surface motion while keeping it on a pool scale.

The reflection uses one mirrored eye clipped at the rooftop waterline. It can show the sky, nearby structures and sparks high enough to clear the rim. The bay, visitor and pool are hidden during capture to avoid a second reflection pass. A fixed shot reuses the last reflection while ripples keep moving. Fireworks refresh the reflection even at a stationary camera. The capture switches off below water level, outside the view or farther than 345 m from the basin. At a distance the surface falls back to the sky tint.

Run `node preview/test_pool.mjs` to check water coordinates, the western edge, projection, clipping, camera and light changes, fireworks and render-state restoration. Inspect a close view and the aerial deck in Chrome at midday, low sun and night. Rotate the view to check that the reflections move relative to the submerged tiles. Walk the terrace and check that landing in the pool remains blocked.
