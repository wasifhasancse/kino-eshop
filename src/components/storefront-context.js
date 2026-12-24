"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@heroui/react";
import { CURRENCIES, DELIVERY_METHODS, formatMoney } from "../lib/catalog";
import {
  SEED_ACTIVITY_LOG,
  SEED_BRANDS,
  SEED_MEMBERSHIP_REQUESTS,
  SEED_MESSAGES,
  SEED_ORDERS,
  SEED_SETTINGS,
  SEED_USERS,
  TRACKING_STATUS_PRESETS,
  createSeedCategories,
  createSeedCoupons,
  createSeedProducts,
  createSeedReviews,
  makeDefaultTrackingCode,
  normalizeOrderTracking,
} from "../lib/seed-data";

function formatEventTimestamp() {
  const now = new Date();
  const datePart = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timePart = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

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
  const router = useRouter();

  // Live admin-controlled storefront data
  const [products, setProducts] = useState(() => createSeedProducts());
  const [categories, setCategories] = useState(() => createSeedCategories());
  const [brands, setBrands] = useState(() => SEED_BRANDS.map((b) => ({ ...b })));
  const [coupons, setCoupons] = useState(() => createSeedCoupons());
  const [reviews, setReviews] = useState(() => createSeedReviews());
  const [storeSettings, setStoreSettings] = useState(() => ({ ...SEED_SETTINGS }));

  // Users & auth state
  const [users, setUsers] = useState(() => SEED_USERS.map((u) => ({ ...u, addresses: [...u.addresses], preferences: { ...u.preferences } })));
  const [membershipRequests, setMembershipRequests] = useState(() => SEED_MEMBERSHIP_REQUESTS.map((r) => ({ ...r })));
  const [messages, setMessages] = useState(() => SEED_MESSAGES.map((m) => ({ ...m })));
  const [activityLog, setActivityLog] = useState(() => SEED_ACTIVITY_LOG.map((a) => ({ ...a })));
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
  const [ready, setReady] = useState(false);

  const money = useCallback((usd) => formatMoney(usd, currency), [currency]);

  const pushToast = useCallback((message, toneOrOptions = "default") => {
    const opts =
      typeof toneOrOptions === "string"
        ? { variant: toneOrOptions }
        : toneOrOptions && typeof toneOrOptions === "object"
          ? toneOrOptions
          : {};

    const rawVariant = opts.variant || opts.tone || "default";
    const toastOptions = {
      description: opts.description,
      indicator: opts.indicator,
      isLoading: opts.isLoading,
      timeout: opts.timeout ?? 4200,
      actionProps: opts.actionProps,
      onClose: opts.onClose,
    };

    if (rawVariant === "success") return toast.success(message, toastOptions);
    if (rawVariant === "error" || rawVariant === "danger") return toast.danger(message, toastOptions);
    if (rawVariant === "warning") return toast.warning(message, toastOptions);
    if (rawVariant === "info") return toast.info(message, toastOptions);
    if (rawVariant === "accent") return toast(message, { ...toastOptions, variant: "accent" });
    return toast(message, toastOptions);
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
      const savedMembershipRequests = safeRead("kino-membership-requests-v1");
      const savedMessages = safeRead("kino-messages-v1");
      const savedActivity = safeRead("kino-activity-v1");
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
      if (Array.isArray(savedMembershipRequests)) setMembershipRequests(savedMembershipRequests);
      if (Array.isArray(savedMessages)) {
        setMessages(savedMessages.map((m) => ({ ...m, replies: Array.isArray(m.replies) ? m.replies : [] })));
      }
      if (Array.isArray(savedActivity)) setActivityLog(savedActivity);
      if (Array.isArray(savedOrders)) setOrders(savedOrders.map(normalizeOrderTracking));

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
  useEffect(() => { if (ready) window.localStorage.setItem("kino-membership-requests-v1", JSON.stringify(membershipRequests)); }, [membershipRequests, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-messages-v1", JSON.stringify(messages)); }, [messages, ready]);
  useEffect(() => { if (ready) window.localStorage.setItem("kino-activity-v1", JSON.stringify(activityLog)); }, [activityLog, ready]);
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
      pushToast(`Welcome back, ${match.name.split(" ")[0]}!`, {
        variant: "success",
        description: `Signed in as ${match.email} (${match.role === "admin" ? "Administrator" : match.tier}).`,
        actionProps: {
          children: match.role === "admin" ? "Admin" : "Profile",
          onPress: () => router.push(match.role === "admin" ? "/admin" : "/account"),
        },
      });
      return { ok: true, user: match };
    },
    [users, pushToast, router]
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
      pushToast(`Welcome to KINO, ${newUser.name.split(" ")[0]}!`, {
        variant: "success",
        description: `Account created for ${newUser.email}.`,
        actionProps: {
          children: "My Profile",
          onPress: () => router.push("/account"),
        },
      });
      return { ok: true, user: newUser };
    },
    [users, pushToast, router]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    pushToast("Signed out", {
      variant: "info",
      description: "You have been securely signed out of your session.",
    });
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
      pushToast("Profile updated", {
        variant: "success",
        description: "Your personal information and preferences have been saved.",
      });
    },
    [currentUserId, pushToast]
  );

  const changePassword = useCallback(
    (currentPwd, nextPwd) => {
      if (!currentUser) return { ok: false, message: "Please sign in first." };
      if (currentUser.password !== currentPwd) return { ok: false, message: "Current password is incorrect." };
      if (String(nextPwd || "").length < 6) return { ok: false, message: "New password must be at least 6 characters." };
      setUsers((curr) => curr.map((u) => (u.id === currentUser.id ? { ...u, password: nextPwd } : u)));
      pushToast("Password updated", {
        variant: "success",
        description: "Use your new password the next time you sign in.",
      });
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
      pushToast("Delivery address saved", {
        variant: "success",
        description: [newAddr.label, newAddr.city].filter(Boolean).join(" · ") || "Ready for checkout.",
      });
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
      pushToast("Address updated", {
        variant: "success",
        description: [patch.label, patch.city].filter(Boolean).join(" · ") || "Saved to your address book.",
      });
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
      pushToast("Address removed", {
        variant: "warning",
        description: "The delivery address has been removed from your profile.",
      });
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
      pushToast("Default address updated", {
        variant: "success",
        description: "This address will be pre-filled at checkout.",
      });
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
      pushToast("Review published", {
        variant: "success",
        description: `Thanks for rating ${prod?.name || "this product"} ${entry.rating}/5.`,
      });
      return entry;
    },
    [findProduct, currentUser, pushToast]
  );

  const updateReview = useCallback(
    (reviewId, patch) => {
      setReviews((curr) => curr.map((r) => (r.id === reviewId ? { ...r, ...patch } : r)));
      pushToast("Review updated", {
        variant: "success",
        description: "Your updated rating and comment are now live.",
      });
    },
    [pushToast]
  );

  const deleteReview = useCallback(
    (reviewId) => {
      setReviews((curr) => curr.filter((r) => r.id !== reviewId));
      pushToast("Review deleted", {
        variant: "warning",
        description: "The review has been removed permanently.",
      });
    },
    [pushToast]
  );

  const setReviewStatus = useCallback(
    (reviewId, status) => {
      setReviews((curr) => curr.map((r) => (r.id === reviewId ? { ...r, status } : r)));
      pushToast(`Review marked ${status}`, {
        variant: status === "Approved" ? "success" : "warning",
        description: "Storefront visibility updated immediately.",
      });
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
        if (capped) {
          pushToast("Stock limit reached", {
            variant: "danger",
            description: `Only ${product.stock} left in stock for ${product.name}.`,
          });
        } else {
          const variantMeta = [size, color].filter(Boolean).join(" · ");
          pushToast("Added to shopping bag", {
            variant: "success",
            description: `${qty} × ${product.name}${variantMeta ? ` (${variantMeta})` : ""} · ${money(product.price * qty)}`,
            actionProps: {
              children: "View Bag",
              onPress: () => router.push("/cart"),
            },
          });
        }
      }
    },
    [findProduct, pushToast, money, router]
  );

  const addBundleToCart = useCallback(
    (productIds, label = "bundle") => {
      let added = 0;
      let bundleTotal = 0;
      productIds.forEach((id) => {
        const prod = findProduct(id);
        if (prod) {
          addToCart(id, 1, { silent: true });
          added += 1;
          bundleTotal += prod.price;
        }
      });
      if (added > 0) {
        pushToast(`Added ${label}`, {
          variant: "success",
          description: `${added} curated item(s) added to your bag · ${money(bundleTotal)}`,
          actionProps: {
            children: "View Bag",
            onPress: () => router.push("/cart"),
          },
        });
      }
    },
    [findProduct, addToCart, pushToast, money, router]
  );

  const setQuantity = useCallback(
    (key, quantity) => {
      setCart((current) =>
        current.map((item) => {
          if (item.key !== key) return item;
          const product = findProduct(item.id);
          const maxStock = product ? product.stock : 99;
          const clamped = Math.min(maxStock, Math.max(1, Number(quantity) || 1));
          if (quantity > maxStock) {
            pushToast("Maximum stock reached", {
              variant: "warning",
              description: `${product?.name || "This item"} only has ${maxStock} unit(s) available.`,
            });
          }
          return { ...item, quantity: clamped };
        })
      );
    },
    [findProduct, pushToast]
  );

  const removeFromCart = useCallback(
    (key) => {
      const target = cart.find((item) => item.key === key);
      const product = target ? findProduct(target.id) : null;
      setCart((current) => current.filter((item) => item.key !== key));
      pushToast("Removed from bag", {
        variant: "default",
        description: product ? `${product.name} was removed from your shopping bag.` : "Item removed from your shopping bag.",
      });
    },
    [cart, findProduct, pushToast]
  );

  const saveForLater = useCallback(
    (key) => {
      const target = cart.find((item) => item.key === key);
      if (!target) return;
      const product = findProduct(target.id);
      setCart((current) => current.filter((item) => item.key !== key));
      setFavorites((current) => (current.includes(target.id) ? current : [...current, target.id]));
      pushToast("Saved for later", {
        variant: "success",
        description: `${product?.name || "Item"} moved to your wishlist.`,
        actionProps: {
          children: "Wishlist",
          onPress: () => router.push("/shop?view=favorites"),
        },
      });
    },
    [cart, findProduct, pushToast, router]
  );

  const clearCart = useCallback(
    (silent = false) => {
      setCart([]);
      setCouponCode("");
      if (!silent) {
        pushToast("Shopping bag cleared", {
          variant: "warning",
          description: "All items and applied promo codes have been cleared.",
        });
      }
    },
    [pushToast]
  );

  const toggleFavorite = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
      setFavorites((current) => {
        const exists = current.includes(numericId);
        if (exists) {
          pushToast("Removed from wishlist", {
            variant: "default",
            description: product ? `${product.name} removed from saved items.` : "Item removed from saved items.",
          });
        } else {
          pushToast("Saved to wishlist", {
            variant: "success",
            description: product ? `${product.name} · ${money(product.price)}` : "Added to your saved items.",
            actionProps: {
              children: "View",
              onPress: () => router.push("/shop?view=favorites"),
            },
          });
        }
        return exists ? current.filter((entry) => entry !== numericId) : [...current, numericId];
      });
    },
    [findProduct, pushToast, money, router]
  );

  const moveFavoriteToCart = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
      if (!product) return;
      addToCart(numericId, 1, { silent: true });
      setFavorites((current) => current.filter((entry) => entry !== numericId));
      pushToast("Moved to shopping bag", {
        variant: "success",
        description: `${product.name} · ${money(product.price)}`,
        actionProps: {
          children: "View Bag",
          onPress: () => router.push("/cart"),
        },
      });
    },
    [findProduct, addToCart, pushToast, money, router]
  );

  const addAllFavoritesToCart = useCallback(() => {
    if (favorites.length === 0) return;
    const count = favorites.length;
    favorites.forEach((id) => addToCart(id, 1, { silent: true }));
    pushToast("Wishlist added to bag", {
      variant: "success",
      description: `Added ${count} saved item(s) to your shopping bag.`,
      actionProps: {
        children: "View Bag",
        onPress: () => router.push("/cart"),
      },
    });
  }, [favorites, addToCart, pushToast, router]);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    pushToast("Wishlist cleared", {
      variant: "warning",
      description: "All saved wishlist items have been removed.",
    });
  }, [pushToast]);

  const toggleCompare = useCallback(
    (id) => {
      const numericId = Number(id);
      const product = findProduct(numericId);
      setCompared((current) => {
        const exists = current.includes(numericId);
        if (exists) {
          pushToast("Removed from compare", {
            variant: "default",
            description: product ? `${product.name} removed from side-by-side compare.` : "Removed from comparison list.",
          });
          return current.filter((entry) => entry !== numericId);
        }
        if (current.length >= 4) {
          pushToast("Compare list is full", {
            variant: "warning",
            description: "You can compare up to 4 products at once.",
            actionProps: {
              children: "Compare",
              onPress: () => router.push("/shop?view=compare"),
            },
          });
          return current;
        }
        pushToast("Added to compare", {
          variant: "info",
          description: `${product?.name || "Item"} (${current.length + 1}/4 selected)`,
          actionProps: {
            children: "Compare",
            onPress: () => router.push("/shop?view=compare"),
          },
        });
        return [...current, numericId];
      });
    },
    [findProduct, pushToast, router]
  );

  const clearCompare = useCallback(() => {
    setCompared([]);
    pushToast("Comparison cleared", {
      variant: "default",
      description: "Your side-by-side compare list is now empty.",
    });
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
      const normalized = normalizeOrderTracking({
        ...order,
        userId: currentUser?.id || order.userId || "guest",
        status: order.status || "Pending",
        trackingCode: order.trackingCode || makeDefaultTrackingCode(order.orderNumber),
        trackingEvents: [
          {
            id: makeId("evt"),
            status: order.status || "Pending",
            title: "Order Placed & Received",
            location: "Online Storefront",
            note: `Confirmed via ${order.payment || "checkout"}. Preparing dispatch from Banani hub.`,
            time: formatEventTimestamp(),
          },
        ],
      });
      setOrders((current) => [normalized, ...current].slice(0, 50));
      if (normalized.couponCode) {
        setCoupons((curr) =>
          curr.map((c) =>
            c.code === normalized.couponCode ? { ...c, usageCount: (c.usageCount || 0) + 1 } : c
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
      if (added > 0) {
        pushToast(`Reordered ${order.orderNumber}`, {
          variant: "success",
          description: `Added ${added} item(s) back to your shopping bag.`,
          actionProps: {
            children: "View Bag",
            onPress: () => router.push("/cart"),
          },
        });
      }
    },
    [findProduct, products, addToCart, pushToast, router]
  );

  // ---------- Coupons ----------
  const applyCoupon = useCallback(
    (rawCode) => {
      const normalized = String(rawCode || "").trim().toUpperCase();
      if (!normalized) return { ok: false, message: "Enter a promo code to apply." };
      const match = coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
      if (!match) return { ok: false, message: `"${normalized}" is not an active promo code.` };
      setCouponCode(match.code);
      pushToast(`Promo ${match.code} applied`, {
        variant: "success",
        description: match.label,
        actionProps: {
          children: "View Bag",
          onPress: () => router.push("/cart"),
        },
      });
      return { ok: true, message: `${match.code} applied — ${match.label}.` };
    },
    [coupons, pushToast, router]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode("");
    pushToast("Promo code removed", {
      variant: "default",
      description: "Discounts have been recalculated for your bag.",
    });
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
      pushToast("Product created", {
        variant: "success",
        description: `${newProd.name} · ${money(newProd.price)} (${newProd.stock} in stock)`,
        actionProps: {
          children: "View",
          onPress: () => router.push(`/detail/${newProd.id}`),
        },
      });
      return newProd;
    },
    [products, categories, brands, pushToast, money, router]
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
      pushToast("Product updated", {
        variant: "success",
        description: patch.name ? `Saved changes to ${patch.name}.` : "Catalog record updated successfully.",
      });
    },
    [categories, pushToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      const numId = Number(id);
      const target = products.find((p) => p.id === numId);
      setProducts((curr) => curr.filter((p) => p.id !== numId));
      setCart((curr) => curr.filter((item) => item.id !== numId));
      setFavorites((curr) => curr.filter((entry) => entry !== numId));
      setCompared((curr) => curr.filter((entry) => entry !== numId));
      pushToast("Product deleted", {
        variant: "warning",
        description: target ? `${target.name} removed from catalog and active bags.` : "Product removed from catalog.",
      });
    },
    [products, pushToast]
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
      pushToast("Category added", {
        variant: "success",
        description: `${next.name} (/${next.slug}) is now available.`,
      });
      return { ok: true };
    },
    [categories, pushToast]
  );

  const updateCategory = useCallback(
    (slug, patch) => {
      setCategories((curr) => curr.map((c) => (c.slug === slug ? { ...c, ...patch } : c)));
      pushToast("Category updated", {
        variant: "success",
        description: `Saved changes to ${patch.name || slug}.`,
      });
    },
    [pushToast]
  );

  const deleteCategory = useCallback(
    (slug) => {
      setCategories((curr) => curr.filter((c) => c.slug !== slug));
      pushToast("Category removed", {
        variant: "warning",
        description: `Category "${slug}" was removed.`,
      });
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
      pushToast("Brand added", {
        variant: "success",
        description: `${next.name} · ${next.origin}`,
      });
    },
    [pushToast]
  );

  const updateBrand = useCallback(
    (id, patch) => {
      setBrands((curr) => curr.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      pushToast("Brand updated", {
        variant: "success",
        description: patch.name ? `Saved changes to ${patch.name}.` : "Partner brand record updated.",
      });
    },
    [pushToast]
  );

  const deleteBrand = useCallback(
    (id) => {
      const target = brands.find((b) => b.id === id);
      setBrands((curr) => curr.filter((b) => b.id !== id));
      pushToast("Brand removed", {
        variant: "warning",
        description: target ? `${target.name} removed from partner brands.` : "Brand removed.",
      });
    },
    [brands, pushToast]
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
      pushToast(`Created coupon ${next.code}`, {
        variant: "success",
        description: next.label,
      });
      return { ok: true };
    },
    [coupons, pushToast]
  );

  const toggleCoupon = useCallback(
    (code) => {
      setCoupons((curr) => curr.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
      pushToast(`Updated coupon ${code}`, {
        variant: "info",
        description: "Promo code availability has been toggled.",
      });
    },
    [pushToast]
  );

  const deleteCoupon = useCallback(
    (code) => {
      setCoupons((curr) => curr.filter((c) => c.code !== code));
      if (couponCode === code) setCouponCode("");
      pushToast(`Deleted coupon ${code}`, {
        variant: "warning",
        description: "The promo code is no longer redeemable.",
      });
    },
    [couponCode, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderNumber, status) => {
      const preset = TRACKING_STATUS_PRESETS[status] || {
        title: `Status updated to ${status}`,
        location: "Banani Studio Hub, Dhaka",
        note: "",
      };
      setOrders((curr) =>
        curr.map((o) => {
          if (o.orderNumber !== orderNumber) return o;
          const base = normalizeOrderTracking(o);
          const nextEvents =
            base.status === status
              ? base.trackingEvents
              : [
                  {
                    id: makeId("evt"),
                    status,
                    title: preset.title,
                    location: preset.location,
                    note: preset.note,
                    time: formatEventTimestamp(),
                  },
                  ...base.trackingEvents,
                ];
          return {
            ...base,
            status,
            deliveryEta: status === "Delivered" ? "Delivered" : base.deliveryEta,
            trackingEvents: nextEvents,
          };
        })
      );
      pushToast(`Order ${orderNumber} updated`, {
        variant: status === "Cancelled" ? "warning" : "success",
        description: `Status changed to ${status} · Timeline checkpoint added.`,
        actionProps: {
          children: "Track",
          onPress: () => router.push(`/track-order?order=${encodeURIComponent(orderNumber)}`),
        },
      });
    },
    [pushToast, router]
  );

  const updateOrderTracking = useCallback(
    (orderNumber, { courier, trackingCode, status, deliveryEta, eventTitle, eventLocation, eventNote } = {}) => {
      setOrders((curr) =>
        curr.map((o) => {
          if (o.orderNumber !== orderNumber) return o;
          const base = normalizeOrderTracking(o);
          const nextStatus = status || base.status;
          const trimmedTitle = String(eventTitle || "").trim();
          const nextEvents = trimmedTitle
            ? [
                {
                  id: makeId("evt"),
                  status: nextStatus,
                  title: trimmedTitle,
                  location: String(eventLocation || "Dhaka, Bangladesh").trim(),
                  note: String(eventNote || "").trim(),
                  time: formatEventTimestamp(),
                },
                ...base.trackingEvents,
              ]
            : base.status !== nextStatus
              ? [
                  {
                    id: makeId("evt"),
                    status: nextStatus,
                    title: TRACKING_STATUS_PRESETS[nextStatus]?.title || `Status: ${nextStatus}`,
                    location: TRACKING_STATUS_PRESETS[nextStatus]?.location || "Dhaka, Bangladesh",
                    note: TRACKING_STATUS_PRESETS[nextStatus]?.note || "",
                    time: formatEventTimestamp(),
                  },
                  ...base.trackingEvents,
                ]
              : base.trackingEvents;

          return {
            ...base,
            courier: courier !== undefined ? courier : base.courier,
            trackingCode: trackingCode !== undefined && String(trackingCode).trim()
              ? String(trackingCode).trim().toUpperCase()
              : base.trackingCode,
            deliveryEta: deliveryEta !== undefined ? deliveryEta : nextStatus === "Delivered" ? "Delivered" : base.deliveryEta,
            status: nextStatus,
            trackingEvents: nextEvents,
          };
        })
      );
      pushToast(`Tracking updated (${orderNumber})`, {
        variant: "success",
        description: eventTitle
          ? `Added checkpoint: ${eventTitle}`
          : "Courier & tracking details saved.",
      });
    },
    [pushToast]
  );

  const updateUserRole = useCallback(
    (userId, role) => {
      setUsers((curr) =>
        curr.map((u) => (u.id === userId ? { ...u, role, tier: role === "admin" ? "Administrator" : u.tier === "Administrator" ? "Member" : u.tier } : u))
      );
      pushToast("User role updated", {
        variant: "success",
        description: `Account permissions changed to ${role === "admin" ? "Administrator" : "Customer"}.`,
      });
    },
    [pushToast]
  );

  const recordActivity = useCallback(
    (category, action, detail, actorName) => {
      const entry = {
        id: makeId("act"),
        category,
        action,
        detail,
        actor: actorName || currentUser?.name || "System",
        time: formatEventTimestamp(),
      };
      setActivityLog((curr) => [entry, ...curr].slice(0, 60));
    },
    [currentUser]
  );

  const submitMessage = useCallback(
    ({ name, email, subject, message }) => {
      const entry = {
        id: makeId("msg"),
        userId: currentUser?.id || null,
        name: String(name || currentUser?.name || "").trim(),
        email: String(email || currentUser?.email || "").trim(),
        subject: String(subject || "General Inquiry").trim(),
        message: String(message || "").trim(),
        status: "Unread",
        createdAt: formatEventTimestamp(),
        replies: [],
      };
      setMessages((curr) => [entry, ...curr]);
      recordActivity("Support", "New contact inquiry", `${entry.name}: ${entry.subject}`, entry.name);
      return entry;
    },
    [currentUser, recordActivity]
  );

  const replyToMessage = useCallback(
    (messageId, body, { senderRole = "admin", nextStatus } = {}) => {
      const text = String(body || "").trim();
      if (!text) return false;
      const target = messages.find((m) => m.id === messageId);
      if (!target) return false;
      const reply = {
        id: makeId("rep"),
        senderRole,
        senderName: currentUser?.name || (senderRole === "admin" ? "KINO Admin" : target.name),
        body: text,
        time: formatEventTimestamp(),
      };
      const resolvedStatus =
        nextStatus || (senderRole === "admin" ? "Read" : "Unread");
      setMessages((curr) =>
        curr.map((m) =>
          m.id === messageId
            ? {
                ...m,
                status: resolvedStatus,
                replies: [...(Array.isArray(m.replies) ? m.replies : []), reply],
              }
            : m
        )
      );
      recordActivity(
        "Support",
        senderRole === "admin" ? "Admin replied to inquiry" : "Customer followed up",
        `${target.subject} (${target.name})`
      );
      pushToast(
        senderRole === "admin"
          ? resolvedStatus === "Resolved"
            ? "Reply sent & resolved"
            : "Reply sent to customer"
          : "Follow-up sent",
        {
          variant: "success",
          description: `Added reply on "${target.subject}".`,
        }
      );
      return true;
    },
    [messages, currentUser, recordActivity, pushToast]
  );

  const updateMessageStatus = useCallback(
    (messageId, status) => {
      setMessages((curr) => curr.map((m) => (m.id === messageId ? { ...m, status } : m)));
      recordActivity("Support", `Inquiry marked ${status}`, `Message ID ${messageId}`);
      pushToast(`Message marked ${status}`, {
        variant: status === "Resolved" ? "success" : "info",
        description: "Support inbox updated.",
      });
    },
    [recordActivity, pushToast]
  );

  const deleteMessage = useCallback(
    (messageId) => {
      setMessages((curr) => curr.filter((m) => m.id !== messageId));
      recordActivity("Support", "Inquiry deleted", `Removed message ID ${messageId}`);
      pushToast("Message deleted", {
        variant: "warning",
        description: "The customer inquiry was removed from the inbox.",
      });
    },
    [recordActivity, pushToast]
  );

  const restockProduct = useCallback(
    (id, nextStock) => {
      const numId = Number(id);
      const clamped = Math.max(0, Math.round(Number(nextStock) || 0));
      const target = products.find((p) => p.id === numId);
      setProducts((curr) => curr.map((p) => (p.id === numId ? { ...p, stock: clamped } : p)));
      if (target) {
        recordActivity("Catalog", "Inventory restocked", `${target.name} stock set to ${clamped} units`);
        pushToast("Stock updated", {
          variant: "success",
          description: `${target.name} now has ${clamped} unit(s) in stock.`,
        });
      }
    },
    [products, recordActivity, pushToast]
  );

  const updateUserTier = useCallback(
    (userId, tier) => {
      const target = users.find((u) => u.id === userId);
      setUsers((curr) => curr.map((u) => (u.id === userId ? { ...u, tier } : u)));
      recordActivity("Membership", "Tier updated", `${target?.name || "Customer"} → ${tier}`);
      pushToast("Membership tier updated", {
        variant: "success",
        description: target ? `${target.name} is now ${tier}.` : `Tier updated to ${tier}.`,
      });
    },
    [users, recordActivity, pushToast]
  );

  const requestMembershipUpgrade = useCallback(
    ({ requestedTier, method = "Spend Eligibility", reference = "", note = "" }) => {
      if (!currentUser) return { ok: false, message: "Please sign in first." };
      if (!requestedTier || requestedTier === currentUser.tier) {
        return { ok: false, message: "Choose a membership tier different from your current tier." };
      }
      const alreadyPending = membershipRequests.some(
        (r) => r.userId === currentUser.id && r.status === "Pending"
      );
      if (alreadyPending) {
        return { ok: false, message: "You already have a pending upgrade request under review." };
      }
      const entry = {
        id: makeId("mr"),
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        currentTier: currentUser.tier || "Member",
        requestedTier,
        method,
        reference: String(reference || "").trim(),
        note: String(note || "").trim(),
        status: "Pending",
        submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        reviewedAt: "",
        adminNote: "",
      };
      setMembershipRequests((curr) => [entry, ...curr]);
      pushToast("Upgrade request submitted", {
        variant: "success",
        description: `Requested ${requestedTier}. An admin will review it shortly.`,
      });
      return { ok: true, request: entry };
    },
    [currentUser, membershipRequests, pushToast]
  );

  const reviewMembershipRequest = useCallback(
    (requestId, decision, adminNote = "") => {
      const req = membershipRequests.find((r) => r.id === requestId);
      if (!req) return;
      const reviewedAt = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      setMembershipRequests((curr) =>
        curr.map((r) =>
          r.id === requestId
            ? { ...r, status: decision, reviewedAt, adminNote: String(adminNote || "").trim() }
            : r
        )
      );
      if (decision === "Approved") {
        setUsers((curr) =>
          curr.map((u) => (u.id === req.userId ? { ...u, tier: req.requestedTier } : u))
        );
      }
      pushToast(
        decision === "Approved" ? "Membership upgraded!" : "Upgrade request rejected",
        {
          variant: decision === "Approved" ? "success" : "warning",
          description: `${req.userName} → ${decision === "Approved" ? req.requestedTier : "Remains " + req.currentTier}.`,
        }
      );
    },
    [membershipRequests, pushToast]
  );

  const toggleUserStatus = useCallback(
    (userId) => {
      if (userId === currentUserId) {
        pushToast("Action blocked", {
          variant: "danger",
          description: "You cannot suspend your own active admin account.",
        });
        return;
      }
      setUsers((curr) =>
        curr.map((u) => (u.id === userId ? { ...u, status: u.status === "Active" ? "Suspended" : "Active" } : u))
      );
      pushToast("User status updated", {
        variant: "success",
        description: "Account access state has been saved.",
      });
    },
    [currentUserId, pushToast]
  );

  const updateStoreSettings = useCallback(
    (patch) => {
      setStoreSettings((curr) => ({ ...curr, ...patch }));
      pushToast("Store settings saved", {
        variant: "success",
        description: "Changes are now live across the storefront.",
      });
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
    setMembershipRequests(SEED_MEMBERSHIP_REQUESTS.map((r) => ({ ...r })));
    setMessages(SEED_MESSAGES.map((m) => ({ ...m })));
    setActivityLog(SEED_ACTIVITY_LOG.map((a) => ({ ...a })));
    setOrders(SEED_ORDERS.map((o) => ({ ...o, lineItems: [...o.lineItems] })));
    setCart([]);
    setFavorites([]);
    setCompared([]);
    setCouponCode("");
    pushToast("Demo data restored", {
      variant: "success",
      description: "Products, categories, orders, users, and settings reset to seed defaults.",
    });
  }, [pushToast]);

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
      membershipRequests,
      messages,
      activityLog,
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
      updateOrderTracking,
      updateUserRole,
      updateUserTier,
      requestMembershipUpgrade,
      reviewMembershipRequest,
      submitMessage,
      replyToMessage,
      updateMessageStatus,
      deleteMessage,
      restockProduct,
      recordActivity,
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
      membershipRequests,
      messages,
      activityLog,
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
      updateOrderTracking,
      updateUserRole,
      updateUserTier,
      requestMembershipUpgrade,
      reviewMembershipRequest,
      submitMessage,
      replyToMessage,
      updateMessageStatus,
      deleteMessage,
      restockProduct,
      recordActivity,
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
