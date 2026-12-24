"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ScrollShadow } from "@heroui/react";
import { CURRENCIES } from "../lib/catalog";
import {
  AVAILABLE_IMAGES,
  COURIER_PARTNERS,
  MEMBERSHIP_TIERS,
  ORDER_STATUSES,
  VENDOR_LOGOS,
  getMembershipBadgeClass,
  getSuggestedTier,
  normalizeOrderTracking,
} from "../lib/seed-data";
import {
  CategoryInventoryChart,
  CouponPerformanceChart,
  MembershipTierChart,
  OrderStatusDonut,
  PaymentMethodsChart,
  RevenueOrdersChart,
  ReviewRatingsChart,
} from "./admin-charts";
import {
  IconAlert,
  IconArrowRight,
  IconAward,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconDashboard,
  IconEdit,
  IconEye,
  IconLayers,
  IconLogOut,
  IconMail,
  IconMenu,
  IconPackage,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShield,
  IconStar,
  IconTag,
  IconTrash,
  IconTruck,
  IconUsers,
  IconX,
} from "./icons";
import { ConfirmDeleteModal, Modal } from "./modals";
import { OrderTrackingPanel } from "./order-tracking";
import { useStore } from "./storefront-context";
import { EmptyState, Pagination, RatingStars, SearchField } from "./ui";

const ADMIN_NAV_GROUPS = [
  {
    label: "Main",
    items: [
      { id: "overview", label: "Overview", icon: IconDashboard, desc: "Live revenue, orders, inventory & channel analytics" },
      { id: "activity", label: "Activity Log", icon: IconClock, desc: "Audit trail of admin and storefront actions" },
    ],
  },
  {
    label: "Catalog",
    items: [
      { id: "products", label: "Products", icon: IconPackage, desc: "Create, edit, publish, or remove catalog SKUs" },
      { id: "categories", label: "Categories", icon: IconLayers, desc: "Organize storefront departments & slugs" },
      { id: "brands", label: "Brands", icon: IconShield, desc: "Manage partner brands & origins" },
      { id: "inventory", label: "Inventory", icon: IconAlert, desc: "Monitor stock health & restock low SKUs quickly" },
    ],
  },
  {
    label: "Sales & Customers",
    items: [
      { id: "orders", label: "Orders", icon: IconTag, desc: "Inspect receipts, change status & export CSV" },
      { id: "tracking", label: "Order Tracking", icon: IconTruck, desc: "Assign couriers, tracking IDs & checkpoints" },
      { id: "users", label: "Users", icon: IconUsers, desc: "Manage roles, status & customer profiles" },
      { id: "memberships", label: "Membership", icon: IconAward, desc: "Review upgrade requests & tier status" },
      { id: "messages", label: "Messages", icon: IconMail, desc: "Respond to customer inquiries from /contact" },
    ],
  },
  {
    label: "Marketing & Content",
    items: [
      { id: "coupons", label: "Coupons", icon: IconTag, desc: "Create and toggle promo codes" },
      { id: "reviews", label: "Reviews", icon: IconStar, desc: "Moderate product reviews & visibility" },
    ],
  },
  {
    label: "System",
    items: [
      { id: "settings", label: "Store Settings", icon: IconSettings, desc: "Store info, shipping thresholds & demo reset" },
    ],
  },
];

const ALL_ADMIN_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

const TRACKING_CHECKPOINT_PRESETS = [
  { status: "Processing", title: "Packed & Quality Verified", location: "Banani Studio Hub, Dhaka", note: "Parcel sealed and ready for courier pickup." },
  { status: "Shipped", title: "Picked Up by Courier", location: "Mohakhali Sorting Hub, Dhaka", note: "Scanned into regional dispatch line-haul." },
  { status: "Shipped", title: "Out for Delivery", location: "Local Delivery Hub", note: "Rider assigned and en route to recipient." },
  { status: "Delivered", title: "Delivered to Recipient", location: "Customer Address", note: "Signed and confirmed delivered." },
];

const PRODUCT_SUGGESTIONS = [
  {
    label: "ANC Headphones",
    name: "Kino Studio ANC Headphones",
    sku: "KN-AUD-14",
    category: "electronics",
    price: 189,
    compareAt: 229,
    stock: 18,
    badge: "New",
    color: "black",
    colorsText: "Black, Silver, Slate",
    sizesText: "One Size",
    image: "product-1.jpg",
    shortDescription: "Active noise-cancelling studio headphones with 38-hour battery and memory foam earcups.",
  },
  {
    label: "Merino Cardigan",
    name: "Nordic Merino Knit Cardigan",
    sku: "KN-APP-15",
    category: "clothing",
    price: 88,
    compareAt: 112,
    stock: 22,
    badge: "Best Seller",
    color: "white",
    colorsText: "Ivory, Cream, Black",
    sizesText: "S, M, L, XL",
    image: "product-7.jpg",
    shortDescription: "Fine-gauge breathable merino knit with horn buttons and relaxed tailored drape.",
  },
  {
    label: "Desk Lamp",
    name: "Solis Matte Arc Desk Lamp",
    sku: "KN-HOM-16",
    category: "home-living",
    price: 118,
    compareAt: 145,
    stock: 10,
    badge: "Featured",
    color: "black",
    colorsText: "Espresso, Black, Ivory",
    sizesText: "Standard",
    image: "product-3.jpg",
    shortDescription: "Warm dimmable architectural desk lamp crafted with brushed aluminum and weighted base.",
  },
  {
    label: "Travel Tote",
    name: "Atelier Leather Weekender Tote",
    sku: "KN-BAG-17",
    category: "accessories",
    price: 156,
    compareAt: 195,
    stock: 6,
    badge: "Limited",
    color: "black",
    colorsText: "Black, Espresso, Olive",
    sizesText: "One Size",
    image: "product-6.jpg",
    shortDescription: "Full-grain travel tote with padded 16\" laptop sleeve and weather-resistant lining.",
  },
];

const CATEGORY_SUGGESTIONS = [
  { label: "Audio & Studio", name: "Audio & Studio", slug: "audio-studio", description: "Headphones, microphones, and minimalist desktop speakers.", image: "product-1.jpg" },
  { label: "Desk & Workspace", name: "Desk & Workspace", slug: "workspace", description: "Ergonomic seating, task lighting, and desk organizers.", image: "product-9.jpg" },
  { label: "Travel & Bags", name: "Travel & Bags", slug: "travel-bags", description: "Carry-on essentials, leather totes, and packing cubes.", image: "cat-2.jpg" },
  { label: "Smart Living", name: "Smart Living", slug: "smart-living", description: "Modern connected accessories for calm everyday homes.", image: "product-6.jpg" },
];

const BRAND_SUGGESTIONS = [
  { label: "Dhaka Loom Co.", name: "Dhaka Loom Co.", origin: "Bangladesh", logo: "vendor-2.jpg", description: "Heritage woven textiles and heavyweight organic knitwear crafted in Dhaka." },
  { label: "Kino Acoustics", name: "Kino Acoustics", origin: "Japan", logo: "vendor-1.jpg", description: "Precision personal audio gear tuned for balanced studio clarity." },
  { label: "Monolith Studio", name: "Monolith Studio", origin: "Germany", logo: "vendor-3.jpg", description: "Architectural workspace furniture and matte anodized desk objects." },
  { label: "Lumen Craft", name: "Lumen Craft", origin: "Sweden", logo: "vendor-8.jpg", description: "Warm low-glare home lighting inspired by Scandinavian interiors." },
];

const COUPON_SUGGESTIONS = [
  { code: "DHAKA15", type: "percent", value: 15, label: "15% off Dhaka delivery orders" },
  { code: "WELCOME10", type: "percent", value: 10, label: "10% off your first order" },
  { code: "WINTER25", type: "percent", value: 25, label: "25% off seasonal edit" },
  { code: "SHIPFREE", type: "shipping", value: 0, label: "Free standard shipping nationwide" },
];

const FIELD_COMMON_SUGGESTIONS = {
  product: {
    names: [
      "Studio Wireless Headphones",
      "Organic Cotton Hoodie",
      "Matte Arc Desk Lamp",
      "Leather Weekender Tote",
      "Minimalist Ceramic Mug",
    ],
    skus: ["KN-ELC-21", "KN-APP-22", "KN-HOM-23", "KN-ACC-24"],
    badges: ["New", "Sale", "Best Seller", "Limited", "Featured", "Restocked"],
    prices: [29, 49, 79, 99, 149, 199],
    stocks: [5, 10, 25, 50, 100],
    colors: ["Black", "White", "Ivory", "Slate", "Navy", "Olive", "Espresso"],
    colorBundles: ["Black, White", "Black, Ivory, Slate", "Espresso, Olive"],
    sizes: ["XS", "S", "M", "L", "XL", "One Size", "Standard"],
    sizeBundles: ["XS, S, M, L, XL", "S, M, L"],
    descriptions: [
      { label: "Everyday essential", value: "Minimalist daily essential crafted from durable, thoughtfully sourced materials." },
      { label: "Studio audio", value: "Balanced studio-grade acoustics with comfortable all-day cushions and USB-C fast charge." },
      { label: "Organic knitwear", value: "Breathable heavyweight organic weave finished with a relaxed tailored silhouette." },
      { label: "Fast BD shipping", value: "Quality-checked at our Dhaka studio with 24–72 hour delivery nationwide." },
    ],
  },
  category: {
    names: ["Home Lighting", "Audio & Studio", "Desk & Workspace", "Travel & Bags", "Smart Living", "Knitwear"],
    slugs: ["home-lighting", "audio-studio", "workspace", "travel-bags", "smart-living", "knitwear"],
    descriptions: [
      { label: "Modern living", value: "Curated essentials designed for calm, modern living." },
      { label: "Daily comfort", value: "Clean silhouettes built for effortless daily comfort." },
      { label: "Workspace tools", value: "Studio-grade lighting and tools for focused desks." },
      { label: "Travel ready", value: "Weather-ready carry goods engineered for movement." },
    ],
  },
  brand: {
    names: ["Dhaka Loom Co.", "Kino Acoustics", "Monolith Studio", "Lumen Craft", "Atelier North", "Bengal Craft House"],
    origins: ["Bangladesh", "Japan", "Germany", "Sweden", "Denmark", "Italy", "South Korea"],
    descriptions: [
      { label: "Dhaka craft", value: "Heritage craft and contemporary essentials woven in Dhaka." },
      { label: "Minimal hardware", value: "Precision hardware engineered for calm, long-lasting utility." },
      { label: "Small-batch", value: "Small-batch goods finished using natural organic fibers." },
      { label: "Warm design", value: "Functional silhouettes balanced with tactile matte finishes." },
    ],
  },
  coupon: {
    codes: ["WELCOME10", "DHAKA15", "EID20", "WINTER25", "VIP30", "SHIPFREE"],
    percents: [5, 10, 15, 20, 25, 30],
    labels: [
      "Welcome discount for first orders",
      "15% off Dhaka delivery orders",
      "Seasonal edit member offer",
      "Limited-time flash savings",
      "Free standard shipping nationwide",
    ],
  },
  tracking: {
    etas: ["Today by 8 PM", "Tomorrow by 6 PM", "In 2 business days", "In 3–5 business days"],
    titles: [
      "Order confirmed",
      "Packed at warehouse",
      "Picked up by courier",
      "Arrived at Dhaka hub",
      "Out for delivery",
      "Delivered",
    ],
    locations: [
      "Banani Studio Hub, Dhaka",
      "Uttara Sorting Center",
      "Dhanmondi Dispatch Point",
      "Chattogram Central Hub",
      "Sylhet Regional Hub",
      "Customer Address",
    ],
    notes: [
      { label: "QC passed", value: "Quality check passed and parcel sealed." },
      { label: "Rider assigned", value: "Rider assigned — will call before arrival." },
      { label: "In transit", value: "Dispatched and in transit to destination hub." },
      { label: "Received", value: "Delivered and received at customer doorstep." },
    ],
  },
  settings: {
    taglines: [
      "Curated Goods & Everyday Design",
      "Modern Lifestyle Store — Dhaka",
      "Minimalist Essentials, Delivered Nationwide",
    ],
    announcements: [
      { label: "Free delivery", value: "Free delivery on orders over ৳6,000 across Bangladesh." },
      { label: "Winter edit", value: "Winter Edit is live — up to 25% off selected essentials." },
      { label: "Same-day Dhaka", value: "Same-day courier dispatch available inside Dhaka city." },
    ],
    phones: ["+880 1711-000194", "+880 9612-550100"],
    hours: ["Sat–Thu, 10 AM – 8 PM", "Daily, 9 AM – 9 PM", "Mon–Fri, 10 AM – 7 PM"],
    freeThresholds: [50, 75, 100, 120],
    flatShippings: [5, 8, 10, 12],
    taxRates: [0, 0.05, 0.075, 0.0825, 0.1],
  },
};

function parseCommaTokens(text) {
  return String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toggleCommaToken(text, token) {
  const tokens = parseCommaTokens(text);
  const exists = tokens.some((t) => t.toLowerCase() === token.toLowerCase());
  const next = exists
    ? tokens.filter((t) => t.toLowerCase() !== token.toLowerCase())
    : [...tokens, token];
  return next.join(", ");
}

function FieldSuggestions({
  label = "Common",
  items = [],
  value = "",
  onSelect,
  mode = "single",
  onClear,
  clearLabel = "Clear",
  bundles = [],
  onSelectBundle,
  disabled = false,
}) {
  if (disabled) return null;
  const activeTokens = mode === "comma" ? parseCommaTokens(value).map((t) => t.toLowerCase()) : [];

  const isSelected = (itemValue) => {
    if (mode === "comma") return activeTokens.includes(String(itemValue).toLowerCase());
    return String(value ?? "").trim().toLowerCase() === String(itemValue).trim().toLowerCase();
  };

  return (
    <div className="field-suggest" role="group" aria-label={`${label} suggestions`}>
      <span className="field-suggest-label">{label}:</span>
      {items.map((raw) => {
        const item = typeof raw === "object" && raw !== null ? raw : { label: String(raw), value: raw };
        const selected = isSelected(item.value);
        return (
          <button
            key={String(item.label) + String(item.value)}
            type="button"
            className={`field-suggest-chip ${selected ? "is-active" : ""}`}
            aria-pressed={selected}
            onClick={() => onSelect(item.value)}
            title={mode === "comma" ? `Toggle "${item.label}"` : `Use "${item.value}"`}
          >
            {item.label}
          </button>
        );
      })}
      {bundles.length > 0 && onSelectBundle && (
        <>
          <span className="field-suggest-divider" aria-hidden="true" />
          {bundles.map((b) => {
            const active = String(value ?? "").trim().toLowerCase() === String(b).trim().toLowerCase();
            return (
              <button
                key={b}
                type="button"
                className={`field-suggest-chip ${active ? "is-active" : ""}`}
                aria-pressed={active}
                onClick={() => onSelectBundle(b)}
                title={`Replace with "${b}"`}
              >
                Set: {b}
              </button>
            );
          })}
        </>
      )}
      {onClear && String(value ?? "").trim() !== "" && (
        <button
          type="button"
          className="field-suggest-chip is-muted"
          onClick={onClear}
        >
          {clearLabel}
        </button>
      )}
    </div>
  );
}

const PROD_PAGE_SIZE = 6;
const CAT_PAGE_SIZE = 4;
const BRAND_PAGE_SIZE = 4;
const ORDER_PAGE_SIZE = 5;
const USER_PAGE_SIZE = 5;
const MEM_REQ_PAGE_SIZE = 4;
const MSG_PAGE_SIZE = 4;
const ACT_PAGE_SIZE = 5;
const COUPON_PAGE_SIZE = 5;
const REVIEW_PAGE_SIZE = 6;

function statusBadge(status) {
  if (status === "Delivered" || status === "Active" || status === "Approved") return "badge-success";
  if (status === "Shipped") return "badge-info";
  if (status === "Processing" || status === "Pending") return "badge-accent";
  if (status === "Cancelled" || status === "Rejected" || status === "Suspended" || status === "Hidden") return "badge-discount";
  return "badge-muted";
}

export function AdminView() {
  const {
    currentUser,
    isAdmin,
    logout,
    products,
    categories,
    brands,
    orders,
    users,
    membershipRequests,
    messages,
    activityLog,
    coupons,
    reviews,
    storeSettings,
    currency,
    setCurrency,
    money,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    addBrand,
    updateBrand,
    deleteBrand,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    updateOrderStatus,
    updateOrderTracking,
    updateUserRole,
    updateUserTier,
    reviewMembershipRequest,
    replyToMessage,
    updateMessageStatus,
    deleteMessage,
    restockProduct,
    toggleUserStatus,
    setReviewStatus,
    deleteReview,
    updateStoreSettings,
    resetDemoData,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [alertFilter, setAlertFilter] = useState("all");
  const [globalSearch, setGlobalSearch] = useState("");
  const alertsRef = useRef(null);
  const quickAddRef = useRef(null);

  const [catQuery, setCatQuery] = useState("");
  const [catPage, setCatPage] = useState(1);
  const [brandQuery, setBrandQuery] = useState("");
  const [brandPage, setBrandPage] = useState(1);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyId, setOpenReplyId] = useState("");

  const [invFilter, setInvFilter] = useState("all");
  const [invQuery, setInvQuery] = useState("");
  const [invPage, setInvPage] = useState(1);
  const [msgFilter, setMsgFilter] = useState("All");
  const [msgQuery, setMsgQuery] = useState("");
  const [msgPage, setMsgPage] = useState(1);
  const [actFilter, setActFilter] = useState("All");
  const [actQuery, setActQuery] = useState("");
  const [actPage, setActPage] = useState(1);
  const [orderQuery, setOrderQuery] = useState("");
  const [orderSort, setOrderSort] = useState("newest");
  const [userQuery, setUserQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("All");
  const [userTierFilter, setUserTierFilter] = useState("All");
  const [userOrderFilter, setUserOrderFilter] = useState("All");
  const [userSpendFilter, setUserSpendFilter] = useState("All");
  const [userSort, setUserSort] = useState("default");
  const [inspectUserId, setInspectUserId] = useState("");
  const [memReqPage, setMemReqPage] = useState(1);
  const [couponQuery, setCouponQuery] = useState("");
  const [couponStatusFilter, setCouponStatusFilter] = useState("All");
  const [reviewQuery, setReviewQuery] = useState("");
  const [reviewRatingFilter, setReviewRatingFilter] = useState("All");

  useEffect(() => {
    function onOutside(event) {
      if (alertsRef.current && !alertsRef.current.contains(event.target)) {
        setAlertsOpen(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(event.target)) {
        setQuickAddOpen(false);
      }
    }
    function onKey(event) {
      if (event.key === "Escape") {
        setAlertsOpen(false);
        setQuickAddOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  const [prodQuery, setProdQuery] = useState("");
  const [prodCat, setProdCat] = useState("all");
  const [prodStatusFilter, setProdStatusFilter] = useState("all");
  const [prodSort, setProdSort] = useState("default");
  const [prodPage, setProdPage] = useState(1);

  const [orderFilter, setOrderFilter] = useState("All");
  const [orderPage, setOrderPage] = useState(1);
  const [orderModal, setOrderModal] = useState(null);

  const [trackQuery, setTrackQuery] = useState("");
  const [trackStatusFilter, setTrackStatusFilter] = useState("All");
  const [trackPage, setTrackPage] = useState(1);
  const [trackingModalOrder, setTrackingModalOrder] = useState(null);
  const [trackForm, setTrackForm] = useState({
    courier: COURIER_PARTNERS[0],
    trackingCode: "",
    status: "Processing",
    deliveryEta: "",
    eventTitle: "",
    eventLocation: "Banani Studio Hub, Dhaka",
    eventNote: "",
  });

  const [userPage, setUserPage] = useState(1);
  const [memberTierFilter, setMemberTierFilter] = useState("All");
  const [memberQuery, setMemberQuery] = useState("");
  const [memberPage, setMemberPage] = useState(1);
  const [couponPage, setCouponPage] = useState(1);

  const [reviewFilter, setReviewFilter] = useState("All");
  const [reviewPage, setReviewPage] = useState(1);

  // Centralized delete confirmation modal state
  const [confirmState, setConfirmState] = useState(null);

  // Product modal
  const [prodModal, setProdModal] = useState(false);
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    sku: "",
    category: "electronics",
    brand: "kino-optical",
    price: 100,
    compareAt: 130,
    stock: 10,
    badge: "New",
    color: "black",
    colorsText: "Black, White",
    sizesText: "Standard",
    image: "product-1.jpg",
    status: "Active",
    shortDescription: "",
  });

  // Category modal
  const [catModal, setCatModal] = useState(false);
  const [editingCatSlug, setEditingCatSlug] = useState(null);
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: "cat-1.jpg",
    status: "Active",
  });

  // Brand modal
  const [brandModal, setBrandModal] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState(null);
  const [brandForm, setBrandForm] = useState({
    name: "",
    origin: "Bangladesh",
    logo: "vendor-1.jpg",
    description: "",
    status: "Active",
  });

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: "",
    type: "percent",
    value: 15,
    label: "",
  });

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState(null);
  const [prodFormError, setProdFormError] = useState("");
  const [catFormError, setCatFormError] = useState("");
  const [brandFormError, setBrandFormError] = useState("");
  const [couponFormError, setCouponFormError] = useState("");

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Cancelled");
    const revenue = validOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const lowStock = products.filter((p) => p.stock <= 8);
    const avgRating = reviews.length
      ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length
      : 4.8;
    return {
      revenue,
      orderCount: orders.length,
      activeProds: products.filter((p) => p.status !== "Draft").length,
      lowStock,
      avgRating,
    };
  }, [orders, products, reviews]);

  if (!currentUser || !isAdmin) {
    return (
      <div className="admin-auth-wall">
        <div className="admin-auth-card">
          <div
            className="admin-sb-tile"
            style={{ width: 52, height: 52, fontSize: 22, margin: "0 auto 16px", borderRadius: 14 }}
          >
            K
          </div>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>
            {currentUser ? "Admin Access Required" : "KINO Admin Console"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--ink-secondary)", marginBottom: 20, lineHeight: 1.55 }}>
            Sign in with the demo administrator account (<strong>admin@kino.com.bd</strong> / <strong>admin1234</strong>) to access store operations, tracking, inventory, and memberships.
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            <Link href="/login?next=/admin" className="btn btn-primary btn-lg btn-block">
              Sign In as Admin
            </Link>
            <Link href="/" className="btn btn-outline btn-block">
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeSettings = settingsDraft || storeSettings;

  // Filtered + paginated datasets
  const filteredProducts = products
    .filter((p) => {
      const q = prodQuery.trim().toLowerCase();
      const matchQ = !q || `${p.name} ${p.sku} ${p.categoryLabel} ${p.brand || ""}`.toLowerCase().includes(q);
      const matchCat = prodCat === "all" || p.category === prodCat;
      const matchStatus = prodStatusFilter === "all" || (p.status || "Active") === prodStatusFilter;
      return matchQ && matchCat && matchStatus;
    })
    .sort((a, b) => {
      if (prodSort === "price-asc") return a.price - b.price;
      if (prodSort === "price-desc") return b.price - a.price;
      if (prodSort === "stock-asc") return a.stock - b.stock;
      if (prodSort === "rating-desc") return b.rating - a.rating;
      return a.id - b.id;
    });
  const safeProdPage = Math.min(prodPage, Math.max(1, Math.ceil(filteredProducts.length / PROD_PAGE_SIZE)));
  const prodStart = (safeProdPage - 1) * PROD_PAGE_SIZE;
  const pagedProducts = filteredProducts.slice(prodStart, prodStart + PROD_PAGE_SIZE);

  const normalizedOrders = orders.map(normalizeOrderTracking);
  const ordQ = orderQuery.trim().toLowerCase();
  const filteredOrders = normalizedOrders
    .filter((o) => {
      const matchStatus = orderFilter === "All" || o.status === orderFilter;
      const matchQ =
        !ordQ ||
        `${o.orderNumber} ${o.email} ${o.customerName} ${o.trackingCode || ""}`.toLowerCase().includes(ordQ);
      return matchStatus && matchQ;
    })
    .sort((a, b) => {
      if (orderSort === "total-desc") return (Number(b.total) || 0) - (Number(a.total) || 0);
      if (orderSort === "total-asc") return (Number(a.total) || 0) - (Number(b.total) || 0);
      return 0;
    });
  const safeOrderPage = Math.min(orderPage, Math.max(1, Math.ceil(filteredOrders.length / ORDER_PAGE_SIZE)));
  const orderStart = (safeOrderPage - 1) * ORDER_PAGE_SIZE;
  const pagedOrders = filteredOrders.slice(orderStart, orderStart + ORDER_PAGE_SIZE);

  const enrichedUsers = users.map((u) => {
    const uOrders = orders.filter((o) => o.userId === u.id || o.email === u.email);
    const spend = uOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((s, o) => s + (Number(o.total) || 0), 0);
    return { ...u, orderCount: uOrders.length, totalSpend: spend, userOrders: uOrders };
  });

  const usrQ = userQuery.trim().toLowerCase();
  const filteredUsers = enrichedUsers
    .filter((u) => {
      const matchQ =
        !usrQ ||
        `${u.name} ${u.email} ${u.phone || ""} ${u.tier || ""} ${u.role || ""}`.toLowerCase().includes(usrQ);
      const matchRole = userRoleFilter === "All" || u.role === userRoleFilter;
      const matchTier = userTierFilter === "All" || (u.tier || "Member") === userTierFilter;
      const matchOrders =
        userOrderFilter === "All" ||
        (userOrderFilter === "0" && u.orderCount === 0) ||
        (userOrderFilter === "1+" && u.orderCount >= 1) ||
        (userOrderFilter === "2+" && u.orderCount >= 2);
      const matchSpend =
        userSpendFilter === "All" ||
        (userSpendFilter === "under-150" && u.totalSpend < 150) ||
        (userSpendFilter === "150-500" && u.totalSpend >= 150 && u.totalSpend <= 500) ||
        (userSpendFilter === "over-500" && u.totalSpend > 500);
      return matchQ && matchRole && matchTier && matchOrders && matchSpend;
    })
    .sort((a, b) => {
      if (userSort === "spend-desc") return b.totalSpend - a.totalSpend || b.orderCount - a.orderCount;
      if (userSort === "spend-asc") return a.totalSpend - b.totalSpend || a.orderCount - b.orderCount;
      if (userSort === "orders-desc") return b.orderCount - a.orderCount || b.totalSpend - a.totalSpend;
      if (userSort === "orders-asc") return a.orderCount - b.orderCount || a.totalSpend - b.totalSpend;
      if (userSort === "name-asc") return a.name.localeCompare(b.name);
      return 0;
    });
  const safeUserPage = Math.min(userPage, Math.max(1, Math.ceil(filteredUsers.length / USER_PAGE_SIZE)));
  const userStart = (safeUserPage - 1) * USER_PAGE_SIZE;
  const pagedUsers = filteredUsers.slice(userStart, userStart + USER_PAGE_SIZE);
  const inspectedUser = inspectUserId
    ? enrichedUsers.find((u) => u.id === inspectUserId) || null
    : null;

  const cpQ = couponQuery.trim().toLowerCase();
  const filteredCoupons = coupons.filter((c) => {
    const matchQ = !cpQ || `${c.code} ${c.label}`.toLowerCase().includes(cpQ);
    const matchStatus =
      couponStatusFilter === "All" ||
      (couponStatusFilter === "Active" && c.active) ||
      (couponStatusFilter === "Paused" && !c.active);
    return matchQ && matchStatus;
  });
  const safeCouponPage = Math.min(couponPage, Math.max(1, Math.ceil(filteredCoupons.length / COUPON_PAGE_SIZE)));
  const couponStart = (safeCouponPage - 1) * COUPON_PAGE_SIZE;
  const pagedCoupons = filteredCoupons.slice(couponStart, couponStart + COUPON_PAGE_SIZE);

  const rvQ = reviewQuery.trim().toLowerCase();
  const filteredReviews = reviews.filter((r) => {
    const matchStatus = reviewFilter === "All" || r.status === reviewFilter;
    const matchRating =
      reviewRatingFilter === "All" ||
      (reviewRatingFilter === "5" && r.rating === 5) ||
      (reviewRatingFilter === "4" && r.rating === 4) ||
      (reviewRatingFilter === "3-" && r.rating <= 3);
    const matchQ = !rvQ || `${r.author} ${r.productName} ${r.text}`.toLowerCase().includes(rvQ);
    return matchStatus && matchRating && matchQ;
  });
  const safeReviewPage = Math.min(reviewPage, Math.max(1, Math.ceil(filteredReviews.length / REVIEW_PAGE_SIZE)));
  const reviewStart = (safeReviewPage - 1) * REVIEW_PAGE_SIZE;
  const pagedReviews = filteredReviews.slice(reviewStart, reviewStart + REVIEW_PAGE_SIZE);

  const liveOrderInspect = orderModal
    ? orders.find((o) => o.orderNumber === orderModal.orderNumber) || orderModal
    : null;

  const trackQ = trackQuery.trim().toLowerCase();
  const filteredTrackOrders = normalizedOrders.filter((o) => {
    const matchStatus = trackStatusFilter === "All" || o.status === trackStatusFilter;
    const matchQ =
      !trackQ ||
      `${o.orderNumber} ${o.trackingCode} ${o.customerName} ${o.courier}`.toLowerCase().includes(trackQ);
    return matchStatus && matchQ;
  });
  const safeTrackPage = Math.min(trackPage, Math.max(1, Math.ceil(filteredTrackOrders.length / ORDER_PAGE_SIZE)));
  const trackStart = (safeTrackPage - 1) * ORDER_PAGE_SIZE;
  const pagedTrackOrders = filteredTrackOrders.slice(trackStart, trackStart + ORDER_PAGE_SIZE);
  const liveTrackingOrder = trackingModalOrder
    ? normalizedOrders.find((o) => o.orderNumber === trackingModalOrder.orderNumber) || trackingModalOrder
    : null;

  function openTrackingModal(rawOrder) {
    const ord = normalizeOrderTracking(rawOrder);
    setTrackingModalOrder(ord);
    setTrackForm({
      courier: ord.courier || COURIER_PARTNERS[0],
      trackingCode: ord.trackingCode || "",
      status: ord.status || "Pending",
      deliveryEta: ord.deliveryEta || "",
      eventTitle: "",
      eventLocation: "Banani Studio Hub, Dhaka",
      eventNote: "",
    });
  }

  function handleSaveTracking(e) {
    e.preventDefault();
    if (!liveTrackingOrder) return;
    updateOrderTracking(liveTrackingOrder.orderNumber, trackForm);
    setTrackForm((curr) => ({ ...curr, eventTitle: "", eventNote: "" }));
  }

  const prodPreviewDiscount =
    Number(prodForm.compareAt) > Number(prodForm.price) && Number(prodForm.price) > 0
      ? Math.round(((Number(prodForm.compareAt) - Number(prodForm.price)) / Number(prodForm.compareAt)) * 100)
      : 0;

  function openNewProduct() {
    setEditingProdId(null);
    setProdForm({
      name: "",
      sku: "",
      category: categories[0]?.slug || "electronics",
      brand: brands[0]?.slug || "kino-optical",
      price: 99,
      compareAt: 129,
      stock: 12,
      badge: "New",
      color: "black",
      colorsText: "Black, White",
      sizesText: "S, M, L",
      image: "product-1.jpg",
      status: "Active",
      shortDescription: "",
    });
    setProdModal(true);
  }

  function openEditProduct(p) {
    setEditingProdId(p.id);
    setProdForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      brand: p.brand || brands[0]?.slug || "",
      price: p.price,
      compareAt: p.compareAt || 0,
      stock: p.stock,
      badge: p.badge || "",
      color: p.color || "black",
      colorsText: (p.colors || []).join(", "),
      sizesText: (p.sizes || []).join(", "),
      image: p.image,
      status: p.status || "Active",
      shortDescription: p.shortDescription || "",
    });
    setProdModal(true);
  }

  function handleSaveProduct(e) {
    e.preventDefault();
    setProdFormError("");
    const name = prodForm.name.trim();
    const price = Number(prodForm.price);
    const compareAt = Number(prodForm.compareAt);
    const stock = Number(prodForm.stock);
    if (name.length < 3) {
      setProdFormError("Product name must be at least 3 characters.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setProdFormError("Enter a valid price greater than 0.");
      return;
    }
    if (compareAt > 0 && compareAt < price) {
      setProdFormError("Compare-at price should be higher than the selling price (or 0 to disable).");
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      setProdFormError("Stock quantity cannot be negative.");
      return;
    }
    const payload = {
      name,
      sku: prodForm.sku.trim(),
      category: prodForm.category,
      brand: prodForm.brand,
      price,
      compareAt: Math.max(0, compareAt || 0),
      stock: Math.round(stock),
      badge: prodForm.badge.trim(),
      color: prodForm.color.trim().toLowerCase(),
      colors: prodForm.colorsText.split(",").map((s) => s.trim()).filter(Boolean),
      sizes: prodForm.sizesText.split(",").map((s) => s.trim()).filter(Boolean),
      image: prodForm.image,
      status: prodForm.status,
      shortDescription: prodForm.shortDescription.trim(),
    };
    if (editingProdId) updateProduct(editingProdId, payload);
    else addProduct(payload);
    setProdModal(false);
  }

  function handleSaveCategory(e) {
    e.preventDefault();
    setCatFormError("");
    if (!catForm.name.trim()) {
      setCatFormError("Please enter a category name.");
      return;
    }
    if (editingCatSlug) {
      updateCategory(editingCatSlug, catForm);
      setCatModal(false);
    } else {
      const res = addCategory(catForm);
      if (res && !res.ok) {
        setCatFormError(res.message || "Could not create category.");
        return;
      }
      setCatModal(false);
    }
  }

  function handleSaveBrand(e) {
    e.preventDefault();
    setBrandFormError("");
    if (!brandForm.name.trim()) {
      setBrandFormError("Please enter a partner brand name.");
      return;
    }
    if (editingBrandId) updateBrand(editingBrandId, brandForm);
    else addBrand(brandForm);
    setBrandModal(false);
  }

  function handleAddCoupon(e) {
    e.preventDefault();
    setCouponFormError("");
    if (couponForm.type === "percent" && (Number(couponForm.value) < 1 || Number(couponForm.value) > 80)) {
      setCouponFormError("Percent discount must be between 1% and 80%.");
      return;
    }
    const res = addCoupon(couponForm);
    if (!res.ok) {
      setCouponFormError(res.message || "Could not create promo code.");
      return;
    }
    setCouponForm({ code: "", type: "percent", value: 15, label: "" });
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    updateStoreSettings({
      ...activeSettings,
      freeShippingThreshold: Number(activeSettings.freeShippingThreshold) || 200,
      flatShipping: Number(activeSettings.flatShipping) || 12,
      taxRate: Number(activeSettings.taxRate) || 0,
    });
    setSettingsDraft(null);
  }

  const activeTabMeta = ALL_ADMIN_ITEMS.find((item) => item.id === tab) || ALL_ADMIN_ITEMS[0];
  const pendingOrdersCount = orders.filter((o) => o.status === "Pending").length;
  const activeShipmentsCount = orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length;
  const pendingUpgradesCount = membershipRequests.filter((r) => r.status === "Pending").length;
  const unreadMessagesCount = messages.filter((m) => m.status === "Unread").length;
  const totalAlertsCount = pendingOrdersCount + pendingUpgradesCount + unreadMessagesCount + metrics.lowStock.length;

  function goToTab(nextId) {
    setTab(nextId);
    setSidebarOpen(false);
    setAlertsOpen(false);
  }

  function handleGlobalSearch(event) {
    event.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith("KN-") || q.toUpperCase().startsWith("KNO-")) {
      setTrackQuery(q);
      goToTab("tracking");
    } else {
      setProdQuery(q);
      setProdPage(1);
      goToTab("products");
    }
  }

  function exportOrdersCsv() {
    const header = ["Order Number", "Customer", "Email", "Date", "Status", "Courier", "Tracking Code", "Payment", "Total (USD base)"];
    const rows = normalizedOrders.map((o) => [
      o.orderNumber,
      o.customerName,
      o.email,
      o.placedAt,
      o.status,
      o.courier,
      o.trackingCode,
      o.payment,
      Number(o.total || 0).toFixed(2),
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kino-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast("Orders CSV exported", {
      variant: "success",
      description: `${normalizedOrders.length} orders downloaded.`,
    });
  }

  return (
    <>
      <div className="admin-shell">
        <div
          className={`admin-sb-backdrop ${sidebarOpen ? "is-open" : ""}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        {/* Fixed Dark Left Sidebar */}
        <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`} aria-label="Admin sidebar">
          <div className="admin-sb-brand">
            <Link href="/" className="admin-sb-logo">
              <span className="admin-sb-tile">K</span>
              <span>
                <strong>{storeSettings.name} Console</strong>
                <small>Store Operations</small>
              </span>
            </Link>
            <button
              type="button"
              className="admin-sb-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <IconX size={16} />
            </button>
          </div>

          <div className="admin-sb-scroll">
            {ADMIN_NAV_GROUPS.map((group) => (
              <div className="admin-sb-group" key={group.label}>
                <span className="admin-sb-label">{group.label}</span>
                {group.items.map(({ id, label, icon: Icon }) => {
                  const badgeVal =
                    id === "products"
                      ? products.length
                      : id === "inventory"
                        ? metrics.lowStock.length || null
                        : id === "orders"
                          ? orders.length
                          : id === "tracking"
                            ? activeShipmentsCount
                            : id === "users"
                              ? users.length
                              : id === "memberships"
                                ? pendingUpgradesCount || null
                                : id === "messages"
                                  ? unreadMessagesCount || null
                                  : null;
                  const badgeTone =
                    id === "messages" && unreadMessagesCount > 0
                      ? "is-danger"
                      : (id === "memberships" && pendingUpgradesCount > 0) || (id === "inventory" && metrics.lowStock.length > 0)
                        ? "is-alert"
                        : "";
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`admin-sb-item ${tab === id ? "is-active" : ""}`}
                      onClick={() => goToTab(id)}
                    >
                      <Icon size={16} />
                      <span>{label}</span>
                      {badgeVal !== null && (
                        <span className={`admin-sb-badge ${badgeTone}`}>{badgeVal}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="admin-sb-footer">
            <div className="admin-sb-user">
              <div
                className="profile-avatar is-sm"
                style={{ background: "var(--accent)", color: "var(--ink)", width: 34, height: 34, fontSize: 12 }}
              >
                AD
              </div>
              <div style={{ minWidth: 0 }}>
                <strong>{currentUser.name}</strong>
                <span>Administrator</span>
              </div>
            </div>
            <div className="admin-sb-links">
              <Link href="/" className="admin-sb-foot-btn">
                <IconEye size={13} /> Storefront
              </Link>
              <Link href="/account" className="admin-sb-foot-btn">
                <IconShield size={13} /> Profile
              </Link>
              <button type="button" className="admin-sb-foot-btn is-danger" onClick={logout}>
                <IconLogOut size={13} /> Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="admin-main-col">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button
                type="button"
                className="admin-menu-toggle"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <IconMenu size={18} />
              </button>
              <div className="admin-topbar-title">
                <strong>{activeTabMeta.label}</strong>
                <span>{activeTabMeta.desc}</span>
              </div>
            </div>

            <div className="admin-topbar-right">
              <form onSubmit={handleGlobalSearch} className="admin-search-wrap">
                <IconSearch size={14} />
                <input
                  type="search"
                  placeholder="Search SKU or KN- order..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  aria-label="Global admin search"
                />
              </form>

              <select
                className="select-control"
                style={{ height: 36, fontSize: 12.5, paddingRight: 10 }}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Display currency"
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>

              <div className="admin-alert-wrap" ref={alertsRef}>
                <button
                  type="button"
                  className="admin-alert-btn"
                  onClick={() => setAlertsOpen((v) => !v)}
                  aria-label="Open action alerts"
                >
                  <IconAlert size={16} />
                  {totalAlertsCount > 0 && (
                    <span className="admin-alert-dot">{totalAlertsCount}</span>
                  )}
                </button>
                {alertsOpen && (() => {
                  const actionTasks = [
                    ...orders
                      .filter((o) => o.status === "Pending")
                      .map((o) => ({
                        id: `ord-${o.orderNumber}`,
                        kind: "order",
                        title: `${o.orderNumber} · ${o.customerName}`,
                        meta: `Pending order · ${money(o.total)}`,
                        ctaLabel: "Process",
                        ctaTone: "is-process",
                        onOpen: () => {
                          setOrderFilter("Pending");
                          goToTab("orders");
                        },
                        onAction: () => updateOrderStatus(o.orderNumber, "Processing"),
                      })),
                    ...membershipRequests
                      .filter((r) => r.status === "Pending")
                      .map((r) => ({
                        id: `upg-${r.id}`,
                        kind: "upgrade",
                        title: `${r.userName} → ${r.requestedTier.replace(" Member", "")}`,
                        meta: `${r.method}${r.reference ? ` · ${r.reference}` : ""}`,
                        ctaLabel: "Approve",
                        ctaTone: "is-approve",
                        onOpen: () => goToTab("memberships"),
                        onAction: () =>
                          reviewMembershipRequest(r.id, "Approved", "Approved from Action Needed panel"),
                      })),
                    ...messages
                      .filter((m) => m.status === "Unread")
                      .map((m) => ({
                        id: `msg-${m.id}`,
                        kind: "message",
                        title: m.subject,
                        meta: `From ${m.name} · ${m.createdAt}`,
                        ctaLabel: "Mark Read",
                        ctaTone: "",
                        onOpen: () => {
                          setMsgFilter("Unread");
                          setOpenReplyId(m.id);
                          goToTab("messages");
                        },
                        onAction: () => updateMessageStatus(m.id, "Read"),
                      })),
                    ...metrics.lowStock.map((p) => ({
                      id: `stk-${p.id}`,
                      kind: "stock",
                      title: p.name,
                      meta: `${p.stock === 0 ? "Out of stock" : `Only ${p.stock} left`} · ${p.sku}`,
                      ctaLabel: "+10 Stock",
                      ctaTone: "",
                      onOpen: () => {
                        setInvFilter("low");
                        goToTab("inventory");
                      },
                      onAction: () => restockProduct(p.id, p.stock + 10),
                    })),
                  ];
                  const visibleTasks =
                    alertFilter === "all"
                      ? actionTasks
                      : actionTasks.filter((t) => t.kind === alertFilter);

                  return (
                    <div className="admin-notif-pop" role="dialog" aria-label="Action Needed panel">
                      <div className="admin-notif-head">
                        <div>
                          <strong>Action Needed ({actionTasks.length})</strong>
                          <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                            Instant single-task quick actions
                          </div>
                        </div>
                        <button
                          type="button"
                          className="pop-close-btn"
                          onClick={() => setAlertsOpen(false)}
                          aria-label="Close alerts"
                        >
                          <IconX size={15} />
                        </button>
                      </div>

                      <div className="admin-notif-filters">
                        {[
                          ["all", `All (${actionTasks.length})`],
                          ["order", `Orders (${pendingOrdersCount})`],
                          ["upgrade", `Upgrades (${pendingUpgradesCount})`],
                          ["message", `Inbox (${unreadMessagesCount})`],
                          ["stock", `Stock (${metrics.lowStock.length})`],
                        ].map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            className={`admin-notif-pill ${alertFilter === key ? "is-active" : ""}`}
                            onClick={() => setAlertFilter(key)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {visibleTasks.length === 0 ? (
                        <div style={{ padding: 14 }}>
                          <EmptyState
                            compact
                            icon={<IconCheck size={20} />}
                            title="All caught up!"
                            description="There are no pending tasks in this queue right now."
                          />
                        </div>
                      ) : (
                        <ScrollShadow className="admin-notif-scroll" hideScrollBar>
                          <div className="admin-notif-list">
                            {visibleTasks.map((task) => {
                              const TaskIcon =
                                task.kind === "order"
                                  ? IconTag
                                  : task.kind === "upgrade"
                                    ? IconAward
                                    : task.kind === "message"
                                      ? IconMail
                                      : IconAlert;
                              return (
                                <div key={task.id} className="admin-notif-task">
                                  <span className={`admin-notif-icon is-${task.kind}`}>
                                    <TaskIcon size={15} />
                                  </span>
                                  <button type="button" className="admin-notif-body" onClick={task.onOpen}>
                                    <strong>{task.title}</strong>
                                    <span>{task.meta}</span>
                                  </button>
                                  <button
                                    type="button"
                                    className={`admin-notif-cta ${task.ctaTone}`}
                                    onClick={task.onAction}
                                  >
                                    {task.ctaLabel}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </ScrollShadow>
                      )}

                      <div className="admin-notif-foot">
                        <button type="button" onClick={() => goToTab("orders")}>Orders</button>
                        <button type="button" onClick={() => goToTab("messages")}>Inbox</button>
                        <button type="button" onClick={() => goToTab("inventory")}>Inventory</button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="quick-add-wrap" ref={quickAddRef}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm quick-add-trigger"
                  aria-expanded={quickAddOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setQuickAddOpen((v) => !v);
                    setAlertsOpen(false);
                  }}
                >
                  <IconPlus size={14} />
                  <span>Quick Add</span>
                  <IconChevronDown size={13} />
                </button>
                {quickAddOpen && (
                  <div className="quick-add-menu" role="menu" aria-label="Quick add menu">
                    <div className="quick-add-head">Create &amp; Quick Access</div>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        setProdFormError("");
                        openNewProduct();
                      }}
                    >
                      <span className="quick-add-icon"><IconPackage size={15} /></span>
                      <span>
                        <strong>New Product</strong>
                        <small>Add catalog SKU with templates</small>
                      </span>
                      <IconArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        setCatFormError("");
                        setEditingCatSlug(null);
                        setCatForm({ name: "", slug: "", description: "", image: "cat-1.jpg", status: "Active" });
                        setCatModal(true);
                      }}
                    >
                      <span className="quick-add-icon"><IconLayers size={15} /></span>
                      <span>
                        <strong>New Category</strong>
                        <small>Add department &amp; menu slug</small>
                      </span>
                      <IconArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        setBrandFormError("");
                        setEditingBrandId(null);
                        setBrandForm({ name: "", origin: "Bangladesh", logo: "vendor-1.jpg", description: "", status: "Active" });
                        setBrandModal(true);
                      }}
                    >
                      <span className="quick-add-icon"><IconShield size={15} /></span>
                      <span>
                        <strong>New Brand</strong>
                        <small>Add partner label &amp; origin</small>
                      </span>
                      <IconArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        setCouponFormError("");
                        goToTab("coupons");
                        window.setTimeout(() => document.getElementById("cp-code")?.focus(), 80);
                      }}
                    >
                      <span className="quick-add-icon"><IconTag size={15} /></span>
                      <span>
                        <strong>Create Coupon</strong>
                        <small>Launch promo code or free ship</small>
                      </span>
                      <IconArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        goToTab("tracking");
                      }}
                    >
                      <span className="quick-add-icon"><IconTruck size={15} /></span>
                      <span>
                        <strong>Update Tracking</strong>
                        <small>Post courier &amp; checkpoint</small>
                      </span>
                      <span className="badge badge-info">{activeShipmentsCount}</span>
                    </button>
                    <button
                      type="button"
                      className="quick-add-item"
                      role="menuitem"
                      onClick={() => {
                        setQuickAddOpen(false);
                        goToTab("memberships");
                      }}
                    >
                      <span className="quick-add-icon"><IconAward size={15} /></span>
                      <span>
                        <strong>Review Upgrades</strong>
                        <small>Approve customer loyalty tier</small>
                      </span>
                      <span className={`badge ${pendingUpgradesCount > 0 ? "badge-accent" : "badge-muted"}`}>
                        {pendingUpgradesCount}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="admin-content">
            {/* OVERVIEW WITH RECHARTS */}
            {tab === "overview" && (
              <>
                <div className="dash-welcome">
                  <div>
                    <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 4 }}>
                      KINO Control Center
                    </span>
                    <h1>Store Analytics Overview</h1>
                    <p>Live charts and KPIs synced directly with orders, inventory, memberships, and support.</p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={exportOrdersCsv}>
                      Export Orders CSV
                    </button>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => goToTab("tracking")}>
                      Track Shipments
                    </button>
                  </div>
                </div>

                <div className="kpi-grid is-3">
                  <div className="kpi-card">
                    <span>Total Revenue</span>
                    <strong>{money(metrics.revenue)}</strong>
                    <small>Excl. cancelled orders</small>
                  </div>
                  <div className="kpi-card">
                    <span>Total Orders</span>
                    <strong>{metrics.orderCount}</strong>
                    <small>{orders.filter((o) => o.status === "Pending").length} pending dispatch</small>
                  </div>
                  <div className="kpi-card">
                    <span>Active Products</span>
                    <strong>{metrics.activeProds}</strong>
                    <small>{categories.length} categories · {brands.length} brands</small>
                  </div>
                  <div className="kpi-card">
                    <span>Low Stock Alerts</span>
                    <strong style={{ color: metrics.lowStock.length ? "var(--danger)" : "var(--success)" }}>
                      {metrics.lowStock.length}
                    </strong>
                    <small>Items with ≤ 8 units</small>
                  </div>
                  <div className="kpi-card">
                    <span>Registered Users</span>
                    <strong>{users.length}</strong>
                    <small>{users.filter((u) => u.role === "admin").length} admin account(s)</small>
                  </div>
                  <div className="kpi-card">
                    <span>Avg Review Rating</span>
                    <strong>{metrics.avgRating.toFixed(1)} ★</strong>
                    <small>{reviews.length} total reviews</small>
                  </div>
                </div>

                <div className="dash-split">
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Revenue &amp; Orders Trend</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>6-month performance overview</p>
                      </div>
                      <span className="badge badge-success">Live</span>
                    </div>
                    <RevenueOrdersChart orders={orders} money={money} currency={currency} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Order Status Distribution</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{orders.length} total orders</p>
                      </div>
                      <span className="badge badge-muted">Synced</span>
                    </div>
                    <OrderStatusDonut orders={orders} />
                  </div>
                </div>

                <div className="dash-split">
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Inventory Value by Category</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Price × available stock</p>
                      </div>
                      <span className="badge badge-muted">{categories.length} categories</span>
                    </div>
                    <CategoryInventoryChart products={products} categories={categories} money={money} currency={currency} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Payment Method Share</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>bKash, Nagad, COD, Card &amp; Bank</p>
                      </div>
                      <span className="badge badge-muted">BD &amp; Card</span>
                    </div>
                    <PaymentMethodsChart orders={orders} />
                  </div>
                </div>

                {/* New Executive Insights Row */}
                <div className="dash-charts-3">
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Membership Tiers</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Customer loyalty distribution</p>
                      </div>
                      <span className="badge badge-accent">{pendingUpgradesCount} req</span>
                    </div>
                    <MembershipTierChart users={users} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Coupon Redemptions</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Active vs paused promo usage</p>
                      </div>
                      <span className="badge badge-success">
                        {coupons.reduce((s, c) => s + (Number(c.usageCount) || 0), 0)} uses
                      </span>
                    </div>
                    <CouponPerformanceChart coupons={coupons} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Review Ratings</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Avg {metrics.avgRating.toFixed(1)}★ across {reviews.length} reviews</p>
                      </div>
                      <span className="badge badge-info">Quality</span>
                    </div>
                    <ReviewRatingsChart reviews={reviews} />
                  </div>
                </div>

                {/* Store Health & Recent Activity */}
                <div className="dash-split">
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Recent Activity</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Latest operational events</p>
                      </div>
                      <button type="button" className="filter-clear-btn" onClick={() => goToTab("activity")}>
                        View all
                      </button>
                    </div>
                    {activityLog.length === 0 ? (
                      <EmptyState
                        compact
                        icon={<IconClock size={20} />}
                        title="No activity recorded yet"
                        description="Actions like order updates, restocks, and replies will appear here."
                      />
                    ) : (
                      <div className="admin-activity-list">
                        {activityLog.slice(0, 4).map((entry) => (
                          <div key={entry.id} className="admin-activity-row" style={{ gridTemplateColumns: "82px minmax(0, 1fr)" }}>
                            <span
                              className={`badge ${
                                entry.category === "Order"
                                  ? "badge-info"
                                  : entry.category === "Membership"
                                    ? "badge-accent"
                                    : entry.category === "Support"
                                      ? "badge-discount"
                                      : "badge-success"
                              }`}
                            >
                              {entry.category}
                            </span>
                            <div>
                              <strong style={{ display: "block", fontSize: 13 }}>{entry.action}</strong>
                              <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                                {entry.detail} · {entry.time}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Operations Health</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Jump directly to pending queues</p>
                      </div>
                      <span className={`badge ${totalAlertsCount > 0 ? "badge-accent" : "badge-success"}`}>
                        {totalAlertsCount > 0 ? `${totalAlertsCount} open` : "Healthy"}
                      </span>
                    </div>
                    <div className="overview-health-grid">
                      <button type="button" className="overview-health-tile" onClick={() => goToTab("orders")}>
                        <div>
                          <strong>Pending Orders</strong>
                          <span>Awaiting confirmation</span>
                        </div>
                        <span className={`badge ${pendingOrdersCount > 0 ? "badge-accent" : "badge-success"}`}>
                          {pendingOrdersCount}
                        </span>
                      </button>
                      <button type="button" className="overview-health-tile" onClick={() => goToTab("memberships")}>
                        <div>
                          <strong>Upgrade Queue</strong>
                          <span>Membership requests</span>
                        </div>
                        <span className={`badge ${pendingUpgradesCount > 0 ? "badge-info" : "badge-success"}`}>
                          {pendingUpgradesCount}
                        </span>
                      </button>
                      <button type="button" className="overview-health-tile" onClick={() => goToTab("messages")}>
                        <div>
                          <strong>Support Inbox</strong>
                          <span>Unread inquiries</span>
                        </div>
                        <span className={`badge ${unreadMessagesCount > 0 ? "badge-discount" : "badge-success"}`}>
                          {unreadMessagesCount}
                        </span>
                      </button>
                      <button type="button" className="overview-health-tile" onClick={() => goToTab("inventory")}>
                        <div>
                          <strong>Low Stock SKUs</strong>
                          <span>≤ 8 units remaining</span>
                        </div>
                        <span className={`badge ${metrics.lowStock.length > 0 ? "badge-discount" : "badge-success"}`}>
                          {metrics.lowStock.length}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {metrics.lowStock.length > 0 && (
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <IconAlert size={18} /> Low Stock Alerts
                      </h3>
                      <button type="button" className="filter-clear-btn" onClick={() => setTab("products")}>
                        Manage inventory
                      </button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                      {metrics.lowStock.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="active-chip"
                          style={{ background: "var(--danger-soft)", borderColor: "#fecdd3", cursor: "pointer" }}
                          onClick={() => openEditProduct(p)}
                        >
                          {p.name} — <strong>{p.stock} left</strong>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* PRODUCTS */}
            {tab === "products" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2>Products ({filteredProducts.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Create, edit, publish, or remove catalog items.
                    </p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={openNewProduct}>
                    <IconPlus size={14} /> Add Product
                  </button>
                </div>

                <div className="admin-toolbar" style={{ justifyContent: "flex-start" }}>
                  <SearchField
                    value={prodQuery}
                    onChange={(val) => {
                      setProdQuery(val);
                      setProdPage(1);
                    }}
                    placeholder="Search name, SKU, brand..."
                    minWidth={240}
                  />
                  <select
                    className="select-control"
                    value={prodCat}
                    onChange={(e) => {
                      setProdCat(e.target.value);
                      setProdPage(1);
                    }}
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    className="select-control"
                    value={prodStatusFilter}
                    onChange={(e) => {
                      setProdStatusFilter(e.target.value);
                      setProdPage(1);
                    }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                  <select
                    className="select-control"
                    value={prodSort}
                    onChange={(e) => {
                      setProdSort(e.target.value);
                      setProdPage(1);
                    }}
                  >
                    <option value="default">Sort: Featured</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="stock-asc">Lowest Stock First</option>
                    <option value="rating-desc">Highest Rated</option>
                  </select>
                  {(prodQuery || prodCat !== "all" || prodStatusFilter !== "all" || prodSort !== "default") && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setProdQuery("");
                        setProdCat("all");
                        setProdStatusFilter("all");
                        setProdSort("default");
                        setProdPage(1);
                      }}
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th className="col-index">#</th>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Brand</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedProducts.length === 0 ? (
                        <tr>
                          <td colSpan={8} style={{ padding: 18 }}>
                            <EmptyState
                              compact
                              icon={<IconPackage size={20} />}
                              title="No products match your filters"
                              description="Clear your search or reset category/status filters to see all SKUs."
                              actionLabel="Reset Filters"
                              onAction={() => {
                                setProdQuery("");
                                setProdCat("all");
                                setProdStatusFilter("all");
                                setProdSort("default");
                                setProdPage(1);
                              }}
                            />
                          </td>
                        </tr>
                      ) : pagedProducts.map((p, idx) => {
                        const brandObj = brands.find((b) => b.slug === p.brand);
                        return (
                          <tr key={p.id}>
                            <td className="col-index">{prodStart + idx + 1}</td>
                            <td>
                              <div className="admin-prod-cell">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`/img/${p.image}`} alt={p.name} />
                                <div>
                                  <strong>{p.name}</strong>
                                  <span>{p.sku}</span>
                                </div>
                              </div>
                            </td>
                            <td>{p.categoryLabel}</td>
                            <td>{brandObj?.name || p.brand || "—"}</td>
                            <td><strong>{money(p.price)}</strong></td>
                            <td>
                              <span className={`badge ${p.stock <= 7 ? "badge-discount" : "badge-muted"}`}>
                                {p.stock}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`badge ${statusBadge(p.status || "Active")}`}
                                style={{ border: 0, cursor: "pointer" }}
                                onClick={() =>
                                  updateProduct(p.id, {
                                    status: (p.status || "Active") === "Active" ? "Draft" : "Active",
                                  })
                                }
                              >
                                {p.status || "Active"}
                              </button>
                            </td>
                            <td>
                              <div style={{ display: "flex", gap: 4 }}>
                                <button
                                  type="button"
                                  className="cart-action-pill"
                                  onClick={() => openEditProduct(p)}
                                  aria-label={`Edit ${p.name}`}
                                >
                                  <IconEdit size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="cart-remove-pill"
                                  onClick={() =>
                                    setConfirmState({
                                      title: "Delete Product?",
                                      itemName: p.name,
                                      itemMeta: `${p.sku} · ${p.categoryLabel} · ${money(p.price)}`,
                                      description:
                                        "This will permanently remove the product from the storefront catalog, active carts, and saved wishlists.",
                                      confirmLabel: "Delete Product",
                                      onConfirm: () => deleteProduct(p.id),
                                    })
                                  }
                                  aria-label={`Delete ${p.name}`}
                                >
                                  <IconTrash size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={safeProdPage}
                  totalItems={filteredProducts.length}
                  pageSize={PROD_PAGE_SIZE}
                  onPageChange={setProdPage}
                  label="Products pagination"
                  itemLabel="products"
                />
              </div>
            )}

            {/* CATEGORIES */}
            {tab === "categories" && (() => {
              const cq = catQuery.trim().toLowerCase();
              const filteredCats = categories.filter(
                (c) => !cq || `${c.name} ${c.slug} ${c.description || ""}`.toLowerCase().includes(cq)
              );
              const safeCatPage = Math.min(catPage, Math.max(1, Math.ceil(filteredCats.length / CAT_PAGE_SIZE)));
              const catStart = (safeCatPage - 1) * CAT_PAGE_SIZE;
              const pagedCats = filteredCats.slice(catStart, catStart + CAT_PAGE_SIZE);
              return (
                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2>Categories ({filteredCats.length})</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Controls header menu, shop filters, and collections page.
                      </p>
                    </div>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={catQuery}
                        onChange={(val) => {
                          setCatQuery(val);
                          setCatPage(1);
                        }}
                        placeholder="Search categories..."
                        minWidth={210}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setEditingCatSlug(null);
                          setCatForm({ name: "", slug: "", description: "", image: "cat-1.jpg", status: "Active" });
                          setCatModal(true);
                        }}
                      >
                        <IconPlus size={14} /> Add Category
                      </button>
                    </div>
                  </div>

                  <div className="address-grid">
                    {pagedCats.map((cat, idx) => {
                      const count = products.filter((p) => p.category === cat.slug).length;
                      return (
                        <article key={cat.slug} className="address-card">
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                            <span className="index-pill">#{String(catStart + idx + 1).padStart(2, "0")}</span>
                            <span className={`badge ${statusBadge(cat.status || "Active")}`}>
                              {cat.status || "Active"}
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                            <div className="category-thumb" style={{ width: 52, height: 52 }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/img/${cat.image}`} alt={cat.name} />
                            </div>
                            <div>
                              <strong>{cat.name}</strong>
                              <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                                /{cat.slug} · {count} product(s)
                              </div>
                            </div>
                          </div>
                          <p>{cat.description}</p>
                          <div className="address-card-actions">
                            <button
                              type="button"
                              className="cart-action-pill"
                              onClick={() => {
                                setEditingCatSlug(cat.slug);
                                setCatForm({ ...cat });
                                setCatModal(true);
                              }}
                            >
                              <IconEdit size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className="cart-remove-pill"
                              onClick={() =>
                                setConfirmState({
                                  title: "Delete Category?",
                                  itemName: cat.name,
                                  itemMeta: `Slug: /${cat.slug} · ${count} product(s) linked`,
                                  description:
                                    "Removing this category hides it from the header menu, shop sidebar, and collections page.",
                                  confirmLabel: "Delete Category",
                                  onConfirm: () => deleteCategory(cat.slug),
                                })
                              }
                            >
                              <IconTrash size={13} /> Delete
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <Pagination
                    page={safeCatPage}
                    totalItems={filteredCats.length}
                    pageSize={CAT_PAGE_SIZE}
                    onPageChange={setCatPage}
                    label="Categories pagination"
                    itemLabel="categories"
                  />
                </div>
              );
            })()}

            {/* BRANDS */}
            {tab === "brands" && (() => {
              const bq = brandQuery.trim().toLowerCase();
              const filteredBrands = brands.filter(
                (b) => !bq || `${b.name} ${b.origin || ""} ${b.description || ""}`.toLowerCase().includes(bq)
              );
              const safeBrandPage = Math.min(brandPage, Math.max(1, Math.ceil(filteredBrands.length / BRAND_PAGE_SIZE)));
              const brandStart = (safeBrandPage - 1) * BRAND_PAGE_SIZE;
              const pagedBrands = filteredBrands.slice(brandStart, brandStart + BRAND_PAGE_SIZE);
              return (
                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2>Brands ({filteredBrands.length})</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Manage partner brands shown in the marquee and product forms.
                      </p>
                    </div>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={brandQuery}
                        onChange={(val) => {
                          setBrandQuery(val);
                          setBrandPage(1);
                        }}
                        placeholder="Search brands..."
                        minWidth={210}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setEditingBrandId(null);
                          setBrandForm({ name: "", origin: "Bangladesh", logo: "vendor-1.jpg", description: "", status: "Active" });
                          setBrandModal(true);
                        }}
                      >
                        <IconPlus size={14} /> Add Brand
                      </button>
                    </div>
                  </div>

                  <div className="address-grid">
                    {pagedBrands.map((brand, idx) => {
                      const count = products.filter((p) => p.brand === brand.slug).length;
                      return (
                        <article key={brand.id} className="address-card">
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                            <span className="index-pill">#{String(brandStart + idx + 1).padStart(2, "0")}</span>
                            <span className={`badge ${statusBadge(brand.status)}`}>{brand.status}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                            <div className="category-thumb" style={{ width: 58, height: 42 }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/img/${brand.logo}`} alt={brand.name} />
                            </div>
                            <div>
                              <strong>{brand.name}</strong>
                              <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                                {brand.origin} · {count} product(s)
                              </div>
                            </div>
                          </div>
                          <p>{brand.description}</p>
                          <div className="address-card-actions">
                            <button
                              type="button"
                              className="cart-action-pill"
                              onClick={() => {
                                setEditingBrandId(brand.id);
                                setBrandForm({ ...brand });
                                setBrandModal(true);
                              }}
                            >
                              <IconEdit size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className="cart-remove-pill"
                              onClick={() =>
                                setConfirmState({
                                  title: "Delete Brand?",
                                  itemName: brand.name,
                                  itemMeta: `Origin: ${brand.origin} · ${count} product(s)`,
                                  description:
                                    "This removes the brand from partner listings and new product brand options.",
                                  confirmLabel: "Delete Brand",
                                  onConfirm: () => deleteBrand(brand.id),
                                })
                              }
                            >
                              <IconTrash size={13} /> Delete
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <Pagination
                    page={safeBrandPage}
                    totalItems={filteredBrands.length}
                    pageSize={BRAND_PAGE_SIZE}
                    onPageChange={setBrandPage}
                    label="Brands pagination"
                    itemLabel="brands"
                  />
                </div>
              );
            })()}

            {/* ORDERS */}
            {tab === "orders" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <h2>Orders ({filteredOrders.length})</h2>
                    <button type="button" className="btn btn-outline btn-sm" onClick={exportOrdersCsv}>
                      Export CSV
                    </button>
                  </div>
                  <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                    <SearchField
                      value={orderQuery}
                      onChange={(val) => {
                        setOrderQuery(val);
                        setOrderPage(1);
                      }}
                      placeholder="Search order ID, email, name..."
                      minWidth={255}
                    />
                    <select
                      className="select-control"
                      value={orderSort}
                      onChange={(e) => {
                        setOrderSort(e.target.value);
                        setOrderPage(1);
                      }}
                      aria-label="Sort orders"
                    >
                      <option value="newest">Sort: Default</option>
                      <option value="total-desc">Highest Total</option>
                      <option value="total-asc">Lowest Total</option>
                    </select>
                    {(orderQuery || orderFilter !== "All" || orderSort !== "newest") && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setOrderQuery("");
                          setOrderFilter("All");
                          setOrderSort("newest");
                          setOrderPage(1);
                        }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                    {["All", ...ORDER_STATUSES].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`view-tab ${orderFilter === s ? "is-active" : ""}`}
                        onClick={() => {
                          setOrderFilter(s);
                          setOrderPage(1);
                        }}
                      >
                        {s}
                      </button>
                    ))}
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th className="col-index">#</th>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Payment</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedOrders.map((o, idx) => (
                        <tr key={o.orderNumber}>
                          <td className="col-index">{orderStart + idx + 1}</td>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>
                            <div>
                              <strong>{o.customerName}</strong>
                              <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{o.email}</div>
                            </div>
                          </td>
                          <td>{o.placedAt}</td>
                          <td>{o.payment}</td>
                          <td><strong>{money(o.total)}</strong></td>
                          <td>
                            <select
                              className="select-control"
                              style={{ height: 32, fontSize: 12.5 }}
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.orderNumber, e.target.value)}
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setOrderModal(o)}>
                                Inspect
                              </button>
                              <button type="button" className="btn btn-dark btn-sm" onClick={() => openTrackingModal(o)}>
                                Track
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={safeOrderPage}
                  totalItems={filteredOrders.length}
                  pageSize={ORDER_PAGE_SIZE}
                  onPageChange={setOrderPage}
                  label="Orders pagination"
                  itemLabel="orders"
                />
              </div>
            )}

            {/* ORDER TRACKING CONTROL */}
            {tab === "tracking" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="kpi-grid is-4">
                  <div className="kpi-card">
                    <span>Pending</span>
                    <strong>{orders.filter((o) => o.status === "Pending").length}</strong>
                    <small>Awaiting dispatch</small>
                  </div>
                  <div className="kpi-card">
                    <span>Processing</span>
                    <strong>{orders.filter((o) => o.status === "Processing").length}</strong>
                    <small>Packing &amp; QA hub</small>
                  </div>
                  <div className="kpi-card">
                    <span>In Transit</span>
                    <strong style={{ color: "#2563eb" }}>
                      {orders.filter((o) => o.status === "Shipped").length}
                    </strong>
                    <small>With courier partner</small>
                  </div>
                  <div className="kpi-card">
                    <span>Delivered</span>
                    <strong style={{ color: "var(--success)" }}>
                      {orders.filter((o) => o.status === "Delivered").length}
                    </strong>
                    <small>Completed deliveries</small>
                  </div>
                </div>

                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2>Shipment Tracking Control ({filteredTrackOrders.length})</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Assign couriers, edit tracking codes, and post live timeline checkpoints.
                      </p>
                    </div>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={trackQuery}
                        onChange={(val) => {
                          setTrackQuery(val);
                          setTrackPage(1);
                        }}
                        placeholder="Search order #, code, customer..."
                        minWidth={245}
                      />
                      <select
                        className="select-control"
                        value={trackStatusFilter}
                        onChange={(e) => {
                          setTrackStatusFilter(e.target.value);
                          setTrackPage(1);
                        }}
                      >
                        <option value="All">All Statuses</option>
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {(trackQuery || trackStatusFilter !== "All") && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setTrackQuery("");
                            setTrackStatusFilter("All");
                            setTrackPage(1);
                          }}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th className="col-index">#</th>
                          <th>Order &amp; Customer</th>
                          <th>Courier</th>
                          <th>Tracking Code</th>
                          <th>Latest Checkpoint</th>
                          <th>Status</th>
                          <th>Manage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedTrackOrders.map((o, idx) => {
                          const latestEvt = o.trackingEvents?.[0];
                          return (
                            <tr key={o.orderNumber}>
                              <td className="col-index">{trackStart + idx + 1}</td>
                              <td>
                                <strong>{o.orderNumber}</strong>
                                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{o.customerName}</div>
                              </td>
                              <td>{o.courier}</td>
                              <td>
                                <button
                                  type="button"
                                  className="track-code-btn"
                                  onClick={() => {
                                    if (typeof window !== "undefined" && navigator.clipboard) {
                                      navigator.clipboard.writeText(o.trackingCode).catch(() => {});
                                    }
                                    pushToast("Tracking code copied", {
                                      variant: "success",
                                      description: o.trackingCode,
                                      timeout: 2400,
                                    });
                                  }}
                                >
                                  <code>{o.trackingCode}</code>
                                </button>
                              </td>
                              <td>
                                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{latestEvt?.title || o.status}</div>
                                <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                                  {latestEvt?.location || o.deliveryEta}
                                </div>
                              </td>
                              <td>
                                <span className={`badge ${statusBadge(o.status)}`}>{o.status}</span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => openTrackingModal(o)}
                                >
                                  Manage
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <Pagination
                    page={safeTrackPage}
                    totalItems={filteredTrackOrders.length}
                    pageSize={ORDER_PAGE_SIZE}
                    onPageChange={setTrackPage}
                    label="Tracking pagination"
                    itemLabel="shipments"
                  />
                </div>
              </div>
            )}

            {/* USERS */}
            {tab === "users" && (() => {
              const adminCount = enrichedUsers.filter((u) => u.role === "admin").length;
              const activeCustomers = enrichedUsers.filter((u) => u.role !== "admin" && u.status === "Active").length;
              const avgSpend = enrichedUsers.length
                ? enrichedUsers.reduce((s, u) => s + u.totalSpend, 0) / enrichedUsers.length
                : 0;
              const hasUserFilters =
                Boolean(userQuery) ||
                userRoleFilter !== "All" ||
                userTierFilter !== "All" ||
                userOrderFilter !== "All" ||
                userSpendFilter !== "All" ||
                userSort !== "default";
              return (
                <div style={{ display: "grid", gap: 20 }}>
                  <div className="kpi-grid">
                    <div className="kpi-card">
                      <span>Total Users</span>
                      <strong>{enrichedUsers.length}</strong>
                      <small>{filteredUsers.length} matching filters</small>
                    </div>
                    <div className="kpi-card">
                      <span>Administrators</span>
                      <strong>{adminCount}</strong>
                      <small>Full console access</small>
                    </div>
                    <div className="kpi-card">
                      <span>Active Customers</span>
                      <strong style={{ color: "var(--success)" }}>{activeCustomers}</strong>
                      <small>{enrichedUsers.filter((u) => u.status === "Suspended").length} suspended</small>
                    </div>
                    <div className="kpi-card">
                      <span>Avg Spend / User</span>
                      <strong>{money(avgSpend)}</strong>
                      <small>Excl. cancelled orders</small>
                    </div>
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                      <div>
                        <h2>Registered Users ({filteredUsers.length})</h2>
                        <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                          Filter by membership, order activity, total spend, or admin role.
                        </p>
                      </div>
                      {hasUserFilters && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setUserQuery("");
                            setUserRoleFilter("All");
                            setUserTierFilter("All");
                            setUserOrderFilter("All");
                            setUserSpendFilter("All");
                            setUserSort("default");
                            setUserPage(1);
                          }}
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    <div className="admin-toolbar" style={{ justifyContent: "flex-start" }}>
                      <SearchField
                        value={userQuery}
                        onChange={(val) => {
                          setUserQuery(val);
                          setUserPage(1);
                        }}
                        placeholder="Search name, email, phone..."
                        minWidth={230}
                      />
                      <select
                        className="select-control"
                        value={userRoleFilter}
                        onChange={(e) => {
                          setUserRoleFilter(e.target.value);
                          setUserPage(1);
                        }}
                        aria-label="Filter by role"
                      >
                        <option value="All">All Roles</option>
                        <option value="admin">Admin Only</option>
                        <option value="user">Customers Only</option>
                      </select>
                      <select
                        className="select-control"
                        value={userTierFilter}
                        onChange={(e) => {
                          setUserTierFilter(e.target.value);
                          setUserPage(1);
                        }}
                        aria-label="Filter by membership"
                      >
                        <option value="All">All Memberships</option>
                        {MEMBERSHIP_TIERS.map((t) => (
                          <option key={t.id} value={t.id}>{t.id}</option>
                        ))}
                        <option value="Administrator">Administrator</option>
                      </select>
                      <select
                        className="select-control"
                        value={
                          userSort === "orders-desc"
                            ? "sort:orders-desc"
                            : userSort === "orders-asc"
                              ? "sort:orders-asc"
                              : userOrderFilter
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.startsWith("sort:")) {
                            setUserOrderFilter("All");
                            setUserSort(val.replace("sort:", ""));
                          } else {
                            setUserOrderFilter(val);
                            if (userSort.startsWith("orders-")) setUserSort("default");
                          }
                          setUserPage(1);
                        }}
                        aria-label="Filter or sort by orders"
                      >
                        <option value="All">Orders: All</option>
                        <option value="sort:orders-desc">Most → Least Orders</option>
                        <option value="sort:orders-asc">Least → Most Orders</option>
                        <option value="1+">Has Orders (1+)</option>
                        <option value="2+">Repeat Buyers (2+)</option>
                        <option value="0">No Orders (0)</option>
                      </select>
                      <select
                        className="select-control"
                        value={
                          userSort === "spend-desc"
                            ? "sort:spend-desc"
                            : userSort === "spend-asc"
                              ? "sort:spend-asc"
                              : userSpendFilter
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.startsWith("sort:")) {
                            setUserSpendFilter("All");
                            setUserSort(val.replace("sort:", ""));
                          } else {
                            setUserSpendFilter(val);
                            if (userSort.startsWith("spend-")) setUserSort("default");
                          }
                          setUserPage(1);
                        }}
                        aria-label="Filter or sort by total spend"
                      >
                        <option value="All">Total Spend: All</option>
                        <option value="sort:spend-desc">Most → Least Spend</option>
                        <option value="sort:spend-asc">Least → Most Spend</option>
                        <option value="under-150">Under {money(150)}</option>
                        <option value="150-500">{money(150)} – {money(500)}</option>
                        <option value="over-500">Over {money(500)}</option>
                      </select>
                      <select
                        className="select-control"
                        value={userSort}
                        onChange={(e) => {
                          setUserSort(e.target.value);
                          setUserPage(1);
                        }}
                        aria-label="Sort users"
                      >
                        <option value="default">Sort: Default</option>
                        <option value="orders-desc">Most Orders ↓</option>
                        <option value="orders-asc">Least Orders ↑</option>
                        <option value="spend-desc">Highest Spend ↓</option>
                        <option value="spend-asc">Lowest Spend ↑</option>
                        <option value="name-asc">Name A–Z</option>
                      </select>
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th className="col-index">#</th>
                            <th>User</th>
                            <th>Phone</th>
                            <th>
                              <button
                                type="button"
                                onClick={() => {
                                  setUserSort((curr) => (curr === "orders-desc" ? "orders-asc" : "orders-desc"));
                                  setUserPage(1);
                                }}
                                style={{
                                  border: 0,
                                  background: "transparent",
                                  padding: 0,
                                  font: "inherit",
                                  color: userSort.startsWith("orders-") ? "var(--ink)" : "inherit",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  cursor: "pointer",
                                }}
                                title="Toggle sort by orders (most ↔ least)"
                              >
                                <span>Orders</span>
                                <span>{userSort === "orders-desc" ? "↓" : userSort === "orders-asc" ? "↑" : "↕"}</span>
                              </button>
                            </th>
                            <th>
                              <button
                                type="button"
                                onClick={() => {
                                  setUserSort((curr) => (curr === "spend-desc" ? "spend-asc" : "spend-desc"));
                                  setUserPage(1);
                                }}
                                style={{
                                  border: 0,
                                  background: "transparent",
                                  padding: 0,
                                  font: "inherit",
                                  color: userSort.startsWith("spend-") ? "var(--ink)" : "inherit",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  cursor: "pointer",
                                }}
                                title="Toggle sort by total spend (most ↔ least)"
                              >
                                <span>Total Spend</span>
                                <span>{userSort === "spend-desc" ? "↓" : userSort === "spend-asc" ? "↑" : "↕"}</span>
                              </button>
                            </th>
                            <th>Membership</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Inspect</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedUsers.length === 0 ? (
                            <tr>
                              <td colSpan={9} style={{ padding: 18 }}>
                                <EmptyState
                                  compact
                                  icon={<IconUsers size={20} />}
                                  title="No users match these filters"
                                  description="Try broadening your search, role, membership, or spend criteria."
                                  actionLabel="Reset Filters"
                                  onAction={() => {
                                    setUserQuery("");
                                    setUserRoleFilter("All");
                                    setUserTierFilter("All");
                                    setUserOrderFilter("All");
                                    setUserSpendFilter("All");
                                    setUserSort("default");
                                    setUserPage(1);
                                  }}
                                />
                              </td>
                            </tr>
                          ) : (
                            pagedUsers.map((u, idx) => (
                              <tr key={u.id}>
                                <td className="col-index">{userStart + idx + 1}</td>
                                <td>
                                  <div>
                                    <strong>{u.name}</strong>
                                    <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{u.email}</div>
                                  </div>
                                </td>
                                <td>{u.phone || "—"}</td>
                                <td><strong>{u.orderCount}</strong></td>
                                <td><strong>{money(u.totalSpend)}</strong></td>
                                <td>
                                  <select
                                    className="select-control"
                                    style={{ height: 32, fontSize: 12.5 }}
                                    value={u.tier || "Member"}
                                    onChange={(e) => updateUserTier(u.id, e.target.value)}
                                    aria-label={`Membership tier for ${u.name}`}
                                  >
                                    {MEMBERSHIP_TIERS.map((t) => (
                                      <option key={t.id} value={t.id}>{t.id}</option>
                                    ))}
                                    {u.role === "admin" && <option value="Administrator">Administrator</option>}
                                  </select>
                                </td>
                                <td>
                                  <select
                                    className={`select-control role-select ${u.role === "admin" ? "is-admin" : ""}`}
                                    value={u.role}
                                    onChange={(e) => updateUserRole(u.id, e.target.value)}
                                    aria-label={`Role for ${u.name}`}
                                  >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                  </select>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className={`badge ${statusBadge(u.status)}`}
                                    style={{ border: 0, cursor: "pointer" }}
                                    onClick={() => toggleUserStatus(u.id)}
                                  >
                                    {u.status}
                                  </button>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setInspectUserId(u.id)}
                                  >
                                    View
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <Pagination
                      page={safeUserPage}
                      totalItems={filteredUsers.length}
                      pageSize={USER_PAGE_SIZE}
                      onPageChange={setUserPage}
                      label="Users pagination"
                      itemLabel="users"
                    />
                  </div>
                </div>
              );
            })()}

            {/* MEMBERSHIP STATUS & UPGRADES */}
            {tab === "memberships" && (() => {
              const customerUsers = users.filter((u) => u.role !== "admin");
              const mQuery = memberQuery.trim().toLowerCase();
              const filteredMembers = customerUsers.filter((u) => {
                const matchTier = memberTierFilter === "All" || (u.tier || "Member") === memberTierFilter;
                const matchQ = !mQuery || `${u.name} ${u.email} ${u.tier || ""}`.toLowerCase().includes(mQuery);
                return matchTier && matchQ;
              });
              const safeMemberPage = Math.min(memberPage, Math.max(1, Math.ceil(filteredMembers.length / USER_PAGE_SIZE)));
              const memberStart = (safeMemberPage - 1) * USER_PAGE_SIZE;
              const pagedMembers = filteredMembers.slice(memberStart, memberStart + USER_PAGE_SIZE);
              const safeMemReqPage = Math.min(memReqPage, Math.max(1, Math.ceil(membershipRequests.length / MEM_REQ_PAGE_SIZE)));
              const memReqStart = (safeMemReqPage - 1) * MEM_REQ_PAGE_SIZE;
              const pagedMemReqs = membershipRequests.slice(memReqStart, memReqStart + MEM_REQ_PAGE_SIZE);
              const pendingReqs = membershipRequests.filter((r) => r.status === "Pending");

              return (
                <div style={{ display: "grid", gap: 20 }}>
                  <div className="kpi-grid">
                    <div className="kpi-card">
                      <span>Pending Upgrades</span>
                      <strong style={{ color: pendingReqs.length ? "#92400e" : "var(--success)" }}>
                        {pendingReqs.length}
                      </strong>
                      <small>Awaiting admin review</small>
                    </div>
                    <div className="kpi-card">
                      <span>Silver &amp; Gold</span>
                      <strong>
                        {customerUsers.filter((u) => u.tier === "Silver Member" || u.tier === "Gold Member").length}
                      </strong>
                      <small>Active loyalty members</small>
                    </div>
                    <div className="kpi-card">
                      <span>Platinum VIP</span>
                      <strong>
                        {customerUsers.filter((u) => u.tier === "Platinum Member").length}
                      </strong>
                      <small>Top-tier members</small>
                    </div>
                    <div className="kpi-card">
                      <span>Total Customers</span>
                      <strong>{customerUsers.length}</strong>
                      <small>{membershipRequests.length} total request(s)</small>
                    </div>
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h2>Upgrade Requests Queue ({membershipRequests.length})</h2>
                        <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                          Approve requests to upgrade a customer&apos;s membership status immediately.
                        </p>
                      </div>
                      {pendingReqs.length > 0 && (
                        <span className="badge badge-accent">{pendingReqs.length} Pending</span>
                      )}
                    </div>

                    {membershipRequests.length === 0 ? (
                      <EmptyState
                        compact
                        icon={<IconAward size={20} />}
                        title="No upgrade requests yet"
                        description="Customer membership upgrade requests submitted from /account will appear here for review."
                      />
                    ) : (
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th className="col-index">#</th>
                              <th>Customer</th>
                              <th>Upgrade Path</th>
                              <th>Method &amp; Ref</th>
                              <th>Submitted</th>
                              <th>Status</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pagedMemReqs.map((req, idx) => (
                              <tr key={req.id}>
                                <td className="col-index">{memReqStart + idx + 1}</td>
                                <td>
                                  <strong>{req.userName}</strong>
                                  <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{req.userEmail}</div>
                                </td>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                    <span className={`badge ${getMembershipBadgeClass(req.currentTier)}`}>
                                      {req.currentTier.replace(" Member", "")}
                                    </span>
                                    <span>→</span>
                                    <span className={`badge ${getMembershipBadgeClass(req.requestedTier)}`}>
                                      {req.requestedTier.replace(" Member", "")}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{req.method}</div>
                                  {req.reference && (
                                    <code style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>{req.reference}</code>
                                  )}
                                  {req.note && (
                                    <div style={{ fontSize: 11.5, color: "var(--ink-secondary)", maxWidth: 220 }}>{req.note}</div>
                                  )}
                                </td>
                                <td>{req.submittedAt}</td>
                                <td>
                                  <span className={`badge ${statusBadge(req.status)}`}>{req.status}</span>
                                </td>
                                <td>
                                  {req.status === "Pending" ? (
                                    <div style={{ display: "flex", gap: 6 }}>
                                      <button
                                        type="button"
                                        className="btn btn-primary btn-sm"
                                        onClick={() => reviewMembershipRequest(req.id, "Approved", "Approved by admin")}
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => reviewMembershipRequest(req.id, "Rejected", "Eligibility criteria not met yet")}
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  ) : (
                                    <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                                      {req.reviewedAt || "Reviewed"}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <Pagination
                      page={safeMemReqPage}
                      totalItems={membershipRequests.length}
                      pageSize={MEM_REQ_PAGE_SIZE}
                      onPageChange={setMemReqPage}
                      label="Upgrade requests pagination"
                      itemLabel="requests"
                    />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                      <div>
                        <h3>Customer Membership Directory ({filteredMembers.length})</h3>
                        <p style={{ color: "var(--ink-muted)", fontSize: 13 }}>
                          Compare spend eligibility against each customer&apos;s active tier.
                        </p>
                      </div>
                      <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                        <SearchField
                          value={memberQuery}
                          onChange={(val) => {
                            setMemberQuery(val);
                            setMemberPage(1);
                          }}
                          placeholder="Search member name or email..."
                          minWidth={230}
                        />
                        <select
                          className="select-control"
                          value={memberTierFilter}
                          onChange={(e) => {
                            setMemberTierFilter(e.target.value);
                            setMemberPage(1);
                          }}
                        >
                          <option value="All">All Tiers</option>
                          {MEMBERSHIP_TIERS.map((t) => (
                            <option key={t.id} value={t.id}>{t.id}</option>
                          ))}
                        </select>
                        {(memberQuery || memberTierFilter !== "All") && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setMemberQuery("");
                              setMemberTierFilter("All");
                              setMemberPage(1);
                            }}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th className="col-index">#</th>
                            <th>Customer</th>
                            <th>Orders</th>
                            <th>Total Spend</th>
                            <th>Spend-Eligible</th>
                            <th>Current Status</th>
                            <th>Update Tier</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedMembers.map((u, idx) => {
                            const uOrders = orders.filter((o) => o.userId === u.id || o.email === u.email);
                            const spend = uOrders
                              .filter((o) => o.status !== "Cancelled")
                              .reduce((s, o) => s + (Number(o.total) || 0), 0);
                            const suggested = getSuggestedTier(spend);
                            return (
                              <tr key={u.id}>
                                <td className="col-index">{memberStart + idx + 1}</td>
                                <td>
                                  <strong>{u.name}</strong>
                                  <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{u.email}</div>
                                </td>
                                <td>{uOrders.length}</td>
                                <td><strong>{money(spend)}</strong></td>
                                <td>
                                  <span className={`badge ${suggested.badgeClass}`}>{suggested.shortLabel}</span>
                                </td>
                                <td>
                                  <span className={`badge ${getMembershipBadgeClass(u.tier)}`}>{u.tier || "Member"}</span>
                                </td>
                                <td>
                                  <select
                                    className="select-control"
                                    style={{ height: 32, fontSize: 12.5 }}
                                    value={u.tier || "Member"}
                                    onChange={(e) => updateUserTier(u.id, e.target.value)}
                                  >
                                    {MEMBERSHIP_TIERS.map((t) => (
                                      <option key={t.id} value={t.id}>{t.id}</option>
                                    ))}
                                  </select>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <Pagination
                      page={safeMemberPage}
                      totalItems={filteredMembers.length}
                      pageSize={USER_PAGE_SIZE}
                      onPageChange={setMemberPage}
                      label="Membership directory pagination"
                      itemLabel="members"
                    />
                  </div>
                </div>
              );
            })()}

            {/* COUPONS */}
            {tab === "coupons" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="panel-card">
                  <h3>Create Promo Code</h3>
                  <div className="suggest-strip" style={{ marginTop: 10 }}>
                    <div className="suggest-strip-head">
                      <span>Quick Suggestions (click to fill)</span>
                    </div>
                    <div className="suggest-tabs">
                      {COUPON_SUGGESTIONS.map((tpl) => (
                        <button
                          key={tpl.code}
                          type="button"
                          className={`suggest-tab ${couponForm.code === tpl.code ? "is-active" : ""}`}
                          onClick={() => {
                            setCouponFormError("");
                            setCouponForm({ ...tpl });
                          }}
                        >
                          {tpl.code} · {tpl.type === "shipping" ? "Free Ship" : `${tpl.value}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                  {couponFormError && (
                    <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
                      <IconAlert size={16} />
                      <span>{couponFormError}</span>
                    </div>
                  )}
                  <form
                    onSubmit={handleAddCoupon}
                    noValidate
                    className="coupon-create-grid"
                  >
                    <div className="form-field">
                      <label htmlFor="cp-code">Code<span className="form-req">*</span></label>
                      <input
                        id="cp-code"
                        className={`input ${couponFormError ? "is-invalid" : ""}`}
                        required
                        placeholder="DHAKA15"
                        value={couponForm.code}
                        onChange={(e) => {
                          setCouponFormError("");
                          setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() });
                        }}
                      />
                      <FieldSuggestions
                        label="Common codes"
                        items={FIELD_COMMON_SUGGESTIONS.coupon.codes}
                        value={couponForm.code}
                        onSelect={(code) => {
                          setCouponFormError("");
                          setCouponForm({
                            ...couponForm,
                            code,
                            ...(code === "SHIPFREE" ? { type: "shipping", value: 0 } : {}),
                          });
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cp-type">Type</label>
                      <select
                        id="cp-type"
                        className="select"
                        value={couponForm.type}
                        onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                      >
                        <option value="percent">Percent %</option>
                        <option value="shipping">Free Ship</option>
                      </select>
                      <FieldSuggestions
                        label="Pick"
                        items={[
                          { label: "Percent %", value: "percent" },
                          { label: "Free Ship", value: "shipping" },
                        ]}
                        value={couponForm.type}
                        onSelect={(type) =>
                          setCouponForm({
                            ...couponForm,
                            type,
                            value: type === "shipping" ? 0 : Number(couponForm.value) || 10,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cp-val">Value (1–80%)</label>
                      <input
                        id="cp-val"
                        className="input"
                        type="number"
                        min="0"
                        max="80"
                        disabled={couponForm.type === "shipping"}
                        value={couponForm.value}
                        onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                      />
                      <FieldSuggestions
                        label="Common %"
                        disabled={couponForm.type === "shipping"}
                        items={FIELD_COMMON_SUGGESTIONS.coupon.percents.map((n) => ({ label: `${n}%`, value: n }))}
                        value={couponForm.value}
                        onSelect={(value) => setCouponForm({ ...couponForm, value })}
                      />
                    </div>
                    <div className="coupon-desc-row">
                      <div className="form-field">
                        <label htmlFor="cp-label">Description</label>
                        <input
                          id="cp-label"
                          className="input"
                          placeholder="15% off winter edit"
                          value={couponForm.label}
                          onChange={(e) => setCouponForm({ ...couponForm, label: e.target.value })}
                        />
                        <FieldSuggestions
                          label="Common notes"
                          items={FIELD_COMMON_SUGGESTIONS.coupon.labels}
                          value={couponForm.label}
                          onSelect={(label) => setCouponForm({ ...couponForm, label })}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ height: 42, marginTop: 22 }}>
                        Add
                      </button>
                    </div>
                  </form>
                  <p className="form-hint" style={{ marginTop: 8 }}>
                    Tip: Use short uppercase alphanumeric codes (e.g., <strong>DHAKA15</strong>, <strong>EID20</strong>). Suggestions appear automatically on Cart &amp; Deals.
                  </p>
                </div>

                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <h3>Active &amp; Saved Coupons ({filteredCoupons.length})</h3>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={couponQuery}
                        onChange={(val) => {
                          setCouponQuery(val);
                          setCouponPage(1);
                        }}
                        placeholder="Search code or offer..."
                        minWidth={210}
                      />
                      <select
                        className="select-control"
                        value={couponStatusFilter}
                        onChange={(e) => {
                          setCouponStatusFilter(e.target.value);
                          setCouponPage(1);
                        }}
                      >
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Paused">Paused</option>
                      </select>
                    </div>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th className="col-index">#</th>
                          <th>Code</th>
                          <th>Offer</th>
                          <th>Uses</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedCoupons.map((c, idx) => (
                          <tr key={c.code}>
                            <td className="col-index">{couponStart + idx + 1}</td>
                            <td><strong>{c.code}</strong></td>
                            <td>{c.label}</td>
                            <td>{c.usageCount || 0}</td>
                            <td>
                              <button
                                type="button"
                                className={`badge ${c.active ? "badge-success" : "badge-muted"}`}
                                style={{ border: 0, cursor: "pointer" }}
                                onClick={() => toggleCoupon(c.code)}
                              >
                                {c.active ? "Active" : "Paused"}
                              </button>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="cart-remove-pill"
                                onClick={() =>
                                  setConfirmState({
                                    title: "Delete Promo Code?",
                                    itemName: c.code,
                                    itemMeta: `${c.label} · Used ${c.usageCount || 0} times`,
                                    description:
                                      "Shoppers will no longer be able to apply this code on Cart, Deals, or Checkout.",
                                    confirmLabel: "Delete Coupon",
                                    onConfirm: () => deleteCoupon(c.code),
                                  })
                                }
                              >
                                <IconTrash size={13} /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    page={safeCouponPage}
                    totalItems={filteredCoupons.length}
                    pageSize={COUPON_PAGE_SIZE}
                    onPageChange={setCouponPage}
                    label="Coupons pagination"
                    itemLabel="coupons"
                  />
                </div>
              </div>
            )}

            {/* REVIEWS */}
            {tab === "reviews" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <h2>Reviews Moderation ({filteredReviews.length})</h2>
                  <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                    <SearchField
                      value={reviewQuery}
                      onChange={(val) => {
                        setReviewQuery(val);
                        setReviewPage(1);
                      }}
                      placeholder="Search author, product..."
                      minWidth={225}
                    />
                    <select
                      className="select-control"
                      value={reviewRatingFilter}
                      onChange={(e) => {
                        setReviewRatingFilter(e.target.value);
                        setReviewPage(1);
                      }}
                    >
                      <option value="All">All Ratings</option>
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3-">3 Stars &amp; Below</option>
                    </select>
                  </div>
                </div>
                <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                  {["All", "Approved", "Hidden"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`view-tab ${reviewFilter === s ? "is-active" : ""}`}
                      onClick={() => {
                        setReviewFilter(s);
                        setReviewPage(1);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div style={{ display: "grid", gap: 12 }}>
                  {pagedReviews.map((r, idx) => (
                    <article key={r.id} className="review-card" style={{ background: "var(--surface)" }}>
                      <div className="review-head" style={{ flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span className="index-pill">#{reviewStart + idx + 1}</span>
                          <div>
                            <strong>{r.author}</strong> ·{" "}
                            <Link href={`/detail/${r.productId}`} style={{ color: "var(--ink-secondary)", textDecoration: "underline" }}>
                              {r.productName}
                            </Link>
                            <div className="review-date">{r.date}</div>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span className={`badge ${statusBadge(r.status)}`}>{r.status}</span>
                          <button
                            type="button"
                            className="cart-action-pill"
                            onClick={() => setReviewStatus(r.id, r.status === "Approved" ? "Hidden" : "Approved")}
                          >
                            {r.status === "Approved" ? "Hide" : "Approve"}
                          </button>
                          <button
                            type="button"
                            className="cart-remove-pill"
                            onClick={() =>
                              setConfirmState({
                                title: "Delete Review?",
                                itemName: `${r.author} on ${r.productName}`,
                                itemMeta: `${r.rating} ★ · ${r.date}`,
                                description:
                                  "This permanently deletes the customer review from the product page and moderation queue.",
                                confirmLabel: "Delete Review",
                                onConfirm: () => deleteReview(r.id),
                              })
                            }
                          >
                            <IconTrash size={13} />
                          </button>
                        </div>
                      </div>
                      <RatingStars rating={r.rating} />
                      <p>{r.text}</p>
                    </article>
                  ))}
                </div>
                <Pagination
                  page={safeReviewPage}
                  totalItems={filteredReviews.length}
                  pageSize={REVIEW_PAGE_SIZE}
                  onPageChange={setReviewPage}
                  label="Admin reviews pagination"
                  itemLabel="reviews"
                />
              </div>
            )}

            {/* INVENTORY MANAGEMENT */}
            {tab === "inventory" && (() => {
              const outOfStock = products.filter((p) => p.stock === 0);
              const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 8);
              const healthyStock = products.filter((p) => p.stock > 8);
              const iq = invQuery.trim().toLowerCase();
              const filteredInv = products.filter((p) => {
                const matchStock =
                  invFilter === "out"
                    ? p.stock === 0
                    : invFilter === "low"
                      ? p.stock > 0 && p.stock <= 8
                      : invFilter === "healthy"
                        ? p.stock > 8
                        : true;
                const matchQ = !iq || `${p.name} ${p.sku} ${p.categoryLabel}`.toLowerCase().includes(iq);
                return matchStock && matchQ;
              });
              const safeInvPage = Math.min(invPage, Math.max(1, Math.ceil(filteredInv.length / PROD_PAGE_SIZE)));
              const invStart = (safeInvPage - 1) * PROD_PAGE_SIZE;
              const pagedInv = filteredInv.slice(invStart, invStart + PROD_PAGE_SIZE);
              const totalUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);

              return (
                <div style={{ display: "grid", gap: 20 }}>
                  <div className="kpi-grid">
                    <div className="kpi-card">
                      <span>Total Units</span>
                      <strong>{totalUnits}</strong>
                      <small>Across {products.length} SKUs</small>
                    </div>
                    <div className="kpi-card">
                      <span>Healthy Stock</span>
                      <strong style={{ color: "var(--success)" }}>{healthyStock.length}</strong>
                      <small>&gt; 8 units available</small>
                    </div>
                    <div className="kpi-card">
                      <span>Low Stock</span>
                      <strong style={{ color: "#92400e" }}>{lowStock.length}</strong>
                      <small>1–8 units remaining</small>
                    </div>
                    <div className="kpi-card">
                      <span>Out of Stock</span>
                      <strong style={{ color: "var(--danger)" }}>{outOfStock.length}</strong>
                      <small>Needs immediate restock</small>
                    </div>
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                      <h2>Stock Health &amp; Quick Restock ({filteredInv.length})</h2>
                      <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                        <SearchField
                          value={invQuery}
                          onChange={(val) => {
                            setInvQuery(val);
                            setInvPage(1);
                          }}
                          placeholder="Search SKU or product..."
                          minWidth={225}
                        />
                      </div>
                    </div>
                    <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                        {[
                          ["all", "All"],
                          ["low", "Low Stock"],
                          ["out", "Out of Stock"],
                          ["healthy", "Healthy"],
                        ].map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            className={`view-tab ${invFilter === id ? "is-active" : ""}`}
                            onClick={() => {
                              setInvFilter(id);
                              setInvPage(1);
                            }}
                          >
                            {label}
                          </button>
                        ))}
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th className="col-index">#</th>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Unit Price</th>
                            <th>Stock</th>
                            <th>Health</th>
                            <th>Quick Restock</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedInv.map((p, idx) => (
                            <tr key={p.id}>
                              <td className="col-index">{invStart + idx + 1}</td>
                              <td>
                                <div className="admin-prod-cell">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={`/img/${p.image}`} alt={p.name} className="admin-thumb" />
                                  <div>
                                    <strong>{p.name}</strong>
                                    <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{p.sku}</div>
                                  </div>
                                </div>
                              </td>
                              <td>{p.categoryLabel}</td>
                              <td>{money(p.price)}</td>
                              <td><strong>{p.stock}</strong></td>
                              <td>
                                <span
                                  className={`badge ${
                                    p.stock === 0 ? "badge-discount" : p.stock <= 8 ? "badge-accent" : "badge-success"
                                  }`}
                                >
                                  {p.stock === 0 ? "Out" : p.stock <= 8 ? "Low" : "Healthy"}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: "flex", gap: 6 }}>
                                  <button type="button" className="btn btn-outline btn-sm" onClick={() => restockProduct(p.id, p.stock + 5)}>
                                    +5
                                  </button>
                                  <button type="button" className="btn btn-primary btn-sm" onClick={() => restockProduct(p.id, p.stock + 10)}>
                                    +10
                                  </button>
                                  <button type="button" className="btn btn-dark btn-sm" onClick={() => openEditProduct(p)}>
                                    Edit
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <Pagination
                      page={safeInvPage}
                      totalItems={filteredInv.length}
                      pageSize={PROD_PAGE_SIZE}
                      onPageChange={setInvPage}
                      label="Inventory pagination"
                      itemLabel="SKUs"
                    />
                  </div>
                </div>
              );
            })()}

            {/* MESSAGES INBOX */}
            {tab === "messages" && (() => {
              const mq = msgQuery.trim().toLowerCase();
              const filteredMsgs = messages.filter((m) => {
                const matchStatus = msgFilter === "All" || m.status === msgFilter;
                const matchQ = !mq || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(mq);
                return matchStatus && matchQ;
              });
              const safeMsgPage = Math.min(msgPage, Math.max(1, Math.ceil(filteredMsgs.length / MSG_PAGE_SIZE)));
              const msgStart = (safeMsgPage - 1) * MSG_PAGE_SIZE;
              const pagedMsgs = filteredMsgs.slice(msgStart, msgStart + MSG_PAGE_SIZE);
              return (
                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2>Customer Inquiries ({filteredMsgs.length})</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Messages sent through the storefront Contact page appear here in real time.
                      </p>
                    </div>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={msgQuery}
                        onChange={(val) => {
                          setMsgQuery(val);
                          setMsgPage(1);
                        }}
                        placeholder="Search sender, subject..."
                        minWidth={230}
                      />
                    </div>
                  </div>
                  <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                      {["All", "Unread", "Read", "Resolved"].map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={`view-tab ${msgFilter === s ? "is-active" : ""}`}
                          onClick={() => {
                            setMsgFilter(s);
                            setMsgPage(1);
                          }}
                        >
                          {s}
                        </button>
                      ))}
                  </div>

                  {filteredMsgs.length === 0 ? (
                    <EmptyState
                      compact
                      icon={<IconMail size={20} />}
                      title="No inquiries match this filter"
                      description="Clear your search or switch status tabs to view other customer conversations."
                      actionLabel={msgFilter !== "All" || msgQuery ? "Show All Messages" : undefined}
                      onAction={
                        msgFilter !== "All" || msgQuery
                          ? () => {
                              setMsgFilter("All");
                              setMsgQuery("");
                              setMsgPage(1);
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <>
                      <div style={{ display: "grid", gap: 12 }}>
                        {pagedMsgs.map((msg, idx) => (
                          <article
                            key={msg.id}
                            className={`admin-msg-card ${msg.status === "Unread" ? "is-unread" : ""}`}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                <span className="index-pill">#{msgStart + idx + 1}</span>
                              <div>
                                <strong style={{ fontSize: 15, display: "block" }}>{msg.subject}</strong>
                                <span style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                                  {msg.name} · {msg.email} · {msg.createdAt}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`badge ${
                                msg.status === "Resolved"
                                  ? "badge-success"
                                  : msg.status === "Unread"
                                    ? "badge-discount"
                                    : "badge-info"
                              }`}
                            >
                              {msg.status}
                            </span>
                          </div>
                          <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                            {msg.message}
                          </p>

                          {(msg.replies || []).length > 0 && (
                            <div className="msg-thread">
                              {(msg.replies || []).map((rep) => (
                                <div
                                  key={rep.id}
                                  className={`msg-bubble ${rep.senderRole === "admin" ? "is-admin" : "is-customer"}`}
                                >
                                  <div className="msg-bubble-meta">
                                    <strong>
                                      {rep.senderName}{" "}
                                      <span className={`badge ${rep.senderRole === "admin" ? "badge-info" : "badge-muted"}`} style={{ fontSize: 10, padding: "2px 6px" }}>
                                        {rep.senderRole === "admin" ? "Support" : "Customer"}
                                      </span>
                                    </strong>
                                    <span>{rep.time}</span>
                                  </div>
                                  <p>{rep.body}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {openReplyId === msg.id && (
                            <div className="msg-reply-form">
                              <textarea
                                className="textarea"
                                rows={2}
                                style={{ minHeight: 68 }}
                                placeholder={`Reply to ${msg.name}...`}
                                value={replyDrafts[msg.id] || ""}
                                onChange={(e) =>
                                  setReplyDrafts((curr) => ({ ...curr, [msg.id]: e.target.value }))
                                }
                              />
                              <div className="msg-reply-actions">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => setOpenReplyId("")}
                                >
                                  Cancel
                                </button>
                                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                  <button
                                    type="button"
                                    className="btn btn-dark btn-sm"
                                    onClick={() => {
                                      const ok = replyToMessage(msg.id, replyDrafts[msg.id], {
                                        senderRole: "admin",
                                        nextStatus: "Read",
                                      });
                                      if (ok) {
                                        setReplyDrafts((curr) => ({ ...curr, [msg.id]: "" }));
                                        setOpenReplyId("");
                                      }
                                    }}
                                  >
                                    Send Reply
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => {
                                      const ok = replyToMessage(msg.id, replyDrafts[msg.id], {
                                        senderRole: "admin",
                                        nextStatus: "Resolved",
                                      });
                                      if (ok) {
                                        setReplyDrafts((curr) => ({ ...curr, [msg.id]: "" }));
                                        setOpenReplyId("");
                                      }
                                    }}
                                  >
                                    <IconCheck size={13} /> Reply &amp; Resolve
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="btn btn-dark btn-sm"
                              onClick={() => setOpenReplyId((curr) => (curr === msg.id ? "" : msg.id))}
                            >
                              <IconMail size={13} /> {openReplyId === msg.id ? "Hide Reply" : `Reply (${(msg.replies || []).length})`}
                            </button>
                            {msg.status === "Unread" && (
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => updateMessageStatus(msg.id, "Read")}>
                                Mark Read
                              </button>
                            )}
                            {msg.status !== "Resolved" && (
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => updateMessageStatus(msg.id, "Resolved")}>
                                <IconCheck size={13} /> Mark Resolved
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ color: "var(--danger)" }}
                              onClick={() =>
                                setConfirmState({
                                  title: "Delete Inquiry?",
                                  itemName: msg.subject,
                                  itemMeta: `${msg.name} (${msg.email})`,
                                  description: "This removes the customer message from the admin inbox permanently.",
                                  confirmLabel: "Delete Message",
                                  onConfirm: () => deleteMessage(msg.id),
                                })
                              }
                            >
                              <IconTrash size={13} /> Delete
                            </button>
                          </div>
                        </article>
                      ))}
                      </div>
                      <Pagination
                        page={safeMsgPage}
                        totalItems={filteredMsgs.length}
                        pageSize={MSG_PAGE_SIZE}
                        onPageChange={setMsgPage}
                        label="Messages pagination"
                        itemLabel="messages"
                      />
                    </>
                  )}
                </div>
              );
            })()}

            {/* ACTIVITY LOG */}
            {tab === "activity" && (() => {
              const aq = actQuery.trim().toLowerCase();
              const filteredLogs = activityLog.filter((a) => {
                const matchCat = actFilter === "All" || a.category === actFilter;
                const matchQ = !aq || `${a.action} ${a.detail} ${a.actor}`.toLowerCase().includes(aq);
                return matchCat && matchQ;
              });
              const safeActPage = Math.min(actPage, Math.max(1, Math.ceil(filteredLogs.length / ACT_PAGE_SIZE)));
              const actStart = (safeActPage - 1) * ACT_PAGE_SIZE;
              const pagedLogs = filteredLogs.slice(actStart, actStart + ACT_PAGE_SIZE);
              return (
                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2>System Activity Log ({filteredLogs.length})</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Real-time audit trail of restocks, memberships, tracking updates, and inquiries.
                      </p>
                    </div>
                    <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                      <SearchField
                        value={actQuery}
                        onChange={(val) => {
                          setActQuery(val);
                          setActPage(1);
                        }}
                        placeholder="Search action or actor..."
                        minWidth={230}
                      />
                    </div>
                  </div>
                  <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                      {["All", "Order", "Catalog", "Membership", "Support", "Settings"].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`view-tab ${actFilter === cat ? "is-active" : ""}`}
                          onClick={() => {
                            setActFilter(cat);
                            setActPage(1);
                          }}
                        >
                          {cat}
                        </button>
                      ))}
                  </div>

                  <div className="admin-activity-list">
                    {pagedLogs.map((entry) => (
                      <div key={entry.id} className="admin-activity-row">
                        <span
                          className={`badge ${
                            entry.category === "Order"
                              ? "badge-info"
                              : entry.category === "Membership"
                                ? "badge-accent"
                                : entry.category === "Support"
                                  ? "badge-discount"
                                  : entry.category === "Catalog"
                                    ? "badge-success"
                                    : "badge-muted"
                          }`}
                        >
                          {entry.category}
                        </span>
                        <div>
                          <strong style={{ display: "block", fontSize: 13.5 }}>{entry.action}</strong>
                          <span style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                            {entry.detail} · <em>{entry.actor}</em>
                          </span>
                        </div>
                        <span style={{ fontSize: 11.5, color: "var(--ink-muted)", whiteSpace: "nowrap" }}>
                          {entry.time}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={safeActPage}
                    totalItems={filteredLogs.length}
                    pageSize={ACT_PAGE_SIZE}
                    onPageChange={setActPage}
                    label="Activity log pagination"
                    itemLabel="events"
                  />
                </div>
              );
            })()}

            {/* SETTINGS */}
            {tab === "settings" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="panel-card">
                  <h2>Store Settings</h2>
                  <form onSubmit={handleSaveSettings} className="form-grid">
                    <div className="form-field"><label htmlFor="st-name">Store Name</label><input id="st-name" className="input" value={activeSettings.name} onChange={(e) => setSettingsDraft({ ...activeSettings, name: e.target.value })} /></div>
                    <div className="form-field">
                      <label htmlFor="st-tagline">Tagline</label>
                      <input id="st-tagline" className="input" value={activeSettings.tagline} onChange={(e) => setSettingsDraft({ ...activeSettings, tagline: e.target.value })} />
                      <FieldSuggestions
                        label="Common"
                        items={FIELD_COMMON_SUGGESTIONS.settings.taglines}
                        value={activeSettings.tagline}
                        onSelect={(tagline) => setSettingsDraft({ ...activeSettings, tagline })}
                      />
                    </div>
                    <div className="form-field is-full">
                      <label htmlFor="st-announcement">Announcement Bar Message</label>
                      <input id="st-announcement" className="input" value={activeSettings.announcement} onChange={(e) => setSettingsDraft({ ...activeSettings, announcement: e.target.value })} />
                      <FieldSuggestions
                        label="Common"
                        items={FIELD_COMMON_SUGGESTIONS.settings.announcements}
                        value={activeSettings.announcement}
                        onSelect={(announcement) => setSettingsDraft({ ...activeSettings, announcement })}
                      />
                    </div>
                    <div className="form-field is-full"><label htmlFor="st-address">Store Address</label><input id="st-address" className="input" value={activeSettings.address} onChange={(e) => setSettingsDraft({ ...activeSettings, address: e.target.value })} /></div>
                    <div className="form-field">
                      <label htmlFor="st-phone">Support Phone</label>
                      <input id="st-phone" className="input" value={activeSettings.phone} onChange={(e) => setSettingsDraft({ ...activeSettings, phone: e.target.value })} />
                      <FieldSuggestions
                        label="Common"
                        items={FIELD_COMMON_SUGGESTIONS.settings.phones}
                        value={activeSettings.phone}
                        onSelect={(phone) => setSettingsDraft({ ...activeSettings, phone })}
                      />
                    </div>
                    <div className="form-field"><label htmlFor="st-email">Support Email</label><input id="st-email" className="input" value={activeSettings.email} onChange={(e) => setSettingsDraft({ ...activeSettings, email: e.target.value })} /></div>
                    <div className="form-field">
                      <label htmlFor="st-free">Free Shipping Threshold (USD base)</label>
                      <input id="st-free" className="input" type="number" value={activeSettings.freeShippingThreshold} onChange={(e) => setSettingsDraft({ ...activeSettings, freeShippingThreshold: e.target.value })} />
                      <FieldSuggestions
                        label="Presets"
                        items={FIELD_COMMON_SUGGESTIONS.settings.freeThresholds.map((n) => ({ label: `$${n}`, value: n }))}
                        value={activeSettings.freeShippingThreshold}
                        onSelect={(freeShippingThreshold) => setSettingsDraft({ ...activeSettings, freeShippingThreshold })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="st-flat">Flat Standard Shipping (USD base)</label>
                      <input id="st-flat" className="input" type="number" value={activeSettings.flatShipping} onChange={(e) => setSettingsDraft({ ...activeSettings, flatShipping: e.target.value })} />
                      <FieldSuggestions
                        label="Presets"
                        items={FIELD_COMMON_SUGGESTIONS.settings.flatShippings.map((n) => ({ label: `$${n}`, value: n }))}
                        value={activeSettings.flatShipping}
                        onSelect={(flatShipping) => setSettingsDraft({ ...activeSettings, flatShipping })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="st-tax">Tax Rate (e.g. 0.0825)</label>
                      <input id="st-tax" className="input" type="number" step="0.0025" value={activeSettings.taxRate} onChange={(e) => setSettingsDraft({ ...activeSettings, taxRate: e.target.value })} />
                      <FieldSuggestions
                        label="Presets"
                        items={FIELD_COMMON_SUGGESTIONS.settings.taxRates.map((n) => ({ label: `${(n * 100).toFixed(n === 0.0825 ? 2 : n === 0.075 ? 1 : 0)}%`, value: n }))}
                        value={activeSettings.taxRate}
                        onSelect={(taxRate) => setSettingsDraft({ ...activeSettings, taxRate })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="st-hours">Business Hours</label>
                      <input id="st-hours" className="input" value={activeSettings.hours} onChange={(e) => setSettingsDraft({ ...activeSettings, hours: e.target.value })} />
                      <FieldSuggestions
                        label="Common"
                        items={FIELD_COMMON_SUGGESTIONS.settings.hours}
                        value={activeSettings.hours}
                        onSelect={(hours) => setSettingsDraft({ ...activeSettings, hours })}
                      />
                    </div>
                    <div className="form-field is-full">
                      <button type="submit" className="btn btn-primary">
                        <IconCheck size={15} /> Save Settings
                      </button>
                    </div>
                  </form>
                </div>

                <div className="panel-card" style={{ borderColor: "#fecdd3" }}>
                  <h3>Reset Demo Data</h3>
                  <p style={{ color: "var(--ink-secondary)", fontSize: 14, marginBottom: 14 }}>
                    Restore products, categories, brands, orders, coupons, reviews, users, and settings back to clean initial seed data.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setConfirmState({
                        title: "Reset All Demo Data?",
                        itemName: "Entire local storefront database",
                        itemMeta: "Products, categories, brands, orders, users, coupons & reviews",
                        description:
                          "All custom edits, added products, placed orders, and reviews stored in this browser will be restored to default seed data.",
                        confirmLabel: "Reset Everything",
                        onConfirm: () => {
                          resetDemoData();
                          setSettingsDraft(null);
                        },
                      })
                    }
                  >
                    <IconRefresh size={14} /> Reset All Demo Data
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Product Modal */}
      <Modal
        open={prodModal}
        onClose={() => setProdModal(false)}
        size="lg"
        badge={editingProdId ? "Edit Item" : "New Item"}
        title={editingProdId ? "Edit Product Details" : "Add New Product"}
        subtitle="Changes publish immediately to the live storefront, search, and collections."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setProdModal(false)}>
              Cancel
            </button>
            <button type="submit" form="admin-product-form" className="btn btn-primary">
              <IconCheck size={15} />
              <span>{editingProdId ? "Save Changes" : "Create Product"}</span>
            </button>
          </>
        }
      >
        <div className="modal-preview-strip">
          <div className="modal-preview-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${prodForm.image}`} alt={prodForm.name || "Product preview"} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: "block", fontSize: 15 }}>
              {prodForm.name || "Untitled Product"}
            </strong>
            <span style={{ fontSize: 13, color: "var(--ink-muted)" }}>
              {money(Number(prodForm.price) || 0)}
              {prodPreviewDiscount > 0 ? ` · ${prodPreviewDiscount}% OFF` : ""}
              {` · ${prodForm.stock} in stock`}
            </span>
          </div>
          <span className={`badge ${statusBadge(prodForm.status)}`}>{prodForm.status}</span>
        </div>

        {!editingProdId && (
          <div className="suggest-strip">
            <div className="suggest-strip-head">
              <span>Quick-Fill Templates</span>
              <span>Click to prefill fields</span>
            </div>
            <div className="suggest-tabs">
              {PRODUCT_SUGGESTIONS.map((tpl) => {
                const matchedCat = categories.some((c) => c.slug === tpl.category)
                  ? tpl.category
                  : categories[0]?.slug || "electronics";
                return (
                  <button
                    key={tpl.sku}
                    type="button"
                    className={`suggest-tab ${prodForm.name === tpl.name ? "is-active" : ""}`}
                    onClick={() => {
                      setProdFormError("");
                      setProdForm((curr) => ({
                        ...curr,
                        name: tpl.name,
                        sku: tpl.sku,
                        category: matchedCat,
                        price: tpl.price,
                        compareAt: tpl.compareAt,
                        stock: tpl.stock,
                        badge: tpl.badge,
                        color: tpl.color,
                        colorsText: tpl.colorsText,
                        sizesText: tpl.sizesText,
                        image: tpl.image,
                        shortDescription: tpl.shortDescription,
                      }));
                    }}
                  >
                    + {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <form id="admin-product-form" onSubmit={handleSaveProduct} noValidate className="form-grid">
          {prodFormError && (
            <div className="form-field is-full">
              <div className="alert alert-error" role="alert">
                <IconAlert size={16} />
                <span>{prodFormError}</span>
              </div>
            </div>
          )}
          <div className="form-field is-full">
            <label>Product Name<span className="form-req">*</span></label>
            <input className="input" required placeholder="e.g. Studio Wireless Headphones" value={prodForm.name} onChange={(e) => { setProdFormError(""); setProdForm({ ...prodForm, name: e.target.value }); }} />
            <FieldSuggestions
              label="Common names"
              items={FIELD_COMMON_SUGGESTIONS.product.names}
              value={prodForm.name}
              onSelect={(name) => { setProdFormError(""); setProdForm({ ...prodForm, name }); }}
            />
            <span className="form-hint">Concise title shown on cards, search results, and order receipts.</span>
          </div>
          <div className="form-field">
            <label>SKU</label>
            <input className="input" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} placeholder="KN-NEW-13" />
            <FieldSuggestions
              label="Prefixes"
              items={FIELD_COMMON_SUGGESTIONS.product.skus}
              value={prodForm.sku}
              onSelect={(sku) => setProdForm({ ...prodForm, sku })}
              onClear={() => setProdForm({ ...prodForm, sku: "" })}
              clearLabel="Auto"
            />
            <span className="form-hint">Leave blank to auto-generate.</span>
          </div>
          <div className="form-field">
            <label>Badge</label>
            <input className="input" value={prodForm.badge} onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })} placeholder="New / Sale / Best Seller" />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.product.badges}
              value={prodForm.badge}
              onSelect={(badge) => setProdForm({ ...prodForm, badge })}
              onClear={() => setProdForm({ ...prodForm, badge: "" })}
              clearLabel="None"
            />
          </div>
          <div className="form-field"><label>Category</label><select className="select" value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <div className="form-field"><label>Brand</label><select className="select" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}>{brands.map((b) => <option key={b.id} value={b.slug}>{b.name}</option>)}</select></div>
          <div className="form-field">
            <label>Price (USD base)<span className="form-req">*</span></label>
            <input className="input" type="number" required min="1" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.product.prices.map((n) => ({ label: `$${n}`, value: n }))}
              value={prodForm.price}
              onSelect={(price) => setProdForm({ ...prodForm, price })}
            />
            <span className="form-hint">Displays as {money(Number(prodForm.price) || 0)} in active currency.</span>
          </div>
          <div className="form-field">
            <label>Compare At (USD base)</label>
            <input className="input" type="number" min="0" value={prodForm.compareAt} onChange={(e) => setProdForm({ ...prodForm, compareAt: e.target.value })} />
            <FieldSuggestions
              label="Markup"
              items={[15, 20, 25, 30].map((pct) => {
                const base = Math.max(1, Number(prodForm.price) || 0);
                const val = Math.round(base * (1 + pct / 100));
                return { label: `+${pct}% ($${val})`, value: val };
              })}
              value={prodForm.compareAt}
              onSelect={(compareAt) => setProdForm({ ...prodForm, compareAt })}
              onClear={() => setProdForm({ ...prodForm, compareAt: 0 })}
              clearLabel="No disc"
            />
            <span className="form-hint">Must be above selling price to show discount %.</span>
          </div>
          <div className="form-field">
            <label>Stock Qty</label>
            <input className="input" type="number" min="0" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.product.stocks}
              value={prodForm.stock}
              onSelect={(stock) => setProdForm({ ...prodForm, stock })}
            />
            <span className="form-hint">≤ 8 units triggers a low-stock alert.</span>
          </div>
          <div className="form-field"><label>Status</label><select className="select" value={prodForm.status} onChange={(e) => setProdForm({ ...prodForm, status: e.target.value })}><option value="Active">Active</option><option value="Draft">Draft</option></select></div>
          <div className="form-field"><label>Image</label><select className="select" value={prodForm.image} onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}>{AVAILABLE_IMAGES.map((img) => <option key={img} value={img}>{img}</option>)}</select></div>
          <div className="form-field"><label>Primary Filter Color</label><select className="select" value={prodForm.color} onChange={(e) => setProdForm({ ...prodForm, color: e.target.value })}><option value="black">black</option><option value="white">white</option><option value="blue">blue</option></select></div>
          <div className="form-field">
            <label>Color Variants (comma)</label>
            <input className="input" placeholder="Black, Ivory, Slate" value={prodForm.colorsText} onChange={(e) => setProdForm({ ...prodForm, colorsText: e.target.value })} />
            <FieldSuggestions
              label="Toggle"
              mode="comma"
              items={FIELD_COMMON_SUGGESTIONS.product.colors}
              value={prodForm.colorsText}
              onSelect={(color) => setProdForm({ ...prodForm, colorsText: toggleCommaToken(prodForm.colorsText, color) })}
              bundles={FIELD_COMMON_SUGGESTIONS.product.colorBundles}
              onSelectBundle={(preset) => setProdForm({ ...prodForm, colorsText: preset })}
              onClear={() => setProdForm({ ...prodForm, colorsText: "" })}
            />
          </div>
          <div className="form-field">
            <label>Size Variants (comma)</label>
            <input className="input" placeholder="S, M, L, XL" value={prodForm.sizesText} onChange={(e) => setProdForm({ ...prodForm, sizesText: e.target.value })} />
            <FieldSuggestions
              label="Toggle"
              mode="comma"
              items={FIELD_COMMON_SUGGESTIONS.product.sizes}
              value={prodForm.sizesText}
              onSelect={(size) => setProdForm({ ...prodForm, sizesText: toggleCommaToken(prodForm.sizesText, size) })}
              bundles={FIELD_COMMON_SUGGESTIONS.product.sizeBundles}
              onSelectBundle={(preset) => setProdForm({ ...prodForm, sizesText: preset })}
              onClear={() => setProdForm({ ...prodForm, sizesText: "" })}
            />
          </div>
          <div className="form-field is-full">
            <label>Short Description</label>
            <textarea className="textarea" style={{ minHeight: 80 }} placeholder="Highlight materials, key specs, and why shoppers love it..." value={prodForm.shortDescription} onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })} />
            <FieldSuggestions
              label="Common copy"
              items={FIELD_COMMON_SUGGESTIONS.product.descriptions}
              value={prodForm.shortDescription}
              onSelect={(shortDescription) => setProdForm({ ...prodForm, shortDescription })}
              onClear={() => setProdForm({ ...prodForm, shortDescription: "" })}
            />
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        badge={editingCatSlug ? "Edit Category" : "New Category"}
        title={editingCatSlug ? "Edit Category" : "Add New Category"}
        subtitle="Appears across the navigation dropdown, shop filters, and collections."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setCatModal(false)}>Cancel</button>
            <button type="submit" form="admin-cat-form" className="btn btn-primary">Save Category</button>
          </>
        }
      >
        <div className="modal-preview-strip">
          <div className="modal-preview-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${catForm.image}`} alt={catForm.name || "Category preview"} />
          </div>
          <div>
            <strong>{catForm.name || "Category Name"}</strong>
            <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
              /shop?category={catForm.slug || String(catForm.name || "slug").toLowerCase().replace(/[^a-z0-9]+/g, "-")}
            </div>
          </div>
        </div>
        {!editingCatSlug && (
          <div className="suggest-strip">
            <div className="suggest-strip-head">
              <span>Suggested Categories</span>
              <span>Click to quick-fill</span>
            </div>
            <div className="suggest-tabs">
              {CATEGORY_SUGGESTIONS.map((tpl) => (
                <button
                  key={tpl.slug}
                  type="button"
                  className={`suggest-tab ${catForm.slug === tpl.slug ? "is-active" : ""}`}
                  onClick={() => {
                    setCatFormError("");
                    setCatForm((curr) => ({ ...curr, name: tpl.name, slug: tpl.slug, description: tpl.description, image: tpl.image }));
                  }}
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>
        )}
        <form id="admin-cat-form" onSubmit={handleSaveCategory} noValidate className="form-grid">
          {catFormError && (
            <div className="form-field is-full">
              <div className="alert alert-error" role="alert"><IconAlert size={16} /><span>{catFormError}</span></div>
            </div>
          )}
          <div className="form-field">
            <label>Name<span className="form-req">*</span></label>
            <input className="input" required placeholder="e.g. Home Lighting" value={catForm.name} onChange={(e) => { setCatFormError(""); setCatForm({ ...catForm, name: e.target.value }); }} />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.category.names}
              value={catForm.name}
              onSelect={(name) => { setCatFormError(""); setCatForm({ ...catForm, name }); }}
            />
          </div>
          <div className="form-field">
            <label>Slug</label>
            <input className="input" disabled={Boolean(editingCatSlug)} placeholder="auto-from-name" value={catForm.slug} onChange={(e) => { setCatFormError(""); setCatForm({ ...catForm, slug: e.target.value }); }} />
            {!editingCatSlug && (
              <FieldSuggestions
                label="Common"
                items={[
                  ...(catForm.name.trim()
                    ? [
                        {
                          label: `From name`,
                          value: catForm.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
                        },
                      ]
                    : []),
                  ...FIELD_COMMON_SUGGESTIONS.category.slugs.slice(0, 4),
                ]}
                value={catForm.slug}
                onSelect={(slug) => { setCatFormError(""); setCatForm({ ...catForm, slug }); }}
                onClear={() => setCatForm({ ...catForm, slug: "" })}
                clearLabel="Auto"
              />
            )}
            <span className="form-hint">Lowercase URL segment (unique).</span>
          </div>
          <div className="form-field is-full">
            <label>Description</label>
            <input className="input" placeholder="Short tagline shown on collections cards" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            <FieldSuggestions
              label="Common copy"
              items={FIELD_COMMON_SUGGESTIONS.category.descriptions}
              value={catForm.description}
              onSelect={(description) => setCatForm({ ...catForm, description })}
              onClear={() => setCatForm({ ...catForm, description: "" })}
            />
          </div>
          <div className="form-field"><label>Image</label><select className="select" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}>{AVAILABLE_IMAGES.map((img) => <option key={img} value={img}>{img}</option>)}</select></div>
          <div className="form-field"><label>Status</label><select className="select" value={catForm.status} onChange={(e) => setCatForm({ ...catForm, status: e.target.value })}><option value="Active">Active</option><option value="Hidden">Hidden</option></select></div>
        </form>
      </Modal>

      {/* Brand Modal */}
      <Modal
        open={brandModal}
        onClose={() => setBrandModal(false)}
        badge={editingBrandId ? "Edit Brand" : "New Brand"}
        title={editingBrandId ? "Edit Partner Brand" : "Add Partner Brand"}
        subtitle="Displayed in the storefront brand marquee and product metadata."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setBrandModal(false)}>Cancel</button>
            <button type="submit" form="admin-brand-form" className="btn btn-primary">Save Brand</button>
          </>
        }
      >
        <div className="modal-preview-strip">
          <div className="modal-preview-thumb" style={{ width: 72, height: 48 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${brandForm.logo}`} alt={brandForm.name || "Brand preview"} />
          </div>
          <div>
            <strong>{brandForm.name || "Brand Name"}</strong>
            <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{brandForm.origin || "Origin"}</div>
          </div>
        </div>
        {!editingBrandId && (
          <div className="suggest-strip">
            <div className="suggest-strip-head">
              <span>Suggested Partner Brands</span>
              <span>Click to quick-fill</span>
            </div>
            <div className="suggest-tabs">
              {BRAND_SUGGESTIONS.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  className={`suggest-tab ${brandForm.name === tpl.name ? "is-active" : ""}`}
                  onClick={() => {
                    setBrandFormError("");
                    setBrandForm((curr) => ({ ...curr, name: tpl.name, origin: tpl.origin, logo: tpl.logo, description: tpl.description }));
                  }}
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>
        )}
        <form id="admin-brand-form" onSubmit={handleSaveBrand} noValidate className="form-grid">
          {brandFormError && (
            <div className="form-field is-full">
              <div className="alert alert-error" role="alert"><IconAlert size={16} /><span>{brandFormError}</span></div>
            </div>
          )}
          <div className="form-field">
            <label>Brand Name<span className="form-req">*</span></label>
            <input className="input" required placeholder="e.g. Dhaka Loom Co." value={brandForm.name} onChange={(e) => { setBrandFormError(""); setBrandForm({ ...brandForm, name: e.target.value }); }} />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.brand.names}
              value={brandForm.name}
              onSelect={(name) => { setBrandFormError(""); setBrandForm({ ...brandForm, name }); }}
            />
          </div>
          <div className="form-field">
            <label>Origin Country</label>
            <input className="input" placeholder="Bangladesh, Japan, Denmark..." value={brandForm.origin} onChange={(e) => setBrandForm({ ...brandForm, origin: e.target.value })} />
            <FieldSuggestions
              label="Common"
              items={FIELD_COMMON_SUGGESTIONS.brand.origins}
              value={brandForm.origin}
              onSelect={(origin) => setBrandForm({ ...brandForm, origin })}
            />
          </div>
          <div className="form-field"><label>Logo</label><select className="select" value={brandForm.logo} onChange={(e) => setBrandForm({ ...brandForm, logo: e.target.value })}>{VENDOR_LOGOS.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>
          <div className="form-field"><label>Status</label><select className="select" value={brandForm.status} onChange={(e) => setBrandForm({ ...brandForm, status: e.target.value })}><option value="Active">Active</option><option value="Hidden">Hidden</option></select></div>
          <div className="form-field is-full">
            <label>Description</label>
            <input className="input" placeholder="Brief note on craft, heritage, or product focus" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} />
            <FieldSuggestions
              label="Common copy"
              items={FIELD_COMMON_SUGGESTIONS.brand.descriptions}
              value={brandForm.description}
              onSelect={(description) => setBrandForm({ ...brandForm, description })}
              onClear={() => setBrandForm({ ...brandForm, description: "" })}
            />
          </div>
        </form>
      </Modal>

      {/* Order Inspect Modal */}
      <Modal
        open={Boolean(liveOrderInspect)}
        onClose={() => setOrderModal(null)}
        size="lg"
        badge={liveOrderInspect?.status}
        title={liveOrderInspect ? `Order ${liveOrderInspect.orderNumber}` : ""}
        subtitle={liveOrderInspect ? `Placed ${liveOrderInspect.placedAt} · ${liveOrderInspect.payment}` : ""}
        footer={
          liveOrderInspect && (
            <>
              <select
                className="select-control"
                value={liveOrderInspect.status}
                onChange={(e) => updateOrderStatus(liveOrderInspect.orderNumber, e.target.value)}
                aria-label="Update order status"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>Status: {s}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const ord = liveOrderInspect;
                  setOrderModal(null);
                  openTrackingModal(ord);
                }}
              >
                <IconTruck size={15} /> Manage Tracking
              </button>
              <button type="button" className="btn btn-dark" onClick={() => setOrderModal(null)}>
                Done
              </button>
            </>
          )
        }
      >
        {liveOrderInspect && (
          <>
            <div className="dash-split" style={{ marginBottom: 18 }}>
              <div className="confirm-target-box" style={{ marginBottom: 0 }}>
                <span className="pc-category">Customer</span>
                <strong style={{ display: "block", marginTop: 4 }}>{liveOrderInspect.customerName}</strong>
                <span>{liveOrderInspect.email}</span>
              </div>
              <div className="confirm-target-box" style={{ marginBottom: 0 }}>
                <span className="pc-category">Shipping ({liveOrderInspect.deliveryLabel})</span>
                <strong style={{ display: "block", marginTop: 4 }}>{liveOrderInspect.country || "Bangladesh"}</strong>
                <span>{liveOrderInspect.addressLine}</span>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table" style={{ minWidth: 460 }}>
                <thead>
                  <tr>
                    <th className="col-index">#</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th style={{ textAlign: "right" }}>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {liveOrderInspect.lineItems.map((line, i) => (
                    <tr key={i}>
                      <td className="col-index">{i + 1}</td>
                      <td>
                        <strong>{line.name}</strong>
                        <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                          {line.size}
                          {line.size && line.color ? " · " : ""}
                          {line.color}
                        </div>
                      </td>
                      <td>{line.quantity}</td>
                      <td>{money(line.unitPrice)}</td>
                      <td style={{ textAlign: "right" }}><strong>{money(line.unitPrice * line.quantity)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="receipt-list" style={{ marginTop: 16, marginBottom: 0 }}>
              <div className="receipt-item"><span>Subtotal</span><strong>{money(liveOrderInspect.subtotal || liveOrderInspect.total)}</strong></div>
              {liveOrderInspect.discount > 0 && (
                <div className="receipt-item" style={{ color: "var(--success)" }}><span>Discount ({liveOrderInspect.couponCode})</span><strong>−{money(liveOrderInspect.discount)}</strong></div>
              )}
              <div className="receipt-item"><span>Shipping</span><strong>{liveOrderInspect.shipping === 0 ? "Free" : money(liveOrderInspect.shipping || 0)}</strong></div>
              {liveOrderInspect.tax > 0 && <div className="receipt-item"><span>Tax</span><strong>{money(liveOrderInspect.tax)}</strong></div>}
              <div className="receipt-item" style={{ fontSize: 16, color: "var(--ink)", paddingTop: 8, borderTop: "1px solid var(--border)" }}>
                <strong>Total</strong><strong>{money(liveOrderInspect.total)}</strong>
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Manage Tracking Modal */}
      <Modal
        open={Boolean(liveTrackingOrder)}
        onClose={() => setTrackingModalOrder(null)}
        size="xl"
        badge={liveTrackingOrder?.status}
        title={liveTrackingOrder ? `Track & Update ${liveTrackingOrder.orderNumber}` : ""}
        subtitle={liveTrackingOrder ? `${liveTrackingOrder.customerName} · ${liveTrackingOrder.addressLine}` : ""}
        footer={
          liveTrackingOrder && (
            <>
              <Link
                href={`/track-order?order=${encodeURIComponent(liveTrackingOrder.orderNumber)}`}
                className="btn btn-outline"
              >
                Open Public Page
              </Link>
              <button type="button" className="btn btn-dark" onClick={() => setTrackingModalOrder(null)}>
                Done
              </button>
            </>
          )
        }
      >
        {liveTrackingOrder && (
          <div style={{ display: "grid", gap: 20 }}>
            <OrderTrackingPanel
              order={liveTrackingOrder}
              compact
              onCopyCode={(code) =>
                pushToast("Tracking code copied", { variant: "success", description: code, timeout: 2400 })
              }
            />

            <form
              onSubmit={handleSaveTracking}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: 18,
                background: "var(--surface-muted)",
              }}
            >
              <h3 style={{ fontSize: 16, marginBottom: 12 }}>Update Shipment &amp; Add Checkpoint</h3>

              <div className="track-presets-row">
                {TRACKING_CHECKPOINT_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    className="track-preset-chip"
                    onClick={() =>
                      setTrackForm((curr) => ({
                        ...curr,
                        status: preset.status,
                        eventTitle: preset.title,
                        eventLocation: preset.location,
                        eventNote: preset.note,
                      }))
                    }
                  >
                    + {preset.title}
                  </button>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Courier Partner</label>
                  <select
                    className="select"
                    value={trackForm.courier}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, courier: e.target.value }))}
                  >
                    {COURIER_PARTNERS.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Tracking Code</label>
                  <input
                    className="input"
                    value={trackForm.trackingCode}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, trackingCode: e.target.value }))}
                    placeholder="KNO-BD-849201"
                  />
                  <FieldSuggestions
                    label="Quick"
                    items={[
                      {
                        label: "Generate KNO-BD code",
                        value: `KNO-BD-${String(100000 + Math.abs((trackingModalOrder.orderNumber || "").split("").reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) % 899999)}`,
                      },
                    ]}
                    value={trackForm.trackingCode}
                    onSelect={(trackingCode) => setTrackForm((curr) => ({ ...curr, trackingCode }))}
                  />
                </div>
                <div className="form-field">
                  <label>Order Status</label>
                  <select
                    className="select"
                    value={trackForm.status}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, status: e.target.value }))}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Estimated Arrival</label>
                  <input
                    className="input"
                    value={trackForm.deliveryEta}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, deliveryEta: e.target.value }))}
                    placeholder="e.g. Tomorrow by 6 PM"
                  />
                  <FieldSuggestions
                    label="Common"
                    items={FIELD_COMMON_SUGGESTIONS.tracking.etas}
                    value={trackForm.deliveryEta}
                    onSelect={(deliveryEta) => setTrackForm((curr) => ({ ...curr, deliveryEta }))}
                  />
                </div>
                <div className="form-field">
                  <label>New Checkpoint Title (Optional)</label>
                  <input
                    className="input"
                    value={trackForm.eventTitle}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, eventTitle: e.target.value }))}
                    placeholder="e.g. Out for delivery"
                  />
                  <FieldSuggestions
                    label="Common"
                    items={FIELD_COMMON_SUGGESTIONS.tracking.titles}
                    value={trackForm.eventTitle}
                    onSelect={(eventTitle) => setTrackForm((curr) => ({ ...curr, eventTitle }))}
                    onClear={() => setTrackForm((curr) => ({ ...curr, eventTitle: "" }))}
                  />
                </div>
                <div className="form-field">
                  <label>Checkpoint Location</label>
                  <input
                    className="input"
                    value={trackForm.eventLocation}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, eventLocation: e.target.value }))}
                    placeholder="e.g. Banani Hub, Dhaka"
                  />
                  <FieldSuggestions
                    label="Hubs"
                    items={FIELD_COMMON_SUGGESTIONS.tracking.locations}
                    value={trackForm.eventLocation}
                    onSelect={(eventLocation) => setTrackForm((curr) => ({ ...curr, eventLocation }))}
                  />
                </div>
                <div className="form-field is-full">
                  <label>Checkpoint Note (Optional)</label>
                  <input
                    className="input"
                    value={trackForm.eventNote}
                    onChange={(e) => setTrackForm((curr) => ({ ...curr, eventNote: e.target.value }))}
                    placeholder="e.g. Rider Arif (+880 17XX-XXXXXX) assigned"
                  />
                  <FieldSuggestions
                    label="Common notes"
                    items={FIELD_COMMON_SUGGESTIONS.tracking.notes}
                    value={trackForm.eventNote}
                    onSelect={(eventNote) => setTrackForm((curr) => ({ ...curr, eventNote }))}
                    onClear={() => setTrackForm((curr) => ({ ...curr, eventNote: "" }))}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
                <button type="submit" className="btn btn-primary">
                  <IconCheck size={15} /> Save Tracking Update
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Customer Profile Inspect Modal */}
      <Modal
        open={Boolean(inspectedUser)}
        onClose={() => setInspectUserId("")}
        size="lg"
        badge={inspectedUser?.role === "admin" ? "Administrator" : inspectedUser?.tier || "Member"}
        title={inspectedUser?.name || ""}
        subtitle={inspectedUser ? `${inspectedUser.email} · Joined ${inspectedUser.joinedAt || "—"}` : ""}
        footer={
          inspectedUser && (
            <>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => toggleUserStatus(inspectedUser.id)}
              >
                {inspectedUser.status === "Active" ? "Suspend Account" : "Activate Account"}
              </button>
              <button type="button" className="btn btn-dark" onClick={() => setInspectUserId("")}>
                Done
              </button>
            </>
          )
        }
      >
        {inspectedUser && (() => {
          const uRevs = reviews.filter((r) => r.userId === inspectedUser.id || r.author === inspectedUser.name);
          const uReqs = membershipRequests.filter((r) => r.userId === inspectedUser.id);
          return (
            <div style={{ display: "grid", gap: 18 }}>
              <div className="kpi-grid is-3">
                <div className="kpi-card">
                  <span>Orders</span>
                  <strong>{inspectedUser.orderCount}</strong>
                  <small>{inspectedUser.userOrders.filter((o) => o.status === "Delivered").length} delivered</small>
                </div>
                <div className="kpi-card">
                  <span>Total Spend</span>
                  <strong>{money(inspectedUser.totalSpend)}</strong>
                  <small>Excl. cancelled</small>
                </div>
                <div className="kpi-card">
                  <span>Reviews / Upgrades</span>
                  <strong>{uRevs.length} / {uReqs.length}</strong>
                  <small>{inspectedUser.addresses?.length || 0} saved addresses</small>
                </div>
              </div>

              <div className="dash-split">
                <div className="confirm-target-box" style={{ marginBottom: 0 }}>
                  <span className="pc-category">Profile Info</span>
                  <strong style={{ display: "block", marginTop: 4 }}>{inspectedUser.phone || "No phone"}</strong>
                  <span>{inspectedUser.bio || "No bio added yet."}</span>
                </div>
                <div className="confirm-target-box" style={{ marginBottom: 0 }}>
                  <span className="pc-category">Default Address</span>
                  {inspectedUser.addresses?.length ? (
                    <>
                      <strong style={{ display: "block", marginTop: 4 }}>
                        {inspectedUser.addresses.find((a) => a.isDefault)?.city || inspectedUser.addresses[0].city}
                      </strong>
                      <span>
                        {(inspectedUser.addresses.find((a) => a.isDefault) || inspectedUser.addresses[0]).street}
                      </span>
                    </>
                  ) : (
                    <span>No saved delivery address.</span>
                  )}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: 14, marginBottom: 10 }}>Recent Orders ({inspectedUser.userOrders.length})</h4>
                {inspectedUser.userOrders.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<IconPackage size={20} />}
                    title="No orders placed yet"
                    description="This customer hasn't completed any orders yet."
                  />
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    {inspectedUser.userOrders.slice(0, 4).map((o) => (
                      <div key={o.orderNumber} className="dash-order-row">
                        <div>
                          <strong>{o.orderNumber}</strong>
                          <span>{o.placedAt} · {o.payment}</span>
                        </div>
                        <span className={`badge ${statusBadge(o.status)}`}>{o.status}</span>
                        <strong>{money(o.total)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Centralized Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm}
        title={confirmState?.title}
        itemName={confirmState?.itemName}
        itemMeta={confirmState?.itemMeta}
        description={confirmState?.description}
        confirmLabel={confirmState?.confirmLabel}
      />
    </>
  );
}
