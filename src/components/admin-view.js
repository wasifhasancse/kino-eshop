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
