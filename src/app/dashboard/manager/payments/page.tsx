"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ReceiptText,
  X,
} from "lucide-react";
import type { Booking } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

interface PaymentRecord {
  _id: string;
  sessionId?: string;
  paymentIntentId?: string;
  bookingId?: string;
  packageTitle?: string;
  customerName?: string;
  customerEmail?: string;
  userEmail?: string;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  paidAt?: string;
}

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/payments").then((r) => r.json()).catch(() => ({ payments: [] })),
      fetch("/api/bookings").then((r) => r.json()).catch(() => ({ bookings: [] })),
    ])
      .then(([payData, bkData]) => {
        if (cancelled) return;
        setPayments(Array.isArray(payData.payments) ? payData.payments : []);
        setBookings(Array.isArray(bkData.bookings) ? bkData.bookings : []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load payment records.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const awaitingPayment = bookings.filter(
    (b) => b.status === "completed" && b.paymentStatus === "unpaid"
  );
  const totalReceived = payments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );
  const pendingAmount = awaitingPayment.reduce(
    (sum, b) => sum + Number(b.totalAmount || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Revenue & Payments
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Payment & Revenue Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track verified Stripe payments received for your catering events and bookings awaiting customer payment. Payment status is updated automatically only after backend verification.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Total Received Revenue
            </p>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <p className="mt-3 text-3xl font-bold text-foreground">
            ৳{totalReceived.toLocaleString()} BDT
          </p>
        </div>

        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Pending Payments
            </p>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold text-foreground">
            ৳{pendingAmount.toLocaleString()} BDT
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {awaitingPayment.length} completed{" "}
            {awaitingPayment.length === 1 ? "event" : "events"} awaiting payment
          </p>
        </div>

        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Successful Transactions
            </p>
            <CreditCard className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold text-foreground">
            {payments.length}
          </p>
        </div>
      </div>

      {/* Completed Bookings Awaiting Customer Payment */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Completed Bookings Awaiting Payment
          </h2>
          <span className="text-xs text-muted-foreground">
            Read-only · Paid automatically via Stripe
          </span>
        </div>

        {awaitingPayment.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No completed events are awaiting payment right now.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Event Date</th>
                  <th className="px-6 py-3 font-semibold">Amount Due</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {awaitingPayment.map((bk) => (
                  <tr key={bk._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      {bk.packageTitle}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {bk.customerName}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {bk.eventDate}
                    </td>
                    <td className="px-6 py-4 font-semibold text-foreground">
                      ৳{Number(bk.totalAmount || 0).toLocaleString()} BDT
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <BookingStatusBadge status={bk.status} />
                        <PaymentStatusBadge status={bk.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/bookings/${bk._id}`}
                        className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verified Payment Records */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex items-center gap-2 border-b border-border px-6 py-4">
          <ReceiptText className="h-4 w-4 text-primary" />
          <h2 className="text-base font-bold text-foreground">
            Payment Records
          </h2>
        </div>

        {payments.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No verified payment transactions yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Amount</th>
                  <th className="px-6 py-3 font-semibold">Method</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((tx) => (
                  <tr key={tx._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground">
                        {tx.customerName || "Customer"}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {tx.customerEmail || tx.userEmail || ""}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-foreground">
                      {tx.packageTitle || `Booking #${tx.bookingId || ""}`}
                    </td>
                    <td className="px-6 py-4 font-semibold text-foreground">
                      ৳{Number(tx.amount || 0).toLocaleString()} {tx.currency || "BDT"}
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {tx.paymentMethod || "Stripe Checkout"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="badge-moss rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                        Paid
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="cursor-pointer rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        Transaction Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
        >
          <div className="surface-surreal w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3
                  id="tx-modal-title"
                  className="text-lg font-bold text-foreground"
                >
                  Transaction Details
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Verified automatically via Stripe
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                aria-label="Close transaction details"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Customer</dt>
                <dd className="font-semibold text-foreground">
                  {selectedTx.customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Package</dt>
                <dd className="font-semibold text-foreground">
                  {selectedTx.packageTitle || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-bold text-foreground">
                  ৳{Number(selectedTx.amount || 0).toLocaleString()}{" "}
                  {selectedTx.currency || "BDT"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Payment Method</dt>
                <dd className="font-semibold text-foreground">
                  {selectedTx.paymentMethod || "Stripe Checkout"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="max-w-[200px] truncate font-mono text-foreground">
                  {selectedTx.paymentIntentId || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Paid Date</dt>
                <dd className="font-semibold text-foreground">
                  {selectedTx.paidAt
                    ? new Date(selectedTx.paidAt).toLocaleString()
                    : "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end gap-2">
              {selectedTx.bookingId && (
                <Link
                  href={`/dashboard/bookings/${selectedTx.bookingId}`}
                  className="inline-flex h-9 items-center rounded-full border border-border px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  Open Booking
                </Link>
              )}
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="glow-amethyst h-9 cursor-pointer rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
