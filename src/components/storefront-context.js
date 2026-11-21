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
  const [orders, setOrders] = useState(() => SEED_ORDERS.map((o) => ({ ...o, lineItems: [...o.lineItems] })));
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

  // Hydrate persisted state cleanly on client
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const savedProducts = safeRead("kino-products-v2");
      const savedCategories = safeRead("kino-categories-v2");
      const savedBrands = safeRead("kino-brands-v2");
      const savedCoupons = safeRead("kino-coupons-v2");
      const savedReviews = safeRead("kino-reviews-v2");
      const savedSettings = safeRead("kino-settings-v2");
      const savedUsers = safeRead("kino-users-v2");
      const savedOrders = safeRead("kino-orders-v2");
      const savedSession = window.localStorage.getItem("kino-session-user");
      const savedCart = safeRead("kino-cart");
      const savedFavorites = safeRead("kino-favorites");
      const savedCompared = safeRead("kino-compared");
      const savedRecent = safeRead("kino-recent");
      const savedCurrency = window.localStorage.getItem("kino-currency");
      const savedCoupon = window.localStorage.getItem("kino-coupon");

      const activeProducts = Array.isArray(savedProducts) && savedProducts.length > 0 ? savedProducts : createSeedProducts();
      if (Array.isArray(savedProducts) && savedProducts.length > 0) setProducts(savedProducts);
      if (Array.isArray(savedCategories) && savedCategories.length > 0) setCategories(savedCategories);
      if (Array.isArray(savedBrands) && savedBrands.length > 0) setBrands(savedBrands);
      if (Array.isArray(savedCoupons)) setCoupons(savedCoupons);
      if (Array.isArray(savedReviews)) setReviews(savedReviews);
      if (savedSettings && typeof savedSettings === "object") setStoreSettings((prev) => ({ ...prev, ...savedSettings }));
      if (Array.isArray(savedUsers) && savedUsers.length > 0) setUsers(savedUsers);
      if (Array.isArray(savedOrders)) setOrders(savedOrders);

      if (savedSession) {
        const userPool = Array.isArray(savedUsers) && savedUsers.length > 0 ? savedUsers : SEED_USERS;
        if (userPool.some((u) => u.id === savedSession)) {
          setCurrentUserId(savedSession);
        }
      }

      const findProd = (id) => activeProducts.find((p) => p.id === Number(id));
      if (Array.isArray(savedCart)) {
        setCart(
          savedCart
            .filter((entry) => entry && findProd(entry.id))
            .map((entry) => {
              const product = findProd(entry.id);
              const size = entry.size || product.sizes?.[0] || "";
              const color = entry.color || product.colors?.[0] || "";
              return {
                key: entry.key || makeItemKey(entry.id, size, color),
                id: Number(entry.id),
                size,
                color,
                quantity: Math.min(product.stock || 99, Math.max(1, Number(entry.quantity) || 1)),
              };
            })
        );
      }
      if (Array.isArray(savedFavorites)) {
        setFavorites(savedFavorites.map(Number).filter((id) => Boolean(findProd(id))));
      }
      if (Array.isArray(savedCompared)) {
        setCompared(savedCompared.map(Number).filter((id) => Boolean(findProd(id))));
      }
      if (Array.isArray(savedRecent)) {
        setRecentlyViewed(savedRecent.map(Number).filter((id) => Boolean(findProd(id))));
      }
      if (savedCurrency && CURRENCIES[savedCurrency]) setCurrency(savedCurrency);
      if (savedCoupon) setCouponCode(savedCoupon);

      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Persist changes
  useEffect(() => { if (ready) window.localStorage.setItem("kino-products-v2", JSON.stringify(products)); }, [products, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-categories-v2", JSON.stringify(categories)); }, [categories, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-brands-v2", JSON.stringify(brands)); }, [brands, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-coupons-v2", JSON.stringify(coupons)); }, [coupons, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-reviews-v2", JSON.stringify(reviews)); }, [reviews, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-settings-v2", JSON.stringify(storeSettings)); }, [storeSettings, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-users-v2", JSON.stringify(users)); }, [users, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-orders-v2", JSON.stringify(orders)); }, [orders, ready]);
  useEffect(() => {
    if (!ready) return;
    if (currentUserId) window.localStorage.setItem("kino-session-user", currentUserId);
    else window.localStorage.removeItem("kino-session-user");
  }, [currentUserId, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-cart", JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-favorites", JSON.stringify(favorites)); }, [favorites, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-compared", JSON.stringify(compared)); }, [compared, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-recent", JSON.stringify(recentlyViewed)); }, [recentlyViewed, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-currency", currency); }, [currency, ready]);
  useEffect(() => {
    if (!ready) return;
    if (couponCode) window.localStorage.setItem("kino-coupon", couponCode);
    else window.localStorage.removeItem("kino-coupon");
  }, [couponCode, ready]);

  // Derived lookups
  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );
  const isAdmin = currentUser?.role === "admin";

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== "Draft"),
    [products]
  );

  const findProduct = useCallback(
    (id) => products.find((item) => item.id === Number(id)) || null,
    [products]
  );

  const getRelated = useCallback(
    (productId, count = 4) => {
      const current = products.find((item) => item.id === Number(productId));
      const others = products.filter((item) => item.id !== Number(productId) && item.status !== "Draft");
      if (!current) return others.slice(0, count);
      const sameCategory = others.filter((item) => item.category === current.category);
      const rest = others.filter((item) => item.category !== current.category);
      return [...sameCategory, ...rest].slice(0, count);
    },
    [products]
  );

  const getApprovedReviews = useCallback(
    (productId) => reviews.filter((r) => Number(r.productId) === Number(productId) && r.status === "Approved"),
    [reviews]
  );

  // ---------- Auth & Profile Actions ----------
  const login = useCallback(
    (email, password) => {
      const normalized = String(email || "").trim().toLowerCase();
      const match = users.find((u) => u.email.toLowerCase() === normalized);
      if (!match) return { ok: false, message: "No account found with that email address." };
      if (match.password !== password) return { ok: false, message: "Incorrect password. Please try again." };
      if (match.status === "Suspended") return { ok: false, message: "This account is currently suspended." };
      setCurrentUserId(match.id);
      pushToast(`Welcome back, ${match.name.split(" ")[0]}!`, "success");
      return { ok: true, user: match };
    },
    [users, pushToast]
  );

  const register = useCallback(
    ({ name, email, password, phone = "" }) => {
      const normalized = String(email || "").trim().toLowerCase();
      if (!name?.trim() || !normalized || !password) {
        return { ok: false, message: "Please complete all required fields." };
      }
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, message: "An account with this email already exists." };
      }
      const newUser = {
        id: makeId("u"),
        name: name.trim(),
        email: normalized,
        password,
        role: "user",
        status: "Active",
        phone: phone.trim(),
        dob: "",
        tier: "Member",
        joinedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        bio: "",
        preferences: { newsletter: true, smsTracking: true, priceDropAlerts: false },
        addresses: [],
      };
      setUsers((curr) => [...curr, newUser]);
      setCurrentUserId(newUser.id);
      pushToast(`Account created! Welcome, ${newUser.name.split(" ")[0]}.`, "success");
      return { ok: true, user: newUser };
    },
    [users, pushToast]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    pushToast("Signed out successfully");
  }, [pushToast]);

  const updateProfile = useCallback(
    (patch) => {
      if (!currentUserId) return;
      setUsers((curr) =>
        curr.map((u) =>
          u.id === currentUserId
            ? {
                ...u,
                ...patch,
                preferences: patch.preferences
                  ? { ...u.preferences, ...patch.preferences }
                  : u.preferences,
              }
            : u
        )
      );
      pushToast("Profile updated", "success");
    },
    [currentUserId, pushToast]
  );

  const changePassword = useCallback(
    (currentPwd, nextPwd) => {
      if (!currentUser) return { ok: false, message: "Please sign in first." };
      if (currentUser.password !== currentPwd) return { ok: false, message: "Current password is incorrect." };
      if (String(nextPwd || "").length < 6) return { ok: false, message: "New password must be at least 6 characters." };
      setUsers((curr) => curr.map((u) => (u.id === currentUser.id ? { ...u, password: nextPwd } : u)));
      pushToast("Password updated successfully", "success");
      return { ok: true, message: "Password changed successfully." };
    },
    [currentUser, pushToast]
  );

  const addAddress = useCallback(
    (address) => {
      if (!currentUserId) return;
      const newAddr = { ...address, id: makeId("addr") };
      setUsers((curr) =>
        curr.map((u) => {
          if (u.id !== currentUserId) return u;
          const makeDefault = newAddr.isDefault || u.addresses.length === 0;
          const existing = makeDefault ? u.addresses.map((a) => ({ ...a, isDefault: false })) : u.addresses;
          return { ...u, addresses: [...existing, { ...newAddr, isDefault: makeDefault }] };
        })
      );
      pushToast("Delivery address saved", "success");
    },
    [currentUserId, pushToast]
  );

  const updateAddress = useCallback(
    (addressId, patch) => {
      if (!currentUserId) return;
      setUsers((curr) =>
        curr.map((u) => {
          if (u.id !== currentUserId) return u;
          return {
            ...u,
            addresses: u.addresses.map((a) => {
              if (a.id === addressId) return { ...a, ...patch };
              return patch.isDefault ? { ...a, isDefault: false } : a;
            }),
          };
        })
      );
      pushToast("Address updated", "success");
    },
    [currentUserId, pushToast]
  );

  const deleteAddress = useCallback(
    (addressId) => {
      if (!currentUserId) return;
      setUsers((curr) =>
        curr.map((u) => {
          if (u.id !== currentUserId) return u;
          const remaining = u.addresses.filter((a) => a.id !== addressId);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true };
          }
          return { ...u, addresses: remaining };
        })
      );
      pushToast("Address removed");
    },
    [currentUserId, pushToast]
  );

  const setDefaultAddress = useCallback(
    (addressId) => {
      if (!currentUserId) return;
      setUsers((curr) =>
        curr.map((u) =>
          u.id === currentUserId
            ? { ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === addressId })) }
            : u
        )
      );
      pushToast("Default delivery address updated", "success");
    },
    [currentUserId, pushToast]
  );

  // ---------- Reviews Actions ----------
  const addReview = useCallback(
    ({ productId, author, rating, text }) => {
      const prod = findProduct(productId);
      const entry = {
        id: makeId("rev"),
        productId: Number(productId),
        productName: prod?.name || "Product",
        userId: currentUser?.id || "guest",
        author: author?.trim() || currentUser?.name || "Customer",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        text: String(text || "").trim(),
        status: "Approved",
      };
      setReviews((curr) => [entry, ...curr]);
      pushToast("Thanks for your review!", "success");
      return entry;
    },
    [findProduct, currentUser, pushToast]
  );

  const updateReview = useCallback(
    (reviewId, patch) => {
      setReviews((curr) => curr.map((r) => (r.id === reviewId ? { ...r, ...patch } : r)));
      pushToast("Review updated", "success");
    },
    [pushToast]
  );

  const deleteReview = useCallback(
    (reviewId) => {
      setReviews((curr) => curr.filter((r) => r.id !== reviewId));
      pushToast("Review deleted");
    },
    [pushToast]
  );

  const setReviewStatus = useCallback(
    (reviewId, status) => {
      setReviews((curr) => curr.map((r) => (r.id === reviewId ? { ...r, status } : r)));
      pushToast(`Review marked ${status}`, "success");
    },
    [pushToast]
  );

  // ---------- Shopping Actions ----------
  const addToCart = useCallback(
    (id, quantity = 1, options = {}) => {
      const product = findProduct(id);
      if (!product) return;
      const size = options.size || product.sizes?.[0] || "";
      const color = options.color || product.colors?.[0] || "";
      const key = makeItemKey(product.id, size, color);
      const qty = Math.max(1, Number(quantity) || 1);
      let capped = false;

      setCart((current) => {
        const existing = current.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(product.stock || 99, existing.quantity + qty);
          if (nextQty === existing.quantity && existing.quantity >= (product.stock || 99)) {
            capped = true;
          }
          return current.map((item) => (item.key === key ? { ...item, quantity: nextQty } : item));
        }
        return [...current, { key, id: product.id, size, color, quantity: Math.min(product.stock || 99, qty) }];
      });

      if (!options.silent) {
        if (capped) pushToast(`Only ${product.stock} in stock for ${product.name}`, "error");
        else pushToast(`Added ${product.name} to cart`, "success");
      }
    },
    [findProduct, pushToast]
  );

  const addBundleToCart = useCallback(
    (productIds, label = "bundle") => {
      let added = 0;
      productIds.forEach((id) => {
        if (findProduct(id)) {
          addToCart(id, 1, { silent: true });
          added += 1;
        }
      });
      if (added > 0) pushToast(`Added ${label} (${added} items) to cart`, "success");
    },
    [findProduct, addToCart, pushToast]
  );

  const setQuantity = useCallback(
    (key, quantity) => {
      setCart((current) =>
        current.map((item) => {
          if (item.key !== key) return item;
          const product = findProduct(item.id);
          const maxStock = product ? product.stock : 99;
          const clamped = Math.min(maxStock, Math.max(1, Number(quantity) || 1));
          if (quantity > maxStock) pushToast(`Maximum stock reached (${maxStock} available)`, "error");
          return { ...item, quantity: clamped };
        })
      );
    },
    [findProduct, pushToast]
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
      const product = findProduct(target.id);
      setCart((current) => current.filter((item) => item.key !== key));
      setFavorites((current) => (current.includes(target.id) ? current : [...current, target.id]));
      pushToast(`Saved ${product?.name || "item"} to wishlist`, "success");
    },
    [cart, findProduct, pushToast]
  );

  const clearCart = useCallback(
    (silent = false) => {
      setCart([]);
      setCouponCode("");
      if (!silent) pushToast("Shopping bag cleared");
    },
    [pushToast]
  );

  const toggleFavorite = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
      setFavorites((current) => {
        const exists = current.includes(numericId);
        pushToast(
          exists ? `Removed ${product?.name || "item"} from wishlist` : `Saved ${product?.name || "item"} to wishlist`,
          exists ? "default" : "success"
        );
        return exists ? current.filter((entry) => entry !== numericId) : [...current, numericId];
      });
    },
    [findProduct, pushToast]
  );

  const moveFavoriteToCart = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
      if (!product) return;
      addToCart(numericId, 1, { silent: true });
      setFavorites((current) => current.filter((entry) => entry !== numericId));
      pushToast(`Moved ${product.name} to cart`, "success");
    },
    [findProduct, addToCart, pushToast]
  );

  const addAllFavoritesToCart = useCallback(() => {
    if (favorites.length === 0) return;
    favorites.forEach((id) => addToCart(id, 1, { silent: true }));
    pushToast(`Added ${favorites.length} wishlist item(s) to cart`, "success");
  }, [favorites, addToCart, pushToast]);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    pushToast("Wishlist cleared");
  }, [pushToast]);

  const toggleCompare = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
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
    [findProduct, pushToast]
  );

  const clearCompare = useCallback(() => {
    setCompared([]);
    pushToast("Cleared comparison list");
  }, [pushToast]);

  const trackViewed = useCallback(
    (id) => {
      const numericId = Number(id);
      if (!findProduct(numericId)) return;
      setRecentlyViewed((current) => {
        if (current[0] === numericId) return current;
        return [numericId, ...current.filter((entry) => entry !== numericId)].slice(0, 6);
      });
    },
    [findProduct]
  );

  const recordOrder = useCallback(
    (order) => {
      const enriched = {
        ...order,
        userId: currentUser?.id || order.userId || "guest",
        status: order.status || "Pending",
      };
      setOrders((current) => [enriched, ...current].slice(0, 50));
      if (enriched.couponCode) {
        setCoupons((curr) =>
          curr.map((c) =>
            c.code === enriched.couponCode ? { ...c, usageCount: (c.usageCount || 0) + 1 } : c
          )
        );
      }
    },
    [currentUser]
  );

  const reorderItems = useCallback(
    (order) => {
      let added = 0;
      (order?.lineItems || []).forEach((line) => {
        const prod = line.productId
          ? findProduct(line.productId)
          : products.find((p) => p.name === line.name);
        if (prod) {
          addToCart(prod.id, line.quantity || 1, { size: line.size, color: line.color, silent: true });
          added += 1;
        }
      });
      if (added > 0) pushToast(`Added ${added} item(s) from ${order.orderNumber} to bag`, "success");
    },
    [findProduct, products, addToCart, pushToast]
  );

  // ---------- Coupons ----------
  const applyCoupon = useCallback(
    (rawCode) => {
      const normalized = String(rawCode || "").trim().toUpperCase();
      if (!normalized) return { ok: false, message: "Enter a promo code to apply." };
      const match = coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
      if (!match) return { ok: false, message: `"${normalized}" is not an active promo code.` };
      setCouponCode(match.code);
      pushToast(`Applied ${match.code}: ${match.label}`, "success");
      return { ok: true, message: `${match.code} applied — ${match.label}.` };
    },
    [coupons, pushToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode("");
    pushToast("Promo code removed");
  }, [pushToast]);

  // ---------- Admin CRUD ----------
  const addProduct = useCallback(
    (payload) => {
      const nextId = products.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const catObj = categories.find((c) => c.slug === payload.category);
      const newProd = {
        id: nextId,
        slug: String(payload.name || `product-${nextId}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        sku: payload.sku || `KN-NEW-${String(nextId).padStart(2, "0")}`,
        image: payload.image || "product-1.jpg",
        gallery: [payload.image || "product-1.jpg", "product-2.jpg", "product-6.jpg"],
        name: payload.name,
        category: payload.category || categories[0]?.slug || "electronics",
        categoryLabel: catObj?.name || payload.categoryLabel || "General",
        brand: payload.brand || brands[0]?.slug || "kino-optical",
        badge: payload.badge || "",
        status: payload.status || "Active",
        price: Math.max(1, Number(payload.price) || 0),
        compareAt: Math.max(0, Number(payload.compareAt) || 0),
        color: String(payload.color || "black").toLowerCase(),
        colors: payload.colors?.length ? payload.colors : ["Black", "White"],
        sizes: payload.sizes?.length ? payload.sizes : ["Standard"],
        rating: 4.8,
        reviewCount: 1,
        stock: Math.max(0, Number(payload.stock) || 10),
        shortDescription: payload.shortDescription || "Curated addition to the KINO catalog.",
        description: [payload.shortDescription || "Thoughtfully crafted and inspected by KINO Studio."],
        specs: [
          ["SKU", payload.sku || `KN-NEW-${String(nextId).padStart(2, "0")}`],
          ["Category", catObj?.name || "General"],
          ["Availability", "Ships nationwide across Bangladesh"],
        ],
        reviews: [],
      };
      setProducts((curr) => [newProd, ...curr]);
      pushToast(`Added product "${newProd.name}"`, "success");
      return newProd;
    },
    [products, categories, brands, pushToast]
  );

  const updateProduct = useCallback(
    (id, patch) => {
      setProducts((curr) =>
        curr.map((p) => {
          if (p.id !== Number(id)) return p;
          const catObj = patch.category ? categories.find((c) => c.slug === patch.category) : null;
          return {
            ...p,
            ...patch,
            categoryLabel: catObj?.name || p.categoryLabel,
            price: patch.price !== undefined ? Math.max(1, Number(patch.price) || 0) : p.price,
            compareAt: patch.compareAt !== undefined ? Math.max(0, Number(patch.compareAt) || 0) : p.compareAt,
            stock: patch.stock !== undefined ? Math.max(0, Number(patch.stock) || 0) : p.stock,
          };
        })
      );
      pushToast("Product updated", "success");
    },
    [categories, pushToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      const numId = Number(id);
      setProducts((curr) => curr.filter((p) => p.id !== numId));
      setCart((curr) => curr.filter((item) => item.id !== numId));
      setFavorites((curr) => curr.filter((entry) => entry !== numId));
      setCompared((curr) => curr.filter((entry) => entry !== numId));
      pushToast("Product deleted");
    },
    [pushToast]
  );

  const addCategory = useCallback(
    (payload) => {
      const slug = String(payload.slug || payload.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      if (categories.some((c) => c.slug === slug)) {
        return { ok: false, message: "A category with this slug already exists." };
      }
      const next = {
        name: payload.name.trim(),
        slug,
        image: payload.image || "cat-1.jpg",
        count: Number(payload.count) || 0,
        description: payload.description?.trim() || "Curated essentials",
        status: payload.status || "Active",
      };
      setCategories((curr) => [...curr, next]);
      pushToast(`Added category "${next.name}"`, "success");
      return { ok: true };
    },
    [categories, pushToast]
  );

  const updateCategory = useCallback(
    (slug, patch) => {
      setCategories((curr) => curr.map((c) => (c.slug === slug ? { ...c, ...patch } : c)));
      pushToast("Category updated", "success");
    },
    [pushToast]
  );

  const deleteCategory = useCallback(
    (slug) => {
      setCategories((curr) => curr.filter((c) => c.slug !== slug));
      pushToast("Category removed");
    },
    [pushToast]
  );

  const addBrand = useCallback(
    (payload) => {
      const slug = String(payload.slug || payload.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const next = {
        id: makeId("b"),
        name: payload.name.trim(),
        slug,
        logo: payload.logo || "vendor-1.jpg",
        origin: payload.origin?.trim() || "Bangladesh",
        status: payload.status || "Active",
        description: payload.description?.trim() || "Partner brand at KINO.",
      };
      setBrands((curr) => [...curr, next]);
      pushToast(`Added brand "${next.name}"`, "success");
    },
    [pushToast]
  );

  const updateBrand = useCallback(
    (id, patch) => {
      setBrands((curr) => curr.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      pushToast("Brand updated", "success");
    },
    [pushToast]
  );

  const deleteBrand = useCallback(
    (id) => {
      setBrands((curr) => curr.filter((b) => b.id !== id));
      pushToast("Brand removed");
    },
    [pushToast]
  );

  const addCoupon = useCallback(
    (payload) => {
      const code = String(payload.code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!code) return { ok: false, message: "Enter a valid alphanumeric code." };
      if (coupons.some((c) => c.code === code)) return { ok: false, message: "Promo code already exists." };
      const next = {
        code,
        type: payload.type === "shipping" ? "shipping" : "percent",
        value: payload.type === "shipping" ? 0 : Math.min(80, Math.max(1, Number(payload.value) || 10)),
        label: payload.label?.trim() || (payload.type === "shipping" ? "Free standard shipping" : `${Number(payload.value) || 10}% off your order`),
        active: true,
        usageCount: 0,
      };
      setCoupons((curr) => [next, ...curr]);
      pushToast(`Created coupon ${next.code}`, "success");
      return { ok: true };
    },
    [coupons, pushToast]
  );

  const toggleCoupon = useCallback(
    (code) => {
      setCoupons((curr) => curr.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
      pushToast(`Updated coupon ${code}`, "success");
    },
    [pushToast]
  );

  const deleteCoupon = useCallback(
    (code) => {
      setCoupons((curr) => curr.filter((c) => c.code !== code));
      if (couponCode === code) setCouponCode("");
      pushToast(`Deleted coupon ${code}`);
    },
    [couponCode, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderNumber, status) => {
      setOrders((curr) => curr.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o)));
      pushToast(`Order ${orderNumber} → ${status}`, "success");
    },
    [pushToast]
  );

  const updateUserRole = useCallback(
    (userId, role) => {
      setUsers((curr) =>
        curr.map((u) => (u.id === userId ? { ...u, role, tier: role === "admin" ? "Administrator" : u.tier === "Administrator" ? "Member" : u.tier } : u))
      );
      pushToast("User role updated", "success");
    },
    [pushToast]
  );

  const toggleUserStatus = useCallback(
    (userId) => {
      if (userId === currentUserId) {
        pushToast("You cannot suspend your own active account", "error");
        return;
      }
      setUsers((curr) =>
        curr.map((u) => (u.id === userId ? { ...u, status: u.status === "Active" ? "Suspended" : "Active" } : u))
      );
      pushToast("User status updated", "success");
    },
    [currentUserId, pushToast]
  );

  const updateStoreSettings = useCallback(
    (patch) => {
      setStoreSettings((curr) => ({ ...curr, ...patch }));
      pushToast("Store settings saved", "success");
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setProducts(createSeedProducts());
    setCategories(createSeedCategories());
    setBrands(SEED_BRANDS.map((b) => ({ ...b })));
    setCoupons(createSeedCoupons());
    setReviews(createSeedReviews());
    setStoreSettings({ ...SEED_SETTINGS });
    setUsers(SEED_USERS.map((u) => ({ ...u, addresses: [...u.addresses], preferences: { ...u.preferences } })));
    setOrders(SEED_ORDERS.map((o) => ({ ...o, lineItems: [...o.lineItems] })));
    setCart([]);
    setFavorites([]);
    setCompared([]);
    setCouponCode("");
    pushToast("All demo data restored to defaults", "success");
  }, [pushToast]);

  const money = useCallback((usd) => formatMoney(usd, currency), [currency]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    const coupon = couponCode ? coupons.find((c) => c.code === couponCode && c.active) || null : null;
    const discount = coupon && coupon.type === "percent" ? (subtotal * coupon.value) / 100 : 0;

    const method = DELIVERY_METHODS.find((entry) => entry.id === deliveryMethod) || DELIVERY_METHODS[0];
    const freeThreshold = Number(storeSettings.freeShippingThreshold) || 200;
    const freeStandardEligible = subtotal >= freeThreshold || (coupon && coupon.type === "shipping");
    const shipping =
      subtotal === 0 ? 0 : method.freeEligible && freeStandardEligible ? 0 : method.id === "standard" ? Number(storeSettings.flatShipping) || method.cost : method.cost;

    const taxRate = Number(storeSettings.taxRate);
    const safeTaxRate = Number.isFinite(taxRate) ? taxRate : 0.0825;
    const taxable = Math.max(0, subtotal - discount);
    const tax = subtotal === 0 ? 0 : taxable * safeTaxRate;
    const total = Math.max(0, taxable + shipping + tax);
    const remainingForFreeShipping = Math.max(0, freeThreshold - subtotal);

    return { subtotal, discount, shipping, tax, total, coupon, delivery: method, remainingForFreeShipping };
  }, [cart, products, coupons, couponCode, deliveryMethod, storeSettings]);

  const value = useMemo(
    () => ({
      // Live catalog data
      products,
      activeProducts,
      categories,
      brands,
      coupons,
      reviews,
      storeSettings,
      findProduct,
      getRelated,
      getApprovedReviews,
      // Auth & user profile
      users,
      currentUser,
      isAdmin,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      // Reviews
      addReview,
      updateReview,
      deleteReview,
      setReviewStatus,
      // Shopping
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
      reorderItems,
      applyCoupon,
      removeCoupon,
      pushToast,
      // Admin CRUD
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      updateBrand,
      deleteBrand,
      addCoupon,
      toggleCoupon,
      deleteCoupon,
      updateOrderStatus,
      updateUserRole,
      toggleUserStatus,
      updateStoreSettings,
      resetDemoData,
    }),
    [
      products,
      activeProducts,
      categories,
      brands,
      coupons,
      reviews,
      storeSettings,
      findProduct,
      getRelated,
      getApprovedReviews,
      users,
      currentUser,
      isAdmin,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReview,
      updateReview,
      deleteReview,
      setReviewStatus,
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
      reorderItems,
      applyCoupon,
      removeCoupon,
      pushToast,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      updateBrand,
      deleteBrand,
      addCoupon,
      toggleCoupon,
      deleteCoupon,
      updateOrderStatus,
      updateUserRole,
      toggleUserStatus,
      updateStoreSettings,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Storefront components must be used inside StoreProvider.");
  return value;
}
