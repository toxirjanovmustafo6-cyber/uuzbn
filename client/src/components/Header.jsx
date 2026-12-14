import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/translations.js';

export default function Header({
  cartCount,
  onOpenCart,
  onResetFilters,
  isDark,
  onToggleTheme,
  language,
  onChangeLanguage,
  t,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-sm transition-colors dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onResetFilters}
          className="flex shrink-0 items-center gap-3 text-left transition-opacity hover:opacity-80 cursor-pointer"
          aria-label={t.homeAria}
        >
          <img
            src="/logo.svg"
            alt="UZBN ONLINE by Ikramow"
            className="h-8 w-auto transition-all sm:h-10 dark:invert"
          />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* 3-language switcher (UZ | RU | EN) */}
          <div
            className="inline-flex items-center rounded-full border border-neutral-300 bg-neutral-100 p-0.5 dark:border-neutral-700 dark:bg-neutral-900"
            role="group"
            aria-label="Language"
          >
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeLanguage(lang)}
                  className={`rounded-full px-2 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer sm:px-2.5 ${
                    active
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Light / Dark mode toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-black transition-colors hover:border-black hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:border-white dark:hover:bg-neutral-800 cursor-pointer"
            aria-label={isDark ? t.themeToLight : t.themeToDark}
            title={isDark ? t.themeToLight : t.themeToDark}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Cart button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-full border border-black bg-black px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer sm:px-4"
            aria-label={t.openCartAria}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.cart}</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-black dark:bg-black dark:text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
