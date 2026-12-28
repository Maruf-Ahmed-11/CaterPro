"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Save } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ImageUpload from "@/components/ImageUpload";

type ProfileUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  phone?: string | null;
  bio?: string | null;
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const user = session?.user as ProfileUser | undefined;
    if (!user) return;
    const frame = window.requestAnimationFrame(() => {
      setName(user.name || "");
      setImage(user.image || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
    });
    return () => window.cancelAnimationFrame(frame);
  }, [session?.user]);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image || undefined,
        phone: phone.trim(),
        bio: bio.trim(),
      });

      if (error) {
        toast.error(error.message || "Failed to update profile.");
        return;
      }

      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Unable to save profile right now.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const user = session?.user as ProfileUser | undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Account Settings
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your display name, contact details, and profile photo via ImgBB.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="surface-surreal space-y-6 rounded-3xl p-6 sm:p-8"
      >
        <ImageUpload
          value={image}
          onChange={setImage}
          label="Profile Photo"
          helperText="JPG, PNG, WebP, or GIF · Max 5MB (hosted on ImgBB)"
          aspect="square"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ""}
              disabled
              className="h-11 w-full cursor-not-allowed rounded-xl border border-border bg-secondary/70 px-3.5 text-sm text-muted-foreground"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Phone Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1700-000000"
            className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Short Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell hosts or caterers a bit about you..."
            className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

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
          <span>{saving ? "Saving..." : "Save Changes"}</span>
        </button>
      </form>
    </div>
  );
}
