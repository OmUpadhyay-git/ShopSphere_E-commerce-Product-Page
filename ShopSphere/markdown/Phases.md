# ShopSphere – Development Phases

## Development Strategy

Build ShopSphere incrementally.

Never attempt to implement the entire application in one step.

Each phase must be completed, tested, and verified before moving to the next phase.

---

# Phase 0 – Project Setup

## Objectives

Create the basic development environment.

## Tasks

- Create Vite React TypeScript project.
- Configure Tailwind CSS.
- Configure ESLint.
- Configure Prettier.
- Install required dependencies.
- Create initial folder structure.
- Configure application entry point.
- Create basic layout.

## Expected Result

Application starts successfully with:

```text
npm run dev
```

The application shell (layout, navbar, footer) renders with no console errors, and `npm run build` completes without errors.

## Requirement Basis

- SRS §2.4 Operating Environment (modern browsers, client-side rendering)
- SRS §6.4 Coding Standards (TypeScript, ESLint, Prettier)
- Architecture.md §2 Technology Stack

---

# Phase 1 – Types & API Layer

## Objectives

Define the data model and centralized API communication.

## Tasks

- `src/types/product.ts`: `Product`, `CartItem`, `Cart` types (SRS §5.1, §5.2)
- `src/services/api.ts`: Axios client with endpoints `/products`, `/products/{id}`, `/products/categories`, `/products/category/{category}` (SRS §6.1)
- `src/hooks/useProducts.ts`: product fetching with loading/success/error states
- `src/hooks/useDebounce.ts`: 300ms debounce hook (PRD §5.3)

## Expected Result

TypeScript compiles. API functions are typed and centralized. Hooks return typed loading/error/data states.

## Requirement Basis

- SRS §5.1, §5.2, §6.1, §6.4
- PRD §5.1, §5.3, §8 (maintainability), §5.10 (error handling)
- Rules.md §6 (API rules)
- Architecture.md §4 (folder structure)

---

# Phase 2 – Routing, Layout & Shell

## Objectives

Create the application shell: routing, main layout, navbar, and footer.

## Tasks

- `index.html`: title and mount point
- `src/main.tsx`: application entry point (StrictMode)
- `src/App.tsx`: `CartProvider` + router wiring
- `src/routes/AppRoutes.tsx`: routes `/`, `/product/:id`, `/cart`, `/checkout`, `*` → NotFound
- `src/layouts/MainLayout`: navbar + outlet + footer
- `src/components/Navbar`: ShopSphere logo/name, Home link, search (where appropriate), cart icon with item count
- `src/components/Footer`

## Expected Result

All five routes render within the layout. Cart badge shows 0. No console errors.

## Requirement Basis

- PRD §6 (pages), §7 (navigation)
- SRS §3.1.1 (user interfaces, navbar requirements)
- Architecture.md §3 (data flow), §4 (folder structure)

---

# Phase 3 – Home Catalog, Search & Filter

## Objectives

Implement the product catalog with search and category filtering.

## Tasks

- `src/pages/Home`: catalog page combining search, filter, and grid
- `src/components/ProductCard`: image, title, category, price, rating, Add to Cart, View Details
- `src/components/ProductGrid`: responsive grid
- `src/components/SearchBar`: debounced (300ms), case-insensitive, clearable (PRD §5.3)
- `src/components/CategoryFilter`: "All Products" + categories from `/products/categories` (PRD §5.2)
- `src/components/RatingStars`
- `src/components/Button`
- `src/components/LoadingSkeleton`: skeleton loaders while fetching (PRD §5.9)
- `src/components/EmptyState`: no-match results and API error with retry (PRD §5.10)

## Expected Result

Products load from the API. Search and category filter combine correctly. Skeletons show during load. Error state offers retry. Empty state shows when nothing matches. Add to Cart works.

## Requirement Basis

- PRD §5.1–5.3, §5.9, §5.10, §9 (performance)
- SRS FR-001, FR-002, FR-003, FR-009, FR-010
- Rules.md §7 (error handling)

---

# Phase 4 – Product Details

## Objectives

Implement the dedicated product details page.

## Tasks

- `src/pages/ProductDetails`: image, title, category, description, price, rating, quantity selector, Add to Cart, navigation back to catalog (PRD §5.4)
- `src/components/QuantitySelector`
- Invalid product ID handling → friendly not-found state (PRD §5.10)
- Fetch product by ID through API layer

## Expected Result

Valid ID renders full details. Invalid ID shows friendly not-found state. Add to Cart uses selected quantity and merges with existing cart entry.

## Requirement Basis

- PRD §5.4, §5.10
- SRS FR-004, FR-010

---

# Phase 5 – Cart State & Persistence

## Objectives

Implement global cart state with derived totals and localStorage persistence.

## Tasks

- `src/context/CartContext.tsx`: `cartItems`, `addToCart`, `removeFromCart`, `increaseQuantity`, `decreaseQuantity`, `clearCart`; derived `totalItems`, `subtotal`, `tax`, `shipping`, `grandTotal` (PRD §8, SRS §6.2)
- `src/hooks/useCart.ts`: context consumer hook, throws outside provider
- `src/utils/storage.ts`: `shopsphere_cart` key; load/save/clear/validate; safe reset on invalid data (PRD §5.7, Rules §9)
- `src/utils/calculations.ts`: tax 10% of subtotal (2 decimals); shipping $0 if subtotal >= $100, else $9.99 — academic/demo policy per Design.md §3.17–3.18
- `src/utils/currency.ts`: price formatting via `Intl.NumberFormat` (USD, project/demo convention per Design.md §3.19)
- Duplicate prevention: adding an existing product increases quantity (PRD §5.5)

## Expected Result

Cart operations work. Totals are derived, never hardcoded. Cart persists across refresh. Corrupted localStorage is safely ignored and reset.

## Requirement Basis

- PRD §5.5–5.7, §8
- SRS FR-005, FR-006, FR-007, §5.2, §5.3, §6.2
- Rules.md §8 (state management), §9 (localStorage)

---

# Phase 6 – Cart Page

## Objectives

Implement the cart page with item management and summary.

## Tasks

- `src/pages/Cart`: item list, quantity controls, remove, clear cart, checkout link
- `src/components/CartItem`
- `src/components/CartSummary`: subtotal, tax, shipping, grand total
- Empty cart state with call to action

## Expected Result

Quantity never drops below 1 (except removal). Removing a product removes it entirely. Clear cart empties all items. Totals update correctly. Empty cart shows friendly state.

## Requirement Basis

- PRD §5.5, §5.6, §6
- SRS FR-005, FR-006

---

# Phase 7 – Checkout & Confirmation

## Objectives

Implement order review and simulated checkout completion.

## Tasks

- `src/pages/Checkout`: order review (products, quantities, item prices, subtotal, tax, shipping, grand total) (PRD §5.8)
- Simulated completion with success state — no real payment processing (PRD §5.8, Rules §14)
- Cart cleared after simulated completion

## Expected Result

Review matches cart totals. Completion shows a clear success state. Cart is cleared after completion.

## Requirement Basis

- PRD §5.8, §11 (out of scope: real payments)
- SRS FR-008
- Rules.md §14 (security: no payment information)

---

# Phase 8 – Polish & Final Verification

## Objectives

Responsive and accessibility audit, performance polish, and final verification.

## Tasks

- Responsive audit at 320px, 375px, 768px, 1024px, 1280px, 1440px (mobile-first)
- Accessibility audit: semantic HTML, labels, focus states, keyboard navigation (PRD §9, Rules §11)
- Lazy-load suitable pages (PRD §9)
- Framer Motion transitions per approved Design.md decisions
- Final `npm run build` and verification against PRD §12 Success Criteria

## Expected Result

All PRD §12 success criteria pass. No console errors. Build succeeds cleanly.

## Requirement Basis

- PRD §9 (non-functional), §12 (success criteria)
- SRS NFR-001 through NFR-005
- Rules.md §11 (accessibility), §17 (testing)

---

# Post-Development Redesign & Optimization (2026-12-01)

## Objectives

Redesign the completed application (premium minimalist futuristic UI/UX, animations, responsiveness, performance, accessibility) while strictly preserving every existing feature, then sync all documentation with the actual implementation.

## Constraints (approved by user)

- No neon/glow/excessive gradients/gaming visuals; no backend, auth, or real payments.
- No new animation libraries (Framer Motion already in stack).
- Preserve: Fake Store API, 300ms debounced search, category filter, cart + localStorage, tax 10% / shipping $9.99 (free ≥ $100), simulated checkout, lazy routes, loading/error states.
- Present audit + plan before changes (done, approved), honest PASS/FAIL reporting.

## Stages

### Stage 1 – Audit

Full audit of source, build, and all six markdown docs. Findings: build was FAILING with 7 TypeScript errors (contradicting Memory.md's "Build: PASS"), `<Toaster/>` was never mounted, `useProducts` had a response race, checkout labels were not associated with inputs, dead dependency `src/utils/validation.ts` and unused deps `esbuild` / `@typescript-eslint/utils`.

### Stage 2 – Design System

Fixed all 7 TS errors; deleted dead `validation.ts`; removed unused deps; added `@fontsource-variable/inter`. Design tokens written into `tailwind.config.js` (primary/ink scales, 3-tier shadows, `ease-premium`, duration fast/base/slow). Rewrote `src/index.css` (Inter, `:focus-visible`, reduced-motion, selection). Restyled `Button` (added `ghost` variant), `SearchBar`, `EmptyState`; mounted styled Toaster in `App.tsx`.

### Stage 3 – Homepage

Created `src/animations/variants.ts` (shared motion conventions). New `Hero` and `CategorySection` components, new `SortSelect`. Redesigned `Navbar` (sticky, SVG logo, active states, desktop/mobile search, animated cart badge, hamburger menu with `AnimatePresence`), `ProductCard` (memoized, stagger, hover lift, image fallback), `ProductGrid`, `CategoryFilter`, `Footer`. Rewrote `Home` (hero + categories + featured top-4 + catalog with URL-synced search/sort). Memoized `CartContext` value and handlers.

### Stage 4 – Inner Pages

Redesigned `ProductDetails`, `QuantitySelector`, `CartItem` (exit animations, per-unit price), `Cart` (`AnimatePresence` list, illustrated empty state), `CartSummary` (free-shipping nudge), `Checkout` (order review, proper `htmlFor`/`id` label associations, `aria-invalid`/`aria-describedby` errors, animated success screen, simulated 900ms submission), `NotFound`, `LoadingSkeleton`.

### Stage 5 – Animation

`MotionConfig reducedMotion="user"` in `MainLayout`; page transitions via `AnimatePresence mode="wait"` keyed by route; scroll reveals use `whileInView` + `once: true` (verified: do not replay); reduced-motion CSS collapses transitions to 0.01ms (verified in runtime test).

### Stage 6 – Optimization

API layer: 60s in-flight dedupe/cache + request-id race guard in `useProducts`. Images: `aspect-square` containers, `width`/`height` on card images, `loading="lazy"` + `decoding="async"` (CLS-safe). Bundle: index chunk 318.59 kB / 104.80 kB gzip, CSS 31.38 kB / 6.47 kB gzip; all five routes lazy-loaded. Responsive verified at 375/768/1024/1440 with zero horizontal overflow. Memoization audit: `ProductCard`, `ProductGrid`, `CartContext` value.

### Stage 7 – Verification

- `npm run build` — PASS (432 modules, no TS errors)
- `npm run lint` — PASS (0 errors, 0 warnings, `--max-warnings 0`)
- Runtime suite `tests/runtime-check.mjs` (puppeteer-core + system Chrome): **44/44 PASS** — hero/categories/featured/catalog render, Inter applied, search filters + syncs to URL + clears, sort ascending verified by price order, category filter, add-to-cart toast + badge, localStorage persistence across reload, cart totals + 10% tax math, checkout validation (7 alerts) + success + cart/storage cleared, product details + invalid ID + 404, no overflow at 375/768/1024/1440, mobile menu/search, reduced motion, label association, keyboard focus, image alt attributes — and **0 console errors** on every viewport.
- Same suite on Microsoft Edge: **44/44 PASS**.
- NOT TESTED: Firefox/Safari (not installed), real devices, Lighthouse audit, visual/pixel review.

### Addendum (2026-12-01) — Dark/light mode

Approved PRD §10 stretch feature, requested directly. Class-based theming: `darkMode: 'class'` in `tailwind.config.js`, `ThemeProvider` + `useTheme`, navbar sun/moon toggle (desktop + mobile), `shopsphere_theme` persistence with a no-flash pre-paint script in `index.html`, OS `prefers-color-scheme` fallback, theme-aware Toaster, and `dark:` variants across every component and page (forms got explicit `bg-white dark:bg-slate-800`). One notable trap: the long-running dev server kept compiling `dark:` as media queries (Tailwind default) until restarted, which masked the toggle — restart the dev server after any `tailwind.config.js` change. Verified: build PASS, lint PASS, new `tests/theme-check.mjs` 14/14 PASS, runtime 44/44, pages 22/22, hero ALL PASS, screenshots reviewed in both modes. Docs synced (Design.md §3.24, PRD §10, Architecture §4, Memory.md).

### Stage 8 – Documentation Sync

Updated `Design.md` (font/shadow/button/card/input/focus/animation/image decisions + new §3.21–3.23), `Architecture.md` (stack, folder structure, API cache + URL state notes), `PRD.md` (§5.3 search annotation, §10 sorting marked implemented), `Rules.md` (test-only dependency exception), `Phases.md` (this section), `Memory.md`.

### Addendum (2026-12-01) — About / Contact / Career pages

On direct user request, three static pages were added: `/about` (story, values, stats, tech stack), `/contact` (info cards + yup-validated form with simulated submission), `/career` (perks, demo positions with toast-based Apply, CTA to Contact). All three are lazy-loaded, linked in the desktop navbar, mobile menu, and footer; the header breakpoint shifted from `md` to `lg` to fit 5 nav links. Verified: build PASS, lint PASS, `tests/pages-check.mjs` 22/22 PASS, full runtime suite still 44/44 PASS. Docs synced (PRD §6/§7, Architecture §4, Memory.md).

---

## Plan Status

Phases 1–8 constitute the proposed development plan approved on 2026-08-18. Phases must be implemented in order, and each phase must be verified before moving to the next. The Post-Development Redesign & Optimization section records the additional work approved and completed on 2026-12-01.