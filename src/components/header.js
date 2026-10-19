"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CURRENCIES, STORE_INFO } from "../lib/catalog";
import { IconCart, IconCheck, IconChevronDown, IconCompare, IconHeart, IconSearch, IconSparkles } from "./icons";
import { useStore } from "./storefront-context";

export function Header() {
  const router = useRouter();
  const { itemCount, favoriteCount, compareCount, currency, setCurrency, money } = useStore();
  const [searchText, setSearchText] = useState("");
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const currRef = useRef(null);

  useEffect(() => {
    function onOutside(e) {
      if (currRef.current && !currRef.current.contains(e.target)) setCurrencyOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = searchText.trim();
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
            <div className="currency-wrap" ref={currRef}>
              <button type="button" className="currency-trigger" onClick={() => setCurrencyOpen((o) => !o)}>
                <span>{currency}</span>
                <IconChevronDown size={13} />
              </button>
              {currencyOpen && (
                <div className="dropdown-panel" role="menu">
                  {Object.keys(CURRENCIES).map((code) => (
                    <button key={code} type="button" className={`dropdown-item ${currency === code ? "is-active" : ""}`} onClick={() => { setCurrency(code); setCurrencyOpen(false); }}>
                      <span>{code} ({CURRENCIES[code].symbol})</span>
                      {currency === code && <IconCheck size={14} />}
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
          <Link href="/" className="brand-mark">
            <span className="brand-tile">K</span>
            <span className="brand-text"><span className="brand-name">{STORE_INFO.name}</span><span className="brand-sub">Essentials</span></span>
          </Link>
          <form className="header-search is-desktop" onSubmit={handleSearch} role="search">
            <input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search cameras, apparel, lamps, skincare..." />
            <button type="submit" aria-label="Submit search"><IconSearch size={17} /></button>
          </form>
          <div className="header-actions">
            <Link href="/shop?view=compare" className="icon-btn"><IconCompare size={18} />{compareCount > 0 && <span className="icon-btn-badge">{compareCount}</span>}</Link>
            <Link href="/shop?view=favorites" className="icon-btn"><IconHeart size={18} filled={favoriteCount > 0} />{favoriteCount > 0 && <span className="icon-btn-badge">{favoriteCount}</span>}</Link>
            <Link href="/cart" className="icon-btn icon-btn-dark"><IconCart size={18} />{itemCount > 0 && <span className="icon-btn-badge">{itemCount}</span>}</Link>
          </div>
        </div>
      </div>
    </header>
  );
}
