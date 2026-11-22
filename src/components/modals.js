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
