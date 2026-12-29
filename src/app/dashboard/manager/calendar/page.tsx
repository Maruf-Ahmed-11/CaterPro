"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, MapPin, Users } from "lucide-react";
import type { Booking } from "@/types";
import { BookingStatusBadge } from "@/components/dashboard/StatusBadge";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ManagerEventCalendarPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed (Dec = 11)
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const now = new Date();
      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
    });

    let cancelled = false;
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list: Booking[] = Array.isArray(data.bookings) ? data.bookings : [];
        setBookings(
          list.filter((b) =>
            ["confirmed", "preparation", "in_progress", "completed"].includes(
              String(b.status)
            )
          )
        );
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load event schedule.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const bk of bookings) {
      const key = String(bk.eventDate || "").slice(0, 10);
      if (!key) continue;
      const list = map.get(key) || [];
      list.push(bk);
      map.set(key, list);
    }
    return map;
  }, [bookings]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedEvents = selectedDate ? eventsByDate.get(selectedDate) || [] : bookings;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Event Schedule
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Confirmed Event Calendar
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View your upcoming confirmed, in-preparation, ongoing, and completed catering events by date.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-bold text-foreground">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="surface-surreal overflow-hidden rounded-3xl p-4 sm:p-6">
        <div className="grid grid-cols-7 gap-2 pb-3 text-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-16 rounded-xl bg-secondary/25 sm:h-20" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const dayEvents = eventsByDate.get(dateKey) || [];
            const isSelected = selectedDate === dateKey;

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() =>
                  setSelectedDate((prev) => (prev === dateKey ? null : dateKey))
                }
                className={`flex h-16 cursor-pointer flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-colors sm:h-20 sm:p-2 ${
                  isSelected
                    ? "border-primary bg-accent/60"
                    : dayEvents.length > 0
                      ? "border-primary/40 bg-primary/5 hover:border-primary"
                      : "border-border/70 bg-background hover:bg-secondary/40"
                }`}
              >
                <span className="text-xs font-bold text-foreground">{day}</span>
                {dayEvents.length > 0 && (
                  <span className="badge-moss rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:px-2 sm:text-[10px]">
                    {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date / Upcoming Schedule List */}
      <div className="surface-surreal rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              {selectedDate ? `Events on ${selectedDate}` : "All Scheduled Events"}
            </h2>
          </div>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="cursor-pointer text-xs font-semibold text-primary hover:underline"
            >
              Show All Events
            </button>
          )}
        </div>

        {selectedEvents.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No confirmed events scheduled for this view.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {selectedEvents.map((bk) => (
              <div
                key={bk._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-foreground">
                      {bk.packageTitle}
                    </p>
                    <BookingStatusBadge status={bk.status} />
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{bk.eventDate}</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {bk.guestCount} guests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {bk.eventLocation}
                    </span>
                  </p>
                </div>
                <Link
                  href={`/dashboard/bookings/${bk._id}`}
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-border px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  Open Event
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
