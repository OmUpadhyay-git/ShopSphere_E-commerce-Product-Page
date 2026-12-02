interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
  loading?: boolean;
}

export function CategoryFilter({
  categories,
  selected,
  onSelect,
  loading,
}: CategoryFilterProps) {
  if (loading) {
    return (
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-9 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700"
          />
        ))}
      </div>
    );
  }

  const chipClass = (isActive: boolean) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-all duration-base ease-premium active:scale-[0.97] ${
      isActive
        ? 'bg-primary text-white shadow-sm'
        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-50'
    }`;

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter by category"
    >
      <button
        type="button"
        onClick={() => onSelect('')}
        aria-pressed={selected === ''}
        className={chipClass(selected === '')}
      >
        All Products
      </button>
      {categories.map((category) => (
        <button
          type="button"
          key={category}
          onClick={() => onSelect(category)}
          aria-pressed={selected === category}
          className={chipClass(selected === category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
