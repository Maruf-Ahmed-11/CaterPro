import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="mx-auto flex min-h-[65vh] w-full max-w-6xl flex-col items-center justify-center px-4 py-16 sm:px-6"
    >
      <div className="surface-surreal flex w-full max-w-md flex-col items-center rounded-3xl p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <p className="mt-4 text-base font-bold text-foreground">
          Loading CaterPro...
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Preparing your catering experience and live data.
        </p>

        <div className="mt-6 w-full space-y-2.5" aria-hidden="true">
          <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-secondary mx-auto" />
          <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-secondary mx-auto" />
        </div>
      </div>
    </div>
  );
}
