import Link from "next/link";
import { LayoutDashboard, Package, Home } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="surface-surreal h-fit w-full shrink-0 rounded-3xl p-4 lg:sticky lg:top-24 lg:w-60">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Navigation
        </p>
        <nav className="mt-3 flex flex-row gap-1 overflow-x-auto lg:flex-col">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LayoutDashboard className="h-4 w-4 text-primary" />
            <span>Overview</span>
          </Link>
          <Link
            href="/services"
            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Package className="h-4 w-4 text-primary" />
            <span>Catering Packages</span>
          </Link>
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Home className="h-4 w-4" />
            <span>Back to Site</span>
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
