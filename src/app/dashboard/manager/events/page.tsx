"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/types";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";

type EventFilter = "all" | "upcoming" | "ongoing" | "completed";

const EVENT_WORKFLOW: { key: BookingStatus; label: string }[] = [
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

const EVENT_STATUS_SET = new Set<BookingStatus>([
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
]);

export default function ManagerEventsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<EventFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          const all: Booking[] = Array.isArray(data.bookings)
            ? data.bookings
            : [];
          setBookings(all.filter((b) => EVENT_STATUS_SET.has(b.status)));
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load confirmed events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      upcoming: bookings.filter((b) => b.status === "confirmed").length,
      ongoing: bookings.filter(
        (b) => b.status === "preparation" || b.status === "in_progress"
      ).length,
      completed: bookings.filter((b) => b.status === "completed").length,
    }),
    [bookings]
  );

  const filtered = useMemo(() => {
    if (filter === "upcoming") return bookings.filter((b) => b.status === "confirmed");
    if (filter === "ongoing")
      return bookings.filter(
        (b) => b.status === "preparation" || b.status === "in_progress"
      );
    if (filter === "completed") return bookings.filter((b) => b.status === "completed");
    return bookings;
  }, [bookings, filter]);

  const updateEventStatus = async (id: string, nextStatus: BookingStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update event status.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: nextStatus } : b))
      );
      toast.success(
        nextStatus === "completed"
          ? "Event marked Completed! Customer can now complete payment."
          : `Event updated to ${nextStatus.replace("_", " ")}.`
      );
    } catch {
      toast.error("Network error updating event.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Confirmed Events
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Confirmed Events
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Advance events through Confirmed → Preparation → In Progress → Completed. Payment status is updated automatically only after Stripe verification.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "All Events", count: counts.all },
            { key: "upcoming", label: "Upcoming", count: counts.upcoming },
            { key: "ongoing", label: "Ongoing", count: counts.ongoing },
            { key: "completed", label: "Completed", count: counts.completed },
          ] as Array<{ key: EventFilter; label: string; count: number }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filter === tab.key
                ? "glow-amethyst bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Events List */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <CalendarCheck className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              No events in this view yet.
            </p>
            <Link
              href="/dashboard/manager/bookings"
              className="mt-4 inline-flex h-9 items-center rounded-full border border-border bg-background px-5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              Review Booking Requests
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((event) => {
              const stepIdx = EVENT_WORKFLOW.findIndex(
                (s) => s.key === event.status
              );
              const progress =
                stepIdx >= 0 ? ((stepIdx + 1) / EVENT_WORKFLOW.length) * 100 : 25;

              return (
                <div key={event._id} className="space-y-4 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/bookings/${event._id}`}
                          className="text-lg font-bold text-foreground hover:text-primary"
                        >
                          {event.packageTitle}
                        </Link>
                        <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                          {event.category}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Customer:{" "}
                        <strong className="text-foreground">
                          {event.customerName}
                        </strong>{" "}
                        ({event.customerEmail})
                        {event.customerPhone ? ` · ${event.customerPhone}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <BookingStatusBadge status={event.status} />
                      <PaymentStatusBadge status={event.paymentStatus} />
                    </div>
                  </div>

                  {/* Event Details Grid */}
                  <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="text-foreground">{event.eventDate}</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-success" />
                      <span className="truncate text-foreground">
                        {event.eventLocation}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                      <Users className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="text-foreground">
                        {event.guestCount} guests
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-3.5 py-2.5">
                      <span className="text-muted-foreground">Total</span>
                      <strong className="text-foreground">
                        ৳{Number(event.totalAmount || 0).toLocaleString()} BDT
                      </strong>
                    </div>
                  </div>

                  {/* 4-Step Event Status Progress Bar */}
                  <div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="mt-1.5 grid grid-cols-4 gap-2 text-[10px] font-bold uppercase tracking-wider">
                      {EVENT_WORKFLOW.map((step, idx) => (
                        <span
                          key={step.key}
                          className={
                            idx <= stepIdx
                              ? "text-foreground"
                              : "text-muted-foreground/70"
                          }
                        >
                          {step.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Workflow Progression Actions (NO manual Paid button) */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/dashboard/bookings/${event._id}`}
                      className="inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      View Details
                    </Link>

                    {event.status === "confirmed" && (
                      <button
                        type="button"
                        disabled={updatingId === event._id}
                        onClick={() => updateEventStatus(event._id, "preparation")}
                        className="glow-amethyst inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                      >
                        <ChefHat className="h-3.5 w-3.5" />
                        <span>Start Preparation</span>
                      </button>
                    )}

                    {event.status === "preparation" && (
                      <button
                        type="button"
                        disabled={updatingId === event._id}
                        onClick={() => updateEventStatus(event._id, "in_progress")}
                        className="glow-amethyst inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                      >
                        <CalendarCheck className="h-3.5 w-3.5" />
                        <span>Mark In Progress</span>
                      </button>
                    )}

                    {event.status === "in_progress" && (
                      <button
                        type="button"
                        disabled={updatingId === event._id}
                        onClick={() => updateEventStatus(event._id, "completed")}
                        className="badge-moss inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Mark Completed</span>
                      </button>
                    )}

                    {event.status === "completed" &&
                      event.paymentStatus === "unpaid" && (
                        <span className="text-xs text-muted-foreground">
                          Awaiting verified customer payment via Stripe
                        </span>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
