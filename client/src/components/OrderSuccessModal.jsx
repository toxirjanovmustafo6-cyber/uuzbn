import { CheckCircle2 } from 'lucide-react';
import { formatPrice } from '../utils/formatters.js';

export default function OrderSuccessModal({ order, onClose, t }) {
  if (!order) return null;

  const totalUnits = order.items?.reduce((acc, i) => acc + i.quantity, 0) || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.successTitle}
    >
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h2 className="text-xl font-bold text-black dark:text-white">
          {t.successTitle}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          {t.successMessage(order.customerName, order.customerPhone)}
        </p>

        <div className="mt-5 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left text-xs dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex justify-between">
            <span className="text-neutral-500 dark:text-neutral-400">
              {t.orderNumber}:
            </span>
            <span className="font-bold text-black dark:text-white">#{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500 dark:text-neutral-400">
              {t.productsLabel}:
            </span>
            <span className="font-semibold text-black dark:text-white">
              {t.itemsCountUnits(totalUnits)}
            </span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-2 dark:border-neutral-800">
            <span className="font-medium text-neutral-600 dark:text-neutral-300">
              {t.totalAmount}:
            </span>
            <span className="font-bold text-black dark:text-white">
              {formatPrice(order.totalAmount, t.currency)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-black py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer"
        >
          {t.continueShopping}
        </button>
      </div>
    </div>
  );
}
