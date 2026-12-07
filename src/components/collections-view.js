"use client";

import Link from "next/link";
import { CURATED_BUNDLES } from "../lib/catalog";
import { IconArrowRight, IconCart, IconSparkles } from "./icons";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { Breadcrumb } from "./ui";

export function CollectionsView() {
  const { activeProducts, categories, findProduct, addBundleToCart, money } = useStore();
  const visibleCategories = categories.filter((c) => c.status !== "Hidden");

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />

      <section className="container">
        <div className="route-hero">
          <span className="hero-pill">
            <IconSparkles size={13} /> Curated Departments
          </span>
          <h1>Shop by Collection &amp; Set</h1>
          <p>
            Explore thoughtfully grouped departments and value-priced lifestyle sets designed to
            work together from day one.
          </p>
        </div>

        <div className="section" style={{ paddingTop: 12 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Departments</span>
              <h2 className="section-title">Explore All 8 Categories</h2>
            </div>
            <Link href="/shop" className="section-link">
              View All Products <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="collection-grid">
            {visibleCategories.map((category) => {
              const count = activeProducts.filter((p) => p.category === category.slug).length;
              return (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="collection-tile"
                >
                  <div className="collection-tile-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${category.image}`} alt={category.name} loading="lazy" />
                  </div>
                  <div className="collection-tile-body">
                    <span className="pc-category">{count} {count === 1 ? "Featured Piece" : "Featured Pieces"}</span>
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                    <span className="collection-link">
                      Explore <IconArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Save Together</span>
              <h2 className="section-title">Signature Bundles</h2>
            </div>
            <Link href="/deals" className="section-link">
              See Active Deals <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="bundle-grid">
            {CURATED_BUNDLES.map((bundle) => {
              const items = bundle.productIds.map((id) => getProductById(id)).filter(Boolean);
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
                        {items.length} pieces included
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

        <div className="section" style={{ paddingBottom: 24 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Spotlight</span>
              <h2 className="section-title">Studio &amp; Creator Picks</h2>
            </div>
          </div>
          <div className="product-grid">
            {[PRODUCTS[0], PRODUCTS[2], PRODUCTS[5], PRODUCTS[8]].map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
