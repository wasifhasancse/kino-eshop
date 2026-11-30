"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AVAILABLE_IMAGES, ORDER_STATUSES, VENDOR_LOGOS } from "../lib/seed-data";
import {
  CategoryInventoryChart,
  OrderStatusDonut,
  PaymentMethodsChart,
  RevenueOrdersChart,
} from "./admin-charts";
import {
  IconAlert,
  IconCheck,
  IconDashboard,
  IconEdit,
  IconLayers,
  IconLogOut,
  IconPackage,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShield,
  IconStar,
  IconTag,
  IconTrash,
  IconUsers,
} from "./icons";
import { ConfirmDeleteModal, Modal } from "./modals";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState, Pagination, RatingStars } from "./ui";

const ADMIN_TABS = [
  { id: "overview", label: "Overview", icon: IconDashboard },
  { id: "products", label: "Products", icon: IconPackage },
  { id: "categories", label: "Categories", icon: IconLayers },
  { id: "brands", label: "Brands", icon: IconShield },
  { id: "orders", label: "Orders", icon: IconTag },
  { id: "users", label: "Users", icon: IconUsers },
  { id: "coupons", label: "Coupons", icon: IconTag },
  { id: "reviews", label: "Reviews", icon: IconStar },
  { id: "settings", label: "Store Settings", icon: IconSettings },
];

const PROD_PAGE_SIZE = 6;
const ORDER_PAGE_SIZE = 5;
const USER_PAGE_SIZE = 5;
const COUPON_PAGE_SIZE = 5;
const REVIEW_PAGE_SIZE = 6;

function statusBadge(status) {
  if (status === "Delivered" || status === "Active" || status === "Approved") return "badge-success";
  if (status === "Shipped" || status === "Processing") return "badge-accent";
  if (status === "Cancelled" || status === "Suspended" || status === "Hidden") return "badge-discount";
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
    coupons,
    reviews,
    storeSettings,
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
    updateUserRole,
    toggleUserStatus,
    setReviewStatus,
    deleteReview,
    updateStoreSettings,
    resetDemoData,
  } = useStore();

  const [tab, setTab] = useState("overview");
  const [prodQuery, setProdQuery] = useState("");
  const [prodCat, setProdCat] = useState("all");
  const [prodPage, setProdPage] = useState(1);

  const [orderFilter, setOrderFilter] = useState("All");
  const [orderPage, setOrderPage] = useState(1);
  const [orderModal, setOrderModal] = useState(null);

  const [userPage, setUserPage] = useState(1);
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

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Cancelled");
    const revenue = validOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const lowStock = products.filter((p) => p.stock <= 8);
    const avgRating = reviews.length
      ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length
