import { useState } from 'react';
import { Loader2, Lock, X } from 'lucide-react';
import { submitOrder } from '../api/client.js';
import {
  formatPrice,
  formatUzPhoneInput,
  isValidUzPhone,
} from '../utils/formatters.js';

export default function CheckoutModal({
  isOpen,
  items,
  isCartCheckout,
  onClose,
  onSuccess,
  t,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || items.length === 0) return null;

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handlePhoneChange = (e) => {
    setCustomerPhone(formatUzPhoneInput(e.target.value));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = customerName.trim();
    if (cleanName.length < 2) {
      setError(t.nameError);
      return;
    }

    if (!isValidUzPhone(customerPhone)) {
      setError(t.phoneError);
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const result = await submitOrder({
        customerName: cleanName,
        customerPhone,
        items: items.map((item) => ({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        })),
      });

      setCustomerName('');
      setCustomerPhone('+998 ');
      onSuccess(result.order, isCartCheckout);
    } catch (err) {
      setError(err.message || t.orderErrorFallback);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.checkoutTitle}
    >
      <div className="fixed inset-0" onClick={!isSubmitting ? onClose : undefined} />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <h2 className="text-lg font-bold text-black dark:text-white">
              {t.checkoutTitle}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.checkoutSubtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
            aria-label={t.closeAria}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Order summary */}
          <div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-neutral-900 dark:text-white">
                    {item.name}
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400">
                    {t.sizeShort}: {item.size} × {t.itemsCountUnits(item.quantity)}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-black dark:text-white">
                  {formatPrice(item.price * item.quantity, t.currency)}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-neutral-200 pt-2.5 text-sm dark:border-neutral-800">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">
                {t.totalToPay}:
              </span>
              <span className="font-bold text-black dark:text-white">
                {formatPrice(totalAmount, t.currency)}
              </span>
            </div>
          </div>

          {/* Field 1: Full Name */}
          <div>
            <label
              htmlFor="checkout-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
            >
              {t.fullNameLabel} <span className="text-black dark:text-white">*</span>
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              autoComplete="name"
              disabled={isSubmitting}
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (error) setError('');
              }}
              placeholder={t.fullNamePlaceholder}
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white dark:disabled:bg-neutral-800"
            />
          </div>

          {/* Field 2: Phone */}
          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
            >
              {t.phoneLabel} <span className="text-black dark:text-white">*</span>
            </label>
            <input
              id="checkout-phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              disabled={isSubmitting}
              value={customerPhone}
              onChange={handlePhoneChange}
              placeholder="+998 90 123 45 67"
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-black placeholder:text-neutral-400 focus:border-black focus:outline-none disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white dark:disabled:bg-neutral-800"
            />
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              {t.phoneHint}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-neutral-900 bg-neutral-100 px-3.5 py-2.5 text-xs font-medium text-black dark:border-neutral-300 dark:bg-neutral-900 dark:text-white">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-400 disabled:cursor-not-allowed dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:disabled:bg-neutral-700 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.submitting}</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>{t.confirmOrder}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
