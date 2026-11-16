import { CATEGORIES, COUPONS, PRODUCTS, STORE_INFO } from "./catalog";

export const AVAILABLE_IMAGES = [
  "product-1.jpg",
  "product-2.jpg",
  "product-3.jpg",
  "product-4.jpg",
  "product-5.jpg",
  "product-6.jpg",
  "product-7.jpg",
  "product-8.jpg",
  "product-9.jpg",
  "cat-1.jpg",
  "cat-2.jpg",
  "cat-3.jpg",
  "cat-4.jpg",
  "offer-1.jpg",
  "offer-2.jpg",
];

export const VENDOR_LOGOS = [
  "vendor-1.jpg",
  "vendor-2.jpg",
  "vendor-3.jpg",
  "vendor-4.jpg",
  "vendor-5.jpg",
  "vendor-6.jpg",
  "vendor-7.jpg",
  "vendor-8.jpg",
];

export const SEED_BRANDS = [
  { id: "b1", name: "Kino Optical", slug: "kino-optical", logo: "vendor-1.jpg", origin: "Japan", status: "Active", description: "Compact mirrorless and classic DSLR imaging systems." },
  { id: "b2", name: "Nordic Loom", slug: "nordic-loom", logo: "vendor-2.jpg", origin: "Portugal", status: "Active", description: "Organic heavyweight fleece and fine-gauge knitwear." },
  { id: "b3", name: "Atelier Forma", slug: "atelier-forma", logo: "vendor-3.jpg", origin: "Italy", status: "Active", description: "Sculptural workspace seating and studio furniture." },
  { id: "b4", name: "StrideLab", slug: "stridelab", logo: "vendor-4.jpg", origin: "Bangladesh", status: "Active", description: "Breathable everyday sneakers and all-terrain trail shoes." },
  { id: "b5", name: "AeroFrame", slug: "aeroframe", logo: "vendor-5.jpg", origin: "Singapore", status: "Active", description: "Stabilized aerial camera drones and flight accessories." },
  { id: "b6", name: "Chrono Craft", slug: "chrono-craft", logo: "vendor-6.jpg", origin: "Switzerland", status: "Active", description: "Minimalist sapphire-glass smartwatches and steel bands." },
  { id: "b7", name: "Verve Botanics", slug: "verve-botanics", logo: "vendor-7.jpg", origin: "South Korea", status: "Active", description: "Dermatologist-tested fragrance-free daily skincare." },
  { id: "b8", name: "Solis Home", slug: "solis-home", logo: "vendor-8.jpg", origin: "Denmark", status: "Active", description: "Hand-glazed ceramic lamps and warm ambient lighting." },
];

const PRODUCT_BRAND_MAP = {
  1: "kino-optical",
  2: "nordic-loom",
  3: "solis-home",
  4: "stridelab",
  5: "aeroframe",
  6: "chrono-craft",
  7: "nordic-loom",
  8: "verve-botanics",
  9: "atelier-forma",
  10: "nordic-loom",
  11: "kino-optical",
  12: "stridelab",
};

export function createSeedProducts() {
  return PRODUCTS.map((item) => ({
    ...item,
    brand: PRODUCT_BRAND_MAP[item.id] || "kino-optical",
    status: "Active",
  }));
}

export function createSeedCategories() {
  return CATEGORIES.map((cat) => ({ ...cat, status: "Active" }));
}

export function createSeedCoupons() {
  return Object.values(COUPONS).map((coupon) => ({
    ...coupon,
    active: true,
    usageCount: coupon.code === "KINO20" ? 142 : coupon.code === "SAVE10" ? 98 : 64,
  }));
}

export const SEED_SETTINGS = {
  ...STORE_INFO,
  announcement: "Free shipping over ৳24,000 · Use KINO20 for 20% off",
  allowCOD: true,
  maintenanceMode: false,
};

export const DEMO_CREDENTIALS = {
  user: {
    email: "nusrat@kino.com.bd",
    password: "kino1234",
    label: "Demo Customer",
    name: "Nusrat Jahan",
  },
  admin: {
    email: "admin@kino.com.bd",
    password: "admin1234",
    label: "Demo Admin",
    name: "Wasif Hasan",
  },
};

export const SEED_USERS = [
  {
    id: "u-nusrat",
    name: "Nusrat Jahan",
    email: "nusrat@kino.com.bd",
    password: "kino1234",
    role: "user",
    status: "Active",
    phone: "+880 1711-234567",
    dob: "1996-04-18",
    tier: "Gold Member",
    joinedAt: "Jan 14, 2026",
    bio: "Product designer & weekend travel photographer based in Dhaka.",
    preferences: {
      newsletter: true,
      smsTracking: true,
      priceDropAlerts: true,
    },
    addresses: [
      {
        id: "addr-1",
        label: "Home",
        recipient: "Nusrat Jahan",
        phone: "+880 1711-234567",
        street: "House 18, Road 7, Dhanmondi",
        city: "Dhaka",
        region: "Dhaka Division",
        postalCode: "1205",
        country: "Bangladesh",
        isDefault: true,
      },
      {
        id: "addr-2",
        label: "Office",
        recipient: "Nusrat Jahan",
        phone: "+880 1711-234567",
        street: "Level 6, House 42, Road 11, Banani",
        city: "Dhaka",
        region: "Dhaka Division",
        postalCode: "1213",
        country: "Bangladesh",
        isDefault: false,
      },
    ],
  },
  {
    id: "u-admin",
    name: "Wasif Hasan",
    email: "admin@kino.com.bd",
    password: "admin1234",
    role: "admin",
    status: "Active",
    phone: "+880 1711-000194",
    dob: "1994-09-10",
    tier: "Administrator",
    joinedAt: "Oct 01, 2025",
    bio: "Managing catalog curation, fulfillment, and storefront operations at KINO.",
    preferences: {
      newsletter: true,
      smsTracking: true,
      priceDropAlerts: false,
    },
    addresses: [
      {
        id: "addr-a1",
        label: "Studio HQ",
        recipient: "Wasif Hasan",
        phone: "+880 1711-000194",
        street: "House 24, Road 11, Banani",
        city: "Dhaka",
        region: "Dhaka Division",
        postalCode: "1213",
        country: "Bangladesh",
        isDefault: true,
      },
    ],
  },
  {
    id: "u-tanvir",
    name: "Tanvir Ahmed",
    email: "tanvir@example.com",
    password: "user1234",
    role: "user",
    status: "Active",
    phone: "+880 1819-445512",
    dob: "1993-11-02",
    tier: "Member",
    joinedAt: "Mar 22, 2026",
    bio: "Tech reviewer & studio minimalist in Chattogram.",
    preferences: { newsletter: true, smsTracking: true, priceDropAlerts: false },
    addresses: [
      {
        id: "addr-t1",
        label: "Home",
        recipient: "Tanvir Ahmed",
        phone: "+880 1819-445512",
        street: "Flat 4B, Agrabad Access Road",
        city: "Chattogram",
        region: "Chattogram Division",
        postalCode: "4100",
        country: "Bangladesh",
        isDefault: true,
      },
    ],
  },
  {
    id: "u-farhana",
    name: "Farhana Kabir",
    email: "farhana@example.com",
    password: "user1234",
    role: "user",
    status: "Active",
    phone: "+880 1912-887766",
    dob: "1998-07-24",
    tier: "Gold Member",
    joinedAt: "May 09, 2026",
    bio: "Skincare enthusiast and interior stylist in Sylhet.",
    preferences: { newsletter: true, smsTracking: false, priceDropAlerts: true },
    addresses: [
      {
        id: "addr-f1",
        label: "Home",
        recipient: "Farhana Kabir",
        phone: "+880 1912-887766",
        street: "Zindabazar Main Road, House 12",
        city: "Sylhet",
        region: "Sylhet Division",
        postalCode: "3100",
        country: "Bangladesh",
        isDefault: true,
      },
    ],
  },
  {
    id: "u-rafiq",
    name: "Rafiq Islam",
    email: "rafiq@example.com",
    password: "user1234",
    role: "user",
    status: "Active",
    phone: "+880 1611-778899",
    dob: "1991-02-15",
    tier: "Member",
    joinedAt: "Aug 03, 2026",
    bio: "Outdoor hiker and documentary hobbyist.",
    preferences: { newsletter: false, smsTracking: true, priceDropAlerts: false },
    addresses: [
      {
        id: "addr-r1",
        label: "Home",
        recipient: "Rafiq Islam",
        phone: "+880 1611-778899",
        street: "House 9, Road 14, Uttara Sector 7",
        city: "Dhaka",
        region: "Dhaka Division",
        postalCode: "1230",
        country: "Bangladesh",
        isDefault: true,
      },
    ],
  },
];

export const SEED_ORDERS = [
  {
    orderNumber: "KN-849201",
    userId: "u-nusrat",
    customerName: "Nusrat Jahan",
    email: "nusrat@kino.com.bd",
    addressLine: "House 18, Road 7, Dhanmondi, Dhaka, Dhaka Division, 1205",
    country: "Bangladesh",
    placedAt: "Nov 14, 2026",
    status: "Delivered",
    deliveryLabel: "Same-Day Dhaka",
    deliveryEta: "Within 24 hours",
    payment: "bKash Mobile Banking",
    couponCode: "KINO20",
    subtotal: 723,
    discount: 144.6,
    shipping: 38,
    tax: 47.72,
    total: 664.12,
    itemCount: 2,
    lineItems: [
      { productId: 1, image: "product-1.jpg", name: "Apex M4 Mirrorless Camera", quantity: 1, size: "Body + 14-50mm", color: "Black", unitPrice: 649 },
      { productId: 8, image: "product-8.jpg", name: "Daily Barrier Skincare Trio", quantity: 1, size: "Full Size Set", color: "Fragrance-Free", unitPrice: 74 },
    ],
  },
  {
    orderNumber: "KN-837412",
    userId: "u-nusrat",
    customerName: "Nusrat Jahan",
    email: "nusrat@kino.com.bd",
    addressLine: "Level 6, House 42, Road 11, Banani, Dhaka, Dhaka Division, 1213",
    country: "Bangladesh",
    placedAt: "Oct 26, 2026",
    status: "Shipped",
    deliveryLabel: "Standard Nationwide",
    deliveryEta: "2–4 business days",
    payment: "Credit or Debit Card",
    couponCode: "",
    subtotal: 154,
    discount: 0,
    shipping: 12,
    tax: 12.71,
    total: 178.71,
    itemCount: 2,
    lineItems: [
      { productId: 7, image: "product-7.jpg", name: "Noir Lace-Trim Boho Blouse", quantity: 1, size: "M", color: "Black", unitPrice: 92 },
      { productId: 10, image: "cat-1.jpg", name: "Draped Off-Shoulder Knit Top", quantity: 1, size: "S", color: "Cream", unitPrice: 62 },
    ],
  },
  {
    orderNumber: "KN-812904",
    userId: "u-tanvir",
    customerName: "Tanvir Ahmed",
    email: "tanvir@example.com",
    addressLine: "Flat 4B, Agrabad Access Road, Chattogram, 4100",
    country: "Bangladesh",
    placedAt: "Nov 18, 2026",
    status: "Processing",
    deliveryLabel: "Express Air",
    deliveryEta: "1–2 business days",
    payment: "Nagad",
    couponCode: "SAVE10",
    subtotal: 429,
    discount: 42.9,
    shipping: 24,
    tax: 31.85,
    total: 441.95,
    itemCount: 1,
    lineItems: [
      { productId: 9, image: "product-9.jpg", name: "Atelier Ribbed Executive Chair", quantity: 1, size: "High Back", color: "Teal Blue", unitPrice: 429 },
    ],
  },
  {
    orderNumber: "KN-804155",
    userId: "u-farhana",
    customerName: "Farhana Kabir",
    email: "farhana@example.com",
    addressLine: "Zindabazar Main Road, House 12, Sylhet, 3100",
    country: "Bangladesh",
    placedAt: "Nov 22, 2026",
    status: "Pending",
    deliveryLabel: "Standard Nationwide",
    deliveryEta: "2–4 business days",
    payment: "Cash on Delivery",
    couponCode: "",
    subtotal: 165,
    discount: 0,
    shipping: 12,
    tax: 13.61,
    total: 190.61,
    itemCount: 1,
    lineItems: [
      { productId: 3, image: "product-3.jpg", name: "Sienna Ceramic Ginger Jar Lamp", quantity: 1, size: 'Standard 26"', color: "Espresso", unitPrice: 165 },
    ],
  },
  {
    orderNumber: "KN-798320",
    userId: "u-rafiq",
    customerName: "Rafiq Islam",
    email: "rafiq@example.com",
    addressLine: "House 9, Road 14, Uttara Sector 7, Dhaka, 1230",
    country: "Bangladesh",
    placedAt: "Nov 05, 2026",
    status: "Delivered",
    deliveryLabel: "Standard Nationwide",
    deliveryEta: "2–4 business days",
    payment: "bKash Mobile Banking",
    couponCode: "FREESHIP",
    subtotal: 112,
    discount: 0,
    shipping: 0,
    tax: 9.24,
    total: 121.24,
    itemCount: 1,
    lineItems: [
      { productId: 12, image: "cat-3.jpg", name: "Ridge Trail All-Terrain Shoes", quantity: 1, size: "L", color: "Olive", unitPrice: 112 },
    ],
  },
];

export const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export function createSeedReviews() {
  const seeded = [];
  let idx = 1;
  for (const product of PRODUCTS) {
    for (const rev of product.reviews || []) {
      seeded.push({
        id: `rev-${idx++}`,
        productId: product.id,
        productName: product.name,
        userId: idx % 2 === 0 ? "u-tanvir" : "u-farhana",
        author: rev.author,
        date: rev.date,
        rating: rev.rating,
        text: rev.text,
        status: "Approved",
      });
    }
  }
  // Ensure Demo Customer (Nusrat Jahan) already has rich provided reviews
  seeded.unshift(
    {
      id: "rev-nusrat-1",
      productId: 1,
      productName: "Apex M4 Mirrorless Camera",
      userId: "u-nusrat",
      author: "Nusrat Jahan",
      date: "Nov 16, 2026",
      rating: 5,
      text: "Same-day delivery inside Dhaka blew me away. Manual dials feel solid and low-light portraits look super clean.",
      status: "Approved",
    },
    {
      id: "rev-nusrat-2",
      productId: 8,
      productName: "Daily Barrier Skincare Trio",
      userId: "u-nusrat",
      author: "Nusrat Jahan",
      date: "Nov 15, 2026",
      rating: 5,
      text: "Gentle cleanser and rich moisturizer calmed my skin within a few days with zero heavy fragrance.",
      status: "Approved",
    },
    {
      id: "rev-nusrat-3",
      productId: 10,
      productName: "Draped Off-Shoulder Knit Top",
      userId: "u-nusrat",
      author: "Nusrat Jahan",
      date: "Oct 30, 2026",
      rating: 4,
      text: "Gorgeous drape and very breathable fabric. Fold stays neatly in place all evening.",
      status: "Approved",
    }
  );
  return seeded;
}

export const REVENUE_CHART_DATA = [
  { label: "Jun", value: 38 },
  { label: "Jul", value: 52 },
  { label: "Aug", value: 46 },
  { label: "Sep", value: 68 },
  { label: "Oct", value: 84 },
  { label: "Nov", value: 96 },
];
