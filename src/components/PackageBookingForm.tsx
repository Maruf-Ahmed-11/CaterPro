"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Calendar, MapPin, Phone, ShieldCheck, Users } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { CateringPackage } from "@/types";

interface PackageBookingFormProps {
  pkg: CateringPackage;
}

export default function PackageBookingForm({ pkg }: PackageBookingFormProps) {
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [guestCount, setGuestCount] = useState(pkg.minGuests);
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validGuests = Number.isFinite(guestCount) ? Math.max(0, guestCount) : 0;
  const estimatedTotal = validGuests * pkg.pricePerGuest;
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please log in to request a booking.");
      router.push(`/sign-in?callbackUrl=/services/${pkg._id}`);
      return;
    }

    if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      toast.error("Please select a valid event date.");
      return;
    }

    if (eventDate < todayIso) {
      toast.error("Event date cannot be in the past.");
      return;
    }

    if (eventLocation.trim().length < 5) {
      toast.error("Please enter a complete event venue or address (at least 5 characters).");
      return;
    }

    if (customerPhone.trim()) {
      const digitsOnly = customerPhone.replace(/\D/g, "");
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        toast.error("Please enter a valid contact phone number.");
        return;
      }
    }

    if (!Number.isInteger(validGuests) || validGuests < pkg.minGuests || validGuests > pkg.maxGuests) {
      toast.error(
        `Guest count must be a whole number between ${pkg.minGuests} and ${pkg.maxGuests}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg._id,
          eventDate,
          eventLocation: eventLocation.trim(),
          customerPhone: customerPhone.trim(),
          guestCount: validGuests,
          specialRequirements: specialRequirements.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit booking request.");
        return;
      }

      toast.success(
        "Booking request submitted! Your manager will review and confirm shortly."
      );
      router.push(`/dashboard/bookings/${data.booking._id}`);
    } catch {
      toast.error("Network error submitting booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="booking-form" className="surface-surreal sticky top-24 scroll-mt-24 rounded-3xl p-6">
      <div className="flex items-baseline justify-between border-b border-border pb-4">
        <div>
          <span className="text-3xl font-bold text-foreground">
            ৳{pkg.pricePerGuest.toLocaleString()}
          </span>
          <span className="text-sm text-muted-foreground"> / person</span>
        </div>
        <span className="badge-moss rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
          {pkg.isAvailable ? "Available" : "Booked Out"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="booking-date"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <Calendar className="h-3.5 w-3.5 text-primary" />
            Event Date
          </label>
          <input
            id="booking-date"
            type="date"
            required
            min={todayIso}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div>
          <label
            htmlFor="booking-location"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <MapPin className="h-3.5 w-3.5 text-primary" />
            Event Location
          </label>
          <input
            id="booking-location"
            type="text"
            required
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            placeholder="Venue name, street, city"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <Phone className="h-3.5 w-3.5 text-primary" />
            Contact Phone
          </label>
          <input
            id="booking-phone"
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+880 1700-000000"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div>
          <label
            htmlFor="booking-guests"
            className="mb-1.5 flex items-center justify-between text-xs font-semibold text-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" />
              Expected Guests
            </span>
            <span className="font-normal text-muted-foreground">
              {pkg.minGuests}–{pkg.maxGuests}
            </span>
          </label>
          <input
            id="booking-guests"
            type="number"
            min={pkg.minGuests}
            max={pkg.maxGuests}
            required
            value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div>
          <label
            htmlFor="booking-notes"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Special Requirements (optional)
          </label>
          <textarea
            id="booking-notes"
            rows={3}
            value={specialRequirements}
            onChange={(e) => setSpecialRequirements(e.target.value)}
            placeholder="Dietary preferences, setup time, theme notes..."
            className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="rounded-2xl bg-secondary/70 p-4 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>
              ৳{pkg.pricePerGuest.toLocaleString()} × {validGuests} guests
            </span>
            <span>৳{estimatedTotal.toLocaleString()} BDT</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2 font-bold text-foreground">
            <span>Estimated Total</span>
            <span>৳{estimatedTotal.toLocaleString()} BDT</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !pkg.isAvailable}
          className="glow-amethyst flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting Request..." : "Book This Package"}
        </button>

        {!session?.user && (
          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={`/sign-in?callbackUrl=/services/${pkg._id}`}
              className="font-semibold text-primary hover:underline"
            >
              Login to book
            </Link>
          </p>
        )}

        <p className="flex items-start gap-2 rounded-xl bg-accent/60 p-3 text-xs text-accent-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <span>
            No payment is required now. You only pay the full amount after the
            Catering Manager marks your event Completed.
          </span>
        </p>
      </form>
    </div>
  );
}
