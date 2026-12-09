"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCart,
  IconCompare,
  IconGrid,
  IconHeart,
  IconList,
  IconSliders,
  IconTrash,
  IconX,
} from "./icons";
import { ConfirmDeleteModal } from "./modals";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "./skeletons";
import { useStore } from "./storefront-context";
import { Breadcrumb, EmptyState, Pagination, RatingStars } from "./ui";

const PAGE_SIZE = 6;
const PRICE_RANGES = [
  { id: "all", label: "All Prices", test: () => true },
  { id: "under-100", label: "Under $100", test: (p) => p < 100 },
  { id: "100-300", label: "$100 – $300", test: (p) => p >= 100 && p <= 300 },
  { id: "over-300", label: "Over $300", test: (p) => p > 300 },
];
const COLOR_OPTIONS = ["all", "black", "white", "blue"];
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL"];

export function ShopView({ initialQuery = "", initialCategory = "", initialView = "all" }) {
  const router = useRouter();
  const catalogTopRef = useRef(null);
  const {
    activeProducts: PRODUCTS,
    categories: rawCategories,
    favorites,
    compared,
    addToCart,
    addAllFavoritesToCart,
    clearFavorites,
    toggleCompare,
    clearCompare,
    money,
  } = useStore();
  const CATEGORIES = rawCategories.filter((c) => c.status !== "Hidden");

  const [price, setPrice] = useState("all");
  const [color, setColor] = useState("all");
  const [sizes, setSizes] = useState([]);
  const [sort, setSort] = useState("featured");
  const [layout, setLayout] = useState("grid");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  function triggerShimmer() {
    setIsTransitioning(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 220);
  }

  const normalizedView =
    initialView === "favorites" || initialView === "compare" ? initialView : "all";

  const activeCategoryObj = CATEGORIES.find((cat) => cat.slug === initialCategory) || null;

  const filteredProducts = useMemo(() => {
    const query = initialQuery.trim().toLowerCase();
    const priceRule = PRICE_RANGES.find((rule) => rule.id === price) || PRICE_RANGES[0];

    return PRODUCTS.filter((item) => {
      if (normalizedView === "favorites" && !favorites.includes(item.id)) return false;
      if (normalizedView === "compare" && !compared.includes(item.id)) return false;
      if (initialCategory && item.category !== initialCategory) return false;
      if (!priceRule.test(item.price)) return false;
      if (color !== "all" && item.color !== color) return false;
      if (sizes.length > 0 && !sizes.some((sz) => item.sizes.includes(sz))) return false;
      if (query) {
        const haystack = `${item.name} ${item.categoryLabel} ${item.shortDescription} ${item.color}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "name") return a.name.localeCompare(b.name);
      return a.id - b.id;
    });
  }, [PRODUCTS, normalizedView, favorites, compared, initialCategory, price, color, sizes, initialQuery, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + PAGE_SIZE);
  const endIdx = Math.min(startIdx + PAGE_SIZE, filteredProducts.length);

  const comparedItems = PRODUCTS.filter((item) => compared.includes(item.id));

  const hasActiveFilters =
    Boolean(initialQuery) ||
    Boolean(initialCategory) ||
    price !== "all" ||
    color !== "all" ||
    sizes.length > 0;

  function goToPage(nextPage) {
    setPage(nextPage);
    triggerShimmer();
    if (catalogTopRef.current) {
      catalogTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function resetAllFilters() {
    setPrice("all");
    setColor("all");
    setSizes([]);
    setPage(1);
    triggerShimmer();
    router.push(normalizedView === "all" ? "/shop" : `/shop?view=${normalizedView}`);
  }

  function updateCategory(slug) {
    setPage(1);
    triggerShimmer();
    const params = new URLSearchParams();
    if (normalizedView !== "all") params.set("view", normalizedView);
    if (initialQuery) params.set("q", initialQuery);
    if (slug) params.set("category", slug);
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function toggleSize(size) {
    setPage(1);
    triggerShimmer();
    setSizes((current) =>
      current.includes(size) ? current.filter((entry) => entry !== size) : [...current, size]
    );
  }

  const pageTitle =
    normalizedView === "favorites"
      ? "Saved Wishlist"
      : normalizedView === "compare"
      ? "Compare Products"
      : activeCategoryObj
      ? activeCategoryObj.name
      : initialQuery
      ? `Search: "${initialQuery}"`
      : "All Products";

  const pageSubtitle =
    normalizedView === "favorites"
      ? "Save favorites, compare prices, or move everything straight to your cart."
      : normalizedView === "compare"
      ? "Compare specs, ratings, and pricing side by side."
      : activeCategoryObj
      ? activeCategoryObj.description
      : "Refined essentials across tech, apparel, home, and skincare.";

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          ...(pageTitle !== "All Products" ? [{ label: pageTitle }] : []),
        ]}
      />

      <div className="container" ref={catalogTopRef}>
        <div className="shop-header">
          <div>
            <h1>{pageTitle}</h1>
            <p>{pageSubtitle}</p>
          </div>
          <div className="view-tabs" role="tablist" aria-label="Catalog views">
            <Link
              href="/shop"
              className={`view-tab ${normalizedView === "all" ? "is-active" : ""}`}
            >
              All ({PRODUCTS.length})
            </Link>
            <Link
              href="/shop?view=favorites"
              className={`view-tab ${normalizedView === "favorites" ? "is-active" : ""}`}
            >
              <IconHeart size={14} filled={normalizedView === "favorites"} />
              Wishlist ({favorites.length})
            </Link>
            <Link
              href="/shop?view=compare"
              className={`view-tab ${normalizedView === "compare" ? "is-active" : ""}`}
            >
              <IconCompare size={14} />
              Compare ({compared.length})
            </Link>
          </div>
        </div>

        {normalizedView === "favorites" && favorites.length > 0 && (
          <div
            className="shop-toolbar"
            style={{ background: "var(--accent-soft)", borderColor: "#eed67a" }}
          >
            <p className="results-label" style={{ color: "var(--ink)" }}>
              <strong>{favorites.length}</strong> saved {favorites.length === 1 ? "item" : "items"} in your wishlist
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={addAllFavoritesToCart}
              >
                <IconCart size={14} />
                <span>Add All to Cart</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setConfirmState({
                    title: "Clear Entire Wishlist?",
                    itemName: `${favorites.length} saved item(s)`,
                    description: "This will remove every product currently saved in your wishlist.",
                    confirmLabel: "Clear Wishlist",
                    onConfirm: () => clearFavorites(),
                  })
                }
              >
                <IconTrash size={14} />
                <span>Clear Wishlist</span>
              </button>
            </div>
          </div>
        )}

        {normalizedView === "compare" ? (
          <div style={{ paddingBottom: 64 }}>
            {comparedItems.length === 0 ? (
              <EmptyState
                icon={<IconCompare size={24} />}
                title="No products to compare yet"
                description="Tap the compare icon on up to 4 products to inspect pricing, ratings, and specs side by side."
                actionLabel="Explore Catalog"
                actionHref="/shop"
              />
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <p className="results-label">
                    Comparing <strong>{comparedItems.length}</strong> of 4 items
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setConfirmState({
                        title: "Clear Comparison List?",
                        itemName: `${comparedItems.length} compared item(s)`,
                        description: "This clears all products from your side-by-side comparison table.",
                        confirmLabel: "Clear Compare",
                        onConfirm: () => clearCompare(),
                      })
                    }
                  >
                    <IconTrash size={14} />
                    <span>Clear Compare</span>
                  </button>
                </div>
                <div className="compare-table-wrap">
                  <table className="compare-table">
                    <tbody>
                      <tr>
                        <th>Product</th>
                        {comparedItems.map((item, idx) => (
                          <td key={item.id}>
                            <div className="compare-product-head">
                              <span className="index-pill">#{String(idx + 1).padStart(2, "0")}</span>
                              <Link href={`/detail/${item.id}`}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`/img/${item.image}`} alt={item.name} />
                              </Link>
                              <Link href={`/detail/${item.id}`} className="product-title">
                                {item.name}
                              </Link>
                              <button
                                type="button"
                                className="btn btn-danger-ghost btn-sm"
                                style={{ padding: "4px 8px", fontSize: 12 }}
                                onClick={() => toggleCompare(item.id)}
                              >
                                <IconX size={13} /> Remove
                              </button>
                            </div>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th>Price</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>
                            <strong style={{ fontSize: 17 }}>{money(item.price)}</strong>
                            {item.compareAt > item.price && (
                              <span className="price-old" style={{ marginLeft: 8 }}>
                                {money(item.compareAt)}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th>Category</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>{item.categoryLabel}</td>
                        ))}
                      </tr>
                      <tr>
                        <th>Rating</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>
                            <RatingStars rating={item.rating} count={item.reviewCount} showValue />
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th>Availability</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>
                            <span className="badge badge-success">{item.stock} in stock</span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th>Options</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>{item.colors.join(", ")}</td>
                        ))}
                      </tr>
                      <tr>
                        <th>Action</th>
                        {comparedItems.map((item) => (
                          <td key={item.id}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => addToCart(item.id, 1)}
                            >
                              <IconCart size={14} /> Add to Cart
                            </button>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="shop-layout">
            <aside className={`filter-panel ${filtersOpen ? "is-open" : ""}`} aria-label="Product filters">
              <div className="filter-panel-head">
                <h3>Filters</h3>
                {hasActiveFilters && (
                  <button type="button" className="filter-clear-btn" onClick={resetAllFilters}>
                    Clear all
                  </button>
                )}
              </div>

              <div className="filter-group">
                <h4>Category</h4>
                <div className="filter-options">
                  <label className="filter-option">
                    <span className="filter-option-left">
                      <input
                        type="radio"
                        name="category"
                        checked={!initialCategory}
                        onChange={() => updateCategory("")}
                      />
                      <span>All Categories</span>
                    </span>
                    <span className="filter-count">{PRODUCTS.length}</span>
                  </label>
                  {CATEGORIES.map((cat) => {
                    const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
                    return (
                      <label className="filter-option" key={cat.slug}>
                        <span className="filter-option-left">
                          <input
                            type="radio"
                            name="category"
                            checked={initialCategory === cat.slug}
                            onChange={() => updateCategory(cat.slug)}
                          />
                          <span>{cat.name}</span>
                        </span>
                        <span className="filter-count">{count}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="filter-group">
                <h4>Price Range</h4>
                <div className="filter-options">
                  {PRICE_RANGES.map((range) => {
                    const count = PRODUCTS.filter((p) => range.test(p.price)).length;
                    return (
                      <label className="filter-option" key={range.id}>
                        <span className="filter-option-left">
                          <input
                            type="radio"
                            name="price"
                            checked={price === range.id}
                            onChange={() => {
                              setPrice(range.id);
                              setPage(1);
                              triggerShimmer();
                            }}
                          />
                          <span>{range.label}</span>
                        </span>
                        <span className="filter-count">{count}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="filter-group">
                <h4>Color</h4>
                <div className="filter-options">
                  {COLOR_OPTIONS.map((option) => {
                    const count =
                      option === "all"
                        ? PRODUCTS.length
                        : PRODUCTS.filter((p) => p.color === option).length;
                    return (
                      <label className="filter-option" key={option}>
                        <span className="filter-option-left">
                          <input
                            type="radio"
                            name="color"
                            checked={color === option}
                            onChange={() => {
                              setColor(option);
                              setPage(1);
                              triggerShimmer();
                            }}
                          />
                          <span style={{ textTransform: "capitalize" }}>
                            {option === "all" ? "All Colors" : option}
                          </span>
                        </span>
                        <span className="filter-count">{count}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="filter-group">
                <h4>Apparel &amp; Shoe Size</h4>
                <div className="size-chip-grid">
                  {SIZE_OPTIONS.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`size-chip ${sizes.includes(size) ? "is-active" : ""}`}
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <main>
              <div className="shop-toolbar">
                <div className="shop-toolbar-left">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm mobile-filter-toggle"
                    onClick={() => setFiltersOpen((open) => !open)}
                  >
                    <IconSliders size={15} />
                    <span>{filtersOpen ? "Hide Filters" : "Filters"}</span>
                  </button>
                  <p className="results-label">
                    {filteredProducts.length === 0 ? (
                      "0 products"
                    ) : (
                      <>
                        Showing <strong>{startIdx + 1}–{endIdx}</strong> of{" "}
                        <strong>{filteredProducts.length}</strong>{" "}
                        {filteredProducts.length === 1 ? "product" : "products"}
                      </>
                    )}
                  </p>
                </div>

                <div className="shop-toolbar-right">
                  <div className="view-toggle" role="group" aria-label="Layout toggle">
                    <button
                      type="button"
                      className={layout === "grid" ? "is-active" : ""}
                      onClick={() => setLayout("grid")}
                      aria-label="Grid view"
                    >
                      <IconGrid size={16} />
                    </button>
                    <button
                      type="button"
                      className={layout === "list" ? "is-active" : ""}
                      onClick={() => setLayout("list")}
                      aria-label="List view"
                    >
                      <IconList size={16} />
                    </button>
                  </div>

                  <select
                    className="select-control"
                    aria-label="Sort products"
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value);
                      setPage(1);
                      triggerShimmer();
                    }}
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="name">Name: A–Z</option>
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="active-chips">
                  {initialQuery && (
                    <span className="active-chip">
                      Search: {initialQuery}
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          const params = new URLSearchParams();
                          if (normalizedView !== "all") params.set("view", normalizedView);
                          if (initialCategory) params.set("category", initialCategory);
                          const qs = params.toString();
                          router.push(qs ? `/shop?${qs}` : "/shop");
                        }}
                      >
                        <IconX size={13} />
                      </button>
                    </span>
                  )}
                  {activeCategoryObj && (
                    <span className="active-chip">
                      {activeCategoryObj.name}
                      <button
                        type="button"
                        aria-label="Remove category filter"
                        onClick={() => updateCategory("")}
                      >
                        <IconX size={13} />
                      </button>
                    </span>
                  )}
                  {price !== "all" && (
                    <span className="active-chip">
                      {PRICE_RANGES.find((r) => r.id === price)?.label}
                      <button
                        type="button"
                        aria-label="Remove price filter"
                        onClick={() => {
                          setPrice("all");
                          triggerShimmer();
                        }}
                      >
                        <IconX size={13} />
                      </button>
                    </span>
                  )}
                  {color !== "all" && (
                    <span className="active-chip" style={{ textTransform: "capitalize" }}>
                      {color}
                      <button
                        type="button"
                        aria-label="Remove color filter"
                        onClick={() => {
                          setColor("all");
                          triggerShimmer();
                        }}
                      >
                        <IconX size={13} />
                      </button>
                    </span>
                  )}
                  {sizes.map((sz) => (
                    <span className="active-chip" key={sz}>
                      Size: {sz}
                      <button
                        type="button"
                        aria-label={`Remove size ${sz}`}
                        onClick={() => toggleSize(sz)}
                      >
                        <IconX size={13} />
                      </button>
                    </span>
                  ))}
                  <button type="button" className="filter-clear-btn" onClick={resetAllFilters}>
                    Reset all
                  </button>
                </div>
              )}

              {isTransitioning ? (
                <div className={`product-grid ${layout === "list" ? "is-list" : "is-shop"}`}>
                  {Array.from({ length: Math.min(PAGE_SIZE, paginatedProducts.length || 3) }).map((_, idx) => (
                    <ProductCardSkeleton key={idx} />
                  ))}
                </div>
              ) : paginatedProducts.length === 0 ? (
                <EmptyState
                  icon={
                    normalizedView === "favorites" ? <IconHeart size={24} /> : <IconSliders size={24} />
                  }
                  title={
                    normalizedView === "favorites"
                      ? "Your wishlist is empty"
                      : "No matching products found"
                  }
                  description={
                    normalizedView === "favorites"
                      ? "Save products you love by clicking the heart icon while browsing."
                      : "Try loosening one of your filters or exploring a different category."
                  }
                  actionLabel={hasActiveFilters ? "Clear Filters" : "Browse All Products"}
                  onAction={hasActiveFilters ? resetAllFilters : undefined}
                  actionHref={hasActiveFilters ? undefined : "/shop"}
                />
              ) : (
                <>
                  <div className={`product-grid ${layout === "list" ? "is-list" : "is-shop"}`}>
                    {paginatedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} view={layout} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav className="pagination" aria-label="Catalog pagination">
                      <button
                        type="button"
                        className="page-btn"
                        disabled={safePage === 1}
                        onClick={() => goToPage(Math.max(1, safePage - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`page-btn ${safePage === num ? "is-active" : ""}`}
                          aria-current={safePage === num ? "page" : undefined}
                          onClick={() => goToPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="page-btn"
                        disabled={safePage === totalPages}
                        onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )}
            </main>
          </div>
        )}
      </div>
    </>
  );
}
