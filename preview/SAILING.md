# Sailing off Marina Barrage

Choose **Sail** to board offshore. With the skyline ahead, the yacht starts on a northwesterly course. W and S increase and decrease the speed setting. Hold S to stop. Use A and D to steer, release to hold course, drag to look around and press V to switch between deck and chase views. The arrow keys also work. A change of course or breeze changes speed, heel and sail trim. The readout gives heading clockwise from north and speed in knots. When **Turn back** appears, hold a turn until the bow points away from the limit. You can still steer at rest.

## Evidence and interpretation

The [BENETEAU First 27 SE specifications and sailing photographs](https://www.beneteau.com/first-se-heritage/first-27-se) inform the proportions, square head of the main, dark mast and twin rudders. We compared the manufacturer's [low starboard view](https://www.beneteau.com/sites/default/files/styles/standard_large/public/2022-09/first27-se-sailing-exp.jpg.webp?itok=xDZqJOAD) and [stern view](https://www.beneteau.com/sites/default/files/styles/large/public/2022-09/first27-se-sailing-exp3.jpg.webp?itok=vZSCNVjh). Both are study references only. The listed overall length of 7.99 m, beam of 2.54 m and clearance of 12.2 m served as scale guides. The mesh, cockpit layout, battens, coloured panels and fittings are original approximations. The boat represents a day sailer and does not identify an actual vessel operating here.

[Singapore's PUB](https://www.pub.gov.sg/public/places-of-interest/marina-barrage) describes the separation between reservoir and sea. The launch is a game shortcut to the seaward side of the barrage. The [coast chart](seacoast.js) derives from [© OpenStreetMap contributors](../MAP-LICENCE.md). The boat checks the sea flag and shoreline clearance in a neighbourhood around both its centre and a point ahead. Travel stays inside the terrain and flight area. No route through a dam or across roads is assumed. The tour provides no navigation, traffic, water-depth or access information.

## Implementation

[Sailing](sailing.js) creates the hull, rig and wake on first use. The animated visitor stands in the aft cockpit. The long wave trains in [swell.js](swell.js) set the vertical motion and the differences in surface heights across the boat set pitch and roll. Transparent wake strips follow the smaller waves. They model nearby turbulence and curve with the helm. The simulated easterly wind, assisted turns, sail response, lights and wake are illustrative. Steering remains available into the wind for sightseeing.

Run `node preview/test_sailing.mjs` and `node preview/test_water.mjs`. Check the launch and deck views, a turn, braking, speed after a turn, the breeze control, night lighting and a return to land. The static model archive excludes this runtime feature.
