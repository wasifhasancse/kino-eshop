export const CURRENCIES = {
  BDT: { symbol: "৳", rate: 120, label: "BDT" },
  USD: { symbol: "$", rate: 1, label: "USD" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP" },
  CAD: { symbol: "CA$", rate: 1.36, label: "CAD" },
};

export function formatMoney(usdAmount, currency = "BDT") {
  const meta = CURRENCIES[currency] || CURRENCIES.BDT;
  const converted = usdAmount * meta.rate;
  if (currency === "BDT") {
    return `${meta.symbol}${Math.round(converted).toLocaleString("en-US")}`;
  }
  return `${meta.symbol}${converted.toFixed(2)}`;
}

export const COUPONS = {
  SAVE10: { code: "SAVE10", type: "percent", value: 10, label: "10% off your order" },
  KINO20: { code: "KINO20", type: "percent", value: 20, label: "20% off your order" },
  FREESHIP: { code: "FREESHIP", type: "shipping", value: 0, label: "Free standard shipping" },
};

export const STORE_INFO = {
  name: "KINO",
  tagline: "Curated Modern Essentials",
  address: "House 24, Road 11, Banani, Dhaka 1213, Bangladesh",
  email: "hello@kino.com.bd",
  phone: "+880 1711-000194",
  hours: "Sat – Thu: 10:00 AM – 8:00 PM BST",
  freeShippingThreshold: 200,
  flatShipping: 12,
  taxRate: 0.0825,
};

export const DELIVERY_METHODS = [
  {
    id: "standard",
    label: "Standard Nationwide",
    eta: "2–4 business days",
    cost: 12,
    freeEligible: true,
    description: "Tracked delivery across Bangladesh via Steadfast / RedX Courier",
  },
  {
    id: "express",
    label: "Express Air",
    eta: "1–2 business days",
    cost: 24,
    freeEligible: false,
    description: "Priority courier dispatch for major divisions across Bangladesh",
  },
  {
    id: "priority",
    label: "Same-Day Dhaka",
    eta: "Within 24 hours",
    cost: 38,
    freeEligible: false,
    description: "Order before 2:00 PM BST for express delivery inside Dhaka Metro",
  },
];

export const CATEGORIES = [
  { name: "Electronics", slug: "electronics", image: "cat-2.jpg", count: 24, description: "Cameras, drones, and everyday tech" },
  { name: "Fashion", slug: "fashion", image: "cat-1.jpg", count: 38, description: "Elevated knitwear, tops, and staples" },
  { name: "Footwear", slug: "footwear", image: "cat-3.jpg", count: 19, description: "Everyday runners and active shoes" },
  { name: "Beauty & Care", slug: "beauty", image: "cat-4.jpg", count: 16, description: "Clean skincare and daily rituals" },
  { name: "Home & Living", slug: "home", image: "product-3.jpg", count: 21, description: "Lighting, decor, and warm accents" },
  { name: "Furniture", slug: "furniture", image: "product-9.jpg", count: 14, description: "Ergonomic seating and studio pieces" },
  { name: "Accessories", slug: "accessories", image: "product-6.jpg", count: 29, description: "Smart wearables and daily carry" },
  { name: "Kids", slug: "kids", image: "product-2.jpg", count: 17, description: "Soft layers and durable playwear" },
];

export const PRODUCTS = [
  {
    id: 1,
    slug: "compact-mirrorless-camera",
    sku: "KN-CAM-01",
    image: "product-1.jpg",
    gallery: ["product-1.jpg", "cat-2.jpg", "product-5.jpg", "product-6.jpg"],
    name: "Apex M4 Mirrorless Camera",
    category: "electronics",
    categoryLabel: "Electronics",
    badge: "Best Seller",
    price: 649,
    compareAt: 799,
    color: "black",
    colors: ["Black", "Graphite", "Silver"],
    sizes: ["Body + 14-50mm"],
    rating: 4.9,
    reviewCount: 128,
    stock: 9,
    shortDescription:
      "Compact magnesium-alloy mirrorless camera paired with a sharp 14–50mm f/2.8–3.5 zoom lens. Built for crisp street photography, travel diaries, and 4K handheld video.",
    description: [
      "Engineered for creators who refuse to carry bulky DSLR rigs, the Apex M4 combines a tactile anodized aluminum top plate with a high-sensitivity CMOS sensor that captures remarkable low-light detail.",
      "Its precision-damped aperture ring, quick exposure compensation dial, and quiet electronic shutter make moving from bright daylight portraits to moody evening interiors effortless.",
    ],
    specs: [
      ["Sensor", "24.2 MP APS-C CMOS"],
      ["Included Lens", "14–50mm f/2.8–3.5 OIS"],
      ["Video", "4K 30fps / 1080p 120fps"],
      ["Weight", "410g (Body only)"],
      ["Connectivity", "Wi-Fi, Bluetooth 5.2, USB-C"],
      ["Warranty", "2-Year Kino Care Warranty"],
    ],
    reviews: [
      { author: "Maya R.", date: "Nov 12, 2026", rating: 5, text: "The manual dials feel incredible and images straight out of the camera have film-like depth." },
      { author: "Daniel K.", date: "Oct 29, 2026", rating: 5, text: "Took it across Kyoto for two weeks — battery easily lasted a full day of shooting." },
      { author: "Priya S.", date: "Oct 14, 2026", rating: 4, text: "Autofocus is snappy and the kit lens is far sharper than I expected at this price." },
    ],
  },
  {
    id: 2,
    slug: "cobalt-fleece-crewneck",
    sku: "KN-KDS-02",
    image: "product-2.jpg",
    gallery: ["product-2.jpg", "product-7.jpg", "cat-1.jpg", "product-4.jpg"],
    name: "Cobalt Organic Fleece Crewneck",
    category: "kids",
    categoryLabel: "Kids",
    badge: "New",
    price: 48,
    compareAt: 64,
    color: "blue",
    colors: ["Blue", "Navy", "Slate"],
    sizes: ["XS", "S", "M", "L"],
    rating: 4.8,
    reviewCount: 64,
    stock: 22,
    shortDescription:
      "Heavyweight brushed organic cotton sweatshirt garment-dyed in a vivid cobalt hue with reinforced ribbed cuffs and a soft interior fleece finish.",
    description: [
      "Cut for relaxed everyday layering, this crewneck softens with every wash while holding its clean silhouette at the collar, hem, and cuffs.",
      "Finished with double-needle topstitching and a subtle woven leather-look hem patch so it handles playground weekends and school mornings alike.",
    ],
    specs: [
      ["Material", "100% GOTS Organic Cotton Fleece"],
      ["Weight", "340 GSM brushed jersey"],
      ["Fit", "Relaxed, true to size"],
      ["Care", "Machine wash cold, tumble dry low"],
      ["Origin", "Ethically crafted in Portugal"],
    ],
    reviews: [
      { author: "Hannah T.", date: "Nov 04, 2026", rating: 5, text: "Color stays vibrant after multiple washes and the fabric is super cozy." },
      { author: "Owen P.", date: "Oct 18, 2026", rating: 5, text: "Great thickness — warm without being stiff or bulky under a jacket." },
    ],
  },
  {
    id: 3,
    slug: "espresso-ceramic-table-lamp",
    sku: "KN-HOM-03",
    image: "product-3.jpg",
    gallery: ["product-3.jpg", "product-9.jpg", "product-8.jpg", "product-1.jpg"],
    name: "Sienna Ceramic Ginger Jar Lamp",
    category: "home",
    categoryLabel: "Home & Living",
    badge: "Limited",
    price: 165,
    compareAt: 210,
    color: "black",
    colors: ["Espresso", "Cream", "Olive"],
    sizes: ["Standard 26\""],
    rating: 4.7,
    reviewCount: 41,
    stock: 7,
    shortDescription:
      "High-gloss glazed ceramic table lamp anchored by antique brass trim and topped with a hand-pleated ivory linen empire shade for warm ambient glow.",
    description: [
      "Turned and kiln-glazed for rich depth of color, the Sienna lamp adds quiet architectural polish to bedside tables, entry consoles, and reading corners.",
      "A weighted brass plinth, braided fabric cord, and dimmable rotary socket let you shift effortlessly from task light to soft evening atmosphere.",
    ],
    specs: [
      ["Height", "26 inches (shade included)"],
      ["Shade", "Pleated ivory cotton-linen blend"],
      ["Base", "Hand-glazed stoneware & brushed brass"],
      ["Bulb Socket", "E26 (LED bulb recommended, max 60W)"],
      ["Cord", "6 ft braided cloth cord with rotary dimmer"],
    ],
    reviews: [
      { author: "Claire B.", date: "Nov 19, 2026", rating: 5, text: "Looks like a gallery find. The pleated shade casts the warmest evening light." },
      { author: "Samir A.", date: "Oct 25, 2026", rating: 4, text: "Heavy, well-made base and arrived packed impeccably." },
    ],
  },
  {
    id: 4,
    slug: "velocity-mesh-hook-loop-sneakers",
    sku: "KN-FTW-04",
    image: "product-4.jpg",
    gallery: ["product-4.jpg", "cat-3.jpg", "product-2.jpg", "product-7.jpg"],
    name: "Velocity Mesh Active Sneakers",
    category: "footwear",
    categoryLabel: "Footwear",
    badge: "Sale",
    price: 68,
    compareAt: 89,
    color: "black",
    colors: ["Black", "White", "Blue"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviewCount: 112,
    stock: 16,
    shortDescription:
      "Breathable engineered-mesh sneakers with an easy hook-and-loop strap, cushioned foam midsole, and flexible non-marking rubber outsole.",
    description: [
      "Built for fast mornings and all-day movement, the Velocity pairs airy open-weave mesh with supportive overlays around the toe and heel.",
      "The wide hook-and-loop closure locks in a secure fit in seconds while deep flex grooves encourage natural motion on pavement and turf.",
    ],
    specs: [
      ["Upper", "Breathable engineered mesh & synthetic trim"],
      ["Closure", "Hook-and-loop strap with elastic laces"],
      ["Midsole", "Dual-density EVA cushioning"],
      ["Outsole", "Flexible traction rubber"],
      ["Weight", "185g per shoe"],
    ],
    reviews: [
      { author: "Nora L.", date: "Nov 08, 2026", rating: 5, text: "Featherlight and super easy to slip on before rushing out the door." },
      { author: "Marcus W.", date: "Oct 22, 2026", rating: 5, text: "Holding up really well after a month of daily playground use." },
    ],
  },
  {
    id: 5,
    slug: "horizon-4k-camera-drone",
    sku: "KN-ELC-05",
    image: "product-5.jpg",
    gallery: ["product-5.jpg", "product-1.jpg", "cat-2.jpg", "product-6.jpg"],
    name: "Horizon Pro 4K Camera Drone",
    category: "electronics",
    categoryLabel: "Electronics",
    badge: "Top Rated",
    price: 899,
    compareAt: 1099,
    color: "white",
    colors: ["White", "Black"],
    sizes: ["Standard Kit", "Fly More Kit"],
    rating: 4.9,
    reviewCount: 93,
    stock: 5,
    shortDescription:
      "Stabilized 3-axis gimbal quadcopter shooting crisp 4K aerial footage with intelligent return-to-home, optical positioning, and up to 28 minutes of flight time.",
    description: [
      "Designed to give filmmakers rock-steady aerial perspectives, the Horizon Pro pairs dual-band GPS navigation with gold-anodized high-thrust rotors for calm hovering even in breezy coastal air.",
      "Stream live HD video right to your controller and capture cinematic sweeps with automated orbit, follow, and reveal flight modes.",
    ],
    specs: [
      ["Camera", "1/2.3\" CMOS, 4K 30fps, 3-axis gimbal"],
      ["Flight Time", "Up to 28 minutes per battery"],
      ["Max Range", "5 km HD live transmission"],
      ["Sensors", "GPS / GLONASS + downward optical flow"],
      ["Included", "Controller, 2 batteries, spare props, charger"],
    ],
    reviews: [
      { author: "Leo V.", date: "Nov 15, 2026", rating: 5, text: "Gimbal stabilization is buttery smooth — zero jello even in crosswinds." },
      { author: "Tessa G.", date: "Oct 30, 2026", rating: 5, text: "Setup took five minutes and the footage looks legitimately theatrical." },
    ],
  },
  {
    id: 6,
    slug: "tempo-milanese-smartwatch",
    sku: "KN-ACC-06",
    image: "product-6.jpg",
    gallery: ["product-6.jpg", "product-1.jpg", "product-5.jpg", "cat-2.jpg"],
    name: "Tempo Steel Smartwatch",
    category: "accessories",
    categoryLabel: "Accessories",
    badge: "Popular",
    price: 295,
    compareAt: 349,
    color: "white",
    colors: ["Silver", "Black", "Graphite"],
    sizes: ["41mm", "45mm"],
    rating: 4.8,
    reviewCount: 156,
    stock: 14,
    shortDescription:
      "Sapphire-glass smartwatch framed in polished stainless steel with a breathable woven Milanese magnetic loop, heart-rate tracking, and 5-day battery life.",
    description: [
      "Minimalist horology meets smart utility. The Tempo displays an always-on OLED watch face behind curved sapphire crystal, keeping alerts crisp without cluttering your wrist.",
      "Swap effortlessly from morning workouts to evening dinners thanks to 5 ATM water resistance and a micro-adjustable stainless mesh band.",
    ],
    specs: [
      ["Case", "316L Stainless Steel with sapphire crystal"],
      ["Band", "Magnetic woven Milanese loop"],
      ["Water Resistance", "5 ATM (swim ready)"],
      ["Battery Life", "Up to 5 days typical use"],
      ["Compatibility", "iOS & Android via Kino Connect"],
    ],
    reviews: [
      { author: "Ethan M.", date: "Nov 21, 2026", rating: 5, text: "Finally a smartwatch that looks like a refined classic timepiece." },
      { author: "Amina H.", date: "Nov 02, 2026", rating: 5, text: "The Milanese band is feather-light and never snags on knit sweaters." },
    ],
  },
  {
    id: 7,
    slug: "noir-lace-boho-blouse",
    sku: "KN-FSH-07",
    image: "product-7.jpg",
    gallery: ["product-7.jpg", "cat-1.jpg", "product-2.jpg", "product-8.jpg"],
    name: "Noir Lace-Trim Boho Blouse",
    category: "fashion",
    categoryLabel: "Fashion",
    badge: "New",
    price: 92,
    compareAt: 118,
    color: "black",
    colors: ["Black", "Ivory", "Red"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviewCount: 87,
    stock: 19,
    shortDescription:
      "Airy crinkled gauze blouse detailed with floral crochet lace shoulders, button-front placket, drawstring tie neckline, and romantic balloon sleeves.",
    description: [
      "Lightweight enough for warm afternoons yet structured enough for layered fall outfits, the Noir Blouse pairs vintage lacework with relaxed drape.",
      "Wear it tucked into high-rise denim for effortless weekend polish or left open as a delicate layer over a slip dress.",
    ],
    specs: [
      ["Fabric", "100% Viscose gauze with cotton lace yoke"],
      ["Fit", "Flowy relaxed silhouette"],
      ["Sleeves", "Full balloon sleeves with tie cuffs"],
      ["Care", "Hand wash cold or gentle mesh cycle"],
      ["Model", "5'8\" wearing size S"],
    ],
    reviews: [
      { author: "Sofia D.", date: "Nov 10, 2026", rating: 5, text: "The lace shoulder detail is gorgeous and the drape flatters immediately." },
      { author: "Rachel C.", date: "Oct 19, 2026", rating: 4, text: "Light, breathable, and receives compliments every single time I wear it." },
    ],
  },
  {
    id: 8,
    slug: "curology-daily-skincare-trio",
    sku: "KN-BTY-08",
    image: "product-8.jpg",
    gallery: ["product-8.jpg", "cat-4.jpg", "product-3.jpg", "product-7.jpg"],
    name: "Daily Barrier Skincare Trio",
    category: "beauty",
    categoryLabel: "Beauty & Care",
    badge: "Value Set",
    price: 74,
    compareAt: 96,
    color: "blue",
    colors: ["Fragrance-Free"],
    sizes: ["Travel Set", "Full Size Set"],
    rating: 4.9,
    reviewCount: 204,
    stock: 28,
    shortDescription:
      "A streamlined three-step daily routine featuring a gentle gel cleanser, targeted renewing serum, and peptide-rich barrier moisturizer.",
    description: [
      "Formulated by dermatologists for sensitive and combination skin, this clean trio strips away unnecessary steps while delivering balanced hydration morning and night.",
      "Fragrance-free, non-comedogenic, and packed in recyclable soft-touch tubes inside a gift-ready kraft keepsake box.",
    ],
    specs: [
      ["Includes", "Cleanser (80ml), Serum (30ml), Moisturizer (50ml)"],
      ["Skin Types", "Normal, dry, oily, and sensitive"],
      ["Key Ingredients", "Ceramides, hyaluronic acid, niacinamide"],
      ["Free From", "Parabens, sulfates, synthetic fragrance"],
      ["Testing", "Dermatologist-tested & cruelty-free"],
    ],
    reviews: [
      { author: "Grace N.", date: "Nov 23, 2026", rating: 5, text: "My redness calmed down within a week. The rich moisturizer is pure gold." },
      { author: "Zoe F.", date: "Nov 05, 2026", rating: 5, text: "Simple, effective, and looks so clean sitting on the bathroom shelf." },
    ],
  },
  {
    id: 9,
    slug: "atelier-ribbed-office-chair",
    sku: "KN-FRN-09",
    image: "product-9.jpg",
    gallery: ["product-9.jpg", "product-3.jpg", "product-6.jpg", "product-1.jpg"],
    name: "Atelier Ribbed Executive Chair",
    category: "furniture",
    categoryLabel: "Furniture",
    badge: "Studio Pick",
    price: 429,
    compareAt: 520,
    color: "blue",
    colors: ["Teal Blue", "Black", "White"],
    sizes: ["High Back", "Mid Back"],
    rating: 4.9,
    reviewCount: 58,
    stock: 6,
    shortDescription:
      "Mid-century inspired ribbed leather office chair featuring polished die-cast aluminum armrests, pneumatic height adjustment, and smooth dual-wheel casters.",
    description: [
      "Bring studio-grade ergonomics and sculptural color to your workspace. Supple horizontal cushions contour naturally to your spine through long creative sessions.",
      "Supported by a five-star chromed steel base with tilt-tension control and quiet polyurethane wheels safe for hardwood floors.",
    ],
    specs: [
      ["Upholstery", "Full-grain eco-tanned leather"],
      ["Frame & Base", "Polished die-cast aluminum"],
      ["Adjustments", "Seat height, 360° swivel, tilt-lock"],
      ["Max Load", "300 lbs (136 kg)"],
      ["Dimensions", "24\" W × 23\" D × 42–46\" H"],
    ],
    reviews: [
      { author: "Julian E.", date: "Nov 17, 2026", rating: 5, text: "Instant upgrade to my home studio. Surprising lumbar comfort for 8-hour days." },
      { author: "Mina O.", date: "Oct 27, 2026", rating: 5, text: "The teal tone is stunning in person and assembly took under 10 minutes." },
    ],
  },
  {
    id: 10,
    slug: "draped-off-shoulder-knit-top",
    sku: "KN-FSH-10",
    image: "cat-1.jpg",
    gallery: ["cat-1.jpg", "product-7.jpg", "product-2.jpg", "product-8.jpg"],
    name: "Draped Off-Shoulder Knit Top",
    category: "fashion",
    categoryLabel: "Fashion",
    badge: "Trending",
    price: 62,
    compareAt: 84,
    color: "white",
    colors: ["Cream", "Ivory", "Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviewCount: 79,
    stock: 15,
    shortDescription:
      "Soft fine-gauge knit pullover with a sculptural fold-over off-shoulder neckline, relaxed batwing sleeves, and breathable year-round drape.",
    description: [
      "Spun from a lightweight cotton-modal blend, this knit balances effortless drape with gentle structure at the collar so it stays neatly positioned all evening.",
      "Pairs seamlessly with tailored trousers for dinner plans or vintage denim for relaxed weekend coffee runs.",
    ],
    specs: [
      ["Fabric", "65% Combed Cotton, 35% Lenzing Modal"],
      ["Fit", "Relaxed drape, slightly cropped hem"],
      ["Neckline", "Fold-over asymmetrical off-shoulder"],
      ["Care", "Cold gentle wash, lay flat to dry"],
      ["Weight", "220 GSM breathable jersey knit"],
    ],
    reviews: [
      { author: "Farhana K.", date: "Nov 22, 2026", rating: 5, text: "Super soft fabric that breathes comfortably even in humid Dhaka evenings." },
      { author: "Nadia S.", date: "Nov 03, 2026", rating: 5, text: "Holds its fold neatly without sliding around. Immediately became a wardrobe staple." },
    ],
  },
  {
    id: 11,
    slug: "classic-e450-compact-dslr",
    sku: "KN-CAM-11",
    image: "cat-2.jpg",
    gallery: ["cat-2.jpg", "product-1.jpg", "product-5.jpg", "product-6.jpg"],
    name: "Classic E-450 Compact DSLR",
    category: "electronics",
    categoryLabel: "Electronics",
    badge: "Value Pick",
    price: 489,
    compareAt: 599,
    color: "black",
    colors: ["Black", "Graphite"],
    sizes: ["Body + 14-42mm"],
    rating: 4.7,
    reviewCount: 102,
    stock: 11,
    shortDescription:
      "Featherweight optical-viewfinder DSLR featuring a pop-up flash, crisp 14–42mm zoom lens, tactile mode dial, and natural skin-tone rendering.",
    description: [
      "Built for enthusiasts stepping up from smartphones, the E-450 keeps classic DSLR ergonomics compact enough for daily commutes and family gatherings.",
      "An intuitive scene selector, bright optical viewfinder, and fast shutter response make capturing candid moments effortless right out of the box.",
    ],
    specs: [
      ["Sensor", "Four Thirds Live MOS Sensor"],
      ["Included Lens", "14–42mm f/3.5–5.6 Zuiko Digital"],
      ["Flash", "Built-in pop-up TTL flash"],
      ["Display", "2.7\" HyperCrystal II LCD"],
      ["Weight", "380g (Body only)"],
    ],
    reviews: [
      { author: "Tanvir A.", date: "Nov 18, 2026", rating: 5, text: "Incredible color accuracy straight out of camera — perfect starter DSLR kit." },
      { author: "Arif M.", date: "Oct 31, 2026", rating: 4, text: "Surprisingly light in hand and the pop-up flash is super handy indoors." },
    ],
  },
  {
    id: 12,
    slug: "ridge-trail-all-terrain-shoes",
    sku: "KN-FTW-12",
    image: "cat-3.jpg",
    gallery: ["cat-3.jpg", "product-4.jpg", "product-2.jpg", "product-6.jpg"],
    name: "Ridge Trail All-Terrain Shoes",
    category: "footwear",
    categoryLabel: "Footwear",
    badge: "Durable",
    price: 112,
    compareAt: 145,
    color: "black",
    colors: ["Olive", "Espresso", "Black"],
    sizes: ["S", "M", "L", "XL"],
    rating: 4.9,
    reviewCount: 134,
    stock: 13,
    shortDescription:
      "Water-friendly trail shoes engineered with high-traction lugged outsoles, quick-pull toggle lacing, and ventilated mesh side panels.",
    description: [
      "From rocky hill trails in Bandarban to rainy city streets, the Ridge Trail keeps footing steady with deep multi-directional rubber lugs and a protective toe bumper.",
      "Quick-drying synthetic webbing drains fast after sudden downpours while a contoured EVA footbed cushions long walks.",
    ],
    specs: [
      ["Outsole", "Vibram-style multi-directional traction lug"],
      ["Upper", "Quick-dry mesh & abrasion-resistant webbing"],
      ["Lacing", "Bungee quick-lock toggle system"],
      ["Protection", "Reinforced rubber toe cap & heel pull"],
      ["Weight", "295g per shoe"],
    ],
    reviews: [
      { author: "Rafiq I.", date: "Nov 25, 2026", rating: 5, text: "Wore these across a wet weekend hike in Sylhet — zero slips and dried fast." },
      { author: "Sadia R.", date: "Nov 09, 2026", rating: 5, text: "Grip is remarkable and the cushioning feels great for all-day walking." },
    ],
  },
];

export const HERO_SLIDES = [
  {
    id: 1,
    image: "carousel-1.jpg",
    eyebrow: "Autumn / Winter Collection",
    title: "Sharp Tailoring & Everyday Style",
    subtitle: "Refined menswear silhouettes, bold outerwear, and modern essentials engineered to move effortlessly with you.",
    cta: "Explore Fashion",
    href: "/shop?category=fashion",
  },
  {
    id: 2,
    image: "carousel-2.jpg",
    eyebrow: "New Season Arrivals",
    title: "Curated Pieces for Every Room & Wardrobe",
    subtitle: "Discover limited-run silhouettes, clean skincare rituals, and elevated objects crafted to last beyond trends.",
    cta: "Shop New Arrivals",
    href: "/shop",
  },
  {
    id: 3,
    image: "carousel-3.jpg",
    eyebrow: "Kids & Weekend Edit",
    title: "Playful Layers Built for Real Life",
    subtitle: "Heavyweight organic cotton staples and breathable sneakers made to handle every adventure.",
    cta: "Shop Kids & Footwear",
    href: "/shop?category=kids",
  },
];

export const PROMO_OFFERS = [
  {
    image: "offer-1.jpg",
    tag: "Save 20% Today",
    title: "Seasonal Edit",
    subtitle: "Use code KINO20 at checkout",
    href: "/shop?category=fashion",
  },
  {
    image: "offer-2.jpg",
    tag: "Limited Release",
    title: "Signature Drops",
    subtitle: "Complimentary delivery over ৳24,000",
    href: "/shop",
  },
];

export const FAQS = [
  {
    q: "How long does standard shipping take?",
    a: "Orders placed before 2:00 PM BST ship the same business day. Standard delivery takes 1–2 days inside Dhaka and 2–4 business days nationwide across Bangladesh. Orders over ৳24,000 ($200) ship free.",
  },
  {
    q: "What is your return & exchange policy?",
    a: "We offer hassle-free 30-day returns and complimentary size exchanges on all unworn, unused items in their original packaging.",
  },
  {
    q: "Do promo codes stack?",
    a: "One promo code may be applied per order. Try SAVE10 for 10% off, KINO20 for 20% off, or FREESHIP for complimentary standard shipping.",
  },
  {
    q: "How do I track my order?",
    a: "Once your order leaves our Banani, Dhaka fulfillment studio, we email and SMS you a live tracking link with estimated delivery updates.",
  },
  {
    q: "Do you accept bKash, Nagad, or Cash on Delivery?",
    a: "Yes! We support bKash, Nagad, debit/credit cards, bank transfer, and Cash on Delivery across all 64 districts of Bangladesh.",
  },
  {
    q: "Can I exchange a size if it doesn't fit?",
    a: "Absolutely. Message our support line on WhatsApp or phone within 30 days and our courier will pick up and deliver the replacement size seamlessly.",
  },
];

export const BRAND_METRICS = [
  { value: "12,400+", label: "Orders delivered worldwide" },
  { value: "4.9 / 5", label: "Average verified rating" },
  { value: "30 Days", label: "Effortless free returns" },
  { value: "100%", label: "Carbon-neutral packaging" },
];

export const CURATED_BUNDLES = [
  {
    id: "creator-kit",
    title: "The Weekend Creator Kit",
    subtitle: "Capture sharp street stills and cinematic aerial footage anywhere.",
    image: "carousel-1.jpg",
    badge: "Bundle & Save ৳14,400",
    productIds: [1, 5],
    discount: 120,
  },
  {
    id: "studio-upgrade",
    title: "Warm Studio Workspace",
    subtitle: "Sculptural leather seating paired with soft pleated ambient lighting.",
    image: "carousel-2.jpg",
    badge: "Bundle & Save ৳9,000",
    productIds: [9, 3],
    discount: 75,
  },
  {
    id: "daily-essentials",
    title: "Off-Duty Daily Edit",
    subtitle: "Relaxed layers, breathable sneakers, and a clean skincare ritual.",
    image: "carousel-3.jpg",
    badge: "Bundle & Save ৳4,200",
    productIds: [2, 4, 8],
    discount: 35,
  },
  {
    id: "trail-photo-pack",
    title: "Weekend Trail & Photo Pack",
    subtitle: "Compact DSLR clarity paired with all-terrain wet-weather grip.",
    image: "offer-1.jpg",
    badge: "Bundle & Save ৳7,200",
    productIds: [11, 12],
    discount: 60,
  },
];

export const TESTIMONIALS = [
  {
    id: "t1",
    name: "Nusrat Jahan",
    location: "Banani, Dhaka",
    rating: 5,
    productId: 1,
    productName: "Apex M4 Mirrorless Camera",
    quote:
      "Same-day delivery inside Dhaka blew me away. The camera arrived sealed cleanly and the manual dials make street photography feel so tactile.",
  },
  {
    id: "t2",
    name: "Tanvir Ahmed",
    location: "Agrabad, Chattogram",
    rating: 5,
    productId: 9,
    productName: "Atelier Ribbed Executive Chair",
    quote:
      "The teal leather looks even richer in person. Ten-minute assembly and my back feels noticeably better after full workdays at the desk.",
  },
  {
    id: "t3",
    name: "Farhana Kabir",
    location: "Zindabazar, Sylhet",
    rating: 5,
    productId: 8,
    productName: "Daily Barrier Skincare Trio",
    quote:
      "Zero stinging, zero heavy fragrance — just calm, hydrated skin. Easily my favorite everyday set sitting on the bathroom shelf.",
  },
  {
    id: "t4",
    name: "Rafiq Islam",
    location: "Dhanmondi, Dhaka",
    rating: 5,
    productId: 12,
    productName: "Ridge Trail All-Terrain Shoes",
    quote:
      "Took these on a rainy weekend trip — rock-solid grip on slick stone paths and they dried completely overnight.",
  },
];

export const JOURNAL_ARTICLES = [
  {
    id: "packing-light-mirrorless",
    category: "Tech & Travel",
    date: "Dec 04, 2026",
    readTime: "4 min read",
    image: "product-1.jpg",
    title: "Packing Light: Building a One-Camera Travel Kit",
    excerpt:
      "Why a single compact mirrorless body and a versatile zoom lens outperform heavy multi-lens bags on the road.",
    body: [
      "The best camera for any trip is the one you actually keep over your shoulder after walking ten miles. Heavy DSLR kits tend to stay tucked inside hotel safes, while compact rangefinder-style mirrorless systems invite spontaneous framing.",
      "Pair a 24.2 MP APS-C body with a stabilized 14–50mm lens and you cover architectural wide angles, candid street moments, and warm evening portraits without ever swapping glass in windy plazas.",
      "Pack one spare battery, a braided USB-C cable, and a fast SD card — everything else is optional weight.",
    ],
    relatedProductId: 1,
  },
  {
    id: "warm-lighting-home-office",
    category: "Home & Living",
    date: "Nov 28, 2026",
    readTime: "3 min read",
    image: "product-3.jpg",
    title: "How Layered Lighting Transforms a Working Studio",
    excerpt:
      "Swap harsh overhead glare for warm ceramic task lamps and sculptural seating that invite focus well into evening.",
    body: [
      "Overhead ceiling fixtures flatten rooms and strain eyes during long screen sessions. Introducing a pleated linen lamp at eye level immediately softens contrast across desks and bookshelves.",
      "Aim for 2700K–3000K dimmable LED bulbs in ceramic or brass fixtures. Warm light pairs naturally with rich leather finishes and natural wood grain.",
      "Anchor the corner with ergonomic support that doesn't look overly clinical — thoughtful studio pieces bridge work hours and calm evening living.",
    ],
    relatedProductId: 3,
  },
  {
    id: "minimal-three-step-skincare",
    category: "Beauty & Care",
    date: "Nov 16, 2026",
    readTime: "5 min read",
    image: "product-8.jpg",
    title: "Why a Three-Step Barrier Routine Beats Ten Products",
    excerpt:
      "Dermatologists explain why gentle cleansing, targeted treatment, and ceramide hydration deliver calmer, stronger skin.",
    body: [
      "Layering half a dozen conflicting actives often weakens the lipid barrier, causing dryness and redness instead of clarity. Simplifying restores balance quickly.",
      "Start with a low-foaming pH-balanced cleanser, follow with one focused serum tailored to your goals, and seal everything in with a fragrance-free ceramide moisturizer.",
      "Consistency beats complexity every single morning and night — stick with three proven steps for six weeks before evaluating changes.",
    ],
    relatedProductId: 8,
  },
  {
    id: "all-terrain-monsoon-guide",
    category: "Footwear",
    date: "Nov 10, 2026",
    readTime: "4 min read",
    image: "cat-3.jpg",
    title: "Picking Everyday Shoes That Handle Rain & Weekend Trails",
    excerpt:
      "What to look for in outsole lug geometry, quick-dry mesh uppers, and toggle lacing before your next trip.",
    body: [
      "Ordinary foam sneakers turn slick on wet tiles and hold onto moisture for days. Switching to deep multi-directional rubber lugs instantly boosts stability through monsoon commutes and trail inclines.",
      "Look for synthetic webbing combined with open mesh ports so water drains quickly while still protecting toes from gravel and curbs.",
      "Quick-lock toggle laces keep fit snug without double-knotting soggy cotton laces halfway through a hike.",
    ],
    relatedProductId: 12,
  },
];

export const SIZE_GUIDE_ROWS = [
  { size: "XS", chest: '34–36"', waist: '26–28"', shoeUS: "5–6" },
  { size: "S", chest: '36–38"', waist: '29–31"', shoeUS: "6.5–7.5" },
  { size: "M", chest: '39–41"', waist: '32–34"', shoeUS: "8–9" },
  { size: "L", chest: '42–44"', waist: '35–37"', shoeUS: "9.5–10.5" },
  { size: "XL", chest: '45–47"', waist: '38–40"', shoeUS: "11–12" },
];

const EXTRA_SAMPLE_REVIEWS = [
  { author: "Liam O.", date: "Nov 01, 2026", rating: 5, text: "Packaging was thoughtful and delivery arrived a full day ahead of schedule." },
  { author: "Elena R.", date: "Oct 19, 2026", rating: 4, text: "Build quality exceeds expectations at this price point. Would gladly recommend." },
  { author: "Victor H.", date: "Oct 07, 2026", rating: 5, text: "Clean finish, intuitive right out of the box, and zero cheap plastics." },
  { author: "Nadia K.", date: "Sep 26, 2026", rating: 5, text: "Picked this up as a gift and immediately ordered a second one for myself." },
  { author: "Caleb W.", date: "Sep 14, 2026", rating: 4, text: "Solid everyday piece that pairs effortlessly with the rest of my setup." },
];

export function getProductReviews(product) {
  if (!product) return [];
  const base = Array.isArray(product.reviews) ? product.reviews : [];
  if (base.length >= 6) return base;
  return [...base, ...EXTRA_SAMPLE_REVIEWS.slice(0, 6 - base.length)];
}

export function getProductById(id) {
  const numericId = Number(id);
  return PRODUCTS.find((item) => item.id === numericId) || null;
}

export function getRelatedProducts(productId, count = 4) {
  const current = getProductById(productId);
  const others = PRODUCTS.filter((item) => item.id !== Number(productId));
  if (!current) return others.slice(0, count);
  const sameCategory = others.filter((item) => item.category === current.category);
  const rest = others.filter((item) => item.category !== current.category);
  return [...sameCategory, ...rest].slice(0, count);
}
