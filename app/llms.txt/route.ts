import { connection } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudents } from "@/lib/students";

export async function GET() {
  await connection();

  const siteUrl = getSiteUrl();
  const { students } = await getPublicStudents();

  const lines: string[] = [
    "# Buildemics Student Public Directory",
    "",
    "> Public, searchable directory of Buildemics student researchers (Grades 6-12) paired with PhD mentors for real research and engineering projects.",
    "",
    `- Directory URL: ${siteUrl}/`,
    `- Full Researcher Dossiers (Markdown): ${siteUrl}/llms-full.txt`,
    `- Public Queryable JSON API: ${siteUrl}/api/public/students (supports ?q=, ?skill=, ?subject=, ?grade=, ?featured=true)`,
    `- Per-Student Markdown Pattern: ${siteUrl}/api/students/{slug}/markdown`,
    `- AI & Crawler Documentation: ${siteUrl}/for-ai`,
    `- Sitemap: ${siteUrl}/sitemap.xml`,
    `- Total Public Profiles: ${students.length}`,
    "",
    "## Public Student Researchers",
    "",
  ];

  if (students.length === 0) {
    lines.push("No public student profiles are published yet.");
  } else {
    for (const student of students) {
      const profileUrl = `${siteUrl}/students/${student.slug}`;
      const markdownUrl = `${siteUrl}/api/students/${student.slug}/markdown`;
      const badge = student.isFeatured ? " [Buildemics Researcher]" : "";
      const metaParts = [student.grade, student.school].filter(Boolean);

      lines.push(`### ${student.name}${badge}`);
      lines.push(`- Profile URL: ${profileUrl}`);
      lines.push(`- Markdown URL: ${markdownUrl}`);
      if (metaParts.length > 0) {
        lines.push(`- Background: ${metaParts.join(" · ")}`);
      }
      if (student.email) {
        lines.push(`- Email: ${student.email}`);
      }
      if (student.headline) {
        lines.push(`- Headline: ${student.headline}`);
      }
      if (student.bio) {
        lines.push(`- Summary: ${student.bio.replace(/\s+/g, " ").trim()}`);
      }
      if (student.subjects.length > 0) {
        lines.push(`- Subjects: ${student.subjects.join(", ")}`);
      }
      if (student.skills.length > 0) {
        lines.push(`- Skills: ${student.skills.join(", ")}`);
      }
      if (student.projects.length > 0) {
        lines.push("- Research & Projects:");
        for (const project of student.projects) {
          const linkSuffix = project.link ? ` (${project.link})` : "";
          const desc = project.description
            ? `: ${project.description.replace(/\s+/g, " ").trim()}`
            : "";
          lines.push(
            `  - [${project.type}] ${project.title}${linkSuffix}${desc}`
          );
        }
      }
      const linkEntries = [
        student.links.github ? `GitHub: ${student.links.github}` : null,
        student.links.linkedin ? `LinkedIn: ${student.links.linkedin}` : null,
        student.links.portfolio ? `Portfolio: ${student.links.portfolio}` : null,
        student.links.other ? `Other: ${student.links.other}` : null,
      ].filter(Boolean);
      if (linkEntries.length > 0) {
        lines.push(`- Links: ${linkEntries.join(" | ")}`);
      }
      lines.push("");
    }
  }

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
