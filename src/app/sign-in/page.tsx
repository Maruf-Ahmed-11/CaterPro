"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import Logo from "@/components/Logo";
import GoogleSignInButton from "@/components/GoogleSignInButton";

function SignInForm() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const safeCallbackUrl =
    callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/dashboard";
  const authError = searchParams.get("error");
  const loggedOut = searchParams.get("loggedOut") === "1";

  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // If user is already authenticated (and didn't just log out), leave /sign-in immediately
  useEffect(() => {
    if (!sessionPending && session?.user && !loggedOut) {
      window.location.replace(safeCallbackUrl);
    }
  }, [sessionPending, session?.user, loggedOut, safeCallbackUrl]);

  useEffect(() => {
    if (authError) {
      const msg = "Google sign-in could not be completed. Please try again.";
      toast.error(msg);
      const frame = window.requestAnimationFrame(() => setFormError(msg));
      return () => window.cancelAnimationFrame(frame);
    }
    const clearFields = () => {
      formRef.current?.reset();
      setEmail("");
      setPassword("");
    };
    clearFields();
    const timer1 = window.setTimeout(clearFields, 100);
    const timer2 = window.setTimeout(clearFields, 400);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [authError, loggedOut]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      const msg = "Please enter a valid registered email address.";
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!password) {
      const msg = "Please enter your password.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });
      if (error) {
        const raw = (error.message || "").toLowerCase();
        const msg =
          raw.includes("invalid") || raw.includes("credential") || raw.includes("password")
            ? "Invalid email or password. Please check your credentials and try again."
            : error.message || "Invalid email or password.";
        setFormError(msg);
        toast.error(msg);
        return;
      }
      // Do not block navigation if Express /jwt token sync is slow or warming up
      void getTokenFromClient(true).catch(() => {});
      toast.success("Welcome back to CaterPro!");
      // Hard redirect ensures the fresh BetterAuth cookie is sent to proxy.ts & Server Components
      window.location.assign(safeCallbackUrl);
    } catch {
      const msg = "Unable to reach the authentication server. Please try again.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!sessionPending && session?.user && !loggedOut) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center px-4 py-16">
        <div className="surface-surreal flex flex-col items-center rounded-3xl px-8 py-10 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-sm font-semibold text-foreground">
            Redirecting to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-10 top-10 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-10 h-64 w-64 rounded-full bg-success/10 blur-3xl"
      />

      <div className="surface-surreal relative grid w-full grid-cols-1 overflow-hidden rounded-[2rem] lg:grid-cols-12">
        {/* Left Surreal Editorial Visual Panel */}
        <div className="relative hidden min-h-[580px] flex-col justify-between overflow-hidden bg-[#0C0A24] p-9 text-[#EEF0F6] lg:col-span-5 lg:flex">
          <Image
            src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80"
            alt="Elegant catering table setting"
            fill
            unoptimized
            priority
            className="object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0C0A24] via-[#0C0A24]/75 to-[#1E184E]/60"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B89EFF]/40 bg-[#0C0A24]/60 px-3.5 py-1.5 text-[11px] font-semibold text-[#D2C1FF] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              CaterPro Portal
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-[1.15] tracking-tight">
              Every feast, quotation, and milestone in one serene hub.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD0E8]">
              Coordinate menus, approve bookings, and verify event completion
              without switching between scattered chats.
            </p>
          </div>

          <div className="relative space-y-3">
            <div className="rounded-2xl border border-white/15 bg-[#0C0A24]/65 p-4 backdrop-blur-md">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-[#CFE3AC]">
                <ShieldCheck className="h-4 w-4 text-[#8FA866]" />
                <span>Pay only after service completion</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5AAC6]">
                Managers confirm availability with zero upfront charge. Secure
                Stripe checkout unlocks once your event is completed.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A5AAC6]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#8FA866]" />
              <span>Trusted by 45+ verified catering teams</span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
            <Link
              href="/sign-up"
              className="rounded-full border border-border bg-secondary/60 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              Create account
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in with your CaterPro account to manage events and bookings.
          </p>

          <form ref={formRef} onSubmit={handleSubmit} autoComplete="off" className="mt-7 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
              >
                {formError}
              </div>
            )}
            <div>
              <label
                htmlFor="caterpro-signin-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signin-email"
                  name="caterpro_email"
                  type="email"
                  required
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="host@caterpro.app"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="caterpro-signin-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signin-password"
                  name="caterpro_password"
                  type={showPassword ? "text" : "password"}
                  required
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-11 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="glow-amethyst mt-2 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login to CaterPro"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <GoogleSignInButton callbackURL={callbackUrl} />

          <p className="mt-6 text-center text-xs text-muted-foreground">
            New to CaterPro?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:underline"
            >
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
