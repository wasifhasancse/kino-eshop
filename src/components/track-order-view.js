"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { normalizeOrderTracking } from "../lib/seed-data";
import { IconMapPin, IconPackage, IconSearch, IconTruck } from "./icons";
import { OrderTrackingPanel } from "./order-tracking";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState } from "./ui";

export function TrackOrderView({ initialOrderNumber = "" }) {
  const { orders, money, reorderItems, pushToast } = useStore();
  const [query, setQuery] = useState(initialOrderNumber);
  const [submittedCode, setSubmittedCode] = useState(initialOrderNumber.trim().toUpperCase());

  const activeOrder = useMemo(() => {
    const code = submittedCode.trim().toUpperCase();
    if (!code) return null;
    const found = orders.find((o) => {
      const normalized = normalizeOrderTracking(o);
      return (
        normalized.orderNumber.toUpperCase() === code ||
        normalized.trackingCode.toUpperCase() === code
      );
    });
    return found ? normalizeOrderTracking(found) : null;
  }, [orders, submittedCode]);

  function handleSubmit(event) {
    event.preventDefault();
    const cleaned = query.trim().toUpperCase();
    setSubmittedCode(cleaned);
    if (!cleaned) return;
    const found = orders.find((o) => {
      const normalized = normalizeOrderTracking(o);
      return (
        normalized.orderNumber.toUpperCase() === cleaned ||
        normalized.trackingCode.toUpperCase() === cleaned
      );
    });
    if (found) {
      const normalized = normalizeOrderTracking(found);
      pushToast(`Order ${normalized.orderNumber} found`, {
        variant: "success",
        description: `${normalized.status} · ${normalized.courier} (${normalized.trackingCode})`,
      });
    } else {
      pushToast("Shipment not found", {
        variant: "warning",
        description: `No order or tracking code matched "${cleaned}".`,
      });
    }
  }

  function pickOrder(orderNumber) {
    setQuery(orderNumber);
    setSubmittedCode(orderNumber.toUpperCase());
  }

  function handleCopyCode(code) {
    pushToast("Tracking code copied", {
      variant: "success",
      description: code,
      timeout: 2600,
    });
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Track Order" }]} />

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="track-hero">
          <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 6 }}>
            Nationwide Fulfillment
          </span>
          <h1>Track Your Order</h1>
          <p>
            Search by your KINO <strong>order number</strong> (e.g. KN-849201) or{" "}
            <strong>tracking code</strong> (e.g. KNO-BD-837412) to view live courier checkpoints,
            delivery estimates, and receipt details.
          </p>

          <form onSubmit={handleSubmit} className="track-form">
            <input
              type="text"
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order # or tracking code (e.g. KN-837412)"
              aria-label="Order number or tracking code"
            />
            <button type="submit" className="btn btn-primary btn-lg">
              <IconSearch size={16} />
              <span>Track Order</span>
            </button>
          </form>

          {orders.length > 0 && (
            <div className="track-quick-chips">
              <span>Quick demo orders:</span>
              {orders.slice(0, 4).map((o) => (
                <button
                  key={o.orderNumber}
                  type="button"
                  className="track-quick-btn"
                  onClick={() => pickOrder(o.orderNumber)}
                >
                  {o.orderNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {!submittedCode ? (
          <div className="panel-card">
            <EmptyState
              icon={<IconTruck size={26} />}
              title="Ready to track your delivery"
              description="Enter your order number or tracking code above, or select one of the recent demo orders to inspect its live courier timeline."
            />
          </div>
        ) : !activeOrder ? (
          <div className="panel-card">
            <EmptyState
              icon={<IconPackage size={26} />}
              title={`No shipment found for "${submittedCode}"`}
              description="Double-check the order number or tracking code from your confirmation receipt, or pick one of the recent demo orders above."
              actionLabel="Browse Shop"
              actionHref="/shop"
            />
          </div>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            <div className="panel-card">
              <div className="dash-card-head" style={{ flexWrap: "wrap" }}>
                <div>
                  <span className="pc-category">Live Shipment Status</span>
                  <h2 style={{ marginBottom: 4 }}>{activeOrder.orderNumber}</h2>
                  <p style={{ fontSize: 13.5, color: "var(--ink-muted)" }}>
                    Placed {activeOrder.placedAt} · {activeOrder.deliveryLabel}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => reorderItems(activeOrder)}
                >
                  Reorder Items
                </button>
              </div>

              <OrderTrackingPanel order={activeOrder} onCopyCode={handleCopyCode} />
            </div>

            <div className="dash-split">
              <div className="panel-card">
                <div className="dash-card-head">
                  <h3>Items ({activeOrder.itemCount || activeOrder.lineItems?.length || 0})</h3>
                </div>

                <div className="account-order-items" style={{ paddingTop: 0 }}>
                  {(activeOrder.lineItems || []).map((line, idx) => (
                    <div className="account-line-item" key={`${line.name}-${idx}`}>
                      <span
                        className="pop-thumb"
                        style={{ width: 56, height: 56, flexShrink: 0 }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/img/${line.image || "product-1.jpg"}`}
                          alt={line.name}
                        />
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 14 }}>{line.name}</strong>
                        <span style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                          Qty {line.quantity}
                          {line.size ? ` · ${line.size}` : ""}
                          {line.color ? ` · ${line.color}` : ""}
                        </span>
                      </div>
                      <strong>{money((line.unitPrice || 0) * (line.quantity || 1))}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel-card">
                <h3>Delivery &amp; Payment</h3>
                <div style={{ display: "grid", gap: 14, fontSize: 13.5 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ color: "var(--teal)", marginTop: 2, flexShrink: 0, display: "inline-flex" }}>
                      <IconMapPin size={17} />
                    </span>
                    <div>
                      <strong style={{ display: "block" }}>{activeOrder.customerName}</strong>
                      <span style={{ color: "var(--ink-secondary)" }}>
                        {activeOrder.addressLine || activeOrder.country || "Dhaka, Bangladesh"}
                      </span>
                    </div>
                  </div>
                  <div className="receipt-list" style={{ marginBottom: 0 }}>
                    <div className="receipt-item">
                      <span>Payment Method</span>
                      <strong>{activeOrder.payment}</strong>
                    </div>
                    <div className="receipt-item">
                      <span>Subtotal</span>
                      <strong>{money(activeOrder.subtotal || activeOrder.total)}</strong>
                    </div>
                    {activeOrder.discount > 0 && (
                      <div className="receipt-item" style={{ color: "var(--success)" }}>
                        <span>Discount ({activeOrder.couponCode})</span>
                        <strong>−{money(activeOrder.discount)}</strong>
                      </div>
                    )}
                    <div className="receipt-item">
                      <span>Shipping</span>
                      <strong>
                        {activeOrder.shipping === 0 ? "Free" : money(activeOrder.shipping || 0)}
                      </strong>
                    </div>
                    <div className="receipt-item" style={{ paddingTop: 10, borderTop: "1px solid var(--border)", fontSize: 15.5, color: "var(--ink)" }}>
                      <strong>Total</strong>
                      <strong>{money(activeOrder.total)}</strong>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
                    <Link href="/account?tab=tracking" className="btn btn-dark btn-sm">
                      My Profile Tracking
                    </Link>
                    <Link href="/contact" className="btn btn-outline btn-sm">
                      Need Help?
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
