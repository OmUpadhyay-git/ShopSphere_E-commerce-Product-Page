import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiCheck, FiShoppingCart, FiShield, FiTruck, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getProductById } from '../../services/api';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';
import { RatingStars } from '../../components/RatingStars/RatingStars';
import { QuantitySelector } from '../../components/QuantitySelector/QuantitySelector';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { EASE, staggerContainer, staggerItem } from '../../animations/variants';

const perks = [
  { icon: FiTruck, label: 'Free shipping over $100' },
  { icon: FiRefreshCw, label: '30-day easy returns' },
  { icon: FiShield, label: 'Secure demo checkout' },
];

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      setQuantity(1);
      setImageFailed(false);
      try {
        const data = await getProductById(Number(id));
        if (!cancelled) {
          setProduct(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Product not found';
          setError(message);
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  function handleAddToCart() {
    if (product) {
      addToCart(product, quantity);
      toast.success(`${quantity}x ${product.title} added to cart`);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1600);
    }
  }

  if (loading) {
    return (
      <div>
        <BackLink />
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="space-y-4">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-10 w-1/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div>
        <BackLink />
        <div className="mt-8">
          <EmptyState type="error" message={error ?? 'Product not found.'} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <BackLink />

      <motion.div
        className="mt-8 grid gap-8 md:grid-cols-2 md:gap-10"
        initial="initial"
        animate="animate"
        variants={staggerContainer(0.08)}
      >
        {/* Image */}
        <motion.div
          variants={staggerItem}
          className="flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-card"
        >
          {imageFailed ? (
            <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600">
              <span className="text-sm">Image unavailable</span>
            </div>
          ) : (
            <motion.img
              key={product.id}
              src={product.image}
              alt={product.title}
              width={400}
              height={400}
              loading="eager"
              decoding="async"
              onError={() => setImageFailed(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="max-h-[26rem] w-full object-contain"
            />
          )}
        </motion.div>

        {/* Details */}
        <motion.div variants={staggerItem} className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            {product.category}
          </span>

          <h1 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-ink-950 dark:text-slate-50 sm:text-3xl">
            {product.title}
          </h1>

          <div className="mt-3">
            <RatingStars rate={product.rating.rate} count={product.rating.count} />
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {product.description}
          </p>

          <div className="mt-7">
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Quantity
            </span>
            <QuantitySelector
              value={quantity}
              onChange={setQuantity}
              label="Quantity"
            />
          </div>

          <Button
            size="lg"
            className="mt-6 w-full sm:w-auto sm:min-w-[16rem]"
            onClick={handleAddToCart}
            aria-label={`Add ${quantity} ${product.title} to cart`}
          >
            {added ? (
              <>
                <FiCheck className="h-5 w-5" />
                Added to cart
              </>
            ) : (
              <>
                <FiShoppingCart className="h-5 w-5" />
                Add to Cart — {formatCurrency(product.price * quantity)}
              </>
            )}
          </Button>

          {/* Trust perks */}
          <ul className="mt-8 grid gap-3 border-t border-slate-200 dark:border-slate-800 pt-6 sm:grid-cols-3">
            {perks.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors duration-fast hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50"
    >
      <FiArrowLeft className="h-4 w-4" />
      Back to products
    </Link>
  );
}
