"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { CURRENCIES, formatMoney } from "../lib/catalog";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [compared, setCompared] = useState([]);
  const [currency, setCurrency] = useState("USD");
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((message, tone = "default") => {
    const id = ++toastIdRef.current;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const money = useCallback((usd) => formatMoney(usd, currency), [currency]);

  const value = useMemo(
    () => ({ cart, favorites, compared, currency, setCurrency, toasts, money, pushToast }),
    [cart, favorites, compared, currency, toasts, money, pushToast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Storefront components must be used inside StoreProvider.");
  return value;
}
