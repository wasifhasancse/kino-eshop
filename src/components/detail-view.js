"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  SIZE_GUIDE_ROWS,
  getProductById,
  getProductReviews,
  getRelatedProducts,
} from "../lib/catalog";
import {
  IconArrowRight,
  IconCart,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCompare,
  IconHeart,
  IconMinus,
  IconPlus,
  IconRotate,
  IconShare,
  IconShield,
  IconStar,
  IconTruck,
  IconX,
} from "./icons";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { Breadcrumb, RatingStars } from "./ui";

const REVIEWS_PER_PAGE = 3;

export function DetailView({ product }) {
  const router = useRouter();
  const {
    addToCart,
    addBundleToCart,
    favorites,
    compared,
    recentlyViewed,
    toggleFavorite,
    toggleCompare,
    trackViewed,
    money,
    pushToast,
  } = useStore();

  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: product.name }]} />
      <section className="container"><div className="detail-grid">        <div className="detail-grid">
          <div className="gallery-card">
            <div className="gallery-main">
              {product.badge && (
                <div className="product-badges">
                  <span className="badge badge-dark">{product.badge}</span>
                  {discountPct > 0 && <span className="badge badge-discount">-{discountPct}%</span>}
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/img/${gallery[imageIndex]}`}
                alt={`${product.name} view ${imageIndex + 1}`}
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav gallery-nav-prev"
                    aria-label="Previous image"
                    onClick={() => setImageIndex((imageIndex + gallery.length - 1) % gallery.length)}
                  >
                    <IconChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav gallery-nav-next"
                    aria-label="Next image"
                    onClick={() => setImageIndex((imageIndex + 1) % gallery.length)}
                  >
                    <IconChevronRight size={18} />
                  </button>
                  <span className="gallery-counter">
                    {imageIndex + 1} / {gallery.length}
                  </span>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="gallery-thumbs">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    className={`gallery-thumb ${idx === imageIndex ? "is-active" : ""}`}
                    aria-label={`View image ${idx + 1}`}
                    onClick={() => setImageIndex(idx)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${img}`} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info-card">
            <div className="detail-meta-row">
              <Link href={`/shop?category=${product.category}`} className="badge badge-accent"><div className="detail-info-card"><h1>{product.name}</h1></div></div></section>
    </>
  );
}
