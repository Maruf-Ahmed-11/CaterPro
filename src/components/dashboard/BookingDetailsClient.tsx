"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ReceiptText,
  Star,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import type { Booking, BookingStatus, CateringPackage, MenuItem } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

const PROGRESS_STEPS: { key: BookingStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

interface PaymentInfo {
  _id?: string;
  paymentIntentId?: string;
  amount?: number;
  currency?: string;
  paidAt?: string;
}

function normalizeItem(item: string | MenuItem): MenuItem {
  return typeof item === "string" ? { name: item } : item;
}

export default function BookingDetailsClient({
  backHref = "/dashboard/customer/bookings",
  backLabel = "Back to My Bookings",
}: {
  backHref?: string;
  backLabel?: string;
}) {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    let cancelled = false;
    fetch(`/api/bookings/${bookingId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Booking not found.");
        if (!cancelled) {
          setBooking(data.booking);
          setPkg(data.package || null);
          setPayment(data.payment || null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load booking.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="surface-surreal rounded-3xl p-10 text-center">
        <h1 className="text-xl font-bold text-foreground">Booking not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Link
          href={backHref}
          className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground"
        >
          {backLabel}
        </Link>
      </div>
    );
  }

  const pricePerPerson =
    pkg?.pricePerGuest ??
    (booking.guestCount > 0
      ? Math.round(booking.totalAmount / booking.guestCount)
      : 0);
  const menuItems = (pkg?.menuItems || []).map(normalizeItem);
  const canCancel = booking.status === "pending";
  const canPay = booking.status === "completed" && booking.paymentStatus === "unpaid";
  const canReview = booking.paymentStatus === "paid" && !booking.reviewSubmitted;
  const activeStepIdx = PROGRESS_STEPS.findIndex((s) => s.key === booking.status);

  const handleCancelBooking = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${booking._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not cancel booking.");
        return;
      }
      setBooking((prev) => (prev ? { ...prev, status: "cancelled" } : prev));
      toast.success("Booking request cancelled.");
    } catch {
      toast.error("Network error cancelling booking.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayment = async () => {
    setPaying(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking._id }),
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

  const handleReviewSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking._id,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit review.");
        return;
      }
      setBooking((prev) => (prev ? { ...prev, reviewSubmitted: true } : prev));
      setComment("");
      toast.success("Thank you for reviewing this catering service!");
    } catch {
      toast.error("Network error submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <span>Download / Print PDF</span>
        </button>
      </div>

      {/* Main Summary Card */}
      <div className="surface-surreal rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-start gap-4">
            {pkg?.image && (
              <div className="relative hidden h-20 w-28 shrink-0 overflow-hidden rounded-2xl border border-border sm:block">
                <Image
                  src={pkg.image}
                  alt={booking.packageTitle}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                Booking #{booking._id}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {booking.packageTitle}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {booking.category} · Managed by {booking.managerName}
              </p>
              {pkg && (
                <Link
                  href={`/packages/${pkg._id}`}
                  className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
                >
                  View original package →
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        {/* Event Progress Tracker */}
        {booking.status !== "rejected" && booking.status !== "cancelled" && (
          <div className="mt-6 rounded-2xl border border-border bg-secondary/40 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Booking & Event Progress
              </p>
              {canCancel && (
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-3.5 py-1 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/15 disabled:opacity-60"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>{cancelling ? "Cancelling..." : "Cancel Request"}</span>
                </button>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-500"
                style={{
                  width: `${activeStepIdx >= 0 ? ((activeStepIdx + 1) / PROGRESS_STEPS.length) * 100 : 25}%`,
                }}
              />
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-1 text-[9px] font-bold uppercase tracking-wider sm:text-[11px]">
              {PROGRESS_STEPS.map((step, idx) => (
                <span
                  key={step.key}
                  className={
                    idx <= activeStepIdx
                      ? "text-foreground"
                      : "text-muted-foreground/70"
                  }
                >
                  {step.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Event Info Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Event Date
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {booking.eventDate}
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-success" />
              Location
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {booking.eventLocation}
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Users className="h-3.5 w-3.5 text-primary" />
              Number of Guests
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {booking.guestCount} guests
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-4">
            <p className="text-xs font-semibold text-muted-foreground">
              Price Per Person
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              ৳{pricePerPerson.toLocaleString()} / person
            </p>
          </div>
        </div>

        {booking.specialRequirements && (
          <div className="mt-5 rounded-2xl border border-border bg-background p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Special Instructions
            </p>
            <p className="mt-1 text-foreground">{booking.specialRequirements}</p>
          </div>
        )}

        {/* Included Menu Items */}
        {menuItems.length > 0 && (
          <div className="mt-6 rounded-2xl border border-border bg-background p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <UtensilsCrossed className="h-4 w-4 text-primary" />
              Included Menu Items
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {menuItems.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-start gap-3 rounded-xl bg-secondary/50 p-3"
                >
                  {item.image && (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {item.name}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Information */}
        <div className="mt-6 rounded-2xl border border-primary/25 bg-accent/50 p-5">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                <ReceiptText className="h-3.5 w-3.5" />
                Payment Information
              </p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                ৳{Number(booking.totalAmount || 0).toLocaleString()} BDT
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {booking.guestCount} guests × ৳{pricePerPerson.toLocaleString()} / person
              </p>
            </div>

            {canPay ? (
              <button
                type="button"
                onClick={handlePayment}
                disabled={paying}
                className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <CreditCard className="h-4 w-4" />
                <span>{paying ? "Redirecting to Stripe..." : "Pay Full Amount"}</span>
              </button>
            ) : booking.paymentStatus === "paid" ? (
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

          {payment && (
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border/70 pt-3 text-xs sm:grid-cols-3">
              <div>
                <span className="text-muted-foreground">Transaction ID: </span>
                <span className="font-mono font-semibold text-foreground">
                  {payment.paymentIntentId || "—"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Currency: </span>
                <span className="font-semibold text-foreground">
                  {payment.currency || "BDT"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Paid On: </span>
                <span className="font-semibold text-foreground">
                  {payment.paidAt
                    ? new Date(payment.paidAt).toLocaleDateString()
                    : "—"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Review Section */}
        {canReview && (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 space-y-4 rounded-2xl border border-border bg-background p-5"
          >
            <h2 className="text-base font-bold text-foreground">Leave a Review</h2>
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
              disabled={submittingReview}
              className="glow-amethyst cursor-pointer rounded-full bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}

        {booking.reviewSubmitted && (
          <p className="mt-5 text-xs font-medium text-success">
            Review submitted for this booking. Thank you for your feedback!
          </p>
        )}
      </div>
    </div>
  );
}
