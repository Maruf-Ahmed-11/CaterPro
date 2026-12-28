import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="surface-surreal flex h-20 w-20 items-center justify-center rounded-full text-destructive">
        <ShieldAlert className="h-10 w-10" />
      </div>

      <p className="mt-6 font-mono text-sm font-bold tracking-widest text-destructive">
        ERROR 403 · ACCESS RESTRICTED
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        You don’t have permission to view this page.
      </h1>

      <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
        This area is restricted based on your CaterPro account role (Customer,
        Catering Manager, or Admin). If you believe this is a mistake, sign in
        with an authorized account or return to your dashboard.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="glow-amethyst inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Homepage</span>
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Go to My Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
