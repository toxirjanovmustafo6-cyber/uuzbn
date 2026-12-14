import { useCallback, useEffect, useState } from 'react';
import { PackageOpen, RefreshCw } from 'lucide-react';
import { fetchProducts } from './api/client.js';
import { useCart } from './hooks/useCart.js';
import { useTheme } from './hooks/useTheme.js';
import { useLanguage } from './hooks/useLanguage.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import FilterBar from './components/FilterBar.jsx';
import ProductSkeleton from './components/ProductSkeleton.jsx';
import ProductCard from './components/ProductCard.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import OrderSuccessModal from './components/OrderSuccessModal.jsx';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [selectedSize, setSelectedSize] = useState('');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutState, setCheckoutState] = useState({
    isOpen: false,
    items: [],
    isCartCheckout: false,
  });
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const {
    items: cartItems,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    totalAmount,
  } = useCart();

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setFetchError('');
    try {
      const list = await fetchProducts({
        category: selectedCategory,
        size: selectedSize || undefined,
      });
      setProducts(list);
    } catch (err) {
      setFetchError(err.message || t.errorTitle);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, selectedSize, t.errorTitle]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleResetFilters = () => {
    setSelectedCategory('Barchasi');
    setSelectedSize('');
  };

  const handleQuickOrder = (product, size) => {
    setCheckoutState({
      isOpen: true,
      isCartCheckout: false,
      items: [
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          imagePath: product.imagePath,
          size,
          quantity: 1,
        },
      ],
    });
  };

  const handleCartCheckout = () => {
    if (cartItems.length === 0) return;
    setIsCartOpen(false);
    setCheckoutState({
      isOpen: true,
      isCartCheckout: true,
      items: cartItems,
    });
  };

  const handleOrderSuccess = (order, wasCartCheckout) => {
    setCheckoutState({ isOpen: false, items: [], isCartCheckout: false });
    if (wasCartCheckout) {
      clearCart();
    }
    setConfirmedOrder(order);
  };

  const hasActiveFilter = selectedCategory !== 'Barchasi' || selectedSize !== '';

  return (
    <div className="flex min-h-screen flex-col bg-white text-black transition-colors dark:bg-neutral-950 dark:text-white">
      <Header
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        onResetFilters={handleResetFilters}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8">
        {/* Minimalist Brand Hero */}
        <section className="border-b border-neutral-200 py-8 transition-colors dark:border-neutral-800 sm:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
                {t.brandSubtitle}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-black dark:text-white sm:text-4xl">
                {t.heroTitle}
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t.heroDescription}
            </p>
          </div>
        </section>

        {/* Category & Size Filters */}
        <FilterBar
          selectedCategory={selectedCategory}
          selectedSize={selectedSize}
          onSelectCategory={setSelectedCategory}
          onSelectSize={setSelectedSize}
          totalCount={products.length}
          t={t}
        />

        {/* Catalog Grid / Loading / Error / Empty */}
        <section className="py-8" aria-label={t.heroTitle}>
          {isLoading ? (
            <ProductSkeleton count={8} />
          ) : fetchError ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-base font-semibold text-black dark:text-white">
                {t.errorTitle}
              </p>
              <p className="mt-1.5 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
                {fetchError}
              </p>
              <button
                type="button"
                onClick={loadProducts}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{t.retry}</span>
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-20 text-center dark:border-neutral-700 dark:bg-neutral-900/50">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-neutral-400 shadow-xs dark:bg-neutral-800 dark:text-neutral-500">
                <PackageOpen className="h-7 w-7 stroke-[1.5]" />
              </div>
              <h2 className="text-lg font-bold text-black dark:text-white">
                {hasActiveFilter ? t.emptyFilteredTitle : t.emptyCatalogTitle}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-neutral-500 dark:text-neutral-400">
                {hasActiveFilter ? t.emptyFilteredDesc : t.emptyCatalogDesc}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 rounded-lg bg-black px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  activeSizeFilter={selectedSize}
                  onAddToCart={addItem}
                  onQuickOrder={handleQuickOrder}
                  t={t}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer t={t} />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        totalAmount={totalAmount}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onCheckout={handleCartCheckout}
        t={t}
      />

      <CheckoutModal
        isOpen={checkoutState.isOpen}
        items={checkoutState.items}
        isCartCheckout={checkoutState.isCartCheckout}
        onClose={() =>
          setCheckoutState({ isOpen: false, items: [], isCartCheckout: false })
        }
        onSuccess={handleOrderSuccess}
        t={t}
      />

      <OrderSuccessModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        t={t}
      />
    </div>
  );
}
