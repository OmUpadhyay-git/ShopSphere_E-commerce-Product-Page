import type { ReactNode } from 'react';
import { FiAlertCircle, FiSearch } from 'react-icons/fi';
import { Button } from '../Button/Button';

interface EmptyStateProps {
  type?: 'empty' | 'error' | 'no-results';
  message?: string;
  onRetry?: () => void;
  onClear?: () => void;
  icon?: ReactNode;
}

const defaultConfig = {
  empty: {
    icon: <FiSearch className="h-10 w-10 text-slate-300 dark:text-slate-600" />,
    message: 'No products available.',
  },
  'no-results': {
    icon: <FiSearch className="h-10 w-10 text-slate-300 dark:text-slate-600" />,
    message: 'No products match your search.',
  },
  error: {
    icon: <FiAlertCircle className="h-10 w-10 text-red-500" />,
    message: 'Something went wrong.',
  },
};

export function EmptyState({
  type = 'empty',
  message,
  onRetry,
  onClear,
  icon,
}: EmptyStateProps) {
  const config = defaultConfig[type];

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800">
        {icon ?? config.icon}
      </div>
      <p className="mt-4 text-base font-medium text-slate-700 dark:text-slate-300">
        {message ?? config.message}
      </p>
      <div className="mt-5 flex gap-3">
        {onRetry && (
          <Button onClick={onRetry} variant="primary">
            Retry
          </Button>
        )}
        {onClear && (
          <Button onClick={onClear} variant="secondary">
            Clear Search
          </Button>
        )}
      </div>
    </div>
  );
}
