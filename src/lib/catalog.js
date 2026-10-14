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
