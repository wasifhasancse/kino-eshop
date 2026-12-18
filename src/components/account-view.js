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

  const userReviews = reviews.filter(
    (r) =>
      r.userId === currentUser.id ||
      r.author?.toLowerCase() === currentUser.name.toLowerCase()
  );
  const safeOrderPage = Math.min(orderPage, Math.max(1, Math.ceil(filteredOrders.length / ACC_ORDERS_PAGE_SIZE)));
  const orderStart = (safeOrderPage - 1) * ACC_ORDERS_PAGE_SIZE;
  const pagedOrders = filteredOrders.slice(orderStart, orderStart + ACC_ORDERS_PAGE_SIZE);

  const safeReviewPage = Math.min(reviewPage, Math.max(1, Math.ceil(userReviews.length / ACC_REVIEWS_PAGE_SIZE)));
  const reviewStart = (safeReviewPage - 1) * ACC_REVIEWS_PAGE_SIZE;
  const pagedReviews = userReviews.slice(reviewStart, reviewStart + ACC_REVIEWS_PAGE_SIZE);
  const wishlistProducts = favorites.map((id) => findProduct(id)).filter(Boolean);
  const defaultAddress =
    currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0] || null;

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
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="profile-mini-head">
              <div className="profile-avatar">{getInitials(currentUser.name)}</div>
              <div style={{ minWidth: 0 }}>
                <strong className="profile-mini-name">{currentUser.name}</strong>
                <span className="profile-mini-email">{currentUser.email}</span>
                <span className={`badge ${isAdmin ? "badge-accent" : "badge-success"}`} style={{ marginTop: 6 }}>
                  <IconAward size={11} style={{ marginRight: 4 }} />
                  {isAdmin ? "Admin" : currentUser.tier}
                </span>
              </div>
            </div>

            <nav className="dash-nav" aria-label="Account sections">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`dash-nav-btn ${tab === id ? "is-active" : ""}`}
                  onClick={() => setTab(id)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
              {isAdmin && (
                <Link href="/admin" className="dash-nav-btn is-admin-link">
                  <IconDashboard size={16} />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              <button type="button" className="dash-nav-btn is-danger" onClick={logout}>
                <IconLogOut size={16} />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          <main className="dashboard-main">
            {tab === "overview" && (
              <>
                <div className="dash-welcome">
                  <div>
                    <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 4 }}>
                      Member since {currentUser.joinedAt}
                    </span>
                    <h1>Hello, {currentUser.name.split(" ")[0]}</h1>
                    <p>{currentUser.bio || "Manage your orders, delivery addresses, and product reviews."}</p>
                  </div>
                  <Link href="/shop" className="btn btn-primary">
                    Continue Shopping
                  </Link>
                </div>

                <div className="kpi-grid">
                  <div className="kpi-card">
                    <span>Purchased Orders</span>
                    <strong>{userOrders.length}</strong>
                    <small>{userOrders.filter((o) => o.status === "Delivered").length} delivered</small>
                  </div>
                  <div className="kpi-card">
                    <span>Total Spent</span>
                    <strong>{money(totalSpent)}</strong>
                    <small>Across completed orders</small>
                  </div>
                  <div className="kpi-card">
                    <span>Saved Addresses</span>
                    <strong>{currentUser.addresses.length}</strong>
                    <small>{defaultAddress ? defaultAddress.city : "Add an address"}</small>
                  </div>
                  <div className="kpi-card">
                    <span>Reviews Written</span>
                    <strong>{userReviews.length}</strong>
                    <small>{wishlistProducts.length} items in wishlist</small>
                  </div>
                </div>

                <div className="dash-split">
                  <div className="panel-card">
                    <div className="dash-card-head">
                      <h3>Recent Orders</h3>
                      <button type="button" className="filter-clear-btn" onClick={() => setTab("orders")}>
                        View all
                      </button>
                    </div>
                    {userOrders.length === 0 ? (
                      <p style={{ color: "var(--ink-muted)", fontSize: 14 }}>No orders placed yet.</p>
                    ) : (
                      <div style={{ display: "grid", gap: 10 }}>
                        {userOrders.slice(0, 3).map((order) => (
                          <div key={order.orderNumber} className="dash-order-row">
                            <div>
                              <strong>{order.orderNumber}</strong>
                              <span>{order.placedAt} · {order.itemCount} item(s)</span>
                            </div>
                            <span className={`badge ${statusBadgeClass(order.status)}`}>{order.status}</span>
                            <strong>{money(order.total)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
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
                </div>
              </>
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
                  <div className="filter-pills-row" style={{ marginBottom: 0 }}>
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
                </div>

                {filteredOrders.length === 0 ? (
                  <p style={{ color: "var(--ink-muted)", padding: "24px 0" }}>
                    No orders match this status.
                  </p>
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

                        <div className="account-order-meta">
                          <span><strong>Payment:</strong> {order.payment}</span>
                          <span><strong>Delivery:</strong> {order.deliveryLabel}</span>
                          <span><strong>Ship to:</strong> {order.addressLine}</span>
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
                  <p style={{ color: "var(--ink-muted)", padding: "24px 0" }}>No saved addresses yet.</p>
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
                <div className="dash-card-head">
                  <div>
                    <h2>My Product Reviews ({userReviews.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Edit or remove reviews you have shared on KINO products.
                    </p>
                  </div>
                </div>

                {userReviews.length === 0 ? (
                  <p style={{ color: "var(--ink-muted)", padding: "24px 0" }}>
                    You haven&apos;t reviewed any products yet. Visit a purchased product page to leave feedback.
                  </p>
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
                      totalItems={userReviews.length}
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
                <div className="dash-card-head">
                  <h2>Saved Wishlist ({wishlistProducts.length})</h2>
                  <Link href="/shop?view=favorites" className="filter-clear-btn" style={{ color: "var(--ink)" }}>
                    Open full view
                  </Link>
                </div>
                {wishlistProducts.length === 0 ? (
                  <p style={{ color: "var(--ink-muted)" }}>No items saved yet.</p>
                ) : (
                  <div className="address-grid">
                    {wishlistProducts.map((product) => (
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

            {tab === "profile" && (
              <div style={{ display: "grid", gap: 20 }}>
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

                <div className="dash-split">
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
