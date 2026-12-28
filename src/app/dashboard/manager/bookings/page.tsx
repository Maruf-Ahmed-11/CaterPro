"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Calendar,
  Check,
  Loader2,
  MapPin,
  Users,
  X,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

const FILTER_TABS: Array<{ key: "all" | BookingStatus; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
];

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | BookingStatus>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load booking requests.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return bookings;
    return bookings.filter((b) => b.status === activeFilter);
  }, [bookings, activeFilter]);

  const updateStatus = async (id: string, nextStatus: BookingStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: nextStatus } : item
        )
      );
      toast.success(`Booking marked as ${nextStatus.replace("_", " ")}.`);
    } catch {
      toast.error("Network error updating booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Booking Requests
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Customer Booking Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review event details and accept or reject requests based on availability. Package pricing is fixed and cannot be altered per booking.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? bookings.length
              : bookings.filter((b) => b.status === tab.key).length;
          const active = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "glow-amethyst bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Requests List */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted-foreground">
            No bookings found for this filter.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((booking) => (
              <div key={booking._id} className="space-y-4 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/bookings/${booking._id}`}
                        className="text-lg font-bold text-foreground hover:text-primary"
                      >
                        {booking.packageTitle}
                      </Link>
                      <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                        {booking.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Customer:{" "}
                      <strong className="text-foreground">
                        {booking.customerName}
                      </strong>{" "}
                      ({booking.customerEmail})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="text-foreground">{booking.eventDate}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-success" />
                    <span className="truncate text-foreground">
                      {booking.eventLocation}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                    <Users className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="text-foreground">
                      {booking.guestCount} guests
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-3.5 py-2.5">
                    <span className="text-muted-foreground">Fixed Total</span>
                    <strong className="text-foreground">
                      ৳{Number(booking.totalAmount || 0).toLocaleString()} BDT
                    </strong>
                  </div>
                </div>

                {booking.specialRequirements && (
                  <p className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-muted-foreground">
                    <strong className="text-foreground">Notes:</strong>{" "}
                    {booking.specialRequirements}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/dashboard/bookings/${booking._id}`}
                    className="inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    View Complete Details
                  </Link>

                  {booking.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={updatingId === booking._id}
                        onClick={() => updateStatus(booking._id, "confirmed")}
                        className="glow-amethyst inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept Booking
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === booking._id}
                        onClick={() => updateStatus(booking._id, "rejected")}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-4 text-xs font-semibold text-destructive disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}

                  {booking.status === "confirmed" && (
                    <button
                      type="button"
                      disabled={updatingId === booking._id}
                      onClick={() => updateStatus(booking._id, "in_progress")}
                      className="badge-amethyst h-9 cursor-pointer rounded-full px-4 text-xs font-semibold disabled:opacity-60"
                    >
                      Start Preparation
                    </button>
                  )}

                  {(booking.status === "confirmed" ||
                    booking.status === "in_progress") && (
                    <button
                      type="button"
                      disabled={updatingId === booking._id}
                      onClick={() => updateStatus(booking._id, "completed")}
                      className="badge-moss h-9 cursor-pointer rounded-full px-4 text-xs font-semibold disabled:opacity-60"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
