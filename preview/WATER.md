# Water in the bay and the Singapore Strait

## Try it

- [Apple at water level](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.6.0&start=water) faces the dome. Compare the reflected footbridge with the dome above it, then turn toward the setting sun.
- [Open sea](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.6.0&start=sea) faces east. Use the sunrise control and move the clock forward a few minutes for a long highlight.
- [Wave passage](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.6.0&start=waves) selects the offshore channel and sets the local clock to 18 minutes after sunrise. Press F and hold W to fly along it. Drag to turn around. Select Wave passage again for ordinary water. This optional spectacle imagines a parted sea. No Singapore location has this geometry.
- [Infinity pool](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.6.0&start=pool) faces west across the lip. Select the lengthwise view from the viewpoint menu for the sun deck. [Pool construction and optical assumptions](POOL.md) describe the daytime tiles, night glow and live reflections. Swimming is unavailable.
- [Fireworks](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.6.0&start=fireworks) starts a 48-second loop with bright, moving lights. Use Pause, the time slider and Gold finale to compare reflections with the same burst overhead. Infinity pool switches to the opposite side of the bay. Bay view returns. Stop ends the show. [Show notes](FIREWORKS.md) list the sources and approximations.

Breeze makes the smaller ripples stronger on all three surfaces. Sun position uses the selected date in Singapore. The waves, wind, weather, depth, haze and optical properties are artistic estimates. All effects run in both HTML editions. A static asset viewer cannot play these shaders.

## Evidence and choices

Singapore's [national water agency](https://www.pub.gov.sg/public/places-of-interest/marina-barrage) describes the sheltered, freshwater reservoir and the tidal separation. [PUB's Marina Barrage guide](https://www.pub.gov.sg/-/media/Images/Feature/Content-Pages/Resources/Publications/Pdfs/Bask-in-MB_2210.pdf#page=1) describes the nine gates. The [shoreline](seacoast.js) uses mapped land, a low-detail barrier and a coarse distance estimate. See the [map credits](../MAP-LICENCE.md). The outer land fixes abrupt water beyond the original scene. It implies no new walkable routes or measured building heights.

The [short visual reference](https://www.douyin.com/video/7718382057748215370) shows blue walls edged with white spray framing a calmer path with golden light. Those water cues informed a separate visual effect. The new geometry is generated in 3D at runtime. No video frames, music, other imagery or code from the clip are included. The standard bay and pool stay on a local scale. Photos 02, 07 and 09 in the [guide](../photos.tsv) informed the sheltered bay's changing colour, broken reflected lines and twilight appearance.

## Implementation

[Bay water](baywater.js) samples a mirrored view in linear light. World-space slopes distort that view. Fresnel weighting, sun glitter, light through wave crests and capillary ripples change with the eye and sun. The mask stores exposure to the sea and approximate distance to the shoreline, with a resolution of about 21 m. Small piers use separate local distances.

[Surface geometry](swell.js) concentrates vertices around the camera. Travelling waves use wavelength-dependent speeds and analytic slopes. The optional passage uses a pair of ridges with changing width, height, foam and spray. It is a procedural height field with particles. It has no overturning water, wake simulation or solid collision. A flat reflection plane approximates rays on steep faces. The distant coastline, sky and spray are simplified.

Run `node preview/test_water.mjs`, `node preview/test_pool.mjs` and `node preview/test_fireworks.mjs`. Compare the pool, bay and open water on the same date, time and camera. Check the entire display including the end of the loop. Walk and take off on the SkyPark, then check navigation over open water. On first use some devices spend extra time compiling shaders.
