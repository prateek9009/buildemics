import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudents } from "@/lib/students";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const siteUrl = getSiteUrl();
  const { students } = await getPublicStudents();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  for (const student of students) {
    entries.push({
      url: `${siteUrl}/students/${student.slug}`,
      lastModified: new Date(student.updatedAt),
      changeFrequency: "weekly",
      priority: student.isFeatured ? 0.9 : 0.8,
    });
  }

  return entries;
}
