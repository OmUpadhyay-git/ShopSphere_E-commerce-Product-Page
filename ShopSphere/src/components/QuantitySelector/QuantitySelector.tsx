import { FiMinus, FiPlus } from 'react-icons/fi';

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Accessible name for the control group (composite widget). */
  label?: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  label = 'Quantity',
}: QuantitySelectorProps) {
  function handleDecrease() {
    if (value > min) onChange(value - 1);
  }

  function handleIncrease() {
    if (value < max) onChange(value + 1);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-800"
    >
      <button
        type="button"
        onClick={handleDecrease}
        disabled={value <= min}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-slate-600 transition-all duration-fast ease-premium hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-50"
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <FiMinus className="h-4 w-4" />
      </button>
      <span
        className="w-9 text-center text-sm font-semibold tabular-nums text-ink-950 dark:text-slate-100"
        aria-live="polite"
        aria-atomic="true"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={handleIncrease}
        disabled={value >= max}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-slate-600 transition-all duration-fast ease-premium hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-50"
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <FiPlus className="h-4 w-4" />
      </button>
    </div>
  );
}
