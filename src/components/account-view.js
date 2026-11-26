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
    deleteAddress,
    setDefaultAddress,
    updateReview,
    deleteReview,
    reorderItems,
    moveFavoriteToCart,
    toggleFavorite,
  } = useStore();

  const [tab, setTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : "overview");
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderPage, setOrderPage] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [confirmState, setConfirmState] = useState(null);

  // Profile form state (synced on edit click/save)
  const [profileForm, setProfileForm] = useState(null);
  const [pwdCurrent, setPwdCurrent] = useState("");
  const [pwdNext, setPwdNext] = useState("");
  const [pwdFeedback, setPwdFeedback] = useState(null);

  // Address modal state
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    recipient: "",
    phone: "",
    street: "",
    city: "Dhaka",
    region: "Dhaka Division",
    postalCode: "",
    country: "Bangladesh",
    isDefault: false,
  });

  // Review editing state
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editReviewText, setEditReviewText] = useState("");
  const [editReviewRating, setEditReviewRating] = useState(5);

  if (!currentUser) {
    return (
      <>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "My Profile" }]} />
        <div className="container" style={{ padding: "24px 24px 72px" }}>
          <EmptyState
            icon={<IconUser size={26} />}
            title="Sign in to view your profile"
            description="Access your saved delivery addresses, purchased orders, written reviews, and account preferences."
            actionLabel="Sign In with Demo Account"
            actionHref="/login?next=/account"
          />
        </div>
      </>
    );
  }

  const userOrders = orders.filter(
    (o) => o.userId === currentUser.id || o.email?.toLowerCase() === currentUser.email.toLowerCase()
  );
  const filteredOrders =
    orderFilter === "All" ? userOrders : userOrders.filter((o) => o.status === orderFilter);
  const totalSpent = userOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

