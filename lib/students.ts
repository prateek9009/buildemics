import type { StudentProfile } from "./generated/prisma/client";
import { prisma } from "./prisma";
import type { StudentLinks, StudentProject } from "./types";

export interface PublicStudent {
  id: string;
  slug: string;
  isFeatured: boolean;
  name: string;
  email: string | null;
  school: string | null;
  grade: string | null;
  headline: string | null;
  bio: string | null;
  skills: string[];
  subjects: string[];
  projects: StudentProject[];
  links: StudentLinks;
  updatedAt: string;
}

export function toPublicStudent(row: StudentProfile): PublicStudent {
  const projects = Array.isArray(row.projects)
    ? (row.projects as unknown as StudentProject[])
    : [];
  const links =
    row.links && typeof row.links === "object" && !Array.isArray(row.links)
      ? (row.links as unknown as StudentLinks)
      : {};

  return {
    id: row.id,
    slug: row.slug,
    isFeatured: row.isFeatured,
    name: row.name,
    email: row.hideEmail ? null : row.email ?? null,
    school: row.hideSchool ? null : row.school ?? null,
    grade: row.grade ?? null,
    headline: row.headline ?? null,
    bio: row.bio ?? null,
    skills: row.skills ?? [],
    subjects: row.subjects ?? [],
    projects,
    links,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getPublicStudents(): Promise<{
  students: PublicStudent[];
  dbConfigured: boolean;
}> {
  if (!process.env.DATABASE_URL?.trim()) {
    return { students: [], dbConfigured: false };
  }

  try {
    const rows = await prisma.studentProfile.findMany({
      where: { isPublic: true },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
    });
    return {
      students: rows.map(toPublicStudent),
      dbConfigured: true,
    };
  } catch (error) {
    console.error("getPublicStudents error:", error);
    return { students: [], dbConfigured: false };
  }
}

export async function getPublicStudentBySlug(
  slug: string
): Promise<PublicStudent | null> {
  if (!process.env.DATABASE_URL?.trim()) {
    return null;
  }

  try {
    const row = await prisma.studentProfile.findFirst({
      where: {
        slug,
        isPublic: true,
      },
    });
    return row ? toPublicStudent(row) : null;
  } catch (error) {
    console.error("getPublicStudentBySlug error:", error);
    return null;
  }
}
