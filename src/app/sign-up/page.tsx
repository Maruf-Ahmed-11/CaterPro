"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import Logo from "@/components/Logo";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import ImageUpload from "@/components/ImageUpload";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // One-time Admin setup (vanishes completely once an Admin exists in MongoDB)
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [setupAsAdmin, setSetupAsAdmin] = useState(false);
  const [adminSecretKey, setAdminSecretKey] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/admin-exists")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const exists = Boolean(data?.hasAdmin);
        setHasAdmin(exists);
        if (exists) {
          setSetupAsAdmin(false);
        }
      })
      .catch(() => {
        if (!cancelled) setHasAdmin(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Password validation rules
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      toast.error("Full name is required.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!trimmedPhone) {
      toast.error("Phone number is required.");
      return;
    }
    if (!isPasswordValid) {
      toast.error(
        "Password must be 6+ characters with uppercase, lowercase, and a number."
      );
      return;
    }
    if (setupAsAdmin && !hasAdmin && !adminSecretKey.trim()) {
      toast.error("Please enter the Admin Secret Key for first-time setup.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        phone: trimmedPhone,
        bio: bio.trim(),
        ...(image ? { image } : {}),
      });

      if (error) {
        const msg = error.message || "Could not create account.";
        if (msg.toLowerCase().includes("exist") || msg.toLowerCase().includes("duplicate")) {
          toast.error("An account with this email already exists. Please log in.");
        } else {
          toast.error(msg);
        }
        return;
      }

      // If first-time admin setup was requested, verify server-side
      if (setupAsAdmin && hasAdmin === false) {
        const adminRes = await fetch("/api/auth/setup-admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secretKey: adminSecretKey.trim() }),
        });
        const adminData = await adminRes.json().catch(() => ({}));
        if (!adminRes.ok) {
          toast.error(
            adminData.error ||
              "Account created as Customer, but Admin key verification failed."
          );
        } else {
          toast.success("Administrator account created successfully!");
        }
      } else {
        toast.success("Account created! Welcome to CaterPro.");
      }

      await getTokenFromClient(true);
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
          <div className="mb-6 flex items-center justify-between">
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
            New accounts receive the <strong className="text-foreground">Customer</strong> role by default. Catering Manager accounts are approved by an Admin.
          </p>

          <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
            <ImageUpload
              value={image}
              onChange={setImage}
              label="Profile Photo (optional)"
              helperText="JPG, PNG, WebP, or GIF · Max 5MB"
              aspect="square"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="caterpro-signup-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Full Name *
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
                    className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="caterpro-signup-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="caterpro-signup-phone"
                    name="caterpro_phone"
                    type="tel"
                    required
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1700-000000"
                    className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="caterpro-signup-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email Address *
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
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="caterpro-signup-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="caterpro-signup-password"
                  name="caterpro_register_password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-11 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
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

              {password.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] sm:grid-cols-4">
                  {[
                    { ok: hasMinLength, label: "6+ chars" },
                    { ok: hasUppercase, label: "Uppercase" },
                    { ok: hasLowercase, label: "Lowercase" },
                    { ok: hasNumber, label: "Number" },
                  ].map((rule) => (
                    <span
                      key={rule.label}
                      className={`flex items-center gap-1 ${
                        rule.ok ? "text-success" : "text-muted-foreground"
                      }`}
                    >
                      {rule.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {rule.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="caterpro-signup-bio"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Short Bio (optional)
              </label>
              <textarea
                id="caterpro-signup-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Planning corporate events, family gatherings, etc."
                className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>

            {/* One-Time First Admin Setup (ONLY visible before first Admin exists) */}
            {hasAdmin === false && (
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSetupAsAdmin((prev) => !prev)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                    setupAsAdmin
                      ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary/30"
                      : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>First-Time Setup: Activate as Administrator</span>
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase text-primary">
                    {setupAsAdmin ? "Active" : "Select"}
                  </span>
                </button>

                {setupAsAdmin && (
                  <div className="space-y-2 rounded-2xl border border-primary/40 bg-secondary/50 p-3.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <label
                        htmlFor="caterpro-admin-key"
                        className="font-semibold text-foreground"
                      >
                        Admin Secret Key
                      </label>
                      <span className="font-mono text-[10px] text-primary">
                        Server-verified
                      </span>
                    </div>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-primary" />
                      <input
                        id="caterpro-admin-key"
                        type="password"
                        value={adminSecretKey}
                        onChange={(e) => setAdminSecretKey(e.target.value)}
                        placeholder="Enter admin setup key"
                        className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      This one-time option disappears permanently once the first Admin is created.
                    </p>
                  </div>
                )}
              </div>
            )}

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
              Register as a Customer in seconds. Catering Manager accounts are
              promoted securely by an Administrator.
            </p>
          </div>

          <ul className="relative space-y-3 rounded-2xl border border-white/15 bg-[#0C0A24]/65 p-5 text-xs text-[#E2E5F5] backdrop-blur-md">
            {[
              "Default Customer role enforced server-side",
              "Unique email & strong password validation",
              "Google social sign-up supported",
              "Admin-controlled Catering Manager promotions",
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
