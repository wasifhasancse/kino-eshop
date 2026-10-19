"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES, CURRENCIES, STORE_INFO } from "../lib/catalog";
import { IconCart, IconCheck, IconChevronDown, IconCompare, IconHeart, IconMenu, IconPhone, IconSearch, IconSparkles, IconX } from "./icons";
import { useStore } from "./storefront-context";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Cart", href: "/cart" },
  { label: "Checkout", href: "/checkout" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, favoriteCount, compareCount, currency, setCurrency, money } = useStore();
  const [searchText, setSearchText] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const catRef = useRef(null);
  const currRef = useRef(null);

  useEffect(() => {
    function onOutside(e) {
      if (catRef.current && !catRef.current.contains(e.target)) setCategoriesOpen(false);
      if (currRef.current && !currRef.current.contains(e.target)) setCurrencyOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = searchText.trim();
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="site-header is-home">
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <div className="announcement-copy">
            <IconSparkles size={14} />
            <span>Free shipping over <strong>{money(STORE_INFO.freeShippingThreshold)}</strong> · Use <strong>KINO20</strong> for 20% off</span>
          </div>
          <div className="announcement-controls">
            <nav className="announcement-links">
              <Link href="/contact">Help &amp; FAQs</Link>
              <Link href="/shop?view=favorites">Wishlist</Link>
            </nav>
            <div className="currency-wrap" ref={currRef}>
              <button type="button" className="currency-trigger" onClick={() => setCurrencyOpen((o) => !o)}>
                <span>{currency}</span><IconChevronDown size={13} />
              </button>
              {currencyOpen && (
                <div className="dropdown-panel" role="menu">
                  {Object.keys(CURRENCIES).map((code) => (
                    <button key={code} type="button" className={`dropdown-item ${currency === code ? "is-active" : ""}`} onClick={() => { setCurrency(code); setCurrencyOpen(false); }}>
                      <span>{code} ({CURRENCIES[code].symbol})</span>{currency === code && <IconCheck size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="header-main">
          <Link href="/" className="brand-mark"><span className="brand-tile">K</span><span className="brand-text"><span className="brand-name">{STORE_INFO.name}</span><span className="brand-sub">Essentials</span></span></Link>
          <form className="header-search is-desktop" onSubmit={handleSearch} role="search">
            <input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search cameras, apparel, lamps, skincare..." />
            <button type="submit" aria-label="Submit search"><IconSearch size={17} /></button>
          </form>
          <div className="header-actions">
            <Link href="/shop?view=compare" className="icon-btn"><IconCompare size={18} />{compareCount > 0 && <span className="icon-btn-badge">{compareCount}</span>}</Link>
            <Link href="/shop?view=favorites" className="icon-btn"><IconHeart size={18} filled={favoriteCount > 0} />{favoriteCount > 0 && <span className="icon-btn-badge">{favoriteCount}</span>}</Link>
            <Link href="/cart" className="icon-btn icon-btn-dark"><IconCart size={18} />{itemCount > 0 && <span className="icon-btn-badge">{itemCount}</span>}</Link>
            <button type="button" className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen((o) => !o)}>{mobileOpen ? <IconX size={19} /> : <IconMenu size={19} />}</button>
          </div>
        </div>
        <div className="mobile-search-row">
          <form className="header-search" onSubmit={handleSearch}><input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search products..." /><button type="submit"><IconSearch size={17} /></button></form>
        </div>
      </div>
      <div className="header-nav-bar">
        <div className="container header-nav-inner">
          <div className="nav-group">
            <div className="categories-wrap" ref={catRef}>
              <button type="button" className="categories-btn" onClick={() => setCategoriesOpen((o) => !o)}>
                <IconMenu size={16} /><span>All Categories</span><IconChevronDown size={14} />
              </button>
              {categoriesOpen && (
                <nav className="categories-panel">{CATEGORIES.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={() => setCategoriesOpen(false)}><span>{c.name}</span><small>{c.count}</small></Link>)}</nav>
              )}
            </div>
            <nav className="nav-group">{NAV_LINKS.map((l) => <Link key={l.href} href={l.href} className={`nav-link ${isActive(l.href) ? "is-active" : ""}`}>{l.label}</Link>)}</nav>
          </div>
          <a href={`tel:${STORE_INFO.phone.replace(/[^+\d]/g, "")}`} className="nav-support"><IconPhone size={15} /><span>Support: <strong>{STORE_INFO.phone}</strong></span></a>
        </div>
      </div>
      <div className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`}>
        <nav className="mobile-drawer-links">{NAV_LINKS.map((l) => <Link key={l.href} href={l.href} className={isActive(l.href) ? "is-active" : ""} onClick={() => setMobileOpen(false)}>{l.label}</Link>)}</nav>
        <div className="mobile-drawer-cats">{CATEGORIES.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`} className="view-tab" onClick={() => setMobileOpen(false)}>{c.name}</Link>)}</div>
      </div>
    </header>
  );
}
