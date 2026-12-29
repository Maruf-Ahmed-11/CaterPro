"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  CalendarDays,
  ChefHat,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import NotificationBell from "@/components/dashboard/NotificationBell";
import type { UserRole } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CP";
}

function getRoleMeta(role: UserRole): {
  label: string;
  badgeClass: string;
  icon: typeof LayoutDashboard;
  nav: NavItem[];
} {
  if (role === "admin") {
    return {
      label: "Admin",
      badgeClass: "badge-amethyst",
      icon: ShieldCheck,
      nav: [
        { label: "Admin Console", href: "/dashboard/admin", icon: ShieldCheck },
        { label: "Manage Managers", href: "/dashboard/admin/managers", icon: ChefHat },
        { label: "Manage Customers", href: "/dashboard/admin/customers", icon: Users },
        { label: "Manage Packages", href: "/dashboard/admin/packages", icon: Package },
        { label: "Categories", href: "/dashboard/admin/categories", icon: FolderKanban },
        { label: "All Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
        { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
        { label: "Profile Settings", href: "/dashboard/profile", icon: UserIcon },
        { label: "Back to Site", href: "/", icon: Home },
      ],
    };
  }
  if (role === "manager") {
    return {
      label: "Catering Manager",
      badgeClass: "badge-moss",
      icon: ChefHat,
      nav: [
        { label: "Manager Studio", href: "/dashboard/manager", icon: ChefHat },
        { label: "Manage Packages", href: "/dashboard/manager/packages", icon: Package },
        { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: ClipboardList },
        { label: "Confirmed Events", href: "/dashboard/manager/events", icon: CalendarCheck },
        { label: "Event Calendar", href: "/dashboard/manager/calendar", icon: CalendarDays },
        { label: "Payments & Revenue", href: "/dashboard/manager/payments", icon: CreditCard },
        { label: "Profile Settings", href: "/dashboard/manager/profile", icon: UserIcon },
        { label: "Back to Site", href: "/", icon: Home },
      ],
    };
  }
  return {
    label: "Customer",
    badgeClass: "badge-amethyst",
    icon: LayoutDashboard,
    nav: [
      { label: "My Dashboard", href: "/dashboard/customer", icon: LayoutDashboard },
      { label: "Explore Packages", href: "/dashboard/customer/packages", icon: Package },
      { label: "My Wishlist", href: "/dashboard/customer/wishlist", icon: Heart },
      { label: "My Bookings", href: "/dashboard/customer/bookings", icon: ClipboardList },
      { label: "Profile Settings", href: "/dashboard/customer/profile", icon: UserIcon },
      { label: "Back to Site", href: "/", icon: Home },
    ],
  };
}

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = session?.user as SessionUser | undefined;
  const userName = user?.name || "Member";
  const userEmail = user?.email || "";
  const userImage = user?.image || null;
  const rawRole = String(user?.role || "customer").toLowerCase();
  const role: UserRole =
    rawRole === "admin" || rawRole === "manager" ? rawRole : "customer";
  const roleMeta = getRoleMeta(role);

  const handleLogout = async () => {
    setSidebarOpen(false);
    try {
      await authClient.signOut();
    } catch {
      // continue cleanup
    }
    try {
      localStorage.removeItem("access-token");
    } catch {
      // ignore storage errors
    }
    toast.success("Logged out successfully");
    router.push("/sign-in");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (
      href === "/dashboard" ||
      href === "/dashboard/customer" ||
      href === "/dashboard/manager" ||
      href === "/dashboard/admin"
    ) {
      return (
        pathname === href ||
        ((href === "/dashboard/customer" ||
          href === "/dashboard/manager" ||
          href === "/dashboard/admin") &&
          pathname === "/dashboard") ||
        pathname?.startsWith("/dashboard/bookings")
      );
    }
    return pathname === href;
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Profile Section */}
      <div className="border-b border-border p-4">
        <Link
          href="/dashboard/profile"
          onClick={() => setSidebarOpen(false)}
          className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-secondary/70"
        >
          {userImage ? (
            <Image
              src={userImage}
              alt={userName}
              width={42}
              height={42}
              unoptimized
              className="h-10.5 w-10.5 shrink-0 rounded-full border border-primary/30 object-cover"
            />
          ) : (
            <span className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {getInitials(userName)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
              {userName}
            </p>
            {userEmail && (
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {userEmail}
              </p>
            )}
          </div>
        </Link>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={`${roleMeta.badgeClass} inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide`}
          >
            <roleMeta.icon className="h-3 w-3" />
            {roleMeta.label}
          </span>
          <div className="hidden lg:block">
            <NotificationBell />
          </div>
        </div>
      </div>

      {/* Role-Specific Navigation */}
      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {roleMeta.label} Menu
        </p>
        {roleMeta.nav.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-accent text-accent-foreground font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
      {/* Mobile Dashboard Sub-Header */}
      <div className="surface-surreal flex items-center justify-between rounded-2xl px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="text-sm font-bold text-foreground">
            {roleMeta.label} Workspace
          </span>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-[#0C0A24]/60 backdrop-blur-sm"
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-border bg-card shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close dashboard menu"
              className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="surface-surreal hidden h-fit w-64 shrink-0 overflow-hidden rounded-3xl lg:sticky lg:top-24 lg:block">
        {sidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
