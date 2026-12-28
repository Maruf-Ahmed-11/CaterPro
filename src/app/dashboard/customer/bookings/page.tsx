"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CreditCard,
  Loader2,
  ReceiptText,
  XCircle,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

interface PaymentRecord {
  _id: string;
  bookingId?: string;
  packageTitle?: string;
  amount: number;
  currency?: string;
  paymentIntentId?: string;
  paymentStatus?: string;
  paidAt?: string;
}

const PROGRESS_STEPS: BookingStatus[] = [
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
];

function getProgressPercent(status: BookingStatus): number {
  if (status === "rejected" || status === "cancelled") return 0;
  const idx = PROGRESS_STEPS.indexOf(status);
  if (idx === -1) return 25;
  return ((idx + 1) / PROGRESS_STEPS.length) * 100;
}

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()).catch(() => ({ bookings: [] })),
      fetch("/api/payments").then((r) => r.json()).catch(() => ({ payments: [] })),
    ])
      .then(([bkData, payData]) => {
        if (cancelled) return;
        setBookings(Array.isArray(bkData.bookings) ? bkData.bookings : []);
        setPayments(Array.isArray(payData.payments) ? payData.payments : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not cancel booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "cancelled" } : b))
      );
      toast.success("Pending booking request cancelled.");
    } catch {
      toast.error("Network error cancelling booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayNow = async (bookingId: string) => {
    setPayingId(bookingId);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Unable to start Stripe checkout.");
        setPayingId(null);
        return;
      }
      window.location.assign(data.url);
    } catch {
      toast.error("Network error starting payment.");
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          My Bookings
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Bookings & Payment History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track booking progress, cancel pending requests, settle completed events, and view receipts.
        </p>
      </div>

      {/* Bookings List */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">All My Bookings</h2>
          <span className="text-xs text-muted-foreground">
            {bookings.length} total
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-foreground">
              You have no bookings yet.
            </p>
            <Link
              href="/dashboard/customer/packages"
              className="glow-amethyst mt-4 inline-flex h-9 items-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Explore Packages
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {bookings.map((booking) => {
              const progress = getProgressPercent(booking.status);
              const canCancel = booking.status === "pending";
              const canPay =
                booking.status === "completed" && booking.paymentStatus === "unpaid";

              return (
                <div key={booking._id} className="space-y-4 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/dashboard/customer/bookings/${booking._id}`}
                        className="text-lg font-bold text-foreground hover:text-primary"
                      >
                        {booking.packageTitle}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {booking.eventDate} · {booking.guestCount} guests ·{" "}
                        <strong className="text-foreground">
                          ৳{Number(booking.totalAmount || 0).toLocaleString()} BDT
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <BookingStatusBadge status={booking.status} />
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {booking.status !== "rejected" && booking.status !== "cancelled" && (
                    <div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[9px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[10px]">
                        <span>Pending</span>
                        <span>Confirmed</span>
                        <span>Preparation</span>
                        <span>In Progress</span>
                        <span>Completed</span>
                      </div>
                    </div>
                  )}

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/dashboard/customer/bookings/${booking._id}`}
                      className="inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      View Details
                    </Link>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancel(booking._id)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-4 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/15 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel Request"}
                        </span>
                      </button>
                    )}

                    {canPay && (
                      <button
                        type="button"
                        disabled={payingId === booking._id}
                        onClick={() => handlePayNow(booking._id)}
                        className="glow-amethyst inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        <span>
                          {payingId === booking._id
                            ? "Redirecting..."
                            : "Pay Full Amount"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex items-center gap-2 border-b border-border px-6 py-4">
          <ReceiptText className="h-4 w-4 text-primary" />
          <h2 className="text-base font-bold text-foreground">Payment History</h2>
        </div>

        {payments.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No completed payments recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Transaction ID</th>
                  <th className="px-6 py-3 font-semibold">Amount</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-3.5 font-semibold text-foreground">
                      {pay.packageTitle || `Booking #${pay.bookingId || ""}`}
                    </td>
                    <td className="max-w-[200px] truncate px-6 py-3.5 font-mono text-xs text-muted-foreground">
                      {pay.paymentIntentId || "—"}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-foreground">
                      ৳{Number(pay.amount || 0).toLocaleString()} {pay.currency || "BDT"}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="badge-moss rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                        Paid
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-muted-foreground">
                      {pay.paidAt ? new Date(pay.paidAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
