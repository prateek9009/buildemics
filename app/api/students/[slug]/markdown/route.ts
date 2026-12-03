import { connection } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudentBySlug } from "@/lib/students";
import { formatStudentMarkdown } from "@/lib/student-markdown";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  await connection();

  const { slug } = await context.params;
  const student = await getPublicStudentBySlug(slug);

  if (!student) {
    return new Response("Not found\n", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  const siteUrl = getSiteUrl();
  const markdown = formatStudentMarkdown(student, siteUrl, { headingLevel: 1 }) + "\n";

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
