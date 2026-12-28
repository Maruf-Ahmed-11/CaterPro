"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import { SAMPLE_BOOKINGS } from "@/lib/sample-data";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

function BookingDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-5 w-40 animate-pulse rounded-full bg-muted" />
      <div className="h-96 w-full animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function BookingDetailsPage() {
  return (
    <Suspense fallback={<BookingDetailsSkeleton />}>
      <BookingDetailsContent />
    </Suspense>
  );
}

function BookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const initialBooking =
    SAMPLE_BOOKINGS.find((b) => b._id === params.id) || SAMPLE_BOOKINGS[0];

  const paymentStatus = initialBooking.paymentStatus;
  const [paying, setPaying] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(
    Boolean(initialBooking.reviewSubmitted)
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const canPay =
    initialBooking.status === "completed" && paymentStatus === "unpaid";
  const canReview = paymentStatus === "paid" && !reviewSubmitted;

  const handlePayment = async () => {
    setPaying(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: initialBooking._id,
          packageTitle: initialBooking.packageTitle,
          amount: initialBooking.totalAmount,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Unable to start Stripe checkout.");
        setPaying(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      toast.error("Network error starting payment. Please try again.");
      setPaying(false);
    }
  };

  const handleReviewSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }
    setReviewSubmitted(true);
    toast.success("Thank you for reviewing this catering service!");
  };

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="surface-surreal rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              Quotation / Booking #{initialBooking._id}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {initialBooking.packageTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {initialBooking.category} · Managed by {initialBooking.managerName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <BookingStatusBadge status={initialBooking.status} />
            <PaymentStatusBadge status={paymentStatus} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Event Date
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {initialBooking.eventDate}
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Users className="h-3.5 w-3.5 text-primary" />
              Expected Guests
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {initialBooking.guestCount} guests
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-success" />
              Location
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {initialBooking.eventLocation}
            </p>
          </div>
        </div>

        {initialBooking.specialRequirements && (
          <div className="mt-5 rounded-2xl border border-border bg-background p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Special Requirements
            </p>
            <p className="mt-1 text-foreground">
              {initialBooking.specialRequirements}
            </p>
          </div>
        )}

        {/* Payment Summary */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/25 bg-accent/50 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground">
              Full Quotation Amount
            </p>
            <p className="mt-1 text-3xl font-bold text-foreground">
              ${initialBooking.totalAmount.toLocaleString()}
            </p>
          </div>

          {canPay ? (
            <button
              type="button"
              onClick={handlePayment}
              disabled={paying}
              className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              <span>{paying ? "Redirecting to Stripe..." : "Pay Full Amount"}</span>
            </button>
          ) : paymentStatus === "paid" ? (
            <span className="badge-moss inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Paid & Verified
            </span>
          ) : (
            <span className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-muted-foreground">
              Payment opens after event is marked Completed
            </span>
          )}
        </div>

        {/* Review Section */}
        {canReview && (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 space-y-4 rounded-2xl border border-border bg-background p-5"
          >
            <h2 className="text-base font-bold text-foreground">
              Leave a Review
            </h2>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} stars`}
                  className="cursor-pointer"
                >
                  <Star
                    className={`h-5 w-5 ${
                      value <= rating
                        ? "fill-primary text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how your event catering went..."
              className="w-full rounded-xl border border-input bg-card p-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
            <button
              type="submit"
              className="glow-amethyst cursor-pointer rounded-full bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground"
            >
              Submit Review
            </button>
          </form>
        )}

        {reviewSubmitted && (
          <p className="mt-5 text-xs font-medium text-success">
            Review submitted for this booking. Thank you for your feedback!
          </p>
        )}
      </div>
    </div>
  );
}
