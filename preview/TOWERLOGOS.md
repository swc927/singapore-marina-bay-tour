# The signs across the bay

From the Sands promenade, look south-west at Marina Bay Financial Centre. Fly towards the blue towers and move sideways to see the different signs around the nearer buildings. Turn west for the Collyer Quay waterfront and Raffles Place. Move the clock past dusk to see the illumination change.

The [sign register](https://github.com/swc927/singapore-marina-bay-tour/blob/v1.12.0/preview/towerlogos.js) gives the source corners in pixels and the face and estimated mounting position for each of 18 signs on 15 mapped volumes. All 28 source patches come from photographs of the buildings. Ten placements have separate daylight and night photographs. For the other eight, one photograph is used at both times with a brightness adjustment. Signs are fixed to the walls and can be hidden behind other towers.

| Building or group | Mark in the photograph | Source photos |
| --- | --- | --- |
| Marina Bay Financial Centre, Towers 1, 2 and 3 | Standard Chartered, HSBC and DBS respectively | 30, 09 |
| Asia Square Tower 1 | Citi | 09 |
| Marina One East Tower | MUFG | 26 |
| One Marina Boulevard | NTUC | 28, 32 |
| OUE Bayfront | OUE and Bank of America on separate faces | 28, 32, 26 |
| Singapore Land Tower | Singapore Land | 26 |
| MYP Centre | MYP on two faces | 26, 32 |
| 21 Collyer Quay | CapitaLand and WeWork | 26, 32 |
| Six Battery Road | CapitaLand | 32 |
| Maybank Tower | Maybank | 31, 32 |
| Bank of China Building | Bank of China | 32 |
| CapitaSpring | J.P. Morgan | 31, 32 |
| UOB Plaza | UOB | 31, 32 |

The views span different years, including the 2012 morning view of One Marina Boulevard and OUE Bayfront. They document the appearance of these marks at the time of photography. Tenant lineups, exact panel sizes, setbacks, lighting and current sign locations can differ. Some photographs are oblique or have relatively few pixels. Faint window details in the patches and perspective seams are visible close up. The signs appear in the interactive city and its distant skyline. Individual landmark GLBs are separate. Company marks identify the subjects of the photographs and remain the property of their owners. No affiliation or endorsement is implied.

## Photographic credits and changes

The project uses original-resolution excerpts, perspective mapping, edge blending and day-to-night colour changes. The adapted photographic material in the sign atlas is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain these links, credits and modification notes when sharing it.

* [09 · Apple Store, Singapore](https://commons.wikimedia.org/wiki/File:Apple_Store,_Singapore_(54149741336).jpg) and [32 · Singapore Night Time Skyline Panorama](https://commons.wikimedia.org/wiki/File:Singapore_Night_Time_Skyline_Panorama_(54212129482).jpg) by Mustang Joe, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* [26 · Merlion alongside the Central Business District](https://commons.wikimedia.org/wiki/File:Merlion_seen_alongside_Central_Business_District_(CBD)_near_Fullerton_Hotel_in_Singapore.jpg) by Saptarshi2005, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
* [28 · One Marina Boulevard and OUE Bayfront](https://commons.wikimedia.org/wiki/File:One_Marina_Boulevard,_OUE_Bayfront,_Customs_House_and_The_Fullerton_Bay_Hotel,_Singapore_-_20121028.jpg) by Nicolas Lannuzel, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
* [30 · Marina Bay Financial Centre](https://commons.wikimedia.org/wiki/File:Marina_Bay_Financial_Centre_20250903.jpg) by DvTor8303, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* [31 · Singapore Financial District skyline from across Marina Bay](https://commons.wikimedia.org/wiki/File:Singapore_Financial_District_skyline_from_across_Marina_Bay.jpg) by Daniel Case, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Geometry uses [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. See [map provenance](../MAP-LICENCE.md). Additional address references include [MUFG Singapore](https://www.bk.mufg.jp/global/globalnetwork/asiaoceania/singapore.html) and [21 Collyer Quay](https://www.capitaland.com/en/find-a-property/global-property-listing/office/21-collyer-quay.html).

## Rebuild and verify

1. With the photo guide cache populated, run `python3 preview/atlas.py` to verify each full-resolution original against its pinned checksum.
2. Run `node preview/atlas.mjs` to build `.cache/atlas/crowns.jpg`. The 1,024 by 512 texture is shared by all signs in a single mesh.
3. Run `node preview/test_towerlogos.mjs` to check the sign register, placement bounds, outward-facing normals, day and night transitions and identical coordinates between live and precomputed skyline geometry.
