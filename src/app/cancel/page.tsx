"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, XCircle } from "lucide-react";

function CancelContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  return (
    <div className="surface-surreal mx-auto max-w-lg rounded-3xl p-8 text-center sm:p-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <XCircle className="h-9 w-9" />
      </div>

      <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Payment Cancelled
      </h1>
      <p className="mt-2.5 text-sm text-muted-foreground">
        No charge was made. You can return to your booking whenever you’re ready
        to complete payment.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {bookingId && (
          <Link
            href={`/dashboard/bookings/${bookingId}`}
            className="glow-amethyst inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Booking</span>
          </Link>
        )}
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function CancelPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-4xl items-center justify-center px-4 py-16 sm:px-6">
      <Suspense fallback={null}>
        <CancelContent />
      </Suspense>
    </div>
  );
}
