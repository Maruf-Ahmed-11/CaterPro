"use client";

import Link from "next/link";
import { ChefHat, Clock, Flame, TrendingUp } from "lucide-react";

export interface AdminAnalyticsData {
  platformStats: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    completedEvents: number;
    paidRevenue: number;
    awaitingPaymentAmount: number;
    awaitingPaymentCount: number;
    openPipelineAmount: number;
  };
  managerBookings: Array<{
    managerEmail: string;
    managerName: string;
    totalBookings: number;
    completedBookings: number;
    paidRevenue: number;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    transactions: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
    totalAmount: number;
  }>;
  popularPackages: Array<{
    packageId: string;
    packageTitle: string;
    category: string;
    bookingCount: number;
    totalGuests: number;
    grossValue: number;
  }>;
  awaitingPayment: Array<{
    _id: string;
    packageTitle: string;
    customerName: string;
    managerName: string;
    eventDate: string;
    totalAmount: number;
  }>;
}

const STATUS_BARS: Array<{
  key: string;
  label: string;
  colorClass: string;
}> = [
  { key: "pending", label: "Pending", colorClass: "bg-muted-foreground/60" },
  { key: "confirmed", label: "Confirmed", colorClass: "bg-primary" },
  { key: "preparation", label: "Preparation", colorClass: "bg-primary/70" },
  { key: "in_progress", label: "In Progress", colorClass: "bg-info" },
  { key: "completed", label: "Completed", colorClass: "bg-success" },
  { key: "cancelled", label: "Cancelled / Rejected", colorClass: "bg-destructive/80" },
];

export default function AnalyticsCharts({
  analytics,
}: {
  analytics: AdminAnalyticsData | null;
}) {
  if (!analytics) return null;

  const {
    platformStats,
    statusDistribution,
    monthlyRevenue,
    managerBookings,
    popularPackages,
    awaitingPayment,
  } = analytics;

  const statusMap: Record<string, number> = {
    pending: 0,
    confirmed: 0,
    preparation: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const row of statusDistribution) {
    const key = row.status.toLowerCase();
    if (key === "cancelled" || key === "rejected") {
      statusMap.cancelled += row.count;
    } else if (key in statusMap) {
      statusMap[key] += row.count;
    } else {
      statusMap.pending += row.count;
    }
  }

  const maxStatusCount = Math.max(1, ...Object.values(statusMap));
  const maxMonthlyRev = Math.max(1, ...monthlyRevenue.map((m) => m.revenue));

  const totalValue =
    platformStats.paidRevenue +
    platformStats.awaitingPaymentAmount +
    platformStats.openPipelineAmount;
  const paidPct = totalValue > 0 ? (platformStats.paidRevenue / totalValue) * 100 : 0;
  const awaitingPct =
    totalValue > 0 ? (platformStats.awaitingPaymentAmount / totalValue) * 100 : 0;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const paidDash = (paidPct / 100) * circumference;
  const awaitingDash = (awaitingPct / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Row 1: Booking Status Breakdown + Revenue Donut */}
      <section
        aria-label="Booking status and revenue analytics"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="surface-surreal rounded-3xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Booking Status Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                MongoDB aggregation across {platformStats.totalBookings} total{" "}
                {platformStats.totalBookings === 1 ? "booking" : "bookings"}
              </p>
            </div>
            <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
              Aggregated
            </span>
          </div>

          <div className="mt-6 space-y-3.5">
            {STATUS_BARS.map(({ key, label, colorClass }) => {
              const count = statusMap[key] || 0;
              const widthPct =
                count > 0 ? Math.max(6, (count / maxStatusCount) * 100) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{label}</span>
                    <span className="font-mono text-muted-foreground">{count}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-surreal flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Revenue &amp; Pipeline
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Verified paid revenue vs. unpaid balances (BDT ৳)
            </p>
          </div>

          <div className="my-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="14"
                  className="text-secondary"
                />
                {paidDash > 0 && (
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="14"
                    strokeDasharray={`${paidDash} ${circumference}`}
                    strokeLinecap="round"
                    className="text-success transition-all duration-500"
                  />
                )}
                {awaitingDash > 0 && (
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="14"
                    strokeDasharray={`${awaitingDash} ${circumference}`}
                    strokeDashoffset={-paidDash}
                    strokeLinecap="round"
                    className="text-primary transition-all duration-500"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Paid
                </span>
                <span className="text-lg font-bold text-foreground">
                  {Math.round(paidPct)}%
                </span>
              </div>
            </div>

            <ul className="w-full space-y-2.5 text-xs">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-success" />
                  Paid Revenue
                </span>
                <span className="font-semibold text-foreground">
                  ৳{platformStats.paidRevenue.toLocaleString()}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  Awaiting Payment
                </span>
                <span className="font-semibold text-foreground">
                  ৳{platformStats.awaitingPaymentAmount.toLocaleString()}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
                  Open Pipeline
                </span>
                <span className="font-semibold text-foreground">
                  ৳{platformStats.openPipelineAmount.toLocaleString()}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Row 2: Monthly Revenue Trend */}
      <section className="surface-surreal rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-base font-bold text-foreground">Monthly Revenue</h2>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Aggregated from verified Stripe transactions in MongoDB
        </p>

        {monthlyRevenue.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No verified payment transactions yet to chart monthly revenue.
          </p>
        ) : (
          <div className="mt-6 flex items-end gap-4 overflow-x-auto pb-2">
            {monthlyRevenue.map((m) => {
              const heightPct = Math.max(12, Math.round((m.revenue / maxMonthlyRev) * 100));
              return (
                <div
                  key={m.month}
                  className="flex min-w-[78px] flex-1 flex-col items-center gap-2"
                >
                  <span className="text-[11px] font-bold text-foreground">
                    ৳{m.revenue.toLocaleString()}
                  </span>
                  <div className="flex h-36 w-full max-w-[60px] items-end rounded-xl bg-secondary/70 p-1">
                    <div
                      className="w-full rounded-lg bg-primary transition-all duration-500"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Row 3: Bookings per Manager + Popular Packages */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="surface-surreal overflow-hidden rounded-3xl">
          <div className="flex items-center gap-2 border-b border-border px-6 py-4">
            <ChefHat className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              Bookings per Catering Manager
            </h2>
          </div>
          {managerBookings.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              No manager bookings recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead className="border-b border-border bg-secondary/50 uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Manager</th>
                    <th className="px-4 py-3 text-center font-semibold">Bookings</th>
                    <th className="px-4 py-3 text-center font-semibold">Completed</th>
                    <th className="px-6 py-3 text-right font-semibold">Paid Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {managerBookings.map((m) => (
                    <tr key={m.managerEmail} className="hover:bg-secondary/30">
                      <td className="px-6 py-3">
                        <p className="font-semibold text-foreground">{m.managerName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {m.managerEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-foreground">
                        {m.totalBookings}
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {m.completedBookings}
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-foreground">
                        ৳{m.paidRevenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="surface-surreal overflow-hidden rounded-3xl">
          <div className="flex items-center gap-2 border-b border-border px-6 py-4">
            <Flame className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              Most Popular Packages
            </h2>
          </div>
          {popularPackages.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              No package booking trends yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {popularPackages.map((p, idx) => (
                <li
                  key={p.packageId}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-secondary/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      <span className="mr-2 font-mono text-xs text-primary">
                        #{idx + 1}
                      </span>
                      {p.packageTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.category} · {p.totalGuests.toLocaleString()} total guests
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold text-foreground">
                      {p.bookingCount}{" "}
                      {p.bookingCount === 1 ? "booking" : "bookings"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      ৳{p.grossValue.toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Row 4: Completed Bookings Awaiting Payment */}
      {awaitingPayment.length > 0 && (
        <section className="surface-surreal overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold text-foreground">
                Completed Bookings Awaiting Payment ({awaitingPayment.length})
              </h2>
            </div>
            <Link
              href="/dashboard/admin/transactions"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Open Transactions →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-xs">
              <thead className="border-b border-border bg-secondary/50 uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Package</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Manager</th>
                  <th className="px-6 py-3 font-semibold">Event Date</th>
                  <th className="px-6 py-3 text-right font-semibold">Amount Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {awaitingPayment.map((bk) => (
                  <tr key={bk._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-3 font-semibold text-foreground">
                      {bk.packageTitle}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {bk.customerName}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {bk.managerName}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {bk.eventDate}
                    </td>
                    <td className="px-6 py-3 text-right font-bold text-foreground">
                      ৳{bk.totalAmount.toLocaleString()} BDT
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
