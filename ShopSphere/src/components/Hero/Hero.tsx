import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiShoppingBag } from 'react-icons/fi';
import type { Product } from '../../types/product';
import {
  EASE,
  staggerContainer,
  staggerItem,
} from '../../animations/variants';

interface HeroProps {
  products: Product[];
}

/** Fisher–Yates shuffle on a copy — never mutates the input array. */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Homepage hero: headline, supporting copy, CTAs and a composed collage
 * built from real products returned by the API (no stock imagery).
 */
export function Hero({ products }: HeroProps) {
  // Random 4-product collage, re-rolled on each page visit. Memoized on
  // `products` so it stays stable across re-renders (no flicker).
  const collage = useMemo(
    () => (products.length > 0 ? shuffle(products).slice(0, 4) : []),
    [products],
  );
  // Keep the collage footprint stable before products arrive (prevents CLS).
  const tiles = collage.length > 0 ? collage : [null, null, null, null];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-primary-50/60 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-primary-950/40"
    >
      {/* Subtle corner glow — decorative, pointer-events-none, aria-hidden */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
        {/* Copy */}
        <motion.div
          initial="initial"
          animate="animate"
          variants={staggerContainer(0.08, 0.1)}
        >
          <motion.span
            variants={staggerItem}
            className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-primary-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-700 dark:border-primary-500/30 dark:bg-primary-500/15 dark:text-primary-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Curated for you
          </motion.span>

          <motion.h1
            id="hero-heading"
            variants={staggerItem}
            className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-ink-950 sm:text-4xl lg:text-5xl dark:text-slate-50"
          >
            Everything you love,
            <br />
            <span className="text-primary">all in one sphere.</span>
          </motion.h1>

          <motion.p
            variants={staggerItem}
            className="mt-4 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
          >
            Discover electronics, fashion and jewelry from a catalog that
            loads fast, filters smart, and keeps your cart exactly where you
            left it.
          </motion.p>

          <motion.div
            variants={staggerItem}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/?sort=rating"
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-base ease-premium hover:bg-primary-700 hover:shadow-elevated active:scale-[0.98]"
            >
              Shop best rated
              <FiArrowRight className="h-4 w-4 transition-transform duration-base ease-premium group-hover:translate-x-1" />
            </Link>
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-all duration-base ease-premium hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700"
            >
              <FiShoppingBag className="h-4 w-4" />
              Browse catalog
            </a>
          </motion.div>

          <motion.dl
            variants={staggerItem}
            className="mt-10 grid max-w-sm grid-cols-3 gap-6 border-t border-slate-200 pt-6 dark:border-slate-800"
          >
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Products
              </dt>
              <dd className="mt-1 text-xl font-bold text-ink-950 dark:text-slate-50">
                20+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Categories
              </dt>
              <dd className="mt-1 text-xl font-bold text-ink-950 dark:text-slate-50">
                4
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Free ship
              </dt>
              <dd className="mt-1 text-xl font-bold text-ink-950 dark:text-slate-50">
                $100+
              </dd>
            </div>
          </motion.dl>
        </motion.div>

        {/* Product collage — real API product imagery */}
        <motion.div
          className="relative mx-auto hidden w-full max-w-lg lg:block"
          initial="initial"
          animate="animate"
          variants={staggerContainer(0.1, 0.25)}
          aria-hidden="true"
        >
          <div className="grid grid-cols-2 gap-4">
            {tiles.map((product, index) => (
              <motion.div
                key={product?.id ?? `placeholder-${index}`}
                variants={staggerItem}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 ${
                  index % 2 === 1 ? 'translate-y-6' : ''
                }`}
              >
                <div className="aspect-square bg-slate-50 p-5 dark:bg-slate-800">
                  {product ? (
                    <img
                      src={product.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div
                      className="h-full w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Floating price chip */}
          <motion.div
            variants={staggerItem}
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-elevated dark:border-slate-700 dark:bg-slate-800"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Free shipping on orders over
            </p>
            <p className="text-sm font-bold text-ink-950 dark:text-slate-50">
              $100.00
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
