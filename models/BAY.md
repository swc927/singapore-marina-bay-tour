# Hotel, museum and Supertree Grove

[Rebuild the models](REBUILD.md) with the recorded reference images. All three are approximate exterior studies. The source in [bay.py](bay.py) uses Blender metres with east along X, north along Y and height along Z. The origin of Marina Bay Sands is 1.284° N, 103.860° E. The museum origin is 90 m west and 231 m north of it, and the grove origin is 445.4 m east and 213.75 m south. The scene raises these three models 1.5 m above its water surface.

## Marina Bay Sands

[The Arup Journal, issue 1 of 2012](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf), especially pp. 17, 22 and 32, and photographs 02–06 guide the form. Ways 116801004, 172307472 and 172307471 locate the straight western legs. The east legs curve towards them. The model approximates atrium widths at 40, 20 and 10 m, with a quadratic taper over 20, 13 and 6 storeys respectively. The intermediate widths, floor bands, fins and depths are approximations. The SkyPark follows way 116800998. The underside begins at 191 m and the simplified deck ends at 201.4 m. The pool, roof planting, plant rooms, façade details and complete podium remain unresolved.

The upper west faces use three bounded patches from [photo 02 by Mustang Joe](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_and_Shopping_Complex,_Singapore_(54146513412).jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The podium obscures the lower portion of the view. The WebGL study separately maps the lit windows from [photo 06 by Jakub Hałun](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_at_night,_Singapore,_20240121_2022_2853.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), to the upper faces and scales the emissive intensity with twilight. Some photographic highlights remain fixed when the sun moves.

## ArtScience Museum

Use the journal’s pp. 48–53 and photos 14–16 to compare the ten gallery roofs at 36° intervals. The study takes the 80 m envelope and 62 m overall height as controls. Tip ordering follows the aerial photograph. Individual heights, lengths, rotations, elliptical sections and supports are estimates. Ten small strips sampled from the roof in [photo 15 by Mustang Joe](https://commons.wikimedia.org/wiki/File:Singapore%27s_Artscience_Museum_(54231121532).jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/), supply surface colour. The support geometry and lower surfaces are incomplete. Galleries and the pond have no interior or detailed model here.

## Supertree Grove

The twelve mapped centres in [grove.json](grove.json) locate the structures. Several map heights are estimates and some share a provisional 41 m value. [Ingenia](https://ingenia.org.uk/articles/singapores-supertrees/) and photos 35–37 inform the two interleaved sets of eight crown panels. Repeated fork geometry represents the lattice. The member layout, lights, cores and vegetation are schematic. The [OCBC Skyway](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/ocbc-skyway.html) follows a simplified mapped route at 22 m above ground, with basic rails. The other six Supertrees are outside this asset.

[Map data © OpenStreetMap contributors, ODbL 1.0](../MAP-LICENCE.md). For photographic sources, capture dates and credits see [the source register](../photos.tsv) and Photo-Index.txt in the downloadable archives.
