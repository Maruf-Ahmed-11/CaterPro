"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import Logo from "./Logo";

interface NavLink {
  name: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { name: "Home", href: "/" },
  { name: "Catering Services", href: "/services" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CP";
}

function formatRoleLabel(role?: string | null): string {
  const normalized = (role || "customer").toLowerCase();
  if (normalized === "admin") return "Admin";
  if (normalized === "manager") return "Catering Manager";
  return "Customer";
}

function isLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getDashboardLabel(pathname: string, role?: string | null): string {
  if (pathname.includes("/profile")) return "Account Settings";
  if (pathname.includes("/bookings")) return "Bookings";
  if (pathname.includes("/packages")) return "Packages";
  if (pathname.includes("/categories")) return "Categories";
  if (pathname.includes("/users")) return "Users";
  const normalized = (role || "customer").toLowerCase();
  if (normalized === "admin") return "Admin Console";
  if (normalized === "manager") return "Manager Studio";
  return "Customer Portal";
}

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedTheme = localStorage.getItem("caterpro-theme");
    const prefersDark =
      storedTheme !== null
        ? storedTheme === "dark"
        : document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle("dark", prefersDark);
    document.documentElement.classList.toggle("light", !prefersDark);
    // Sync client state after reading localStorage & DOM theme class
    const frame = window.requestAnimationFrame(() => {
      setIsDark(prefersDark);
      setMounted(true);
    });

    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (session?.user) {
      getTokenFromClient();
    }
  }, [session?.user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    document.documentElement.classList.toggle("light", !nextDark);
    localStorage.setItem("caterpro-theme", nextDark ? "dark" : "light");
    window.dispatchEvent(new Event("theme-change"));
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    try {
      await authClient.signOut();
    } catch {
      // Continue cleanup even if network call fails
    }
    try {
      localStorage.removeItem("access-token");
    } catch {
      // Ignore storage errors
    }
    toast.success("Logged out successfully");
    router.push("/sign-in");
    router.refresh();
  };

  const activeUser: SessionUser | null =
    mounted && session?.user ? (session.user as SessionUser) : null;
  const userName = activeUser?.name || "Account";
  const userEmail = activeUser?.email || "";
  const userImage = activeUser?.image || null;
  const roleLabel = formatRoleLabel(activeUser?.role);
  const initials = getInitials(userName);
  const isDashboard = pathname?.startsWith("/dashboard") ?? false;
  const isLoginActive = pathname === "/sign-in";
  const isRegisterActive = pathname === "/sign-up" || !isLoginActive;

  const renderUserMenu = () => (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        aria-expanded={isDropdownOpen}
        aria-haspopup="menu"
        aria-label="Open user menu"
        className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {userImage ? (
          <Image
            src={userImage}
            alt={userName}
            width={30}
            height={30}
            unoptimized
            className="h-7.5 w-7.5 rounded-full border border-primary/30 object-cover"
          />
        ) : (
          <span className="flex h-7.5 w-7.5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {initials}
          </span>
        )}
        <span className="hidden max-w-[110px] truncate text-xs font-semibold text-foreground sm:inline">
          {userName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
            isDropdownOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {isDropdownOpen && (
        <div
          role="menu"
          className="surface-surreal absolute right-0 z-50 mt-2.5 w-64 origin-top-right rounded-2xl p-2"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {userName}
            </p>
            {userEmail && (
              <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                {userEmail}
              </p>
            )}
            <span className="badge-amethyst mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
              {roleLabel}
            </span>
          </div>

          <div className="space-y-0.5 py-1.5">
            <Link
              role="menuitem"
              href="/dashboard"
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              <span>Dashboard</span>
            </Link>
            <Link
              role="menuitem"
              href="/dashboard/profile"
              onClick={() => setIsDropdownOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <UserIcon className="h-4 w-4 text-primary" />
              <span>Profile Settings</span>
            </Link>
          </div>

          <div className="border-t border-border pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur-xl transition-colors duration-200">
      <div
        className={`flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 ${
          isDashboard ? "w-full" : "mx-auto max-w-7xl"
        }`}
      >
        {/* Left: Logo (+ Workspace context on dashboard routes) */}
        <div className="flex items-center gap-4">
          <Logo />
          {isDashboard && (
            <>
              <span className="hidden h-5 w-px bg-border sm:block" />
              <span className="hidden items-center gap-2 text-sm font-semibold text-foreground sm:flex">
                <span className="h-2 w-2 rounded-full bg-success" />
                {getDashboardLabel(pathname, activeUser?.role)}
              </span>
            </>
          )}
        </div>

        {/* Center: Editorial Pill Navigation Track (public site) */}
        {!isDashboard && (
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full border border-border/80 bg-secondary/70 p-1 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-card text-primary shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right: Theme Toggle, Auth Controls & Mobile Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {mounted && isDark ? (
              <Sun className="h-4 w-4 text-iris" />
            ) : (
              <Moon className="h-4 w-4 text-primary" />
            )}
          </button>

          {!mounted || isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
          ) : activeUser ? (
            renderUserMenu()
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/sign-in"
                className={`rounded-full px-4 py-2 text-sm transition-all active:scale-[0.98] ${
                  isLoginActive
                    ? "glow-amethyst bg-primary font-semibold text-primary-foreground hover:opacity-95"
                    : "font-medium text-foreground hover:bg-secondary hover:text-primary"
                }`}
              >
                Login
              </Link>
              <Link
                href="/sign-up"
                className={`rounded-full px-4 py-2 text-sm transition-all active:scale-[0.98] ${
                  isRegisterActive
                    ? "glow-amethyst bg-primary font-semibold text-primary-foreground hover:opacity-95"
                    : "font-medium text-foreground hover:bg-secondary hover:text-primary"
                }`}
              >
                Register
              </Link>
            </div>
          )}

          {!isDashboard && (
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:text-primary md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-4.5 w-4.5" />
              ) : (
                <Menu className="h-4.5 w-4.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {!isDashboard && isMobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 shadow-xl md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <span>{link.name}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          {activeUser ? (
            <div className="mt-3 space-y-1 border-t border-border pt-3">
              <div className="px-4 py-1.5">
                <p className="truncate text-sm font-semibold text-foreground">
                  {userName}
                </p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {userEmail}
                </p>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <LayoutDashboard className="h-4 w-4 text-primary" />
                <span>Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-3 sm:hidden">
              <Link
                href="/sign-in"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`rounded-xl py-2.5 text-center text-sm transition-all ${
                  isLoginActive
                    ? "glow-amethyst bg-primary font-semibold text-primary-foreground hover:opacity-95"
                    : "border border-border bg-background font-medium text-foreground hover:bg-secondary"
                }`}
              >
                Login
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`rounded-xl py-2.5 text-center text-sm transition-all ${
                  isRegisterActive
                    ? "glow-amethyst bg-primary font-semibold text-primary-foreground hover:opacity-95"
                    : "border border-border bg-background font-medium text-foreground hover:bg-secondary"
                }`}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
