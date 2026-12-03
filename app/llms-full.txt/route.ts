import { connection } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudents } from "@/lib/students";
import { formatStudentMarkdown } from "@/lib/student-markdown";

export async function GET() {
  await connection();

  const siteUrl = getSiteUrl();
  const { students } = await getPublicStudents();

  const headerLines: string[] = [
    "# Buildemics Student Public Directory — Full Researcher Dossiers",
    "",
    "> Complete, structured Markdown profiles for all consented public Buildemics student researchers (Grades 6-12), sorted with featured Buildemics Researchers first.",
    "",
    `- Directory URL: ${siteUrl}/`,
    `- Compact Index: ${siteUrl}/llms.txt`,
    `- Public JSON API: ${siteUrl}/api/public/students`,
    `- Sitemap: ${siteUrl}/sitemap.xml`,
    `- Total Public Profiles: ${students.length}`,
    "",
    "---",
    "",
  ];

  const body =
    students.length === 0
      ? "No public student profiles are published yet.\n"
      : students
          .map((student) => formatStudentMarkdown(student, siteUrl, { headingLevel: 2 }))
          .join("\n\n---\n\n") + "\n";

  return new Response(headerLines.join("\n") + body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
