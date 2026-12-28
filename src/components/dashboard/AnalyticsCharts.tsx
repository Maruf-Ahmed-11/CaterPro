"use client";

import type { Booking } from "@/types";

interface AnalyticsChartsProps {
  bookings: Booking[];
  title?: string;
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
  bookings,
  title = "Platform Booking & Revenue Analytics",
}: AnalyticsChartsProps) {
  const counts: Record<string, number> = {
    pending: 0,
    confirmed: 0,
    preparation: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };

  let paidRevenue = 0;
  let awaitingAmount = 0;
  let openPipeline = 0;

  for (const b of bookings) {
    const s = String(b.status || "pending").toLowerCase();
    const amt = Number(b.totalAmount || 0);
    if (s === "cancelled" || s === "rejected") {
      counts.cancelled += 1;
    } else if (s in counts) {
      counts[s] += 1;
    } else {
      counts.pending += 1;
    }

    if (b.paymentStatus === "paid") {
      paidRevenue += amt;
    } else if (s === "completed") {
      awaitingAmount += amt;
    } else if (s !== "cancelled" && s !== "rejected") {
      openPipeline += amt;
    }
  }

  const maxCount = Math.max(1, ...Object.values(counts));
  const totalValue = paidRevenue + awaitingAmount + openPipeline;
  const paidPct = totalValue > 0 ? (paidRevenue / totalValue) * 100 : 0;
  const awaitingPct = totalValue > 0 ? (awaitingAmount / totalValue) * 100 : 0;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const paidDash = (paidPct / 100) * circumference;
  const awaitingDash = (awaitingPct / 100) * circumference;

  return (
    <section aria-label={title} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Bar Chart: Booking Status Distribution */}
      <div className="surface-surreal rounded-3xl p-6 lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Booking Status Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Live distribution across {bookings.length} total{" "}
              {bookings.length === 1 ? "booking" : "bookings"}
            </p>
          </div>
          <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
            Live Data
          </span>
        </div>

        <div className="mt-6 space-y-3.5">
          {STATUS_BARS.map(({ key, label, colorClass }) => {
            const count = counts[key] || 0;
            const widthPct = count > 0 ? Math.max(6, (count / maxCount) * 100) : 0;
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

      {/* Donut Chart: Revenue Breakdown */}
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
                ৳{paidRevenue.toLocaleString()}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                Awaiting Payment
              </span>
              <span className="font-semibold text-foreground">
                ৳{awaitingAmount.toLocaleString()}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
                Open Pipeline
              </span>
              <span className="font-semibold text-foreground">
                ৳{openPipeline.toLocaleString()}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
