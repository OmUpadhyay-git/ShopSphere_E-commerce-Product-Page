import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiMenu,
  FiSearch,
  FiShoppingCart,
  FiSun,
  FiMoon,
  FiX,
} from 'react-icons/fi';
import { useCartContext } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useDebounce } from '../../hooks/useDebounce';
import { EASE, microTransition } from '../../animations/variants';

function SphereLogo() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-8 w-8"
      aria-hidden="true"
      fill="none"
    >
      <circle cx="16" cy="16" r="13" className="fill-primary" />
      <ellipse
        cx="16"
        cy="16"
        rx="13"
        ry="5.5"
        className="stroke-white/70"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="16" r="5" className="fill-white" />
    </svg>
  );
}

export function Navbar() {
  const { totalItems } = useCartContext();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close menu on outside click.
  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  // Two-way sync between the search input and the ?q= URL param:
  // the URL is the single source of truth, so the input follows
  // back/forward navigation and the catalog's SearchBar.
  const urlQuery = new URLSearchParams(location.search).get('q') ?? '';
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    // Skip our own pushes (urlQuery === debouncedQuery): the input already
    // holds a newer value the user is still typing. Only adopt genuinely
    // external changes — back/forward navigation or the catalog SearchBar.
    if (urlQuery !== debouncedQuery) {
      setQuery(urlQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);

  // Push the (debounced) input into the URL so typing filters live.
  // replace: true keeps rapid typing out of the history stack.
  useEffect(() => {
    if (debouncedQuery === urlQuery) return;
    const params = new URLSearchParams(location.search);
    if (debouncedQuery) params.set('q', debouncedQuery);
    else params.delete('q');
    const search = params.toString();
    // Search results live on the homepage — navigate there when needed.
    navigate(
      {
        pathname:
          debouncedQuery && location.pathname !== '/' ? '/' : location.pathname,
        search: search ? `?${search}` : '',
      },
      { replace: true },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
    setMenuOpen(false);
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-base ${
      isActive
        ? 'text-primary'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-50 text-primary dark:bg-primary-500/15 dark:text-primary-300'
        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  const themeToggleLabel =
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  const themeToggleButton = (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-lg p-2.5 text-slate-600 transition-colors duration-fast hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
      aria-label={themeToggleLabel}
      title={themeToggleLabel}
    >
      {theme === 'dark' ? (
        <FiSun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <FiMoon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="ShopSphere home"
        >
          <SphereLogo />
          <span className="text-lg font-bold tracking-tight text-ink-950 dark:text-slate-50">
            Shop<span className="text-primary">Sphere</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          <NavLink to="/career" className={navLinkClass}>
            Career
          </NavLink>
          <NavLink to="/cart" className={navLinkClass}>
            Cart
          </NavLink>
        </nav>

        {/* Desktop search + theme + cart */}
        <div className="hidden items-center gap-3 lg:flex">
          <form onSubmit={handleSearch} role="search" className="relative">
            <label htmlFor="navbar-search" className="sr-only">
              Search products
            </label>
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              id="navbar-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-base ease-premium focus:w-64 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
          </form>

          {themeToggleButton}

          <Link
            to="/cart"
            className="relative rounded-lg p-2.5 text-slate-600 transition-colors duration-fast hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
            aria-label={`Shopping cart with ${totalItems} ${
              totalItems === 1 ? 'item' : 'items'
            }`}
          >
            <FiShoppingCart className="h-5 w-5" />
            <AnimatePresence>
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={microTransition}
                  className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-white"
                >
                  {totalItems > 99 ? '99+' : totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Mobile: theme + cart + hamburger */}
        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg p-2.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
            aria-label={themeToggleLabel}
            title={themeToggleLabel}
          >
            {theme === 'dark' ? (
              <FiSun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <FiMoon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <Link
            to="/cart"
            className="relative rounded-lg p-2.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={`Shopping cart with ${totalItems} ${
              totalItems === 1 ? 'item' : 'items'
            }`}
          >
            <FiShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-bold text-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg p-2.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? (
              <FiX className="h-5 w-5" />
            ) : (
              <FiMenu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden border-t border-slate-100 bg-white lg:hidden dark:border-slate-800 dark:bg-slate-900"
          >
            <nav
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
              aria-label="Mobile navigation"
            >
              <form onSubmit={handleSearch} role="search" className="relative">
                <label htmlFor="mobile-search" className="sr-only">
                  Search products
                </label>
                <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  id="mobile-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products…"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                />
              </form>
              <NavLink to="/" end className={mobileLinkClass}>
                Home
              </NavLink>
              <NavLink to="/about" className={mobileLinkClass}>
                About
              </NavLink>
              <NavLink to="/contact" className={mobileLinkClass}>
                Contact
              </NavLink>
              <NavLink to="/career" className={mobileLinkClass}>
                Career
              </NavLink>
              <NavLink to="/cart" className={mobileLinkClass}>
                Cart{totalItems > 0 ? ` (${totalItems})` : ''}
              </NavLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
