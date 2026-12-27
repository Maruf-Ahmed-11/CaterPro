"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/types";
import CustomerDashboardView from "./CustomerDashboardView";
import ManagerDashboardView from "./ManagerDashboardView";
import AdminDashboardView from "./AdminDashboardView";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export default function DashboardClient() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/sign-in?callbackUrl=/dashboard");
    }
  }, [isPending, session?.user, router]);

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const user = session.user as SessionUser;
  const userName = user.name || user.email || "User";
  const role = (user.role || "customer").toLowerCase() as UserRole;

  if (role === "admin") {
    return <AdminDashboardView userName={userName} />;
  }
  if (role === "manager") {
    return <ManagerDashboardView userName={userName} />;
  }
  return <CustomerDashboardView userName={userName} />;
}
