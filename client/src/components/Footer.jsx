export default function Footer({ t }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-neutral-200 bg-neutral-50 transition-colors dark:border-neutral-800 dark:bg-neutral-900/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <img
              src="/logo.svg"
              alt="UZBN ONLINE by Ikramow"
              className="h-9 w-auto dark:invert"
            />
            <p className="max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              {t.footerTagline}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-900 dark:text-white">
              u.uzbn
            </p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {t.footerRights(year)}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
