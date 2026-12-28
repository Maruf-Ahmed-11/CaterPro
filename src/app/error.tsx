"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCcw } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("CaterPro route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="surface-surreal flex h-20 w-20 items-center justify-center rounded-full text-destructive">
        <AlertTriangle className="h-10 w-10" />
      </div>

      <p className="mt-6 font-mono text-sm font-bold tracking-widest text-destructive">
        SOMETHING WENT WRONG
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        We hit an unexpected kitchen snag.
      </h1>

      <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
        A temporary error prevented this page from loading properly. Please try
        again or return to the homepage.
      </p>

      {error.digest && (
        <p className="mt-4 rounded-full border border-border bg-secondary/50 px-3 py-1 font-mono text-[11px] text-muted-foreground">
          Reference ID: {error.digest}
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
        >
          <RefreshCcw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Homepage</span>
        </Link>
      </div>
    </div>
  );
}
