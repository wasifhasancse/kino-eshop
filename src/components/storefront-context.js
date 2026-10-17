"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CURRENCIES, formatMoney, getProductById } from "../lib/catalog";

const StoreContext = createContext(null);

function makeItemKey(id, size, color) {
  return `${id}::${size || ""}::${color || ""}`;
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [compared, setCompared] = useState([]);
  const [currency, setCurrency] = useState("USD");
  const [toasts, setToasts] = useState([]);
  const [ready, setReady] = useState(false);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((message, tone = "default") => {
    const id = ++toastIdRef.current;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedCart = window.localStorage.getItem("kino-cart");
        const savedFavorites = window.localStorage.getItem("kino-favorites");
        const savedCompared = window.localStorage.getItem("kino-compared");
        const savedCurrency = window.localStorage.getItem("kino-currency");
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            setCart(
              parsed.filter((entry) => entry && getProductById(entry.id)).map((entry) => {
                const product = getProductById(entry.id);
                const size = entry.size || product.sizes[0] || "";
                const color = entry.color || product.colors[0] || "";
                return {
                  key: entry.key || makeItemKey(entry.id, size, color),
                  id: Number(entry.id),
                  size,
                  color,
                  quantity: Math.min(product.stock, Math.max(1, Number(entry.quantity) || 1)),
                };
              })
            );
          }
        }
        if (savedFavorites) {
          const parsed = JSON.parse(savedFavorites);
          if (Array.isArray(parsed)) setFavorites(parsed.map(Number).filter((id) => Boolean(getProductById(id))));
        }
        if (savedCompared) {
          const parsed = JSON.parse(savedCompared);
          if (Array.isArray(parsed)) setCompared(parsed.map(Number).filter((id) => Boolean(getProductById(id))));
        }
        if (savedCurrency && CURRENCIES[savedCurrency]) setCurrency(savedCurrency);
      } catch {
        // Ignore corrupted storage
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => { if (ready) window.localStorage.setItem("kino-cart", JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-favorites", JSON.stringify(favorites)); }, [favorites, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-compared", JSON.stringify(compared)); }, [compared, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-currency", currency); }, [currency, ready]);

  const money = useCallback((usd) => formatMoney(usd, currency), [currency]);

  const value = useMemo(
    () => ({ cart, favorites, compared, currency, setCurrency, toasts, ready, money, pushToast }),
    [cart, favorites, compared, currency, toasts, ready, money, pushToast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Storefront components must be used inside StoreProvider.");
  return value;
}
