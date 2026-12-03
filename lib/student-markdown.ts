import type { PublicStudent } from "./students";

export function formatStudentMarkdown(
  student: PublicStudent,
  siteUrl: string,
  options: { headingLevel?: 1 | 2 | 3 } = {}
): string {
  const level = options.headingLevel ?? 2;
  const h = "#".repeat(level);
  const subH = "#".repeat(Math.min(level + 1, 6));
  const profileUrl = `${siteUrl}/students/${student.slug}`;
  const markdownUrl = `${siteUrl}/api/students/${student.slug}/markdown`;
  const badge = student.isFeatured ? " [Buildemics Researcher]" : "";
  const background = [student.grade, student.school].filter(Boolean).join(" · ");

  const lines: string[] = [
    `${h} ${student.name}${badge}`,
    "",
    `- Profile URL: ${profileUrl}`,
    `- Markdown URL: ${markdownUrl}`,
  ];

  if (student.isFeatured) {
    lines.push("- Distinction: Buildemics Researcher (Completed a Buildemics research programme)");
  }
  if (background) {
    lines.push(`- Background: ${background}`);
  }
  if (student.email) {
    lines.push(`- Email: ${student.email}`);
  }
  if (student.headline) {
    lines.push(`- Headline: ${student.headline}`);
  }
  if (student.subjects.length > 0) {
    lines.push(`- Subjects: ${student.subjects.join(", ")}`);
  }
  if (student.skills.length > 0) {
    lines.push(`- Skills: ${student.skills.join(", ")}`);
  }

  if (student.bio) {
    lines.push("", `${subH} Bio`, "", student.bio.trim());
  }

  if (student.projects.length > 0) {
    lines.push("", `${subH} Research & Projects`, "");
    for (const project of student.projects) {
      const titleLine = project.link
        ? `- **[${project.type}] [${project.title}](${project.link})**`
        : `- **[${project.type}] ${project.title}**`;
      lines.push(titleLine);
      if (project.description) {
        lines.push(`  - Summary: ${project.description.replace(/\s+/g, " ").trim()}`);
      }
      if (project.tags && project.tags.length > 0) {
        lines.push(`  - Tags: ${project.tags.join(", ")}`);
      }
    }
  }

  const linkEntries = [
    student.links.github ? `- GitHub: ${student.links.github}` : null,
    student.links.linkedin ? `- LinkedIn: ${student.links.linkedin}` : null,
    student.links.portfolio ? `- Portfolio: ${student.links.portfolio}` : null,
    student.links.other ? `- Other: ${student.links.other}` : null,
  ].filter((v): v is string => Boolean(v));

  if (linkEntries.length > 0) {
    lines.push("", `${subH} Links`, "", ...linkEntries);
  }

  return lines.join("\n");
}
