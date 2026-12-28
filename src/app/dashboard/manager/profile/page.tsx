"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Building2, Loader2, Save, User as UserIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ImageUpload from "@/components/ImageUpload";

export default function ManagerProfilePage() {
  const { data: session } = authClient.useSession();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Personal fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");

  // Business fields
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessImage, setBusinessImage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/profile")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load profile.");
        if (cancelled) return;
        const p = data.profile || {};
        setName(p.name || session?.user?.name || "");
        setEmail(p.email || session?.user?.email || "");
        setPhone(p.phone || "");
        setBio(p.bio || "");
        setImage(p.image || "");
        setBusinessName(p.businessName || "");
        setBusinessDescription(p.businessDescription || "");
        setBusinessPhone(p.businessPhone || "");
        setBusinessAddress(p.businessAddress || "");
        setBusinessImage(p.businessImage || "");
      })
      .catch(() => {
        if (!cancelled) {
          setName(session?.user?.name || "");
          setEmail(session?.user?.email || "");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user?.email, session?.user?.name]);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Manager name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          image,
          phone: phone.trim(),
          bio: bio.trim(),
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          businessPhone: businessPhone.trim(),
          businessAddress: businessAddress.trim(),
          businessImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save profile.");
        return;
      }

      // Sync BetterAuth client profile cache for navbar/sidebar
      await authClient.updateUser({
        name: name.trim(),
        ...(image ? { image } : {}),
        phone: phone.trim(),
        bio: bio.trim(),
      });

      toast.success("Manager & business profile updated!");
    } catch {
      toast.error("Network error saving profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Profile Management
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Business & Manager Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your catering business details and personal manager account information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Information Card */}
        <section className="surface-surreal space-y-5 rounded-3xl p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Building2 className="h-5 w-5 text-success" />
            Business Information
          </h2>

          <ImageUpload
            value={businessImage}
            onChange={setBusinessImage}
            label="Business Logo / Cover Image"
            helperText="JPG, PNG, WebP, or GIF · Max 5MB"
            aspect="wide"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Business Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Velvet Kitchen Catering"
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Business Contact Number
              </label>
              <input
                type="tel"
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                placeholder="+880 1700-000000"
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Business Address
            </label>
            <input
              type="text"
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              placeholder="House, Road, Area, Dhaka"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Business Description
            </label>
            <textarea
              rows={3}
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              placeholder="Describe your specialties, kitchen capacity, and service style..."
              className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </section>

        {/* Personal Manager Profile Card */}
        <section className="surface-surreal space-y-5 rounded-3xl p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <UserIcon className="h-5 w-5 text-primary" />
            Personal Profile
          </h2>

          <ImageUpload
            value={image}
            onChange={setImage}
            label="Manager Photo"
            helperText="JPG, PNG, WebP, or GIF · Max 5MB"
            aspect="square"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="h-11 w-full cursor-not-allowed rounded-xl border border-border bg-secondary/70 px-3.5 text-sm text-muted-foreground"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Personal Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1700-000000"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Short Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Lead event coordinator & culinary director..."
              className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
        </button>
      </form>
    </div>
  );
}
