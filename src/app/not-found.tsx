import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="surface-surreal flex h-20 w-20 items-center justify-center rounded-full text-primary">
        <Compass className="h-10 w-10" />
      </div>
      <p className="mt-6 font-mono text-sm font-bold tracking-widest text-primary">
        ERROR 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        This table isn’t set yet.
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
        The page or catering package you’re looking for may have moved or no
        longer exists. Let’s get you back to the main menu.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="glow-amethyst inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/services"
          className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          Explore Services
        </Link>
      </div>
    </div>
  );
}
