"use client";

import { useState, useEffect, type FormEvent } from "react";
import { Save, Loader2 } from "lucide-react";
import { fetchPortfolioSnapshot, saveProfile } from "@/lib/firebase/services";
import { DEFAULT_PROFILE } from "@/lib/default-content";
import { profileSchema } from "@/lib/validation";
import type { ProfileData } from "@/types/portfolio";
import { AdminField, AssetUploader } from "./AdminWidgets";

export function ProfileEditor({
  onToast,
}: {
  onToast: (type: "success" | "error", message: string) => void;
}) {
  const [form, setForm] = useState<Omit<ProfileData, "updatedAt">>({
    fullName: DEFAULT_PROFILE.fullName,
    tagline: DEFAULT_PROFILE.tagline,
    intro: DEFAULT_PROFILE.intro,
    bio: DEFAULT_PROFILE.bio,
    interests: DEFAULT_PROFILE.interests,
    goals: DEFAULT_PROFILE.goals,
    profileImageUrl: DEFAULT_PROFILE.profileImageUrl,
    cvUrl: "",
    email: "",
    location: "",
    socials: {
      linkedin: "",
      github: "",
      instagram: "",
      facebook: "",
      x: "",
      website: "",
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const snap = await fetchPortfolioSnapshot();
        const p = snap.profile;
        setForm({
          fullName: p.fullName || "",
          tagline: p.tagline || "",
          intro: p.intro || "",
          bio: p.bio || "",
          interests: p.interests || "",
          goals: p.goals || "",
          profileImageUrl: p.profileImageUrl || "",
          cvUrl: p.cvUrl || "",
          email: p.email || "",
          location: p.location || "",
          socials: {
            linkedin: p.socials?.linkedin || "",
            github: p.socials?.github || "",
            instagram: p.socials?.instagram || "",
            facebook: p.socials?.facebook || "",
            x: p.socials?.x || "",
            website: p.socials?.website || "",
          },
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      onToast("error", firstErr || "Please check your profile inputs.");
      return;
    }
    setSaving(true);
    try {
      await saveProfile(parsed.data);
      onToast("success", "Profile information saved to Firestore.");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="glass-panel h-64 animate-pulse rounded-3xl" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="eyebrow-mono">Personal Identity</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Profile &amp; CV</h3>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AdminField label="Full Name">
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>

          <AdminField label="Location">
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City, Country"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>

          <AdminField label="Email Address">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="maria@example.com"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>

          <AdminField label="Short Tagline">
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
        </div>

        <AdminField label="Personal Introduction (About Left Column)">
          <textarea
            rows={3}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
        </AdminField>

        <AdminField label="Biography / Background (About Right Column)">
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AdminField label="Interests & Focus">
            <textarea
              rows={3}
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>

          <AdminField label="Goals in Technology">
            <textarea
              rows={3}
              value={form.goals}
              onChange={(e) => setForm({ ...form, goals: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <AssetUploader
              label="Portrait Photograph"
              folderPath="profile"
              accept="image/*"
              currentUrl={form.profileImageUrl}
              onUploaded={(url) => {
                setForm((prev) => ({ ...prev, profileImageUrl: url }));
                onToast("success", "Portrait uploaded! Click Save Changes to publish.");
              }}
              onError={(msg) => onToast("error", msg)}
            />
            <AdminField label="Or paste Portrait Image URL">
              <input
                type="text"
                value={form.profileImageUrl}
                onChange={(e) => setForm({ ...form, profileImageUrl: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2 text-xs"
              />
            </AdminField>
          </div>

          <div className="space-y-3">
            <AssetUploader
              label="Curriculum Vitae / Résumé (PDF or Image)"
              folderPath="cv"
              accept="application/pdf,image/*"
              currentUrl={form.cvUrl}
              previewKind="file"
              onUploaded={(url) => {
                setForm((prev) => ({ ...prev, cvUrl: url }));
                onToast("success", "CV uploaded! Click Save Changes to publish.");
              }}
              onError={(msg) => onToast("error", msg)}
            />
            <AdminField label="Or paste CV URL">
              <input
                type="text"
                value={form.cvUrl}
                onChange={(e) => setForm({ ...form, cvUrl: e.target.value })}
                placeholder="https://..."
                className="glass-input w-full rounded-xl px-4 py-2 text-xs"
              />
            </AdminField>
          </div>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <p className="eyebrow-mono">Online Presence</p>
          <h4 className="mt-1 font-display text-2xl text-[#f4f7f4]">Social Media Links</h4>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(
            [
              ["linkedin", "LinkedIn URL"],
              ["github", "GitHub URL"],
              ["instagram", "Instagram URL"],
              ["facebook", "Facebook URL"],
              ["x", "X / Twitter URL"],
              ["website", "Personal Website URL"],
            ] as const
          ).map(([key, label]) => (
            <AdminField key={key} label={label}>
              <input
                type="text"
                value={form.socials[key] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socials: { ...form.socials, [key]: e.target.value },
                  })
                }
                placeholder="https://..."
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile Changes
        </button>
      </div>
    </form>
  );
}
