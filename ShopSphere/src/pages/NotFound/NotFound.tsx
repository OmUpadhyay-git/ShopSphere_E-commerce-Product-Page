import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '../../components/Button/Button';
import { EASE } from '../../animations/variants';

export function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-6 py-24 text-center"
    >
      <p
        className="text-7xl font-bold tracking-tighter text-primary-100"
        aria-hidden="true"
      >
        404
      </p>
      <h1 className="-mt-3 text-2xl font-bold tracking-tight text-ink-950 dark:text-slate-50">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
        The page you are looking for doesn’t exist or has been moved.
      </p>
      <Link to="/" className="mt-7">
        <Button size="lg">
          <FiArrowLeft className="h-4 w-4" />
          Go Home
        </Button>
      </Link>
    </motion.div>
  );
}
