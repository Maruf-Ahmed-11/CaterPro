"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
} from "lucide-react";
import type { Booking } from "@/types";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadge";

export default function CustomerDashboardView({ userName }: { userName: string }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const awaitingPaymentCount = bookings.filter(
    (b) => b.status === "completed" && b.paymentStatus === "unpaid"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Customer Dashboard
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your catering requests, pay for completed events, and share reviews.
          </p>
        </div>
        <Link
          href="/services"
          className="glow-amethyst inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95"
        >
          <span>Book New Package</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Bookings", value: bookings.length, icon: Clock },
          { label: "Confirmed Events", value: confirmedCount, icon: CalendarCheck },
          { label: "Completed Events", value: completedCount, icon: CheckCircle2 },
          { label: "Awaiting Payment", value: awaitingPaymentCount, icon: CreditCard },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface-surreal rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Bookings Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">My Event Bookings</h2>
          <span className="text-xs text-muted-foreground">
            Payment unlocks once marked Completed
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-foreground">
              You haven’t requested any bookings yet.
            </p>
            <Link
              href="/services"
              className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Browse Catering Packages
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Event Date</th>
                  <th className="px-6 py-3 font-semibold">Guests</th>
                  <th className="px-6 py-3 font-semibold">Total</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground">
                        {booking.packageTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.category}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {booking.eventDate}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {booking.guestCount}
                    </td>
                    <td className="px-6 py-4 font-semibold text-foreground">
                      ${booking.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/bookings/${booking._id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        {booking.status === "completed" &&
                        booking.paymentStatus === "unpaid"
                          ? "Pay / Details"
                          : "Details"}
                      </Link>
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
