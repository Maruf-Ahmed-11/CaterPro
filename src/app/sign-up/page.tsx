"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  ChefHat,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import Logo from "@/components/Logo";
import GoogleSignInButton from "@/components/GoogleSignInButton";

type RegisterRole = "customer" | "manager";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterRole>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast.error("Please enter your name, email, and a 6+ character password.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (error) {
        toast.error(error.message || "Could not create account.");
        return;
      }

      await getTokenFromClient(true);
      toast.success("Account created! Welcome to CaterPro.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Unable to register right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-10 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-10 h-64 w-64 rounded-full bg-success/10 blur-3xl"
      />

      <div className="surface-surreal relative grid w-full grid-cols-1 overflow-hidden rounded-[2rem] lg:grid-cols-12">
        {/* Left Registration Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
            <Link
              href="/sign-in"
              className="rounded-full border border-border bg-secondary/60 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              Sign in
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Create your CaterPro account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Choose your role to start booking events or managing catering packages.
          </p>

          {/* Role Selector Cards */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                role === "customer"
                  ? "border-primary bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/30"
                  : "border-border bg-background text-foreground hover:border-primary/40"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  role === "customer"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-primary"
                }`}
              >
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Customer</p>
                <p className="text-[11px] text-muted-foreground">
                  Browse & book events
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole("manager")}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                role === "manager"
                  ? "border-success bg-[#ebf0e2] text-[#3a4a24] shadow-sm ring-1 ring-success/30 dark:bg-[#8FA866]/15 dark:text-[#CFE3AC]"
                  : "border-border bg-background text-foreground hover:border-success/50"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  role === "manager"
                    ? "bg-success text-success-foreground"
                    : "bg-secondary text-success"
                }`}
              >
                <ChefHat className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Catering Manager</p>
                <p className="text-[11px] opacity-80">
                  List menus & manage orders
                </p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="caterpro-signup-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signup-name"
                  name="caterpro_name"
                  type="text"
                  required
                  autoComplete="off"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ayesha Rahman"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="caterpro-signup-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signup-email"
                  name="caterpro_register_email"
                  type="email"
                  required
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
                htmlFor="caterpro-signup-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signup-password"
                  name="caterpro_register_password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              className="glow-amethyst mt-1 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <GoogleSignInButton
            callbackURL="/dashboard"
            label="Sign up with Google"
          />

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-primary hover:underline"
            >
              Login here
            </Link>
          </p>
        </div>

        {/* Right Surreal Editorial Visual Panel */}
        <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#0C0A24] p-9 text-[#EEF0F6] lg:col-span-5 lg:flex">
          <Image
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80"
            alt="Fine dining catering plated dish"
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
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8FA866]/45 bg-[#0C0A24]/60 px-3.5 py-1.5 text-[11px] font-semibold text-[#CFE3AC] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Hospitality
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-[1.15] tracking-tight">
              Transparent pricing. Effortless event coordination.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD0E8]">
              Whether you’re hosting a wedding banquet or running a culinary
              brigade, CaterPro keeps every booking organized.
            </p>
          </div>

          <ul className="relative space-y-3 rounded-2xl border border-white/15 bg-[#0C0A24]/65 p-5 text-xs text-[#E2E5F5] backdrop-blur-md">
            {[
              "Fixed per-guest package pricing & full menus",
              "Manager-approved booking requests",
              "Secure Stripe payment after event completion",
              "Verified post-event customer reviews",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8FA866]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
