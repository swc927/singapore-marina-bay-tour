# Visitor and movement

The adult visitor is an adapted civilian rig from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), using the [Mei casual GLB conversion by Rohit Biradar](https://github.com/memoriesrohit/avatar-studio/blob/2fd9ec82fbe1613d40ae38aadcca3f410725f740/models/mei_casual.glb). Keep both [MIT notices](VISITOR-LICENSE.txt) with the model and clips. This is a synthetic person. The measured surface in this release is a textile sample.

## Build and test

Run these commands in order from the project root after installing the Node dependencies.

```sh
python3 preview/visitor_asset.py
python3 preview/character13.py
node preview/test_visitor.mjs
```

The first script checks the SHA256 digest of the pinned source. It repacks four skinned meshes, 80 joints, facial expressions, seven original WebP textures and three animation clips into a self-contained GLB. Import with a viewer that supports EXT_texture_webp. The other outfits and actions are excluded.

The second script checks the SHA256 digest of the [Fabric 069](https://ambientcg.com/view?id=Fabric069) normal map from ambientCG. The provider describes the capture as photometric stereo. The unaltered OpenGL JPEG is included under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). No remote texture request is needed when walking. An optional node property, `Outfit_original.extras.textileNormal`, identifies the embedded texture used on the dark lower garment. Standard glTF viewers retain the original material. The tour adds the measured fine relief on top of the original tangent-space normals. The pattern scale is an estimate. This sample describes similar fabric and gives no information about the original garment's size or shape.

The CPU test loads the model without pixel decoding. It checks the skeleton, motion, camera, landing, obstruction, normalized skin weights on the subdivided outfit, independent foot contact positions, hair attachment and loading of the extra texture when present. Check final silhouettes, shadows, texture decoding and both lighting states in WebGL.

## Browser appearance

[Visitor materials](visitorfinish.js) soften the clothing silhouette by splitting the 3,726 outfit triangles into 14,904 triangles. Each new vertex follows up to four original joints. Only compatible interior edges are curved, by up to 3.6 mm. Subdivision smooths visible facets and creates no additional measured garment geometry. The materials use the supplied colour, normal and roughness maps, controlled sheen, skin shading and a low-intensity reflected light tint at night. The solid hair roots and fine edges share a moving skinned mesh. The loose ends follow turns, walking cadence and flight with damping. These effects are approximate real-time shading and motion.

## Walking, gestures and flight

[The controller](visitor.js) removes captured forward travel from the walk clip, preserves hip sway and lift, matches the gait to actual distance travelled and blends back to idle. **Shift** speeds up travel. **G** waves. The character breathes, blinks, turns slightly into corners and squints in daylight. Takeoff, hover, banking, knee bend and landing use custom rotations over the rig. The GLB includes only the source walk, idle and wave clips.

The camera shortens its distance at obstructions. Hold **W** and drag to turn. When stationary in third person, drag around the visitor to inspect the face. First person hides the mesh and follows an eye-height camera. **V** switches views. The three Apple waterfront starts use first person. Other ground destinations start in third person.

A soft ground shadow follows the animated heel and toe of each shoe independently. The shadow lightens as the shoe lifts. Solar shadows are rendered separately. The feet still share a supporting ground height and can slide on steps and in sharp turns. The face, hands and hair retain the original game rig's limits at close range. See [terrain notes](TERRAIN.md) for movement boundaries.
