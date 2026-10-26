"use client";

import { useState } from "react";
import Link from "next/link";
import { DELIVERY_METHODS, getProductById } from "../lib/catalog";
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
  { id: "card", label: "Credit or Debit Card", desc: "Visa, Mastercard, American Express, Discover" },
  { id: "paypal", label: "PayPal Express", desc: "Pay securely using your PayPal account balance" },
  { id: "bank", label: "Direct Bank Transfer", desc: "ACH / wire transfer instructions provided immediately" },
];

function AddressFields({ prefix }) {
  const required = prefix === "billing";
  function formatCardInput(value) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiryInput(value) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  return (
    <div className="form-grid">
      <div className="form-field">
        <label htmlFor={`${prefix}-first-name`}>First Name</label>
        <input id={`${prefix}-first-name`} name={`${prefix}-first-name`} className="input" type="text" placeholder="Jordan" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-last-name`}>Last Name</label>
        <input id={`${prefix}-last-name`} name={`${prefix}-last-name`} className="input" type="text" placeholder="Ellis" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-email`}>Email Address</label>
        <input id={`${prefix}-email`} name={`${prefix}-email`} className="input" type="email" placeholder="jordan@example.com" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-phone`}>Phone Number</label>
        <input id={`${prefix}-phone`} name={`${prefix}-phone`} className="input" type="tel" placeholder="+1 (212) 555-0148" required={required} />
      </div>
      <div className="form-field is-full">
        <label htmlFor={`${prefix}-address`}>Street Address</label>
        <input id={`${prefix}-address`} name={`${prefix}-address`} className="input" type="text" placeholder="420 Mercer Street, Apt 4B" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-city`}>City</label>
        <input id={`${prefix}-city`} name={`${prefix}-city`} className="input" type="text" placeholder="New York" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-state`}>State / Region</label>
        <input id={`${prefix}-state`} name={`${prefix}-state`} className="input" type="text" placeholder="NY" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-zip`}>Postal / ZIP Code</label>
        <input id={`${prefix}-zip`} name={`${prefix}-zip`} className="input" type="text" placeholder="10012" required={required} />
      </div>
      <div className="form-field">
        <label htmlFor={`${prefix}-country`}>Country</label>
        <select id={`${prefix}-country`} name={`${prefix}-country`} className="select" defaultValue="United States">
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
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [orderSummary, setOrderSummary] = useState(null);

  const items = cart
    .map((entry) => ({ ...entry, product: getProductById(entry.id) }))
    .filter((entry) => entry.product);
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="container"><div className="page-title-block"><h1>Checkout</h1></div><form className="checkout-layout"><div>                <div className="panel-card">
                  <h2>1. Billing &amp; Contact Information</h2>
                  <AddressFields prefix="billing" />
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

                  {paymentMethod === "paypal" && (
                    <div className="alert alert-success" style={{ marginBottom: 0 }}>
                      <span>After clicking Place Order, your demo PayPal confirmation receipt will be issued immediately.</span>
                    </div>
                  )}

                  {paymentMethod === "bank" && (
                    <div className="card-form-panel" style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
                      <strong style={{ display: "block", color: "var(--ink)", marginBottom: 4 }}>
                        Bank Transfer Instructions
                      </strong>
                      Reference your generated order number on transfer. Orders dispatch as soon as funds clear (typically 1–2 business days).
                    </div>
                  )}
                </div>
</div></form></div>
    </>
  );
}
