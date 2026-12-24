"use client";

import Link from "next/link";
import { Tooltip } from "@heroui/react";
import { IconCart, IconCompare, IconEye, IconHeart } from "./icons";
import { useStore } from "./storefront-context";
import { RatingStars } from "./ui";

const COLOR_HEX = {
  black: "#1e2024",
  graphite: "#4b515a",
  silver: "#c6cbd2",
  white: "#f5f5f2",
  cream: "#ede7d8",
  ivory: "#f6f3e8",
  blue: "#246bce",
  navy: "#1c2d4a",
  "teal blue": "#1980a8",
  slate: "#5e6a78",
  espresso: "#4b3629",
  olive: "#5d6846",
  red: "#c83b3b",
  green: "#2f7a53",
};

function swatchColor(name) {
  return COLOR_HEX[String(name || "").toLowerCase()] || "#c5c3ba";
}

export function ProductCard({ product, view = "grid", rank = null }) {
  const { addToCart, favorites, compared, toggleFavorite, toggleCompare, money } = useStore();
  const isFavorite = favorites.includes(product.id);
  const isCompared = compared.includes(product.id);
  const discountPct =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : 0;
  const detailHref = `/detail/${product.id}`;
  const isLowStock = product.stock <= 7;

  return (
    <article className={`product-card-v2 ${view === "list" ? "is-list" : ""}`}>
      <div className="pc-media">
        <div className="pc-badges">
          {rank !== null && (
            <span className="pc-badge pc-badge-rank">#{String(rank).padStart(2, "0")}</span>
          )}
          {discountPct > 0 && (
            <span className="pc-badge pc-badge-sale">−{discountPct}%</span>
          )}
          {product.badge && rank === null && (
            <span className="pc-badge pc-badge-dark">{product.badge}</span>
          )}
        </div>

        <div className="pc-actions">
          <Tooltip delay={220}>
            <Tooltip.Trigger role="presentation" tabIndex={-1}>
              <button
                type="button"
                className={`pc-action-btn ${isFavorite ? "is-active" : ""}`}
                onClick={() => toggleFavorite(product.id)}
                aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              >
                <IconHeart size={15} filled={isFavorite} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content showArrow placement="left">
              {isFavorite ? "Remove from wishlist" : "Save to wishlist"}
            </Tooltip.Content>
          </Tooltip>
          <Tooltip delay={220}>
            <Tooltip.Trigger role="presentation" tabIndex={-1}>
              <button
                type="button"
                className={`pc-action-btn ${isCompared ? "is-active" : ""}`}
                onClick={() => toggleCompare(product.id)}
                aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
              >
                <IconCompare size={15} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content showArrow placement="left">
              {isCompared ? "Remove from compare" : "Compare product"}
            </Tooltip.Content>
          </Tooltip>
          <Tooltip delay={220}>
            <Tooltip.Trigger role="presentation" tabIndex={-1}>
              <Link
                href={detailHref}
                className="pc-action-btn"
                aria-label={`View ${product.name} details`}
              >
                <IconEye size={15} />
              </Link>
            </Tooltip.Trigger>
            <Tooltip.Content showArrow placement="left">
              Quick view
            </Tooltip.Content>
          </Tooltip>
        </div>

        <Link href={detailHref} className="pc-media-link">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/img/${product.image}`} alt={product.name} loading="lazy" />
        </Link>
      </div>

      <div className="pc-body">
        <div className="pc-meta-row">
          <span className="pc-category">{product.categoryLabel}</span>
          {product.colors && product.colors.length > 0 && (
            <span className="pc-swatches" aria-label={`Available colors: ${product.colors.join(", ")}`}>
              {product.colors.slice(0, 3).map((color) => (
                <span
                  key={color}
                  className="pc-swatch"
                  title={color}
                  style={{ backgroundColor: swatchColor(color) }}
                />
              ))}
            </span>
          )}
        </div>

        <Link href={detailHref} className="pc-title">
          {product.name}
        </Link>

        <div className="pc-rating-row">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          <span className={`pc-stock ${isLowStock ? "is-low" : ""}`}>
            <span className="pc-stock-dot" />
            {isLowStock ? `${product.stock} left` : "In stock"}
          </span>
        </div>

        <p className="pc-desc-list">{product.shortDescription}</p>

        <div className="pc-footer">
          <div className="pc-prices">
            <span className="pc-price-now">{money(product.price)}</span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="pc-price-old">{money(product.compareAt)}</span>
            )}
          </div>

          <div className="pc-cta-group">
            {view === "list" && (
              <Link href={detailHref} className="btn btn-outline btn-sm">
                Details
              </Link>
            )}
            <button
              type="button"
              className="pc-add-btn"
              onClick={() => addToCart(product.id, 1)}
              aria-label={`Add ${product.name} to cart`}
            >
              <IconCart size={14} />
              <span>{view === "list" ? "Add to Cart" : "Add"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
