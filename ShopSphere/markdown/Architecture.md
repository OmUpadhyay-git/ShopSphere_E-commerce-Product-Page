# ShopSphere – Architecture Document

## 1. Architecture Overview

ShopSphere follows a component-based React frontend architecture.

The application separates:

- UI components
- Pages
- Global state
- API communication
- Utility functions
- Custom hooks
- Type definitions

The architecture should remain simple enough for a student project while being structured according to real-world frontend development practices.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Framework | React |
| Build Tool | Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| State Management | React Context API |
| API Client | Axios |
| Data Source | Fake Store API |
| Persistence | localStorage |
| Icons | React Icons |
| Notifications | React Hot Toast |
| Animation | Framer Motion |
| Typography | Inter, self-hosted via `@fontsource-variable/inter` (no external font CDN) |
| Testing (dev-only) | `puppeteer-core` + system Chrome/Edge for `tests/runtime-check.mjs` (never bundled) |
| Deployment | Vercel / Netlify |

---

## 3. High-Level Data Flow

Fake Store API
        |
        v
API Service
        |
        v
Product Data
        |
        v
Product Hooks
        |
        v
Product Pages
        |
        | Add to Cart
        v
Cart Context
        |
        +-------------------+
        |                   |
        v                   v
Navbar Cart Badge       Cart Page
                            |
                            v
                    Price Calculations
                            |
                            v
                       Checkout

Cart Context
      |
      v
localStorage
      |
      v
Application Reload
      |
      v
Cart Rehydration

API Service note: `src/services/api.ts` adds a 60-second in-flight
dedupe/cache layer on top of Axios, so repeated identical requests
(e.g. hero + featured + catalog fetching `/products`) result in a
single network call. `useProducts` additionally guards against
stale-response races with a request-id check.

URL state note: the product search query is mirrored in the `?q=`
URL parameter (debounced, `history.replaceState` semantics). The
Navbar search input and the catalog SearchBar both read/write this
single source of truth, so search survives reloads and back/forward
navigation.

---

## 4. Folder Structure

```text
src/
│
├── assets/
│
├── animations/
│   └── variants.ts          # Shared Framer Motion variants (EASE, page/stagger/reveal)
│
├── components/
│   ├── Navbar/
│   ├── Footer/
│   ├── Hero/
│   ├── CategorySection/
│   ├── ProductCard/
│   ├── ProductGrid/
│   ├── SearchBar/
│   ├── CategoryFilter/
│   ├── SortSelect/
│   ├── QuantitySelector/
│   ├── CartItem/
│   ├── CartSummary/
│   ├── LoadingSkeleton/
│   ├── EmptyState/
│   ├── RatingStars/
│   └── Button/
│
├── pages/
│   ├── Home/
│   ├── ProductDetails/
│   ├── Cart/
│   ├── Checkout/
│   ├── About/
│   ├── Contact/
│   ├── Career/
│   └── NotFound/
│
├── layouts/
│   └── MainLayout/
│
├── context/
│   ├── CartContext.tsx
│   └── ThemeContext.tsx
│
├── hooks/
│   ├── useCart.ts
│   ├── useProducts.ts
│   └── useDebounce.ts
│
├── services/
│   └── api.ts
│
├── utils/
│   ├── calculations.ts
│   ├── storage.ts
│   └── currency.ts
│
├── types/
│   └── product.ts
│
├── routes/
│   └── AppRoutes.tsx
│
├── App.tsx
├── main.tsx
└── index.css
```

Project root also contains:

```text
public/
│   └── favicon.svg          # SVG favicon (ShopSphere sphere mark)

tests/
│   └── runtime-check.mjs    # Puppeteer runtime suite (44 checks) — dev-only
```