import { Link } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { formatCurrency } from '../../utils/currency';

interface CartSummaryProps {
  subtotal: number;
  tax: number;
  shipping: number;
  grandTotal: number;
  totalItems: number;
}

export function CartSummary({
  subtotal,
  tax,
  shipping,
  grandTotal,
  totalItems,
}: CartSummaryProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card lg:sticky lg:top-24 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-base font-bold tracking-tight text-ink-950 dark:text-slate-50">
        Order Summary
      </h2>

      <div className="mt-5 space-y-3.5">
        <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
          <span>Items ({totalItems})</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {formatCurrency(subtotal)}
          </span>
        </div>
        <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
          <span>Tax (10%)</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {formatCurrency(tax)}
          </span>
        </div>
        <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
          <span>Shipping</span>
          <span className="font-medium">
            {shipping === 0 ? (
              <span className="text-green-600 dark:text-green-400">Free</span>
            ) : (
              formatCurrency(shipping)
            )}
          </span>
        </div>

        {shipping > 0 && (
          <p className="rounded-lg bg-primary-50 px-3 py-2 text-xs text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
            Add {formatCurrency(100 - subtotal)} more to unlock free shipping.
          </p>
        )}

        <div className="border-t border-slate-200 pt-3.5 dark:border-slate-800">
          <div className="flex justify-between">
            <span className="text-sm font-semibold text-ink-950 dark:text-slate-100">
              Total
            </span>
            <span className="text-lg font-bold tracking-tight text-ink-950 dark:text-slate-50">
              {formatCurrency(grandTotal)}
            </span>
          </div>
        </div>
      </div>

      <Link
        to="/checkout"
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-base ease-premium hover:bg-primary-700 hover:shadow-elevated active:scale-[0.98]"
      >
        Proceed to Checkout
      </Link>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400 dark:text-slate-500">
        <FiLock className="h-3.5 w-3.5" aria-hidden="true" />
        Simulated checkout — no payment is processed
      </p>
    </div>
  );
}
