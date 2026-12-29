# Swimming at the SkyPark

Choose Swim for a water-level visit. Move with the same directional keys or touch controls as on the deck. Drag to look around, hold Shift for a quicker stroke and release movement to tread water. Switch views to see the swimmer or look across the water at eye height. Taking off switches to flight. Returning to a deck viewpoint clears the wake.

## What the model uses

- [Marina Bay Sands](https://www.marinabaysands.com/attractions/infinity-pool.html) describes a 150 m pool and a shallower children's pool near Tower 1. [The pool notes](POOL.md) cover the estimated floor depths and photographic references. [The aerial photograph by dronepicr](https://commons.wikimedia.org/wiki/File:Aerial_of_the_roof_top_pool_Marina_Bay_Sands_Hotel_(36592484922)_(2).jpg) shows the alignment of the three sections. [The side view by Sarah Ackerman](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_-_Rooftop_-_SkyPark_Infinity_Pool_(view_from_the_side).jpg) shows the waterline and the narrow strip below the overflow.
- The simulation uses the middle 50 m section of the model. The swimmer stays approximately 1.46 m inside the boundary so extended hands and feet clear the rim, even while turning. The camera also stays over this section. These are choices for the tour. They do not establish real swimming rules, measured clearances or access rights.
- The pose follows the sequence in [Swim England's breaststroke guidance](https://www.swimming.org/justswim/tips-getting-breaststroke-right/). The arms sweep apart and draw in while the heels recover. As the arms reach forward, the legs kick out and back before a glide. The head remains up for sightseeing. At rest, alternating bent knees and sweeping hands keep the head above the moving surface. The [swimsuit](SWIMSUIT.md) replaces the street outfit while swimming. The movement is procedural.

## Implementation and checks

1. [visitor.js](visitor.js) reuses the current movement inputs. It disables walking, flight and deck shadows during swimming, restores the rig's base pose before each new frame and resets the wake on exit.
2. [swimming.js](swimming.js) reads the original pool corners before the water mesh is subdivided. It projects movement into the curved basin, solves the arm and leg directions in world space and tracks the head and both wrists.
3. [poolwater.js](poolwater.js) couples travelling ripples and small areas of broken water to the animated wrists and stroke speed. A small orthographic pass captures depth and colour only for the visible swimmer. The shader traces short refracted rays into that capture. This approximation can lose overlapping limbs, particularly from low angles. First person hides the avatar and skips the capture. The downloadable hotel stays static.

Run the following from the repository root after building the visitor asset.

```sh
node preview/test_swimming.mjs
node preview/test_visitor.mjs
node preview/test_pool.mjs
```

For a visual check, follow one full stroke from above, turn toward the edge, release the controls, switch to eye level and take off. Check that the head stays above the waves, the wake settles, the camera clears the rim and the deck shadow returns only after landing.
