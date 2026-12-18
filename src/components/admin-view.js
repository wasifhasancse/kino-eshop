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
      <>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Admin Dashboard" }]} />
        <div className="container" style={{ padding: "24px 24px 72px" }}>
          <EmptyState
            icon={<IconShield size={26} />}
            title={currentUser ? "Admin access required" : "Sign in as Admin to continue"}
            description="Sign in using the demo admin account (admin@kino.com.bd / admin1234) to manage products, categories, brands, orders, users, coupons, reviews, and store settings."
            actionLabel="Go to Admin Sign In"
            actionHref="/login?next=/admin"
          />
        </div>
      </>
    );
  }

  const activeSettings = settingsDraft || storeSettings;

  // Filtered + paginated datasets
  const filteredProducts = products.filter((p) => {
    const q = prodQuery.trim().toLowerCase();
    const matchQ = !q || `${p.name} ${p.sku} ${p.categoryLabel} ${p.brand || ""}`.toLowerCase().includes(q);
    const matchCat = prodCat === "all" || p.category === prodCat;
    return matchQ && matchCat;
  });
  const safeProdPage = Math.min(prodPage, Math.max(1, Math.ceil(filteredProducts.length / PROD_PAGE_SIZE)));
  const prodStart = (safeProdPage - 1) * PROD_PAGE_SIZE;
  const pagedProducts = filteredProducts.slice(prodStart, prodStart + PROD_PAGE_SIZE);

  const filteredOrders = orderFilter === "All" ? orders : orders.filter((o) => o.status === orderFilter);
  const safeOrderPage = Math.min(orderPage, Math.max(1, Math.ceil(filteredOrders.length / ORDER_PAGE_SIZE)));
  const orderStart = (safeOrderPage - 1) * ORDER_PAGE_SIZE;
  const pagedOrders = filteredOrders.slice(orderStart, orderStart + ORDER_PAGE_SIZE);

  const safeUserPage = Math.min(userPage, Math.max(1, Math.ceil(users.length / USER_PAGE_SIZE)));
  const userStart = (safeUserPage - 1) * USER_PAGE_SIZE;
  const pagedUsers = users.slice(userStart, userStart + USER_PAGE_SIZE);

  const safeCouponPage = Math.min(couponPage, Math.max(1, Math.ceil(coupons.length / COUPON_PAGE_SIZE)));
  const couponStart = (safeCouponPage - 1) * COUPON_PAGE_SIZE;
  const pagedCoupons = coupons.slice(couponStart, couponStart + COUPON_PAGE_SIZE);

  const filteredReviews = reviewFilter === "All" ? reviews : reviews.filter((r) => r.status === reviewFilter);
  const safeReviewPage = Math.min(reviewPage, Math.max(1, Math.ceil(filteredReviews.length / REVIEW_PAGE_SIZE)));
  const reviewStart = (safeReviewPage - 1) * REVIEW_PAGE_SIZE;
  const pagedReviews = filteredReviews.slice(reviewStart, reviewStart + REVIEW_PAGE_SIZE);

  const liveOrderInspect = orderModal
    ? orders.find((o) => o.orderNumber === orderModal.orderNumber) || orderModal
    : null;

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
    const payload = {
      name: prodForm.name.trim(),
      sku: prodForm.sku.trim(),
      category: prodForm.category,
      brand: prodForm.brand,
      price: Number(prodForm.price),
      compareAt: Number(prodForm.compareAt),
      stock: Number(prodForm.stock),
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
    if (editingCatSlug) updateCategory(editingCatSlug, catForm);
    else addCategory(catForm);
    setCatModal(false);
  }

  function handleSaveBrand(e) {
    e.preventDefault();
    if (editingBrandId) updateBrand(editingBrandId, brandForm);
    else addBrand(brandForm);
    setBrandModal(false);
  }

  function handleAddCoupon(e) {
    e.preventDefault();
    const res = addCoupon(couponForm);
    if (res.ok) setCouponForm({ code: "", type: "percent", value: 15, label: "" });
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

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Admin Dashboard" }]} />

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="profile-mini-head">
              <div className="profile-avatar" style={{ background: "var(--accent)", color: "var(--ink)" }}>
                AD
              </div>
              <div style={{ minWidth: 0 }}>
                <strong className="profile-mini-name">{currentUser.name}</strong>
                <span className="profile-mini-email">Store Admin Console</span>
                <span className="badge badge-accent" style={{ marginTop: 6 }}>
                  Full Access
                </span>
              </div>
            </div>

            <nav className="dash-nav" aria-label="Admin navigation">
              {ADMIN_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`dash-nav-btn ${tab === id ? "is-active" : ""}`}
                  onClick={() => setTab(id)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {id === "products" && <span className="dash-count">{products.length}</span>}
                  {id === "orders" && <span className="dash-count">{orders.length}</span>}
                  {id === "users" && <span className="dash-count">{users.length}</span>}
                </button>
              ))}
              <Link href="/account" className="dash-nav-btn is-admin-link">
                <IconShield size={16} />
                <span>My Profile</span>
              </Link>
              <button type="button" className="dash-nav-btn is-danger" onClick={logout}>
                <IconLogOut size={16} />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          <main className="dashboard-main">
            {/* OVERVIEW WITH RECHARTS */}
            {tab === "overview" && (
              <>
                <div className="dash-welcome">
                  <div>
                    <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 4 }}>
                      KINO Control Center
                    </span>
                    <h1>Store Analytics Overview</h1>
                    <p>Live charts and KPIs synced directly with orders, inventory, and reviews.</p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={openNewProduct}>
                      <IconPlus size={14} /> Add Product
                    </button>
                    <Link href="/shop" className="btn btn-light btn-sm">
                      View Storefront
                    </Link>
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
                    <RevenueOrdersChart orders={orders} money={money} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Order Status Distribution</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{orders.length} total orders</p>
                      </div>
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
                    </div>
                    <CategoryInventoryChart products={products} categories={categories} money={money} />
                  </div>

                  <div className="panel-card">
                    <div className="dash-card-head">
                      <div>
                        <h3>Payment Method Share</h3>
                        <p style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>bKash, Nagad, COD, Card &amp; Bank</p>
                      </div>
                    </div>
                    <PaymentMethodsChart orders={orders} />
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

                <div className="admin-toolbar">
                  <div className="compact-search" style={{ width: 260 }}>
                    <IconSearch size={15} />
                    <input
                      type="search"
                      placeholder="Search name, SKU, brand..."
                      value={prodQuery}
                      onChange={(e) => {
                        setProdQuery(e.target.value);
                        setProdPage(1);
                      }}
                    />
                  </div>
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
                      {pagedProducts.map((p, idx) => {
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
            {tab === "categories" && (
              <div className="panel-card">
                <div className="dash-card-head">
                  <div>
                    <h2>Categories ({categories.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Controls header menu, shop filters, and collections page.
                    </p>
                  </div>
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

                <div className="address-grid">
                  {categories.map((cat, idx) => {
                    const count = products.filter((p) => p.category === cat.slug).length;
                    return (
                      <article key={cat.slug} className="address-card">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                          <span className="index-pill">#{String(idx + 1).padStart(2, "0")}</span>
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
              </div>
            )}

            {/* BRANDS */}
            {tab === "brands" && (
              <div className="panel-card">
                <div className="dash-card-head">
                  <div>
                    <h2>Brands ({brands.length})</h2>
                    <p style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
                      Manage partner brands shown in the marquee and product forms.
                    </p>
                  </div>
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

                <div className="address-grid">
                  {brands.map((brand, idx) => {
                    const count = products.filter((p) => p.brand === brand.slug).length;
                    return (
                      <article key={brand.id} className="address-card">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                          <span className="index-pill">#{String(idx + 1).padStart(2, "0")}</span>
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
              </div>
            )}

            {/* ORDERS */}
            {tab === "orders" && (
              <div className="panel-card">
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 10 }}>
                  <h2>Orders ({filteredOrders.length})</h2>
                  <div className="filter-pills-row" style={{ marginBottom: 0 }}>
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
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOrderModal(o)}>
                              Inspect
                            </button>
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

            {/* USERS */}
            {tab === "users" && (
              <div className="panel-card">
                <div className="dash-card-head">
                  <h2>Registered Users ({users.length})</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th className="col-index">#</th>
                        <th>User</th>
                        <th>Phone</th>
                        <th>Orders</th>
                        <th>Total Spend</th>
                        <th>Role</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedUsers.map((u, idx) => {
                        const uOrders = orders.filter((o) => o.userId === u.id || o.email === u.email);
                        const spend = uOrders
                          .filter((o) => o.status !== "Cancelled")
                          .reduce((s, o) => s + (Number(o.total) || 0), 0);
                        return (
                          <tr key={u.id}>
                            <td className="col-index">{userStart + idx + 1}</td>
                            <td>
                              <div>
                                <strong>{u.name}</strong>
                                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{u.email}</div>
                              </div>
                            </td>
                            <td>{u.phone || "—"}</td>
                            <td>{uOrders.length}</td>
                            <td><strong>{money(spend)}</strong></td>
                            <td>
                              <select
                                className="select-control"
                                style={{ height: 32, fontSize: 12.5 }}
                                value={u.role}
                                onChange={(e) => updateUserRole(u.id, e.target.value)}
                              >
                                <option value="user">user</option>
                                <option value="admin">admin</option>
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
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={safeUserPage}
                  totalItems={users.length}
                  pageSize={USER_PAGE_SIZE}
                  onPageChange={setUserPage}
                  label="Users pagination"
                  itemLabel="users"
                />
              </div>
            )}

            {/* COUPONS */}
            {tab === "coupons" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="panel-card">
                  <h3>Create Promo Code</h3>
                  <form
                    onSubmit={handleAddCoupon}
                    className="form-grid"
                    style={{ gridTemplateColumns: "1fr 140px 120px 1.4fr auto", alignItems: "end" }}
                  >
                    <div className="form-field">
                      <label htmlFor="cp-code">Code</label>
                      <input
                        id="cp-code"
                        className="input"
                        required
                        placeholder="DHAKA15"
                        value={couponForm.code}
                        onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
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
                    </div>
                    <div className="form-field">
                      <label htmlFor="cp-val">Value</label>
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
                    </div>
                    <div className="form-field">
                      <label htmlFor="cp-label">Description</label>
                      <input
                        id="cp-label"
                        className="input"
                        placeholder="15% off winter edit"
                        value={couponForm.label}
                        onChange={(e) => setCouponForm({ ...couponForm, label: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
                      Add
                    </button>
                  </form>
                </div>

                <div className="panel-card">
                  <h3>Active &amp; Saved Coupons ({coupons.length})</h3>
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
                    totalItems={coupons.length}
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
                <div className="dash-card-head" style={{ flexWrap: "wrap", gap: 10 }}>
                  <h2>Reviews Moderation ({filteredReviews.length})</h2>
                  <div className="filter-pills-row" style={{ marginBottom: 0 }}>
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

            {/* SETTINGS */}
            {tab === "settings" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div className="panel-card">
                  <h2>Store Settings</h2>
                  <form onSubmit={handleSaveSettings} className="form-grid">
                    <div className="form-field"><label htmlFor="st-name">Store Name</label><input id="st-name" className="input" value={activeSettings.name} onChange={(e) => setSettingsDraft({ ...activeSettings, name: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-tagline">Tagline</label><input id="st-tagline" className="input" value={activeSettings.tagline} onChange={(e) => setSettingsDraft({ ...activeSettings, tagline: e.target.value })} /></div>
                    <div className="form-field is-full"><label htmlFor="st-announcement">Announcement Bar Message</label><input id="st-announcement" className="input" value={activeSettings.announcement} onChange={(e) => setSettingsDraft({ ...activeSettings, announcement: e.target.value })} /></div>
                    <div className="form-field is-full"><label htmlFor="st-address">Store Address</label><input id="st-address" className="input" value={activeSettings.address} onChange={(e) => setSettingsDraft({ ...activeSettings, address: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-phone">Support Phone</label><input id="st-phone" className="input" value={activeSettings.phone} onChange={(e) => setSettingsDraft({ ...activeSettings, phone: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-email">Support Email</label><input id="st-email" className="input" value={activeSettings.email} onChange={(e) => setSettingsDraft({ ...activeSettings, email: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-free">Free Shipping Threshold (USD base)</label><input id="st-free" className="input" type="number" value={activeSettings.freeShippingThreshold} onChange={(e) => setSettingsDraft({ ...activeSettings, freeShippingThreshold: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-flat">Flat Standard Shipping (USD base)</label><input id="st-flat" className="input" type="number" value={activeSettings.flatShipping} onChange={(e) => setSettingsDraft({ ...activeSettings, flatShipping: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-tax">Tax Rate (e.g. 0.0825)</label><input id="st-tax" className="input" type="number" step="0.0025" value={activeSettings.taxRate} onChange={(e) => setSettingsDraft({ ...activeSettings, taxRate: e.target.value })} /></div>
                    <div className="form-field"><label htmlFor="st-hours">Business Hours</label><input id="st-hours" className="input" value={activeSettings.hours} onChange={(e) => setSettingsDraft({ ...activeSettings, hours: e.target.value })} /></div>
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
      </section>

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

        <form id="admin-product-form" onSubmit={handleSaveProduct} className="form-grid">
          <div className="form-field is-full"><label>Product Name</label><input className="input" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} /></div>
          <div className="form-field"><label>SKU</label><input className="input" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} placeholder="KN-NEW-13" /></div>
          <div className="form-field"><label>Badge</label><input className="input" value={prodForm.badge} onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })} placeholder="New / Sale / Best Seller" /></div>
          <div className="form-field"><label>Category</label><select className="select" value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <div className="form-field"><label>Brand</label><select className="select" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}>{brands.map((b) => <option key={b.id} value={b.slug}>{b.name}</option>)}</select></div>
          <div className="form-field"><label>Price (USD base)</label><input className="input" type="number" required min="1" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} /></div>
          <div className="form-field"><label>Compare At (USD base)</label><input className="input" type="number" min="0" value={prodForm.compareAt} onChange={(e) => setProdForm({ ...prodForm, compareAt: e.target.value })} /></div>
          <div className="form-field"><label>Stock Qty</label><input className="input" type="number" min="0" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} /></div>
          <div className="form-field"><label>Status</label><select className="select" value={prodForm.status} onChange={(e) => setProdForm({ ...prodForm, status: e.target.value })}><option value="Active">Active</option><option value="Draft">Draft</option></select></div>
          <div className="form-field"><label>Image</label><select className="select" value={prodForm.image} onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}>{AVAILABLE_IMAGES.map((img) => <option key={img} value={img}>{img}</option>)}</select></div>
          <div className="form-field"><label>Primary Filter Color</label><select className="select" value={prodForm.color} onChange={(e) => setProdForm({ ...prodForm, color: e.target.value })}><option value="black">black</option><option value="white">white</option><option value="blue">blue</option></select></div>
          <div className="form-field"><label>Color Variants (comma)</label><input className="input" value={prodForm.colorsText} onChange={(e) => setProdForm({ ...prodForm, colorsText: e.target.value })} /></div>
          <div className="form-field"><label>Size Variants (comma)</label><input className="input" value={prodForm.sizesText} onChange={(e) => setProdForm({ ...prodForm, sizesText: e.target.value })} /></div>
          <div className="form-field is-full"><label>Short Description</label><textarea className="textarea" style={{ minHeight: 80 }} value={prodForm.shortDescription} onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })} /></div>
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
        <form id="admin-cat-form" onSubmit={handleSaveCategory} className="form-grid">
          <div className="form-field"><label>Name</label><input className="input" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} /></div>
          <div className="form-field"><label>Slug</label><input className="input" disabled={Boolean(editingCatSlug)} placeholder="auto-from-name" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} /></div>
          <div className="form-field is-full"><label>Description</label><input className="input" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} /></div>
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
        <form id="admin-brand-form" onSubmit={handleSaveBrand} className="form-grid">
          <div className="form-field"><label>Brand Name</label><input className="input" required value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} /></div>
          <div className="form-field"><label>Origin Country</label><input className="input" value={brandForm.origin} onChange={(e) => setBrandForm({ ...brandForm, origin: e.target.value })} /></div>
          <div className="form-field"><label>Logo</label><select className="select" value={brandForm.logo} onChange={(e) => setBrandForm({ ...brandForm, logo: e.target.value })}>{VENDOR_LOGOS.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>
          <div className="form-field"><label>Status</label><select className="select" value={brandForm.status} onChange={(e) => setBrandForm({ ...brandForm, status: e.target.value })}><option value="Active">Active</option><option value="Hidden">Hidden</option></select></div>
          <div className="form-field is-full"><label>Description</label><input className="input" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} /></div>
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
