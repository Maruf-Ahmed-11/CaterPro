"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { CalendarCheck, Check, ChefHat, Clock, Package, X } from "lucide-react";
import { SAMPLE_BOOKINGS, SAMPLE_PACKAGES } from "@/lib/sample-data";
import type { Booking, BookingStatus } from "@/types";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadge";

export default function ManagerDashboardView({ userName }: { userName: string }) {
  const [bookings, setBookings] = useState<Booking[]>(SAMPLE_BOOKINGS);

  const updateStatus = (id: string, nextStatus: BookingStatus) => {
    setBookings((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, status: nextStatus } : item
      )
    );
    toast.success(`Booking marked as ${nextStatus.replace("_", " ")}.`);
  };

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Catering Manager Studio
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Hello, {userName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review incoming requests, confirm bookings, update event progress, and manage packages.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Pending Requests", value: pendingCount, icon: Clock },
          { label: "Confirmed Events", value: confirmedCount, icon: CalendarCheck },
          { label: "Completed Events", value: completedCount, icon: ChefHat },
          { label: "Active Packages", value: SAMPLE_PACKAGES.length, icon: Package },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface-surreal rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <Icon className="h-4 w-4 text-success" />
            </div>
            <p className="mt-3 text-3xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Requests Management Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Customer Requests & Bookings
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-semibold">Event / Package</th>
                <th className="px-6 py-3 font-semibold">Customer</th>
                <th className="px-6 py-3 font-semibold">Date & Guests</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Payment</th>
                <th className="px-6 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {bookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-secondary/30">
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/bookings/${booking._id}`}
                      className="font-semibold text-foreground hover:text-primary"
                    >
                      {booking.packageTitle}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      ${booking.totalAmount.toLocaleString()}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {booking.customerName}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {booking.eventDate} · {booking.guestCount} guests
                  </td>
                  <td className="px-6 py-4">
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td className="px-6 py-4">
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {booking.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(booking._id, "confirmed")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(booking._id, "rejected")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      {booking.status === "confirmed" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(booking._id, "completed")}
                          className="badge-moss cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
                        >
                          Mark Completed
                        </button>
                      )}
                      <Link
                        href={`/dashboard/bookings/${booking._id}`}
                        className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
