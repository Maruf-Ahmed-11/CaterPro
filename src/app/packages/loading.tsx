export default function PackagesLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading catering packages"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="space-y-3">
        <div className="h-5 w-36 animate-pulse rounded-full bg-secondary" />
        <div className="h-10 w-80 max-w-full animate-pulse rounded-xl bg-secondary" />
        <div className="h-4 w-[480px] max-w-full animate-pulse rounded-lg bg-secondary/70" />
      </div>

      {/* Filter bar skeleton */}
      <div className="surface-surreal mt-8 flex flex-wrap gap-3 rounded-2xl p-4">
        <div className="h-10 flex-1 min-w-[200px] animate-pulse rounded-full bg-secondary" />
        <div className="h-10 w-40 animate-pulse rounded-full bg-secondary" />
        <div className="h-10 w-36 animate-pulse rounded-full bg-secondary" />
      </div>

      {/* Card Grid Skeleton */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="surface-surreal overflow-hidden rounded-3xl"
          >
            <div className="h-52 w-full animate-pulse bg-secondary" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded-lg bg-secondary" />
              <div className="h-3.5 w-full animate-pulse rounded-full bg-secondary/70" />
              <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-secondary/70" />
              <div className="flex items-center justify-between pt-3">
                <div className="h-6 w-24 animate-pulse rounded-lg bg-secondary" />
                <div className="h-9 w-28 animate-pulse rounded-full bg-secondary" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
