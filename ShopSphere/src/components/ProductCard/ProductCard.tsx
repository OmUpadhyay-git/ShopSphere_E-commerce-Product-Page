import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheck, FiImage, FiShoppingCart } from 'react-icons/fi';
import { motion } from 'framer-motion';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currency';
import { RatingStars } from '../RatingStars/RatingStars';
import { Button } from '../Button/Button';
import { EASE } from '../../animations/variants';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  /** Index used to stagger entrance within a grid. */
  index?: number;
}

function ProductCardBase({ product, onAddToCart, index = 0 }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [added, setAdded] = useState(false);

  // Row-based stagger: cards in the same grid row enter together.
  const delay = Math.min(Math.floor(index / 4), 3) * 0.06;

  const cardVariants = {
    initial: { opacity: 0, y: 14 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: EASE, delay },
    },
  };

  function handleAdd() {
    onAddToCart?.(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return (
    <motion.article
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover={{ y: -6, transition: { duration: 0.2, ease: EASE } }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-shadow duration-base ease-premium hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Image */}
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-slate-50 dark:bg-slate-800"
        tabIndex={-1}
        aria-hidden="true"
      >
        {imageFailed ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600">
            <FiImage className="h-10 w-10" />
            <span className="text-xs">Image unavailable</span>
          </span>
        ) : (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            width={300}
            height={300}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain p-6 transition-transform duration-slow ease-premium group-hover:scale-105"
          />
        )}
        {/* Category chip */}
        <span className="absolute left-3 top-3 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-600 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300">
          {product.category}
        </span>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/product/${product.id}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink-950 transition-colors duration-fast hover:text-primary dark:text-slate-100">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2">
          <RatingStars rate={product.rating.rate} count={product.rating.count} />
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-ink-950 dark:text-slate-50">
            {formatCurrency(product.price)}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <Button
            className="w-full"
            onClick={handleAdd}
            aria-label={`Add ${product.title} to cart`}
          >
            {added ? (
              <>
                <FiCheck className="h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <FiShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Memoized: grids of 20+ cards should not re-render when unrelated
 * page state (search text, toasts) changes.
 */
export const ProductCard = memo(ProductCardBase);
