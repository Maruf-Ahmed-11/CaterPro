import type { BookingStatus, PaymentStatus } from "@/types";

const BOOKING_STYLES: Record<BookingStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "border border-border bg-secondary text-secondary-foreground",
  },
  confirmed: {
    label: "Confirmed",
    className: "badge-amethyst",
  },
  preparation: {
    label: "Preparation",
    className: "badge-amethyst",
  },
  in_progress: {
    label: "In Progress",
    className: "badge-amethyst",
  },
  completed: {
    label: "Completed",
    className: "badge-moss",
  },
  rejected: {
    label: "Rejected",
    className: "border border-destructive/30 bg-destructive/10 text-destructive",
  },
  cancelled: {
    label: "Cancelled",
    className: "border border-border bg-muted text-muted-foreground",
  },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const cfg = BOOKING_STYLES[status] ?? BOOKING_STYLES.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "paid") {
    return (
      <span className="badge-moss inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        Paid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
      Unpaid
    </span>
  );
}
