"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { slugify } from "@/lib/profile-schema";
import type { StudentLinks, StudentProject } from "@/lib/types";

export interface DashboardProfileData {
  id?: string;
  slug: string;
  isPublic: boolean;
  isFeatured: boolean;
  hideSchool: boolean;
  hideEmail: boolean;
  name: string;
  email: string;
  school: string;
  grade: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  projects: StudentProject[];
  links: StudentLinks;
}

interface SeedProjectInput {
  title: string;
  type: "research" | "project";
  link: string;
  description: string;
}

interface DashboardStudioProps {
  initialProfile: DashboardProfileData;
  hasSavedRecord: boolean;
  dbConfigured: boolean;
}

function TagEditor({
  label,
  placeholder,
  values,
  onChange,
  variant = "spark",
}: {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (next: string[]) => void;
  variant?: "spark" | "neutral";
}) {
  const [draft, setDraft] = useState("");

  function commitDraft(raw: string) {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existingLower = new Set(values.map((v) => v.toLowerCase()));
    const merged = [...values];
    for (const part of parts) {
      if (!existingLower.has(part.toLowerCase())) {
        existingLower.add(part.toLowerCase());
        merged.push(part);
      }
    }
    onChange(merged);
    setDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitDraft(draft);
    } else if (e.key === "Backspace" && !draft && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-ink">{label}</label>
      <div className="mt-1.5 flex flex-wrap gap-1.5 rounded-xl border border-ink/15 bg-white p-2.5 focus-within:border-spark focus-within:ring-2 focus-within:ring-spark/15">
        {values.map((item) => (
          <span
            key={item}
            className={
              variant === "spark"
                ? "inline-flex items-center gap-1 rounded-md border border-lilac/50 bg-lavender px-2.5 py-1 text-xs font-medium text-deep"
                : "inline-flex items-center gap-1 rounded-md bg-chalk px-2.5 py-1 text-xs font-medium text-ink/80"
            }
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(values.filter((v) => v !== item))}
              className="rounded-xs p-0.5 text-ink/50 hover:text-spark"
              aria-label={`Remove ${item}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) commitDraft(draft);
          }}
          placeholder={placeholder}
          className="min-w-[120px] flex-1 bg-transparent px-1 py-0.5 text-sm text-ink outline-none placeholder:text-ink/40 sm:min-w-[180px]"
        />
      </div>
      <p className="mt-1 text-xs text-ink/50">
        Press Enter or comma to add multiple items.
      </p>
    </div>
  );
}

export function DashboardStudio({
  initialProfile,
  hasSavedRecord,
  dbConfigured,
}: DashboardStudioProps) {
  const [profile, setProfile] = useState<DashboardProfileData>(initialProfile);
  const [slugTouched, setSlugTouched] = useState<boolean>(hasSavedRecord);
  const [savedSlug, setSavedSlug] = useState<string>(
    hasSavedRecord ? initialProfile.slug : ""
  );

  // Toggle & save state
  const [togglingSetting, setTogglingSetting] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [visibilityNotice, setVisibilityNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Resume + Project extraction state
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [seedProjects, setSeedProjects] = useState<SeedProjectInput[]>([
    { title: "", type: "research", link: "", description: "" },
  ]);
  const [extraNotes, setExtraNotes] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Full form save state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCopyProfileUrl() {
    if (!savedSlug || typeof window === "undefined") return;
    const url = `${window.location.origin}/students/${savedSlug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  }

  async function patchVisibilitySetting(patch: {
    isPublic?: boolean;
    hideEmail?: boolean;
    hideSchool?: boolean;
  }) {
    const previous = {
      isPublic: profile.isPublic,
      hideEmail: profile.hideEmail,
      hideSchool: profile.hideSchool,
    };

    setProfile((prev) => ({ ...prev, ...patch }));
    setTogglingSetting(true);
    setVisibilityNotice(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as {
        profile?: {
          slug: string;
          isPublic: boolean;
          hideEmail: boolean;
          hideSchool: boolean;
        };
        error?: string;
      };

      if (!res.ok || !json.profile) {
        throw new Error(json.error || "Failed to update visibility setting.");
      }

      setProfile((prev) => ({
        ...prev,
        isPublic: json.profile!.isPublic,
        hideEmail: json.profile!.hideEmail,
        hideSchool: json.profile!.hideSchool,
        slug: prev.slug || json.profile!.slug,
      }));
      setSavedSlug(json.profile.slug);

      if (patch.isPublic !== undefined) {
        setVisibilityNotice({
          type: "success",
          text: json.profile.isPublic
            ? "Saved — your profile is now live in the public directory."
            : "Saved — your profile is hidden from the public directory and /students/[slug].",
        });
      } else {
        setVisibilityNotice({
          type: "success",
          text: "Privacy preference saved.",
        });
      }
    } catch (err) {
      setProfile((prev) => ({ ...prev, ...previous }));
      setVisibilityNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unable to save visibility setting.",
      });
    } finally {
      setTogglingSetting(false);
    }
  }

  async function handleExtract() {
    setExtracting(true);
    setExtractStatus(null);

    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append("resume", resumeFile);
      }
      const nonEmptySeeds = seedProjects.filter(
        (p) => p.title.trim() || p.link.trim() || p.description.trim()
      );
      if (nonEmptySeeds.length > 0) {
        formData.append("projects", JSON.stringify(nonEmptySeeds));
      }
      if (extraNotes.trim()) {
        formData.append("notes", extraNotes.trim());
      }

      const res = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        extracted?: {
          name?: string;
          school?: string;
          grade?: string;
          headline?: string;
          bio?: string;
          skills?: string[];
          subjects?: string[];
          projects?: StudentProject[];
          links?: StudentLinks;
        };
        error?: string;
      };

      if (!res.ok || !json.extracted) {
        throw new Error(json.error || "AI extraction failed.");
      }

      const ex = json.extracted;
      setProfile((prev) => ({
        ...prev,
        name: ex.name?.trim() || prev.name,
        school: ex.school?.trim() ?? "",
        grade: ex.grade?.trim() ?? "",
        headline: ex.headline?.trim() ?? "",
        bio: ex.bio?.trim() ?? "",
        skills: ex.skills ?? [],
        subjects: ex.subjects ?? [],
        projects: ex.projects ?? [],
        links: {
          github: ex.links?.github?.trim() ?? "",
          linkedin: ex.links?.linkedin?.trim() ?? "",
          portfolio: ex.links?.portfolio?.trim() ?? "",
          other: ex.links?.other?.trim() ?? "",
        },
      }));
      setHasUnsavedChanges(true);
      setSaveStatus(null);

      setExtractStatus({
        type: "success",
        text: "Profile fields pre-filled from your upload! Review and tweak anything below, then save.",
      });
    } catch (err) {
      setExtractStatus({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not extract profile from uploads.",
      });
    } finally {
      setExtracting(false);
    }
  }

  async function saveProfile(overridePublic?: boolean) {
    setSaving(true);
    setSaveStatus(null);

    const payload = {
      ...profile,
      isPublic: overridePublic ?? profile.isPublic,
      slug: slugify(profile.slug || profile.name),
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        profile?: {
          slug: string;
          isPublic: boolean;
          hideEmail: boolean;
          hideSchool: boolean;
          name: string;
        };
        error?: string;
      };

      if (!res.ok || !json.profile) {
        throw new Error(json.error || "Failed to save profile.");
      }

      setProfile((prev) => ({
        ...prev,
        slug: json.profile!.slug,
        isPublic: json.profile!.isPublic,
      }));
      setSavedSlug(json.profile.slug);
      setSlugTouched(true);
      setHasUnsavedChanges(false);

      setSaveStatus({
        type: "success",
        text: json.profile.isPublic
          ? "Profile saved and published to the Buildemics directory!"
          : "Profile draft saved (currently hidden from the public directory).",
      });
    } catch (err) {
      setSaveStatus({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to save profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void saveProfile();
  }

  function updateProjectField(
    index: number,
    patch: Partial<StudentProject>
  ) {
    setProfile((prev) => {
      const next = [...prev.projects];
      next[index] = { ...next[index], ...patch };
      return { ...prev, projects: next };
    });
  }

  function addEditableProject() {
    setProfile((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: "", description: "", type: "research", link: "", tags: [] },
      ],
    }));
  }

  function removeEditableProject(index: number) {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  }

  return (
    <div className="space-y-6">
      {!dbConfigured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">PostgreSQL database not connected yet</p>
            <p className="mt-0.5 text-amber-800">
              Set <code className="rounded bg-white px-1 py-0.5 text-xs">DATABASE_URL</code> in{" "}
              <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code> and run{" "}
              <code className="rounded bg-white px-1 py-0.5 text-xs">npm run db:push</code> so toggles and profile saves persist to Postgres.
            </p>
          </div>
        </div>
      )}

      {/* 1. Consent & Privacy Controls */}
      <section
        className={`rounded-2xl border p-5 transition-all duration-300 sm:p-8 ${
          profile.isPublic
            ? "border-purple-500/30 bg-gradient-to-br from-[#1B1145] via-[#261663] to-[#130D2E] text-white shadow-lg shadow-purple-900/20"
            : "border-slate-200 bg-white text-[#1C1E21] shadow-xs"
        }`}
      >
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {profile.isPublic ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  Live &amp; Discoverable
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <Lock className="h-3.5 w-3.5" />
                  Private Draft — Not Indexed
                </span>
              )}

              {profile.isFeatured && (
                <span
                  title="Completed a Buildemics research programme"
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                    profile.isPublic
                      ? "border border-purple-300/30 bg-[#5C1FD0]/40 text-[#E9D5FF]"
                      : "bg-[#F4F2FF] text-[#5C1FD0]"
                  }`}
                >
                  Buildemics Researcher
                </span>
              )}
            </div>

            <h2
              className={`mt-3 text-lg font-semibold sm:text-xl ${
                profile.isPublic ? "text-white" : "text-[#1C1E21]"
              }`}
            >
              Show my profile in the Buildemics public directory
            </h2>
            <p
              className={`mt-1 text-sm ${
                profile.isPublic ? "text-white/75" : "text-slate-600"
              }`}
            >
              {profile.isPublic
                ? "Your profile is live across the directory, direct link, sitemap, and LLM index."
                : "Defaults to private. Switch to Public whenever you are ready to appear in search and AI crawlers."}
            </p>
          </div>

          {/* Interactive Segmented Toggle (Private / Public) */}
          <div
            role="radiogroup"
            aria-label="Show my profile in the Buildemics public directory"
            className={`inline-flex w-full shrink-0 items-center rounded-full p-1 transition-colors md:w-auto ${
              profile.isPublic
                ? "border border-white/15 bg-white/10"
                : "border border-slate-200 bg-slate-100"
            }`}
          >
            <button
              type="button"
              role="radio"
              aria-checked={!profile.isPublic}
              disabled={togglingSetting}
              onClick={() => {
                if (profile.isPublic) {
                  void patchVisibilitySetting({ isPublic: false });
                }
              }}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all disabled:opacity-60 md:flex-none ${
                !profile.isPublic
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-white/75 hover:text-white"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Private</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={profile.isPublic}
              disabled={togglingSetting}
              onClick={() => {
                if (!profile.isPublic) {
                  void patchVisibilitySetting({ isPublic: true });
                }
              }}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all disabled:opacity-60 md:flex-none ${
                profile.isPublic
                  ? "bg-emerald-500 text-white shadow-xs"
                  : "text-slate-600 hover:text-[#5C1FD0]"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Public</span>
            </button>
          </div>
        </div>

        {/* 4-Pill Live Visibility Status Bar */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Public Directory" },
            { label: "/students/[slug]" },
            { label: "sitemap.xml" },
            { label: "llms.txt" },
          ].map((surface) => (
            <div
              key={surface.label}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-300 ${
                profile.isPublic
                  ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-100"
                  : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              {profile.isPublic ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
              <span className="truncate">{surface.label}</span>
            </div>
          ))}
        </div>

        {/* Per-field privacy checkboxes */}
        <div
          className={`mt-5 grid grid-cols-1 gap-3 border-t pt-5 md:grid-cols-2 ${
            profile.isPublic ? "border-white/15" : "border-slate-200"
          }`}
        >
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              profile.isPublic
                ? "border-white/15 bg-white/[0.07] hover:border-purple-300/40"
                : "border-slate-200 bg-[#F8F9FA] hover:border-[#5C1FD0]/30"
            }`}
          >
            <input
              type="checkbox"
              checked={profile.hideEmail}
              disabled={togglingSetting}
              onChange={(e) =>
                void patchVisibilitySetting({ hideEmail: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#5C1FD0]"
            />
            <div>
              <span
                className={`flex items-center gap-1.5 text-sm font-medium ${
                  profile.isPublic ? "text-white" : "text-[#1C1E21]"
                }`}
              >
                {profile.hideEmail ? (
                  <EyeOff
                    className={`h-3.5 w-3.5 ${
                      profile.isPublic ? "text-[#C4B5FD]" : "text-[#5C1FD0]"
                    }`}
                  />
                ) : (
                  <Eye
                    className={`h-3.5 w-3.5 ${
                      profile.isPublic ? "text-white/60" : "text-slate-400"
                    }`}
                  />
                )}
                Hide email on public profile
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  profile.isPublic ? "text-white/70" : "text-slate-500"
                }`}
              >
                Recommended: keeps your email out of public HTML, JSON-LD, and
                llms.txt.
              </span>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              profile.isPublic
                ? "border-white/15 bg-white/[0.07] hover:border-purple-300/40"
                : "border-slate-200 bg-[#F8F9FA] hover:border-[#5C1FD0]/30"
            }`}
          >
            <input
              type="checkbox"
              checked={profile.hideSchool}
              disabled={togglingSetting}
              onChange={(e) =>
                void patchVisibilitySetting({ hideSchool: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#5C1FD0]"
            />
            <div>
              <span
                className={`flex items-center gap-1.5 text-sm font-medium ${
                  profile.isPublic ? "text-white" : "text-[#1C1E21]"
                }`}
              >
                {profile.hideSchool ? (
                  <EyeOff
                    className={`h-3.5 w-3.5 ${
                      profile.isPublic ? "text-[#C4B5FD]" : "text-[#5C1FD0]"
                    }`}
                  />
                ) : (
                  <Eye
                    className={`h-3.5 w-3.5 ${
                      profile.isPublic ? "text-white/60" : "text-slate-400"
                    }`}
                  />
                )}
                Hide school on public profile
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  profile.isPublic ? "text-white/70" : "text-slate-500"
                }`}
              >
                Only your grade and research work will appear publicly.
              </span>
            </div>
          </label>
        </div>

        {(visibilityNotice || (profile.isPublic && savedSlug)) && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            {visibilityNotice ? (
              <p
                className={`flex items-center gap-1.5 text-xs font-medium ${
                  visibilityNotice.type === "error"
                    ? profile.isPublic
                      ? "text-red-300"
                      : "text-red-600"
                    : profile.isPublic
                      ? "text-emerald-200"
                      : "text-emerald-700"
                }`}
              >
                {visibilityNotice.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{visibilityNotice.text}</span>
              </p>
            ) : (
              <span />
            )}

            {profile.isPublic && savedSlug && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyProfileUrl()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span className="text-emerald-200">Copied URL</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#C4B5FD]" />
                      <span>Copy Profile URL</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/students/${savedSlug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#5C1FD0] shadow-xs transition-colors hover:bg-[#F4F2FF]"
                >
                  <span>View Live Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Resume PDF Upload & AI Extraction */}
      <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-spark">
              <Sparkles className="h-3.5 w-3.5" />
              AI Profile Generator
            </span>
            <h2 className="mt-3 text-lg font-semibold text-ink">
              Upload your resume &amp; project links
            </h2>
            <p className="mt-1 text-sm text-ink/65">
              Upload a PDF resume, paste project links or short descriptions,
              and let Gemini structure your profile card. You can review and
              edit every field before saving.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* PDF Drop/Input */}
          <div className="min-w-0">
            <label className="block text-sm font-medium text-ink">
              Resume PDF (optional, up to 8 MB)
            </label>
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-spark/25 bg-lavender/40 px-4 py-8 text-center transition-colors hover:border-spark/60 hover:bg-lavender/70">
              <Upload className="h-7 w-7 text-spark" />
              <span className="mt-2 text-sm font-medium text-ink">
                {resumeFile ? resumeFile.name : "Choose a PDF resume"}
              </span>
              <span className="mt-1 text-xs text-ink/55">
                {resumeFile
                  ? `${(resumeFile.size / 1024).toFixed(0)} KB — click to replace`
                  : "Handles messy, multi-column, or incomplete resumes"}
              </span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setResumeFile(file);
                }}
              />
            </label>
            {resumeFile && (
              <button
                type="button"
                onClick={() => setResumeFile(null)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink/60 hover:text-red-600"
              >
                <FileText className="h-3.5 w-3.5" />
                Remove selected PDF
              </button>
            )}

            <div className="mt-4">
              <label className="block text-sm font-medium text-ink">
                Additional notes / mentor or research context
              </label>
              <textarea
                rows={3}
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="e.g., Grade 11 student at DPS RK Puram researching urban flood modeling with a Stanford PhD mentor..."
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
              />
            </div>
          </div>

          {/* Quick project links/descriptions */}
          <div className="min-w-0">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-ink">
                Projects &amp; links to include
              </label>
              <button
                type="button"
                onClick={() =>
                  setSeedProjects((prev) => [
                    ...prev,
                    { title: "", type: "project", link: "", description: "" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-spark hover:text-deep"
              >
                <Plus className="h-3.5 w-3.5" />
                Add project
              </button>
            </div>

            <div className="mt-2 space-y-3">
              {seedProjects.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-ink/10 bg-chalk/50 p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setSeedProjects((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, title: e.target.value } : p
                          )
                        )
                      }
                      placeholder="Project or paper title"
                      className="min-w-0 w-full rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-spark sm:flex-1"
                    />
                    <select
                      value={item.type}
                      onChange={(e) =>
                        setSeedProjects((prev) =>
                          prev.map((p, i) =>
                            i === idx
                              ? {
                                  ...p,
                                  type:
                                    e.target.value === "research"
                                      ? "research"
                                      : "project",
                                }
                              : p
                          )
                        )
                      }
                      className="rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-spark"
                    >
                      <option value="research">Research</option>
                      <option value="project">Project</option>
                    </select>
                    {seedProjects.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSeedProjects((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg p-1.5 text-ink/45 hover:bg-white hover:text-red-600"
                        aria-label="Remove project input"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.link}
                    onChange={(e) =>
                      setSeedProjects((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, link: e.target.value } : p
                        )
                      )
                    }
                    placeholder="https://github.com/... or paper link"
                    className="w-full rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-spark"
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      setSeedProjects((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, description: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Short 1-2 sentence description of what you built or discovered"
                    className="w-full rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-spark"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <button
            type="button"
            disabled={extracting}
            onClick={() => void handleExtract()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#5C1FD0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#2F1AA3] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {extracting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>
              {extracting
                ? "Extracting profile with AI..."
                : "Generate Profile with AI"}
            </span>
          </button>

          {extractStatus && (
            <p
              className={`flex items-center gap-1.5 text-sm font-medium ${
                extractStatus.type === "success"
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {extractStatus.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{extractStatus.text}</span>
            </p>
          )}
        </div>
      </section>

      {/* 3. Review, Edit & Publish Form */}
      <form
        onSubmit={handleFormSubmit}
        className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs sm:p-8"
      >
        <div className="border-b border-ink/10 pb-4">
          <h2 className="text-lg font-semibold text-ink">
            Review, Edit &amp; Publish Profile
          </h2>
          <p className="mt-1 text-sm text-ink/65">
            Fine-tune your details before saving. Nothing goes public unless
            the directory toggle above is switched on.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-ink">
              Full Name <span className="text-spark">*</span>
            </label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => {
                const nextName = e.target.value;
                setProfile((prev) => ({
                  ...prev,
                  name: nextName,
                  slug: slugTouched ? prev.slug : slugify(nextName),
                }));
              }}
              placeholder="Aarav Sharma"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-ink">
                Profile URL Slug
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlugTouched(false);
                  setProfile((prev) => ({
                    ...prev,
                    slug: slugify(prev.name),
                  }));
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-spark hover:text-deep"
              >
                <RefreshCw className="h-3 w-3" />
                Generate from name
              </button>
            </div>
            <div className="mt-1.5 flex items-center rounded-xl border border-ink/15 bg-chalk/60 px-3 focus-within:border-spark focus-within:bg-white focus-within:ring-2 focus-within:ring-spark/15">
              <span className="text-xs font-medium text-ink/50">
                /students/
              </span>
              <input
                type="text"
                value={profile.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setProfile((prev) => ({
                    ...prev,
                    slug: slugify(e.target.value),
                  }));
                }}
                placeholder="aarav-sharma"
                className="w-full bg-transparent py-2.5 pl-1 text-sm text-ink outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">
              Email{" "}
              {profile.hideEmail && (
                <span className="text-xs font-normal text-ink/50">
                  (hidden publicly)
                </span>
              )}
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="you@example.edu"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Grade</label>
            <input
              type="text"
              value={profile.grade}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, grade: e.target.value }))
              }
              placeholder="e.g., Grade 11"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-ink">
              School{" "}
              {profile.hideSchool && (
                <span className="text-xs font-normal text-ink/50">
                  (hidden publicly)
                </span>
              )}
            </label>
            <input
              type="text"
              value={profile.school}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, school: e.target.value }))
              }
              placeholder="High School Name"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-ink">
              Research Headline
            </label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, headline: e.target.value }))
              }
              placeholder="e.g., AI/ML Researcher exploring physics-informed neural networks for flood forecasting"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-ink">
              Bio &amp; Research Interests
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, bio: e.target.value }))
              }
              placeholder="Share your research focus, mentor collaboration, and what you love building..."
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-spark focus:ring-2 focus:ring-spark/15"
            />
          </div>

          <div className="md:col-span-2">
            <TagEditor
              label="Research Subjects"
              placeholder="Add subject (e.g., AI / Machine Learning, Biotech)"
              values={profile.subjects}
              onChange={(subjects) =>
                setProfile((prev) => ({ ...prev, subjects }))
              }
              variant="neutral"
            />
          </div>

          <div className="md:col-span-2">
            <TagEditor
              label="Technical Skills & Methods"
              placeholder="Add skill (e.g., Python, PyTorch, Wet Lab, R)"
              values={profile.skills}
              onChange={(skills) => setProfile((prev) => ({ ...prev, skills }))}
              variant="spark"
            />
          </div>
        </div>

        {/* Editable Projects */}
        <div className="mt-8 border-t border-ink/10 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Projects &amp; Research Work
              </h3>
              <p className="text-xs text-ink/60">
                Add papers, prototypes, or GitHub projects displayed on your
                profile card.
              </p>
            </div>
            <button
              type="button"
              onClick={addEditableProject}
              className="inline-flex items-center gap-1.5 rounded-lg bg-lavender px-3 py-1.5 text-xs font-semibold text-spark transition-colors hover:bg-spark hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Project
            </button>
          </div>

          {profile.projects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-ink/15 bg-chalk/50 p-5 text-center text-sm text-ink/60">
              No projects added yet. Upload a resume above or click &ldquo;Add
              Project&rdquo;.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {profile.projects.map((project, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-ink/12 bg-chalk/40 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                    <input
                      type="text"
                      value={project.title}
                      onChange={(e) =>
                        updateProjectField(idx, { title: e.target.value })
                      }
                      placeholder="Project / Paper Title"
                      className="min-w-0 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-spark sm:flex-1"
                    />
                    <select
                      value={project.type}
                      onChange={(e) =>
                        updateProjectField(idx, {
                          type:
                            e.target.value === "research"
                              ? "research"
                              : "project",
                        })
                      }
                      className="rounded-lg border border-ink/15 bg-white px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-spark"
                    >
                      <option value="research">Research</option>
                      <option value="project">Project</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeEditableProject(idx)}
                      className="rounded-lg p-2 text-ink/45 hover:bg-white hover:text-red-600"
                      aria-label="Remove project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <input
                      type="text"
                      value={project.link ?? ""}
                      onChange={(e) =>
                        updateProjectField(idx, { link: e.target.value })
                      }
                      placeholder="Project URL (GitHub, paper, demo)"
                      className="min-w-0 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-spark"
                    />
                    <input
                      type="text"
                      value={(project.tags ?? []).join(", ")}
                      onChange={(e) =>
                        updateProjectField(idx, {
                          tags: e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Tags (comma-separated, e.g. PyTorch, GIS)"
                      className="min-w-0 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-spark"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={project.description}
                    onChange={(e) =>
                      updateProjectField(idx, { description: e.target.value })
                    }
                    placeholder="Describe your methodology, results, or impact"
                    className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-spark"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Links */}
        <div className="mt-8 border-t border-ink/10 pt-6">
          <h3 className="text-base font-semibold text-ink">Links</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink/70">
                GitHub
              </label>
              <input
                type="text"
                value={profile.links.github ?? ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    links: { ...prev.links, github: e.target.value },
                  }))
                }
                placeholder="https://github.com/username"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-spark"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70">
                LinkedIn
              </label>
              <input
                type="text"
                value={profile.links.linkedin ?? ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    links: { ...prev.links, linkedin: e.target.value },
                  }))
                }
                placeholder="https://linkedin.com/in/username"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-spark"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70">
                Portfolio / Website
              </label>
              <input
                type="text"
                value={profile.links.portfolio ?? ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    links: { ...prev.links, portfolio: e.target.value },
                  }))
                }
                placeholder="https://yoursite.dev"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-spark"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70">
                Other Link (Google Scholar, arXiv, etc.)
              </label>
              <input
                type="text"
                value={profile.links.other ?? ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    links: { ...prev.links, other: e.target.value },
                  }))
                }
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-spark"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="mt-8 flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#5C1FD0] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#2F1AA3] disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save &amp; Publish Profile</span>
            </button>

            {hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2FF] px-3 py-1 text-xs font-medium text-[#5C1FD0]">
                Unsaved changes — click Save to update your profile
              </span>
            )}
          </div>

          {saveStatus && (
            <div className="flex flex-wrap items-center gap-3">
              <p
                className={`flex items-center gap-1.5 text-sm font-medium ${
                  saveStatus.type === "success"
                    ? "text-emerald-700"
                    : "text-red-600"
                }`}
              >
                {saveStatus.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{saveStatus.text}</span>
              </p>
              {profile.isPublic && savedSlug && (
                <Link
                  href={`/students/${savedSlug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-spark hover:underline"
                >
                  <span>Open Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
