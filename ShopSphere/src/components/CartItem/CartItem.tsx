import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTrash2 } from 'react-icons/fi';
import type { CartItem as CartItemType } from '../../types/product';
import { formatCurrency } from '../../utils/currency';
import { QuantitySelector } from '../QuantitySelector/QuantitySelector';
import { EASE } from '../../animations/variants';

interface CartItemProps {
  item: CartItemType;
  onIncrease: (productId: number) => void;
  onDecrease: (productId: number) => void;
  onRemove: (productId: number) => void;
}

/**
 * Wrapped by <AnimatePresence> in the Cart page — the `exit` variant plays
 * when the parent removes this item from the list.
 */
export function CartItem({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemProps) {
  const { product, quantity } = item;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="overflow-hidden"
    >
      <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:gap-6 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <Link
          to={`/product/${product.id}`}
          className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-28 sm:w-28 dark:border-slate-800 dark:bg-slate-800"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={product.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-2"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                to={`/product/${product.id}`}
                className="line-clamp-2 text-sm font-semibold leading-snug text-ink-950 transition-colors duration-fast hover:text-primary sm:text-base dark:text-slate-100"
              >
                {product.title}
              </Link>
              <p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">
                {product.category}
              </p>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {formatCurrency(product.price)} each
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRemove(product.id)}
              className="rounded-lg p-2 text-slate-400 transition-all duration-fast hover:bg-red-50 hover:text-red-600 active:scale-95 dark:text-slate-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
              aria-label={`Remove ${product.title} from cart`}
            >
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <QuantitySelector
              value={quantity}
              onChange={(val) => {
                if (val > quantity) onIncrease(product.id);
                else onDecrease(product.id);
              }}
              label={`Quantity for ${product.title}`}
            />

            <span className="text-base font-bold tracking-tight text-ink-950 sm:text-lg dark:text-slate-50">
              {formatCurrency(product.price * quantity)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
