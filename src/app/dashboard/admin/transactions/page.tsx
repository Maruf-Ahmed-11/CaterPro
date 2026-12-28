"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ReceiptText,
  RefreshCcw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import type { Booking } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

type TransactionStatus = "paid" | "pending" | "failed" | "refunded";

interface AdminPaymentRecord {
  _id: string;
  sessionId?: string;
  paymentIntentId?: string;
  bookingId?: string;
  packageTitle?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  userEmail?: string;
  managerName?: string;
  managerEmail?: string;
  eventDate?: string;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  paidAt?: string;
}

function normalizeStatus(status?: string): TransactionStatus {
  const s = String(status || "paid").toLowerCase();
  if (s === "pending") return "pending";
  if (s === "failed") return "failed";
  if (s === "refunded") return "refunded";
  return "paid";
}

function TransactionStatusPill({ status }: { status?: string }) {
  const normalized = normalizeStatus(status);
  if (normalized === "paid") {
    return (
      <span className="badge-moss inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        <CheckCircle2 className="h-3 w-3" />
        Successful
      </span>
    );
  }
  if (normalized === "pending") {
    return (
      <span className="badge-amethyst inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        <Clock className="h-3 w-3" />
        Pending
      </span>
    );
  }
  if (normalized === "refunded") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
        <RefreshCcw className="h-3 w-3" />
        Refunded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
      <XCircle className="h-3 w-3" />
      Failed
    </span>
  );
}

const STATUS_TABS: Array<{ key: "all" | TransactionStatus; label: string }> = [
  { key: "all", label: "All" },
  { key: "paid", label: "Successful" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
  { key: "refunded", label: "Refunded" },
];

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<AdminPaymentRecord[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | TransactionStatus>(
    "all"
  );
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState<AdminPaymentRecord | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/payments")
        .then((r) => r.json())
        .catch(() => ({ payments: [] })),
      fetch("/api/bookings")
        .then((r) => r.json())
        .catch(() => ({ bookings: [] })),
    ])
      .then(([payData, bkData]) => {
        if (cancelled) return;
        setPayments(Array.isArray(payData.payments) ? payData.payments : []);
        setBookings(Array.isArray(bkData.bookings) ? bkData.bookings : []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load platform transactions.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const awaitingBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "completed" && b.paymentStatus === "unpaid"
      ),
    [bookings]
  );

  const stats = useMemo(() => {
    let totalRevenue = 0;
    let successfulCount = 0;
    let pendingCount = 0;
    let failedCount = 0;
    let refundedCount = 0;
    let refundedAmount = 0;

    for (const p of payments) {
      const s = normalizeStatus(p.paymentStatus);
      const amt = Number(p.amount || 0);
      if (s === "paid") {
        totalRevenue += amt;
        successfulCount += 1;
      } else if (s === "pending") {
        pendingCount += 1;
      } else if (s === "failed") {
        failedCount += 1;
      } else if (s === "refunded") {
        refundedCount += 1;
        refundedAmount += amt;
      }
    }

    const awaitingAmount = awaitingBookings.reduce(
      (sum, b) => sum + Number(b.totalAmount || 0),
      0
    );

    return {
      totalRevenue,
      successfulCount,
      pendingCount,
      failedCount,
      refundedCount,
      refundedAmount,
      awaitingAmount,
    };
  }, [payments, awaitingBookings]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== "all" && normalizeStatus(p.paymentStatus) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.customerName,
        p.customerEmail,
        p.userEmail,
        p.managerName,
        p.managerEmail,
        p.packageTitle,
        p.paymentIntentId,
        p.sessionId,
        p.paymentMethod,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [payments, statusFilter, search]);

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
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Platform Finance
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Transactions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor verified Stripe payments, total platform revenue, transaction statuses, and completed bookings awaiting customer payment.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Total Platform Revenue
            </p>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
            ৳{stats.totalRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            BDT from {stats.successfulCount} successful{" "}
            {stats.successfulCount === 1 ? "payment" : "payments"}
          </p>
        </div>

        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Awaiting Payments
            </p>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
            ৳{stats.awaitingAmount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {awaitingBookings.length} completed{" "}
            {awaitingBookings.length === 1 ? "booking" : "bookings"} unpaid
          </p>
        </div>

        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Successful Transactions
            </p>
            <CreditCard className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
            {stats.successfulCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.pendingCount} pending verification
          </p>
        </div>

        <div className="surface-surreal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Failed &amp; Refunded
            </p>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
            {stats.failedCount + stats.refundedCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.failedCount} failed · {stats.refundedCount} refunded
            {stats.refundedAmount > 0
              ? ` (৳${stats.refundedAmount.toLocaleString()})`
              : ""}
          </p>
        </div>
      </div>

      {/* Filters & All Transactions Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex flex-col gap-4 border-b border-border px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              All Payment Transactions
            </h2>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {filteredPayments.length}
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.key;
                const count =
                  tab.key === "all"
                    ? payments.length
                    : tab.key === "paid"
                      ? stats.successfulCount
                      : tab.key === "pending"
                        ? stats.pendingCount
                        : tab.key === "failed"
                          ? stats.failedCount
                          : stats.refundedCount;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "border border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, manager, tx ID..."
                className="h-9 w-full rounded-full border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:w-64"
              />
            </div>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">
            {payments.length === 0
              ? "No payment transactions recorded yet."
              : "No transactions match the selected filter or search query."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Catering Manager</th>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Amount</th>
                  <th className="px-6 py-3 font-semibold">Method</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayments.map((tx) => (
                  <tr key={tx._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground">
                        {tx.customerName || "Customer"}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {tx.customerEmail || tx.userEmail || "—"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">
                        {tx.managerName || "Catering Manager"}
                      </p>
                      {tx.managerEmail && (
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {tx.managerEmail}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-foreground">
                      <p className="line-clamp-1 font-medium">
                        {tx.packageTitle || `Booking #${tx.bookingId || ""}`}
                      </p>
                      {tx.paidAt && (
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(tx.paidAt).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-foreground">
                      ৳{Number(tx.amount || 0).toLocaleString()}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        {tx.currency || "BDT"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {tx.paymentMethod || "Stripe Checkout"}
                    </td>
                    <td className="px-6 py-4">
                      <TransactionStatusPill status={tx.paymentStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="cursor-pointer rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Completed Bookings with Pending Customer Payments */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              Completed Bookings With Pending Customer Payments
            </h2>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {awaitingBookings.length}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            Read-only · Status updates only after Stripe verification
          </span>
        </div>

        {awaitingBookings.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            All completed bookings have been paid.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Catering Manager</th>
                  <th className="px-6 py-3 font-semibold">Event Date</th>
                  <th className="px-6 py-3 font-semibold">Amount Due</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {awaitingBookings.map((bk) => (
                  <tr key={bk._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      {bk.packageTitle}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">
                        {bk.customerName}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {bk.customerEmail}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {bk.managerName}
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

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-tx-modal-title"
        >
          <div className="surface-surreal w-full max-w-lg rounded-3xl p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3
                  id="admin-tx-modal-title"
                  className="text-lg font-bold text-foreground"
                >
                  Transaction Details
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Verified payment record from Stripe Checkout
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

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-secondary/40 px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Amount
                </p>
                <p className="text-xl font-bold text-foreground">
                  ৳{Number(selectedTx.amount || 0).toLocaleString()}{" "}
                  {selectedTx.currency || "BDT"}
                </p>
              </div>
              <TransactionStatusPill status={selectedTx.paymentStatus} />
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Customer</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedTx.customerName || "Customer"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Customer Email</dt>
                <dd className="text-right font-mono text-foreground">
                  {selectedTx.customerEmail || selectedTx.userEmail || "—"}
                </dd>
              </div>
              {selectedTx.customerPhone && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Customer Phone</dt>
                  <dd className="text-right font-mono text-foreground">
                    {selectedTx.customerPhone}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Catering Manager</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedTx.managerName || "Catering Manager"}
                </dd>
              </div>
              {selectedTx.managerEmail && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Manager Email</dt>
                  <dd className="text-right font-mono text-foreground">
                    {selectedTx.managerEmail}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Package</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedTx.packageTitle || "—"}
                </dd>
              </div>
              {selectedTx.eventDate && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Event Date</dt>
                  <dd className="text-right font-semibold text-foreground">
                    {selectedTx.eventDate}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Payment Method</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedTx.paymentMethod || "Stripe Checkout"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="max-w-[240px] truncate text-right font-mono text-foreground">
                  {selectedTx.paymentIntentId || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Stripe Session ID</dt>
                <dd className="max-w-[240px] truncate text-right font-mono text-foreground">
                  {selectedTx.sessionId || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Paid Date</dt>
                <dd className="text-right font-semibold text-foreground">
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
