# The Shoppes interior studies

The gallery covers 243 businesses in addition to the separately modelled Apple and Louis Vuitton pavilions. Each doorway opens onto a compressed, walkable room with 3D fixtures, local materials, lit displays and merchandise. Furniture dimensions, product shapes, colours, lighting and placement are illustrative. The references do not establish surveyed floor plans, present-day stock, the views behind every frontage, or every physical branch of a business.

See [Inside The Shoppes](INTERIORS.md) for the 230 individual gallery studies, lighting, guide filters and expanded video notes.

## Reading the references

The guide pairs each of 243 stores with a source link and a short observation. The full per-store index is in [merchandise.js](merchandise.js), keyed by the names in [retailguide.json](retailguide.json). Relative slugs link to the corresponding [Visit Bayfront](https://visitbayfront.com/) venue page under `/shop/`. These observations describe the reference. A room can draw on its colour scheme or a few fixtures without reproducing everything visible in the photograph.

* The first 176 Visit Bayfront photo references include full interior views, entrance details and, in some cases, only window displays. Examples include [Sephora](https://visitbayfront.com/shop/sephora-marina-bay-sands-2hrs-click-collect), [Burberry Kids](https://visitbayfront.com/shop/burberry-childrenswear), [Bottega Veneta](https://visitbayfront.com/shop/bottega-veneta-mbs), [RIMOWA](https://visitbayfront.com/shop/rimowa), [TWG Tea](https://visitbayfront.com/shop/twg-tea-on-the-bay-at-marina-bay-sands) and [KOMA](https://visitbayfront.com/shop/koma-singapore).
* [AHKAH](https://visitbayfront.com/shop/ahkah) supplies a jewellery reference only. The room is illustrative.
* [The Asylum’s Aesop design](https://theasylum.com.sg/works/aesop-mbs) informs the earthen walls and steel wash station. [The Hour Glass on Hublot](https://www.thehourglass.com/story/hublot-marina-bay-sands-reopening-2023) describes light wood and colourful accents. [Indesign’s Bread Street Kitchen feature](https://www.indesignlive.com/projects/bread-street-kitchen-retaining-a-sense-of-place) informs the checks and yellow upholstery.
* Two earlier YouTube walks supplement five shop studies. See [Zara at 22:00](https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1320s), [Gentle Monster and Moncler at 25:13](https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1513s), [Dior at 29:02](https://www.youtube.com/watch?v=EattBXhtNz4&t=1742s) and [Rasapura Masters at 19:21](https://www.youtube.com/watch?v=EattBXhtNz4&t=1161s). The clips show public-facing details including lights, cabinets and facade patterns.
* Further venue photo studies include opening, historical, entrance and single-display views. The gallery uses their material and palette observations. Examples include [Abel Richard](https://abelrichard.com/singapore/) and [the Diptyque boutique](https://stores.diptyqueparis.com/en_us/marina-bay-sands-diptyque-marina-bay-sands). The latter informed the turquoise display tables and terracotta arch.
* The additional branch photographs for Penhaligon’s and Golden Goose move those entries into the venue category. AHKAH remains a product study. Twelve entries use descriptions, including the official 2015 opening release for Dolce&Gabbana Junior.
* The gallery links to 230 venue photo references, one product-only source and twelve descriptions. The [public index](https://swc927.github.io/singapore-marina-bay-tour/walks.html) counts 232 venue references including Apple and Louis Vuitton.

No source images, video frames, music or product catalogues are bundled here. Following a source link opens the publisher’s page. Display forms including clothing, watches, handbags, cosmetics and tableware are original procedural examples. Specific products, prices and quantities are unverified.

## Implementation and checks

1. `productFamily(item)` selects one of 23 display families. `fascia(item)` returns sign colours. `evidence(item)` returns the source, observation and optional timestamped link or null.
2. `furnish(item, kit)` selects a named module from the profile when available. Otherwise it uses a shared product family. Each model emits local geometry, simulated illumination, contact shadows and collision boxes. The gallery places the whole room at one position and orientation. Visitors enter through the same opening used to see inside.
3. Run `node preview/test_merchandise.mjs` from the repository root. It checks all 243 entries, the distinct source count, five timestamped links, shape budgets, finite dimensions, placement of shape centres, obstacle bounds and clearance through the first 3.8 metres of each entrance. This test does not assess photographic accuracy or external page availability.
