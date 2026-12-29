# Reading the signs at Marina Bay

[Start at Dior](https://swc927.github.io/singapore-marina-bay-tour/light.html?v=1.12.0&start=Dior) and step to the side. The letters stay on the lintel. Look along the corridor, switch to Night, then use **Store guide → Walk here** to reach another shop. **Start here** puts the visitor in front of the shop, facing the doorway. [Look up the sources by name](https://swc927.github.io/singapore-marina-bay-tour/walks.html).

## What the references show

- The [store register](lettering.json) covers 243 storefronts. **brand** means an identifiable company design from a business, publication or directory. It includes other locations and earlier designs. **parent** identifies 15 signs that use the parent brand or a shared company logo. **frontage** identifies ten signs sampled from photographs at the venue. The [pavilions](PAVILIONLOGOS.md) account for Apple and Louis Vuitton, bringing the directory to 245. The hotel and mall have their own sign treatments.
- For the skyline, [18 photographic signs](TOWERLOGOS.md) on 15 mapped building volumes represent 16 distinct company names. The dates of the photographs vary. These are the signs the photographs support, a subset of the city.
- Google Images was used for visual comparison. References include [Dior at MBS](https://www.marinabaysands.com/shopping/dior.html), [Zara](https://visitbayfront.com/shop/zara) and [the SingMalls listings](https://singmalls.app/en/malls/marina-bay-sands/directory). The sign references are the underlying sources. Examples include [Dallas at MBS](https://dallas.sg/en/menu-mbs.php) and [Restaurant Association of Singapore](https://www.ras.org.sg/epicurean) for Waku Ghin.
- Photographic lettering comes from the linked Visit Bayfront views of Angelina, Beanstro, BR Aesthetics, CUT, Milos, Maison Boulud, Punjab Grill and Ralph’s Coffee, plus [Diptyque’s MBS store](https://stores.diptyqueparis.com/en_us/marina-bay-sands-diptyque-marina-bay-sands) and [Laopu Gold’s Singapore opening](https://www.ichongqing.info/2025/06/24/chinas-lao-pu-gold-opens-first-overseas-store-in-singapore-targets-southeast-asia). Only the lettering was sampled. Fine strokes in these photographs can break up at close range.
- The tour estimates scale, light, colours, materials and sign placement. It does not certify current tenancies, layout or stock. Names and marks identify the places depicted in an independent tour. The respective owners retain their rights. No affiliation, endorsement or general permission to reuse the marks is implied.

## Rendering and checks

The compiled transparent WebP and register are the source assets for offline builds. No search, font service or third-party logo request runs in the visitor’s browser. The 3,072 × 2,048 sheet has eight columns with 384 × 64 cells, indexed by directory row. Each cell holds a tightly cropped silhouette or colour graphic with a transparent border. The register records the trimmed size and source page for each. For a photographic glyph, project the sign corners into a rectangle, isolate the light or dark strokes, crop the silhouette and fit it within 364 × 56 without changing the aspect ratio. Keep the two pavilion cells empty. Pair any changed sheet with its matching register.

One shared texture supplies the signs in the active gallery sections. The shader simulates shallow edges by sampling the silhouette along the sight line. The clock adjusts the glow. These signs run in the tour and standalone HTML. The individual static GLBs do not contain the walkable gallery. The tower atlas is generated from pinned sources as described in the skyline credits.

Run from the repository root after restoring the assets.

```sh
node preview/test_signage.mjs
node preview/test_pavilionlogos.mjs
node preview/test_towerlogos.mjs
node preview/test_mallwalk.mjs
```
