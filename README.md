# KINO — Modern Essentials Storefront

KINO is a custom-designed Next.js e-commerce storefront featuring curated collections, live deals, editorial journal guides, interactive navbar wishlist and cart popovers, side-by-side product comparison, dynamic product detail pages, and a full demo checkout flow.

## Routes

- `/` — Storefront home with hero showcase, flash deal countdown, curated bundles, ranked best sellers, brand metrics, testimonials, and journal preview
- `/shop` — Full catalog with search, category/price/color/size filters, wishlist & compare tabs, sorting, grid/list layouts, and pagination
- `/collections` — Editorial departments and curated bundle sets with one-click set additions
- `/deals` — Live flash deal spotlight, copyable/applicable promo codes, and discounted products
- `/journal` — Guides and field notes with category filtering and interactive article reader
- `/about` — Brand story, design principles, metrics, and flagship studio details
- `/detail/[id]` — Dynamic product detail pages with image gallery, variant selectors, ZIP delivery estimator, size guide, frequently bought together bundle, rating breakdown, and paginated reviews
- `/cart` — Redesigned shopping bag with stock-capped quantity steppers, save-for-later, promo codes, delivery preview, estimated tax, and recent order history
- `/checkout` — Multi-section demo checkout with delivery method selector, card details form, live tax/shipping calculation, and printable order receipt
- `/contact` — Contact form, studio details, map, and FAQ accordion

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
