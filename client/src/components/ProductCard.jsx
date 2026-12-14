import { useEffect, useMemo, useState } from 'react';
import { Check, ImageOff, ShoppingBag, Zap } from 'lucide-react';
import { getImageUrl } from '../api/client.js';
import { SIZES, formatPrice } from '../utils/formatters.js';

export default function ProductCard({
  product,
  activeSizeFilter,
  onAddToCart,
  onQuickOrder,
  t,
}) {
  const availableSizes = useMemo(
    () => SIZES.filter((size) => Boolean(product.sizes?.[size])),
    [product.sizes]
  );

  const [selectedSize, setSelectedSize] = useState(() => {
    if (activeSizeFilter && product.sizes?.[activeSizeFilter]) {
      return activeSizeFilter;
    }
    return availableSizes[0] || null;
  });

  const [justAdded, setJustAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (activeSizeFilter && product.sizes?.[activeSizeFilter]) {
      setSelectedSize(activeSizeFilter);
      return;
    }
    if (!selectedSize || !product.sizes?.[selectedSize]) {
      setSelectedSize(availableSizes[0] || null);
    }
  }, [activeSizeFilter, availableSizes, product.sizes, selectedSize]);

  const isOutOfStock = availableSizes.length === 0;
  const localizedCategory = t.categories?.[product.category] || product.category;

  const handleAdd = () => {
    if (!selectedSize || !product.sizes?.[selectedSize]) return;
    onAddToCart(product, selectedSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (!selectedSize || !product.sizes?.[selectedSize]) return;
    onQuickOrder(product, selectedSize);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-200 hover:border-neutral-400 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600">
      {/* Product image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
        {!imageError && product.imagePath ? (
          <img
            src={getImageUrl(product.imagePath)}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400 dark:text-neutral-500">
            <ImageOff className="h-8 w-8 stroke-[1.5]" />
            <span className="text-xs">{t.imageFailed}</span>
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-black shadow-xs backdrop-blur-xs dark:bg-neutral-950/90 dark:text-white">
          {localizedCategory}
        </span>

        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-black">
              {t.soldOut}
            </span>
          </div>
        )}
      </div>

      {/* Product info & controls */}
      <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 dark:text-neutral-100 sm:text-base">
            {product.name}
          </h3>
          <p className="mt-1.5 text-base font-bold tracking-tight text-black dark:text-white sm:text-lg">
            {formatPrice(product.price, t.currency)}
          </p>
        </div>

        {/* Size selector */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {t.sizesLabel}
            </span>
            {selectedSize && (
              <span className="text-[11px] font-semibold text-black dark:text-white">
                {t.selected}: {selectedSize}
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {SIZES.map((size) => {
              const isAvailable = Boolean(product.sizes?.[size]);
              const isSelected = selectedSize === size && isAvailable;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => isAvailable && setSelectedSize(size)}
                  aria-label={`${size}`}
                  className={
                    !isAvailable
                      ? 'rounded-md border border-gray-200 bg-gray-100 py-1.5 text-center text-xs font-medium text-gray-400 line-through cursor-not-allowed dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-600'
                      : isSelected
                        ? 'rounded-md border border-black bg-black py-1.5 text-center text-xs font-bold text-white transition-colors dark:border-white dark:bg-white dark:text-black cursor-pointer'
                        : 'rounded-md border border-neutral-300 bg-white py-1.5 text-center text-xs font-semibold text-black transition-colors hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:hover:border-white cursor-pointer'
                  }
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={isOutOfStock || !selectedSize}
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black bg-white px-2.5 py-2.5 text-xs font-semibold text-black transition-colors hover:bg-neutral-100 disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:cursor-not-allowed dark:border-white dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800 dark:disabled:border-neutral-800 dark:disabled:bg-neutral-950 dark:disabled:text-neutral-600 cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>{t.added}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{t.addToCart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isOutOfStock || !selectedSize}
            onClick={handleBuyNow}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-black px-2.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:disabled:bg-neutral-800 dark:disabled:text-neutral-600 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{t.buyNow}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
