"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChefHat, Eye, EyeOff, Lock, Mail, User, Users } from "lucide-react";
import { authClient } from "@/lib/auth-client";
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
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="surface-surreal grid w-full grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12">
        {/* Left Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
            <Link
              href="/sign-in"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Already registered?
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Create your CaterPro account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Choose whether you’re booking events or managing catering packages.
          </p>

          {/* Role Selector */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                role === "customer"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-foreground hover:border-primary/40"
              }`}
            >
              <Users className="h-5 w-5 shrink-0 text-primary" />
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
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-foreground hover:border-primary/40"
              }`}
            >
              <ChefHat className="h-5 w-5 shrink-0 text-success" />
              <div>
                <p className="text-sm font-semibold">Catering Manager</p>
                <p className="text-[11px] text-muted-foreground">
                  List menus & manage orders
                </p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-11 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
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
              className="glow-amethyst flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Register"}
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

        {/* Right Surreal Panel */}
        <div className="relative hidden flex-col justify-between bg-[#0C0A24] p-10 text-[#EEF0F6] lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#8B5CF6]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#8FA866]/20 blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex rounded-full border border-[#8FA866]/40 bg-[#8FA866]/15 px-3 py-1 text-[11px] font-semibold text-[#CFE3AC]">
              Three-Role Platform
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight">
              Built for transparent hospitality.
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-[#A5AAC6]">
              <li>• Fixed per-guest package pricing</li>
              <li>• Manager-approved event scheduling</li>
              <li>• Pay securely only after completion</li>
              <li>• Verified post-event customer reviews</li>
            </ul>
          </div>
          <p className="relative text-xs text-[#A5AAC6]">
            Admin accounts are provisioned separately for platform security.
          </p>
        </div>
      </div>
    </div>
  );
}
