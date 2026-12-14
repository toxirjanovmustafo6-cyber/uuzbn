export default function ProductSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white animate-pulse dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="aspect-[3/4] w-full bg-neutral-200 dark:bg-neutral-800" />
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="h-3 w-20 rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-5 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-5 w-1/2 rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="mt-1 flex gap-1.5">
              {Array.from({ length: 5 }).map((__, i) => (
                <div key={i} className="h-8 flex-1 rounded-md bg-neutral-200 dark:bg-neutral-800" />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="h-10 rounded-lg bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-10 rounded-lg bg-neutral-200 dark:bg-neutral-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
