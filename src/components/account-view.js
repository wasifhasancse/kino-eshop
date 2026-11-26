"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconAward,
  IconCart,
  IconCheck,
  IconDashboard,
  IconEdit,
  IconHeart,
  IconLock,
  IconLogOut,
  IconMapPin,
  IconPackage,
  IconPlus,
  IconStar,
  IconTrash,
  IconUser,
} from "./icons";
import { ConfirmDeleteModal, Modal } from "./modals";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState, Pagination, RatingStars } from "./ui";

const ACC_ORDERS_PAGE_SIZE = 3;
const ACC_REVIEWS_PAGE_SIZE = 3;

const TABS = [
  { id: "overview", label: "Overview", icon: IconUser },
  { id: "orders", label: "Purchased Items", icon: IconPackage },
  { id: "addresses", label: "Delivery Addresses", icon: IconMapPin },
  { id: "reviews", label: "My Reviews", icon: IconStar },
  { id: "wishlist", label: "Wishlist", icon: IconHeart },
  { id: "profile", label: "Profile & Security", icon: IconLock },
];

function statusBadgeClass(status) {
  if (status === "Delivered") return "badge-success";
  if (status === "Shipped" || status === "Processing") return "badge-accent";
  if (status === "Cancelled") return "badge-discount";
  return "badge-muted";
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AccountView({ initialTab = "overview" }) {
  const {
    currentUser,
    isAdmin,
    orders,
    reviews,
    favorites,
    findProduct,
    money,
    logout,
    updateProfile,
    changePassword,
    addAddress,
    updateAddress,
