"use client";

import Link from "next/link";
import { IconCart, IconCompare, IconEye, IconHeart } from "./icons";
import { useStore } from "./storefront-context";
import { RatingStars } from "./ui";

export function ProductCard({ product, view = "grid" }) {
  const { addToCart, favorites, compared, toggleFavorite, toggleCompare, money } = useStore();
  const isFavorite = favorites.includes(product.id);
  const isCompared = compared.includes(product.id);
  const discountPct = product.compareAt && product.compareAt > product.price ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100) : 0;
  const detailHref = `/detail/${product.id}`;

  return (
    <article className={`product-card ${view === "list" ? "is-list" : ""}`}>
      <div className="product-media">
        <div className="product-badges">
          {discountPct > 0 && <span className="badge badge-discount">-{discountPct}%</span>}
          {product.badge && <span className="badge badge-dark">{product.badge}</span>}
        </div>
        <div className="product-quick-actions">
          <button type="button" className={`product-action-btn ${isFavorite ? "is-active" : ""}`} onClick={() => toggleFavorite(product.id)}><IconHeart size={15} filled={isFavorite} /></button>
          <button type="button" className={`product-action-btn ${isCompared ? "is-active" : ""}`} onClick={() => toggleCompare(product.id)}><IconCompare size={15} /></button>
          <Link href={detailHref} className="product-action-btn"><IconEye size={15} /></Link>
        </div>
        <Link href={detailHref} className="product-media-link"><img src={`/img/${product.image}`} alt={product.name} loading="lazy" /></Link>
        <div className="product-hover-cta">
          <button type="button" className="btn btn-dark btn-block btn-sm" onClick={() => addToCart(product.id, 1)}><IconCart size={15} /><span>Add to Cart</span></button>
        </div>
      </div>
      <div className="product-body">
        <span className="product-cat">{product.categoryLabel}</span>
        <Link href={detailHref} className="product-title">{product.name}</Link>
        <RatingStars rating={product.rating} count={product.reviewCount} />
        <p className="product-desc-list">{product.shortDescription}</p>
        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">{money(product.price)}</span>
            {product.compareAt > product.price && <span className="price-old">{money(product.compareAt)}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
