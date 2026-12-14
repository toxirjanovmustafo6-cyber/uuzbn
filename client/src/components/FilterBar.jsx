import { CATEGORIES, SIZES } from '../utils/formatters.js';

export default function FilterBar({
  selectedCategory,
  selectedSize,
  onSelectCategory,
  onSelectSize,
  totalCount,
  t,
}) {
  return (
    <section
      aria-label={t.categoryLabel}
      className="border-b border-neutral-200 bg-white py-5 transition-colors dark:border-neutral-800 dark:bg-neutral-950"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category filter */}
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
            {t.categoryLabel}
          </span>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const label = t.categories[category] || category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer sm:px-4 sm:text-sm ${
                    active
                      ? 'bg-black text-white shadow-xs dark:bg-white dark:text-black'
                      : 'border border-neutral-300 bg-white text-neutral-800 hover:border-black hover:text-black dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Size filter */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
              {t.sizeLabel}
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.productsCount(totalCount)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectSize('')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                selectedSize === ''
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'border border-neutral-300 bg-white text-neutral-700 hover:border-black hover:text-black dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
              }`}
            >
              {t.all}
            </button>

            {SIZES.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(active ? '' : size)}
                  className={`min-w-[2.5rem] rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'border border-neutral-300 bg-white text-neutral-900 hover:border-black dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:border-white'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
