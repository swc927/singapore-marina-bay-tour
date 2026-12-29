# Fireworks over Marina Bay

Select **Fireworks** for a silent, looping 48-second display. Watch from the western side of the bay or look back from the SkyPark towards the opposite shore. The effects occupy the same 3D space as the hotel and pass through the water reflection cameras. Their apparent directions change with the eye and reflecting surface.

## Visual references

- [Marina Bay on YouTube](https://www.youtube.com/watch?v=plWHfOMQ3lI), including the [late canopy around 9:45](https://www.youtube.com/watch?v=plWHfOMQ3lI&t=585s). The high white and gold bursts, smoke drifting to the right, violet haze and gold reflection streaks inform the look.
- [Countdown 2025 photographs by Jojo Lau and the Urban Redevelopment Authority](https://www.minimeinsights.com/2025/01/01/dazzling-fireworks-light-up-singapores-iconic-skyline-at-marina-bay-singapore-countdown-2025/). The lower V-shaped fans, layers of warm stars and pink flower-like bursts are useful to compare against a view across the water.
- [URA on the 2024 countdown](https://www.ura.gov.sg/news/media/pr23-44/) describes colour-changing bursts and rings. The [2025 recording index](https://www.youtube.com/watch?v=TAUJZnMFAc4) identifies four chapters.

The tour uses original timing, patterns and colours. The eleven virtual emitter positions, cloud movement and heights are visual estimates. No recording, photograph, soundtrack or pyrotechnic cue sheet is included in the effect. It does not establish real event timing, permitted viewpoints or measured positions.

## Rendering and checks

[fireworks.js](fireworks.js) prepares deterministic trajectories once, when first activated. The GPU evaluates gravity, drag and drift at the requested time. Each bright point follows the end of a tapered strip with small trailing embers. The smoke uses a procedurally generated density texture and picks up light from nearby bursts in time. Its lighting is an approximation. All particles use depth testing. Secondary views use their own projected ribbon direction and viewport height. Narrow screens use fewer stars and trail samples.

Run `node preview/test_fireworks.mjs` from the repository root. The test checks that the virtual points start over mapped water, validates both particle budgets, checks the peak of the modelled trajectories and exercises repeat, stop and restart. It also checks bounded draw calls per camera, independently of graphics hardware.

For a visual check, compare the silver and gold opening at two seconds, the layered fan at nine seconds, the upper golden trails at 32 seconds and the finale near 43.5 seconds. Check a second bearing and a viewpoint just above the pool. Test the time and performance controls, including pause, resume and stopping the show. The animation and the water surface have separate clocks.
