# The Helix, Marina Bay, Singapore

For a portable copy, use the [project rebuild instructions](../REBUILD.md). The individual generator commands below describe the underlying process.

A photo-referenced exterior model for visualisation. Geometry is independently constructed from engineering dimensions, visual comparisons and a fitted map centreline. No laser scans, surveyed elevations or camera-solved reconstruction were available. Do not use this asset for engineering, accessibility or navigation decisions.

## Evidence and interpretation

1. [Euro Inox, Footbridge in Singapore, pp. 1–3](https://www.cedinox.es/export/sites/cedinox/.galleries/publicaciones-tecnicas/Helix_EN.pdf) documents six outer and five inner spirals, transverse stiffening frames every 2.70 m, a 6 m walk, four viewing pods over four six-legged supports, plan and section drawings. The three 65 m and two 43 m spans add to 281 m. The source rounds the total to 280 m. [COX Architecture](https://www.coxarchitecture.com.au/project/the-helix-bridge/) also quotes a different end-span length. The model follows the Euro Inox span sequence.
2. [Steel Construction Institute, Helix Pedestrian Bridge, p. 3](https://worldstainless.org/wp-content/uploads/2025/02/Helix_Pedestrian_Bridge.pdf) gives 10.8 m and 9.4 m overall diameters and 273 mm tubes. The model takes these as nominal path widths, using the flatter upper profile of the inner arch visible in the section. The outer section drawing measured about 755 screen pixels across, with the top of the deck 535 pixels below its crown. Scaled relative to 10.8 m, this puts the deck about 2.3 m below the outer axis. The cantilever end lies roughly 14 m from the deck centre. These readings from the diagram are approximate.
3. [Bridge Design & Engineering](https://www.bridgeweb.com/Singapore-announces-opening-of-landmark-helix-bridge/1929) gives around four major and five minor turns. The respective pitches here are 65 m and 54.17 m so the pod cycle repeats at every pier. This interprets the angular phase and the steel and hanger connections. Close-up joints, the weave of the perforated shades, light spacing, exact shade pattern, taper, pod outline and end treatments are simplified. Two transparent materials stand in for mesh and glass. The lights have a fixed blue setting.
4. The mapped centreline passes through four junctions about 65 m apart. The fitted circular arc has a radius of 289.23 m. Its four platform stations are 0.64–1.37 m from the corresponding mapped junctions. The road-side stub is shifted ~5.4 m along the arc to clear the spiral. Only the footbridge and its short side connection are modelled. The adjoining road, shores, abutments and approaches are excluded. Elevations are local estimates from the cross-section and side photographs. Water is local zero and the walking surface rises from 5.4 m to 11.6 m.
5. A visual scale check on the 1280-pixel deck photograph places the rail bases roughly 400–440 pixels apart near a 120-pixel-tall walking adult. This is consistent with a 6 m deck and about 1.1 m handrail height. The underside photograph shows the tapering legs, smooth metal lips, beams radiating below the pod and transparent balustrade. The night photo shows discrete light fittings. No photograph is a texture or geometry substitute.

## Photo sources

Only reference 17 is embedded as a hidden, non-rendering Blender image. The included 1280-pixel Wikimedia Commons thumbnail is unchanged. In the Outliner enable the reference collection and turn overlays on to inspect the photograph and centreline. The glTF contains neither.

- 17. [The Helix Bridge, Singapore](https://commons.wikimedia.org/wiki/File:The_Helix_Bridge,_Singapore.jpg) by Kung Bernard, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The photo remains under its own licence.
- 18. [Helix bridge, Singapore](https://commons.wikimedia.org/wiki/File:Helix_bridge,_Singapore.jpg) by ProjectManhattan, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- 19. [Singapore - Helix Bridge](https://commons.wikimedia.org/wiki/File:Singapore_-_Helix_Bridge.jpg) by travel oriented, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- 04. [Helix, museum and hotel at blue hour](https://commons.wikimedia.org/wiki/File:Puente_Helix,_museo_ArtScience_y_hotel_Marina_Bay_Sands,_Marina_Bay,_Singapur,_2023-08-17,_DD_67-69_HDR.jpg) by Diego Delso, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Map and repeatable build

Map-derived coordinates © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The included centreline.json records input way IDs and longitude/latitude samples. Central ways 687965211, 687965212, 687965213, 164881537, 395120469 and side ways 164881553, 162525603, 164881554, 164881555 are from the 28 December 2026 Overpass snapshot. The north approach point is excluded from the arc fit.

Run from the folder with centreline.json, reference-17.jpg and SOURCES.md. Use a clean Blender 5.3 background session. The first command replaces the generated files locally. Remove the three names after the double dash to skip renders.

    blender -b --factory-startup --python-exit-code 1 -P helix.py -- view deck all
    blender -b --factory-startup --python-exit-code 1 -P check.py

The Blender origin is 1.287477° N, 103.860443° E. Each unit represents one metre. X is east, Y north and Z up. In glTF, X is east, Y up and Z south. The geometry.json file lists the deck centreline at 1 m intervals in Blender coordinates and mesh topology counts. The checking script reloads both files and tests 7,947 sampled floor and 2.10 m headroom rays on the deck, pod entrances and eastern spur. These sample tests do not certify clearance everywhere or represent a game-engine collision test.
