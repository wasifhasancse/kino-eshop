"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Spinner, Toast, toast } from "@heroui/react";
import { IconArrowUp, IconChevronLeft, IconChevronRight, IconSearch, IconStar, IconX } from "./icons";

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

function getPageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, idx) => idx + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (current >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel,
  minWidth = 220,
}) {
  return (
    <div className={`input-with-icon ${value ? "has-clear" : ""}`} style={{ minWidth }}>
      <IconSearch size={14} />
      <input
        type="search"
        className="input"
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={() => onChange("")}
          aria-label="Clear search"
          title="Clear search"
        >
          <IconX size={12} />
        </button>
      )}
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
  if (totalItems === 0) return null;

  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);
  const pages = getPageWindow(safePage, totalPages);

  return (
    <div className="pagination-bar">
      <div className="pagination-meta">
        <span>
          Showing <strong>{start}–{end}</strong> of <strong>{totalItems}</strong> {itemLabel}
        </span>
        <span className="pagination-pill">
          Page {safePage} / {totalPages}
        </span>
      </div>
      <nav className="pagination" aria-label={label} style={{ marginTop: 0 }}>
        {totalPages > 2 && (
          <button
            type="button"
            className="page-btn page-btn-icon"
            disabled={safePage === 1}
            onClick={() => onPageChange(1)}
            aria-label="First page"
            title="First page"
          >
            «
          </button>
        )}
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
        {pages.map((entry, idx) =>
          entry === "…" ? (
            <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              className={`page-btn page-btn-num ${safePage === entry ? "is-active" : ""}`}
              aria-current={safePage === entry ? "page" : undefined}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          )
        )}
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
        {totalPages > 2 && (
          <button
            type="button"
            className="page-btn page-btn-icon"
            disabled={safePage === totalPages}
            onClick={() => onPageChange(totalPages)}
            aria-label="Last page"
            title="Last page"
          >
            »
          </button>
        )}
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
  return (
    <Toast.Provider
      placement="bottom end"
      width={380}
      gap={10}
      maxVisibleToasts={3}
      aria-label="Store notifications"
    >
      {({ toast: item }) => {
        const {
          title,
          description,
          indicator,
          isLoading,
          variant = "default",
          actionProps,
        } = item.content ?? {};

        return (
          <Toast
            toast={item}
            variant={variant}
            placement="bottom end"
            className="kino-toast"
          >
            {indicator === null ? null : isLoading ? (
              <Toast.Indicator variant={variant}>
                <Spinner color="current" size="sm" />
              </Toast.Indicator>
            ) : (
              <Toast.Indicator variant={variant}>{indicator}</Toast.Indicator>
            )}
            <Toast.Content>
              {title ? <Toast.Title>{title}</Toast.Title> : null}
              {description ? <Toast.Description>{description}</Toast.Description> : null}
            </Toast.Content>
            {actionProps?.children ? (
              <Toast.ActionButton
                {...actionProps}
                onPress={(event) => {
                  actionProps.onPress?.(event);
                  toast.close(item.key);
                }}
              >
                {actionProps.children}
              </Toast.ActionButton>
            ) : null}
            <Toast.CloseButton />
          </Toast>
        );
      }}
    </Toast.Provider>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  compact = false,
}) {
  return (
    <div className={`empty-state ${compact ? "is-compact" : ""}`}>
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={`btn btn-primary ${compact ? "btn-sm" : ""}`}>
          {actionLabel}
        </Link>
      ) : onAction && actionLabel ? (
        <button type="button" className={`btn btn-primary ${compact ? "btn-sm" : ""}`} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
