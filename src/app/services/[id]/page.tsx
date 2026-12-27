import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import PackageBookingForm from "@/components/PackageBookingForm";
import { SAMPLE_PACKAGES, SAMPLE_REVIEWS } from "@/lib/sample-data";

export function generateStaticParams() {
  return SAMPLE_PACKAGES.map((pkg) => ({ id: pkg._id }));
}

function PackageDetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="h-5 w-44 animate-pulse rounded-full bg-muted" />
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="aspect-[16/9] w-full animate-pulse rounded-3xl bg-card" />
          <div className="h-10 w-2/3 animate-pulse rounded-xl bg-card" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-card" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-96 w-full animate-pulse rounded-3xl bg-card" />
        </div>
      </div>
    </div>
  );
}

export default function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PackageDetailsSkeleton />}>
      <PackageDetailsContent params={params} />
    </Suspense>
  );
}

async function PackageDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = SAMPLE_PACKAGES.find((item) => item._id === id);

  if (!pkg) {
    notFound();
  }

  const packageReviews = SAMPLE_REVIEWS.filter(
    (review) => review.packageId === pkg._id
  );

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
        {/* Main Content */}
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
            <span className="badge-amethyst absolute left-4 top-4 rounded-full px-3.5 py-1 text-xs font-semibold backdrop-blur-sm">
              {pkg.category}
            </span>
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-primary text-primary" />
                {pkg.rating.toFixed(1)} ({pkg.reviewCount} reviews)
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

          {/* Menu Items */}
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

          {/* Service Highlights */}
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

          {/* Customer Reviews */}
          <section className="mt-8">
            <h2 className="text-xl font-bold text-foreground">
              Customer Reviews
            </h2>
            {packageReviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No written reviews yet for this package.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {packageReviews.map((review) => (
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

        {/* Sticky Booking Form */}
        <aside className="lg:col-span-4">
          <PackageBookingForm pkg={pkg} />
        </aside>
      </div>
    </div>
  );
}
