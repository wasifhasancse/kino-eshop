"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BRAND_METRICS,
  CATEGORIES,
  CURATED_BUNDLES,
  HERO_SLIDES,
  JOURNAL_ARTICLES,
  PRODUCTS,
  PROMO_OFFERS,
  TESTIMONIALS,
  getProductById,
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
  IconX,
} from "./icons";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { RatingStars } from "./ui";


const TRUST_ITEMS = [
  { icon: IconShield, title: "Curated Quality", desc: "Inspected before every dispatch" },
  { icon: IconTruck, title: "Free Shipping $200+", desc: "Fast tracked US delivery" },
  { icon: IconRotate, title: "30-Day Returns", desc: "Easy exchanges & full refunds" },
  { icon: IconHeadphones, title: "Dedicated Support", desc: "Mon–Sat, 9 AM–8 PM EST" },
];

export function HomeView() {
  const { money } = useStore();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => setSlide((c) => (c + 1) % HERO_SLIDES.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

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
            {CATEGORIES.map((category) => (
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
            {PRODUCTS.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
