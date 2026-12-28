"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Flag,
  Loader2,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

interface AdminBooking extends Booking {
  isFlagged?: boolean;
  adminNote?: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [managerFilter, setManagerFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const managers = useMemo(() => {
    return Array.from(
      new Set(bookings.map((b) => b.managerName).filter(Boolean))
    ).sort();
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const qMatch =
        !q ||
        (b.customerName || "").toLowerCase().includes(q) ||
        (b.customerEmail || "").toLowerCase().includes(q);
      const mgrMatch =
        managerFilter === "All" || b.managerName === managerFilter;
      const dateMatch = !dateFilter || b.eventDate === dateFilter;
      const payMatch =
        paymentFilter === "all" || b.paymentStatus === paymentFilter;
      const statusMatch = statusFilter === "all" || b.status === statusFilter;
      return qMatch && mgrMatch && dateMatch && payMatch && statusMatch;
    });
  }, [bookings, search, managerFilter, dateFilter, paymentFilter, statusFilter]);

  const hasFilters =
    Boolean(search) ||
    managerFilter !== "All" ||
    Boolean(dateFilter) ||
    paymentFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setManagerFilter("All");
    setDateFilter("");
    setPaymentFilter("all");
    setStatusFilter("all");
  };

  const toggleFlag = async (booking: AdminBooking) => {
    const nextFlag = !booking.isFlagged;
    try {
      const res = await fetch(`/api/bookings/${booking._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFlagged: nextFlag }),
      });
      if (!res.ok) {
        toast.error("Failed to update flag status.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) =>
          b._id === booking._id ? { ...b, isFlagged: nextFlag } : b
        )
      );
      toast.success(
        nextFlag
          ? "Booking flagged for review."
          : "Issue flag cleared."
      );
    } catch {
      toast.error("Network error updating flag.");
    }
  };

  const updateStatus = async (id: string, nextStatus: BookingStatus) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        toast.error("Failed to update booking status.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: nextStatus } : b))
      );
      toast.success(`Booking marked as ${nextStatus}.`);
    } catch {
      toast.error("Network error updating booking.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Booking Moderation
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage All Bookings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor every platform booking, verify payment statuses, flag reported issues, and handle fraudulent activity.
        </p>
      </div>

      {/* Filters */}
      <div className="surface-surreal grid grid-cols-1 gap-3 rounded-3xl p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name..."
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <select
          value={managerFilter}
          onChange={(e) => setManagerFilter(e.target.value)}
          className="h-10 rounded-full border border-input bg-background px-3 text-xs font-semibold text-foreground"
        >
          <option value="All">All Managers</option>
          {managers.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by event date"
          className="h-10 rounded-full border border-input bg-background px-3 text-xs text-foreground"
        />

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-10 rounded-full border border-input bg-background px-3 text-xs font-semibold text-foreground"
        >
          <option value="all">All Payments</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-full border border-input bg-background px-3 text-xs font-semibold text-foreground"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparation">Preparation</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-semibold text-foreground hover:border-primary"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Filters
        </button>
      )}

      {/* Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Platform Bookings ({filtered.length})
          </h2>
        </div>

        {filtered.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted-foreground">
            No bookings match the current filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package & Parties</th>
                  <th className="px-6 py-3 font-semibold">Date & Amount</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((b) => (
                  <tr
                    key={b._id}
                    className={
                      b.isFlagged
                        ? "bg-destructive/5 hover:bg-destructive/10"
                        : "hover:bg-secondary/30"
                    }
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/bookings/${b._id}`}
                          className="font-semibold text-foreground hover:text-primary"
                        >
                          {b.packageTitle}
                        </Link>
                        {b.isFlagged && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-bold text-destructive">
                            <AlertTriangle className="h-3 w-3" />
                            Flagged
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {b.customerName} → {b.managerName}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <p className="font-semibold text-foreground">
                        {b.eventDate}
                      </p>
                      <p className="text-muted-foreground">
                        ৳{Number(b.totalAmount || 0).toLocaleString()} BDT
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PaymentStatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <Link
                          href={`/dashboard/bookings/${b._id}`}
                          className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleFlag(b)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            b.isFlagged
                              ? "badge-moss"
                              : "border border-destructive/30 bg-destructive/10 text-destructive"
                          }`}
                        >
                          <Flag className="h-3 w-3" />
                          {b.isFlagged ? "Clear Flag" : "Flag"}
                        </button>
                        {b.status !== "cancelled" &&
                          b.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(b._id, "cancelled")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive"
                            >
                              <XCircle className="h-3 w-3" />
                              Cancel
                            </button>
                          )}
                      </div>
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
