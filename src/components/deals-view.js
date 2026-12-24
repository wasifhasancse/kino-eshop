"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconCart, IconCheck, IconTag } from "./icons";
import { ProductCard } from "./product-card";
import { useStore } from "./storefront-context";
import { Breadcrumb } from "./ui";

function formatTimer(secondsLeft) {
  const safe = Math.max(0, secondsLeft);
  return {
    hours: String(Math.floor(safe / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((safe % 3600) / 60)).padStart(2, "0"),
    seconds: String(safe % 60).padStart(2, "0"),
  };
}

export function DealsView() {
  const { activeProducts, coupons, findProduct, addToCart, applyCoupon, couponCode, money, pushToast } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(11 * 3600 + 24 * 60 + 50);
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    const tick = window.setInterval(() => {
      setSecondsLeft((curr) => (curr > 0 ? curr - 1 : 12 * 3600));
    }, 1000);
    return () => window.clearInterval(tick);
  }, []);

  const timer = formatTimer(secondsLeft);
  const spotlight = findProduct(5) || activeProducts[0];
  const saleProducts = [...activeProducts].sort(
    (a, b) =>
      ((b.compareAt || b.price) - b.price) / (b.compareAt || b.price) -
      ((a.compareAt || a.price) - a.price) / (a.compareAt || a.price)
  );
  const activeCoupons = coupons.filter((c) => c.active);

  function handleCopy(code) {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    pushToast(`Copied ${code}`, {
      variant: "success",
      description: "Paste this promo code in your shopping bag to apply.",
      actionProps: {
        children: "Apply",
        onPress: () => applyCoupon(code),
      },
    });
    window.setTimeout(() => setCopiedCode(""), 1800);
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Deals & Offers" }]} />

      <section className="container">
        <div className="page-title-block">
          <h1>Deals &amp; Active Offers</h1>
          <p>Limited-time markdowns, stackable member tips, and instant promo codes.</p>
        </div>

        <div className="deal-card" style={{ marginBottom: 32 }}>
          <div className="deal-media">
            <div className="pc-badges">
              <span className="pc-badge pc-badge-sale">
                Save {money(spotlight.compareAt - spotlight.price)}
              </span>
              <span className="pc-badge pc-badge-rank">Flash Deal</span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${spotlight.image}`} alt={spotlight.name} />
          </div>
          <div className="deal-content">
            <span className="section-eyebrow" style={{ color: "var(--accent)", marginBottom: 0 }}>
              Ends Today
            </span>
            <h2>{spotlight.name}</h2>
            <p>{spotlight.shortDescription}</p>
            <div className="deal-price-row">
              <span className="deal-price-now">{money(spotlight.price)}</span>
              <span className="deal-price-was">{money(spotlight.compareAt)}</span>
              <span className="badge badge-success">Free Shipping Included</span>
            </div>
            <div className="countdown-row" aria-label="Deal countdown timer">
              <div className="countdown-box">
                <strong>{timer.hours}</strong>
                <span>Hours</span>
              </div>
              <div className="countdown-box">
                <strong>{timer.minutes}</strong>
                <span>Mins</span>
              </div>
              <div className="countdown-box">
                <strong>{timer.seconds}</strong>
                <span>Secs</span>
              </div>
            </div>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => addToCart(spotlight.id, 1)}
              >
                <IconCart size={17} />
                <span>Claim Deal</span>
              </button>
              <Link href={`/detail/${spotlight.id}`} className="btn btn-light btn-lg">
                View Product
              </Link>
            </div>
          </div>
        </div>

        <div className="section" style={{ paddingTop: 8 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Save At Checkout</span>
              <h2 className="section-title">Active Promo Codes</h2>
            </div>
          </div>
          <div className="promo-code-grid">
            {activeCoupons.map((coupon) => {
              const applied = couponCode === coupon.code;
              return (
                <article key={coupon.code} className={`promo-ticket ${applied ? "is-applied" : ""}`}>
                  <div className="promo-ticket-top">
                    <span className="promo-ticket-code">
                      <IconTag size={14} /> {coupon.code}
                    </span>
                    {applied && (
                      <span className="badge badge-success">
                        <IconCheck size={12} /> Applied
                      </span>
                    )}
                  </div>
                  <h3>{coupon.label}</h3>
                  <p>Valid across all eligible catalog items. One promo code per order.</p>
                  <div className="promo-ticket-actions">
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={() => applyCoupon(coupon.code)}
                    >
                      {applied ? "Applied to Bag" : "Apply Code"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleCopy(coupon.code)}
                    >
                      {copiedCode === coupon.code ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="section" style={{ paddingBottom: 24 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Biggest Markdowns</span>
              <h2 className="section-title">All On-Sale Items</h2>
            </div>
            <Link href="/shop" className="section-link">
              Full Catalog <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {saleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
