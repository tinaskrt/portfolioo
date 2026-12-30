"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  MailOpen,
  Mail,
  Archive,
  X,
  Save,
} from "lucide-react";
import {
  listEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  listExperience,
  createExperience,
  updateExperience,
  deleteExperience,
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  listCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  listAwards,
  createAward,
  updateAward,
  deleteAward,
  listMessages,
  updateMessageStatus,
  deleteMessage,
} from "@/lib/firebase/services";
import {
  educationSchema,
  experienceSchema,
  projectSchema,
  certificateSchema,
  awardSchema,
} from "@/lib/validation";
import type {
  EducationItem,
  ExperienceItem,
  ExperienceType,
  ProjectItem,
  CertificateItem,
  AwardItem,
  ContactMessage,
} from "@/types/portfolio";
import { AdminField, AssetUploader, ConfirmDialog } from "./AdminWidgets";

type ToastFn = (type: "success" | "error", message: string) => void;

const splitLines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const splitCommas = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/* ==================== EDUCATION ==================== */

export function EducationEditor({ onToast }: { onToast: ToastFn }) {
  const [items, setItems] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<EducationItem> | null>(null);
  const [highlightsText, setHighlightsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EducationItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listEducation());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load education.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing({
      school: "",
      degree: "",
      startYear: "",
      endYear: "",
      description: "",
      highlights: [],
      order: items.length,
    });
    setHighlightsText("");
  };

  const openEdit = (item: EducationItem) => {
    setEditing(item);
    setHighlightsText((item.highlights ?? []).join("\n"));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      school: editing.school || "",
      degree: editing.degree || "",
      startYear: editing.startYear || "",
      endYear: editing.endYear || "",
      description: editing.description || "",
      highlights: splitLines(highlightsText),
      order: Number(editing.order ?? 0),
    };
    const parsed = educationSchema.safeParse(payload);
    if (!parsed.success) {
      onToast("error", Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid input.");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await updateEducation(editing.id, parsed.data);
        onToast("success", "Education entry updated.");
      } else {
        await createEducation(parsed.data);
        onToast("success", "Education entry added.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save education.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteEducation(deleteTarget.id);
      onToast("success", "Education entry deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-mono">About Timeline</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Education</h3>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-2xl text-[#f4f7f4]">
              {editing.id ? "Edit Education" : "New Education"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-[#98aaa1] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="School / Institution">
              <input
                type="text"
                value={editing.school || ""}
                onChange={(e) => setEditing({ ...editing, school: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Degree / Program">
              <input
                type="text"
                value={editing.degree || ""}
                onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Start Year">
              <input
                type="text"
                value={editing.startYear || ""}
                onChange={(e) => setEditing({ ...editing, startYear: e.target.value })}
                placeholder="e.g. 2021"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="End Year (blank = Present)">
              <input
                type="text"
                value={editing.endYear || ""}
                onChange={(e) => setEditing({ ...editing, endYear: e.target.value })}
                placeholder="e.g. 2025"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          </div>
          <AdminField label="Description">
            <textarea
              rows={3}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <AdminField label="Highlights (one per line)">
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <div className="flex items-end justify-between gap-4">
            <AdminField label="Display Order">
              <input
                type="number"
                min={0}
                value={editing.order ?? 0}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="glass-input w-28 rounded-xl px-4 py-2 text-sm"
              />
            </AdminField>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel h-40 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No education records yet. Click &ldquo;Add Education&rdquo; to create your first entry.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                  {item.startYear} — {item.endYear || "Present"} · Order #{item.order}
                </p>
                <h4 className="font-display text-2xl text-[#f4f7f4]">{item.degree}</h4>
                <p className="text-sm text-[#9db0a6]">{item.school}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="glass-button rounded-xl p-2.5 text-[#e6ede8]"
                  aria-label="Edit education"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="glass-button rounded-xl p-2.5 text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15"
                  aria-label="Delete education"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education Entry"
        description={`Remove "${deleteTarget?.degree}" from your portfolio?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}

/* ==================== EXPERIENCE ==================== */

export function ExperienceEditor({ onToast }: { onToast: ToastFn }) {
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<ExperienceItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listExperience());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load experience.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      position: editing.position || "",
      organization: editing.organization || "",
      startDate: editing.startDate || "",
      endDate: editing.endDate || "",
      description: editing.description || "",
      location: editing.location || "",
      type: (editing.type || "work") as ExperienceType,
      order: Number(editing.order ?? 0),
    };
    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) {
      onToast("error", Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid input.");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await updateExperience(editing.id, parsed.data);
        onToast("success", "Experience entry updated.");
      } else {
        await createExperience(parsed.data);
        onToast("success", "Experience entry added.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save experience.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteExperience(deleteTarget.id);
      onToast("success", "Experience entry deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-mono">About Timeline</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Experience</h3>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              position: "",
              organization: "",
              startDate: "",
              endDate: "",
              description: "",
              location: "",
              type: "work",
              order: items.length,
            })
          }
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-2xl text-[#f4f7f4]">
              {editing.id ? "Edit Experience" : "New Experience"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-[#98aaa1] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="Position / Role">
              <input
                type="text"
                value={editing.position || ""}
                onChange={(e) => setEditing({ ...editing, position: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Organization">
              <input
                type="text"
                value={editing.organization || ""}
                onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Start Date">
              <input
                type="text"
                value={editing.startDate || ""}
                onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                placeholder="e.g. Jan 2024"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="End Date (blank = Present)">
              <input
                type="text"
                value={editing.endDate || ""}
                onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Location">
              <input
                type="text"
                value={editing.location || ""}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Category Type">
              <select
                value={editing.type || "work"}
                onChange={(e) =>
                  setEditing({ ...editing, type: e.target.value as ExperienceType })
                }
                className="glass-input w-full rounded-xl bg-[#0a1222] px-4 py-2.5 text-sm"
              >
                <option value="work">Work Experience</option>
                <option value="internship">Internship</option>
                <option value="activity">Professional Activity</option>
              </select>
            </AdminField>
          </div>
          <AdminField label="Description">
            <textarea
              rows={3}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <div className="flex items-end justify-between gap-4">
            <AdminField label="Display Order">
              <input
                type="number"
                min={0}
                value={editing.order ?? 0}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="glass-input w-28 rounded-xl px-4 py-2 text-sm"
              />
            </AdminField>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel h-40 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No experience records yet. Click &ldquo;Add Experience&rdquo; to create your first entry.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                  {item.startDate} — {item.endDate || "Present"} · {item.type} · #{item.order}
                </p>
                <h4 className="font-display text-2xl text-[#f4f7f4]">{item.position}</h4>
                <p className="text-sm text-[#9db0a6]">{item.organization}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="glass-button rounded-xl p-2.5 text-[#e6ede8]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="glass-button rounded-xl p-2.5 text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience Entry"
        description={`Remove "${deleteTarget?.position}" from your portfolio?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}

/* ==================== PROJECTS ==================== */

export function ProjectsEditor({ onToast }: { onToast: ToastFn }) {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [techText, setTechText] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [galleryText, setGalleryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listProjects());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing({
      title: "",
      shortDescription: "",
      overview: "",
      objectives: "",
      features: [],
      technologies: [],
      category: "",
      role: "",
      thumbnailUrl: "",
      galleryUrls: [],
      liveUrl: "",
      repoUrl: "",
      year: "",
      featured: false,
      order: items.length,
    });
    setTechText("");
    setFeaturesText("");
    setGalleryText("");
  };

  const openEdit = (item: ProjectItem) => {
    setEditing(item);
    setTechText((item.technologies ?? []).join(", "));
    setFeaturesText((item.features ?? []).join("\n"));
    setGalleryText((item.galleryUrls ?? []).join("\n"));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || "",
      shortDescription: editing.shortDescription || "",
      overview: editing.overview || "",
      objectives: editing.objectives || "",
      features: splitLines(featuresText),
      technologies: splitCommas(techText),
      category: editing.category || "",
      role: editing.role || "",
      thumbnailUrl: editing.thumbnailUrl || "",
      galleryUrls: splitLines(galleryText),
      liveUrl: editing.liveUrl || "",
      repoUrl: editing.repoUrl || "",
      year: editing.year || "",
      featured: Boolean(editing.featured),
      order: Number(editing.order ?? 0),
    };
    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      onToast("error", Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid project fields.");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await updateProject(editing.id, parsed.data);
        onToast("success", "Project updated.");
      } else {
        await createProject(parsed.data);
        onToast("success", "Project published.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteProject(deleteTarget.id);
      onToast("success", "Project deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-mono">Portfolio Gallery</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Projects</h3>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-2xl text-[#f4f7f4]">
              {editing.id ? "Edit Project" : "New Project"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-[#98aaa1] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="Project Title">
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Category">
              <input
                type="text"
                value={editing.category || ""}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="e.g. Web Application"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Year">
              <input
                type="text"
                value={editing.year || ""}
                onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                placeholder="2026"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="My Role">
              <input
                type="text"
                value={editing.role || ""}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          </div>
          <AdminField label="Short Description (Card Preview)">
            <textarea
              rows={2}
              value={editing.shortDescription || ""}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <AdminField label="Full Overview (Details Modal)">
            <textarea
              rows={3}
              value={editing.overview || ""}
              onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <AdminField label="Purpose & Objectives">
            <textarea
              rows={2}
              value={editing.objectives || ""}
              onChange={(e) => setEditing({ ...editing, objectives: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="Technologies (comma-separated)">
              <input
                type="text"
                value={techText}
                onChange={(e) => setTechText(e.target.value)}
                placeholder="Next.js, TypeScript, Firebase"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Main Features (one per line)">
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AssetUploader
              label="Thumbnail Screenshot"
              folderPath={`projects/${editing.id || "draft"}`}
              accept="image/*"
              currentUrl={editing.thumbnailUrl}
              onUploaded={(url) => setEditing((prev) => ({ ...prev, thumbnailUrl: url }))}
              onError={(msg) => onToast("error", msg)}
            />
            <AssetUploader
              label="Add Gallery Image"
              folderPath={`projects/${editing.id || "draft"}/gallery`}
              accept="image/*"
              previewKind="file"
              onUploaded={(url) =>
                setGalleryText((prev) => (prev ? `${prev}\n${url}` : url))
              }
              onError={(msg) => onToast("error", msg)}
            />
          </div>
          <AdminField label="Gallery Image URLs (one per line)">
            <textarea
              rows={2}
              value={galleryText}
              onChange={(e) => setGalleryText(e.target.value)}
              className="glass-input w-full rounded-xl px-4 py-2 font-mono text-xs"
            />
          </AdminField>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <AdminField label="Live Demo URL">
              <input
                type="text"
                value={editing.liveUrl || ""}
                onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2 text-xs"
              />
            </AdminField>
            <AdminField label="Repository URL">
              <input
                type="text"
                value={editing.repoUrl || ""}
                onChange={(e) => setEditing({ ...editing, repoUrl: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2 text-xs"
              />
            </AdminField>
            <AdminField label="Display Order">
              <input
                type="number"
                min={0}
                value={editing.order ?? 0}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="glass-input w-full rounded-xl px-4 py-2 text-sm"
              />
            </AdminField>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Project
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel h-40 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No projects yet. Click &ldquo;Add Project&rdquo; to publish your first case study.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="glass-panel flex items-center gap-4 rounded-2xl p-4">
              {item.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="h-20 w-24 shrink-0 rounded-xl bg-white/[0.04]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#60a5fa]">
                  {item.category || "Project"} · #{item.order}
                </p>
                <h4 className="truncate font-display text-xl text-[#f4f7f4]">{item.title}</h4>
                <p className="truncate text-xs text-[#8ea197]">{item.shortDescription}</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="glass-button rounded-xl p-2 text-[#e6ede8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="glass-button rounded-xl p-2 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Remove "${deleteTarget?.title}" permanently?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}

/* ==================== CERTIFICATES ==================== */

export function CertificatesEditor({ onToast }: { onToast: ToastFn }) {
  const [items, setItems] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<CertificateItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CertificateItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listCertificates());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load certificates.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || "",
      issuer: editing.issuer || "",
      issueDate: editing.issueDate || "",
      imageUrl: editing.imageUrl || "",
      fileUrl: editing.fileUrl || "",
      credentialUrl: editing.credentialUrl || "",
      description: editing.description || "",
      order: Number(editing.order ?? 0),
    };
    const parsed = certificateSchema.safeParse(payload);
    if (!parsed.success) {
      onToast("error", Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid certificate.");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await updateCertificate(editing.id, parsed.data);
        onToast("success", "Certificate updated.");
      } else {
        await createCertificate(parsed.data);
        onToast("success", "Certificate added.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save certificate.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteCertificate(deleteTarget.id);
      onToast("success", "Certificate deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-mono">Portfolio Gallery</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Certificates</h3>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              issuer: "",
              issueDate: "",
              imageUrl: "",
              fileUrl: "",
              credentialUrl: "",
              description: "",
              order: items.length,
            })
          }
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Add Certificate
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-2xl text-[#f4f7f4]">
              {editing.id ? "Edit Certificate" : "New Certificate"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-[#98aaa1] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <AdminField label="Title">
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Issuing Organization">
              <input
                type="text"
                value={editing.issuer || ""}
                onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Issue Date">
              <input
                type="text"
                value={editing.issueDate || ""}
                onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AssetUploader
              label="Certificate Image Preview"
              folderPath={`certificates/${editing.id || "draft"}`}
              accept="image/*"
              currentUrl={editing.imageUrl}
              onUploaded={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
              onError={(msg) => onToast("error", msg)}
            />
            <AssetUploader
              label="Optional Full Document (PDF/Image)"
              folderPath={`certificates/${editing.id || "draft"}/doc`}
              accept="application/pdf,image/*"
              currentUrl={editing.fileUrl}
              previewKind="file"
              onUploaded={(url) => setEditing((prev) => ({ ...prev, fileUrl: url }))}
              onError={(msg) => onToast("error", msg)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="Credential Verification URL">
              <input
                type="text"
                value={editing.credentialUrl || ""}
                onChange={(e) => setEditing({ ...editing, credentialUrl: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2 text-xs"
              />
            </AdminField>
            <AdminField label="Display Order">
              <input
                type="number"
                min={0}
                value={editing.order ?? 0}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="glass-input w-28 rounded-xl px-4 py-2 text-sm"
              />
            </AdminField>
          </div>
          <AdminField label="Description">
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Certificate
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel h-40 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No certificates uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="glass-panel flex items-center gap-4 rounded-2xl p-4">
              {item.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="h-16 w-24 shrink-0 rounded-xl bg-white/[0.04]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
                  {item.issuer}
                </p>
                <h4 className="truncate font-display text-xl text-[#f4f7f4]">{item.title}</h4>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="glass-button rounded-xl p-2 text-[#e6ede8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="glass-button rounded-xl p-2 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certificate"
        description={`Remove "${deleteTarget?.title}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}

/* ==================== AWARDS ==================== */

export function AwardsEditor({ onToast }: { onToast: ToastFn }) {
  const [items, setItems] = useState<AwardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AwardItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AwardItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listAwards());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load awards.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || "",
      organization: editing.organization || "",
      date: editing.date || "",
      imageUrl: editing.imageUrl || "",
      description: editing.description || "",
      order: Number(editing.order ?? 0),
    };
    const parsed = awardSchema.safeParse(payload);
    if (!parsed.success) {
      onToast("error", Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid award.");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await updateAward(editing.id, parsed.data);
        onToast("success", "Award updated.");
      } else {
        await createAward(parsed.data);
        onToast("success", "Award added.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to save award.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteAward(deleteTarget.id);
      onToast("success", "Award deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-mono">Portfolio Gallery</p>
          <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Awards</h3>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              organization: "",
              date: "",
              imageUrl: "",
              description: "",
              order: items.length,
            })
          }
          className="inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Add Award
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-2xl text-[#f4f7f4]">
              {editing.id ? "Edit Award" : "New Award"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-[#98aaa1] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <AdminField label="Award Title">
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Awarding Organization">
              <input
                type="text"
                value={editing.organization || ""}
                onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
            <AdminField label="Award Date">
              <input
                type="text"
                value={editing.date || ""}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </AdminField>
          </div>
          <AssetUploader
            label="Award Image Preview"
            folderPath={`awards/${editing.id || "draft"}`}
            accept="image/*"
            currentUrl={editing.imageUrl}
            onUploaded={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
            onError={(msg) => onToast("error", msg)}
          />
          <AdminField label="Description">
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </AdminField>
          <div className="flex items-end justify-between gap-4">
            <AdminField label="Display Order">
              <input
                type="number"
                min={0}
                value={editing.order ?? 0}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="glass-input w-28 rounded-xl px-4 py-2 text-sm"
              />
            </AdminField>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Award
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel h-40 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No awards uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="glass-panel flex items-center gap-4 rounded-2xl p-4">
              {item.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="h-16 w-24 shrink-0 rounded-xl bg-white/[0.04]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
                  {item.organization}
                </p>
                <h4 className="truncate font-display text-xl text-[#f4f7f4]">{item.title}</h4>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="glass-button rounded-xl p-2 text-[#e6ede8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="glass-button rounded-xl p-2 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Award"
        description={`Remove "${deleteTarget?.title}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}

/* ==================== CONTACT MESSAGES ==================== */

export function MessagesInbox({ onToast }: { onToast: ToastFn }) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setMessages(await listMessages());
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (msg: ContactMessage, status: ContactMessage["status"]) => {
    try {
      await updateMessageStatus(msg.id, status);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status } : m))
      );
      onToast("success", `Marked as ${status}.`);
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      onToast("success", "Message deleted.");
    } catch (err) {
      onToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-mono">Inbox</p>
        <h3 className="mt-1 font-display text-3xl text-[#f4f7f4]">Contact Messages</h3>
      </div>

      {loading ? (
        <div className="glass-panel h-48 animate-pulse rounded-3xl" />
      ) : messages.length === 0 ? (
        <div className="glass-panel rounded-3xl border-dashed border-white/15 p-12 text-center text-sm text-[#8ea197]">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article key={msg.id} className="glass-panel rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        msg.status === "unread"
                          ? "rounded-full bg-[#2563eb] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white"
                          : "rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#a7b9b0]"
                      }
                    >
                      {msg.status}
                    </span>
                    <span className="font-mono text-[11px] text-[#8ea197]">
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ""}
                    </span>
                  </div>
                  <h4 className="mt-2 font-display text-2xl text-[#f4f7f4]">{msg.subject}</h4>
                  <p className="text-sm text-[#b9cac1]">
                    From {msg.name} &lt;
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-[#60a5fa] underline underline-offset-4"
                    >
                      {msg.email}
                    </a>
                    &gt;
                  </p>
                </div>

                <div className="flex gap-1.5">
                  {msg.status === "unread" ? (
                    <button
                      type="button"
                      onClick={() => void setStatus(msg, "read")}
                      title="Mark read"
                      className="glass-button rounded-xl p-2 text-[#e6ede8]"
                    >
                      <MailOpen className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void setStatus(msg, "unread")}
                      title="Mark unread"
                      className="glass-button rounded-xl p-2 text-[#e6ede8]"
                    >
                      <Mail className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void setStatus(msg, "archived")}
                    title="Archive"
                    className="glass-button rounded-xl p-2 text-[#c8d5ce]"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    title="Delete message"
                    className="glass-button rounded-xl p-2 text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-wrap rounded-xl border border-white/8 bg-black/25 p-4 text-sm leading-relaxed text-[#cfdcd5]">
                {msg.body}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Permanently delete message from "${deleteTarget?.name}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={busy}
      />
    </div>
  );
}
