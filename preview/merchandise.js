import {sanctuary} from './sanctuary.js';
import {islands} from './islands.js';
import {vanities} from './vanities.js';
import {clothiers} from './clothiers.js';
import {restaurants} from './restaurants.js';
import {tailors} from './tailors.js';
import {jewellers} from './jewellers.js';
import {leather} from './leather.js';
import {horology} from './horology.js';
import {runway} from './runway.js';
import {dining as diningRoom} from './dining.js';
import {specialists} from './specialists.js';
import {studyOf} from './fitout.js';
import {couture} from './couture.js';
import {perfumery} from './perfumery.js';
import {teahouses} from './teahouses.js';
import {accessories} from './accessories.js';
import {collections} from './collections.js';
import {timepieces} from './timepieces.js';
// Store-specific observations. Sources describe the visible evidence, separately from model assignment.
// Relative references are public Visit Bayfront venue pages with photographs.
const studies=new Map([
 ["% Arabica",["white","arabica-singapore-marina-bay-sands","White counter with a long shelf of coffee containers above."]],
 ["1855 The Bottle Shop",["wine","1855-the-bottle-shop-marina-bay-sands","Dark cellaring, amber ribs and closely spaced bottles."]],
 ["AHKAH",["ivory","https://www.ahkah.com/en-sg/products/ak1876010100","Product reference only. Fine half-set diamond bands and chain earrings with suspended drops. The curved glass counters are an estimate."]],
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
 ["Bvlgari",["gold","bvlgari-singapore-marina-bay-sands","Blush arched display niches and jewel cases with gold trim."]],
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
 ["Emporio Armani",["silver","emporio-armani","Luminous gridded bag displays and dark circular tables in the accessories area."]],
 ["Eu Yan Sang",["red","eu-yan-sang","Red accents, warm shelves and rows of boxes."]],
 ["FILA",["navy","fila-marina-bay-sands","White and blue sports displays under parallel light strips."]],
 ["FILA Kids",["white","fila-kids-marina-bay-sands","Children’s clothes and shoes in pale wall cases."]],
 ["FRED",["ivory","fred-marina-bay-sands-boutique","Lit arches and contrasting green jewellery displays."]],
 ["Far East Exchange",["navy","far-east-exchange","Blue and white counter surround beneath a timber-toned header."]],
 ["Fendi",["gold","fendi-singapore-marina-bay-sands","Yellow-lit fashion display and dark framing."]],
 ["Ferragamo",["green","ferragamo","Green and brown bags and pale cream display boxes."]],
 ["Fossil",["sand","fossil-store-mbs","Dark mullions, timber-toned counters and watch displays."]],
 ["Franck Muller",["wine","franck-muller-boutique-at-marina-bay-sands-official-retailer-cortina-watch","Dark timber-coloured panels, warm gold detail and showcases."]],
 ["Gentle Monster",["silver","gentle-monster-marina-bay-sands","Curving, lit eyewear shelves at a grey column, speckled blue flooring and dark overhead tracks.","https://www.youtube.com/watch?v=ryqtOxpgwQQ&t=1513s"]],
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
 ["Jasons Deli",["sand","jasons-deli-marina-bay-sands","Diagonal floor pattern, chilled wall cabinets and a central display of packaged goods."]],
 ["Jimmy Choo",["ivory","jimmy-choo","Warm, light footwear shelves and creamy display pedestals."]],
 ["Jo Malone London",["navy","jo-malone-london-the-shoppes-at-marina-bay-sands","Monochrome trim and geometric display treatment."]],
 ["Jumbo Signatures",["onyx","jumbo-signatures","Black walls and gridded white windows."]],
 ["KOMA Singapore",["red","koma-singapore","Vermilion gates with dark feet, a large bell and the arched red bridge."]],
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
 ["ActionCity Plus",["play","https://actioncity.sg/collections/gift-ideas-less-than-50/products/farmer-bob-flash-back-series","Product reference only for the cartons. B2 footage shows a round canopy with crossed lighting, a circular marker, stepped boxes and yellow packs on lit shelves. The back of the stand is estimated."]],
 ["Aimer",["white","https://aimer.com.sg/pages/stores","Pale casework, red lettering across a glass frontage and pale mannequins in the window."]],
 ["Aimer Kids",["white","https://aimer.com/en-international/pages/store-singapore","Rounded corners around a pale storefront, small mannequins and a low centre island."]],
 ["Alo Yoga",["ivory","https://visitbayfront.com/shop/alo-marina-bay-sands","Wide pale entry with potted trees, low timber tables and a lattice behind the mannequins."]],
 ["BOSS Green",["onyx","https://www.hugoboss.com/sg/en/cotton-pique-polo-shirt-with-logo-details/hbeu50469055_320.html","Product reference only. Tipped green polos, dark concealed plackets, pressed trousers and white caps with piped brims. Fixtures and stock at B2-15 are illustrative."]],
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
 ["Clé de Peau Beauté",["navy","https://www.astiquedesign.com.sg/project-gallery","Three MBS installation photographs show an open gold grid, a faceted screen with a round medallion, mirror lights, product niches and black tester trays. Dimensions are estimated."]],
 ["Coach",["gold","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-coach","Black frames, glowing amber window grids, a vertical digital panel and a lit handbag display."]],
 ["Creed",["green","https://mylittlefragrance.com.sg/product/creed-aventus-edp-for-men/","Product reference only. A black wrap on a clear flask, ivory gift boxes with ribbon and seals, and a silver serving tray. The L1 counter layout is an estimate."]],
 ["Crocs",["white","https://i.ytimg.com/vi/nefnKO5mWTs/hq1.jpg","The MBS walk preview shows two bright, pale wood-framed display bays and a muted green sign. Ventilated clogs and heel straps follow brand photos. The other sides are estimates."]],
 ["DBS Bank",["red","https://visitbayfront.com/shop/dbs-marina-bay-sands","Red panels and a dark sign above a row of self-service machines beside the glass entry."]],
 ["Diptyque",["navy","https://stores.diptyqueparis.com/en_us/marina-bay-sands-diptyque-marina-bay-sands","Deep blue framing, a terracotta arch of candles and two bright turquoise tables."]],
 ["Dolce&Gabbana Junior",["ivory","https://www.grandwork.com.sg/assets/categories/f908d11c0adbadd95e0dcb6f9b911048.jpg","The B1-54/55/55A frontage shows pale stone, three shirt windows, hanging children’s outfits and warm-lit dark joinery."]],
 ["Emporio Armani Junior",["mint","https://weilokephotography.com.my/interior/luxury-retailers-showcase/","White clothing rails and mint-lit edges around a blue and green hexagonal carpet."]],
 ["Frette",["sand","https://www.channelnewsasia.com/luxury/obsessions/luxury-bedding-frette-mbs-singapore-2212106","Folded linens on dark shelves beside warm timber flooring and a pale backlit wall."]],
 ["G-SHOCK Casio Premium",["onyx","https://gshock.casio.com/sg/g-news/editorials/2025/new-gshock-mbs-store/","Black rectangular fascia and bright watch cases flanking a slim centre display."]],
 ["Giorgio Armani",["ivory","https://www.tatlerasia.com/style/fashion/armani-marina-bay-opens-at-marina-bay-sands","Pale walls, dark rails and a deep brown carpet in the earlier shared Armani boutique."]],
 ["Golden Goose",["silver","https://nylon.com.sg/the-rise-and-rise-of-golden-goose-an-interview-with-mauro-maggioni-the-apac-ceo-of-the-brand/","The 2024 boutique photos show pale shoe walls, a woven rug, dark timber steps and a customisation bench with star patches."]],
 ["Graff",["mint","https://www.graff.com/ae-en/storedetail/singapore-marina-bay-sands","Curved sea-green walls, softly lit oval cases and a white ring of ceiling light."]],
 ["Guerlain",["ivory","https://www.inprodec.com/our-projects/guerlain/","White perfume tables, cream seating and a recessed gold-toned display between lit panels."]],
 ["HEC Life+",["ivory","https://www.utusan.com.my/pr-newswire-en/2026/06/hec-group-opens-first-overseas-flagship-store-at-marina-bay-sands-singapore/","Purple lettering on a lit fascia, a dark entrance surround and pale backlit shelves in the opening photograph."]],
 ["Haidilao Hot Pot",["wine","https://mothership.sg/2021/07/haidilao-marina-bay-sands/","Dark fluted entrance with overlapping round signs, timber booths and pendant globes."]],
 ["Hermès",["sand","https://www.hermes.com/sg/en/find-store/singapore/singapore/hermes-singapore-marina-bay-sands-23WZGTIV/","Two stacked shopfronts with warm vertical cladding, large display windows and a red window installation."]],
 ["Imperial Treasure Fine Chinese Cuisine",["gold","https://casambi.com/projects/imperial-treasure-fine-chinese-cuisine/","Amber lighting curves around the ceiling above round dining tables and brown upholstered chairs."]],
 ["Imperial Treasure Fine Teochew Cuisine",["gold","https://www.imperialtreasure.com/restaurant/ImperialTreasureFineTeochewCuisine","In the MBS dining room photograph, a ring of warm light hangs above a round table flanked by timber panels and upholstered chairs."]],
 ["Joyre TCMedi Spa",["sand","https://golfasiasg.com/the-joy-of-balance/","May 2026 opening images show a circular stone portal, timber lattice, bottles on the counter and a private treatment room. The connection between them is estimated."]],
 ["La Prairie",["silver","https://www.linkedin.com/posts/yiunganhing_were-thrilled-to-announce-the-opening-of-activity-7292730134233497601-KMAY","Two opening views show the angled white tester island, open canopy, silver trim and cobalt jars. Aisles adapted to the gallery."]],
 ["Laopu Gold",["onyx","https://www.ichongqing.info/2025/06/24/chinas-lao-pu-gold-opens-first-overseas-store-in-singapore-targets-southeast-asia","Dark window grids, a patterned black header and a pair of flower stands in the opening view."]],
 ["Leica",["sand","https://leica-camera.com/en-US/leica-stores/leica-store-singapore-marina-bay-sands","Timber display cabinets, black-framed photographs, a tripod and a small red roundel."]],
 ["Livewire by Singapore Pools",["navy","https://www.singaporepools.com.sg/en/services/pages/livewire-marina-bay-sands.html","Low horizontal sign over broad glass panels filled with blue and red light in the night view."]],
 ["Moodytiger",["sand","https://sgmagazine.com/shopping/kids-activewear-brand-moodytiger-roars-into-singapore-with-first-boutique-at-marina-bay-sands/","Pale timber displays with low racks of colourful children’s sportswear and a curved light strip."]],
 ["Natureland Premium",["onyx","https://www.natureland.com.sg/mbs/facilities/","Dark entrance framing, pale reception counter and warm downlighting behind the desk."]],
 ["PUTIEN Reserve",["sand","https://restaurantguru.com/PUTIEN-Marina-Bay-Sands-Singapore","Pale upholstered booths, timber tables and softly lit vertical wall panels."]],
 ["Pedro",["silver","https://www.charleskeithgroup.com/news/pedros-store-opening-in-marina-bay-sands-singapore/","Brushed silver-toned fascia with dark letters, a white opening and recessed shelves."]],
 ["Penhaligon's",["rose","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-penhaligon-s","Burgundy panels, pendant lights and gold trim around an illuminated table of bow-tied fragrance bottles."]],
 ["Polo Ralph Lauren",["navy","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-polo-ralph-lauren","A blue-green portal frames oak boards, ribbed pendants, knitwear on trestles and checked clothing."]],
 ["Polène",["gold","https://sg.polene-paris.com/blogs/stores/singapour","Reflective arches frame a long view to the timber wall and central display table."]],
 ["Puyi Optical",["gold","https://luxesocietyasia.com/living/puyi-optical-ceo-jeffery-yau-on-the-art-of-finding-the-right-pair-of-glasses/","Bright eyewear cabinets line a long counter with stools and a brass-toned lamp."]],
 ["Ralph Lauren",["wine","https://aluum.com/ralph-lauren-marina-bay-sands-crafting-luxury-with-hook-on-aluminium-ceilings/","Timber-toned ceiling with black spotlights, framed shelves and armchairs on a rug."]],
 ["Rare",["wine","https://www.ra-re.com/store/541.html","The brand view shows a curved bronze counter, green-veined stone, red chairs and angular inlays. Other photos show an earlier or different arrangement."]],
 ["Ray-Ban",["onyx","https://i.ytimg.com/vi/jEEkjSAykXE/hq2.jpg","Two MBS walk previews show a suspended red sign, open dark frame, two portrait lightboxes, red cabinets and illuminated eyewear shelves. The rear layout is estimated."]],
 ["Reborn Healthcare Center",["white","https://reborn-healthcare-center.sg/","White reception counter, pale benches and a curved illuminated ceiling edge."]],
 ["Rene Caovilla",["rose","https://hubstyle.it/en/2026/03/10/rene-caovilla-inaugurates-the-first-boutique-in-singapore/","Gold-edged display recesses, blush seats and shoes on illuminated shelves."]],
 ["Roberta's Pizza",["red","https://cnalifestyle.channelnewsasia.com/8days/first-look-wood-fired-pizzas-20-famed-us-pizzeria-robertas-first-spore-outlet-493106","Red pizza oven beside a red and yellow neon sign."]],
 ["Roger Vivier",["white","https://www.tatlerasia.com/style/fashion/roger-vivier-styling-workshop-2026","White wall shelves with bright bags and heels, pale seating and a round rug."]],
 ["Sam Edelman",["green","https://nylon.com.sg/renowned-footwear-brand-sam-edelman-is-now-open-in-singapore-with-its-first-pop-up-at-marina-bay-sands/","The 2024 pop-up paired a black shopfront with a wood floor, pale shoe shelves and green seating."]],
 ["Spectacle Hut Boutique",["onyx","https://visitbayfront.com/shop/spectacle-hut-marina-bay-sands","Black fascia with bright lettering above pale eyewear shelves and portrait displays."]],
 ["The Oaks Cellars",["wine","https://singmalls.app/en/malls/marina-bay-sands/merchants/marina-bay-sands-the-oaks-cellars","Warm timber shelving holds dense rows of bottles on angled wine racks."]],
 ["Tom Ford Beauty",["onyx","https://girlstyle.com/sg/article/161247/5-tom-ford-beauty-picks-for-christmas-dinners-holiday-getaways-more","Product reference only. MBS event previews show black mirrored steps, white palettes, a gold lipstick case and two-tone compacts. Permanent counter layout unverified."]],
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
 if(item.name==='Joyre TCMedi Spa')return {base:'#babfb4',tint:'#443023'};
 if(item.name==='Polo Ralph Lauren')return {base:'#15393d',tint:'#f4ecdf'};
 if(item.name==='Ray-Ban')return {base:'#89162c',tint:'#fff5ef'};
 if(item.name==='Crocs')return {base:'#6e8951',tint:'#fcfff8'};
 if(item.name==='BOSS Green')return {base:'#121312',tint:'#ffffff'};
 if(item.name==='Diptyque')return {base:'#052338',tint:'#fff6e3'};
 if(item.name==='Laopu Gold')return {base:'#1e1817',tint:'#fff6e3'};
 if(['DBS Bank','Tissot','Swatch','Kenzo','Coach','Dior','Dior Beauty','Dior Men'].includes(item.name))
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

const models={sanctuary,islands,vanities,clothiers,couture,perfumery,timepieces,teahouses,accessories,collections,dining:diningRoom,
 runway,horology,specialists,leather,tailors,jewellers,restaurants};

export function furnish(item,kit){
 const model=models[studyOf(item.name)?.specific];
 if(!model?.(item,kit))throw Error('Missing branch model for '+item.name)
}
