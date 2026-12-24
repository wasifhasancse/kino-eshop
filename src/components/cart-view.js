"use client";

import { useState } from "react";
import Link from "next/link";
import { ProgressBar } from "@heroui/react";
import { DELIVERY_METHODS } from "../lib/catalog";
import {
  IconArrowRight,
  IconCart,
  IconCheck,
  IconHeart,
  IconLock,
  IconMinus,
  IconPlus,
  IconTag,
  IconTrash,
  IconX,
} from "./icons";
import { ConfirmDeleteModal } from "./modals";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState } from "./ui";

export function CartView() {
  const {
    coupons,
    storeSettings,
    findProduct,
    cart,
    favorites,
    recentlyViewed,
    orders,
    totals,
    couponCode,
    deliveryMethod,
    setDeliveryMethod,
    setQuantity,
    removeFromCart,
    saveForLater,
    clearCart,
    moveFavoriteToCart,
    applyCoupon,
    removeCoupon,
    money,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const items = cart
    .map((entry) => ({ ...entry, product: findProduct(entry.id) }))
    .filter((entry) => entry.product);

  const totalItemSavings = items.reduce((sum, item) => {
    const compare = item.product.compareAt || item.product.price;
    return sum + Math.max(0, compare - item.product.price) * item.quantity;
  }, 0);

  const wishlistSuggestions = favorites
    .map((id) => findProduct(id))
    .filter(Boolean)
    .slice(0, 4);

  const recentProducts = recentlyViewed
    .map((id) => findProduct(id))
    .filter(Boolean)
    .slice(0, 4);

  const freeThreshold = Number(storeSettings.freeShippingThreshold) || 200;
  const shippingPct = Math.min(
    100,
    Math.round((totals.subtotal / freeThreshold) * 100)
  );

  function handleApplyCoupon(event) {
    event.preventDefault();
    const result = applyCoupon(promoInput);
    setPromoFeedback(result);
    if (result.ok) setPromoInput("");
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shopping Bag" }]} />

      <div className="container">
        <div
          className="page-title-block"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1>Shopping Bag</h1>
            <p>
              {items.length === 0
                ? "Your bag is currently empty."
                : `${items.reduce((sum, item) => sum + item.quantity, 0)} ${
                    items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? "item" : "items"
                  } ready for checkout.`}
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() =>
                setConfirmState({
                  title: "Clear Shopping Bag?",
                  itemName: `${items.reduce((sum, i) => sum + i.quantity, 0)} item(s) in your bag`,
                  itemMeta: `Subtotal: ${money(totals.subtotal)}`,
                  description: "This will remove all items and any applied promo code from your shopping bag.",
                  confirmLabel: "Clear Bag",
                  onConfirm: () => clearCart(),
                })
              }
            >
              <IconTrash size={14} />
              <span>Clear Bag</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div style={{ paddingBottom: 40 }}>
            <EmptyState
              icon={<IconCart size={26} />}
              title="Your shopping bag is empty"
              description="Looks like you haven't added anything yet. Browse our curated catalog or pick from your saved wishlist below."
              actionLabel="Explore Catalog"
              actionHref="/shop"
            />
          </div>
        ) : (
          <div className="checkout-layout">
            <div>
              <div
                className={`shipping-meter ${
                  totals.remainingForFreeShipping === 0 ? "is-free" : ""
                }`}
              >
                {totals.remainingForFreeShipping === 0 ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                    <IconCheck size={16} /> Complimentary standard shipping unlocked!
                  </span>
                ) : (
                  <span>
                    Add <strong>{money(totals.remainingForFreeShipping)}</strong> more to unlock{" "}
                    <strong>free standard shipping</strong>.
                  </span>
                )}
                <ProgressBar
                  aria-label="Free shipping progress"
                  value={shippingPct}
                  size="sm"
                  color={totals.remainingForFreeShipping === 0 ? "success" : "default"}
                  className={`kino-shipping-progress ${totals.remainingForFreeShipping === 0 ? "is-free" : ""}`}
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
              </div>

              <div className="cart-list">
                {items.map((item) => {
                  const lineTotal = item.product.price * item.quantity;
                  const compareLine =
                    item.product.compareAt && item.product.compareAt > item.product.price
                      ? item.product.compareAt * item.quantity
                      : 0;
                  const isLow = item.product.stock <= 7;

                  return (
                    <article className="cart-card-v2" key={item.key}>
                      <Link href={`/detail/${item.product.id}`} className="cart-card-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/img/${item.product.image}`} alt={item.product.name} />
                      </Link>

                      <div className="cart-card-body">
                        <div className="cart-card-top">
                          <div className="cart-card-meta">
                            <span className="pc-category">{item.product.categoryLabel}</span>
                            <span className="cart-sku">{item.product.sku}</span>
                            <span className={`pc-stock ${isLow ? "is-low" : ""}`}>
                              <span className="pc-stock-dot" />
                              {isLow ? `Only ${item.product.stock} left` : "In stock"}
                            </span>
                          </div>

                          <div className="cart-card-pricing">
                            <strong>{money(lineTotal)}</strong>
                            {compareLine > lineTotal && (
                              <span>{money(compareLine)}</span>
                            )}
                          </div>
                        </div>

                        <Link href={`/detail/${item.product.id}`} className="cart-card-title">
                          {item.product.name}
                        </Link>

                        <div className="cart-variant-row">
                          {item.size && (
                            <span className="cart-variant-pill">
                              Option: <strong>{item.size}</strong>
                            </span>
                          )}
                          {item.color && (
                            <span className="cart-variant-pill">
                              Color: <strong>{item.color}</strong>
                            </span>
                          )}
                          <span className="cart-unit-price">
                            {money(item.product.price)} each
                          </span>
                        </div>

                        <div className="cart-card-actions">
                          <div className="qty-control is-sm">
                            <button
                              type="button"
                              aria-label={`Decrease quantity for ${item.product.name}`}
                              onClick={() => setQuantity(item.key, Math.max(1, item.quantity - 1))}
                            >
                              <IconMinus size={13} />
                            </button>
                            <input
                              type="number"
                              min="1"
                              max={item.product.stock}
                              value={item.quantity}
                              onChange={(event) =>
                                setQuantity(item.key, Math.max(1, Number(event.target.value) || 1))
                              }
                              aria-label={`Quantity for ${item.product.name}`}
                            />
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${item.product.name}`}
                              onClick={() => setQuantity(item.key, item.quantity + 1)}
                            >
                              <IconPlus size={13} />
                            </button>
                          </div>

                          <div className="cart-card-links">
                            <button
                              type="button"
                              className="cart-action-pill"
                              onClick={() => saveForLater(item.key)}
                            >
                              <IconHeart size={13} />
                              <span>Save for later</span>
                            </button>
                            <button
                              type="button"
                              className="cart-remove-pill"
                              onClick={() =>
                                setConfirmState({
                                  title: "Remove Item from Bag?",
                                  itemName: item.product.name,
                                  itemMeta: `Qty ${item.quantity}${item.size ? ` · ${item.size}` : ""}${item.color ? ` · ${item.color}` : ""} · ${money(lineTotal)}`,
                                  description: "You can also use Save for later to keep it in your wishlist instead.",
                                  confirmLabel: "Remove Item",
                                  onConfirm: () => removeFromCart(item.key),
                                })
                              }
                              aria-label={`Remove ${item.product.name}`}
                            >
                              <IconTrash size={14} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href="/shop" className="btn btn-outline">
                  Continue Shopping
                </Link>
                <Link href="/collections" className="btn btn-ghost">
                  Explore Bundles
                </Link>
              </div>
            </div>

            <aside className="summary-sticky">
              <div className="panel-card">
                <h3>Order Summary</h3>

                <form onSubmit={handleApplyCoupon} className="coupon-row">
                  <input
                    className="input"
                    type="text"
                    placeholder="Promo code (e.g. KINO20)"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    aria-label="Promo code"
                  />
                  <button type="submit" className="btn btn-dark">
                    Apply
                  </button>
                </form>

                <div className="coupon-hints">
                  {coupons.filter((c) => c.active).map((coupon) => (
                    <button
                      key={coupon.code}
                      type="button"
                      className="coupon-chip"
                      onClick={() => {
                        const result = applyCoupon(coupon.code);
                        setPromoFeedback(result);
                      }}
                    >
                      <IconTag size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                      {coupon.code}
                    </button>
                  ))}
                </div>

                {promoFeedback && (
                  <div className={`alert ${promoFeedback.ok ? "alert-success" : "alert-error"}`}>
                    <span>{promoFeedback.message}</span>
                  </div>
                )}

                {couponCode && totals.coupon && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--success-soft)",
                      color: "var(--success)",
                      fontSize: 13,
                      fontWeight: 600,
                      marginBottom: 16,
                    }}
                  >
                    <span>
                      {couponCode} — {totals.coupon.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setPromoFeedback(null);
                      }}
                      aria-label="Remove promo code"
                      style={{
                        border: 0,
                        background: "transparent",
                        color: "inherit",
                        display: "inline-flex",
                        padding: 2,
                      }}
                    >
                      <IconX size={15} />
                    </button>
                  </div>
                )}

                <div className="form-field" style={{ marginBottom: 16 }}>
                  <label htmlFor="cart-delivery">Shipping Speed</label>
                  <select
                    id="cart-delivery"
                    className="select"
                    value={deliveryMethod}
                    onChange={(event) => setDeliveryMethod(event.target.value)}
                  >
                    {DELIVERY_METHODS.map((method) => {
                      const free =
                        method.freeEligible &&
                        (totals.subtotal >= freeThreshold ||
                          couponCode === "FREESHIP");
                      return (
                        <option key={method.id} value={method.id}>
                          {method.label} ({method.eta}) — {free ? "Free" : money(method.cost)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="summary-rows">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <strong>{money(totals.subtotal)}</strong>
                  </div>
                  {totalItemSavings > 0 && (
                    <div className="summary-row is-discount">
                      <span>Catalog Savings</span>
                      <span>−{money(totalItemSavings)}</span>
                    </div>
                  )}
                  {totals.discount > 0 && (
                    <div className="summary-row is-discount">
                      <span>Promo ({couponCode})</span>
                      <span>−{money(totals.discount)}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>{totals.delivery.label}</span>
                    <strong>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Estimated Tax (8.25%)</span>
                    <strong>{money(totals.tax)}</strong>
                  </div>
                </div>

                <div className="summary-total">
                  <span>Estimated Total</span>
                  <span>{money(totals.total)}</span>
                </div>

                <Link href="/checkout" className="btn btn-primary btn-lg btn-block">
                  <span>Proceed to Checkout</span>
                  <IconArrowRight size={16} />
                </Link>

                <p
                  style={{
                    marginTop: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    fontSize: 12.5,
                    color: "var(--ink-muted)",
                  }}
                >
                  <IconLock size={13} /> Encrypted checkout &amp; 30-day returns
                </p>
              </div>
            </aside>
          </div>
        )}

        {wishlistSuggestions.length > 0 && (
          <section className="section" style={{ paddingTop: 16 }}>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Saved for Later</span>
                <h2 className="section-title">From Your Wishlist</h2>
              </div>
              <Link href="/shop?view=favorites" className="section-link">
                Open Wishlist <IconArrowRight size={15} />
              </Link>
            </div>
            <div
              className="bundle-grid"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))" }}
            >
              {wishlistSuggestions.map((product) => (
                <div key={product.id} className="pop-item" style={{ padding: 14 }}>
                  <Link href={`/detail/${product.id}`} className="pop-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${product.image}`} alt={product.name} />
                  </Link>
                  <div className="pop-item-main">
                    <Link href={`/detail/${product.id}`} className="pop-item-name">
                      {product.name}
                    </Link>
                    <span className="pop-item-cat">{product.categoryLabel}</span>
                    <strong style={{ fontSize: 13.5 }}>{money(product.price)}</strong>
                  </div>
                  <button
                    type="button"
                    className="pop-mini-cta"
                    onClick={() => moveFavoriteToCart(product.id)}
                  >
                    <IconCart size={13} />
                    <span>Move</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {orders.length > 0 && (
          <section className="section" style={{ paddingTop: 8 }}>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Order History</span>
                <h2 className="section-title">Recent Demo Orders</h2>
              </div>
            </div>
            <div className="order-history-grid">
              {orders.slice(0, 3).map((order) => {
                const statusTone =
                  order.status === "Delivered"
                    ? "badge-success"
                    : order.status === "Cancelled"
                      ? "badge-discount"
                      : order.status === "Shipped" || order.status === "Processing"
                        ? "badge-accent"
                        : "badge-muted";
                return (
                  <article key={order.orderNumber} className="panel-card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <strong>{order.orderNumber}</strong>
                      <span className={`badge ${statusTone}`}>{order.status || "Pending"}</span>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 12 }}>
                      {order.placedAt} · {order.itemCount} items · {order.deliveryLabel}
                    </p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", gap: 8 }}>
                      <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>{order.payment}</span>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                        <Link
                          href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                          style={{ fontSize: 12.5, fontWeight: 700, color: "var(--teal)" }}
                        >
                          Track
                        </Link>
                        <strong style={{ fontSize: 16 }}>{money(order.total)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {recentProducts.length > 0 && (
          <section className="section" style={{ paddingTop: 12 }}>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Continue Exploring</span>
                <h2 className="section-title">Recently Viewed</h2>
              </div>
            </div>
            <div className="product-grid">
              {recentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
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
