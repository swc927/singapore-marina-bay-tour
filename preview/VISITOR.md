# Visitor and movement

The adult visitor is an adapted, generic civilian rig from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), using the [Mei casual GLB conversion by Rohit Biradar](https://github.com/memoriesrohit/avatar-studio/blob/2fd9ec82fbe1613d40ae38aadcca3f410725f740/models/mei_casual.glb). The character, conversion and motion clips are available under the [included MIT notices](VISITOR-LICENSE.txt). Keep these notices with all copies. The character is a synthetic game avatar.

## Build and test

Run these commands in the project root after installing the Node dependencies.

```sh
python3 preview/visitor_asset.py
node preview/test_visitor.mjs
```

The asset script checks the SHA256 digest of a pinned original before repacking the four meshes for the casual outfit, 80 joints, facial morphs, seven original WebP textures and three clips into a self-contained GLB. Import the file with a viewer that supports EXT_texture_webp. Pose animation and skinning require the original skeleton. The other outfits and unused actions are excluded. The test decodes the skeleton and clips without pixel decoding, then exercises the controller against a test floor. Check WebP, shadows and final lighting in a browser as well.

## How it moves

In the browser, the walk clip supplies timing, vertical motion and joint rotation. The controller removes the net horizontal displacement so movement follows the collision solver. It matches playback speed to the forward stride and blends between walking and idle. Shift speeds up travel. G waves. The eyes blink between gestures. Takeoff, hover, banking, knee bend and landing use custom joint rotations over the animated rig. The flight effects are runtime code in [visitor.js](visitor.js). The GLB contains the source walk, idle and wave clips.

The camera follows the visitor and shortens its distance at obstructions. Dragging changes the direction of travel. Hold W and drag to turn. In third person the idle character stays facing the original direction so you can circle around and see the face. In first person the camera uses a fixed eye height and hides the mesh. The camera resets to third person when changing destinations. See [terrain notes](TERRAIN.md) for land, decks and collision limits.

The rig has texture and normal detail but limited geometry at face and finger scale. The feet follow one ground height. Steep transitions and fast direction changes can still cause sliding. This version has no full-body foot placement solver.
