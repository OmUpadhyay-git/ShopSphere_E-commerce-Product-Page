import { motion } from 'framer-motion';
import {
  FiChevronRight,
  FiWatch,
  FiGift,
  FiShoppingBag,
  FiGrid,
} from 'react-icons/fi';
import type { ComponentType } from 'react';
import {
  staggerContainer,
  staggerItem,
  viewportOnce,
} from '../../animations/variants';

interface CategorySectionProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
}

/** Icon per known Fake Store API category, with a neutral fallback. */
const categoryIcons: Record<string, ComponentType<{ className?: string }>> = {
  electronics: FiWatch,
  jewelery: FiGift,
  "men's clothing": FiShoppingBag,
  "women's clothing": FiGrid,
};

function formatLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

/**
 * Shop-by-category tiles built from the real categories returned by the
 * API. Selecting a tile filters the catalog below.
 */
export function CategorySection({
  categories,
  selected,
  onSelect,
}: CategorySectionProps) {
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="categories-heading">
      <div className="flex items-end justify-between">
        <div>
          <h2
            id="categories-heading"
            className="text-xl font-bold tracking-tight text-ink-950 sm:text-2xl dark:text-slate-50"
          >
            Shop by category
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Jump straight to what you are looking for.
          </p>
        </div>
      </div>

      <motion.div
        className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        initial="initial"
        whileInView="animate"
        viewport={viewportOnce}
        variants={staggerContainer(0.07)}
      >
        {categories.map((category) => {
          const Icon = categoryIcons[category] ?? FiGrid;
          const isActive = selected === category;
          return (
            <motion.button
              key={category}
              type="button"
              variants={staggerItem}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                onSelect(isActive ? '' : category);
                document
                  .getElementById('catalog')
                  ?.scrollIntoView({ block: 'start' });
              }}
              aria-pressed={isActive}
              className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors duration-base ease-premium sm:p-5 ${
                isActive
                  ? 'border-primary bg-primary-50 dark:bg-primary-500/15'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-base ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-primary-50 group-hover:text-primary dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-primary-500/15 dark:group-hover:text-primary-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink-950 dark:text-slate-100">
                    {formatLabel(category)}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    {isActive ? 'Selected' : 'View products'}
                  </span>
                </span>
              </span>
              <FiChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-base ease-premium group-hover:translate-x-0.5 dark:text-slate-500" />
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}
