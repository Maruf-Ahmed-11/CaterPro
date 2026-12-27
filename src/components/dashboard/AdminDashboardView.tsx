"use client";

import Link from "next/link";
import { ChefHat, FolderKanban, ShieldCheck, Users } from "lucide-react";
import {
  SAMPLE_BOOKINGS,
  SAMPLE_CATEGORIES,
  SAMPLE_PACKAGES,
} from "@/lib/sample-data";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadge";

const SAMPLE_DIRECTORY = [
  { name: "Samira Ahmed", email: "samira@example.com", role: "customer" },
  { name: "Nadia Rahman", email: "nadia@velvetkitchen.app", role: "manager" },
  { name: "Tariq Mahmud", email: "tariq@tablecraft.app", role: "manager" },
  { name: "Tanvir Hossain", email: "tanvir@example.com", role: "customer" },
];

export default function AdminDashboardView({ userName }: { userName: string }) {
  const totalRevenue = SAMPLE_BOOKINGS.filter(
    (b) => b.paymentStatus === "paid"
  ).reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Admin Console
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Platform Overview — {userName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor users, catering managers, service categories, and platform activity.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Users & Managers", value: SAMPLE_DIRECTORY.length, icon: Users },
          { label: "Service Categories", value: SAMPLE_CATEGORIES.length, icon: FolderKanban },
          { label: "Listed Packages", value: SAMPLE_PACKAGES.length, icon: ChefHat },
          {
            label: "Verified Payments",
            value: `$${totalRevenue.toLocaleString()}`,
            icon: ShieldCheck,
          },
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Directory */}
        <div className="surface-surreal overflow-hidden rounded-3xl lg:col-span-5">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-bold text-foreground">
              Users & Catering Managers
            </h2>
          </div>
          <ul className="divide-y divide-border">
            {SAMPLE_DIRECTORY.map((person) => (
              <li
                key={person.email}
                className="flex items-center justify-between px-6 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {person.name}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {person.email}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    person.role === "manager" ? "badge-moss" : "badge-amethyst"
                  }`}
                >
                  {person.role}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Platform Activity */}
        <div className="surface-surreal overflow-hidden rounded-3xl lg:col-span-7">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-bold text-foreground">
              Recent Platform Bookings
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Booking</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 text-right font-semibold">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SAMPLE_BOOKINGS.map((booking) => (
                  <tr key={booking._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-foreground">
                        {booking.packageTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.customerName} → {booking.managerName}
                      </p>
                    </td>
                    <td className="px-6 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-3.5">
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/dashboard/bookings/${booking._id}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
