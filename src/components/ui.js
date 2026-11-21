"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowUp, IconChevronLeft, IconChevronRight, IconStar } from "./icons";
import { useStore } from "./storefront-context";

export function RatingStars({ rating = 4.8, count, showValue = false }) {
  const rounded = Math.round(rating);
  return (
    <div className="rating-row">
      <span className="stars" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <IconStar
            key={star}
            size={13}
            filled={star <= rounded}
            className={star <= rounded ? "" : "is-empty"}
          />
        ))}
      </span>
      {showValue && <strong style={{ color: "var(--ink)" }}>{rating.toFixed(1)}</strong>}
      {typeof count === "number" && <span>({count})</span>}
    </div>
  );
}

export function Breadcrumb({ items }) {
  return (
    <div className="breadcrumb-bar">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <span key={`${item.label}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {index > 0 && (
                  <span className="breadcrumb-sep">
                    <IconChevronRight size={14} />
                  </span>
                )}
                {isLast || !item.href ? (
                  <span className="breadcrumb-current">{item.label}</span>
                ) : (
                  <Link href={item.href}>{item.label}</Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  label = "Pagination",
  itemLabel = "items",
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  if (totalItems === 0 || totalPages <= 1) return null;

  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="pagination-bar">
      <span className="pagination-meta">
        Showing <strong>{start}–{end}</strong> of <strong>{totalItems}</strong> {itemLabel}
      </span>
      <nav className="pagination" aria-label={label} style={{ marginTop: 0 }}>
        <button
          type="button"
          className="page-btn"
          disabled={safePage === 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          <IconChevronLeft size={14} />
          <span>Prev</span>
        </button>
        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
          <button
            key={num}
            type="button"
            className={`page-btn ${safePage === num ? "is-active" : ""}`}
            aria-current={safePage === num ? "page" : undefined}
            onClick={() => onPageChange(num)}
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          className="page-btn"
          disabled={safePage === totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <IconChevronRight size={14} />
        </button>
      </nav>
    </div>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`back-to-top ${visible ? "is-visible" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
    >
      <IconArrowUp size={18} />
    </button>
  );
}

export function ToastStack() {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.tone === "success" ? "is-success" : toast.tone === "error" ? "is-error" : ""}`}
        >
          <span className="toast-dot" />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, description, actionLabel, actionHref, onAction }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      <p>{description}</p>
      {actionHref ? (
        <Link href={actionHref} className="btn btn-primary">
          {actionLabel}
        </Link>
      ) : onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
