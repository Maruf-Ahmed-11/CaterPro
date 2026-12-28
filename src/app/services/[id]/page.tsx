import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import PackageDetailsClient from "./PackageDetailsClient";

export default function PackageDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-9 w-9 animate-spin text-primary" />
        </div>
      }
    >
      <PackageDetailsClient />
    </Suspense>
  );
}
