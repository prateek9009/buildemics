import { NextResponse, connection } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudents } from "@/lib/students";

export async function GET(request: Request) {
  await connection();

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const skill = (url.searchParams.get("skill") ?? "").trim().toLowerCase();
  const subject = (url.searchParams.get("subject") ?? "").trim().toLowerCase();
  const grade = (url.searchParams.get("grade") ?? "").trim().toLowerCase();
  const featuredParam = (url.searchParams.get("featured") ?? "").trim().toLowerCase();
  const featuredOnly = featuredParam === "true" || featuredParam === "1";

  const siteUrl = getSiteUrl();
  const { students } = await getPublicStudents();

  const filtered = students.filter((student) => {
    if (featuredOnly && !student.isFeatured) {
      return false;
    }

    if (
      skill &&
      !student.skills.some((item) => item.toLowerCase() === skill)
    ) {
      return false;
    }

    if (
      subject &&
      !student.subjects.some((item) => item.toLowerCase() === subject)
    ) {
      return false;
    }

    if (grade && (student.grade ?? "").trim().toLowerCase() !== grade) {
      return false;
    }

    if (q) {
      const haystack = [
        student.name,
        student.grade ?? "",
        student.school ?? "",
        student.headline ?? "",
        student.bio ?? "",
        ...student.skills,
        ...student.subjects,
        ...student.projects.flatMap((p) => [
          p.title,
          p.description,
          p.type,
          ...(p.tags ?? []),
        ]),
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const payload = {
    directoryUrl: `${siteUrl}/`,
    totalPublic: students.length,
    count: filtered.length,
    filters: {
      q: q || null,
      skill: skill || null,
      subject: subject || null,
      grade: grade || null,
      featured: featuredOnly,
    },
    students: filtered.map((student) => ({
      slug: student.slug,
      profileUrl: `${siteUrl}/students/${student.slug}`,
      markdownUrl: `${siteUrl}/api/students/${student.slug}/markdown`,
      isFeatured: student.isFeatured,
      badge: student.isFeatured ? "Buildemics Researcher" : null,
      name: student.name,
      email: student.email,
      school: student.school,
      grade: student.grade,
      headline: student.headline,
      bio: student.bio,
      skills: student.skills,
      subjects: student.subjects,
      projects: student.projects,
      links: student.links,
      updatedAt: student.updatedAt,
    })),
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
