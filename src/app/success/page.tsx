"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ReceiptText,
} from "lucide-react";

interface VerifiedPayment {
  bookingId?: string;
  packageTitle?: string;
  paymentIntentId?: string;
  amount?: number;
  currency?: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    sessionId ? "loading" : "error"
  );
  const [errorMessage, setErrorMessage] = useState(
    sessionId ? "" : "Missing Stripe session ID in URL."
  );
  const [payment, setPayment] = useState<VerifiedPayment | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    const verifyPayment = async () => {
      try {
        const res = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();

        if (cancelled) return;

        if (!res.ok || !data.success) {
          setStatus("error");
          setErrorMessage(data.error || "Could not verify payment.");
          return;
        }

        setPayment({
          bookingId: data.bookingId,
          packageTitle: data.packageTitle,
          paymentIntentId: data.paymentIntentId,
          amount: data.amount,
          currency: data.currency,
        });
        setStatus("success");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setErrorMessage("Network error while verifying payment.");
        }
      }
    };

    verifyPayment();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (status === "loading") {
    return (
      <div className="surface-surreal mx-auto max-w-lg rounded-3xl p-10 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
        <h1 className="mt-4 text-xl font-bold text-foreground">
          Verifying your payment...
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirming transaction details securely with Stripe.
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="surface-surreal mx-auto max-w-lg rounded-3xl p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground">
          Payment Verification Issue
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className="glow-amethyst inline-flex h-10 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-surreal mx-auto max-w-xl rounded-3xl p-8 text-center sm:p-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf0e2] text-success dark:bg-[#8FA866]/15">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <span className="badge-moss mt-5 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
        Paid & Verified
      </span>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
        Thank you for your payment!
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your catering booking has been settled. You can now submit a review for
        the service.
      </p>

      <div className="mt-7 space-y-2.5 rounded-2xl border border-border bg-secondary/50 p-5 text-left text-sm">
        <div className="flex items-center gap-2 border-b border-border pb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <ReceiptText className="h-4 w-4 text-primary" />
          <span>Payment Summary</span>
        </div>
        {payment?.packageTitle && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Package</span>
            <span className="font-semibold text-foreground">
              {payment.packageTitle}
            </span>
          </div>
        )}
        {payment?.bookingId && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Booking ID</span>
            <span className="font-mono text-xs font-semibold text-foreground">
              #{payment.bookingId}
            </span>
          </div>
        )}
        {typeof payment?.amount === "number" && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Amount Paid</span>
            <span className="font-bold text-foreground">
              ${payment.amount.toLocaleString()} {payment.currency || "USD"}
            </span>
          </div>
        )}
        {payment?.paymentIntentId && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Transaction ID</span>
            <span className="max-w-[200px] truncate font-mono text-xs text-muted-foreground">
              {payment.paymentIntentId}
            </span>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {payment?.bookingId && (
          <Link
            href={`/dashboard/bookings/${payment.bookingId}`}
            className="glow-amethyst inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            <span>Leave a Review</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-4xl items-center justify-center px-4 py-16 sm:px-6">
      <Suspense
        fallback={
          <div className="surface-surreal mx-auto max-w-lg rounded-3xl p-10 text-center">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  );
}
