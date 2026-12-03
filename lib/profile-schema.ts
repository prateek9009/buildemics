import { z } from "zod";
import type { StudentLinks, StudentProject } from "./types";

export const ProjectSchema = z.object({
  title: z.string().catch("").default(""),
  description: z.string().catch("").default(""),
  type: z.enum(["research", "project"]).catch("project").default("project"),
  link: z.string().optional().catch("").default(""),
  tags: z.array(z.string()).catch([]).default([]),
});

export const LinksSchema = z.object({
  github: z.string().optional().catch("").default(""),
  linkedin: z.string().optional().catch("").default(""),
  portfolio: z.string().optional().catch("").default(""),
  other: z.string().optional().catch("").default(""),
});

export const ExtractedProfileSchema = z.object({
  name: z.string().catch("").default(""),
  school: z.string().catch("").default(""),
  grade: z.string().catch("").default(""),
  headline: z.string().catch("").default(""),
  bio: z.string().catch("").default(""),
  skills: z.array(z.string()).catch([]).default([]),
  subjects: z.array(z.string()).catch([]).default([]),
  projects: z.array(ProjectSchema).catch([]).default([]),
  links: LinksSchema.catch({
    github: "",
    linkedin: "",
    portfolio: "",
    other: "",
  }).default({
    github: "",
    linkedin: "",
    portfolio: "",
    other: "",
  }),
});

export type ExtractedProfile = z.infer<typeof ExtractedProfileSchema>;

export const ProfileSaveSchema = z.object({
  slug: z.string().trim().optional().default(""),
  isPublic: z.boolean().default(false),
  hideSchool: z.boolean().default(false),
  hideEmail: z.boolean().default(true),
  name: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().optional().default(""),
  school: z.string().trim().optional().default(""),
  grade: z.string().trim().optional().default(""),
  headline: z.string().trim().optional().default(""),
  bio: z.string().trim().optional().default(""),
  skills: z.array(z.string()).default([]),
  subjects: z.array(z.string()).default([]),
  projects: z.array(ProjectSchema).default([]),
  links: LinksSchema.default({
    github: "",
    linkedin: "",
    portfolio: "",
    other: "",
  }),
});

export type ProfileSaveInput = z.infer<typeof ProfileSaveSchema>;

export const ProfileSettingsPatchSchema = z
  .object({
    isPublic: z.boolean().optional(),
    hideSchool: z.boolean().optional(),
    hideEmail: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.isPublic !== undefined ||
      data.hideSchool !== undefined ||
      data.hideEmail !== undefined,
    { message: "At least one visibility setting must be provided" }
  );

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function cleanStringList(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

export function normalizeUrl(raw?: string): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

export function sanitizeExtractedUrl(raw?: string): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || /\s/.test(trimmed)) return "";

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)
      ? `https://${trimmed}`
      : "";

  if (!candidate) return "";

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    if (!parsed.hostname.includes(".")) return "";
    // Reject bare social domains with no handle/path (e.g. "https://github.com/")
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, "");
    if (
      (host.endsWith("github.com") || host.endsWith("linkedin.com")) &&
      !path
    ) {
      return "";
    }
    return parsed.toString().replace(/\/$/, path ? "" : "");
  } catch {
    return "";
  }
}

export function normalizeProjects(projects: StudentProject[]): StudentProject[] {
  return projects
    .map((project) => ({
      title: project.title.trim(),
      description: project.description.trim(),
      type: (project.type === "research" ? "research" : "project") as
        | "research"
        | "project",
      link: normalizeUrl(project.link),
      tags: cleanStringList(project.tags ?? []),
    }))
    .filter((p) => p.title.length > 0 || p.description.length > 0);
}

export function normalizeLinks(links: StudentLinks): StudentLinks {
  return {
    github: normalizeUrl(links.github),
    linkedin: normalizeUrl(links.linkedin),
    portfolio: normalizeUrl(links.portfolio),
    other: normalizeUrl(links.other),
  };
}
