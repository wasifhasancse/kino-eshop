"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowUp, IconChevronRight, IconStar } from "./icons";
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
