"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Info,
  Loader2,
  Mail,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import PackageBookingForm from "@/components/PackageBookingForm";
import type { CateringPackage, MenuItem, Review } from "@/types";

function normalizeMenuItem(item: string | MenuItem): MenuItem {
  if (typeof item === "string") {
    return { name: item };
  }
  return item;
}

export default function PackageDetailsClient() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetch(`/api/packages/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Package not found.");
        if (!cancelled) {
          setPkg(data.package);
          setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load package.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">Package not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Link
          href="/packages"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          Back to All Packages
        </Link>
      </div>
    );
  }

  const normalizedMenu = (pkg.menuItems || []).map(normalizeMenuItem);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to All Catering Packages</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Hero Image */}
          <div className="surface-surreal relative aspect-[16/9] w-full overflow-hidden rounded-3xl">
            <Image
              src={pkg.image}
              alt={pkg.title}
              fill
              unoptimized
              priority
              className="object-cover"
            />
            <span className="badge-photo absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em]">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              {pkg.category}
            </span>
          </div>

          {/* Package Title & Description */}
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-primary text-primary" />
                {pkg.rating > 0
                  ? `${pkg.rating.toFixed(1)} (${pkg.reviewCount} reviews)`
                  : "New package"}
              </span>
              <span className="inline-flex items-center gap-1 font-medium">
                <Users className="h-4 w-4 text-primary" />
                Min. {pkg.minGuests} guests · Max. {pkg.maxGuests} guests
              </span>
              <span className="badge-moss rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
                {pkg.isAvailable ? "Available for Booking" : "Currently Unavailable"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {pkg.title}
              </h1>
              <a
                href="#booking-form"
                className="glow-amethyst inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95 lg:hidden"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Book This Package</span>
              </a>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {pkg.description}
            </p>
          </div>

          {/* Complete Included Menu Items */}
          {normalizedMenu.length > 0 && (
            <section className="surface-surreal mt-8 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <UtensilsCrossed className="h-5 w-5 text-primary" />
                  Included Menu Items
                </h2>
                <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  {normalizedMenu.length} {normalizedMenu.length === 1 ? "dish" : "dishes"}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {normalizedMenu.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex gap-3.5 rounded-2xl border border-border/80 bg-secondary/50 p-3.5"
                  >
                    {item.image && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-foreground">
                          {item.name}
                        </h3>
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                          {item.category || pkg.category}
                        </span>
                      </div>
                      {item.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Freshly prepared and included in this package.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Additional Package Information & Highlights */}
          <section className="surface-surreal mt-6 rounded-3xl p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
              <Info className="h-5 w-5 text-primary" />
              Additional Package Information
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-secondary/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Price Per Person
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  ৳{pkg.pricePerGuest.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl bg-secondary/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Guest Capacity
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {pkg.minGuests}–{pkg.maxGuests}
                </p>
              </div>
              <div className="rounded-2xl bg-secondary/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Minimum Order
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  ৳{(pkg.basePrice || pkg.pricePerGuest * pkg.minGuests).toLocaleString()}
                </p>
              </div>
            </div>

            {pkg.highlights?.length > 0 && (
              <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                {pkg.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-sm text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Catering Manager / Business Information */}
          <section className="surface-surreal mt-6 rounded-3xl p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
              <ChefHat className="h-5 w-5 text-success" />
              Catering Manager Information
            </h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/40 p-4">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {(pkg.managerName || "CM").slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="text-base font-bold text-foreground">
                    {pkg.managerName}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    {pkg.managerEmail}
                  </p>
                </div>
              </div>
              <span className="badge-moss rounded-full px-3 py-1 text-[11px] font-semibold">
                Verified Catering Partner
              </span>
            </div>
          </section>

          {/* Customer Reviews */}
          <section className="mt-8">
            <h2 className="text-xl font-bold text-foreground">
              Customer Reviews
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No verified reviews yet for this package.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="surface-surreal rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-foreground">
                        {review.customerName}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-primary">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-primary text-primary"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Booking Panel */}
        <aside className="lg:col-span-4">
          <PackageBookingForm pkg={pkg} />
        </aside>
      </div>
    </div>
  );
}
