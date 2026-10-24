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

  const [zipInput, setZipInput] = useState("");
  const [deliveryEstimate, setDeliveryEstimate] = useState(null);

  const related = getRelatedProducts(product.id, 4);
  const bundleOptions = [product, ...related.slice(0, 2)];
  const [selectedBundleIds, setSelectedBundleIds] = useState(bundleOptions.map((item) => item.id));

  const baseReviews = getProductReviews(product);
  const [customReviews, setCustomReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [starFilter, setStarFilter] = useState(0);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    trackViewed(product.id);
  }, [product.id, trackViewed]);

  useEffect(() => {
    if (!sizeGuideOpen) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setSizeGuideOpen(false);
    }
    window.addEventListener("keydown", onKey);
    function handleReviewSubmit(event) { event.preventDefault(); if (!reviewName.trim() || !reviewText.trim()) return; setCustomReviews((c) => [{ author: reviewName.trim(), date: "Just now", rating: reviewRating, text: reviewText.trim() }, ...c]); setReviewName(""); setReviewRating(5); setReviewText(""); setReviewSubmitted(true); pushToast("Thanks for your review!", "success"); }

  return () => window.removeEventListener("keydown", onKey);
  }, [sizeGuideOpen]);

  const isFavorite = favorites.includes(product.id);
  const isCompared = compared.includes(product.id);
  const allReviews = [...customReviews, ...baseReviews];
  const filteredReviews =
    starFilter === 0 ? allReviews : allReviews.filter((r) => r.rating === starFilter);
  const reviewTotalPages = Math.max(1, Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE));
  const safeReviewPage = Math.min(reviewPage, reviewTotalPages);
  const pagedReviews = filteredReviews.slice(
    (safeReviewPage - 1) * REVIEWS_PER_PAGE,
    safeReviewPage * REVIEWS_PER_PAGE
  );

  const savings =
    product.compareAt && product.compareAt > product.price
      ? product.compareAt - product.price
      : 0;
  const discountPct =
    savings > 0 ? Math.round((savings / product.compareAt) * 100) : 0;

  const recentProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => getProductById(id))
    .filter(Boolean)
    .slice(0, 4);

  const bundleTotal = bundleOptions
    .filter((item) => selectedBundleIds.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);

  function handleShare() {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(
        () => pushToast("Product link copied to clipboard", "success"),
        () => pushToast("Share this URL from your address bar")
      );
    } else {
      pushToast("Share this URL from your address bar");
    }
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: product.categoryLabel, href: `/shop?category=${product.category}` }, { label: product.name }]} />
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
              <Link href={`/shop?category=${product.category}`} className="badge badge-accent">
                {product.categoryLabel}
              </Link>
              <span className="detail-sku">SKU: {product.sku}</span>
            </div>

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-rating-row">
              <RatingStars
                rating={product.rating}
                count={product.reviewCount + customReviews.length}
                showValue
              />
              <span className="badge badge-success">
                <IconCheck size={12} style={{ marginRight: 4 }} />
                {product.stock > 8 ? "In Stock" : `Only ${product.stock} left`}
              </span>
            </div>

            <div className="detail-price-box">
              <span className="detail-price">{money(product.price)}</span>
              {savings > 0 && (
                <>
                  <span className="detail-price-old">{money(product.compareAt)}</span>
                  <span className="badge badge-discount">Save {money(savings)}</span>
                </>
              )}
            </div>

            {product.stock <= 10 && (
              <div style={{ marginBottom: 18 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12.5,
                    color: "var(--danger)",
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  <span>Low inventory — selling quickly</span>
                  <span>{product.stock} remaining</span>
                </div>
                <div className="stock-bar is-light is-low">
                  <div style={{ width: `${Math.min(100, (12 - product.stock) * 10)}%` }} />
                </div>
              </div>
            )}

            <p className="detail-short-desc">{product.shortDescription}</p>

            {product.sizes.length > 0 && (
              <div className="variant-block">
                <div
                  className="variant-label"
                  style={{ justifyContent: "space-between", width: "100%" }}
                >
                  <span>
                    Option / Size: <strong>{selectedSize}</strong>
                  </span>
                  {showSizeGuide && (
                    <button
                      type="button"
                      className="filter-clear-btn"
                      style={{ color: "var(--ink)" }}
                      onClick={() => setSizeGuideOpen(true)}
                    >
                      Size Guide
                    </button>
                  )}
                </div>
                <div className="variant-options">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`variant-pill ${selectedSize === size ? "is-active" : ""}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors.length > 0 && (
              <div className="variant-block">
                <div className="variant-label">
                  Finish / Color: <strong>{selectedColor}</strong>
                </div>
                <div className="variant-options">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`variant-pill ${selectedColor === color ? "is-active" : ""}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-purchase-row">
              <div className="qty-control" aria-label="Quantity selector">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <IconMinus size={14} />
                </button>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(event) => {
                    const next = Number(event.target.value) || 1;
                    setQuantity(Math.min(product.stock, Math.max(1, next)));
                  }}
                  aria-label="Quantity"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                >
                  <IconPlus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg detail-add-btn"
                onClick={() =>
                  addToCart(product.id, quantity, {
                    size: selectedSize,
                    color: selectedColor,
                  })
                }
              >
                <IconCart size={18} />
                <span>Add to Cart — {money(product.price * quantity)}</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-dark btn-lg btn-block"
              style={{ marginBottom: 18 }}
              onClick={handleBuyNow}
            >
              Buy Now — Express Checkout
            </button>

            <div className="detail-secondary-actions">
              <button                <IconTruck size={18} />
                <div>
                  <strong>Free US Shipping</strong>
                  <span>On orders over {money(200)}</span>
                </div>
              </div>
              <div className="detail-perk">
                <IconRotate size={18} />
                <div>
                  <strong>30-Day Returns</strong>
                  <span>Easy doorstep exchanges</span>
                </div>
              </div>
              <div className="detail-perk">
                <IconShield size={18} />
                <div>
                  <strong>Quality Guarantee</strong>
                  <span>Verified authentic goods</span>
                </div>
              </div>
              <div className="detail-perk">
                <IconCheck size={18} />
                <div>
                  <strong>Same-Day Dispatch</strong>
                  <span>Order before 2 PM EST</span>
                </div>
              </div>
            </div>
          </div>
        </div></div>
        {/* Tabs */}
        <div className="tabs-card">
          <div className="tabs-nav" role="tablist" aria-label="Product details">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "description"}
              className={`tab-btn ${tab === "description" ? "is-active" : ""}`}
              onClick={() => setTab("description")}
            >
              Description
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "specs"}
              className={`tab-btn ${tab === "specs" ? "is-active" : ""}`}
              onClick={() => setTab("specs")}
            >
              Specifications ({product.specs.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "reviews"}
              className={`tab-btn ${tab === "reviews" ? "is-active" : ""}`}
              onClick={() => setTab("reviews")}
            >
              Reviews ({allReviews.length})
            </button>
          </div>

          {tab === "description" && (
            <div className="tab-prose">
              <h3 style={{ marginBottom: 14 }}>Designed for Daily Durability</h3>
              {product.description.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          )}

          {tab === "specs" && (
            <table className="spec-table">
              <tbody>
                {product.specs.map(([label, value]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "reviews" && (<div className="reviews-layout"><div className="review-list">{allReviews.map((review, idx) => (<article className="review-card" key={`${review.author}-${idx}`}><div className="review-head"><span className="review-author">{review.author}</span><span className="review-date">{review.date}</span></div><RatingStars rating={review.rating} /><p>{review.text}</p></article>))}</div>                    </button>
                  </nav>
                )}
              </div>

              <div className="review-form-card">
                <h4>Write a Review</h4>
                <p>Share your thoughts on {product.name}.</p>
                {reviewSubmitted && (
                  <div className="alert alert-success">
                    <IconCheck size={16} />
                    <span>Your review has been added to page 1.</span>
                  </div>
                )}
                <form onSubmit={handleReviewSubmit} className="form-grid">
                  <div className="form-field is-full">
                    <label>Your Rating</label>
                    <div className="star-picker" role="group" aria-label="Select star rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={star <= reviewRating ? "is-active" : ""}
                          aria-label={`Rate ${star} stars`}
                          onClick={() => setReviewRating(star)}
                        >
                          <IconStar size={20} filled={star <= reviewRating} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-field is-full">
                    <label htmlFor="review-name">Your Name</label>
                    <input
                      id="review-name"
                      className="input"
                      type="text"
                      required
                      placeholder="Alex M."
                      value={reviewName}
                      onChange={(event) => setReviewName(event.target.value)}
                    />
                  </div>
                  <div className="form-field is-full">
                    <label htmlFor="review-text">Review</label>
                    <textarea
                      id="review-text"
                      className="textarea"
                      required
                      placeholder="What stood out about fit, quality, or finish?"
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                    />
                  </div>
                  <div className="form-field is-full">
                    <button type="submit" className="btn btn-dark btn-block">
                      Submit Review
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div></div>)}
        </div>
      </section>

          <div className="section-header">
            <div>
              <span className="section-eyebrow">Complete the Look</span>
              <h2 className="section-title">You May Also Like</h2>
            </div>
            <Link href="/shop" className="section-link">
              View All <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {recentProducts.length > 0 && (
    </>
  );
}
