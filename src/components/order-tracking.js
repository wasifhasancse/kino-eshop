"use client";

import Link from "next/link";
import { Chip, ProgressBar } from "@heroui/react";
import { normalizeOrderTracking } from "../lib/seed-data";
import { IconCheck, IconCopy, IconMapPin, IconTruck } from "./icons";

export const TIMELINE_STEPS = [
  { key: "Pending", label: "Order Placed", desc: "Received & awaiting confirmation" },
  { key: "Processing", label: "Packing & QA", desc: "Inspected at Banani hub, Dhaka" },
  { key: "Shipped", label: "In Transit", desc: "With courier for doorstep delivery" },
  { key: "Delivered", label: "Delivered", desc: "Handed over to recipient" },
];

export function getOrderStepIndex(status) {
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export function getOrderChipColor(status) {
  if (status === "Delivered") return "success";
  if (status === "Cancelled") return "danger";
  if (status === "Shipped") return "accent";
  if (status === "Processing") return "warning";
  return "default";
}

export function OrderTrackingPanel({
  order: rawOrder,
  onCopyCode,
  showPublicLink = false,
  compact = false,
}) {
  if (!rawOrder) return null;
  const order = normalizeOrderTracking(rawOrder);
  const stepIndex = getOrderStepIndex(order.status);
  const isCancelled = order.status === "Cancelled";
  const progressPct = isCancelled
    ? 0
    : Math.round(((stepIndex + 1) / TIMELINE_STEPS.length) * 100);
  const events = Array.isArray(order.trackingEvents) ? order.trackingEvents : [];

  function handleCopy() {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(order.trackingCode).catch(() => {});
    }
    onCopyCode?.(order.trackingCode);
  }

  return (
    <div className="tracking-panel">
      <div className="track-meta-bar">
        <div className="track-meta-left">
          <div className="track-meta-item">
            <span>Courier Partner</span>
            <strong>
              <IconTruck size={14} />
              <span>{order.courier}</span>
            </strong>
          </div>
          <div className="track-meta-item">
            <span>Tracking Code</span>
            <button
              type="button"
              className="track-code-btn"
              onClick={handleCopy}
              title="Copy tracking code"
            >
              <code>{order.trackingCode}</code>
              <IconCopy size={13} />
            </button>
          </div>
          <div className="track-meta-item">
            <span>Estimated Arrival</span>
            <strong>{order.deliveryEta || "2–4 business days"}</strong>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Chip size="md" variant="soft" color={getOrderChipColor(order.status)}>
            <Chip.Label>{order.status}</Chip.Label>
          </Chip>
          {showPublicLink && (
            <Link
              href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
              className="btn btn-outline btn-sm"
            >
              Public View
            </Link>
          )}
        </div>
      </div>

      <ProgressBar
        aria-label="Order fulfillment progress"
        value={progressPct}
        color={isCancelled ? "danger" : order.status === "Delivered" ? "success" : "accent"}
        className={`kino-shipping-progress ${order.status === "Delivered" ? "is-free" : ""}`}
        style={{ marginBottom: 4 }}
      >
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>

      {isCancelled ? (
        <div className="track-cancelled-box">
          This order was cancelled. Contact <strong>hello@kino.com.bd</strong> if you need a replacement or refund status.
        </div>
      ) : (
        <div className={`track-timeline ${compact ? "is-compact" : ""}`}>
          {TIMELINE_STEPS.map((step, idx) => {
            const isDone = idx < stepIndex || order.status === "Delivered";
            const isActive = !isDone && idx === stepIndex;
            return (
              <div
                key={step.key}
                className={`track-step ${isDone ? "is-done" : isActive ? "is-active" : ""}`}
              >
                <div className="track-step-head">
                  <span className="track-step-dot">
                    {isDone ? <IconCheck size={13} /> : idx + 1}
                  </span>
                  {isActive && (
                    <span className="track-current-pill">Current</span>
                  )}
                </div>
                <strong>{step.label}</strong>
                <span>{step.desc}</span>
              </div>
            );
          })}
        </div>
      )}

      {events.length > 0 && (
        <div className="track-log-wrap">
          <div className="track-log-head">
            <strong>Shipment Checkpoints</strong>
            <span>{events.length} update{events.length === 1 ? "" : "s"}</span>
          </div>
          <ol className="track-log">
            {events.map((evt, idx) => (
              <li
                key={evt.id || `${evt.title}-${idx}`}
                className={`track-log-item ${idx === 0 ? "is-latest" : ""}`}
              >
                <span className={`track-log-dot is-${String(evt.status || "Pending").toLowerCase()}`} />
                <div className="track-log-body">
                  <div className="track-log-title-row">
                    <strong>{evt.title}</strong>
                    <time>{evt.time}</time>
                  </div>
                  <div className="track-log-loc">
                    <IconMapPin size={12} />
                    <span>{evt.location || "Dhaka, Bangladesh"}</span>
                  </div>
                  {evt.note && <p className="track-log-note">{evt.note}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
