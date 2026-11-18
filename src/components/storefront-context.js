"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CURRENCIES, DELIVERY_METHODS, formatMoney } from "../lib/catalog";
import {
  SEED_BRANDS,
  SEED_ORDERS,
  SEED_SETTINGS,
  SEED_USERS,
  createSeedCategories,
  createSeedCoupons,
  createSeedProducts,
  createSeedReviews,
} from "../lib/seed-data";

const StoreContext = createContext(null);

function makeItemKey(id, size, color) {
  return `${id}::${size || ""}::${color || ""}`;
}

function makeId(prefix) {
  const bytes = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return `${prefix}-${(bytes[0] % 900000) + 100000}`;
  }
  return `${prefix}-${String(Date.now()).slice(-6)}`;
}

function safeRead(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }) {
  // Live admin-controlled storefront data
  const [products, setProducts] = useState(() => createSeedProducts());
  const [categories, setCategories] = useState(() => createSeedCategories());
  const [brands, setBrands] = useState(() => SEED_BRANDS.map((b) => ({ ...b })));
  const [coupons, setCoupons] = useState(() => createSeedCoupons());
  const [reviews, setReviews] = useState(() => createSeedReviews());
  const [storeSettings, setStoreSettings] = useState(() => ({ ...SEED_SETTINGS }));

  // Users & auth state
  const [users, setUsers] = useState(() => SEED_USERS.map((u) => ({ ...u, addresses: [...u.addresses], preferences: { ...u.preferences } })));
  const [currentUserId, setCurrentUserId] = useState(null);

  // Shopping state
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [compared, setCompared] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [orders, setOrders] = useState([]);
  const [currency, setCurrency] = useState("BDT");
  const [couponCode, setCouponCode] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("standard");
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
        const savedRecent = window.localStorage.getItem("kino-recent");
        const savedOrders = window.localStorage.getItem("kino-orders");
        const savedCurrency = window.localStorage.getItem("kino-currency");
        const savedCoupon = window.localStorage.getItem("kino-coupon");

        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            setCart(
              parsed
                .filter((entry) => entry && getProductById(entry.id))
                .map((entry) => {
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
          if (Array.isArray(parsed)) {
            setFavorites(parsed.map(Number).filter((id) => Boolean(getProductById(id))));
          }
        }
        if (savedCompared) {
          const parsed = JSON.parse(savedCompared);
          if (Array.isArray(parsed)) {
            setCompared(parsed.map(Number).filter((id) => Boolean(getProductById(id))));
          }
        }
        if (savedRecent) {
          const parsed = JSON.parse(savedRecent);
          if (Array.isArray(parsed)) {
            setRecentlyViewed(parsed.map(Number).filter((id) => Boolean(getProductById(id))));
          }
        }
        if (savedOrders) {
          const parsed = JSON.parse(savedOrders);
          if (Array.isArray(parsed)) setOrders(parsed.slice(0, 10));
        }
        if (savedCurrency && CURRENCIES[savedCurrency]) {
          setCurrency(savedCurrency);
        }
        if (savedCoupon && COUPONS[savedCoupon]) {
          setCouponCode(savedCoupon);
        }
      } catch {
        // Ignore corrupted localStorage values gracefully
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-cart", JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-favorites", JSON.stringify(favorites));
  }, [favorites, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-compared", JSON.stringify(compared));
  }, [compared, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-orders", JSON.stringify(orders));
  }, [orders, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("kino-currency", currency);
  }, [currency, ready]);

  useEffect(() => {
    if (!ready) return;
    if (couponCode) {
      window.localStorage.setItem("kino-coupon", couponCode);
    } else {
      window.localStorage.removeItem("kino-coupon");
    }
  }, [couponCode, ready]);

  const addToCart = useCallback(
    (id, quantity = 1, options = {}) => {
      const product = getProductById(id);
      if (!product) return;
      const size = options.size || product.sizes[0] || "";
      const color = options.color || product.colors[0] || "";
      const key = makeItemKey(product.id, size, color);
      const qty = Math.max(1, Number(quantity) || 1);
      let capped = false;

      setCart((current) => {
        const existing = current.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          if (nextQty === existing.quantity && existing.quantity >= product.stock) {
            capped = true;
          }
          return current.map((item) =>
            item.key === key ? { ...item, quantity: nextQty } : item
          );
        }
        return [
          ...current,
          { key, id: product.id, size, color, quantity: Math.min(product.stock, qty) },
        ];
      });

      if (!options.silent) {
        if (capped) {
          pushToast(`Only ${product.stock} in stock for ${product.name}`, "error");
        } else {
          pushToast(`Added ${product.name} to cart`, "success");
        }
      }
    },
    [pushToast]
  );

  const addBundleToCart = useCallback(
    (productIds, label = "bundle") => {
      let added = 0;
      productIds.forEach((id) => {
        const product = getProductById(id);
        if (product) {
          addToCart(product.id, 1, { silent: true });
          added += 1;
        }
      });
      if (added > 0) {
        pushToast(`Added ${label} (${added} items) to cart`, "success");
      }
    },
    [addToCart, pushToast]
  );

  const setQuantity = useCallback(
    (key, quantity) => {
      setCart((current) =>
        current.map((item) => {
          if (item.key !== key) return item;
          const product = getProductById(item.id);
          const maxStock = product ? product.stock : 99;
          const clamped = Math.min(maxStock, Math.max(1, Number(quantity) || 1));
          if (quantity > maxStock) {
            pushToast(`Maximum stock reached (${maxStock} available)`, "error");
          }
          return { ...item, quantity: clamped };
        })
      );
    },
    [pushToast]
  );

  const removeFromCart = useCallback(
    (key) => {
      setCart((current) => current.filter((item) => item.key !== key));
      pushToast("Removed item from cart");
    },
    [pushToast]
  );

  const saveForLater = useCallback(
    (key) => {
      const target = cart.find((item) => item.key === key);
      if (!target) return;
      const product = getProductById(target.id);
      setCart((current) => current.filter((item) => item.key !== key));
      setFavorites((current) =>
        current.includes(target.id) ? current : [...current, target.id]
      );
      pushToast(`Saved ${product?.name || "item"} to wishlist`, "success");
    },
    [cart, pushToast]
  );

  const clearCart = useCallback(
    (silent = false) => {
      setCart([]);
      setCouponCode("");
      if (!silent) pushToast("Shopping cart cleared");
    },
    [pushToast]
  );

  const toggleFavorite = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = getProductById(numericId);
      setFavorites((current) => {
        const exists = current.includes(numericId);
        pushToast(
          exists
            ? `Removed ${product?.name || "item"} from wishlist`
            : `Saved ${product?.name || "item"} to wishlist`,
          exists ? "default" : "success"
        );
        return exists ? current.filter((entry) => entry !== numericId) : [...current, numericId];
      });
    },
    [pushToast]
  );

  const moveFavoriteToCart = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = getProductById(numericId);
      if (!product) return;
      addToCart(numericId, 1, { silent: true });
      setFavorites((current) => current.filter((entry) => entry !== numericId));
      pushToast(`Moved ${product.name} to cart`, "success");
    },
    [addToCart, pushToast]
  );

  const addAllFavoritesToCart = useCallback(() => {
    if (favorites.length === 0) return;
    const count = favorites.length;
    favorites.forEach((id) => addToCart(id, 1, { silent: true }));
    pushToast(`Added ${count} wishlist ${count === 1 ? "item" : "items"} to cart`, "success");
  }, [favorites, addToCart, pushToast]);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    pushToast("Wishlist cleared");
  }, [pushToast]);

  const toggleCompare = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = getProductById(numericId);
      setCompared((current) => {
        const exists = current.includes(numericId);
        if (exists) {
          pushToast(`Removed ${product?.name || "item"} from compare`);
          return current.filter((entry) => entry !== numericId);
        }
        if (current.length >= 4) {
          pushToast("You can compare up to 4 items at once", "error");
          return current;
        }
        pushToast(`Added ${product?.name || "item"} to compare`, "success");
        return [...current, numericId];
      });
    },
    [pushToast]
  );

  const clearCompare = useCallback(() => {
    setCompared([]);
    pushToast("Cleared comparison list");
  }, [pushToast]);

  const trackViewed = useCallback((id) => {
    const numericId = Number(id);
    if (!getProductById(numericId)) return;
    setRecentlyViewed((current) => {
      if (current[0] === numericId) return current;
      return [numericId, ...current.filter((entry) => entry !== numericId)].slice(0, 6);
    });
  }, []);

  const recordOrder = useCallback((order) => {
    setOrders((current) => [order, ...current].slice(0, 10));
  }, []);

  const applyCoupon = useCallback(
    (rawCode) => {
      const normalized = String(rawCode || "").trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Enter a promo code to apply." };
      }
      const match = COUPONS[normalized];
      if (!match) {
        return { ok: false, message: `"${normalized}" is not a valid promo code.` };
      }
      setCouponCode(match.code);
      pushToast(`Applied ${match.code}: ${match.label}`, "success");
      return { ok: true, message: `${match.code} applied — ${match.label}.` };
    },
    [pushToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode("");
    pushToast("Promo code removed");
  }, [pushToast]);

  const money = useCallback((usd) => formatMoney(usd, currency), [currency]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const product = getProductById(item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    const coupon = couponCode ? COUPONS[couponCode] || null : null;
    const discount =
      coupon && coupon.type === "percent" ? (subtotal * coupon.value) / 100 : 0;

    const method =
      DELIVERY_METHODS.find((entry) => entry.id === deliveryMethod) || DELIVERY_METHODS[0];
    const freeStandardEligible =
      subtotal >= STORE_INFO.freeShippingThreshold ||
      (coupon && coupon.type === "shipping");
    const shipping =
      subtotal === 0
        ? 0
        : method.freeEligible && freeStandardEligible
        ? 0
        : method.cost;

    const taxable = Math.max(0, subtotal - discount);
    const tax = subtotal === 0 ? 0 : taxable * STORE_INFO.taxRate;
    const total = Math.max(0, taxable + shipping + tax);
    const remainingForFreeShipping = Math.max(
      0,
      STORE_INFO.freeShippingThreshold - subtotal
    );
    return {
      subtotal,
      discount,
      shipping,
      tax,
      total,
      coupon,
      delivery: method,
      remainingForFreeShipping,
    };
  }, [cart, couponCode, deliveryMethod]);

  const value = useMemo(
    () => ({
      cart,
      favorites,
      compared,
      recentlyViewed,
      orders,
      currency,
      setCurrency,
      couponCode,
      deliveryMethod,
      setDeliveryMethod,
      toasts,
      totals,
      ready,
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      favoriteCount: favorites.length,
      compareCount: compared.length,
      money,
      addToCart,
      addBundleToCart,
      setQuantity,
      removeFromCart,
      saveForLater,
      clearCart,
      toggleFavorite,
      moveFavoriteToCart,
      addAllFavoritesToCart,
      clearFavorites,
      toggleCompare,
      clearCompare,
      trackViewed,
      recordOrder,
      applyCoupon,
      removeCoupon,
      pushToast,
    }),
    [
      cart,
      favorites,
      compared,
      recentlyViewed,
      orders,
      currency,
      couponCode,
      deliveryMethod,
      toasts,
      totals,
      ready,
      money,
      addToCart,
      addBundleToCart,
      setQuantity,
      removeFromCart,
      saveForLater,
      clearCart,
      toggleFavorite,
      moveFavoriteToCart,
      addAllFavoritesToCart,
      clearFavorites,
      toggleCompare,
      clearCompare,
      trackViewed,
      recordOrder,
      applyCoupon,
      removeCoupon,
      pushToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("Storefront components must be used inside StoreProvider.");
  }
  return value;
}
