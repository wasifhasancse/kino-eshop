"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Chip, ProgressBar, ScrollShadow } from "@heroui/react";
import { CURRENCIES } from "../lib/catalog";
import {
  IconArrowRight,
  IconCart,
  IconCheck,
  IconChevronDown,
  IconCompare,
  IconDashboard,
  IconHeart,
  IconLock,
  IconLogOut,
  IconMapPin,
  IconMenu,
  IconMinus,
  IconPackage,
  IconPhone,
  IconPlus,
  IconSearch,
  IconSparkles,
  IconTrash,
  IconUser,
  IconX,
} from "./icons";
import { ConfirmDeleteModal } from "./modals";
import { useStore } from "./storefront-context";
import { RatingStars } from "./ui";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "Deals", href: "/deals" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const {
    categories,
    storeSettings,
    findProduct,
    currentUser,
    isAdmin,
    logout,
    cart,
    favorites,
    totals,
    itemCount,
    favoriteCount,
    compareCount,
    currency,
    setCurrency,
    money,
    setQuantity,
    removeFromCart,
    saveForLater,
    moveFavoriteToCart,
    addAllFavoritesToCart,
    toggleFavorite,
    clearFavorites,
  } = useStore();

  const [searchText, setSearchText] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [activePopover, setActivePopover] = useState(""); // "" | "wishlist" | "cart" | "account"
  const [confirmClearWish, setConfirmClearWish] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const catRef = useRef(null);
  const currRef = useRef(null);
  const wishlistRef = useRef(null);
  const cartRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (catRef.current && !catRef.current.contains(event.target)) {
        setCategoriesOpen(false);
      }
      if (currRef.current && !currRef.current.contains(event.target)) {
        setCurrencyOpen(false);
      }
      const inWishlist = wishlistRef.current && wishlistRef.current.contains(event.target);
      const inCart = cartRef.current && cartRef.current.contains(event.target);
      const inAccount = accountRef.current && accountRef.current.contains(event.target);
      if (!inWishlist && !inCart && !inAccount) {
        setActivePopover("");
      }
    }
    function handleEscape(event) {
      if (event.key === "Escape") {
        setCategoriesOpen(false);
        setCurrencyOpen(false);
        setActivePopover("");
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.dataset.header = isHome ? "full" : "compact";
    }
  }, [isHome]);

  const cartItems = cart
    .map((entry) => ({ ...entry, product: findProduct(entry.id) }))
    .filter((entry) => entry.product);

  const wishlistItems = favorites
    .map((id) => findProduct(id))
    .filter(Boolean);

  const wishlistTotalValue = wishlistItems.reduce((sum, item) => sum + item.price, 0);
  const freeShippingThreshold = Number(storeSettings.freeShippingThreshold) || 200;
  const freeShippingPct = Math.min(
    100,
    Math.round((totals.subtotal / freeShippingThreshold) * 100)
  );
  const activeCategories = categories.filter((c) => c.status !== "Hidden");
  const userInitials = currentUser
    ? currentUser.name.split(" ").filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase()
    : "";

  function isActive(href) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = searchText.trim();
    setMobileOpen(false);
    setActivePopover("");
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function closeAll() {
    setActivePopover("");
    setCategoriesOpen(false);
    setCurrencyOpen(false);
    setMobileOpen(false);
  }

  function renderWishlistPopover() {
    if (activePopover !== "wishlist") return null;
    return (
      <div className="pop-card" role="dialog" aria-label="Wishlist popup">
        <span className="pop-caret" aria-hidden="true" />
        <div className="pop-header">
          <div className="pop-title-group">
            <h4>Saved Wishlist</h4>
            <span className="pop-count-pill">{favoriteCount}</span>
          </div>
          <div className="pop-header-actions">
            {wishlistItems.length > 0 && (
              <button
                type="button"
                className="pop-text-btn"
                onClick={() => {
                  setActivePopover("");
                  setConfirmClearWish(true);
                }}
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              className="pop-close-btn"
              aria-label="Close wishlist popup"
              onClick={() => setActivePopover("")}
            >
              <IconX size={15} />
            </button>
          </div>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="pop-empty">
            <span className="pop-empty-icon">
              <IconHeart size={22} />
            </span>
            <h5>Your wishlist is empty</h5>
            <p>Tap the heart icon on any piece to save it here for quick access.</p>
            <Link href="/shop" className="btn btn-primary btn-sm" onClick={closeAll}>
              Explore Catalog
            </Link>
          </div>
        ) : (
          <>
            <div className="pop-subbar">
              <span>Saved collection value</span>
              <strong>{money(wishlistTotalValue)}</strong>
            </div>

            <ScrollShadow className="kino-popover-scroll" hideScrollBar>
            <div className="pop-list">
              {wishlistItems.map((item) => {
                const off =
                  item.compareAt && item.compareAt > item.price
                    ? Math.round(((item.compareAt - item.price) / item.compareAt) * 100)
                    : 0;
                return (
                  <div className="pop-item" key={item.id}>
                    <Link href={`/detail/${item.id}`} className="pop-thumb" onClick={closeAll}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/img/${item.image}`} alt={item.name} />
                    </Link>

                    <div className="pop-item-main">
                      <span className="pop-item-cat">{item.categoryLabel}</span>
                      <Link href={`/detail/${item.id}`} className="pop-item-name" onClick={closeAll}>
                        {item.name}
                      </Link>
                      <RatingStars rating={item.rating} />
                      <div className="pop-price-line">
                        <strong>{money(item.price)}</strong>
                        {off > 0 && <span className="pop-off-tag">−{off}%</span>}
                      </div>
                    </div>

                    <div className="pop-item-side">
                      <button
                        type="button"
                        className="pop-mini-cta"
                        onClick={() => moveFavoriteToCart(item.id)}
                      >
                        <IconCart size={13} />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        className="pop-remove-btn"
                        aria-label={`Remove ${item.name} from wishlist`}
                        onClick={() => toggleFavorite(item.id)}
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            </ScrollShadow>

            <div className="pop-footer">
              <div className="pop-cta-grid">
                <Link href="/shop?view=favorites" className="btn btn-outline btn-sm" onClick={closeAll}>
                  View All Saved
                </Link>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    addAllFavoritesToCart();
                    setActivePopover("cart");
                  }}
                >
                  <IconCart size={14} />
                  <span>Add All</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  function renderCartPopover() {
    if (activePopover !== "cart") return null;
    return (
      <div className="pop-card" role="dialog" aria-label="Shopping cart popup">
        <span className="pop-caret" aria-hidden="true" />
        <div className="pop-header">
          <div className="pop-title-group">
            <h4>Shopping Bag</h4>
            <span className="pop-count-pill is-dark">{itemCount}</span>
          </div>
          <button
            type="button"
            className="pop-close-btn"
            aria-label="Close cart popup"
            onClick={() => setActivePopover("")}
          >
            <IconX size={15} />
          </button>
        </div>

        {cartItems.length > 0 && (
          <div className={`pop-ship-bar ${totals.remainingForFreeShipping === 0 ? "is-free" : ""}`}>
            <div className="pop-ship-text">
              {totals.remainingForFreeShipping === 0 ? (
                <>
                  <IconCheck size={14} />
                  <span>Free standard shipping unlocked!</span>
                </>
              ) : (
                <span>
                  Add <strong>{money(totals.remainingForFreeShipping)}</strong> more for free shipping
                </span>
              )}
            </div>
            <ProgressBar
              aria-label="Free shipping progress"
              value={freeShippingPct}
              size="sm"
              color={totals.remainingForFreeShipping === 0 ? "success" : "default"}
              className={`kino-shipping-progress ${totals.remainingForFreeShipping === 0 ? "is-free" : ""}`}
            >
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="pop-empty">
            <span className="pop-empty-icon">
              <IconCart size={22} />
            </span>
            <h5>Your bag is empty</h5>
            <p>Add curated essentials and enjoy complimentary shipping over {money(freeShippingThreshold)}.</p>
            <Link href="/shop" className="btn btn-primary btn-sm" onClick={closeAll}>
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <ScrollShadow className="kino-popover-scroll" hideScrollBar>
            <div className="pop-list">
              {cartItems.map((item) => (
                <div className="pop-item" key={item.key}>
                  <Link href={`/detail/${item.product.id}`} className="pop-thumb" onClick={closeAll}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${item.product.image}`} alt={item.product.name} />
                  </Link>

                  <div className="pop-item-main">
                    <Link href={`/detail/${item.product.id}`} className="pop-item-name" onClick={closeAll}>
                      {item.product.name}
                    </Link>
                    {(item.size || item.color) && (
                      <div className="pop-variant-chips">
                        {item.size && <span>{item.size}</span>}
                        {item.color && <span>{item.color}</span>}
                      </div>
                    )}
                    <div className="pop-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${item.product.name}`}
                        onClick={() => setQuantity(item.key, Math.max(1, item.quantity - 1))}
                      >
                        <IconMinus size={11} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.product.name}`}
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                      >
                        <IconPlus size={11} />
                      </button>
                    </div>
                  </div>

                  <div className="pop-item-side">
                    <strong className="pop-line-total">
                      {money(item.product.price * item.quantity)}
                    </strong>
                    <div className="pop-row-icons">
                      <button
                        type="button"
                        className="pop-remove-btn"
                        title="Save for later"
                        aria-label={`Save ${item.product.name} for later`}
                        onClick={() => saveForLater(item.key)}
                      >
                        <IconHeart size={13} />
                      </button>
                      <button
                        type="button"
                        className="pop-remove-btn is-danger"
                        title="Remove"
                        aria-label={`Remove ${item.product.name}`}
                        onClick={() => removeFromCart(item.key)}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            </ScrollShadow>

            <div className="pop-footer">
              <div className="pop-summary">
                <div className="pop-summary-row">
                  <span>Subtotal</span>
                  <strong>{money(totals.subtotal)}</strong>
                </div>
                <div className="pop-summary-row">
                  <span>Est. Shipping</span>
                  <strong className={totals.shipping === 0 ? "is-free-text" : ""}>
                    {totals.shipping === 0 ? "Free" : money(totals.shipping)}
                  </strong>
                </div>
              </div>

              <div className="pop-cta-grid">
                <Link href="/cart" className="btn btn-outline btn-sm" onClick={closeAll}>
                  View Cart
                </Link>
                <Link href="/checkout" className="btn btn-primary btn-sm" onClick={closeAll}>
                  <span>Checkout</span>
                  <IconArrowRight size={14} />
                </Link>
              </div>
              <p className="pop-secure-note">
                <IconLock size={11} /> Secure checkout · 30-day returns
              </p>
            </div>
          </>
        )}
      </div>
    );
  }

  function renderCurrencyDropdown(variant = "dark") {
    return (
      <div className="currency-wrap" ref={currRef}>
        <button
          type="button"
          className={variant === "light" ? "compact-currency-btn" : "currency-trigger"}
          aria-expanded={currencyOpen}
          aria-haspopup="menu"
          onClick={() => {
            setCurrencyOpen((open) => !open);
            setActivePopover("");
          }}
        >
          <span>{currency}</span>
          <IconChevronDown size={13} />
        </button>
        {currencyOpen && (
          <div className="dropdown-panel" role="menu">
            {Object.keys(CURRENCIES).map((code) => (
              <button
                key={code}
                type="button"
                role="menuitem"
                className={`dropdown-item ${currency === code ? "is-active" : ""}`}
                onClick={() => {
                  setCurrency(code);
                  setCurrencyOpen(false);
                }}
              >
                <span>
                  {code} ({CURRENCIES[code].symbol})
                </span>
                {currency === code && <IconCheck size={14} />}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderAccountPopover() {
    if (activePopover !== "account") return null;
    return (
      <div className="pop-card" style={{ width: 290 }} role="dialog" aria-label="Account menu">
        <span className="pop-caret" aria-hidden="true" />
        {currentUser ? (
          <>
            <div className="pop-header">
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <span className="profile-avatar is-sm">{userInitials}</span>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: "block", fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {currentUser.name}
                  </strong>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={isAdmin ? "warning" : "success"}
                    style={{ marginTop: 2 }}
                  >
                    <Chip.Label>{isAdmin ? "Admin" : currentUser.tier}</Chip.Label>
                  </Chip>
                </div>
              </div>
              <button type="button" className="pop-close-btn" onClick={() => setActivePopover("")} aria-label="Close">
                <IconX size={14} />
              </button>
            </div>
            <div className="pop-list" style={{ gap: 4, padding: 8 }}>
              <Link href="/account" className="dropdown-item" onClick={closeAll}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconUser size={15} /> My Profile</span>
              </Link>
              <Link href="/account?tab=orders" className="dropdown-item" onClick={closeAll}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconPackage size={15} /> Purchased Items</span>
              </Link>
              <Link href="/account?tab=tracking" className="dropdown-item" onClick={closeAll}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconSearch size={15} /> Track Order</span>
              </Link>
              <Link href="/account?tab=addresses" className="dropdown-item" onClick={closeAll}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconMapPin size={15} /> Delivery Addresses</span>
              </Link>
              {isAdmin && (
                <Link href="/admin" className="dropdown-item is-active" onClick={closeAll}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconDashboard size={15} /> Admin Dashboard</span>
                </Link>
              )}
              <button
                type="button"
                className="dropdown-item"
                style={{ color: "var(--danger)" }}
                onClick={() => { logout(); setActivePopover(""); }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><IconLogOut size={15} /> Sign Out</span>
              </button>
            </div>
          </>
        ) : (
          <div className="pop-empty" style={{ padding: "24px 20px" }}>
            <span className="pop-empty-icon"><IconUser size={22} /></span>
            <h5>Welcome to {storeSettings.name}</h5>
            <p>Sign in with demo customer or admin credentials to unlock profile &amp; controls.</p>
            <Link href="/login" className="btn btn-primary btn-sm btn-block" onClick={closeAll}>
              Sign In / Demo Access
            </Link>
          </div>
        )}
      </div>
    );
  }

  function renderActionButtons() {
    return (
      <div className="header-actions">
        <div className="nav-popover-wrap" ref={accountRef}>
          <button
            type="button"
            className={`icon-btn ${currentUser ? "is-signed-in" : ""} ${activePopover === "account" ? "is-popover-open" : ""}`}
            aria-label="Account menu"
            aria-expanded={activePopover === "account"}
            title={currentUser ? currentUser.name : "Sign In"}
            onClick={() => setActivePopover((curr) => (curr === "account" ? "" : "account"))}
          >
            {currentUser ? <span style={{ fontSize: 12, fontWeight: 800 }}>{userInitials}</span> : <IconUser size={18} />}
          </button>
          {renderAccountPopover()}
        </div>

        <Link
          href="/shop?view=compare"
          className="icon-btn"
          aria-label={`Compare list (${compareCount})`}
          title="Compare"
          onClick={closeAll}
        >
          <IconCompare size={18} />
          {compareCount > 0 && <span className="icon-btn-badge">{compareCount}</span>}
        </Link>

        <div className="nav-popover-wrap" ref={wishlistRef}>
          <button
            type="button"
            className={`icon-btn ${activePopover === "wishlist" ? "is-popover-open" : ""}`}
            aria-label={`Wishlist (${favoriteCount})`}
            aria-expanded={activePopover === "wishlist"}
            aria-haspopup="dialog"
            title="Wishlist"
            onClick={() =>
              setActivePopover((curr) => (curr === "wishlist" ? "" : "wishlist"))
            }
          >
            <IconHeart size={18} filled={favoriteCount > 0} />
            {favoriteCount > 0 && <span className="icon-btn-badge">{favoriteCount}</span>}
          </button>
          {renderWishlistPopover()}
        </div>

        <div className="nav-popover-wrap" ref={cartRef}>
          <button
            type="button"
            className={`icon-btn icon-btn-dark ${activePopover === "cart" ? "is-popover-open" : ""}`}
            aria-label={`Shopping cart (${itemCount})`}
            aria-expanded={activePopover === "cart"}
            aria-haspopup="dialog"
            title="Shopping cart"
            onClick={() => setActivePopover((curr) => (curr === "cart" ? "" : "cart"))}
          >
            <IconCart size={18} />
            {itemCount > 0 && <span className="icon-btn-badge">{itemCount}</span>}
          </button>
          {renderCartPopover()}
        </div>

        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => {
            setMobileOpen((open) => !open);
            setActivePopover("");
          }}
        >
          {mobileOpen ? <IconX size={19} /> : <IconMenu size={19} />}
        </button>
      </div>
    );
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  return (
    <header className={`site-header ${isHome ? "is-home" : "is-compact"}`}>
      {isHome ? (
        <>
          <div className="announcement-bar">
            <div className="container announcement-inner">
              <div className="announcement-copy">
                <IconSparkles size={14} />
                <span>
                  {storeSettings.announcement || `Free shipping over ${money(freeShippingThreshold)} · Use KINO20 for 20% off`}
                </span>
              </div>
              <div className="announcement-controls">
                <nav className="announcement-links" aria-label="Utility navigation">
                  <Link href="/deals">Flash Deal</Link>
                  <Link href="/collections">Bundles</Link>
                  <Link href="/about">About</Link>
                  <Link href="/contact">Help &amp; FAQs</Link>
                </nav>
                {renderCurrencyDropdown("dark")}
              </div>
            </div>
          </div>

          <div className="container">
            <div className="header-main">
              <Link href="/" className="brand-mark" onClick={closeAll}>
                <span className="brand-tile">K</span>
                <span className="brand-text">
                  <span className="brand-name">{storeSettings.name}</span>
                  <span className="brand-sub">Essentials</span>
                </span>
              </Link>

              <form className="header-search is-desktop" onSubmit={handleSearch} role="search">
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search cameras, apparel, lamps, skincare..."
                  aria-label="Search products"
                />
                <button type="submit" aria-label="Submit search">
                  <IconSearch size={17} />
                </button>
              </form>

              {renderActionButtons()}
            </div>

            <div className="mobile-search-row">
              <form className="header-search" onSubmit={handleSearch} role="search">
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                />
                <button type="submit" aria-label="Submit search">
                  <IconSearch size={17} />
                </button>
              </form>
            </div>
          </div>

          <div className="header-nav-bar">
            <div className="container header-nav-inner">
              <div className="nav-group">
                <div className="categories-wrap" ref={catRef}>
                  <button
                    type="button"
                    className="categories-btn"
                    aria-expanded={categoriesOpen}
                    onClick={() => setCategoriesOpen((open) => !open)}
                  >
                    <IconMenu size={16} />
                    <span>All Categories</span>
                    <IconChevronDown size={14} />
                  </button>
                  {categoriesOpen && (
                    <nav className="categories-panel" aria-label="Product categories">
                      {activeCategories.map((category) => (
                        <Link
                          key={category.slug}
                          href={`/shop?category=${category.slug}`}
                          onClick={() => setCategoriesOpen(false)}
                        >
                          <span>{category.name}</span>
                          <small>{category.count}</small>
                        </Link>
                      ))}
                    </nav>
                  )}
                </div>

                <nav className="nav-group" aria-label="Main navigation">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`nav-link ${isActive(link.href) ? "is-active" : ""}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <a href={`tel:${String(storeSettings.phone || "").replace(/[^+\d]/g, "")}`} className="nav-support">
                <IconPhone size={15} />
                <span>
                  Support: <strong>{storeSettings.phone}</strong>
                </span>
              </a>
            </div>
          </div>
        </>
      ) : (
        <div className="container">
          <div className="compact-bar">
            <div className="compact-left">
              <Link href="/" className="brand-mark" onClick={closeAll}>
                <span className="brand-tile is-sm">K</span>
                <span className="brand-name" style={{ fontSize: 18 }}>
                  {storeSettings.name}
                </span>
              </Link>

              <nav className="compact-nav" aria-label="Main navigation">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`compact-nav-link ${isActive(link.href) ? "is-active" : ""}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="compact-right">
              <form className="compact-search" onSubmit={handleSearch} role="search">
                <IconSearch size={15} />
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search catalog..."
                  aria-label="Search products"
                />
              </form>

              <div className="compact-curr-slot">{renderCurrencyDropdown("light")}</div>
              {renderActionButtons()}
            </div>
          </div>

          <div className="mobile-search-row">
            <form className="header-search" onSubmit={handleSearch} role="search">
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
              />
              <button type="submit" aria-label="Submit search">
                <IconSearch size={17} />
              </button>
            </form>
          </div>
        </div>
      )}

      <div className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`}>
        <nav className="mobile-drawer-links" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? "is-active" : ""}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-drawer-cats">
          {activeCategories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="view-tab"
              onClick={() => setMobileOpen(false)}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
      <ConfirmDeleteModal
        open={confirmClearWish}
        onClose={() => setConfirmClearWish(false)}
        onConfirm={clearFavorites}
        title="Clear Wishlist?"
        itemName={`${wishlistItems.length} saved wishlist item(s)`}
        description="This removes every saved item from your wishlist."
        confirmLabel="Clear All"
      />
    </header>
  );
}
