import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { Product } from '../../types/product';
import { useProducts, useCategories } from '../../hooks/useProducts';
import { useDebounce } from '../../hooks/useDebounce';
import { useCart } from '../../hooks/useCart';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { CategoryFilter } from '../../components/CategoryFilter/CategoryFilter';
import { CategorySection } from '../../components/CategorySection/CategorySection';
import { ProductGrid } from '../../components/ProductGrid/ProductGrid';
import { Hero } from '../../components/Hero/Hero';
import { SortSelect, type SortOption } from '../../components/SortSelect/SortSelect';
import { LoadingSkeleton } from '../../components/LoadingSkeleton/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState/EmptyState';

function applySort(products: Product[], sort: SortOption): Product[] {
  switch (sort) {
    case 'price-asc':
      return [...products].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...products].sort((a, b) => b.price - a.price);
    case 'rating':
      return [...products].sort((a, b) => b.rating.rate - a.rating.rate);
    default:
      return products;
  }
}

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sort, setSort] = useState<SortOption>('default');
  const debouncedSearch = useDebounce(search, 300);
  const { addToCart } = useCart();

  // The navbar writes the query to the URL; mirror it into local state so
  // both search entry points stay in sync (and the query survives reloads).
  // Compare against the *debounced* value: the URL always trails rapid
  // typing, so syncing against `search` would clobber the user's input.
  const urlQuery = searchParams.get('q') ?? '';
  useEffect(() => {
    if (urlQuery !== debouncedSearch) {
      setSearch(urlQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);

  // Reflect the debounced search back into the URL (replace: no history spam).
  useEffect(() => {
    const current = searchParams.get('q') ?? '';
    if (debouncedSearch === current) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch) next.set('q', debouncedSearch);
    else next.delete('q');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Full catalog — drives the hero collage and featured picks so they
  // stay stable when a category filter is applied. The request is
  // deduplicated/cached by the API layer, so this costs no extra traffic
  // when the catalog below fetches the same URL.
  const { products: allProducts, loading: allLoading } = useProducts();

  // Catalog — respects the selected category filter.
  const {
    products,
    loading: productsLoading,
    error: productsError,
    refetch: refetchProducts,
  } = useProducts(selectedCategory || undefined);

  const { categories, loading: categoriesLoading } = useCategories();

  const filteredProducts = useMemo(() => {
    let result = products;
    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query),
      );
    }
    return applySort(result, sort);
  }, [products, debouncedSearch, sort]);

  // Featured = top 4 by rating from the full (unfiltered) list.
  const featuredProducts = useMemo(
    () =>
      [...allProducts]
        .sort((a, b) => b.rating.rate - a.rating.rate)
        .slice(0, 4),
    [allProducts],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      addToCart(product);
      toast.success(`${product.title} added to cart`);
    },
    [addToCart],
  );

  const hasQuery = debouncedSearch.trim() !== '' || selectedCategory !== '';

  return (
    <div className="space-y-12 sm:space-y-16">
      <Hero products={allProducts} />

      <CategorySection
        categories={categories}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      {/* Featured products */}
      {!allLoading && featuredProducts.length > 0 && (
        <section aria-labelledby="featured-heading">
          <div className="flex items-end justify-between">
            <div>
              <h2
                id="featured-heading"
                className="text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-2xl"
              >
                Featured picks
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Highest-rated products in the store.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <ProductGrid
              products={featuredProducts}
              onAddToCart={handleAddToCart}
            />
          </div>
        </section>
      )}

      {/* Catalog */}
      <section id="catalog" aria-labelledby="catalog-heading" className="scroll-mt-20">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="catalog-heading"
              className="text-xl font-bold tracking-tight text-ink-950 dark:text-slate-50 sm:text-2xl"
            >
              {hasQuery ? 'Search results' : 'All products'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              {productsLoading
                ? 'Loading products…'
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? 'product' : 'products'
                  }`}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SortSelect value={sort} onChange={setSort} />
          </div>
        </div>

        <div className="mt-4">
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
            loading={categoriesLoading}
          />
        </div>

        <div className="mt-6">
          {productsLoading && <LoadingSkeleton count={8} />}

          {productsError && (
            <EmptyState
              type="error"
              message={productsError}
              onRetry={refetchProducts}
            />
          )}

          {!productsLoading && !productsError && filteredProducts.length === 0 && (
            <EmptyState
              type={debouncedSearch ? 'no-results' : 'empty'}
              onClear={
                debouncedSearch || selectedCategory !== ''
                  ? () => {
                      setSearch('');
                      setSelectedCategory('');
                    }
                  : undefined
              }
            />
          )}

          {!productsLoading && !productsError && filteredProducts.length > 0 && (
            <ProductGrid
              products={filteredProducts}
              onAddToCart={handleAddToCart}
            />
          )}
        </div>
      </section>
    </div>
  );
}
