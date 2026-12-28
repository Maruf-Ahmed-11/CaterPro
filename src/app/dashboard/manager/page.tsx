"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ManagerDashboardView from "@/components/dashboard/ManagerDashboardView";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export default function ManagerDashboardPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/sign-in?callbackUrl=/dashboard/manager");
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
  return <ManagerDashboardView userName={user.name || user.email || "Manager"} />;
}
