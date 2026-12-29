import { Suspense } from "react";
import type { Metadata } from "next";
import ServicesCatalog from "@/components/ServicesCatalog";

export const metadata: Metadata = {
  title: "All Catering Packages | CaterPro",
  description:
    "Browse, search, filter by category or price range, and compare all available catering packages.",
};

export default function PackagesPage() {
  return (
    <div className="flex flex-col">
      <section className="bg-editorial-grain relative overflow-hidden border-b border-white/10 text-[#EEF0F6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-[#B89EFF]/35 bg-[#8B5CF6]/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8CAFF] backdrop-blur-sm">
              All Catering Packages
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Transparent{" "}
              <span className="font-editorial text-[#D2C1FF]">menus</span>{" "}
              <span className="text-[#9FA5C3]">for every occasion.</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B2B7D2] sm:text-base">
              Compare per-person pricing, minimum guest requirements, and included
              dishes. Submit a booking request with zero upfront payment.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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
          <ServicesCatalog />
        </Suspense>
      </div>
    </div>
  );
}
