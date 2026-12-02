import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold tracking-tight text-ink-950 dark:text-slate-50">
              Shop<span className="text-primary">Sphere</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Demo e-commerce frontend — products via Fake Store API. No real
              orders are processed.
            </p>
          </div>

          <nav
            className="flex items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400"
            aria-label="Footer navigation"
          >
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <Link to="/about" className="transition-colors hover:text-primary">
              About
            </Link>
            <Link
              to="/contact"
              className="transition-colors hover:text-primary"
            >
              Contact
            </Link>
            <Link to="/career" className="transition-colors hover:text-primary">
              Career
            </Link>
            <Link to="/cart" className="transition-colors hover:text-primary">
              Cart
            </Link>
            <Link
              to="/checkout"
              className="transition-colors hover:text-primary"
            >
              Checkout
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
