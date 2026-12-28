export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="space-y-8"
    >
      {/* Header Skeleton */}
      <div className="space-y-2.5">
        <div className="h-5 w-32 animate-pulse rounded-full bg-secondary" />
        <div className="h-8 w-64 animate-pulse rounded-xl bg-secondary" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-secondary/70" />
      </div>

      {/* KPI Grid Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="surface-surreal space-y-3 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 animate-pulse rounded-full bg-secondary" />
              <div className="h-4 w-4 animate-pulse rounded-full bg-secondary" />
            </div>
            <div className="h-8 w-28 animate-pulse rounded-lg bg-secondary" />
            <div className="h-3 w-36 animate-pulse rounded-full bg-secondary/70" />
          </div>
        ))}
      </div>

      {/* Table / Panel Skeleton */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="h-5 w-44 animate-pulse rounded-lg bg-secondary" />
          <div className="h-8 w-48 animate-pulse rounded-full bg-secondary/70" />
        </div>
        <div className="divide-y divide-border p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded-lg bg-secondary" />
                <div className="h-3 w-56 animate-pulse rounded-full bg-secondary/70" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-secondary" />
              <div className="h-8 w-24 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
