"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0C0A24] text-[#F2F3F8] antialiased">
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#8B5CF6]/30 bg-[#17133A] text-[#F87171]">
            <AlertTriangle className="h-10 w-10" />
          </div>

          <p className="mt-6 font-mono text-sm font-bold tracking-widest text-[#B89EFF]">
            SERVER ERROR
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            CaterPro is temporarily unavailable.
          </h1>

          <p className="mt-3 text-sm text-[#B8B5D1]">
            An unexpected application error occurred. Please retry loading the
            page or return to the homepage.
          </p>

          {error.digest && (
            <p className="mt-4 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#B8B5D1]">
              Reference ID: {error.digest}
            </p>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#6E3AE0] px-6 text-sm font-semibold text-white hover:bg-[#7C4AE8]"
            >
              <RefreshCcw className="h-4 w-4" />
              <span>Reload Page</span>
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white hover:border-[#8B5CF6]"
            >
              Return to Homepage
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
