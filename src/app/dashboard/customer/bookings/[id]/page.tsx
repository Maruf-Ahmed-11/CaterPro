import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import BookingDetailsClient from "@/components/dashboard/BookingDetailsClient";

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <BookingDetailsClient
        backHref="/dashboard/customer/bookings"
        backLabel="Back to My Bookings"
      />
    </Suspense>
  );
}
