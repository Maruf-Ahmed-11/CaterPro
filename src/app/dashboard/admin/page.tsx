"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export default function AdminDashboardPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/sign-in?callbackUrl=/dashboard/admin");
    }
  }, [isPending, session?.user, router]);

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const user = session.user as SessionUser;
  return <AdminDashboardView userName={user.name || user.email || "Admin"} />;
}
