"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BRAND_METRICS,
  CURATED_BUNDLES,
  HERO_SLIDES,
  JOURNAL_ARTICLES,
  PROMO_OFFERS,
  TESTIMONIALS,
} from "../lib/catalog";
import {
  IconArrowRight,
  IconCart,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconHeadphones,
  IconRotate,
  IconShield,
  IconTruck,
} from "./icons";
import { JournalReaderModal } from "./modals";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { RatingStars } from "./ui";

const TRUST_ITEMS = [
  { icon: IconShield, title: "Curated Quality", desc: "Inspected before every dispatch" },
  { icon: IconTruck, title: "Free Shipping", desc: "Fast tracked Bangladesh delivery" },
  { icon: IconRotate, title: "30-Day Returns", desc: "Easy exchanges & full refunds" },
  { icon: IconHeadphones, title: "Dedicated Support", desc: "Sat–Thu, 10 AM–8 PM BST" },
];

const TRENDING_TABS = [
  { slug: "all", label: "All Departments" },
  { slug: "electronics", label: "Electronics" },
  { slug: "fashion", label: "Fashion" },
  { slug: "home", label: "Home & Living" },
  { slug: "beauty", label: "Beauty & Care" },
];

function formatCountdown(secondsLeft) {
  const safe = Math.max(0, secondsLeft);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export function HomeView() {
  const {
    activeProducts: liveProducts,
    categories: liveCategories,
    brands: liveBrands,
    findProduct,
    addToCart,
    addBundleToCart,
    money,
    pushToast,
  } = useStore();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trendingTab, setTrendingTab] = useState("all");
  const [secondsLeft, setSecondsLeft] = useState(14 * 3600 + 38 * 60 + 42);
  const [activeArticle, setActiveArticle] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const dealProduct = findProduct(5) || liveProducts[0];
  const dealSavings = dealProduct ? Math.max(0, (dealProduct.compareAt || 0) - dealProduct.price) : 0;
  const countdown = formatCountdown(secondsLeft);
  const visibleCategories = liveCategories.filter((c) => c.status !== "Hidden");
  const visibleBrands = liveBrands.filter((b) => b.status !== "Hidden");

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 12 * 3600));
    }, 1000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!activeArticle) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setActiveArticle(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeArticle]);

  const rankedProducts = [...liveProducts]
    .filter((item) => trendingTab === "all" || item.category === trendingTab)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 4);

  function handleSubscribe(event) {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
    pushToast("Welcome! Use KINO20 for 20% off your first order.", "success");
  }

  return (
    <>
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div
              className="hero-carousel"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              aria-roledescription="carousel"
              aria-label="Featured collections"
            >
              {HERO_SLIDES.map((item, index) => (
                <div
                  key={item.id}
                  className={`hero-slide ${slide === index ? "is-active" : ""}`}
                  aria-hidden={slide !== index}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${item.image}`} alt={item.title} />
                  <div className="hero-scrim" />
                  <div className="hero-content">
                    <span className="hero-pill">{item.eyebrow}</span>
                    <h1 className="hero-title">{item.title}</h1>
                    <p className="hero-subtitle">{item.subtitle}</p>
                    <div className="hero-cta-row">
                      <Link href={item.href} className="btn btn-primary btn-lg">
                        <span>{item.cta}</span>
                        <IconArrowRight size={16} />
                      </Link>
                      <Link href="/shop" className="btn btn-light btn-lg">
                        Browse All
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="hero-nav-btn hero-nav-prev"
                onClick={() => setSlide((slide + HERO_SLIDES.length - 1) % HERO_SLIDES.length)}
                aria-label="Previous slide"
              >
                <IconChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="hero-nav-btn hero-nav-next"
                onClick={() => setSlide((slide + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
              >
                <IconChevronRight size={20} />
              </button>

              <div className="hero-dots" role="tablist" aria-label="Slide selector">
                {HERO_SLIDES.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={slide === index}
                    aria-label={`Go to slide ${index + 1}: ${item.title}`}
                    className={`hero-dot ${slide === index ? "is-active" : ""}`}
                    onClick={() => setSlide(index)}
                  />
                ))}
              </div>
            </div>

            <div className="hero-side">
              {PROMO_OFFERS.map((offer) => (
                <Link key={offer.title} href={offer.href} className="promo-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${offer.image}`} alt={offer.title} />
                  <div className="promo-card-scrim" />
                  <div className="promo-card-body">
                    <span className="promo-tag">{offer.tag}</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.subtitle}</p>
                    <span className="promo-inline-link">
                      Shop Now <IconArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="section" style={{ paddingTop: 4 }}>
        <div className="container">
          <div className="trust-grid">
            {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="trust-card">
                <span className="trust-icon">
                  <Icon size={21} />
                </span>
                <div>
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Browse Department</span>
              <h2 className="section-title">Shop by Category</h2>
            </div>
            <Link href="/shop" className="section-link">
              View All <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="category-grid">
            {visibleCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="category-card"
              >
                <div className="category-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${category.image}`} alt={category.name} loading="lazy" />
                </div>
                <div className="category-meta">
                  <h4>{category.name}</h4>
                  <p>{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Editor&apos;s Edit</span>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link href="/shop" className="section-link">
              Shop Catalog <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {liveProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 1: Deal of the Day / Flash Deal */}
      <section className="section" id="deals">
        <div className="container">
          <div className="deal-card">
            <div className="deal-media">
              <div className="product-badges">
                <span className="badge badge-discount">Save {money(dealSavings)}</span>
                <span className="badge badge-accent">Flash Deal</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/${dealProduct.image}`} alt={dealProduct.name} />
            </div>
            <div className="deal-content">
              <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 0 }}>
                Deal of the Day
              </span>
              <h2>{dealProduct.name}</h2>
              <p>{dealProduct.shortDescription}</p>
              <div className="deal-price-row">
                <span className="deal-price-now">{money(dealProduct.price)}</span>
                <span className="deal-price-was">{money(dealProduct.compareAt)}</span>
                <span className="badge badge-success">Free Shipping Included</span>
              </div>
              <div className="countdown-row" aria-label="Deal countdown timer">
                <div className="countdown-box">
                  <strong>{countdown.hours}</strong>
                  <span>Hours</span>
                </div>
                <div className="countdown-box">
                  <strong>{countdown.minutes}</strong>
                  <span>Mins</span>
                </div>
                <div className="countdown-box">
                  <strong>{countdown.seconds}</strong>
                  <span>Secs</span>
                </div>
              </div>
              <div className="stock-progress-wrap">
                <div className="stock-progress-labels">
                  <span>19 claimed today</span>
                  <span style={{ color: "var(--accent)" }}>Only {dealProduct.stock} left</span>
                </div>
                <div className="stock-bar is-low">
                  <div style={{ width: "79%" }} />
                </div>
              </div>
              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => addToCart(dealProduct.id, 1)}
                >
                  <IconCart size={17} />
                  <span>Claim This Deal</span>
                </button>
                <Link href={`/detail/${dealProduct.id}`} className="btn btn-light btn-lg">
                  Full Specs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION 2: Shop the Look / Curated Bundles */}
      <section className="section" id="bundles">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Save Together</span>
              <h2 className="section-title">Curated Bundles &amp; Sets</h2>
            </div>
            <Link href="/shop" className="section-link">
              Build Your Own <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="bundle-grid">
            {CURATED_BUNDLES.map((bundle) => {
              const items = bundle.productIds.map((id) => findProduct(id)).filter(Boolean);
              const originalSum = items.reduce((sum, item) => sum + item.price, 0);
              const bundlePrice = Math.max(0, originalSum - bundle.discount);

              return (
                <article key={bundle.id} className="bundle-card">
                  <div className="bundle-cover">
                    <span className="badge badge-accent bundle-badge-pos">{bundle.badge}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${bundle.image}`} alt={bundle.title} loading="lazy" />
                    <div className="bundle-cover-scrim" />
                  </div>
                  <div className="bundle-body">
                    <h3>{bundle.title}</h3>
                    <p>{bundle.subtitle}</p>
                    <div className="bundle-items-strip">
                      {items.map((item) => (
                        <Link
                          key={item.id}
                          href={`/detail/${item.id}`}
                          className="bundle-item-chip"
                          title={item.name}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/img/${item.image}`} alt={item.name} />
                        </Link>
                      ))}
                      <span style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                        {items.length} curated pieces
                      </span>
                    </div>
                    <div className="bundle-price-row">
                      <div className="price-group">
                        <span className="price-current">{money(bundlePrice)}</span>
                        <span className="price-old">{money(originalSum)}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        onClick={() => addBundleToCart(bundle.productIds, bundle.title)}
                      >
                        <IconCart size={14} />
                        <span>Add Set</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* NEW SECTION 3: Trending Now / Best Sellers Ranked */}
      <section className="section">
        <div className="container">
          <div className="section-header" style={{ flexWrap: "wrap" }}>
            <div>
              <span className="section-eyebrow">Community Favorites</span>
              <h2 className="section-title">Trending Best Sellers</h2>
            </div>
            <Link href="/shop" className="section-link">
              View Rankings <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="filter-pills-row" role="tablist" aria-label="Filter best sellers">
            {TRENDING_TABS.map((tab) => (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={trendingTab === tab.slug}
                className={`view-tab ${trendingTab === tab.slug ? "is-active" : ""}`}
                onClick={() => setTrendingTab(tab.slug)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="product-grid">
            {rankedProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} rank={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Promo Split Banner */}
      <section className="section">
        <div className="container">
          <div className="promo-split">
            <Link href="/detail/1" className="promo-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/carousel-1.jpg" alt="Seasonal Essentials" />
              <div className="promo-card-scrim" />
              <div className="promo-card-body">
                <span className="promo-tag">Featured Story</span>
                <h3>Precision Meets Portability</h3>
                <p>Explore the Apex M4 Mirrorless Camera and creator tech.</p>
                <span className="promo-inline-link">
                  View Spotlight <IconArrowRight size={14} />
                </span>
              </div>
            </Link>
            <Link href="/detail/9" className="promo-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/carousel-2.jpg" alt="Home & Studio Upgrade" />
              <div className="promo-card-scrim" />
              <div className="promo-card-body">
                <span className="promo-tag">Studio Edit</span>
                <h3>Elevate Your Everyday Space</h3>
                <p>Sculptural seating, ceramic lighting, and calm daily rituals.</p>
                <span className="promo-inline-link">
                  Explore Studio <IconArrowRight size={14} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* NEW SECTION 4: Brand Story & Metrics */}
      <section className="section">
        <div className="container">
          <div className="story-band">
            <div className="story-copy">
              <span className="section-eyebrow">Why Shop KINO</span>
              <h2>Fewer Things, Thoughtfully Chosen</h2>
              <p>
                Every item in our catalog is tested in-house for material longevity, repairability,
                and everyday delight. From independent studio lighting to travel-ready cameras, we
                skip seasonal clutter so you can invest in pieces that earn their place.
              </p>
              <div className="hero-cta-row">
                <Link href="/about" className="btn btn-dark">
                  Read Our Story
                </Link>
                <Link href="/collections" className="btn btn-outline">
                  Explore Collections
                </Link>
              </div>
            </div>
            <div className="metrics-grid">
              {BRAND_METRICS.map((metric) => (
                <div key={metric.label} className="metric-card">
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION 5: Customer Reviews & Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Verified Buyers</span>
              <h2 className="section-title">What Customers Say</h2>
            </div>
            <RatingStars rating={4.9} count={954} showValue />
          </div>
          <div className="testimonial-grid">
            {TESTIMONIALS.map((item) => (
              <article key={item.id} className="testimonial-card">
                <RatingStars rating={item.rating} />
                <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>
                <div className="testimonial-author">
                  <strong>{item.name}</strong>
                  <span>{item.location} · Verified Purchase</span>
                </div>
                <Link href={`/detail/${item.productId}`} className="testimonial-product-link">
                  {item.productName}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 6: Journal / Style & Tech Guides */}
      <section className="section" id="journal">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Kino Journal</span>
              <h2 className="section-title">Guides &amp; Field Notes</h2>
            </div>
          </div>
          <div className="journal-grid">
            {JOURNAL_ARTICLES.map((article) => (
              <article key={article.id} className="journal-card">
                <div className="journal-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${article.image}`} alt={article.title} loading="lazy" />
                </div>
                <div className="journal-body">
                  <div className="journal-meta">
                    <span className="badge badge-muted">{article.category}</span>
                    <span>{article.date}</span>
                    <span>· {article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ alignSelf: "flex-start" }}
                    onClick={() => setActiveArticle(article)}
                  >
                    Read Story <IconArrowRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Vendor Marquee */}
      <section className="vendor-section" aria-label="Featured partner brands">
        <div className="container">
          <div className="vendor-marquee">
            <div className="vendor-track">
              {[...Array(2)].flatMap((_, group) =>
                [1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <div key={`${group}-${num}`} className="vendor-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/vendor-${num}.jpg`} alt={`Partner brand ${num}`} loading="lazy" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section" style={{ paddingBottom: 16 }}>
        <div className="container">
          <div className="newsletter-band">
            <div>
              <h3>Get 20% off your first order</h3>
              <p>Join the Kino list for early access to limited drops, restock alerts, and seasonal edits.</p>
            </div>
            {subscribed ? (
              <div className="alert alert-success" style={{ marginBottom: 0 }}>
                <IconCheck size={18} />
                <span>You&apos;re in! Apply code <strong>KINO20</strong> at checkout.</span>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                />
                <button type="submit" className="btn btn-primary btn-lg">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Journal Reader Modal */}
      {activeArticle && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="journal-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="journal-meta" style={{ marginBottom: 8 }}>
                  <span className="badge badge-accent">{activeArticle.category}</span>
                  <span>{activeArticle.date}</span>
                  <span>· {activeArticle.readTime}</span>
                </div>
                <h2 id="journal-modal-title">{activeArticle.title}</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
              >
                <IconX size={18} />
              </button>
            </div>
            <div className="tab-prose" style={{ marginBottom: 22 }}>
              {activeArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link
                href={`/detail/${activeArticle.relatedProductId}`}
                className="btn btn-primary"
                onClick={() => setActiveArticle(null)}
              >
                Shop Featured Piece
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveArticle(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
