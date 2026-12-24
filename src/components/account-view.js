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
  IconMail,
  IconMapPin,
  IconPackage,
  IconPlus,
  IconSearch,
  IconStar,
  IconTrash,
  IconTruck,
  IconUser,
} from "./icons";
import { ProgressBar } from "@heroui/react";
import {
  MEMBERSHIP_TIERS,
  getMembershipBadgeClass,
  getNextTier,
  getTierMeta,
  normalizeOrderTracking,
} from "../lib/seed-data";
import { ConfirmDeleteModal, Modal } from "./modals";
import { OrderTrackingPanel } from "./order-tracking";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState, Pagination, RatingStars, SearchField } from "./ui";

const ACC_ORDERS_PAGE_SIZE = 3;
const ACC_REVIEWS_PAGE_SIZE = 3;

const TABS = [
  { id: "overview", label: "Overview", icon: IconUser },
  { id: "orders", label: "Purchased Items", icon: IconPackage },
  { id: "tracking", label: "Track Order", icon: IconTruck },
  { id: "membership", label: "Membership", icon: IconAward },
  { id: "addresses", label: "Delivery Addresses", icon: IconMapPin },
  { id: "reviews", label: "My Reviews", icon: IconStar },
  { id: "wishlist", label: "Wishlist", icon: IconHeart },
  { id: "messages", label: "Messages", icon: IconMail },
  { id: "profile", label: "Profile & Security", icon: IconLock },
];

function statusBadgeClass(status) {
  if (status === "Delivered" || status === "Approved") return "badge-success";
  if (status === "Shipped") return "badge-info";
  if (status === "Processing" || status === "Pending") return "badge-accent";
  if (status === "Cancelled" || status === "Rejected") return "badge-discount";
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
    membershipRequests,
    messages,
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
    requestMembershipUpgrade,
    submitMessage,
    replyToMessage,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : "overview");
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderQuery, setOrderQuery] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [reviewQuery, setReviewQuery] = useState("");
  const [reviewRatingFilter, setReviewRatingFilter] = useState("All");
  const [reviewPage, setReviewPage] = useState(1);
  const [wishQuery, setWishQuery] = useState("");
  const [confirmState, setConfirmState] = useState(null);
  const [selectedTrackOrder, setSelectedTrackOrder] = useState("");
  const [trackSearchInput, setTrackSearchInput] = useState("");
  const [upgradeModalTier, setUpgradeModalTier] = useState("");
  const [upgradeMethod, setUpgradeMethod] = useState("Spend Eligibility");
  const [upgradeRef, setUpgradeRef] = useState("");
  const [upgradeNote, setUpgradeNote] = useState("");
  const [upgradeError, setUpgradeError] = useState("");
  const [newMsgOpen, setNewMsgOpen] = useState(false);
  const [newMsgForm, setNewMsgForm] = useState({ subject: "", message: "" });
  const [custReplyDrafts, setCustReplyDrafts] = useState({});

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

  const userOrders = orders
    .filter((o) => o.userId === currentUser.id || o.email?.toLowerCase() === currentUser.email.toLowerCase())
    .map(normalizeOrderTracking);
  const activeShipment =
    userOrders.find((o) => o.status === "Shipped" || o.status === "Processing" || o.status === "Pending") ||
    userOrders[0] ||
    null;
  const resolvedTrackOrder = (() => {
    const code = (selectedTrackOrder || "").trim().toUpperCase();
    if (code) {
      const fromAll = orders.find((o) => {
        const norm = normalizeOrderTracking(o);
        return norm.orderNumber.toUpperCase() === code || norm.trackingCode.toUpperCase() === code;
      });
      if (fromAll) return normalizeOrderTracking(fromAll);
    }
    return activeShipment;
  })();

  function openTrackingForOrder(orderNumber) {
    setSelectedTrackOrder(orderNumber);
    setTrackSearchInput(orderNumber);
    setTab("tracking");
  }

  function handleTrackLookup(e) {
    e.preventDefault();
    const cleaned = trackSearchInput.trim().toUpperCase();
    if (!cleaned) return;
    const match = orders.find((o) => {
      const norm = normalizeOrderTracking(o);
      return norm.orderNumber.toUpperCase() === cleaned || norm.trackingCode.toUpperCase() === cleaned;
    });
    if (match) {
      const norm = normalizeOrderTracking(match);
      setSelectedTrackOrder(norm.orderNumber);
      pushToast(`Order ${norm.orderNumber} loaded`, {
        variant: "success",
        description: `${norm.status} · ${norm.courier}`,
      });
    } else {
      pushToast("Order not found", {
        variant: "warning",
        description: `No order or tracking code matched "${cleaned}".`,
      });
    }
  }
  const oq = orderQuery.trim().toLowerCase();
  const filteredOrders = userOrders.filter((o) => {
    const matchStatus = orderFilter === "All" || o.status === orderFilter;
    const itemNames = (o.lineItems || []).map((li) => li.name).join(" ");
    const matchQ = !oq || `${o.orderNumber} ${o.trackingCode} ${o.courier} ${itemNames}`.toLowerCase().includes(oq);
    return matchStatus && matchQ;
  });
  const totalSpent = userOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const userReviews = reviews.filter(
    (r) =>
      r.userId === currentUser.id ||
      r.author?.toLowerCase() === currentUser.name.toLowerCase()
  );
  const rq = reviewQuery.trim().toLowerCase();
  const filteredUserReviews = userReviews.filter((r) => {
    const matchRating =
      reviewRatingFilter === "All" ||
      (reviewRatingFilter === "5" && r.rating === 5) ||
      (reviewRatingFilter === "4" && r.rating === 4) ||
      (reviewRatingFilter === "3-" && r.rating <= 3);
    const matchQ = !rq || `${r.productName} ${r.text}`.toLowerCase().includes(rq);
    return matchRating && matchQ;
  });
  const safeOrderPage = Math.min(orderPage, Math.max(1, Math.ceil(filteredOrders.length / ACC_ORDERS_PAGE_SIZE)));
  const orderStart = (safeOrderPage - 1) * ACC_ORDERS_PAGE_SIZE;
  const pagedOrders = filteredOrders.slice(orderStart, orderStart + ACC_ORDERS_PAGE_SIZE);

  const safeReviewPage = Math.min(reviewPage, Math.max(1, Math.ceil(filteredUserReviews.length / ACC_REVIEWS_PAGE_SIZE)));
  const reviewStart = (safeReviewPage - 1) * ACC_REVIEWS_PAGE_SIZE;
  const pagedReviews = filteredUserReviews.slice(reviewStart, reviewStart + ACC_REVIEWS_PAGE_SIZE);
  const wishlistProducts = favorites.map((id) => findProduct(id)).filter(Boolean);
  const wq = wishQuery.trim().toLowerCase();
  const filteredWishlist = wishlistProducts.filter(
    (p) => !wq || `${p.name} ${p.categoryLabel}`.toLowerCase().includes(wq)
  );
  const completionChecks = [
    { label: "Full Name", done: Boolean(currentUser.name?.trim()) },
    { label: "Phone Number", done: Boolean(currentUser.phone?.trim()) },
    { label: "Date of Birth", done: Boolean(currentUser.dob?.trim()) },
    { label: "Short Bio", done: Boolean(currentUser.bio?.trim()) },
    { label: "Saved Address", done: currentUser.addresses.length > 0 },
  ];
  const completionPct = Math.round(
    (completionChecks.filter((c) => c.done).length / completionChecks.length) * 100
  );

  function exportAccountData() {
    const payload = {
      profile: {
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        tier: currentUser.tier,
        joinedAt: currentUser.joinedAt,
        addresses: currentUser.addresses,
        preferences: currentUser.preferences,
      },
      orders: userOrders,
      reviews: userReviews,
      membershipRequests: myUpgradeRequests,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kino-account-${currentUser.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Account data exported", {
      variant: "success",
      description: "Downloaded your profile, orders, and reviews as JSON.",
    });
  }
  const defaultAddress =
    currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0] || null;
  const currentTierMeta = getTierMeta(currentUser.tier);
  const nextTier = getNextTier(currentUser.tier);
  const myUpgradeRequests = membershipRequests.filter((r) => r.userId === currentUser.id);
  const myMessages = messages.filter(
    (m) =>
      m.userId === currentUser.id ||
      String(m.email || "").toLowerCase() === String(currentUser.email || "").toLowerCase()
  );

  function handleSendNewMessage(event) {
    event.preventDefault();
    if (!newMsgForm.subject.trim() || !newMsgForm.message.trim()) return;
    submitMessage({
      name: currentUser.name,
      email: currentUser.email,
      subject: newMsgForm.subject.trim(),
      message: newMsgForm.message.trim(),
    });
    setNewMsgForm({ subject: "", message: "" });
    setNewMsgOpen(false);
    pushToast("Inquiry sent to support", {
      variant: "success",
      description: "Our Dhaka support team will reply right here in your Messages tab.",
    });
  }
  const hasPendingUpgrade = myUpgradeRequests.some((r) => r.status === "Pending");
  const tierProgressPct = nextTier
    ? Math.min(100, Math.round((totalSpent / Math.max(1, nextTier.minSpendUsd)) * 100))
    : 100;
  const remainingForNextTier = nextTier ? Math.max(0, nextTier.minSpendUsd - totalSpent) : 0;

  function openUpgradeModal(tierId) {
    setUpgradeModalTier(tierId);
    setUpgradeError("");
    setUpgradeMethod(totalSpent >= (getTierMeta(tierId).minSpendUsd || 0) ? "Spend Eligibility" : "bKash Transfer");
    setUpgradeRef("");
    setUpgradeNote("");
  }

  function handleUpgradeSubmit(event) {
    event.preventDefault();
    setUpgradeError("");
    const res = requestMembershipUpgrade({
      requestedTier: upgradeModalTier,
      method: upgradeMethod,
      reference: upgradeRef,
      note: upgradeNote,
    });
    if (!res.ok) {
      setUpgradeError(res.message);
      return;
    }
    setUpgradeModalTier("");
  }

  const activeProfile = profileForm || {
    name: currentUser.name || "",
    email: currentUser.email || "",
    phone: currentUser.phone || "",
    dob: currentUser.dob || "",
    bio: currentUser.bio || "",
  };

  function openNewAddress() {
    setEditingAddrId(null);
    setAddrForm({
      label: "Home",
      recipient: currentUser.name,
      phone: currentUser.phone || "+880 1711-",
      street: "",
      city: "Dhaka",
      region: "Dhaka Division",
      postalCode: "",
      country: "Bangladesh",
      isDefault: currentUser.addresses.length === 0,
    });
    setAddrModalOpen(true);
  }

  function openEditAddress(addr) {
    setEditingAddrId(addr.id);
    setAddrForm({ ...addr });
    setAddrModalOpen(true);
  }

  function handleSaveAddress(event) {
    event.preventDefault();
    if (editingAddrId) updateAddress(editingAddrId, addrForm);
    else addAddress(addrForm);
    setAddrModalOpen(false);
  }

  function handleSaveProfile(event) {
    event.preventDefault();
    updateProfile(activeProfile);
    setProfileForm(null);
  }

  function handlePasswordSubmit(event) {
    event.preventDefault();
    const res = changePassword(pwdCurrent, pwdNext);
    setPwdFeedback(res);
    if (res.ok) {
      setPwdCurrent("");
      setPwdNext("");
    }
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "My Profile" }]} />

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="account-portal">
          {/* Member Profile Hero Band */}
          <header className="account-hero">
            <div className="account-hero-top">
              <div className="account-identity">
                <div className="account-avatar-xl">{getInitials(currentUser.name)}</div>
                <div className="account-identity-body">
                  <div className="account-name-row">
                    <h1>{currentUser.name}</h1>
                    <span className={`badge ${isAdmin ? "badge-dark" : getMembershipBadgeClass(currentUser.tier)}`}>
                      <IconAward size={11} />
                      {isAdmin ? "Admin" : currentUser.tier}
                    </span>
                  </div>
                  <div className="account-meta-line">
                    <span>{currentUser.email}</span>
                    {currentUser.phone && <span>· {currentUser.phone}</span>}
                    <span>· Member since {currentUser.joinedAt}</span>
                  </div>
                  {currentUser.bio && (
                    <p className="account-hero-bio">{currentUser.bio}</p>
                  )}
                </div>
              </div>

              <div className="account-hero-actions">
                <Link href="/shop" className="btn btn-primary btn-sm">
                  Shop Catalog
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="btn btn-light btn-sm">
                    <IconDashboard size={14} /> Admin
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-sm account-hero-signout"
                  onClick={logout}
                >
                  <IconLogOut size={14} /> Sign Out
                </button>
              </div>
            </div>

            <div className="account-stats-strip">
              <button type="button" className="account-stat-tile" onClick={() => setTab("orders")}>
                <span>Orders</span>
                <strong>{userOrders.length}</strong>
              </button>
              <button type="button" className="account-stat-tile" onClick={() => setTab("membership")}>
                <span>Total Spent</span>
                <strong>{money(totalSpent)}</strong>
              </button>
              <button type="button" className="account-stat-tile" onClick={() => setTab("tracking")}>
                <span>Active Shipments</span>
                <strong>
                  {userOrders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length}
                </strong>
              </button>
              <button type="button" className="account-stat-tile" onClick={() => setTab("addresses")}>
                <span>Addresses</span>
                <strong>{currentUser.addresses.length}</strong>
              </button>
              <button type="button" className="account-stat-tile" onClick={() => setTab("wishlist")}>
                <span>Wishlist</span>
                <strong>{wishlistProducts.length}</strong>
              </button>
            </div>
          </header>

          {/* Horizontal Pill Navigation */}
          <nav className="account-tabs-bar" aria-label="Account sections">
            {TABS.map(({ id, label, icon: Icon }) => {
              const count =
                id === "orders"
                  ? userOrders.length
                  : id === "addresses"
                    ? currentUser.addresses.length
                    : id === "reviews"
                      ? userReviews.length
                    : id === "wishlist"
                      ? wishlistProducts.length
                      : id === "messages"
                        ? myMessages.length
                        : null;
              return (
                <button
                  key={id}
                  type="button"
                  className={`account-tab-pill ${tab === id ? "is-active" : ""}`}
                  onClick={() => setTab(id)}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                  {count !== null && <span className="account-tab-count">{count}</span>}
                </button>
              );
            })}
          </nav>

          {/* Full-Width Content Canvas */}
          <main className="account-main">
            {tab === "overview" && (
              <div className="account-bento">
                <div className="account-bento-col">
                  {activeShipment && (
                    <div className="panel-card">
                      <div className="dash-card-head" style={{ flexWrap: "wrap" }}>
                        <div>
                          <h3>Active Shipment · {activeShipment.orderNumber}</h3>
                          <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                            Live courier updates for your most recent order
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openTrackingForOrder(activeShipment.orderNumber)}
                        >
                          <IconTruck size={14} /> Full Timeline
                        </button>
                      </div>
                      <OrderTrackingPanel
                        order={activeShipment}
                        compact
                        onCopyCode={(code) =>
                          pushToast("Tracking code copied", { variant: "success", description: code, timeout: 2400 })
                        }
                      />
                    </div>
                  )}

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <h3>Recent Orders</h3>
                      <button type="button" className="filter-clear-btn" onClick={() => setTab("orders")}>
                        View all ({userOrders.length})
                      </button>
                    </div>
                    {userOrders.length === 0 ? (
                      <EmptyState
                        compact
                        icon={<IconPackage size={20} />}
                        title="No orders placed yet"
                        description="When you place an order, its status and tracking code will appear here."
                        actionLabel="Browse Shop"
                        actionHref="/shop"
                      />
                    ) : (
                      <div style={{ display: "grid", gap: 10 }}>
                        {userOrders.slice(0, 4).map((order) => (
                          <div key={order.orderNumber} className="dash-order-row">
                            <div>
                              <strong>{order.orderNumber}</strong>
                              <span>{order.placedAt} · {order.itemCount} item(s) · {order.courier}</span>
                            </div>
                            <span className={`badge ${statusBadgeClass(order.status)}`}>{order.status}</span>
                            <strong>{money(order.total)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="account-bento-col">
                  <div className="panel-card" style={{ background: "linear-gradient(155deg, #0f172a 0%, #1c2d4a 100%)", color: "#f8fafc", borderColor: "#263653" }}>
                    <div className="dash-card-head" style={{ marginBottom: 10 }}>
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)" }}>
                          Loyalty Status
                        </span>
                        <h3 style={{ color: "#ffffff", marginTop: 2 }}>{currentTierMeta.label}</h3>
                      </div>
                      <span className={`badge ${currentTierMeta.badgeClass}`}>
                        {currentTierMeta.shortLabel}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: "#cbd5e1", marginBottom: 12 }}>
                      {nextTier
                        ? remainingForNextTier === 0
                          ? `Eligible to upgrade to ${nextTier.label}!`
                          : `${money(remainingForNextTier)} more spend to unlock ${nextTier.label}.`
                        : "Maximum VIP perks unlocked across KINO."}
                    </p>
                    {nextTier && (
                      <ProgressBar
                        aria-label="Membership progress"
                        value={tierProgressPct}
                        color={remainingForNextTier === 0 ? "success" : "warning"}
                        className={`kino-shipping-progress ${remainingForNextTier === 0 ? "is-free" : ""}`}
                        style={{ marginBottom: 14 }}
                      >
                        <ProgressBar.Track style={{ background: "rgba(255,255,255,0.16)" }}>
                          <ProgressBar.Fill />
                        </ProgressBar.Track>
                      </ProgressBar>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-block"
                      onClick={() => setTab("membership")}
                    >
                      <IconAward size={14} />
                      {hasPendingUpgrade ? "View Pending Upgrade" : "Explore Perks & Upgrades"}
                    </button>
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <h3>Default Delivery Address</h3>
                      <button type="button" className="filter-clear-btn" onClick={() => setTab("addresses")}>
                        Manage
                      </button>
                    </div>
                    {defaultAddress ? (
                      <div className="address-preview">
                        <span className="badge badge-accent">{defaultAddress.label}</span>
                        <strong style={{ display: "block", marginTop: 8 }}>{defaultAddress.recipient}</strong>
                        <p>{defaultAddress.street}</p>
                        <p>
                          {defaultAddress.city}, {defaultAddress.region} {defaultAddress.postalCode}
                        </p>
                        <p>{defaultAddress.country}</p>
                        <p style={{ color: "var(--ink-muted)", marginTop: 6 }}>{defaultAddress.phone}</p>
                      </div>
                    ) : (
                      <button type="button" className="btn btn-outline btn-sm" onClick={openNewAddress}>
                        <IconPlus size={14} /> Add Address
                      </button>
                    )}
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head" style={{ marginBottom: 8 }}>
                      <h3>Profile Completion</h3>
                      <span className={`badge ${completionPct === 100 ? "badge-success" : "badge-accent"}`}>
                        {completionPct}%
                      </span>
                    </div>
                    <ProgressBar
                      aria-label="Profile completion"
                      value={completionPct}
                      color={completionPct === 100 ? "success" : "warning"}
                      className={`kino-shipping-progress ${completionPct === 100 ? "is-free" : ""}`}
                      style={{ marginBottom: 10 }}
                    >
                      <ProgressBar.Track>
                        <ProgressBar.Fill />
                      </ProgressBar.Track>
                    </ProgressBar>
                    <p style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 12 }}>
                      {completionPct === 100
                        ? "Your profile is complete for faster checkout and support."
                        : `Missing: ${completionChecks.filter((c) => !c.done).map((c) => c.label).join(", ")}`}
                    </p>
                    <h3 style={{ marginBottom: 10, fontSize: 15 }}>Quick Actions</h3>
                    <div className="account-quick-grid">
                      <button type="button" className="account-quick-tile" onClick={() => setTab("tracking")}>
                        <span className="account-quick-icon"><IconTruck size={15} /></span>
                        <span>Track Order</span>
                      </button>
                      <button type="button" className="account-quick-tile" onClick={() => setTab("wishlist")}>
                        <span className="account-quick-icon"><IconHeart size={15} /></span>
                        <span>Wishlist ({wishlistProducts.length})</span>
                      </button>
                      <button type="button" className="account-quick-tile" onClick={() => setTab("reviews")}>
                        <span className="account-quick-icon"><IconStar size={15} /></span>
                        <span>My Reviews</span>
                      </button>
                      <button type="button" className="account-quick-tile" onClick={() => setTab("profile")}>
                        <span className="account-quick-icon"><IconLock size={15} /></span>
                        <span>Security</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "orders" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <h2>Purchased Items &amp; Orders</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Track shipments or reorder any previous item in one click.
                    </p>
                  </div>
                  <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                    <SearchField
                      value={orderQuery}
                      onChange={(val) => {
                        setOrderQuery(val);
                        setOrderPage(1);
                      }}
                      placeholder="Search order #, item, code..."
                      minWidth={240}
                    />
                  </div>
                </div>
                <div className="filter-pills-row" style={{ marginBottom: 14 }}>
                    {["All", "Pending", "Processing", "Shipped", "Delivered"].map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`view-tab ${orderFilter === status ? "is-active" : ""}`}
                        onClick={() => { setOrderFilter(status); setOrderPage(1); }}
                      >
                        {status}
                      </button>
                    ))}
                </div>

                {filteredOrders.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<IconPackage size={20} />}
                    title="No matching orders"
                    description="Try clearing your search or switching to All orders."
                    actionLabel="Show All Orders"
                    onAction={() => {
                      setOrderFilter("All");
                      setOrderQuery("");
                      setOrderPage(1);
                    }}
                  />
                ) : (
                  <>
                    <div className="account-order-list">
                      {pagedOrders.map((order, idx) => (
                        <article key={order.orderNumber} className="account-order-card">
                          <div className="account-order-head">
                            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                              <span className="index-pill">#{String(orderStart + idx + 1).padStart(2, "0")}</span>
                              <strong>{order.orderNumber}</strong>
                            <span className={`badge ${statusBadgeClass(order.status)}`}>{order.status}</span>
                            <span style={{ fontSize: 13, color: "var(--ink-muted)" }}>{order.placedAt}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <strong style={{ fontSize: 16 }}>{money(order.total)}</strong>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => reorderItems(order)}
                            >
                              <IconCart size={13} /> Reorder
                            </button>
                          </div>
                        </div>

                        <div className="account-order-items">
                          {order.lineItems.map((line, idx) => {
                            const prod = line.productId ? findProduct(line.productId) : null;
                            const img = line.image || prod?.image || "product-1.jpg";
                            return (
                              <div key={`${order.orderNumber}-${idx}`} className="account-line-item">
                                <Link href={prod ? `/detail/${prod.id}` : "/shop"} className="mini-cart-thumb">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={`/img/${img}`} alt={line.name} />
                                </Link>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <Link href={prod ? `/detail/${prod.id}` : "/shop"} style={{ fontWeight: 600, fontSize: 14 }}>
                                    {line.name}
                                  </Link>
                                  <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                                    Qty {line.quantity}
                                    {line.size ? ` · ${line.size}` : ""}
                                    {line.color ? ` · ${line.color}` : ""}
                                  </div>
                                </div>
                                <strong>{money(line.unitPrice * line.quantity)}</strong>
                              </div>
                            );
                          })}
                        </div>

                        <div className="account-order-meta" style={{ justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                            <span><strong>Courier:</strong> {order.courier}</span>
                            <span><strong>Tracking:</strong> <code>{order.trackingCode}</code></span>
                            <span><strong>Payment:</strong> {order.payment}</span>
                            <span><strong>Ship to:</strong> {order.addressLine}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openTrackingForOrder(order.orderNumber)}
                          >
                            <IconTruck size={13} /> Track Live
                          </button>
                        </div>
                      </article>
                      ))}
                    </div>
                    <Pagination
                      page={safeOrderPage}
                      totalItems={filteredOrders.length}
                      pageSize={ACC_ORDERS_PAGE_SIZE}
                      onPageChange={setOrderPage}
                      label="Account orders pagination"
                      itemLabel="orders"
                    />
                  </>
                )}
              </div>
            )}

            {tab === "tracking" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2>Track Your Orders</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Select a purchased order below or look up any order # / tracking code.
                    </p>
                  </div>
                  <form onSubmit={handleTrackLookup} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input
                      type="text"
                      className="input"
                      style={{ height: 36, minWidth: 210, fontSize: 13 }}
                      placeholder="Order # or tracking code"
                      value={trackSearchInput}
                      onChange={(e) => setTrackSearchInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-dark btn-sm">
                      <IconSearch size={14} /> Lookup
                    </button>
                  </form>
                </div>

                {userOrders.length > 0 && (
                  <div className="track-selector-grid">
                    {userOrders.map((o) => (
                      <button
                        key={o.orderNumber}
                        type="button"
                        className={`track-mini-card ${resolvedTrackOrder?.orderNumber === o.orderNumber ? "is-selected" : ""}`}
                        onClick={() => openTrackingForOrder(o.orderNumber)}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <strong style={{ fontSize: 13.5 }}>{o.orderNumber}</strong>
                          <span className={`badge ${statusBadgeClass(o.status)}`}>{o.status}</span>
                        </div>
                        <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                          {o.courier} · {o.placedAt}
                        </span>
                        <span style={{ fontSize: 11.5, color: "var(--ink-secondary)", fontFamily: "ui-monospace, Menlo, monospace" }}>
                          {o.trackingCode}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {!resolvedTrackOrder ? (
                  <EmptyState
                    icon={<IconTruck size={24} />}
                    title="No shipments to track yet"
                    description="Once you place an order, live courier checkpoints and delivery status will appear here."
                    actionLabel="Browse Catalog"
                    actionHref="/shop"
                  />
                ) : (
                  <div style={{ display: "grid", gap: 16 }}>
                    <div className="dash-card-head" style={{ marginBottom: 0, flexWrap: "wrap" }}>
                      <div>
                        <strong style={{ fontSize: 17 }}>{resolvedTrackOrder.orderNumber}</strong>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                          {resolvedTrackOrder.itemCount} item(s) · {money(resolvedTrackOrder.total)} · {resolvedTrackOrder.addressLine}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => reorderItems(resolvedTrackOrder)}
                      >
                        <IconCart size={13} /> Reorder
                      </button>
                    </div>
                    <OrderTrackingPanel
                      order={resolvedTrackOrder}
                      showPublicLink
                      onCopyCode={(code) =>
                        pushToast("Tracking code copied", { variant: "success", description: code, timeout: 2400 })
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {tab === "membership" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="membership-banner">
                  <div className="membership-banner-top">
                    <div>
                      <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 6 }}>
                        KINO Loyalty &amp; Perks
                      </span>
                      <h2>{currentTierMeta.label}</h2>
                      <p>{currentTierMeta.tagline}</p>
                    </div>
                    <span className={`badge ${currentTierMeta.badgeClass}`} style={{ fontSize: 12, padding: "6px 12px" }}>
                      <IconAward size={13} />
                      {currentTierMeta.shortLabel}
                    </span>
                  </div>

                  {nextTier ? (
                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#e2e8f0", flexWrap: "wrap", gap: 6 }}>
                        <span>
                          Qualifying Spend: <strong>{money(totalSpent)}</strong> / {money(nextTier.minSpendUsd)}
                        </span>
                        <span>
                          {remainingForNextTier === 0
                            ? `Eligible to upgrade to ${nextTier.label}!`
                            : `${money(remainingForNextTier)} away from ${nextTier.label}`}
                        </span>
                      </div>
                      <ProgressBar
                        aria-label="Membership tier progress"
                        value={tierProgressPct}
                        color={remainingForNextTier === 0 ? "success" : "warning"}
                        className={`kino-shipping-progress ${remainingForNextTier === 0 ? "is-free" : ""}`}
                      >
                        <ProgressBar.Track style={{ background: "rgba(255,255,255,0.16)" }}>
                          <ProgressBar.Fill />
                        </ProgressBar.Track>
                      </ProgressBar>
                    </div>
                  ) : (
                    <p style={{ color: "#fde047", fontWeight: 700, fontSize: 13.5 }}>
                      You hold KINO&apos;s highest loyalty tier with maximum member perks unlocked.
                    </p>
                  )}
                </div>

                <div className="panel-card">
                  <div className="dash-card-head" style={{ flexWrap: "wrap" }}>
                    <div>
                      <h2>Membership Tiers &amp; Upgrades</h2>
                      <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                        Submit an upgrade request for instant admin review once eligible or with payment reference.
                      </p>
                    </div>
                    {hasPendingUpgrade && (
                      <span className="badge badge-accent">Upgrade Request Pending</span>
                    )}
                  </div>

                  <div className="tier-grid">
                    {MEMBERSHIP_TIERS.map((tier) => {
                      const isCurrent = currentUser.tier === tier.id;
                      const currentIdx = MEMBERSHIP_TIERS.findIndex((t) => t.id === currentUser.tier);
                      const tierIdx = MEMBERSHIP_TIERS.findIndex((t) => t.id === tier.id);
                      const isUpgrade = tierIdx > currentIdx && !isAdmin;
                      const isPlat = tier.id === "Platinum Member";
                      return (
                        <div
                          key={tier.id}
                          className={`tier-card ${isCurrent ? "is-current" : ""} ${isPlat ? "is-platinum" : ""}`}
                        >
                          <div className="tier-card-head">
                            <span className={`badge ${tier.badgeClass}`}>{tier.shortLabel}</span>
                            {isCurrent && <span className="badge badge-success">Current</span>}
                          </div>
                          <h3>{tier.label}</h3>
                          <div className="tier-threshold">
                            {tier.minSpendUsd === 0 ? "Free" : money(tier.minSpendUsd)}
                            <small>
                              {tier.discountPct > 0 ? `${tier.discountPct}% member perk` : "Base access"}
                            </small>
                          </div>
                          <ul className="tier-perks">
                            {tier.perks.map((perk) => (
                              <li key={perk}>
                                <span style={{ flexShrink: 0, marginTop: 2, display: "inline-flex", color: isPlat ? "#fde047" : "var(--success)" }}>
                                  <IconCheck size={14} />
                                </span>
                                <span>{perk}</span>
                              </li>
                            ))}
                          </ul>
                          {isCurrent ? (
                            <button type="button" className="btn btn-outline btn-sm btn-block" disabled>
                              Active Plan
                            </button>
                          ) : isUpgrade ? (
                            <button
                              type="button"
                              className={`btn btn-sm btn-block ${isPlat ? "btn-primary" : "btn-dark"}`}
                              disabled={hasPendingUpgrade}
                              onClick={() => openUpgradeModal(tier.id)}
                            >
                              {hasPendingUpgrade ? "Pending Review" : "Request Upgrade"}
                            </button>
                          ) : (
                            <button type="button" className="btn btn-outline btn-sm btn-block" disabled>
                              Included
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="panel-card">
                  <div className="dash-card-head">
                    <h3>My Upgrade Requests ({myUpgradeRequests.length})</h3>
                  </div>
                  {myUpgradeRequests.length === 0 ? (
                    <EmptyState
                      compact
                      icon={<IconAward size={20} />}
                      title="No upgrade requests submitted"
                      description="Choose a higher loyalty tier above to request your membership upgrade."
                    />
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th className="col-index">#</th>
                            <th>Requested Tier</th>
                            <th>Method / Ref</th>
                            <th>Submitted</th>
                            <th>Admin Note</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {myUpgradeRequests.map((req, idx) => (
                            <tr key={req.id}>
                              <td className="col-index">{idx + 1}</td>
                              <td>
                                <strong>{req.requestedTier}</strong>
                                <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>From {req.currentTier}</div>
                              </td>
                              <td>
                                <div>{req.method}</div>
                                {req.reference && (
                                  <code style={{ fontSize: 11.5, color: "var(--ink-secondary)" }}>{req.reference}</code>
                                )}
                              </td>
                              <td>{req.submittedAt}</td>
                              <td style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                                {req.adminNote || req.note || "—"}
                              </td>
                              <td>
                                <span className={`badge ${statusBadgeClass(req.status)}`}>{req.status}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "addresses" && (
              <div className="panel-card">
                <div className="dash-card-head">
                  <div>
                    <h2>Delivery Addresses</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Save home, office, or gift addresses for faster checkout across Bangladesh.
                    </p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={openNewAddress}>
                    <IconPlus size={14} /> Add Address
                  </button>
                </div>

                {currentUser.addresses.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<IconMapPin size={20} />}
                    title="No saved addresses yet"
                    description="Add a home or office address for faster checkout across Bangladesh."
                    actionLabel="Add Address"
                    onAction={openNewAddress}
                  />
                ) : (
                  <div className="address-grid">
                    {currentUser.addresses.map((addr, idx) => (
                      <article key={addr.id} className={`address-card ${addr.isDefault ? "is-default" : ""}`}>
                        <div className="address-card-head">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span className="index-pill">#{String(idx + 1).padStart(2, "0")}</span>
                            <span className="badge badge-accent">{addr.label}</span>
                          </span>
                          {addr.isDefault && (
                            <span className="badge badge-success">
                              <IconCheck size={11} style={{ marginRight: 3 }} /> Default
                            </span>
                          )}
                        </div>
                        <strong>{addr.recipient}</strong>
                        <p>{addr.street}</p>
                        <p>
                          {addr.city}, {addr.region} {addr.postalCode}
                        </p>
                        <p>{addr.country}</p>
                        <p style={{ color: "var(--ink-muted)", marginTop: 4 }}>{addr.phone}</p>

                        <div className="address-card-actions">
                          {!addr.isDefault && (
                            <button
                              type="button"
                              className="filter-clear-btn"
                              style={{ color: "var(--ink)" }}
                              onClick={() => setDefaultAddress(addr.id)}
                            >
                              Set Default
                            </button>
                          )}
                          <button type="button" className="cart-action-pill" onClick={() => openEditAddress(addr)}>
                            <IconEdit size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="cart-remove-pill"
                            onClick={() =>
                              setConfirmState({
                                title: "Delete Address?",
                                itemName: `${addr.label} — ${addr.recipient}`,
                                itemMeta: `${addr.street}, ${addr.city} ${addr.postalCode}`,
                                description: "This saved delivery address will be removed from your profile.",
                                confirmLabel: "Delete Address",
                                onConfirm: () => deleteAddress(addr.id),
                              })
                            }
                          >
                            <IconTrash size={13} /> Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "reviews" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2>My Product Reviews ({filteredUserReviews.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Edit or remove reviews you have shared on KINO products.
                    </p>
                  </div>
                  <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                    <SearchField
                      value={reviewQuery}
                      onChange={(val) => {
                        setReviewQuery(val);
                        setReviewPage(1);
                      }}
                      placeholder="Search product or comment..."
                      minWidth={245}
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

                {filteredUserReviews.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<IconStar size={20} />}
                    title={
                      reviewQuery || reviewRatingFilter !== "All"
                        ? "No reviews match your filter"
                        : "You haven't reviewed any products yet"
                    }
                    description={
                      reviewQuery || reviewRatingFilter !== "All"
                        ? "Try a different keyword or reset the star rating filter."
                        : "Visit a product page after your purchase to share feedback and help other shoppers."
                    }
                    actionLabel={
                      reviewQuery || reviewRatingFilter !== "All" ? "Reset Filters" : "Browse Catalog"
                    }
                    actionHref={reviewQuery || reviewRatingFilter !== "All" ? undefined : "/shop"}
                    onAction={
                      reviewQuery || reviewRatingFilter !== "All"
                        ? () => {
                            setReviewQuery("");
                            setReviewRatingFilter("All");
                            setReviewPage(1);
                          }
                        : undefined
                    }
                  />
                ) : (
                  <>
                    <div style={{ display: "grid", gap: 14 }}>
                      {pagedReviews.map((review, idx) => {
                        const isEditing = editingReviewId === review.id;
                        return (
                          <article key={review.id} className="review-card" style={{ background: "var(--surface)" }}>
                            <div className="review-head" style={{ flexWrap: "wrap" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <span className="index-pill">#{String(reviewStart + idx + 1).padStart(2, "0")}</span>
                                <div>
                                  <Link href={`/detail/${review.productId}`} style={{ fontWeight: 700, fontSize: 15 }}>
                                    {review.productName}
                                  </Link>
                                  <div className="review-date">{review.date} · Status: {review.status}</div>
                                </div>
                              </div>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                className="cart-action-pill"
                                onClick={() => {
                                  setEditingReviewId(review.id);
                                  setEditReviewText(review.text);
                                  setEditReviewRating(review.rating);
                                }}
                              >
                                <IconEdit size={13} /> Edit
                              </button>
                              <button
                                type="button"
                                className="cart-remove-pill"
                                onClick={() =>
                                  setConfirmState({
                                    title: "Delete Your Review?",
                                    itemName: review.productName,
                                    itemMeta: `${review.rating} ★ · Posted ${review.date}`,
                                    description: "Your review will be permanently removed from this product page.",
                                    confirmLabel: "Delete Review",
                                    onConfirm: () => deleteReview(review.id),
                                  })
                                }
                              >
                                <IconTrash size={13} /> Delete
                              </button>
                            </div>
                          </div>

                          {isEditing ? (
                            <form
                              onSubmit={(event) => {
                                event.preventDefault();
                                updateReview(review.id, { rating: editReviewRating, text: editReviewText });
                                setEditingReviewId(null);
                              }}
                              style={{ marginTop: 10, display: "grid", gap: 10 }}
                            >
                              <div className="star-picker">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <button
                                    key={s}
                                    type="button"
                                    className={s <= editReviewRating ? "is-active" : ""}
                                    onClick={() => setEditReviewRating(s)}
                                  >
                                    <IconStar size={18} filled={s <= editReviewRating} />
                                  </button>
                                ))}
                              </div>
                              <textarea
                                className="textarea"
                                required
                                value={editReviewText}
                                onChange={(e) => setEditReviewText(e.target.value)}
                              />
                              <div style={{ display: "flex", gap: 8 }}>
                                <button type="submit" className="btn btn-primary btn-sm">Save Review</button>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingReviewId(null)}>Cancel</button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <RatingStars rating={review.rating} />
                              <p>{review.text}</p>
                            </>
                          )}
                        </article>
                      );
                    })}
                    </div>
                    <Pagination
                      page={safeReviewPage}
                      totalItems={filteredUserReviews.length}
                      pageSize={ACC_REVIEWS_PAGE_SIZE}
                      onPageChange={setReviewPage}
                      label="Account reviews pagination"
                      itemLabel="reviews"
                    />
                  </>
                )}
              </div>
            )}

            {tab === "wishlist" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <h2>Saved Wishlist ({filteredWishlist.length})</h2>
                  <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                    <SearchField
                      value={wishQuery}
                      onChange={setWishQuery}
                      placeholder="Filter saved items..."
                      minWidth={210}
                    />
                    <Link href="/shop?view=favorites" className="btn btn-outline btn-sm">
                      Open Full View
                    </Link>
                  </div>
                </div>
                {filteredWishlist.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<IconHeart size={20} />}
                    title={wishQuery ? "No saved items match your search" : "Your wishlist is empty"}
                    description={
                      wishQuery
                        ? "Try a different keyword or clear the wishlist filter."
                        : "Tap the heart icon on any product to keep track of favorites here."
                    }
                    actionLabel={wishQuery ? "Clear Filter" : "Explore Catalog"}
                    actionHref={wishQuery ? undefined : "/shop"}
                    onAction={wishQuery ? () => setWishQuery("") : undefined}
                  />
                ) : (
                  <div className="address-grid">
                    {filteredWishlist.map((product) => (
                      <div key={product.id} className="pop-item" style={{ padding: 14 }}>
                        <Link href={`/detail/${product.id}`} className="pop-thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/img/${product.image}`} alt={product.name} />
                        </Link>
                        <div className="pop-item-main">
                          <Link href={`/detail/${product.id}`} className="pop-item-name">{product.name}</Link>
                          <span className="pop-item-cat">{product.categoryLabel}</span>
                          <strong>{money(product.price)}</strong>
                        </div>
                        <div className="pop-item-side">
                          <button type="button" className="pop-mini-cta" onClick={() => moveFavoriteToCart(product.id)}>
                            <IconCart size={12} /> Add
                          </button>
                          <button type="button" className="pop-remove-btn is-danger" onClick={() => toggleFavorite(product.id)}>
                            <IconTrash size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "messages" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2>Support Messages ({myMessages.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      View replies from KINO support and send follow-ups directly from your profile.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setNewMsgOpen(true)}
                  >
                    <IconPlus size={14} /> New Message
                  </button>
                </div>

                {myMessages.length === 0 ? (
                  <EmptyState
                    icon={<IconMail size={24} />}
                    title="No support conversations yet"
                    description="Have a question about an order, exchange, or sizing? Start a thread with our Dhaka team."
                    actionLabel="Start Conversation"
                    onAction={() => setNewMsgOpen(true)}
                  />
                ) : (
                  <div style={{ display: "grid", gap: 14 }}>
                    {myMessages.map((msg, idx) => (
                      <article key={msg.id} className="admin-msg-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                            <span className="index-pill">#{idx + 1}</span>
                            <div>
                              <strong style={{ fontSize: 15, display: "block" }}>{msg.subject}</strong>
                              <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>{msg.createdAt}</span>
                            </div>
                          </div>
                          <span
                            className={`badge ${
                              msg.status === "Resolved"
                                ? "badge-success"
                                : msg.status === "Unread"
                                  ? "badge-accent"
                                  : "badge-info"
                            }`}
                          >
                            {msg.status === "Unread" ? "Awaiting Reply" : msg.status}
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
                                    <span
                                      className={`badge ${rep.senderRole === "admin" ? "badge-info" : "badge-muted"}`}
                                      style={{ fontSize: 10, padding: "2px 6px" }}
                                    >
                                      {rep.senderRole === "admin" ? "KINO Support" : "You"}
                                    </span>
                                  </strong>
                                  <span>{rep.time}</span>
                                </div>
                                <p>{rep.body}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="msg-reply-form">
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <input
                              type="text"
                              className="input"
                              style={{ flex: 1, minWidth: 200, height: 38, fontSize: 13 }}
                              placeholder="Write a follow-up reply..."
                              value={custReplyDrafts[msg.id] || ""}
                              onChange={(e) =>
                                setCustReplyDrafts((curr) => ({ ...curr, [msg.id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="btn btn-dark btn-sm"
                              onClick={() => {
                                const ok = replyToMessage(msg.id, custReplyDrafts[msg.id], {
                                  senderRole: "customer",
                                  nextStatus: "Unread",
                                });
                                if (ok) {
                                  setCustReplyDrafts((curr) => ({ ...curr, [msg.id]: "" }));
                                }
                              }}
                            >
                              Send Reply
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "profile" && (
              <div className="account-security-grid">
                <div className="panel-card">
                  <h2>Personal Information</h2>
                  <form onSubmit={handleSaveProfile} className="form-grid">
                    <div className="form-field">
                      <label htmlFor="pf-name">Full Name</label>
                      <input
                        id="pf-name"
                        className="input"
                        required
                        value={activeProfile.name}
                        onChange={(e) => setProfileForm({ ...activeProfile, name: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="pf-email">Email Address</label>
                      <input
                        id="pf-email"
                        className="input"
                        type="email"
                        required
                        value={activeProfile.email}
                        onChange={(e) => setProfileForm({ ...activeProfile, email: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="pf-phone">Phone Number</label>
                      <input
                        id="pf-phone"
                        className="input"
                        type="tel"
                        value={activeProfile.phone}
                        onChange={(e) => setProfileForm({ ...activeProfile, phone: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="pf-dob">Date of Birth</label>
                      <input
                        id="pf-dob"
                        className="input"
                        type="date"
                        value={activeProfile.dob}
                        onChange={(e) => setProfileForm({ ...activeProfile, dob: e.target.value })}
                      />
                    </div>
                    <div className="form-field is-full">
                      <label htmlFor="pf-bio">Short Bio</label>
                      <textarea
                        id="pf-bio"
                        className="textarea"
                        style={{ minHeight: 80 }}
                        value={activeProfile.bio}
                        onChange={(e) => setProfileForm({ ...activeProfile, bio: e.target.value })}
                      />
                    </div>
                    <div className="form-field is-full">
                      <button type="submit" className="btn btn-primary">Save Changes</button>
                    </div>
                  </form>
                </div>

                <div className="account-security-stack">
                  <div className="panel-card">
                    <h3>Notifications &amp; Preferences</h3>
                    <div style={{ display: "grid", gap: 12 }}>
                      {[
                        ["newsletter", "Email drops & seasonal newsletters"],
                        ["smsTracking", "SMS delivery tracking updates"],
                        ["priceDropAlerts", "Wishlist price-drop alerts"],
                      ].map(([key, label]) => (
                        <label key={key} className="check-row">
                          <input
                            type="checkbox"
                            checked={Boolean(currentUser.preferences?.[key])}
                            onChange={(e) =>
                              updateProfile({ preferences: { [key]: e.target.checked } })
                            }
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="panel-card">
                    <h3>Change Password</h3>
                    {pwdFeedback && (
                      <div className={`alert ${pwdFeedback.ok ? "alert-success" : "alert-error"}`}>
                        <span>{pwdFeedback.message}</span>
                      </div>
                    )}
                    <form onSubmit={handlePasswordSubmit} style={{ display: "grid", gap: 12 }}>
                      <div className="form-field">
                        <label htmlFor="pwd-current">Current Password</label>
                        <input
                          id="pwd-current"
                          className="input"
                          type="password"
                          required
                          value={pwdCurrent}
                          onChange={(e) => setPwdCurrent(e.target.value)}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="pwd-next">New Password</label>
                        <input
                          id="pwd-next"
                          className="input"
                          type="password"
                          minLength={6}
                          required
                          value={pwdNext}
                          onChange={(e) => setPwdNext(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn btn-dark">Update Password</button>
                    </form>
                  </div>

                  <div className="panel-card">
                    <h3 style={{ marginBottom: 6 }}>Account Data Export</h3>
                    <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 12 }}>
                      Download a JSON copy of your profile details, delivery addresses, orders, and reviews.
                    </p>
                    <button type="button" className="btn btn-outline btn-sm" onClick={exportAccountData}>
                      Download My Data (JSON)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </section>

      <Modal
        open={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        badge={editingAddrId ? "Edit Address" : "New Address"}
        title={editingAddrId ? "Update Delivery Address" : "Add Delivery Address"}
        subtitle="Saved addresses prefill automatically during checkout across Bangladesh."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setAddrModalOpen(false)}>Cancel</button>
            <button type="submit" form="account-address-form" className="btn btn-primary">
              {editingAddrId ? "Save Address" : "Add Address"}
            </button>
          </>
        }
      >
        <form id="account-address-form" onSubmit={handleSaveAddress} className="form-grid">
          <div className="form-field">
            <label htmlFor="addr-label">Label</label>
            <input id="addr-label" className="input" required value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} placeholder="Home / Office" />
          </div>
          <div className="form-field">
            <label htmlFor="addr-recipient">Recipient Name</label>
            <input id="addr-recipient" className="input" required value={addrForm.recipient} onChange={(e) => setAddrForm({ ...addrForm, recipient: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="addr-phone">Phone Number</label>
            <input id="addr-phone" className="input" required value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="addr-postal">Postal Code</label>
            <input id="addr-postal" className="input" required value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} />
          </div>
          <div className="form-field is-full">
            <label htmlFor="addr-street">Street Address</label>
            <input id="addr-street" className="input" required value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="addr-city">City</label>
            <input id="addr-city" className="input" required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="addr-region">Division / Region</label>
            <input id="addr-region" className="input" required value={addrForm.region} onChange={(e) => setAddrForm({ ...addrForm, region: e.target.value })} />
          </div>
          <div className="form-field is-full">
            <label htmlFor="addr-country">Country</label>
            <select id="addr-country" className="select" value={addrForm.country || "Bangladesh"} onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}>
              <option value="Bangladesh">Bangladesh</option>
              <option value="United States">United States</option>
              <option value="Canada">Canada</option>
              <option value="United Kingdom">United Kingdom</option>
            </select>
          </div>
          <div className="form-field is-full">
            <label className="check-row">
              <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })} />
              <span>Set as default delivery address</span>
            </label>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(upgradeModalTier)}
        onClose={() => setUpgradeModalTier("")}
        badge="Membership Upgrade"
        title={`Request Upgrade to ${upgradeModalTier}`}
        subtitle="Our admin team reviews every request and activates perks upon approval."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setUpgradeModalTier("")}>
              Cancel
            </button>
            <button type="submit" form="membership-upgrade-form" className="btn btn-primary">
              Submit Request
            </button>
          </>
        }
      >
        <form id="membership-upgrade-form" onSubmit={handleUpgradeSubmit} className="form-grid">
          {upgradeError && (
            <div className="form-field is-full">
              <div className="alert alert-error">{upgradeError}</div>
            </div>
          )}
          <div className="form-field is-full">
            <label htmlFor="up-method">Verification / Payment Method</label>
            <select
              id="up-method"
              className="select"
              value={upgradeMethod}
              onChange={(e) => setUpgradeMethod(e.target.value)}
            >
              <option value="Spend Eligibility">Qualifying Spend Eligibility</option>
              <option value="bKash Transfer">bKash Membership Transfer</option>
              <option value="Nagad Transfer">Nagad Membership Transfer</option>
              <option value="Card / Bank">Card or Bank Transfer</option>
            </select>
          </div>
          <div className="form-field is-full">
            <label htmlFor="up-ref">Transaction ID / Reference (Optional)</label>
            <input
              id="up-ref"
              className="input"
              placeholder="e.g. TXN-BK-99104"
              value={upgradeRef}
              onChange={(e) => setUpgradeRef(e.target.value)}
            />
          </div>
          <div className="form-field is-full">
            <label htmlFor="up-note">Note to Admin (Optional)</label>
            <textarea
              id="up-note"
              className="textarea"
              rows={3}
              placeholder="Mention recent order numbers or why you're requesting this upgrade..."
              value={upgradeNote}
              onChange={(e) => setUpgradeNote(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={newMsgOpen}
        onClose={() => setNewMsgOpen(false)}
        badge="Support Inquiry"
        title="Message KINO Support"
        subtitle="Replies from our Banani, Dhaka team appear directly inside this thread."
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setNewMsgOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="account-new-msg-form" className="btn btn-primary">
              Send Inquiry
            </button>
          </>
        }
      >
        <form id="account-new-msg-form" onSubmit={handleSendNewMessage} className="form-grid">
          <div className="form-field is-full">
            <label htmlFor="nm-subj">Subject</label>
            <input
              id="nm-subj"
              className="input"
              required
              placeholder="e.g. Question about order KN-837412 delivery"
              value={newMsgForm.subject}
              onChange={(e) => setNewMsgForm({ ...newMsgForm, subject: e.target.value })}
            />
          </div>
          <div className="form-field is-full">
            <label htmlFor="nm-body">Message</label>
            <textarea
              id="nm-body"
              className="textarea"
              rows={4}
              required
              placeholder="Describe how we can help..."
              value={newMsgForm.message}
              onChange={(e) => setNewMsgForm({ ...newMsgForm, message: e.target.value })}
            />
          </div>
        </form>
      </Modal>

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
