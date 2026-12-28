import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import ServicesCatalog from "@/components/ServicesCatalog";

export const metadata: Metadata = {
  title: "Explore Catering Packages | CaterPro",
  description:
    "Browse available catering packages inside your customer dashboard and submit a booking request.",
};

export default function CustomerPackagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Explore Catering Packages
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Available Catering Packages
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, filter, and open any package to view its full menu and submit a booking request.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <ServicesCatalog />
      </Suspense>
    </div>
  );
}
