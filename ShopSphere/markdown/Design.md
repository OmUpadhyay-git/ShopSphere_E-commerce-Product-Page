# ShopSphere – Design System

## 1. Verified Design Requirements

### 1.1 Design Objective

ShopSphere should have a modern, clean, trustworthy e-commerce interface.

The design should feel like a real shopping application rather than a basic student CRUD project.

The interface should prioritize:

- Product visibility
- Easy navigation
- Clear pricing
- Simple cart interaction
- Mobile responsiveness
- Visual consistency

### 1.2 Design Direction

Style:

Modern Minimal E-commerce

Characteristics:

- Clean layouts
- Generous spacing
- Rounded cards
- Subtle shadows
- Clear typography
- Strong product imagery
- Minimal visual clutter
- Smooth interactions

Avoid:

- Excessive gradients
- Excessive animations
- Too many colors
- Large decorative elements
- Cluttered interfaces

### 1.3 Responsive Testing Requirements

Verified from the agent specification (direct user instruction):

- Mobile-first design.
- Test at minimum: 320px, 375px, 768px, 1024px, 1280px, 1440px.
- Check for: horizontal overflow, broken grids, navbar issues, product card problems, cart layout issues, checkout layout issues, button overflow, typography problems.

### 1.4 Accessibility Requirements

Verified from PRD.md and Rules.md:

- Semantic HTML
- Accessible buttons and links
- Proper form labels
- Keyboard-friendly controls
- Appropriate ARIA attributes where required
- Visible focus states
- No clickable `<div>` elements where a button or link is appropriate

---

## 2. Existing Design Decisions

### 2.1 Documented Decisions

- Use a neutral base with one primary brand color.
- Primary: `#2563EB` — VERIFIED (explicitly documented in this file)

### 2.2 Recovered from Previous Implementation

These decisions were recovered from the deleted implementation (git commit `91156f5`). Status is marked per item:

- Secondary color: `#64748B` (Tailwind slate-500) — APPROVED (Decision 3.1)
- Tailwind CSS v3 as the styling system — VERIFIED (Architecture.md §2 mandates Tailwind; v3 recovered, version confirmed at Phase 0)
- Application title: `ShopSphere - E-commerce Store` — pending approval (non-design, recorded in Memory.md)
- Routes `/`, `/product/:id`, `/cart`, `/checkout`, `*` via `createBrowserRouter` — approved via Phases.md Phase 2 approval
- Dependency set and versions — pending confirmation at Phase 0 (recorded in Memory.md)
- ESLint 8 (`.eslintrc.cjs`) + Prettier 3 configuration — pending confirmation at Phase 0

---

## 3. Approved Design Decisions

The following decisions were previously unspecified. All 20 were reviewed individually and APPROVED by the user on 2026-08-18.

Classification legend:

- VERIFIED — explicitly defined in PRD/SRS/Architecture/Rules/Design
- DERIVED — logically derived from an existing requirement
- PROPOSED — a design/implementation decision not explicitly specified

### 3.1 Secondary Color — PROPOSED (recovered, approved)

`#64748B` (Tailwind slate-500). Used for secondary buttons, links, and supporting UI.

### 3.2 Neutral Color Scale — PROPOSED

Tailwind default slate scale (`slate-50` through `slate-900`) for backgrounds, borders, and text. Rationale: Tailwind is the mandated styling system; the slate family is already present via the secondary color.

### 3.3 Semantic Colors — PROPOSED

Tailwind defaults: `green-600` (success), `red-600` (danger), `amber-500` (warning). Required for button states (Rules.md §10) and error handling (PRD.md §5.10).

### 3.4 Font Family — PROPOSED (superseded during redesign)

**Current implementation (approved 2026-12-01):** Inter, self-hosted via the `@fontsource-variable/inter` npm package (variable font, no external font CDN, works offline). Font stack in `tailwind.config.js`: `"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Letter-spacing tightened for headings (`tracking-tight` -0.02em, `tracking-tighter` -0.04em).

Original decision was the Tailwind default system stack; superseded by the approved self-hosted Inter choice during the post-development redesign.

### 3.5 Typography Scale — PROPOSED

Tailwind default type scale: body `text-sm`/`text-base`, headings `text-lg` through `text-4xl`.

### 3.6 Spacing System — PROPOSED

Tailwind default spacing scale (4px base, 0.25rem increments).

### 3.7 Border Radius — PROPOSED

`rounded-lg` for buttons and inputs; `rounded-xl` for images/inner elements; `rounded-2xl` for cards and panels; `rounded-3xl` for large section containers (empty states, success screens).

### 3.8 Shadows — PROPOSED (refined during redesign)

3-tier shadow system defined in `tailwind.config.js` (subtle by default, elevated on interaction, tinted with the ink scale so shadows read as neutral rather than gray):

- `shadow-card` — default resting cards
- `shadow-card-hover` — cards on hover (paired with a slight lift)
- `shadow-elevated` / `shadow-elevated-lg` — sticky summaries, popovers, badges

All shadows stay low-opacity; no glow effects.

### 3.9 Button Styles — PROPOSED

Shared `Button` component with variants `primary` | `secondary` | `danger` | `ghost` and sizes `sm` | `md` | `lg`. Primary: filled `#2563EB`, white text, `rounded-lg`, hover `primary-700`. All variants: `transition-all duration-base ease-premium`, `focus-visible` outline 2px `#2563EB` with 2px offset, `active:scale-[0.98]`, disabled (`opacity-70`, `cursor-not-allowed`), and loading (spinner, blocks double-submit) states defined.

### 3.10 Card Styles — PROPOSED

White background, `rounded-2xl`, `border border-slate-200`, `shadow-card`; `shadow-card-hover` with a `-translate-y` lift and image scale (`group-hover:scale-105`) on hover. Image area is a fixed `aspect-square` container (CLS-safe); product title, category chip, rating, price, and Add-to-Cart action laid out below.

### 3.11 Input Styles — PROPOSED

`border-slate-200`, `rounded-lg`, `px-3.5 py-2.5`, placeholder `text-slate-400`; hover `border-slate-300`; focus: `border-primary` + `focus:ring-4 focus:ring-primary/10` (soft halo, no layout shift). Error state: `border-red-400` + `focus:ring-red-100` with an inline message linked via `aria-describedby`/`role="alert"`. Always paired with a label (Rules.md §11).

### 3.12 Responsive Breakpoints — PROPOSED

Tailwind default breakpoints: sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1536px. Test widths 320–1440 are verified requirements (Design.md §1.3).

### 3.13 Focus States — PROPOSED

Global `:focus-visible` style in `src/index.css`: 2px `#2563EB` outline with 2px offset on all interactive elements; inputs additionally use the 4px soft focus ring from §3.11. Never `focus:`-only (no mouse-click rings), never `outline: none` without a replacement. Requirement "visible focus states" is verified (PRD.md §9, Rules.md §11) and was confirmed by keyboard test (Tab reaches interactive elements with `outline-style: solid`).

### 3.14 Loading / Skeleton Behavior — PROPOSED

Skeleton loaders using Tailwind `animate-pulse` slate-200 blocks shaped like cards and grid cells; disabled buttons with spinner while loading. Requirement "skeleton loaders, loading indicators, disabled states" is verified (PRD.md §5.9, SRS FR-009).

### 3.15 Error / Empty State UI — PROPOSED

- API error: icon + friendly message + Retry button (no stack traces).
- Empty search results: icon + message + clear-search action.
- Empty cart: icon + message + "Start Shopping" action.

Requirement "graceful, friendly, no stack traces, retry" is verified (PRD.md §5.10, SRS FR-010, Rules.md §7).

### 3.16 Animation Behavior — PROPOSED (refined during redesign)

Conventions centralized in `src/animations/variants.ts`:

- **Durations:** `duration-fast` 150ms (micro-interactions), `duration-base` 200ms (standard transitions), `duration-slow` 300ms (emphasis) — defined in `tailwind.config.js`.
- **Easing:** `ease-premium` = `cubic-bezier(0.22, 1, 0.36, 1)` (controlled deceleration) for all transitions and Framer Motion sequences.
- **Page transitions:** fade + 12px slide under `AnimatePresence mode="wait"` in `MainLayout`, keyed by route.
- **Entrance choreography:** staggered container/item variants for hero, sections, product rows, cart items, and checkout panels.
- **Scroll reveals:** `whileInView` with `once: true` (elements do not replay on scroll-back).
- **Micro-interactions:** cart badge bump, button `active:scale-[0.98]`, card hover lift, "Added to cart" button feedback.
- **Reduced motion:** `MotionConfig reducedMotion="user"` (framer) + global CSS `prefers-reduced-motion: reduce` block collapsing transitions/animations to 0.01ms.
- **Rule:** no animation may delay or block interaction; nothing exceeds 300ms for UI feedback.

Direction ("smooth interactions", "avoid excessive animations") is verified (Design.md §1.2); Framer Motion is mandated (Architecture.md §2). No glow, neon, parallax, or infinite decorative loops.

### 3.17 Tax Policy — PROPOSED (academic/demo policy)

10% of subtotal, calculated in `src/utils/calculations.ts`, rounded to 2 decimal places, displayed as a separate line item in cart summary and checkout. This is an academic/demo policy because the checkout is simulated (PRD.md §5.8, §11). Requirement "tax derived from cart state, never hardcoded" is verified (PRD.md §5.6, SRS FR-006); the rate itself is a project/demo convention. No real-world tax assumptions.

### 3.18 Shipping Policy — PROPOSED (academic/demo policy)

$0 when subtotal is >= $100; otherwise $9.99. Calculated in `src/utils/calculations.ts`, displayed as a separate line item in cart summary and checkout. Explicitly an academic/demo policy because the checkout is simulated (PRD.md §5.8, §11) and real shipping integration is out of scope (PRD.md §11). No real-world shipping assumptions.

### 3.19 Currency & Price Formatting — PROPOSED

Currency: USD — PROPOSED (project/demo convention). The SRS defines `price: number` (SRS §5.1) and does NOT specify a currency (SRS §6.1 lists endpoints only); therefore USD is a project/demo convention, not verified and not derived.

Price formatting: `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` via `formatCurrency()` in `src/utils/currency.ts`; 2 decimals, `$` prefix. Requirement "clear pricing" is verified (Design.md §1.1).

### 3.20 Product Image Behavior — PROPOSED

`object-contain` (never crops product art) inside a fixed `aspect-square` container with light `p-*` padding and `bg-slate-50` backdrop, on product cards, details, cart lines, and checkout review. `alt` text from the product title on meaningful images; `alt=""` + `aria-hidden` on decorative duplicates (thumbnail links repeat an adjacent text link). `loading="lazy"` + `decoding="async"` everywhere, `width`/`height` attributes on card images to prevent CLS. Broken-image fallback icon ("Image unavailable") implemented in `ProductCard` (onError state).

### 3.21 Product Sorting — APPROVED STRETCH FEATURE

Client-side sort select above the catalog with options: **Featured** (default API order), **Price: Low → High**, **Price: High → Low**, **Top Rated** (rating desc). `SortSelect` component (`id="sort-products"`), applies after search/category filtering. Approved as a PRD §10 stretch feature during the post-development redesign (2026-12-01).

### 3.22 Search UX & URL State — PROPOSED (implemented during redesign)

Search is debounced 300ms (PRD §5.3) and matches product **title or category**, case-insensitively. The query lives in the `?q=` URL parameter (`history.replace`, no history spam) — the Navbar input (desktop + mobile) and the catalog SearchBar are two-way synced through it, so search survives reload, back/forward, and deep links (`/?q=jacket`). The navbar input filters live while typing (not on Enter only).

### 3.23 Toast Notifications — PROPOSED

`react-hot-toast` `<Toaster/>` mounted once in `src/App.tsx` (styled variant, top-right on desktop, top-center on mobile). Success toast on add-to-cart; the underlying button also shows inline "Added" feedback so the action is never toast-dependent.

### 3.24 Dark / Light Mode — APPROVED STRETCH FEATURE (implemented 2026-12-01)

Class-based theming (`darkMode: 'class'` in `tailwind.config.js`): a `.dark` class on `<html>` drives every `dark:` variant. A sun/moon toggle in the navbar (desktop + mobile menu) flips the theme; the choice persists in `localStorage` (`shopsphere_theme`) and is applied by a pre-paint inline script in `index.html` so there is no flash of the wrong theme. With nothing stored, the app follows the OS `prefers-color-scheme`. Dark palette: `slate-950` page, `slate-900` cards/header/footer, `slate-800` inputs/skeletons, borders `slate-800`/`slate-700`, text mapped one step lighter (`slate-50/100/300/400`). Brand `#2563EB` is unchanged in both modes; the toaster is theme-aware. Forms use explicit `bg-white dark:bg-slate-800` (never rely on the UA default, which paints `#3b3b3b` under `color-scheme: dark`). Verified by `tests/theme-check.mjs`.

---

## 4. Reconciliation Note

This document was originally committed truncated (ended at `Primary: #2563EB`) and wrapped in code fences. It was restructured into Verified / Existing / Missing sections on 2026-08-18. The 20 previously-missing decisions were individually reviewed and approved on 2026-08-18 and are recorded in Section 3 with their classifications. Nothing in this document is fabricated: every value is either documented, recovered from the project's own git history, or approved as a project/demo convention.

Post-development redesign (2026-12-01): sections 3.4, 3.7–3.11, 3.13, 3.16, and 3.20 were updated to match the implemented redesign (self-hosted Inter, 3-tier shadows, refined focus/animation/image rules); sections 3.21–3.24 record newly implemented, approved behavior (sorting, URL-synced search, toaster, dark/light mode). Primary `#2563EB` and secondary `#64748B` are unchanged.