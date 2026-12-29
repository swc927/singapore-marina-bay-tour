# North Crystal Pavilion | Louis Vuitton Island Maison

For a portable copy, use the [project rebuild instructions](../REBUILD.md). The individual generator commands below describe the underlying process.

This editable reconstruction covers four adjoining exterior elevations as seen from the Marina Bay promenade, from the waterline to the visible roof edges. The rear, interior, full roof surfaces, foundations and bridge are absent. There is an open edge at the high wing where the lower roof hides the rest from view. Inspect the model from the east or northeast. Daylight and interior lighting are baked into the 2018 glass photographs, so these materials will retain their reflections when the camera moves.

Place the local origin at **1.285139° N, 103.85857605° E**, the bounds centre of [OpenStreetMap way 172013197](https://www.openstreetmap.org/way/172013197). Blender uses metres, X east, Y north, Z up. The GLB uses X east, Y up, −Z north. Z 0 in Blender represents the estimated water surface, without an absolute elevation datum. [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright).

## Rebuild and inspect

Use Blender 5.3 in a fresh process. The first command uses the two source photographs linked below. The second makes the plain geometry version. Use both camera images at their original framing.

```sh
blender --background --factory-startup -P lv.py -- --s2 S2.jpg --a3 A3.jpg
blender --background --factory-startup -P lv.py
```

The script writes the GLB and packed Blender file beside itself. Add --out with an alternative directory if needed. The full-resolution images are 6510 × 2604 and 5629 × 3234 pixels. For lighter previews, use their 1280 px wide versions at the same aspect ratios. In Blender, use Camera S2 at 1280 × 512 or Camera A3 at 1280 × 735. Use the camera’s background image toggle to compare panel edges. The .blend contains the fitted cameras and packed photographs. The GLB contains the meshes, UVs and materials.

## What was measured

[Arup Journal 1/2012, pp. 54–57](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=56) specifies façades sloping 20° from vertical in different directions and two roof gradients. [Safdie Architects](https://www.safdiearchitects.com/projects/marina-bay-sands-crystal-pavilions) documents the pavilions. The map provides rough scale and orientation. The fitted shell is approximate. Its high corner reaches about 26.4 m in the model, which conflicts with a 14 m map height tag. Absolute dimensions, particularly heights, require survey or drawing confirmation.

The fit uses 15 hand-picked image controls in each of two photographs, plus a third [2024 daylight angle](https://commons.wikimedia.org/wiki/File:Glass_pavilion_on_Marina_Bay_with_the_city_skyline,_Singapore_-_September_2024.jpg) to help with depth. The two evening photographs share a recorded location. They cannot, by themselves, establish a reliable stereo baseline. Focal lengths, camera positions, principal-point heights and rotations are fitted estimates. The solver uses a common waterline, common glazing break, approximate map points and the architect's façade tilt. Fitted inclinations range from about 19.8° to 20.4°. The two evening images yield 1.48 pixels RMS per coordinate in the fitted controls at 1280 px width. This reflects image alignment only. It does not measure accuracy elsewhere. Daylight control errors are larger, especially at the obscured far corner.

To reproduce the fitting numbers separately, execute `python3 lvfit.py` with NumPy and SciPy. The main Blender generator embeds the resulting control points. It interpolates camera depth and measured image corner coordinates across subdivided surfaces to limit perspective distortion. The small high-wing extension is estimated by projecting the observed edge back onto the fitted face. Perimeter trim thickness is approximate.

## Image credit and licence

**Photographs by Basile Morin, 5 June 2018.** [S2, Lighted polyhedral building Louis Vuitton in Singapore](https://commons.wikimedia.org/wiki/File:Lighted_polyhedral_building_Louis_Vuitton_in_Singapore.jpg) and [A3, Marina Bay Sands and illuminated polyhedral building Louis Vuitton over the water at blue hour with pink clouds in Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_and_illuminated_polyhedral_building_Louis_Vuitton_over_the_water_at_blue_hour_with_pink_clouds_in_Singapore.jpg) are both [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Selected portions are perspective-mapped to an estimated 3D shell. The textured adaptation is shared under CC BY-SA 4.0. Preserve the credit, source links, changes and licence with this adaptation. Branding is visible in the original images.
