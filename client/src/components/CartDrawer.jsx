import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { getImageUrl } from '../api/client.js';
import { formatPrice } from '../utils/formatters.js';

export default function CartDrawer({
  isOpen,
  items,
  totalAmount,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  t,
}) {
  if (!isOpen) return null;

  const totalItemsCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart}
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-colors dark:bg-neutral-950 dark:border-l dark:border-neutral-800">
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-black dark:text-white" />
            <h2 className="text-base font-bold text-black dark:text-white">
              {t.cart}
            </h2>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              {t.itemsCountBadge(totalItemsCount)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
            aria-label={t.closeCartAria}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
              </div>
              <p className="text-base font-semibold text-neutral-900 dark:text-white">
                {t.cartEmptyTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs text-neutral-500 dark:text-neutral-400">
                {t.cartEmptyDesc}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-black px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer"
              >
                {t.backToCatalog}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="flex gap-4 py-4 first:pt-0"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
                    {item.imagePath ? (
                      <img
                        src={getImageUrl(item.imagePath)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="line-clamp-2 text-sm font-semibold text-black dark:text-white">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                          {t.sizeShort}:{' '}
                          <span className="font-semibold text-black dark:text-white">
                            {item.size}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.size)}
                        className="rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
                        aria-label={t.removeAria}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-neutral-300 dark:border-neutral-700">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.size, -1)}
                          className="px-2.5 py-1 text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
                          aria-label={t.decreaseAria}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold text-black dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.size, 1)}
                          className="px-2.5 py-1 text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
                          aria-label={t.increaseAria}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-black dark:text-white">
                        {formatPrice(item.price * item.quantity, t.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                {t.totalAmount}:
              </span>
              <span className="text-lg font-bold text-black dark:text-white">
                {formatPrice(totalAmount, t.currency)}
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full rounded-xl bg-black py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer"
            >
              {t.placeOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
