"use client";

import { useState } from "react";
import Link from "next/link";
import { DELIVERY_METHODS } from "../lib/catalog";
import {
  IconCart,
  IconCheck,
  IconCreditCard,
  IconLock,
  IconTruck,
} from "./icons";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState } from "./ui";

function generateOrderNumber() {
  const bytes = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return `KN-${100000 + (bytes[0] % 900000)}`;
  }
  return `KN-${String(Date.now()).slice(-6)}`;
}

const PAYMENT_METHODS = [
  { id: "bkash", label: "bKash Mobile Banking", desc: "Instant payment via bKash app or *247# wallet" },
  { id: "nagad", label: "Nagad", desc: "Fast mobile checkout across Bangladesh" },
  { id: "cod", label: "Cash on Delivery", desc: "Pay in cash when your order arrives at your doorstep" },
  { id: "card", label: "Credit or Debit Card", desc: "Visa, Mastercard, American Express, DBBL Nexus" },
  { id: "bank", label: "Direct Bank Transfer", desc: "BEFTN / NPSB transfer instructions issued after order" },
];

function AddressFields({ prefix, defaults = {} }) {
  const required = prefix === "billing";
  return (
    <div className="form-grid">
      <div className="form-field">
        <label htmlFor={`${prefix}-first-name`}>First Name</label>
        <input id={`${prefix}-first-name`} name={`${prefix}-first-name`} className="input" type="text" placeholder="Jordan" defaultValue={defaults.firstName || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-last-name`}>Last Name</label>
        <input id={`${prefix}-last-name`} name={`${prefix}-last-name`} className="input" type="text" placeholder="Ellis" defaultValue={defaults.lastName || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-email`}>Email Address</label>
        <input id={`${prefix}-email`} name={`${prefix}-email`} className="input" type="email" placeholder="nusrat@kino.com.bd" defaultValue={defaults.email || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-phone`}>Phone Number</label>
        <input id={`${prefix}-phone`} name={`${prefix}-phone`} className="input" type="tel" placeholder="+880 1711-555014" defaultValue={defaults.phone || ""} required={required} />
      </div>
      <div className="form-field is-full">
        <label htmlFor={`${prefix}-address`}>Street Address</label>
        <input id={`${prefix}-address`} name={`${prefix}-address`} className="input" type="text" placeholder="House 18, Road 7, Dhanmondi" defaultValue={defaults.street || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-city`}>City</label>
        <input id={`${prefix}-city`} name={`${prefix}-city`} className="input" type="text" placeholder="Dhaka" defaultValue={defaults.city || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-state`}>Division / Region</label>
        <input id={`${prefix}-state`} name={`${prefix}-state`} className="input" type="text" placeholder="Dhaka Division" defaultValue={defaults.region || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-zip`}>Postal Code</label>
        <input id={`${prefix}-zip`} name={`${prefix}-zip`} className="input" type="text" placeholder="1205" defaultValue={defaults.postalCode || ""} required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-country`}>Country</label>
        <select id={`${prefix}-country`} name={`${prefix}-country`} className="select" defaultValue={defaults.country || "Bangladesh"}>
          <option value="Bangladesh">Bangladesh</option>
          <option value="United States">United States</option>
          <option value="Canada">Canada</option>
          <option value="United Kingdom">United Kingdom</option>
          <option value="Germany">Germany</option>
          <option value="Australia">Australia</option>
        </select>
      </div>
    </div>
  );
}

export function CheckoutView() {
  const {
    currentUser,
    findProduct,
    cart,
    totals,
    couponCode,
    deliveryMethod,
    setDeliveryMethod,
    clearCart,
    recordOrder,
    money,
    pushToast,
  } = useStore();

  const [differentShipping, setDifferentShipping] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [walletNumber, setWalletNumber] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [orderSummary, setOrderSummary] = useState(null);

  const items = cart
    .map((entry) => ({ ...entry, product: findProduct(entry.id) }))
    .filter((entry) => entry.product);

  const defaultAddr = currentUser
    ? currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0]
    : null;
  const nameParts = (currentUser?.name || "").split(" ");
  const billingDefaults = currentUser
    ? {
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: currentUser.email || "",
        phone: defaultAddr?.phone || currentUser.phone || "",
        street: defaultAddr?.street || "",
        city: defaultAddr?.city || "Dhaka",
        region: defaultAddr?.region || "Dhaka Division",
        postalCode: defaultAddr?.postalCode || "",
        country: defaultAddr?.country || "Bangladesh",
      }
    : {};

  function formatCardInput(value) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiryInput(value) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function handlePlaceOrder(event) {
    event.preventDefault();
    if (items.length === 0) return;
    const formData = new FormData(event.currentTarget);
    const fullName = `${String(formData.get("billing-first-name") || "").trim()} ${String(formData.get("billing-last-name") || "").trim()}`.trim();
    const email = String(formData.get("billing-email") || "your inbox");
    const addressLine = [
      String(formData.get("billing-address") || "").trim(),
      String(formData.get("billing-city") || "").trim(),
      String(formData.get("billing-state") || "").trim(),
      String(formData.get("billing-zip") || "").trim(),
    ]
      .filter(Boolean)
      .join(", ");
    const orderNote = String(formData.get("order-note") || "").trim();
    const orderNumber = generateOrderNumber();

    const snapshot = {
      orderNumber,
      placedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      customerName: fullName || "Valued Customer",
      email,
      addressLine,
      country: String(formData.get("billing-country") || "Bangladesh"),
      orderNote,
      deliveryLabel: totals.delivery.label,
      deliveryEta: totals.delivery.eta,
      payment: PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label || "Card",
      couponCode: couponCode || "",
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      lineItems: items.map((entry) => ({
        productId: entry.product.id,
        image: entry.product.image,
        name: entry.product.name,
        quantity: entry.quantity,
        size: entry.size,
        color: entry.color,
        unitPrice: entry.product.price,
      })),
    };

    recordOrder(snapshot);
    setOrderSummary(snapshot);
    clearCart(true);
    pushToast(`Order ${orderNumber} confirmed!`, {
      variant: "success",
      timeout: 6000,
      description: `${snapshot.itemCount} item(s) · Total ${money(snapshot.total)} via ${snapshot.payment}.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="container">
        {orderSummary ? (
          <div className="confirmation-card">
            <div className="confirmation-icon">
              <IconCheck size={32} />
            </div>
            <h1>Order Confirmed</h1>
            <p>
              Thank you, <strong>{orderSummary.customerName}</strong>! Your receipt and tracking
              updates have been sent to <strong>{orderSummary.email}</strong>.
            </p>

            <div className="confirmation-meta">
              <div>
                <small>Order Number</small>
                <strong>{orderSummary.orderNumber}</strong>
              </div>
              <div>
                <small>Estimated Arrival</small>
                <strong>{orderSummary.deliveryEta}</strong>
              </div>
              <div>
                <small>Order Date</small>
                <strong>{orderSummary.placedAt}</strong>
              </div>
              <div>
                <small>Shipping Method</small>
                <strong>{orderSummary.deliveryLabel}</strong>
              </div>
              <div>
                <small>Payment Method</small>
                <strong>{orderSummary.payment}</strong>
              </div>
              <div>
                <small>Ship To</small>
                <strong>{orderSummary.addressLine || orderSummary.country}</strong>
              </div>
            </div>

            <div className="receipt-list">
              {orderSummary.lineItems.map((line, idx) => (
                <div key={`${line.name}-${idx}`} className="receipt-item">
                  <span>
                    {line.name} × {line.quantity}
                    {line.size ? ` (${line.size})` : ""}
                    {line.color ? ` · ${line.color}` : ""}
                  </span>
                  <strong>{money(line.unitPrice * line.quantity)}</strong>
                </div>
              ))}
              <div className="receipt-item" style={{ paddingTop: 10, borderTop: "1px solid var(--border)" }}>
                <span>Subtotal</span>
                <strong>{money(orderSummary.subtotal)}</strong>
              </div>
              {orderSummary.discount > 0 && (
                <div className="receipt-item" style={{ color: "var(--success)" }}>
                  <span>Discount ({orderSummary.couponCode})</span>
                  <strong>−{money(orderSummary.discount)}</strong>
                </div>
              )}
              <div className="receipt-item">
                <span>Shipping</span>
                <strong>{orderSummary.shipping === 0 ? "Free" : money(orderSummary.shipping)}</strong>
              </div>
              <div className="receipt-item">
                <span>Estimated Tax</span>
                <strong>{money(orderSummary.tax)}</strong>
              </div>
              <div className="receipt-item" style={{ fontSize: 16, color: "var(--ink)", paddingTop: 8 }}>
                <strong>Total Paid</strong>
                <strong>{money(orderSummary.total)}</strong>
              </div>
            </div>

            {orderSummary.orderNote && (
              <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 20 }}>
                Order note: &ldquo;{orderSummary.orderNote}&rdquo;
              </p>
            )}

            <div className="no-print" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-dark btn-lg"
                onClick={() => window.print()}
              >
                Print Receipt
              </button>
              <Link
                href={`/track-order?order=${encodeURIComponent(orderSummary.orderNumber)}`}
                className="btn btn-primary btn-lg"
              >
                Track Order
              </Link>
              <Link href="/shop" className="btn btn-outline btn-lg">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "12px 0 64px" }}>
            <div className="page-title-block">
              <h1>Checkout</h1>
            </div>
            <EmptyState
              icon={<IconCart size={26} />}
              title="Add items before checking out"
              description="Your cart is currently empty. Add your favorite products to complete an order."
              actionLabel="Browse Products"
              actionHref="/shop"
            />
          </div>
        ) : (
          <>
            <div className="page-title-block">
              <h1>Checkout</h1>
              <p>Securely complete your delivery details, shipping speed, and payment method.</p>
            </div>

            <div className="checkout-steps" aria-label="Checkout progress">
              <span className="step-pill is-done">
                <span className="step-num">✓</span> Cart Reviewed
              </span>
              <span className="step-pill is-active">
                <span className="step-num">2</span> Shipping &amp; Payment
              </span>
              <span className="step-pill">
                <span className="step-num">3</span> Confirmation
              </span>
            </div>

            <form onSubmit={handlePlaceOrder} className="checkout-layout">
              <div>
                <div className="panel-card">
                  <h2>1. Billing &amp; Contact Information</h2>
                  <AddressFields key={currentUser?.id || "guest"} prefix="billing" defaults={billingDefaults} />
                  <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
                    <label className="check-row">
                      <input type="checkbox" defaultChecked />
                      <span>Send email updates with live tracking</span>
                    </label>
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={differentShipping}
                        onChange={(event) => setDifferentShipping(event.target.checked)}
                      />
                      <span>Ship to a different address</span>
                    </label>
                  </div>
                </div>

                {differentShipping && (
                  <div className="panel-card">
                    <h2>Alternate Shipping Address</h2>
                    <AddressFields prefix="shipping" />
                  </div>
                )}

                <div className="panel-card">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <IconTruck size={20} /> 2. Delivery Method
                  </h2>
                  <div className="payment-options">
                    {DELIVERY_METHODS.map((method) => {
                      const freeEligible =
                        method.freeEligible &&
                        (totals.subtotal >= 200 || couponCode === "FREESHIP");
                      return (
                        <label
                          key={method.id}
                          className={`payment-card ${deliveryMethod === method.id ? "is-active" : ""}`}
                          style={{ justifyContent: "space-between", alignItems: "center" }}
                        >
                          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                            <input
                              type="radio"
                              name="delivery-method"
                              value={method.id}
                              checked={deliveryMethod === method.id}
                              onChange={() => setDeliveryMethod(method.id)}
                            />
                            <div>
                              <strong>
                                {method.label} · {method.eta}
                              </strong>
                              <span>{method.description}</span>
                            </div>
                          </div>
                          <strong style={{ fontSize: 14.5, whiteSpace: "nowrap" }}>
                            {freeEligible ? "Free" : money(method.cost)}
                          </strong>
                        </label>
                      );
                    })}
                  </div>

                  <div className="form-field">
                    <label htmlFor="order-note">Delivery Instructions / Gift Note (Optional)</label>
                    <textarea
                      id="order-note"
                      name="order-note"
                      className="textarea"
                      style={{ minHeight: 76 }}
                      placeholder="Leave at front desk, gate code, or include a short gift note..."
                    />
                  </div>
                </div>

                <div className="panel-card">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <IconCreditCard size={20} /> 3. Payment Method
                  </h2>
                  <div className="payment-options">
                    {PAYMENT_METHODS.map((method) => (
                      <label
                        key={method.id}
                        className={`payment-card ${paymentMethod === method.id ? "is-active" : ""}`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id)}
                        />
                        <div>
                          <strong>{method.label}</strong>
                          <span>{method.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {(paymentMethod === "bkash" || paymentMethod === "nagad") && (
                    <div className="card-form-panel">
                      <div className="form-grid">
                        <div className="form-field is-full">
                          <label htmlFor="wallet-number">
                            {paymentMethod === "bkash" ? "bKash" : "Nagad"} Account Number (Demo)
                          </label>
                          <input
                            id="wallet-number"
                            className="input"
                            type="tel"
                            placeholder="01711-XXXXXX"
                            value={walletNumber}
                            onChange={(event) => setWalletNumber(event.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <p style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 10 }}>
                        Demo mode — no real wallet debit occurs. Your confirmation receipt will be issued immediately.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "cod" && (
                    <div className="alert alert-success" style={{ marginBottom: 0 }}>
                      <span>Cash on Delivery selected — please keep the exact amount ready upon courier arrival across Bangladesh.</span>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="card-form-panel">
                      <div className="form-grid">
                        <div className="form-field is-full">
                          <label htmlFor="card-name">Cardholder Name</label>
                          <input
                            id="card-name"
                            className="input"
                            type="text"
                            placeholder="Jordan Ellis"
                            required
                          />
                        </div>
                        <div className="form-field is-full">
                          <label htmlFor="card-number">Card Number (Demo)</label>
                          <input
                            id="card-number"
                            className="input"
                            type="text"
                            inputMode="numeric"
                            placeholder="4242 4242 4242 4242"
                            value={cardNumber}
                            onChange={(event) => setCardNumber(formatCardInput(event.target.value))}
                            required
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="card-expiry">Expiration (MM/YY)</label>
                          <input
                            id="card-expiry"
                            className="input"
                            type="text"
                            inputMode="numeric"
                            placeholder="08/29"
                            value={cardExpiry}
                            onChange={(event) => setCardExpiry(formatExpiryInput(event.target.value))}
                            required
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="card-cvv">Security Code (CVV)</label>
                          <input
                            id="card-cvv"
                            className="input"
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="123"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "bank" && (
                    <div className="card-form-panel" style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
                      <strong style={{ display: "block", color: "var(--ink)", marginBottom: 4 }}>
                        Bank Transfer Instructions
                      </strong>
                      Reference your generated order number via BEFTN / NPSB transfer. Orders dispatch from Banani, Dhaka once confirmed.
                    </div>
                  )}
                </div>
              </div>

              <aside className="summary-sticky">
                <div className="panel-card">
                  <h3>Order Summary</h3>
                  <div className="mini-cart-items">
                    {items.map((item) => (
                      <div className="mini-cart-item" key={item.key}>
                        <div className="mini-cart-thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/img/${item.product.image}`} alt={item.product.name} />
                        </div>
                        <div className="mini-cart-info">
                          <strong>{item.product.name}</strong>
                          <span>
                            Qty {item.quantity}
                            {item.size ? ` · ${item.size}` : ""}
                            {item.color ? ` · ${item.color}` : ""}
                          </span>
                        </div>
                        <strong style={{ fontSize: 14 }}>
                          {money(item.product.price * item.quantity)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="summary-rows">
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <strong>{money(totals.subtotal)}</strong>
                    </div>
                    {totals.discount > 0 && (
                      <div className="summary-row is-discount">
                        <span>Discount ({couponCode})</span>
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
                    <span>Total Due</span>
                    <span>{money(totals.total)}</span>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    <IconLock size={16} />
                    <span>Place Order — {money(totals.total)}</span>
                  </button>

                  <p
                    style={{
                      textAlign: "center",
                      fontSize: 12.5,
                      color: "var(--ink-muted)",
                      marginTop: 12,
                    }}
                  >
                    Demo checkout — no real card will be charged.
                  </p>
                </div>
              </aside>
            </form>
          </>
        )}
      </div>
    </>
  );
}
