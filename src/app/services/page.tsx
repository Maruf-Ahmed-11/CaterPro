import { Suspense } from "react";
import type { Metadata } from "next";
import ServicesCatalog from "@/components/ServicesCatalog";
import { SAMPLE_CATEGORIES, SAMPLE_PACKAGES } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Catering Services | CaterPro",
  description:
    "Explore fixed-price wedding, corporate, birthday, and private dining catering packages.",
};

export default function ServicesPage() {
  const categoryNames = SAMPLE_CATEGORIES.map((c) => c.name);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 max-w-2xl">
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          All Catering Packages
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Transparent menus for every occasion
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Compare per-guest pricing, included dishes, and guest capacities.
          Submit a booking request with zero upfront payment.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-3xl border border-border bg-card"
              />
            ))}
          </div>
        }
      >
        <ServicesCatalog packages={SAMPLE_PACKAGES} categories={categoryNames} />
      </Suspense>
    </div>
  );
}
