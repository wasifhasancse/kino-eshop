"use client";

import { useEffect } from "react";
import Link from "next/link";
import { IconAlert, IconArrowRight, IconClock, IconTrash, IconX } from "./icons";

export function Modal({
  open,
  onClose,
  title,
  subtitle = "",
  badge = "",
  icon = null,
  size = "md",
  footer = null,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event) {
      if (event.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`modal-shell is-${size}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-shell-head">
          <div className="modal-shell-title-wrap">
            {icon && <span className="modal-icon-tile">{icon}</span>}
            <div style={{ minWidth: 0 }}>
              {badge && (
                <span className="badge badge-accent" style={{ marginBottom: 6 }}>
                  {badge}
                </span>
              )}
              <h2 className="modal-shell-title">{title}</h2>
              {subtitle && <p className="modal-shell-subtitle">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <IconX size={17} />
          </button>
        </div>

        <div className="modal-shell-body">{children}</div>

        {footer && <div className="modal-shell-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title = "Confirm Delete",
  itemName = "this item",
  itemMeta = "",
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  tone = "danger",
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      icon={
        <span className={`confirm-icon-inner is-${tone}`}>
          {tone === "danger" ? <IconTrash size={19} /> : <IconAlert size={19} />}
        </span>
      }
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn"
            style={{
              background: tone === "danger" ? "var(--danger)" : "var(--surface-dark)",
              color: "#ffffff",
            }}
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
          >
            <IconTrash size={14} />
            <span>{confirmLabel}</span>
          </button>
        </>
      }
    >
      <div className="confirm-target-box">
        <strong>{itemName}</strong>
        {itemMeta && <span>{itemMeta}</span>}
      </div>
      <p className="confirm-desc">{description}</p>
    </Modal>
  );
}

export function JournalReaderModal({ article, product, money, onClose }) {
  if (!article) return null;

  return (
    <Modal
      open={Boolean(article)}
      onClose={onClose}
      title={article.title}
      badge={article.category}
      size="lg"
      subtitle={`${article.date} · ${article.readTime} · By KINO Editorial Team`}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close Article
          </button>
          {product && (
            <Link
              href={`/detail/${product.id}`}
              className="btn btn-primary"
              onClick={onClose}
            >
              <span>Shop Featured Piece</span>
              <IconArrowRight size={15} />
            </Link>
          )}
        </>
      }
    >
      <div className="journal-modal-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/img/${article.image}`} alt={article.title} />
      </div>

      <div className="journal-modal-meta">
        <span>
          <IconClock size={14} /> {article.readTime}
        </span>
        <span>Category: <strong>{article.category}</strong></span>
        <span>Published {article.date}</span>
      </div>

      <div className="tab-prose">
        {article.body.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {product && (
        <div className="journal-linked-product">
          <div className="journal-linked-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${product.image}`} alt={product.name} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="pc-category">Featured in this guide</span>
            <strong style={{ display: "block", fontSize: 15 }}>{product.name}</strong>
            <span style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
              {money ? money(product.price) : `$${product.price.toFixed(2)}`} · {product.stock} in stock
            </span>
          </div>
          <Link href={`/detail/${product.id}`} className="btn btn-dark btn-sm" onClick={onClose}>
            View
          </Link>
        </div>
      )}
    </Modal>
  );
}
