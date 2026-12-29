# National Stadium, Kallang | Exterior roof study

For a portable copy, use the [project rebuild instructions](../REBUILD.md). The individual generator commands below describe the underlying process.

The editable Blender scene and GLB use metre units. Place the centre at **1.3044408° N, 103.8743463° E**. Blender X is east, Y north and Z local height above ground. The glTF conversion gives X east, Y up and −Z north. The fitted long axis points roughly 050° / 230°. Ground is Z 0, the ring datum Z 9, and the dome crest Z 82. The unmodelled podium must be supplied separately.

This model covers the roof, a simplified concrete tension ring, louvres, the two closed movable panels and a selection of main arches. It excludes the seating bowl, pitch, lower building, full structural bracing, mechanical system, surrounding mall and collision geometry. The panels are independent meshes in a closed pose. This is a visual reconstruction with simplified sections and open skin edges. It cannot be used as a survey, engineering drawing, full photogrammetric scan or final game level.

## Rebuild

With Blender 5.3 in the command path, run the following from the script directory. Use photo 43 in the reference collection, saved as A7.jpg with its original framing, for the first command. The second creates the version with plain materials.

```sh
blender --background --factory-startup -P stadium.py -- --photo A7.jpg
blender --background --factory-startup -P stadium.py
```

Each creates a .blend and .glb beside the script. Specify --out with a directory to change the destination. The textured scene packs the image. Switch to the fitted camera with Numpad 0, then toggle its background image in Camera Data Properties to compare the roof edges. Disable the photographic material for a new lighting study.

## Measurements and interpretation

- [DEP Engineering](https://en.dep-engineering.fr/mobile-roof-of-the-singapore-stadium) reports a spherical 312 m span, height of 82 m from ground, a roughly 240 m by 82 m opening, and two nominal 200 m by 50 m moving panels. [Vector Foiltec](https://www.vector-foiltec.asia/project/the-kallang-singapore-national-stadium/) confirms the 312 m span and ETFE construction.
- [Structural design paper, pp. 215–217](https://niobium.tech/-/media/niobiumtech/attachments-biblioteca-tecnica/nt_application-of-high-strength-niobium-grain-refined-steels-to-a-re-design-of-the-singapore-1.pdf#page=3) reports an earlier 310 m span, about 220 m opening length, ring roughly 9 m above ground, a 73 m rise above the ring and six arches at roughly 48 m spacing. The model uses the contractor span and height. The two nominal roof surfaces are concentric spheres, with a 70 m rise plus a 3 m crown offset, derived from the 73 m total. The opening tapers toward the southwest portal. The movable panel edge curvature and position use photographic estimates, with an approximately 206.7 m central projected length and 50 m maximum half width. The inner aperture varies from 62 to 82 m wide and ends about 232 m from the open end in plan. Louvre profiles, trim, spacing, seam count, details and frame sections are approximations.
- [© OpenStreetMap contributors, way 182827369](https://www.openstreetmap.org/way/182827369), [ODbL 1.0](https://www.openstreetmap.org/copyright). The map bounds centre determines placement. The span comes from the engineering data. The proposed bearing combines the line to the Sands SkyPark observation point with the fitted camera angle.

## Photographic coverage and licence

**Photo by CEphoto, Uwe Aranas**. [Singapore Sports Hub with National Stadium, as seen from Marina Bay Sands, 20 February 2015](https://commons.wikimedia.org/wiki/File:Singapore_Singapore-Sports-Hub-with-National-Stadium-01.jpg). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The photograph has been scaled and projected onto selected southwest roof surfaces using UV coordinates. Retain this credit and licence with the textured adaptation, shared under CC BY-SA 3.0. It retains the original daylight and haze. Areas without good photographic support keep plain materials. Some projection boundaries, baked highlights and residual stretching remain visible away from the source angle. No other photo is embedded.

The camera is fit to the 1,280 × 738 image at roughly 2.61 km. Key input pixels from left to right are (437,448) and (596,448) at the portal feet, (434,349), (537,351), (657,355) across the canopy front, and (638,232) near the crest. The fitted camera is within roughly four pixels per axis at these same six controls. This checks the fitted view only. It does not establish centimetre accuracy or independently verify depth. The side, panorama and interior references support material and structural interpretation only.
