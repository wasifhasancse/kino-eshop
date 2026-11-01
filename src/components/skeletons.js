export function ProductCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-media" />
      <div className="skeleton-body">
        <div className="skeleton skeleton-line is-xs" />
        <div className="skeleton skeleton-line is-lg" />
        <div className="skeleton skeleton-line is-sm" />
        <div className="skeleton skeleton-line is-md" />
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="container" style={{ padding: "24px 24px 48px" }} aria-busy="true" aria-label="Loading storefront">
      <div className="hero-grid" style={{ marginBottom: 28 }}>
        <div className="skeleton" style={{ minHeight: 440, borderRadius: "var(--radius-xl)" }} />
        <div className="hero-side">
          <div className="skeleton" style={{ minHeight: 210, borderRadius: "var(--radius-xl)" }} />
          <div className="skeleton" style={{ minHeight: 210, borderRadius: "var(--radius-xl)" }} />
        </div>
      </div>
      <div className="trust-grid" style={{ marginBottom: 40 }}>
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="skeleton" style={{ height: 82, borderRadius: "var(--radius-lg)" }} />
        ))}
      </div>
      <div className="product-grid">
        {[1, 2, 3, 4].map((idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div className="container" style={{ padding: "24px 24px 64px" }} aria-busy="true" aria-label="Loading catalog">
      <div className="skeleton skeleton-line is-lg" style={{ width: 220, height: 32, marginBottom: 12 }} />
      <div className="skeleton skeleton-line is-md" style={{ width: 320, marginBottom: 28 }} />
      <div className="shop-layout">
        <div className="skeleton" style={{ height: 520, borderRadius: "var(--radius-lg)" }} />
        <div>
          <div className="skeleton" style={{ height: 60, borderRadius: "var(--radius-md)", marginBottom: 18 }} />
          <div className="product-grid is-shop">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="container" style={{ padding: "24px 24px 64px" }} aria-busy="true" aria-label="Loading product details">
      <div className="skeleton skeleton-line is-md" style={{ width: 260, marginBottom: 24 }} />
      <div className="detail-grid">
        <div>
          <div className="skeleton" style={{ aspectRatio: "1 / 1", borderRadius: "var(--radius-xl)" }} />
          <div className="gallery-thumbs">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="skeleton" style={{ aspectRatio: "1 / 1", borderRadius: "var(--radius-md)" }} />
            ))}
          </div>
        </div>
        <div className="detail-info-card">
          <div className="skeleton skeleton-line is-xs" style={{ marginBottom: 14 }} />
          <div className="skeleton skeleton-line is-lg" style={{ height: 36, marginBottom: 16 }} />
          <div className="skeleton skeleton-line is-sm" style={{ marginBottom: 22 }} />
          <div className="skeleton skeleton-line is-md" style={{ height: 42, width: 160, marginBottom: 22 }} />
          <div className="skeleton skeleton-line is-lg" style={{ marginBottom: 10 }} />
          <div className="skeleton skeleton-line is-md" style={{ marginBottom: 26 }} />
          <div className="skeleton" style={{ height: 48, borderRadius: "var(--radius-pill)", marginBottom: 20 }} />
          <div className="detail-perks">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="skeleton" style={{ height: 58, borderRadius: "var(--radius-md)" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className="container" style={{ padding: "24px 24px 64px" }} aria-busy="true" aria-label="Loading cart">
      <div className="skeleton skeleton-line is-lg" style={{ width: 220, height: 34, marginBottom: 24 }} />
      <div className="checkout-layout">
        <div style={{ display: "grid", gap: 16 }}>
          {[1, 2].map((idx) => (
            <div key={idx} className="skeleton" style={{ height: 120, borderRadius: "var(--radius-lg)" }} />
          ))}
        </div>
        <div className="skeleton" style={{ height: 360, borderRadius: "var(--radius-xl)" }} />
      </div>
    </div>
  );
}
