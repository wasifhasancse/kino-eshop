"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  SIZE_GUIDE_ROWS,
  getProductReviews,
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
} from "./icons";
import { Modal } from "./modals";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { Breadcrumb, Pagination, RatingStars } from "./ui";

const REVIEWS_PER_PAGE = 3;

export function DetailView({ product: initialProduct }) {
  const router = useRouter();
  const {
    findProduct,
    getRelated,
    getApprovedReviews,
    addReview,
    currentUser,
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

  const product = findProduct(initialProduct.id) || initialProduct;
  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [zipInput, setZipInput] = useState("");
  const [deliveryEstimate, setDeliveryEstimate] = useState(null);

  const related = getRelated(product.id, 4);
  const bundleOptions = [product, ...related.slice(0, 2)];
  const [selectedBundleIds, setSelectedBundleIds] = useState(bundleOptions.map((item) => item.id));

  const liveReviews = getApprovedReviews(product.id);
  const [reviewPage, setReviewPage] = useState(1);
  const [starFilter, setStarFilter] = useState(0);
  const [reviewName, setReviewName] = useState(currentUser?.name || "");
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
    return () => window.removeEventListener("keydown", onKey);
  }, [sizeGuideOpen]);

  const isFavorite = favorites.includes(product.id);
  const isCompared = compared.includes(product.id);
  const allReviews = liveReviews.length > 0 ? liveReviews : getProductReviews(product);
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
    .map((id) => findProduct(id))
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

  function handleBuyNow() {
    addToCart(product.id, quantity, {
      size: selectedSize,
      color: selectedColor,
      silent: true,
    });
    router.push("/checkout");
  }

  function handleEstimate(event) {
    event.preventDefault();
    const cleaned = zipInput.trim();
    if (!cleaned) return;
    setDeliveryEstimate({
      zip: cleaned,
      standard: "2–4 business days (Free over ৳24,000)",
      express: "1–2 business days (Express Air)",
    });
  }

  function toggleBundleItem(id) {
    setSelectedBundleIds((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
    );
  }

  function handleReviewSubmit(event) {
    event.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    addReview({
      productId: product.id,
      author: reviewName.trim(),
      rating: reviewRating,
      text: reviewText.trim(),
    });
    setReviewPage(1);
    setStarFilter(0);
    setReviewName(currentUser?.name || "");
    setReviewRating(5);
    setReviewText("");
    setReviewSubmitted(true);
  }

  const showSizeGuide =
    product.category === "fashion" ||
    product.category === "footwear" ||
    product.category === "kids";

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: product.categoryLabel, href: `/shop?category=${product.category}` },
          { label: product.name },
        ]}
      />

      <section className="container">
        <div className="detail-grid">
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
                count={allReviews.length}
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
              <button
                type="button"
                className={`btn btn-sm ${isFavorite ? "btn-dark" : "btn-outline"}`}
                onClick={() => toggleFavorite(product.id)}
              >
                <IconHeart size={15} filled={isFavorite} />
                <span>{isFavorite ? "Saved" : "Save to Wishlist"}</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${isCompared ? "btn-dark" : "btn-outline"}`}
                onClick={() => toggleCompare(product.id)}
              >
                <IconCompare size={15} />
                <span>{isCompared ? "In Compare" : "Compare"}</span>
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleShare}>
                <IconShare size={15} />
                <span>Share</span>
              </button>
            </div>

            <div className="delivery-estimator">
              <strong style={{ fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
                <IconTruck size={16} /> Check Estimated Delivery
              </strong>
              <form className="delivery-estimator-row" onSubmit={handleEstimate}>
                <input
                  className="input"
                  style={{ padding: "8px 12px" }}
                  type="text"
                  placeholder="Enter postal code (e.g. 1213)"
                  value={zipInput}
                  onChange={(event) => setZipInput(event.target.value)}
                  aria-label="ZIP or postal code"
                />
                <button type="submit" className="btn btn-outline btn-sm">
                  Check
                </button>
              </form>
              {deliveryEstimate && (
                <div style={{ marginTop: 10, fontSize: 13, color: "var(--ink-secondary)", display: "grid", gap: 4 }}>
                  <span>
                    To <strong>{deliveryEstimate.zip}</strong>: Standard {deliveryEstimate.standard}
                  </span>
                  <span>Express Air: {deliveryEstimate.express}</span>
                </div>
              )}
            </div>

            <div className="detail-perks">
              <div className="detail-perk">
                <IconTruck size={18} />
                <div>
                  <strong>Free BD Shipping</strong>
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
                  <span>Order before 2 PM BST</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Frequently Bought Together */}
        <div className="bundle-box">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <span className="section-eyebrow" style={{ marginBottom: 4 }}>Complete Your Setup</span>
              <h3 style={{ fontSize: 22 }}>Frequently Bought Together</h3>
            </div>
            <span className="badge badge-accent">Quick Add Set</span>
          </div>
          <div className="bundle-box-grid">
            <div className="fbt-list">
              {bundleOptions.map((item) => {
                const selected = selectedBundleIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`fbt-item ${selected ? "is-selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleBundleItem(item.id)}
                      style={{ accentColor: "var(--ink)", width: 16, height: 16 }}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${item.image}`} alt={item.name} />
                    <div>
                      <strong style={{ display: "block", fontSize: 13.5 }}>{item.name}</strong>
                      <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                        {money(item.price)}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
            <div style={{ minWidth: 210, textAlign: "right" }}>
              <span style={{ display: "block", fontSize: 12.5, color: "var(--ink-muted)" }}>
                Selected ({selectedBundleIds.length} items)
              </span>
              <strong style={{ display: "block", fontSize: 24, margin: "4px 0 12px" }}>
                {money(bundleTotal)}
              </strong>
              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={selectedBundleIds.length === 0}
                onClick={() => addBundleToCart(selectedBundleIds, "selected set")}
              >
                <IconCart size={16} />
                <span>Add Selected to Cart</span>
              </button>
            </div>
          </div>
        </div>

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
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)" }}>
                  <th className="col-index" style={{ width: 44 }}>#</th>
                  <th style={{ width: 220 }}>Specification</th>
                  <th style={{ width: "auto" }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {product.specs.map(([label, value], idx) => (
                  <tr key={label}>
                    <td className="col-index">{idx + 1}</td>
                    <th>{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "reviews" && (
            <div className="reviews-layout">
              <div>
                <div className="rating-breakdown">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <RatingStars
                      rating={product.rating}
                      count={allReviews.length}
                      showValue
                    />
                    {starFilter > 0 && (
                      <button
                        type="button"
                        className="filter-clear-btn"
                        onClick={() => {
                          setStarFilter(0);
                          setReviewPage(1);
                        }}
                      >
                        Show all ratings
                      </button>
                    )}
                  </div>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = allReviews.filter((r) => r.rating === star).length;
                    const pct = allReviews.length ? Math.round((count / allReviews.length) * 100) : 0;
                    return (
                      <button
                        key={star}
                        type="button"
                        className="rating-bar-row"
                        style={{
                          width: "100%",
                          border: 0,
                          background: starFilter === star ? "var(--accent-soft)" : "transparent",
                          borderRadius: 6,
                          padding: "3px 4px",
                        }}
                        onClick={() => {
                          setStarFilter((curr) => (curr === star ? 0 : star));
                          setReviewPage(1);
                        }}
                      >
                        <span style={{ textAlign: "left", fontWeight: 600 }}>{star} ★</span>
                        <span className="rating-bar-track">
                          <span style={{ width: `${pct}%`, display: "block", height: "100%", background: "var(--accent-hover)", borderRadius: "var(--radius-pill)" }} />
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>{count}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="review-list">
                  {pagedReviews.length === 0 ? (
                    <div className="review-card">
                      <p style={{ marginTop: 0 }}>No {starFilter}-star reviews yet.</p>
                    </div>
                  ) : (
                    pagedReviews.map((review, idx) => (
                      <article className="review-card" key={`${review.author}-${idx}`}>
                        <div className="review-head">
                          <span className="review-author">{review.author}</span>
                          <span className="review-date">{review.date}</span>
                        </div>
                        <RatingStars rating={review.rating} />
                        <p>{review.text}</p>
                      </article>
                    ))
                  )}
                </div>

                {reviewTotalPages > 1 && (
                  <nav className="pagination" aria-label="Reviews pagination" style={{ marginTop: 20 }}>
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safeReviewPage === 1}
                      onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </button>
                    {Array.from({ length: reviewTotalPages }, (_, idx) => idx + 1).map((num) => (
                      <button
                        key={num}
                        type="button"
                        className={`page-btn ${safeReviewPage === num ? "is-active" : ""}`}
                        onClick={() => setReviewPage(num)}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safeReviewPage === reviewTotalPages}
                      onClick={() => setReviewPage((p) => Math.min(reviewTotalPages, p + 1))}
                    >
                      Next
                    </button>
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
        </div>
      </section>

      <section className="section">
        <div className="container">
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
        <section className="section" style={{ paddingTop: 12 }}>
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Pick Up Where You Left Off</span>
                <h2 className="section-title">Recently Viewed</h2>
              </div>
            </div>
            <div className="product-grid">
              {recentProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {sizeGuideOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2 id="size-guide-title">Size &amp; Fit Guide</h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", marginTop: 4 }}>
                  Measurements are in inches. Between sizes? We recommend sizing up for a relaxed fit.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close size guide"
                onClick={() => setSizeGuideOpen(false)}
              >
                <IconX size={18} />
              </button>
            </div>
            <table className="spec-table">
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)" }}>
                  <th style={{ width: "auto" }}>Size</th>
                  <th style={{ width: "auto" }}>Chest</th>
                  <th style={{ width: "auto" }}>Waist</th>
                  <th style={{ width: "auto" }}>US Shoe</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE_ROWS.map((row) => (
                  <tr key={row.size}>
                    <td><strong>{row.size}</strong></td>
                    <td>{row.chest}</td>
                    <td>{row.waist}</td>
                    <td>{row.shoeUS}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
