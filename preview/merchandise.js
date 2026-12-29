// Store-specific observations. Shared category models are visual samples.
// Relative references are public Visit Bayfront venue pages with photographs.
const studies=new Map([
 ["% Arabica",["white","arabica-singapore-marina-bay-sands","White counter with a long shelf of coffee containers above."]],
 ["1855 The Bottle Shop",["wine","1855-the-bottle-shop-marina-bay-sands","Dark cellaring, amber ribs and closely spaced bottles."]],
 ["AHKAH",["ivory","ahkah","Layered fine jewellery is a product reference only. Shop appearance is illustrative."]],
 ["APM Monaco",["navy","apm-monaco-singapore-marina-bay-sands","Deep blue display surrounds, timber and warm illuminated cases."]],
 ["Acne Studios",["white","acne-studios-marina-bay-sands-singapore","Silver-grey shelving and simple garment rails in a bright shop."]],
 ["ActionCity",["play","actioncity-marina-bay-sands","Dark blue trim and a cluster of collectables at the entrance."]],
 ["Aesop",["clay","https://theasylum.com.sg/works/aesop-mbs","Earthen walls with cool stainless steel shelving, sink and counter."]],
 ["Aimer Men",["rose","aimer-men","Pale clothing displays with warm accents at the opening."]],
 ["Amaffi Perfume House",["onyx","amaffi-perfume-house-singapore-boutique","Black lacquer, gold stripes and side-lit perfume cases."]],
 ["Angelina",["ivory","angelina","White pastry counter and a wheeled cart at the entrance."]],
 ["Arc'teryx",["onyx","arcteryx-marina-bay-sands","Dark framing with outdoor apparel on rails."]],
 ["BLOSSOM",["gold","blossom-restaurant","Dark vertical partitions and gold light bands."]],
 ["BOSS",["onyx","boss-store","Black apparel rails with a dark display surround."]],
 ["BR Aesthetics Medical Clinic",["rose","br-aesthetics-medical-clinic-formerly-known-as-kbl-healthcare","Warm reception desk framed by glass."]],
 ["Baby Dior",["mint","baby-dior-marina-bay-sands-store","Pale blue-green framing and children’s clothing in a bright display."]],
 ["Bacha Coffee",["orange","bacha-coffee-fashion-avenue-at-the-shoppes-at-marina-bay-sands","Burnished orange coffee shelving and a checkerboard detail."]],
 ["Balenciaga",["white","balenciaga","Cool grey, linear light strips and broad, open display shelves."]],
 ["Bally",["rose","bally-store","Warm, light-toned walls, seating and pale display tables."]],
 ["Balmain",["gold","balmain","Bright metal forms and dark clothing in an illuminated window."]],
 ["Bao Bao Issey Miyake",["white","bao-bao-issey-miyake","Light shelves and graphic bags against a bright interior."]],
 ["Beanstro",["wine","beanstro","Dark café setting and small tables facing the canal."]],
 ["Bell & Ross",["onyx","bell-ross-boutique-marina-bay-sands","Black watch cases paired with a warm-toned back wall."]],
 ["Berluti",["wine","berluti","Dark cladding and warm brown display lighting."]],
 ["Bimba Y Lola",["ivory","bimba-y-lola","Light shelves and accessories set against an orange accent."]],
 ["Black Tap Craft Burgers & Beer",["onyx","black-tap-craft-burgers-beers","Dark industrial trim with a striped service counter."]],
 ["Blancpain",["orange","blancpain-marina-bay-sands-store","Warm timber behind bright display windows."]],
 ["Bottega Veneta",["sand","bottega-veneta-mbs","Long garment rail, pale timber and vertical rows of bags."]],
 ["Boucheron",["ivory","boucheron-singapore-marina-bay-sands","Pale surfaces with dark frames around the display cases."]],
 ["Bread Street Kitchen by Gordon Ramsay",["gold","https://www.indesignlive.com/projects/bread-street-kitchen-retaining-a-sense-of-place","Dark checks, industrial pendants and mustard yellow seating."]],
 ["BreadTalk",["ivory","breadtalk-472418","Pastry cases in front of arched dark bakery openings."]],
 ["Breguet",["navy","breguet","Blue display niche and warm-toned metal surrounds."]],
 ["Breitling",["onyx","breitling-boutique","Industrial dark grid with contrasting yellow and warm case lights."]],
 ["Brunello Cucinelli",["ivory","brunello-cucinelli","Sand-coloured windows, cream-toned apparel and small framed panels."]],
 ["Buff'd Nail Spa",["mint","the-buffd-nail-spa","Turquoise wall and reception counter."]],
 ["Burberry",["onyx","burberry","Black framing over a bright interior with clothing rails."]],
 ["Burberry Kids",["play","burberry-childrenswear","Blue and purple low seats on a gold rug with wall rails behind."]],
 ["Bvlgari",["gold","bvlgari-singapore-marina-bay-sands","Turquoise window recesses and jewel cases with gold trim."]],
 ["COS",["white","cos","Pale walls and rails of monochrome clothing."]],
 ["CUT by Wolfgang Puck",["onyx","cut-by-wolfgang-puck","Charcoal panels around the steakhouse entrance."]],
 ["Café Nesuto",["rose","cafe-nesuto-marina-bay-sands","Pink wall panels with dark arches and a glass cake counter."]],
 ["Canton Paradise",["sand","canton-paradise-at-mbs","Warm neutral interior with stone-toned framing."]],
 ["Cartier",["gold","cartier-marina-bay-sands","Amber light behind patterned bronze-toned screens."]],
 ["Celine",["silver","celine-marina-bay-sands-singapore","Pale stone, thin dark display shelves and rows of handbags."]],
 ["Chanel",["onyx","chanel","Dark display framing with a contrasting pale interior."]],
 ["Chanel Fragrance & Beauty",["onyx","chanel-fragrance-and-beauty-marina-bay-sands","Black-and-white beauty counters with illuminated product shelves."]],
 ["Chaumet",["navy","chaumet-singapore-marina-bay-sands-boutique","Deep blue and bronze rectilinear panels."]],
 ["Chloé",["ivory","chloe-marina-bay-sands-singapore","Pale display panels with warm light on the bag shelves."]],
 ["Christian Louboutin",["red","christian-louboutin","Red display recesses and warmly lit footwear shelves."]],
 ["Christofle",["silver","christofle-mbs","Pale casework with bright tableware displays."]],
 ["Club21 x PLAY Comme des Garçons",["sand","club21-x-play-comme-des-garcons","Pale timber shelves and clothing under warm spotlights."]],
 ["Dallas Café & Bar",["green","dallas-cafe-bar-mbs","Glazed green frontage, dark outdoor furniture and greenery."]],
 ["Davidoff of Geneva",["wine","davidoff-of-geneva-marina-bay-sands","Deep timber, a central cabinet and a window with horizontal shelves."]],
 ["Delvaux",["red","delvaux-singapore-marina-bay-sands","Red display recesses framed with warm wood and off-white panels."]],
 ["Devialet",["white","devialet","Pale wood shelves and rounded speaker forms in a bright setting."]],
 ["Din Tai Fung",["red","din-tai-fung-marina-bay-sands","Light timber counter with red accents and spherical pendants."]],
 ["Dior",["white","dior-marina-bay-sands","White ribbed and illuminated panels around a bright fashion display.","https://www.youtube.com/watch?v=EattBXhtNz4&t=1742s"]],
 ["Dior Beauty",["white","dior-beauty-marina-bay-sands-boutique","Dark central beauty island, white-lit wall displays and red accents."]],
 ["Dior Men",["white","dior-marina-bay-sands-men","Pale garment display and dark trim framed in luminous white."]],
 ["Dolce&Gabbana",["gold","dolce-gabbana","Gold patterned surrounds and a brightly lit fashion window."]],
 ["Dragon Brand Bird's Nest",["red","dragon-brand-birds-nest","A pale counter with red accents and shelves of packaged goods."]],
 ["ECCO",["navy","ecco-marina-bay-sands","Dark trim and pale timber-toned shoe shelves."]],
 ["Emporio Armani",["silver","emporio-armani","Bright shirt displays with dark trim."]],
 ["Eu Yan Sang",["red","eu-yan-sang","Red accents, warm shelves and rows of boxes."]],
 ["FILA",["navy","fila-marina-bay-sands","White and blue sports displays under parallel light strips."]],
 ["FILA Kids",["white","fila-kids-marina-bay-sands","Children’s clothes and shoes in pale wall cases."]],
 ["FRED",["ivory","fred-marina-bay-sands-boutique","Lit arches and contrasting green jewellery displays."]],
 ["Far East Exchange",["navy","far-east-exchange","Blue and white counter surround beneath a timber-toned header."]],
 ["Fendi",["gold","fendi-singapore-marina-bay-sands","Yellow-lit fashion display and dark framing."]],
 ["Ferragamo",["green","ferragamo","Green and brown bags and pale cream display boxes."]],
 ["Fossil",["sand","fossil-store-mbs","Dark mullions, timber-toned counters and watch displays."]],
 ["Franck Muller",["wine","franck-muller-boutique-at-marina-bay-sands-official-retailer-cortina-watch","Dark timber-coloured panels, warm gold detail and showcases."]],
 ["Gentle Monster",["silver","gentle-monster-marina-bay-sands","Blue-and-white eyewear cabinets and a broad, ribbed fascia.","https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1513s"]],
 ["Givenchy",["onyx","givenchy","Black central mass against bright white veined wall panels."]],
 ["Grand Seiko",["silver","grand-seiko-singapore-marina-bay-sands","Light grey watch cases and cool white lighting."]],
 ["Guardian Health & Beauty",["red","guardian-health-beauty-pharmacy-marina-bay-sands-click-collect","Bright orange-red framing around aisles of packaged goods."]],
 ["Gucci",["green","gucci-marina-bay-sands-flagship","Deep green, stone-toned cladding and warm display light."]],
 ["Gucci Kids",["silver","gucci-kids-marina-bay-sands","Pale stone and brightly coloured children’s clothes."]],
 ["HEYTEA",["sand","heytea-marina-bay-sands","Pale counter and a circular pendant."]],
 ["Homme Plissé Issey Miyake",["white","homme-plisse-issey-miyake","Linear shelving and apparel arranged beneath a white header."]],
 ["Hublot",["sand","https://www.thehourglass.com/story/hublot-marina-bay-sands-reopening-2023","Blond timber, neutral furniture and accents of vivid colour."]],
 ["Hästens",["navy","hastens","Dark blue panels, timber surrounds and a bed in the window."]],
 ["IWC Schaffhausen",["onyx","iwc-schaffhausen-boutique-marina-bay-sands","Black and cream watch bays with strong rectangular lines."]],
 ["Ippudo",["wine","ippudo-marina-bay-sands","Timber slats with warm-toned hanging cloth detailing."]],
 ["Jaeger-LeCoultre",["gold","jaeger-lecoultre","Open metal latticework and warmly lit watch cases."]],
 ["Jasons Deli",["sand","jasons-deli-marina-bay-sands","Pale illuminated shelves, a timber service counter and central displays."]],
 ["Jimmy Choo",["ivory","jimmy-choo","Warm, light footwear shelves and creamy display pedestals."]],
 ["Jo Malone London",["navy","jo-malone-london-the-shoppes-at-marina-bay-sands","Monochrome trim and geometric display treatment."]],
 ["Jumbo Signatures",["onyx","jumbo-signatures","Black walls and gridded white windows."]],
 ["KOMA Singapore",["red","koma-singapore","Orange tunnel-like framing and a canopy dotted with amber bulbs."]],
 ["KWANPEN",["ivory","kwanpen","Pale stone and inset bags against coloured shelf backs."]],
 ["Kate Spade New York",["rose","kate-spade-new-york-marina-bay-sands","Pale walls, brass framing and a brightly coloured bag display."]],
 ["Kenzo",["silver","kenzo-singapore-marina-bay-sands","White walls and dark framing with red accent."]],
 ["Kids21",["play","kids21-marina-bay-sands","Primary colours and geometric graphics framing low clothing rails."]],
 ["LAC Nutrition for Life",["mint","lac-nutrition-for-life","Light product shelving with blue accents."]],
 ["La Mer",["green","la-mer-marina-bay-sands-store","Green and white cosmetics counters, white jars and gold details."]],
 ["Le Labo",["silver","le-labo-the-shoppes-at-marina-bay-sands","Grey industrial finish, metal pendants, central table and perfume bottles."]],
 ["Le Noir",["wine","le-noir-mbs","A dark bar, high-backed seating and an outdoor canopy."]],
 ["Limited Edt",["silver","limited-edt","Bright shoe wall in a dark frame."]],
 ["Loewe",["sand","loewe-marina-bay-sands-store","Warm wood display cabinets with green detail."]],
 ["Longchamp",["green","longchamp","Dark green shelf frames and a timber-toned bag display."]],
 ["Longines",["gold","longines-boutique-marina-bay-sands","Warmly lit window cases and light wall surfaces."]],
 ["Loro Piana",["sand","loro-piana-marina-bay-sands","Tan wood panels with dark rails and warm spotlights."]],
 ["Lululemon",["sand","singapore-marina-bay-sands-lululemon","Pale sportswear shelving with timber and dark rails."]],
 ["Läderach",["onyx","laderach","Dark cases around shallow trays of chocolate."]],
 ["Maison Boulud by Daniel Boulud",["ivory","maison-boulud","Cream-coloured arches surrounding warm restaurant openings."]],
 ["Maje",["sand","maje","Light timber and cream and blue apparel."]],
 ["Manolo Blahnik",["onyx","manolo-blahnik","Black vertical grille, spotlights and shoe pedestals."]],
 ["May Tailor & Laundry",["wine","may-tailor-laundry","Dark wood counter with a pale ring light."]],
 ["Miki House",["red","miki-house","Red accents, child-sized apparel and pale shelving."]],
 ["Mikimoto",["ivory","mikimoto-marina-bay-sands","Pale wall grid and dark jewellery display pedestals."]],
 ["Miu Miu",["mint","miu-miu-singapore-marina-bay-sands","Pale green ribbing and glazed display panels."]],
 ["Moncler",["onyx","moncler-singapore-marina-bay-sands","Dark diamond-padded frontage and brightly lit fashion display.","https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1513s"]],
 ["Monnalisa",["rose","monnalisa","Pink accents around a pale children’s clothing display."]],
 ["Montblanc",["onyx","montblanc","Dark fascia, light wood, a glass display case and black framing."]],
 ["Mott 32",["navy","mott-32-singapore","Dark metal framing, geometric grille and warm highlights."]],
 ["Moynat",["orange","moynat-singapore-marina-bay-sands-store","Warm orange-toned wood, horizontal panels and wall bags."]],
 ["OWNDAYS",["silver","owndays-mbs-premium-concept-store","Light centre island and side shelves of frames with timber accents."]],
 ["Oakley",["onyx","oakley-marina-bay-sands","Dark display surrounds and a brightly coloured eyewear stand."]],
 ["Old Seng Choong",["navy","old-seng-choong-osc-marina-bay-sands-mbs","Turquoise trimmed windows and rows of bakery boxes."]],
 ["Omega",["red","omega","Pale wood watch display with a red accent and darker presentation cases."]],
 ["Orient Crown",["silver","orient-crown-marina-bay-sand","Dark watch-display boxes behind glass with silver trim."]],
 ["PS.Cafe",["navy","pscafe-marina-bay-sands","Dark frames, pale stone and a lit food counter."]],
 ["Pandora",["rose","pandora","Cream and pink jewellery case with white wall cabinets."]],
 ["Panerai",["wine","panerai-boutique","Dark panels with large dial graphics and warm watch cases."]],
 ["Patek Philippe",["gold","patek-philippe-boutique-singapore-marina-bay-sands","Pale walls and black framing around dark watch cases."]],
 ["Pazzion",["onyx","pazzion-marina-bay-sands","Pale shoe shelves behind slim dark display tables."]],
 ["Piaget",["navy","piaget-boutique-marina-bay-sands","Dark blue edge enclosing a warm gold display."]],
 ["Pleats Please Issey Miyake",["white","pleats-please-issey-miyake","Pale backdrop, monochrome lettering and compact rails."]],
 ["Pomellato",["red","pomellato","Deep red surrounds and gold-lit jewellery showcases."]],
 ["Prada",["onyx","prada-singapore-marina-bay-sands","Black panels with gold details around the illuminated windows."]],
 ["Punjab Grill",["navy","punjab-grill","Dark wood and black framed patterned entrance."]],
 ["Qeelin",["red","qeelin-singapore-marina-bay-sands-mbs","Red jewellery display with dark and gold surrounds."]],
 ["RADO",["onyx","rado","Black display windows and warmly lit watch bays."]],
 ["RIMOWA",["silver","rimowa","Pale metal shop surround with a row of upright luggage."]],
 ["Ralph Lauren Children",["wine","ralph-lauren-children","Rust-coloured wooden trim and pale clothing displays."]],
 ["Ralph’s Coffee",["green","ralphs-coffee-marina-bay-sands","Dark green and cream striping by the service counter."]],
 ["Rasapura Masters",["gold","rasapura-masters","Wood-toned service counters and illuminated overhead menu strips.","https://www.youtube.com/watch?v=EattBXhtNz4&t=1161s"]],
 ["Roger Dubuis",["red","roger-dubuis-marina-bay-sands","Wide black-framed cases with red campaign colours."]],
 ["Rolex Boutique Marina Bay",["green","rolex-boutique-the-time-place-marina-bay-sands","Warm wood, pale wall panels and a green watch display."]],
 ["Royal Selangor",["navy","royal-selangor-marina-bay-sands","Dark signage and a bright wall of display objects."]],
 ["SK Gold",["red","sk-gold-the-shoppes-at-marina-bay-sands","Red and gold perimeter graphics around jewellery showcases."]],
 ["SUNS",["play","suns-singapore-mbs-shop","Green and pink accents against bright white."]],
 ["Saint Laurent",["onyx","saint-laurent","Glossy dark window surrounds and monochrome rails."]],
 ["Samsonite Black Label",["silver","samsonite-black-label-marina-bay-sands","Grid of lit luggage bays featuring red, black and pale cases."]],
 ["Sandro",["sand","sandro","Warm beige tones and dark slim clothes rails."]],
 ["Sen of Japan",["mint","sen-of-japan","Frosted, grid-framed windows and an amber-lit panel."]],
 ["Sephora",["onyx","sephora-marina-bay-sands-2hrs-click-collect","Black and white banding with dark cosmetics islands."]],
 ["Shanghai Tang",["white","shanghai-tang","Pale walls framing clothing with bright accents."]],
 ["Silky Miracle",["white","silky-miracle","White display shelves and a bed with green linen."]],
 ["Sincere Haute Horlogerie",["wine","shh-sincere-haute-horlogerie-marina-bay-sands","Deep wood tones and warm watch cases behind dark glazing."]],
 ["Starbucks Reserve",["wine","starbucks-reserve","Warm wood-lined coffee counter and display shelving."]],
 ["Stefano Ricci",["navy","stefano-ricci","Dark edges around three illuminated clothing displays."]],
 ["Stone Island",["silver","stone-island","Minimal bright room inside a dark frame with a vivid garment."]],
 ["Swarovski",["play","swarovski-store-marina-bay-sands","Pink and lime wall niches surrounding bright jewellery cases."]],
 ["Swatch",["red","swatch-marina-bay-sands","Red rectangular cases and a dark surround in the watch window."]],
 ["TAG Heuer",["onyx","tag-heuer","Dark window frames, gold trim and bright watch displays."]],
 ["TUMI",["silver","tumi-marina-bay-sands","Glowing white trim and rows of luggage."]],
 ["TWG Tea Salon & Boutique",["gold","twg-tea-on-the-bay-at-marina-bay-sands","Gold window framing, bright lamps and rows of colourful tea tins."]],
 ["Tasaki",["silver","tasaki","Grey window surround and small illuminated cases."]],
 ["The Digital Gadgets",["mint","the-digital-gadgets-marina-bay-sands","Dense rows of colourful packaged phone accessories."]],
 ["The Whisky Distillery",["wine","the-whisky-distillery-marina-bay-sands","Strong shelf backlighting around rows of bottles and boxes."]],
 ["Thom Browne",["silver","thom-browne","Dark rails and monochrome garments against pale stone."]],
 ["Tiffany & Co.",["mint","tiffany-co","Pale turquoise jewellery feature with bright white window frames."]],
 ["Tim Ho Wan PEAK",["mint","tim-ho-wan-peak","Mint and bronze tones across a segmented service counter."]],
 ["Tissot",["navy","tissot","Dark blue, black and red watch panels."]],
 ["Toast Box",["ivory","toast-box-mbs","Pale counters, small pendant lights and packaged goods."]],
 ["Tod's",["sand","tods","Pale interior with tightly spaced leather goods on shelves."]],
 ["Tory Burch",["gold","tory-burch","Amber patterned panels, warm lighting and clothing at the window."]],
 ["Tudor",["red","tudor-boutique-marina-bay-sands","Dark red ribbing above black watch cases."]],
 ["Vacheron Constantin",["onyx","vacheron-constantin","Black grille framing a warm interior with illuminated cases."]],
 ["Valentino",["ivory","valentino","Pale window treatment with strong dark trim and red clothing detail."]],
 ["Van Cleef & Arpels",["wine","van-cleef-arpels-singapore-marina-bay-sands","Dark surround and fluted wall panels framing jewellery bays."]],
 ["Venchi",["ivory","venchi-singapore-marina-bay-sands","Pale walls and stacked, colourful sweet displays."]],
 ["Versace",["gold","versace","Gold trim around apparel displays and warm spotlights."]],
 ["Watsons",["mint","watsons-marina-bay-sands-pharmacy-gnc-click-collect","Bright shelves carrying colourful packaged cosmetics."]],
 ["Yardbird Southern Table & Bar",["ivory","yardbird-southern-table-and-bar","White framing with wooden beams, side seating and a long bar."]],
 ["Zara",["white","zara","Light mannequins, dark rails and a field of warm spotlights.","https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1320s"]],
 ["Zegna",["silver","zegna","Ribbed grey panels, cream walls and a central feature display."]],
 ["ba&sh",["white","bash-marina-bay-sands-mbs","Linear lights, pale walls and coloured clothing on rails."]],
 ["estiatorio Milos",["sand","estiatorio-milos","Pale timber and draped textures in a warm dining setting."]],
 ["Abel Richard",["sand","https://abelrichard.com/singapore/","A glowing gold-toned circular counter with a single black bag under glass, pale seats and lit wall cases."]],
 ["ActionCity Plus",["play","https://www.marinabaysands.com/shopping/actioncity-plus.html","MBS description only. MBS identifies this as a collaboration pop-up. The example collectables can change."]],
 ["Aimer",["white","https://aimer.com.sg/pages/stores","Pale casework, red lettering across a glass frontage and pale mannequins in the window."]],
 ["Aimer Kids",["white","https://aimer.com/en-international/pages/store-singapore","Rounded corners around a pale storefront, small mannequins and a low centre island."]],
 ["Alo Yoga",["ivory","https://visitbayfront.com/shop/alo-marina-bay-sands","Wide pale entry with potted trees, low timber tables and a lattice behind the mannequins."]],
 ["BOSS Green",["green","https://www.marinabaysands.com/shopping/boss-green.html","MBS description only. Leisure and sportswear inform the garment rails."]],
 ["Baccarat",["red","https://stores.baccarat.com/baccarat-marina-bay-sands-singapore","A crystal chandelier above grey seating and a red rug, with glassware in illuminated wall niches."]],
 ["Bath & Body Works",["navy","https://www.flickr.com/photos/25802865%40N08/52592061982","Blue and white checks above a wide opening, a central product island and illuminated shelves along both walls."]],
 ["Beyond The Vines",["navy","https://beyondthevines.co.id/id/pages/the-btv-stores","Bright blue frontage and carpet, an orange pillar with circular shelves and rows of colourful bags on white panels."]],
 ["Birkenstock",["sand","https://dezignformat.com/portfolio/birkenstock/","Sandal shelves against pale walls, a dark stone counter, mossy rocks and tree trunks."]],
 ["Buccellati",["gold","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-buccellati","Bronze-toned fascia above glass doors with lit jewellery niches to either side."]],
 ["CASETiFY",["rose","https://thesmartlocal.com/read/casetify-studio-marina-bay-sands/","Pink panels curve into rows of phone cases around a white central counter and digital display."]],
 ["CH Carolina Herrera",["silver","https://visitbayfront.com/shop/carolina-herrera","Pale stone frontage with a dark projecting window frame and tall narrow folding doors."]],
 ["Charles & Keith",["silver","https://www.linkedin.com/posts/charles-%26-keith-singapore-pte-ltd_charles-keith-celebrates-our-latest-store-activity-7278248219057209344-y5Ud","Pale concrete tiles, stepped white display plinths, linear ceiling lights and pink benches."]],
 ["Chopard",["gold","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-chopard","Illuminated cream facade, dark-framed windows and a patterned timber floor between inset jewellery cases."]],
 ["Club21",["onyx","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-club21","A black header above glazed doors with intersecting blue, orange and pink diagonal stripes."]],
 ["Clé de Peau Beauté",["navy","https://www.marinabaysands.com/shopping/cle-de-peau-beaute.html","MBS description only. The display represents skincare and cosmetics."]],
 ["Coach",["gold","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-coach","Black frames, glowing amber window grids, a vertical digital panel and a lit handbag display."]],
 ["Creed",["green","https://www.marinabaysands.com/shopping/creed.html","MBS description only. Fragrance bottles and a consultation display reference the perfumery."]],
 ["Crocs",["white","https://www.marinabaysands.com/shopping/crocs.html","MBS description only. Lightweight moulded shoes inform the footwear display."]],
 ["DBS Bank",["red","https://visitbayfront.com/shop/dbs-marina-bay-sands","Red panels and a dark sign above a row of self-service machines beside the glass entry."]],
 ["Diptyque",["navy","https://stores.diptyqueparis.com/en_us/marina-bay-sands-diptyque-marina-bay-sands","Deep blue framing, a terracotta arch of candles and two bright turquoise tables."]],
 ["Dolce&Gabbana Junior",["ivory","https://www.marinabaysands.com/content/dam/singapore/marinabaysands/master/main/home/company-information/media-centre/oct-2015/The-Shoppes-at-Marina-Bay-Sands-expands-luxury-Childrens-Collection.pdf#page=1","Opening description. The 2015 MBS opening release describes pearl-finished walls and lacquered wood frames. The caption and specifications informed this model."]],
 ["Emporio Armani Junior",["mint","https://weilokephotography.com.my/interior/luxury-retailers-showcase/","White clothing rails and mint-lit edges around a blue and green hexagonal carpet."]],
 ["Frette",["sand","https://www.channelnewsasia.com/luxury/obsessions/luxury-bedding-frette-mbs-singapore-2212106","Folded linens on dark shelves beside warm timber flooring and a pale backlit wall."]],
 ["G-SHOCK Casio Premium",["onyx","https://gshock.casio.com/sg/g-news/editorials/2025/new-gshock-mbs-store/","Black rectangular fascia and bright watch cases flanking a slim centre display."]],
 ["Giorgio Armani",["ivory","https://www.tatlerasia.com/style/fashion/armani-marina-bay-opens-at-marina-bay-sands","Pale walls, dark rails and a deep brown carpet in the earlier shared Armani boutique."]],
 ["Golden Goose",["silver","https://www.marinabaysands.com/shopping/golden-goose.html","MBS description only. Footwear shelves represent the Italian label."]],
 ["Graff",["mint","https://www.graff.com/ae-en/storedetail/singapore-marina-bay-sands","Curved sea-green walls, softly lit oval cases and a white ring of ceiling light."]],
 ["Guerlain",["ivory","https://www.inprodec.com/our-projects/guerlain/","White perfume tables, cream seating and a recessed gold-toned display between lit panels."]],
 ["HEC Life+",["ivory","https://www.utusan.com.my/pr-newswire-en/2026/06/hec-group-opens-first-overseas-flagship-store-at-marina-bay-sands-singapore/","Purple lettering on a lit fascia, a dark entrance surround and pale backlit shelves in the opening photograph."]],
 ["Haidilao Hot Pot",["wine","https://mothership.sg/2021/07/haidilao-marina-bay-sands/","Dark fluted entrance with overlapping round signs, timber booths and pendant globes."]],
 ["Hermès",["sand","https://www.hermes.com/sg/en/find-store/singapore/singapore/hermes-singapore-marina-bay-sands-23WZGTIV/","Two stacked shopfronts with warm vertical cladding, large display windows and a red window installation."]],
 ["Imperial Treasure Fine Chinese Cuisine",["gold","https://casambi.com/projects/imperial-treasure-fine-chinese-cuisine/","Amber lighting curves around the ceiling above round dining tables and brown upholstered chairs."]],
 ["Imperial Treasure Fine Teochew Cuisine",["gold","https://www.imperialtreasure.com/restaurant/ImperialTreasureFineTeochewCuisine","In the MBS dining room photograph, a ring of warm light hangs above a round table flanked by timber panels and upholstered chairs."]],
 ["Joyre TCMedi Spa",["sand","https://www.marinabaysands.com/shopping/joyre-tcmedi-spa.html","MBS description only. The reception area represents the spa and beauty services."]],
 ["La Prairie",["silver","https://www.marinabaysands.com/shopping/la-prairie.html","MBS description only. The cosmetics cases represent Swiss skincare."]],
 ["Laopu Gold",["onyx","https://www.ichongqing.info/2025/06/24/chinas-lao-pu-gold-opens-first-overseas-store-in-singapore-targets-southeast-asia","Dark window grids, a patterned black header and a pair of flower stands in the opening view."]],
 ["Leica",["sand","https://leica-camera.com/en-US/leica-stores/leica-store-singapore-marina-bay-sands","Timber display cabinets, black-framed photographs, a tripod and a small red roundel."]],
 ["Livewire by Singapore Pools",["navy","https://www.singaporepools.com.sg/en/services/pages/livewire-marina-bay-sands.html","Low horizontal sign over broad glass panels filled with blue and red light in the night view."]],
 ["Moodytiger",["sand","https://sgmagazine.com/shopping/kids-activewear-brand-moodytiger-roars-into-singapore-with-first-boutique-at-marina-bay-sands/","Pale timber displays with low racks of colourful children’s sportswear and a curved light strip."]],
 ["Natureland Premium",["onyx","https://www.natureland.com.sg/mbs/facilities/","Dark entrance framing, pale reception counter and warm downlighting behind the desk."]],
 ["PUTIEN Reserve",["sand","https://restaurantguru.com/PUTIEN-Marina-Bay-Sands-Singapore","Pale upholstered booths, timber tables and softly lit vertical wall panels."]],
 ["Pedro",["silver","https://www.charleskeithgroup.com/news/pedros-store-opening-in-marina-bay-sands-singapore/","Brushed silver-toned fascia with dark letters, a white opening and recessed shelves."]],
 ["Penhaligon's",["rose","https://robbreport.com.sg/penhaligons-lunas-moon-delights/","Product reference only. The 2024 holiday range sold at MBS included pink gift boxes and paired fragrance bottles."]],
 ["Polo Ralph Lauren",["navy","https://www.marinabaysands.com/shopping/polo-ralph-lauren.html","MBS description only. The display represents classic and casual apparel."]],
 ["Polène",["gold","https://sg.polene-paris.com/blogs/stores/singapour","Reflective arches frame a long view to the timber wall and central display table."]],
 ["Puyi Optical",["gold","https://luxesocietyasia.com/living/puyi-optical-ceo-jeffery-yau-on-the-art-of-finding-the-right-pair-of-glasses/","Bright eyewear cabinets line a long counter with stools and a brass-toned lamp."]],
 ["Ralph Lauren",["wine","https://aluum.com/ralph-lauren-marina-bay-sands-crafting-luxury-with-hook-on-aluminium-ceilings/","Timber-toned ceiling with black spotlights, framed shelves and armchairs on a rug."]],
 ["Rare",["wine","https://www.marinabaysands.com/shopping/rare.html","MBS description only. The boutique represents the Italian clothing label."]],
 ["Ray-Ban",["onyx","https://www.marinabaysands.com/shopping/ray-ban.html","MBS description only. Eyewear displays represent sunglasses and prescription frames."]],
 ["Reborn Healthcare Center",["white","https://reborn-healthcare-center.sg/","White reception counter, pale benches and a curved illuminated ceiling edge."]],
 ["Rene Caovilla",["rose","https://hubstyle.it/en/2026/03/10/rene-caovilla-inaugurates-the-first-boutique-in-singapore/","Gold-edged display recesses, blush seats and shoes on illuminated shelves."]],
 ["Roberta's Pizza",["red","https://cnalifestyle.channelnewsasia.com/8days/first-look-wood-fired-pizzas-20-famed-us-pizzeria-robertas-first-spore-outlet-493106","Red pizza oven beside a red and yellow neon sign."]],
 ["Roger Vivier",["white","https://www.tatlerasia.com/style/fashion/roger-vivier-styling-workshop-2026","White wall shelves with bright bags and heels, pale seating and a round rug."]],
 ["Sam Edelman",["green","https://nylon.com.sg/renowned-footwear-brand-sam-edelman-is-now-open-in-singapore-with-its-first-pop-up-at-marina-bay-sands/","The 2024 pop-up paired a black shopfront with a wood floor, pale shoe shelves and green seating."]],
 ["Spectacle Hut Boutique",["onyx","https://visitbayfront.com/shop/spectacle-hut-marina-bay-sands","Black fascia with bright lettering above pale eyewear shelves and portrait displays."]],
 ["The Oaks Cellars",["wine","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-the-oaks-cellars","Warm timber shelving holds dense rows of bottles on angled wine racks."]],
 ["Tom Ford Beauty",["onyx","https://www.marinabaysands.com/shopping/tom-ford-beauty.html","MBS description only. The counters represent the beauty collection."]],
 ["VS Revive Salon Sanctuary",["ivory","https://www.vintagestudio.com.sg/about-2","Pale salon entrance, dark chairs and warm lighting around a rounded mirror."]],
 ["Waku Ghin by Tetsuya Wakuda",["wine","https://www.channelnewsasia.com/luxury/experiences/waku-ghin-reopening-marina-bay-sands-japanese-food-singapore-1923431","Long timber bar and red chairs beneath a dark ceiling with illuminated squares."]],
 ["Zenith",["onyx","https://www.montres-de-luxe.com/Zenith-ouverture-d-une-boutique-a-Singapour-au-coeur-de-Marina-Bay-Sands_a9783.html","The opening display had a dark fascia, illuminated white lettering and a backlit watch poster."]],
 ["adidas",["silver","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-adidas","An earlier Shoppes location at B2-45 had a grey facade, bright linear ceiling lights and sportswear rails. B2-96 remains unverified."]],
]);

// Wall, joinery, hero colour and metal.
const palettes={
 white:[0xe6e4dc,0xcac7c1,0x34383d,0xb6bbba],
 ivory:[0xebe1ca,0xcfb393,0x946d4e,0xc99957],
 gold:[0xe6cc95,0x603a21,0xb48237,0xd1a452],
 orange:[0xb46529,0x622b1e,0xe9841c,0xdda259],
 silver:[0xc6c4bc,0x5a5f65,0x272b33,0xcfcfca],
 navy:[0xc4bdab,0x202741,0x2e4c85,0xbc9156],
 green:[0xd7cdb0,0x3e4f40,0x15543e,0xb79357],
 mint:[0xe3dfce,0x8ab4b4,0x19969a,0xdac492],
 wine:[0x83533b,0x38211b,0x793f2b,0xc9975f],
 red:[0xddcab4,0x3b2927,0xb12021,0xc49c61],
 onyx:[0x655f58,0x231f20,0x393533,0xad905b],
 play:[0xf5d0bd,0x685d81,0xdc5069,0xd6af76],
 rose:[0xe5beb0,0x9c7873,0xae6361,0xd1a256],
 sand:[0xdfc8a5,0xaa805a,0x775540,0xb49a76],
 clay:[0xaf6d50,0x85492f,0xb56947,0xafb2b2]
};
export function evidence(item){
 const study=studies.get(item.name);
 if(!study)return null;
 const [,ref,note,video]=study;
 const kind=/description only|Opening description/.test(note)?'text':/product reference only/i.test(note)?'product':'photo';
 return {kind,url:ref.startsWith('https://')?ref:'https://visitbayfront.com/shop/'+ref,note,video}
}
function seedOf(name){
 let i=13;
 for(const c of name)i=(i*137+c.codePointAt(0))>>>0;
 return i
}
function finish(item){
 const palette=studies.get(item.name)?.[0]||['sand','ivory','white','silver','navy','green','onyx','rose'][seedOf(item.name)%8];
 return palettes[palette]
}
export function fascia(item){
 // Retain contrast behind colour enamel and the dark, raised Dior letters.
 if(item.name==='Diptyque')return {base:'#052338',tint:'#fff6e3'};
 if(item.name==='Laopu Gold')return {base:'#1e1817',tint:'#fff6e3'};
 if(['DBS Bank','Tissot','Swatch','Kenzo','Ray-Ban','Coach','Dior','Dior Beauty','Dior Men'].includes(item.name))
   return {base:'#f5f3ee',tint:'#161515'};
 const [a,b]=finish(item);
 const light=b>0x808080;
 return {base:'#'+(light?a:b).toString(16).padStart(6,'0'),tint:light?'#292727':'#fff1d4'}
}

export function productFamily({name:n,category:c}){
 if(/Buff'd|Healthcare|Revive|TCMedi|Natureland/.test(n))return 'salon';
 if(/TEA|Coffee|Tea Salon|Starbucks|Arabica|Beanstro|PS.Cafe|Toast Box|Angelina|Nesuto/.test(n))return 'coffee';
 if(/Jasons|Nutrition|Dragon Brand|Watsons|Guardian|HEC Life|Eu Yan Sang/.test(n))return 'boxes';
 if(/Läderach|Old Seng|BreadTalk|Venchi/.test(n))return 'bakery';
 if(/Gentle Monster|OWNDAYS|Spectacle|Oakley|Ray-Ban|Optical/.test(n))return 'frames';
 if(/Ferragamo|Kate Spade|Chloé|Celine/.test(n))return 'bags';
 if(/RIMOWA|TUMI|Samsonite/.test(n))return 'luggage';
 if(/Blahnik|Pazzion|Edelman|Louboutin|Golden Goose|ECCO|Birkenstock|Crocs|Rene Caovilla|Limited Edt|Vivier|Jimmy Choo|Pedro|Charles & Keith/.test(n))return 'shoes';
 if(/Bottle Shop|Cellars|Whisky/.test(n))return 'wine';
 if(/Frette|Hästens|Silky Miracle/.test(n))return 'linen';
 if(/Bell & Ross|Blancpain|Breguet|Breitling|Casio|Fossil|Franck|Seiko|Hublot|IWC|Jaeger|Longines|Omega|Panerai|Patek|RADO|Roger|Rolex|Sincere|Swatch|TAG|Tissot|Tudor|Vacheron|Zenith|Orient Crown/.test(n))return 'watch';
 if(n==='CASETiFY')return 'phones';
 if(/ActionCity/.test(n))return 'toys';
 if(/Montblanc|Davidoff/.test(n))return 'boxes';
 if(n==='Leica')return 'cameras';
 if(n==='Devialet')return 'speakers';
 if(n==='May Tailor & Laundry')return 'apparel';
 return ({Dining:'dining','Gifts & home':'home','Beauty & wellness':'beauty',Children:'children',Accessories:'bags',Fashion:'apparel',Sports:'sports',Electronics:'phones',Services:'counter','Watches & jewellery':'jewels'})[c]
}

const paper=0xf7f2e6,dark=0x1a1719,amber=0x743b1b,brass=0xd5af6b;
export function furnish(item,kit){
 const {b,p,o,r,block,shade,glow}=kit,{name}=item;
 const [wall,wood,hero,trim]=finish(item),seed=seedOf(name),type=productFamily(item);
 const chrome='metal',stone='stone',grain='timber',glass='glass';
 const swatches=/^(COS|Saint Laurent|Thom Browne)$/.test(name)?[0x292728,0xc6c6c6,0x353839,paper]:
   /^(Sephora|Chanel Fragrance & Beauty|Dior Beauty)$/.test(name)?[0x983426,dark,0xd1a693,paper]:
   [hero,0x323039,wall,0xd7aa79,0x7e3c32,0x253854,wood,paper];
 const hue=i=>swatches[(seed+i)%swatches.length];
 const side=seed%2?1:-1;
 const stand=(x,z,w,d,h,c=wood)=>{
   b(x,h*.51,z,w,h*.98,d,c,grain);
   b(x,.045,z,w+.02,.09,d+.02,trim,chrome);
   b(x,h,z,w+.045,.055,d+.045,paper,stone);
   shade(x,0,z,w+.66,d+.73);block(x,0,z,w,d,h+.6)
 };
 function pendant(x,y,z,tint=paper){
   p(x,(4.55+y)/2,z,.023,4.55-y,.023,trim,chrome);
   if(name==='Din Tai Fung')o(x,y,z,.291,.291,.291,0xffdeb3,'lit');
   else{p(x,y,z,.27,.17,.27,trim,chrome);p(x,y-.087,z,.244,.048,.244,tint,'lit')}
 }
 function flat(x,y,z,w,h,c){b(x,y,z,.06,h,w,c)}
 function ribs(z,w,n){
   for(let k=0;k<n;k++)b(6.526,2.21,z-w/2+(k+.5)*w/n,.083,4.13,.055,trim,chrome)
 }
 function arch(x,z,width,height){
   for(const s of [-1,1])b(x,height/2,z+s*width*.5,.13,height,.083,trim,chrome);
   for(let j=0;j<12;j++){
     const a=(j+.5)*Math.PI/12;
     b(x,height+width*.5*Math.sin(a),z+width*.5*Math.cos(a),.129,.086,width*.134,trim,chrome,0,0,-Math.PI/2-a)
   }
 }
 function chair(x,z,sgn,c){
   r(x,.45,z,.57,.146,.55,c);
   b(x,.715,z+sgn*.26,.57,.585,.087,c);
   for(const u of [-1,1])for(const v of [-1,1])b(x+u*.229,.20,z+v*.181,.047,.425,.047,wood,grain,0,u*.083)
 }
 function stool(x,z,c){
   p(x,.045,z,.412,.085,.412,trim,chrome);p(x,.335,z,.08,.6,.08,trim,chrome);
   p(x,.68,z,.48,.158,.48,c);block(x,0,z,.48,.48,.8)
 }
 // The local street wall is supplied by the gallery. An inner lining gives
 // each business its own material vocabulary while leaving the door clear.
 b(6.708,2.24,0,.106,4.48,9.62,wall,stone);
 b(6.555,.143,0,.159,.284,9.52,wood,grain);
 for(const s of [-1,1]){
   b(3.49,2.28,s*4.769,6.59,4.55,.098,wall,stone);
   b(3.49,.12,s*4.683,6.59,.234,.086,trim,chrome);
   glow(3.49,4.279,s*4.645,6.59,.108);
   b(3.49,4.361,s*4.67,6.59,.154,.131,wood,grain);
   for(let i=0;i<3;i++){
     const x=1.21+2.169*i;
     b(x,2.184,s*4.694,1.968,3.392,.06,i===1?hero:wood,grain);
     b(x,2.184,s*4.66,1.82,3.245,.064,i===1?wall:hero,stone);
   }
 }
 glow(6.41,4.22,0,.184,9.41);
 const ceiling=name==='Zara'?7:3;
 for(let i=0;i<ceiling;i++)for(const z of [-3,0,3]){
   p(1+i*5/ceiling,4.536,z,.133,.071,.133,trim,chrome);
   p(1+i*5/ceiling,4.495,z,.087,.02,.087,paper,'lit')
 }
 function glassCase(x,y,z,w,d){
   b(x,y+.215,z,w,.421,d,0xd0edfe,glass);
   for(const u of [-1,1])for(const s of [-1,1])b(x+u*w*.5,y+.217,z+s*d*.5,.018,.432,.018,trim,chrome);
   for(const u of [-1,1])b(x+u*w*.5,y+.426,z,.023,.027,d,trim,chrome)
 }
 function bottle(x,y,z,k,style=type){
   const wine=style==='wine',h=wine?.232:.129+.017*(k%3),c=wine?[0x232727,0x3e1e18,0x494727][k%3]:/Aesop|Le Labo/.test(name)?amber:hue(k);
   p(x,y+h/2,z,.102,h,.102,c);
   p(x,y+h*.52,z,.105,h*.47,.105,paper);
   p(x,y+h+(wine?.052:.024),z,.051,wine?.114:.061,.051,wine?0x631d1a:dark,chrome);
   if(!wine)b(x-.012,y+h+.071,z,.085,.018,.031,dark)
 }
 function bag(x,y,z,k){
   const c=hue(k);
   b(x,y+.151,z,.19,.288,.415,c);
   b(x-.105,y+.206,z,.023,.133,.409,c);
   b(x-.12,y+.164,z,.017,.057,.071,trim,chrome);
   for(const s of [-1,1])b(x,y+.363,z+s*.088,.024,.171,.029,c);
   b(x,y+.445,z,.026,.023,.198,c)
 }
 function face(x,y,z,k){
   p(x,y,z,.112,.032,.112,trim,chrome,0,Math.PI/2);
   p(x-.018,y,z,.094,.018,.094,hue(k),chrome,0,Math.PI/2);
   b(x-.03,y+.018,z+.01,.008,.048,.007,paper,'silk',0,0,.43);
   b(x-.03,y-.008,z-.012,.008,.041,.006,brass,'silk',0,0,1.9);
   b(x+.022,y,z,.043,.223,.068,wood)
 }
 function show(x,y,z,k,kind=type){
   const c=hue(k),v=k%2?trim:dark;
   switch(kind){
     case 'frames':
       for(const s of [-1,1]){
         o(x,y+.074,z+s*.059,.019,.083,.103,v,chrome);
         o(x-.006,y+.074,z+s*.059,.013,.068,.089,0x384153);
         b(x+.086,y+.099,z+s*.104,.18,.015,.013,v,chrome)
       }
       b(x,y+.083,z,.012,.012,.041,v);break;
     case 'luggage':
       (x>6?b:r)(x,y+.436,z,.31,.697,.489,c,chrome);
       for(const s of [-1,1]){o(x,y+.047,z+s*.187,.095,.098,.095,dark);p(x,y+.844,z+s*.087,.025,.147,.025,trim,chrome)}
       b(x,y+.928,z,.056,.039,.225,dark);
       for(let i=-2;i<=2;i++)b(x-.157,y+.44,z+i*.071,.013,.507,.016,trim,chrome);
       break;
     case 'shoes':case 'sports':
       o(x,y+.077,z,.149,.111,.368,c);
       o(x,y+.123,z+.083,.148,.167,.199,c);
       o(x,y+.036,z,.154,.05,.385,paper);o(x,y+.191,z+.091,.082,.038,.092,dark);
       for(let j=0;j<3;j++)b(x,y+.143+j*.013,z-.073+.024*j,.137,.01,.01,paper);
       break;
     case 'watch':
       b(x,y+.012,z,.19,.022,.247,dark);
       b(x+.06,y+.123,z,.038,.205,.129,wall);face(x+.014,y+.126,z,k);break;
     case 'jewels':
       o(x+.026,y+.174,z,.166,.283,.271,k%2?paper:dark);
       for(const s of [-1,1])b(x-.055,y+.213,z+s*.052,.013,.171,.012,brass,chrome,0,0,-s*.62);
       o(x-.072,y+.132,z,.037,.073,.052,k%2?0x3a9b96:brass,chrome);
       break;
     case 'phones':
       b(x,y+.122,z,.046,.244,.124,dark);flat(x-.013,y+.13,z,.111,.191,c);
       flat(x-.022,y+.181,z,.101,.061,trim);break;
     case 'cameras':
       b(x,y+.093,z,.116,.164,.268,dark);
       p(x-.077,y+.091,z,.142,.137,.142,0x3e4242,chrome,0,Math.PI/2);
       p(x-.15,y+.091,z,.111,.012,.111,0x152b39,chrome,0,Math.PI/2);
       b(x,y+.19,z+.059,.078,.042,.083,dark);break;
     case 'speakers':
       o(x,y+.17,z,.367,.336,.44,paper);
       o(x-.046,y+.172,z-.148,.247,.255,.24,trim,chrome);
       o(x-.156,y+.172,z,.088,.155,.155,0x595358);break;
     case 'toys':
       o(x,y+.275,z,.187,.197,.223,c);
       b(x,y+.113,z,.138,.22,.141,hue(k+2));
       for(const s of [-1,1])o(x-.093,y+.284,z+s*.038,.024,.036,.031,dark);break;
     case 'home':
       p(x,y+.026,z,.251,.048,.251,paper);
       p(x,y+.103,z,.154,.134,.154,v,chrome);o(x,y+.18,z,.159,.044,.159,trim,chrome);break;
     case 'bakery':
       p(x,y+.016,z,.211,.022,.211,paper);o(x,y+.072,z,.178,.106,.157,0xb97439);
       o(x,y+.134,z,.043,.037,.041,0x8e2423);break;
     case 'wine':case 'beauty':bottle(x,y,z,k);break;
     case 'boxes':b(x,y+.136,z,.176,.258,.2,c);flat(x-.081,y+.143,z,.19,.092,paper);break;
     default:bag(x,y,z,k)
   }
 }
 function shelf(z,w,h,count,k,kind=type){
   b(6.327,h,z,.601,.052,w,wood,grain);
   b(6.034,h-.019,z,.018,.031,w,trim,chrome);
   glow(6.108,h-.035,z,.079,w*.97);
   for(let i=0;i<count;i++)show(6.265,h+.027,z+w*((i+.5)/count-.5),k+i,kind)
 }
 function table(x,z,c){
   p(x,.041,z,.482,.08,.482,trim,chrome);p(x,.413,z,.111,.766,.111,trim,chrome);
   p(x,.773,z,.929,.065,.929,paper,stone);
   for(const s of [-1,1]){
     chair(x,z+s*.735,s,c);
     p(x,.817,z+s*.254,.259,.021,.259,paper);
     p(x+.236,.894,z+s*.178,.084,.178,.084,0xabcaca,glass);
     b(x-.176,.821,z+s*.246,.026,.014,.235,trim,chrome)
   }
   block(x,0,z,.926,2.063,1.05);shade(x,0,z,1.77,2.67);pendant(x,2.73,z)
 }
 function model(x,z,k){
   const m=type==='children'?.715:1,c=hue(k);
   p(x,.033,z,.66,.065,.66,trim,chrome);shade(x,0,z,1,1);block(x,0,z,.66,.66,2);
   for(const s of [-1,1]){
     p(x,.52*m,z+s*.104*m,.136*m,.925*m,.136*m,hue(k+2),'silk',0,0,-s*.044);
     o(x-.042,.106,z+s*.121*m,.253*m,.114,.131*m,dark);
     o(x,1.196*m,z+s*.267*m,.126*m,.659*m,.131*m,c,'silk',0,0,-s*.157);
     o(x,.855*m,z+s*.311*m,.089*m,.162*m,.077*m,paper)
   }
   r(x,1.212*m,z,.261*m,.604*m,.443*m,c);
   b(x,1.003*m,z,.269*m,.056*m,.451*m,hue(k+3));
   for(const s of [-1,1])b(x-.129*m,1.432*m,z+s*.048*m,.022*m,.211*m,.047*m,hue(k+1),'silk',0,0,-s*.448);
   b(x-.14*m,1.009*m,z,.019*m,.038*m,.072*m,trim,chrome);
   p(x,1.547*m,z,.117*m,.147*m,.117*m,paper);
   o(x,1.704*m,z,.234*m,.301*m,.215*m,paper)
 }
 function rail(z,k){
   const m=type==='children'?.73:1,h=2.13*m;
   for(const s of [-1,1])b(6.19,h/2,z+1.535*s,.033,h,.033,trim,chrome);
   b(6.19,h,z,.045,.045,3.13,name==='Zara'?dark:trim,chrome);
   for(let i=0;i<8;i++){
     const t=z+(i-3.5)*.359,c=hue(k+Math.floor(i/2)),l=(i<4?.83:1.21)*m;
     p(6.19,h-.077,t,.019,.189,.019,trim,chrome);
     b(6.19,h-.16-l*.5,t,.415*m,l,.12,c,'silk',.32);
     for(const s of [-1,1])b(6.19+s*.234*m,h-.17-.303*m,t-s*.077,.118*m,.669*m,.134,c,'silk',.32,s*.158)
   }
   b(6.288,h+.29,z,.657,.053,3.372,wood,grain);glow(6.078,h+.251,z,.094,3.29)
 }
 block(6.373,0,0,.842,9.528,4.56);
 const dining=['dining','bakery','coffee'].includes(type),luxury=type==='watch'||type==='jewels';
 // Side niches are shallow enough to stay behind the furniture.
 for(const s of [-1,1]){
   const x=3.379,z=4.477*s;
   for(let i=0;i<3;i++)glow(1.21+i*2.169,3.776,4.601*s,1.762,.073);
   if(type==='beauty')continue;
   if(dining){
     for(const dx of [-.632,0,.632]){
       b(x+dx,2.186,z,.023,1.089,.023,trim,chrome);
       o(x+dx,2.73,z,.233,.256,.233,0xffd8a0,'lit');
       o(x+dx,1.639,z,.233,.256,.233,0xffd8a0,'lit')
     }
   }else if(['apparel','sports','children'].includes(type)){
     b(x,2.392,z,1.75,.044,.052,trim,chrome);
     for(let i=-2;i<=2;i++){
       const xx=x+i*.335,h=(type==='children'?.6:.867)+.073*i;
       b(xx,2.308,z,.024,.182,.023,trim,chrome);
       b(xx,2.228-h*.5,z,.114,h,.311,hue(4+i+s),'silk',.35);
       b(xx+.03,1.934,z-s*.133,.116,.585,.121,hue(4+i+s),'silk',.35,0,s*.112)
     }
   }else{
     const rows=['watch','shoes','wine'].includes(type)?1:2;
     for(let j=0;j<rows;j++){
       const h=1.223+j*.823;
       b(x,h,z,1.785,.055,.376,wood,grain);glow(x,h-.039,z-s*.134,1.739,.056);
       if(type==='wine')for(let i=-2;i<=2;i++)bottle(x+i*.291,h+.029,z,i+3);
       else if(type==='shoes')for(const t of [-1,1]){
         o(x+t*.411,h+.132,z,.384,.149,.156,hue(t+3));o(x+t*.411,h+.064,z,.393,.059,.159,paper)
       }
       else if(type==='bags')for(const t of [-1,1])bag(x+t*.418,h+.031,z,t+3);
       else if(luxury){
         for(const t of [-1,1]){
           const a=x+.424*t;
           b(a,h+.242,z,.287,.431,.139,wood);
           p(a,h+.251,z-s*.075,.173,.033,.173,trim,chrome,0,0,Math.PI/2);
           p(a,h+.251,z-s*.098,.136,.024,.136,hue(2+t),chrome,0,0,Math.PI/2)
         }
       }else if(type==='linen')for(let i=0;i<5;i++)b(x,h+.07+i*.091,z,1.385,.084,.346,hue(i));
       else for(let i=-2;i<=2;i++)b(x+i*.306,h+.214,z,.214,.369,.21,hue(i+j+2))
     }
   }
 }
 if(name==='Diptyque')arch(6.088,0,2.61,2.49);
 if(name==='Polène')for(const s of [-1,1])arch(6.032,2.331*s,3.08,2.24);
 if(name==='DBS Bank')for(const z of [-3,0,3]){
   flat(6.01,1.5,z,1.51,2.996,0xb4252f);
   flat(5.92,1.51,z,.84,.648,dark);flat(5.86,1.513,z,.74,.527,0x87adba);
   b(5.72,1.119,z,.528,.06,.93,trim,chrome)
 }
 if(name==='Baccarat'){
   for(let i=-5;i<=5;i++){
     const h=.65+.63*Math.cos(i*.291);
     p(3.217,4.45-h/2,i*.147,.094,h,.094,i%2?trim:paper,i%2?chrome:'lit')
   }
 }
 if(name==="Roberta's Pizza"){
   o(6.217,1.74,-1.95,1.097,1.777,2.263,0xbd251c);o(5.71,1.643,-1.95,.107,.796,1.43,dark)
 }
 if(dining){
   const bar=name==='Rasapura Masters',bakery=type==='bakery',tea=name.startsWith('TWG'),beans=name==='Bacha Coffee';
   const bread=name.startsWith('Bread Street');
   if(bread||beans)for(let i=0;i<6;i++)for(let j=-2;j<2;j++)
     b(.468+i*.61,.011,j*.606+.303,.608,.018,.604,(i+j)%2?paper:dark,stone);
   if(name==='KOMA Singapore')for(const x of [1.13,2.5,3.87]){
     for(const s of [-1,1]){
       b(x,1.754,s*1.432,.172,3.51,.17,0xc95623);
       block(x,0,s*1.432,.17,.17,3.51)
     }
     b(x,3.59,0,.21,.219,3.8,0xbb4121);o(x,3.381,0,.213,.209,.213,0xffbd62,'lit')
   }
   if(/Sen of Japan|Jumbo Signatures|Mott 32/.test(name)){
     for(let i=-5;i<=5;i++)b(6.453,2.582,i*.865,.056,3,.045,wood);
     for(let i=0;i<6;i++)b(6.45,1.2+i*.56,0,.055,.049,9.27,wood)
   }
   if(/Maison Boulud|Angelina|BreadTalk|Café Nesuto/.test(name))for(const z of [-3,0,3])arch(6.518,z,2.72,2.69);
   stand(5.273,0,.989,8.27,1.036);
   if(/Black Tap|Ralph’s Coffee|Tim Ho Wan/.test(name)){
     for(let i=-10;i<=10;i++)b(4.771,.501,i*.381,.053,.823,.163,name==='Ralph’s Coffee'?paper:trim)
   }
   if(bar){
     for(let i=-2;i<=2;i++){
       flat(5.063,2.984,i*1.653,1.589,.797,dark);
       for(let j=0;j<5;j++)flat(5.019,3.227-j*.132,i*1.653-.176,1-j*.13,.036,paper);
       for(let j=0;j<5;j++)o(4.986,3.437,i*1.653+(j-2)*.314,.071,.071,.071,0xffc674,'lit')
     }
   }else if(tea||beans){
     for(let j=0;j<4;j++){
       const h=1.248+j*.539;
       b(6.384,h,0,.47,.056,8.633,wood,grain);glow(6.168,h-.041,0,.066,8.52);
       for(let i=0;i<14;i++){
         const z=(i-6.5)*.602,c=tea?hue(i+j):hero;
         if(tea)p(6.31,h+.218,z,.292,.379,.292,c);
         else b(6.31,h+.218,z,.269,.379,.261,c);
         p(6.31,h+.416,z,.294,.038,.294,trim,chrome)
       }
     }
   }else for(let i=0;i<2;i++)shelf(0,8.37,1.368+i*.687,10,i,bakery||type==='coffee'?'boxes':'wine');
   if(bakery||type==='coffee'){
     glassCase(5.261,1.066,0,.968,3.64);
     if(name==='Angelina')for(const s of [-1,1])p(4.742,.389,s*2.878,.654,.082,.654,trim,chrome,0,Math.PI/2);
     for(let i=-4;i<=4;i++)show(5.12,1.067,i*.397,i+4,/Läderach|Venchi|Old Seng/.test(name)?'boxes':'bakery')
   }else for(let i=-2;i<=2;i++)show(5.193,1.071,i*1.541,i+2,'home');
   for(const s of [-1,1]){
     table(1.758,s*2.884,bread?0xd8a325:hero);
     if(!beans&&!tea&&!bar)table(3.623,s*2.884,bread?0xd8a325:wood)
   }
   return
 }
 if(['apparel','sports','children'].includes(type)){
   rail(-2.568,1);rail(2.568,5);
   flat(6.59,2.23,0,1.892,3.94,wood);
   if(name==='Bottega Veneta'){
     for(let j=0;j<4;j++)shelf(0,1.869,.761+.623*j,2,j,'bags')
   }else if(name==='Moncler'){
     for(let i=0;i<6;i++)for(const u of [-1,1])for(const s of [-1,1])
       b(6.539,.64+i*.555,s*.426,.041,.034,1.014,0x524f51,'silk',0,0,u*.562)
   }else if(name==='Dior'){
     for(const s of [-1,1]){
       b(6.589,2.319,s*2.646,.067,3.846,3.181,paper,'lit');ribs(2.646*s,3.181,18)
     }
   }else if(seed%3===2)arch(6.502,0,1.71,3.21);
   else ribs(0,1.84,13);
   if(name!=='Bottega Veneta')model(5.77,0,2);
   if(/FILA|ba&sh/.test(name))for(const s of [-1,1])glow(3.23,4.497,s*1.736,5.584,.085);
   if(name==='Burberry Kids')b(3.521,.022,side*2.661,2.094,.009,2.318,0xd5ad61);
   if(name==='Zegna'||name==='Miu Miu')for(const s of [-1,1])ribs(2.687*s,3.269,21);
   model(1.087,side*2.558,3);
   if(name==='Zara'||seed%2)model(1.31,side*3.43,4);
   stand(2.486,-side*2.81,1.693,1.748,.855);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const x=2.05+i*.807,z=-side*2.81+(j-.5)*.799;
     if(type==='sports'||name==='FILA Kids')show(x,.883,z,i+j,'shoes');
     else if(j===0&&type!=='children'&&i===0)bag(x,.883,z,1);
     else for(let k=0;k<5;k++)b(x,.916+k*.065,z,.423,.062,.528,hue(k+j))
   }
   for(const s of [-1,1])pendant(2.435,3.04+s*.157,-side*(2.81+s*.51));
   if(type==='children')for(let i=0;i<2;i++)stool(3.463,side*(2.21+i*.91),name==='Burberry Kids'?0x2152b9:hue(i));
   return
 }
 if(type==='linen'){
   for(const s of [-1,1]){
     const z=s*2.787;
     stand(4.523,z,2.197,2.31,.36);
     r(4.523,.538,z,2.265,.321,2.337,paper);
     r(5.681,.933,z,.172,1.618,2.432,hero);
     r(4.178,.697,z,1.596,.216,2.377,wall);
     b(3.904,.821,z,.658,.069,2.401,name==='Silky Miracle'?0x4f8065:hero);
     for(const t of [-1,1])r(5.208,.819,z+t*.542,.574,.328,1.026,paper);
     for(let i=-7;i<=7;i++)b(3.904,.857,z+i*.152,.658,.013,.017,trim);
     pendant(5.247,2.42,z);arch(6.493,z,2.876,2.8);
     stand(1.605,z,1.33,1.41,.72);
     for(let i=0;i<6;i++)b(1.608,.795+i*.101,z,1,.097,1.198,hue(i))
   }
   return
 }
 if(type==='salon'||type==='counter'){
   stand(4.873,0,1.013,7.856,1.028);ribs(0,9.285,36);
   for(const z of [-2.53,0,2.53]){
     flat(6.443,2.191,z,1.799,2.87,trim);flat(6.404,2.191,z,1.674,2.752,0xe0e0d9);
     if(type==='salon')for(let j=-2;j<=2;j++)bottle(4.814,1.063,z+j*.223,j+2);
     else{
       p(4.871,1.21,z,.064,.293,.064,trim,chrome);flat(4.841,1.435,z,.752,.441,dark);flat(4.799,1.435,z,.691,.39,hero)
     }
     if(z!==0)stool(3.684,z,hero);pendant(4.664,2.827,z)
   }
   for(const s of [-1,1]){
     r(1.704,.43,s*3.266,1.528,.746,1.001,wood);b(1.704,.851,s*3.714,1.528,.719,.195,wood);
     shade(1.704,0,s*3.281,2.12,1.674);block(1.704,0,s*3.285,1.528,1.04,1.257)
   }
   return
 }
 const tall=type==='luggage',compact=['beauty','boxes','wine'].includes(type);
 if(luxury){
   for(const s of [-1,1]){
     const z=2.815*s;
     if(name==='Hublot')flat(6.592,2.08,z,3.328,3.758,s>0?0x155e88:0xbc5130);
     else if(/Bvlgari|FRED|Swarovski|Breitling/.test(name)){
       const c=name==='Bvlgari'?0x2eb8ad:name==='FRED'?0x2b7747:name==='Breitling'?0xfcbd25:s>0?0xadcb41:0xf598cb;
       flat(6.585,2.118,z,3.26,3.46,c);arch(6.49,z,3.04,2.363)
     }
     else if(seed%3&&name!=='Van Cleef & Arpels')arch(6.497,z,3.273,2.356);
     else ribs(z,3.39,19);
     for(let j=0;j<2;j++)shelf(z,3.23,1.208+j*.739,3,j+1)
   }
   if(type==='watch'){
     for(const [x,d,c] of [[6.47,1.777,trim],[6.421,1.662,hero]])p(x,2.482,0,d,.068,d,c,chrome,0,Math.PI/2);
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6;
       b(6.372,2.482+.714*Math.cos(a),.714*Math.sin(a),.03,.142,.043,paper,'silk',0,0,a)
     }
     b(6.36,2.723,.131,.021,.63,.042,paper,'silk',0,0,.497);
     b(6.36,2.634,-.187,.021,.557,.046,paper,'silk',0,0,-.889)
   }else ribs(0,1.752,11)
 }else{
   const rows=tall?2:3,n=compact?9:6;
   if(/Sephora|Chanel Fragrance/.test(name)){
     for(let i=0;i<11;i++)flat(6.593,.349+i*.359,0,9.44,.36,i%2?paper:dark)
   }
   if(/Christian Louboutin|Delvaux|La Mer/.test(name))for(const z of [-2.97,0,2.97])flat(6.59,1.734,z,2.631,3.014,hero);
   if(name==='Dior Beauty'||name==='Aesop')for(let i=0;i<3;i++)b(6.572,.903+i*.759,0,.071,.593,8.901,name==='Aesop'?0xbabab9:paper,name==='Aesop'?chrome:'lit');
   if(name==='1855 The Bottle Shop'||name==='Manolo Blahnik')ribs(0,9.13,36);
   for(const z of [-4.449,-1.483,1.483,4.449])b(6.332,1.726,z,.51,3.45,.047,trim,chrome);
   for(let j=0;j<rows;j++)shelf(0,8.826,(tall?.24:.773)+j*(tall?1.373:.745),n,j*3)
 }
 const casework=luxury||type==='frames'||/Montblanc|Davidoff/.test(name);
 for(const s of [-1,1]){
   const x=s===side?1.811:3.811,z=s*2.736,w=type==='frames'?1.594:1.154,d=2.373;
   const h=tall?.157:casework?.865:.993;
   stand(x,z,w,d,h,name==='Gentle Monster'?0x4465a2:name==='Diptyque'?0x37acae:name==='Dior Beauty'?dark:wood);
   if(name==='Aesop'&&s===side){
     b(x,h+.045,z,w+.053,.067,d+.05,0x93989b,chrome);
     for(const t of [-1,1]){
       o(x,h+.077,z+t*.52,.689,.029,.753,0x444542,chrome);
       p(x+.394,h+.258,z+t*.528,.054,.39,.054,trim,chrome);
       b(x+.247,h+.431,z+t*.528,.339,.049,.049,trim,chrome);
       bottle(x,h+.081,z+t*.991,2)
     }
   }else{
     if(casework)glassCase(x,h+.03,z,w,d);
     const n=compact?7:tall?2:4;
     for(let j=0;j<n;j++)show(x-.043,h+.029,z+((j+.5)/n-.5)*d,j+3);
     if(compact)for(let j=0;j<n;j++)show(x+.289,h+.029,z+((j+.5)/n-.5)*d,j+5)
   }
   pendant(x,2.94,z);
   if(casework)stool(x+(s===side?1.2:-1.2),z,hero)
 }
}
