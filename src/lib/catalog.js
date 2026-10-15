export const CURRENCIES = {
  USD: { symbol: "$", rate: 1, label: "USD" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP" },
  CAD: { symbol: "CA$", rate: 1.36, label: "CAD" },
};

export function formatMoney(usdAmount, currency = "USD") {
  const meta = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = usdAmount * meta.rate;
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
  address: "420 Mercer Street, New York, NY 10012",
  email: "hello@kinostore.com",
  phone: "+1 (212) 555-0194",
  hours: "Mon – Sat: 9:00 AM – 8:00 PM EST",
  freeShippingThreshold: 200,
  flatShipping: 12,
  taxRate: 0.0825,
};

export const DELIVERY_METHODS = [
  {
    id: "standard",
    label: "Standard Ground",
    eta: "3–5 business days",
    cost: 12,
    freeEligible: true,
    description: "Carbon-neutral tracked delivery via USPS / UPS Ground",
  },
  {
    id: "express",
    label: "Express Air",
    eta: "2 business days",
    cost: 24,
    freeEligible: false,
    description: "Priority air transit with signature-optional drop-off",
  },
  {
    id: "priority",
    label: "Next-Day Priority",
    eta: "1 business day",
    cost: 38,
    freeEligible: false,
    description: "Order before 2:00 PM EST for next-business-day arrival",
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
];
