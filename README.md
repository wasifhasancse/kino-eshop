# KINO — Modern Essentials Storefront

KINO is a custom-designed **Next.js 16** e-commerce storefront tailored for **Bangladesh** (`BDT ৳` default currency, Dhaka studio info, bKash/Nagad/Cash on Delivery checkout). It includes curated collections, live deals, editorial journal guides, interactive navbar wishlist/cart/account popovers, side-by-side product comparison, dynamic product detail pages, a full customer account portal, an admin dashboard with Recharts analytics, and **HeroUI v3** UI primitives led by a right-side `Toast` notification system.

## Tech Stack

- **Framework:** Next.js `16.3.8` (App Router) & React `19.2.8`
- **Styling:** Tailwind CSS `v4` + custom KINO design system tokens (`src/app/globals.css`)
- **UI Library:** [HeroUI v3](https://heroui.com/en/docs/react/getting-started/quick-start) (`@heroui/react` `^3.2.9`, `@heroui/styles` `^3.2.9`)
- **Charts:** Recharts `^3.11.3`
- **Persistence:** Client-side React Context synced to `localStorage` (demo-ready, zero backend setup required)

## HeroUI v3 Integration

HeroUI v3 styles are loaded right after Tailwind CSS v4 in `src/app/globals.css`:

```css
@import "tailwindcss";
@import "@heroui/styles";
```

Base element resets live inside `@layer base { ... }` so HeroUI component layers and Tailwind utilities are never overridden by unlayered resets.

### Components Used

| HeroUI Component | Where Used | Purpose |
| :--- | :--- | :--- |
| **`Toast` / `Toast.Provider`** | `src/components/ui.js`, `src/app/layout.js`, `src/components/storefront-context.js` | Right-side stacked notifications (`placement="bottom end"`, above Back-to-Top) with semantic variants (`success`, `danger`, `warning`, `info`, `default`), structured `title` + `description` payloads, close buttons, hover/visibility pause, `Alt + T` keyboard focus, and contextual action buttons (`View Bag`, `Wishlist`, `Compare`, `Apply`, `Profile`, `Admin`) |
| **`Spinner`** | `src/components/ui.js` | Loading indicator for pending/async HeroUI toast states |
| **`Tooltip`** | `src/components/product-card.js` | Accessible hover/focus tooltips on Wishlist, Compare, and Quick View icon actions |
| **`ProgressBar`** | `src/components/header.js`, `src/components/cart-view.js` | Accessible ARIA progress bar for the free standard shipping threshold |
| **`ScrollShadow`** | `src/components/header.js` | Smooth fade scroll indicators on Wishlist and Shopping Bag popover lists |
| **`Chip`** | `src/components/header.js`, `src/components/login-view.js` | Semantic status/role pills (`Admin`, `Gold Member`, etc.) |
| **`Kbd`** | `src/components/footer.js` | Displays the `Alt + T` notification focus keyboard shortcut |

### Triggering Toasts

Use `pushToast` from `useStore()` (or import `toast` from `@heroui/react` directly) with either a simple tone string or a structured options object:

```js
pushToast("Added to shopping bag", {
  variant: "success", // "default" | "accent" | "success" | "warning" | "danger" | "info"
  description: "1 × Apex M4 Mirrorless Camera · ৳78,000",
  timeout: 4200,
  actionProps: {
    children: "View Bag",
    onPress: () => router.push("/cart"),
  },
});
```

## Routes

| Route | Description |
| :--- | :--- |
| `/` | Storefront home with hero showcase, flash deal countdown, curated bundles, ranked best sellers, brand metrics, testimonials, newsletter, and journal preview |
| `/shop` | Full catalog with search, category/price/color/size filters, wishlist & compare tabs, sorting, grid/list layouts, and pagination |
| `/collections` | Editorial departments and curated bundle sets with one-click bag additions |
| `/deals` | Live flash deal spotlight, copyable/applicable promo codes, and discounted products |
| `/journal` | Editorial guides and field notes with category filtering and interactive article reader modal |
| `/about` | Brand story, design principles, metrics, and Dhaka studio details |
| `/detail/[id]` | Dynamic product detail pages with gallery, variant selectors, delivery estimator, size guide, frequently bought together bundle, rating breakdown, and paginated reviews |
| `/cart` | Shopping bag with stock-capped steppers, HeroUI free shipping `ProgressBar`, save-for-later, promo codes, tax/delivery summary, and recent orders |
| `/checkout` | Multi-section demo checkout supporting bKash, Nagad, Cash on Delivery, Card, and Bank Transfer with live totals and printable order receipt |
| `/contact` | Contact form, Banani Dhaka studio address/hours, map embed, and FAQ accordion |
| `/login` | Sign-in / registration page with one-click demo customer and admin credential access |
| `/account` | Member portal with full-width hero banner, horizontal pill tabs, bento overview (active shipment tracker, loyalty progress, recent orders, quick actions), **Track Order**, **Membership** tiers & upgrade requests, **Messages** (two-way support threads), personal info/security, delivery addresses CRUD, purchased items/reorder, and submitted reviews |
| `/track-order` | Public order tracking page with order # or tracking code lookup (`KN-849201` / `KNO-BD-849201`), courier partner info, fulfillment progress bar, step-by-step timeline, timestamped checkpoints, and reorder button |
| `/admin` | Dedicated full-viewport Admin Console (no storefront navbar/footer) with grouped dark left sidebar, single-task **Action Needed** center (`Process`, `Approve`, `Mark Read`, `+10 Stock`), search/currency switcher, Recharts analytics, paginated **Products / Categories / Brands / Orders / Tracking / Users / Membership / Coupons / Reviews / Inventory**, two-way **Messages** inbox, **Activity Log**, CSV order export, and store settings |

## Demo Credentials & Promo Codes

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `nusrat@kino.com.bd` | `kino1234` |
| **Admin** | `admin@kino.com.bd` | `admin1234` |

Active seeded promo codes:
- `KINO20` — 20% off your order
- `SAVE10` — 10% off your order
- `FREESHIP` — Free standard shipping

## Project Structure

```text
src/
  app/                # App Router pages, layout, loading skeletons, favicon, globals.css
  components/         # Storefront views, Header/Footer, Modals, ProductCard, Charts, HeroUI ToastStack
  lib/
    catalog.js        # Currencies (BDT/USD/EUR/GBP), coupons, delivery methods, base catalog
    seed-data.js      # Seeded users, orders, brands, reviews, store settings, demo credentials
public/
  img/                # Product, category, offer, and payment imagery
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run lint` — Run ESLint checks
- `npm run build` — Build the production bundle
- `npm start` — Run the compiled production server

## Notes

- All catalog edits, cart items, wishlist, comparison list, reviews, orders, user profiles, and admin changes persist in browser `localStorage` for demonstration purposes.
- Admins can restore the initial seeded dataset at any time from **Admin Dashboard → Settings → Reset Demo Data**.
- This is a demo storefront; no real payments are charged.
