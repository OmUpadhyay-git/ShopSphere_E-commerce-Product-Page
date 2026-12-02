import { useState } from 'react';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/currency';
import { Button } from '../../components/Button/Button';
import { EASE, staggerContainer, staggerItem } from '../../animations/variants';

const checkoutSchema = yup.object({
  fullName: yup
    .string()
    .required('Full name is required')
    .min(2, 'Full name must be at least 2 characters'),
  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),
  address: yup
    .string()
    .required('Address is required')
    .min(5, 'Address must be at least 5 characters'),
  city: yup
    .string()
    .required('City is required')
    .min(2, 'City must be at least 2 characters'),
  postalCode: yup
    .string()
    .required('Postal code is required')
    .min(3, 'Postal code must be at least 3 characters'),
  country: yup
    .string()
    .required('Country is required')
    .min(2, 'Country must be at least 2 characters'),
});

const fields: {
  name: string;
  label: string;
  type: string;
  autoComplete: string;
  placeholder: string;
}[] = [
  {
    name: 'fullName',
    label: 'Full name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Jane Doe',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'jane@example.com',
  },
  {
    name: 'address',
    label: 'Address',
    type: 'text',
    autoComplete: 'street-address',
    placeholder: '123 Main Street',
  },
  {
    name: 'city',
    label: 'City',
    type: 'text',
    autoComplete: 'address-level2',
    placeholder: 'Springfield',
  },
  {
    name: 'postalCode',
    label: 'Postal code',
    type: 'text',
    autoComplete: 'postal-code',
    placeholder: '12345',
  },
  {
    name: 'country',
    label: 'Country',
    type: 'text',
    autoComplete: 'country-name',
    placeholder: 'United States',
  },
];

export function Checkout() {
  const { items, totalItems, subtotal, tax, shipping, grandTotal, clearCart } =
    useCart();

  const [completed, setCompleted] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = async (): Promise<boolean> => {
    setFormErrors({});
    try {
      await checkoutSchema.validate(formData, { abortEarly: false });
      return true;
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const errors: Record<string, string> = {};
        err.inner.forEach((issue) => {
          if (issue.path && !errors[issue.path]) {
            errors[issue.path] = issue.message;
          }
        });
        setFormErrors(errors);
      }
      return false;
    }
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!(await validateForm())) return;

    setIsSubmitting(true);
    // Simulated order submission — no real payment is processed.
    await new Promise((resolve) => setTimeout(resolve, 900));
    clearCart();
    setCompleted(true);
    setIsSubmitting(false);
  }

  if (items.length === 0 && !completed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-6 py-20 text-center"
      >
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
          <FiShoppingBag className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
          No items to checkout
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Add some products first.</p>
        <Link to="/" className="mt-7">
          <Button size="lg">Start Shopping</Button>
        </Link>
      </motion.div>
    );
  }

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-16 text-center shadow-card"
      >
        <motion.span
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4, ease: EASE }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50 dark:bg-green-500/15 text-green-600 dark:text-green-400"
        >
          <FiCheckCircle className="h-10 w-10" aria-hidden="true" />
        </motion.span>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
          Order confirmed!
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Thank you for your order. This is a demo checkout — no real payment
          was processed and nothing will be shipped.
        </p>
        <Link to="/" className="mt-8">
          <Button size="lg">Continue Shopping</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer(0.07)}
    >
      <motion.div variants={staggerItem}>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors duration-fast hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Review your order and complete the simulated checkout.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Left: review + customer info */}
          <div className="space-y-8 lg:col-span-2">
            {/* Order review */}
            <motion.section
              variants={staggerItem}
              aria-labelledby="order-review-heading"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="order-review-heading"
                  className="text-base font-bold tracking-tight text-ink-950 dark:text-slate-50"
                >
                  Order Review
                </h2>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </span>
              </div>

              <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <li
                    key={item.product.id}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
                      <img
                        src={item.product.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-semibold text-ink-950 dark:text-slate-50">
                          {item.product.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Qty {item.quantity} ×{' '}
                          {formatCurrency(item.product.price)}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-ink-950 dark:text-slate-50">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.section>

            {/* Customer information */}
            <motion.section
              variants={staggerItem}
              aria-labelledby="customer-info-heading"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
            >
              <h2
                id="customer-info-heading"
                className="text-base font-bold tracking-tight text-ink-950 dark:text-slate-50"
              >
                Customer Information
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Demo form — details are never stored or sent anywhere.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={field.name === 'address' ? 'sm:col-span-2' : ''}
                  >
                    <label
                      htmlFor={`checkout-${field.name}`}
                      className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`checkout-${field.name}`}
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      placeholder={field.placeholder}
                      value={formData[field.name]}
                      onChange={(e) =>
                        setFormData({ ...formData, [field.name]: e.target.value })
                      }
                      aria-invalid={Boolean(formErrors[field.name])}
                      aria-describedby={
                        formErrors[field.name]
                          ? `error-${field.name}`
                          : undefined
                      }
                      className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:bg-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-base ease-premium focus:outline-none focus:ring-4 ${
                        formErrors[field.name]
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 focus:border-primary focus:ring-primary/10'
                      }`}
                    />
                    {formErrors[field.name] && (
                      <p
                        id={`error-${field.name}`}
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        {formErrors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </motion.section>
          </div>

          {/* Right: summary */}
          <motion.aside
            variants={staggerItem}
            aria-labelledby="checkout-summary-heading"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card lg:sticky lg:top-24 lg:self-start"
          >
            <h2
              id="checkout-summary-heading"
              className="text-base font-bold tracking-tight text-ink-950 dark:text-slate-50"
            >
              Summary
            </h2>

            <div className="mt-5 space-y-3.5">
              <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
                <span>Subtotal</span>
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
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3.5">
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-ink-950 dark:text-slate-50">
                    Total
                  </span>
                  <span className="text-lg font-bold tracking-tight text-ink-950 dark:text-slate-50">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            {Object.keys(formErrors).length > 0 && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3.5"
              >
                <p className="text-xs font-semibold text-red-700">
                  Please fix the following:
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-red-600 dark:text-red-400">
                  {Object.values(formErrors).map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              size="lg"
              className="mt-6 w-full"
              type="submit"
              loading={isSubmitting}
            >
              {isSubmitting ? 'Processing…' : 'Place Order'}
            </Button>

            <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
              This is a simulated checkout. No real payment is processed.
            </p>
          </motion.aside>
        </div>
      </form>
    </motion.div>
  );
}
