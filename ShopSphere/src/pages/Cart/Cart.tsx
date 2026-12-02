import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../hooks/useCart';
import { CartItem } from '../../components/CartItem/CartItem';
import { CartSummary } from '../../components/CartSummary/CartSummary';
import { Button } from '../../components/Button/Button';
import { EASE, staggerContainer, staggerItem } from '../../animations/variants';

export function Cart() {
  const {
    items,
    totalItems,
    subtotal,
    tax,
    shipping,
    grandTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-6 py-20 text-center"
      >
        {/* Illustration: stacked empty slots */}
        <div aria-hidden="true" className="relative mb-6">
          <div className="flex h-20 w-28 flex-col gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-card">
            <span className="h-2 w-12 rounded-full bg-slate-100 dark:bg-slate-800" />
            <span className="h-2 w-16 rounded-full bg-slate-100 dark:bg-slate-800" />
            <span className="h-2 w-10 rounded-full bg-slate-100 dark:bg-slate-800" />
          </div>
          <span className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-elevated">
            <FiShoppingBag className="h-5 w-5" />
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
          Your cart is empty
        </h1>
        <p className="mt-2 max-w-sm text-slate-600 dark:text-slate-300">
          Browse the catalog and add something you love — your cart is saved
          even if you close the tab.
        </p>
        <Link to="/" className="mt-7">
          <Button size="lg">
            Start Shopping
            <FiArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer(0.08)}
    >
      <motion.div
        variants={staggerItem}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} ready for
            checkout
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearCart}>
          Clear Cart
        </Button>
      </motion.div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <motion.div
          variants={staggerItem}
          className="space-y-4 lg:col-span-2"
        >
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <CartItem
                key={item.product.id}
                item={item}
                onIncrease={increaseQuantity}
                onDecrease={decreaseQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </AnimatePresence>

          <motion.div variants={staggerItem}>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors duration-fast hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50"
            >
              Continue shopping
            </Link>
          </motion.div>
        </motion.div>

        <motion.div variants={staggerItem} className="lg:col-span-1">
          <CartSummary
            subtotal={subtotal}
            tax={tax}
            shipping={shipping}
            grandTotal={grandTotal}
            totalItems={totalItems}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
