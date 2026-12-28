"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import PackageBookingForm from "@/components/PackageBookingForm";
import type { CateringPackage, Review } from "@/types";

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
          href="/services"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          Back to Catering Services
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Catering Services</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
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

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-primary text-primary" />
                {pkg.rating > 0
                  ? `${pkg.rating.toFixed(1)} (${pkg.reviewCount} reviews)`
                  : "New package"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-4 w-4 text-primary" />
                {pkg.minGuests}–{pkg.maxGuests} guests
              </span>
              <span>
                Managed by{" "}
                <strong className="text-foreground">{pkg.managerName}</strong>
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {pkg.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {pkg.description}
            </p>
          </div>

          {pkg.menuItems?.length > 0 && (
            <section className="surface-surreal mt-8 rounded-3xl p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
                <UtensilsCrossed className="h-5 w-5 text-primary" />
                Included Menu Items
              </h2>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {pkg.menuItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-2xl bg-secondary/60 px-4 py-3 text-sm font-medium text-foreground"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pkg.highlights?.length > 0 && (
            <section className="surface-surreal mt-6 rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-foreground">
                Service Highlights
              </h2>
              <ul className="mt-4 space-y-3">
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
            </section>
          )}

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

        <aside className="lg:col-span-4">
          <PackageBookingForm pkg={pkg} />
        </aside>
      </div>
    </div>
  );
}
