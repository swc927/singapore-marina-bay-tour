# SkyPark swimwear

Choose **Swim** to wear a sleeveless, knee-length one-piece with coral panels, teal inserts and narrow contrast piping. **Exit pool**, switching location, returning to overview or flying out restores the original outfit. The exchange is instantaneous. Press **V** in the water to check the first-person view and press it again to see the suit.

## Model

The [tour's adult visitor](VISITOR.md) has a single skinned garment that also carries the arm surfaces and footwear. [swimsuit.js](swimsuit.js) makes an alternate fitted mesh the first time the swimmer enters the water. It keeps the original arm, wrist and neckline surfaces, removes the loose accessories and sandals, reshapes the waist and lower legs and builds feet from new cross-sections tied to ankle and toe joints. Fabric panel lines follow the moving geometry because they are defined before bone deformation. The animation, camera and pool refraction all use the same rig. The alternate mesh and material are reused on subsequent visits, with no new assets to fetch.

This is an original athletic swimwear design. The feet and proportions are illustrative. As with the source mesh, there can be abrupt seams, especially at fully extended joints and at the waist. The rig’s static GLB retains its everyday clothing. Keep the [source model notices](VISITOR-LICENSE.txt) with any distribution.

## Checks

Run the following in the repository root after preparing the [visitor model](VISITOR.md).

```sh
node preview/test_swimsuit.mjs
node preview/test_swimming.mjs
node preview/test_visitor.mjs
node preview/test_visitorreflection.mjs
```

The component seeds in the tailor depend on the pinned asset's vertex order. Inspect the rendered front, back, side, tread and stroke whenever that asset changes. Check swimsuit appearance above and below the waterline, then use **Glass flight** to check the original outfit in the mirror.
