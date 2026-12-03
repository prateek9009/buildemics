import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Mail,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ShareProfileButton } from "@/components/ShareProfileButton";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudentBySlug } from "@/lib/students";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const student = await getPublicStudentBySlug(slug);

  if (!student) {
    return {
      title: "Student Profile Not Found — Buildemics",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/students/${student.slug}`;
  const title = `${student.name} — Buildemics Student Researcher`;
  const description =
    student.headline ||
    (student.bio ? student.bio.slice(0, 160) : null) ||
    `${student.name} is a student researcher in the Buildemics public directory.`;

  return {
    title,
    description,
    alternates: {
      canonical: profileUrl,
    },
    openGraph: {
      title,
      description,
      url: profileUrl,
      siteName: "Buildemics Student Directory",
      type: "profile",
      images: [
        {
          url: "/og-default.jpg",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-default.jpg"],
    },
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "B";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const student = await getPublicStudentBySlug(slug);

  if (!student) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/students/${student.slug}`;
  const knowsAbout = Array.from(
    new Set([...student.subjects, ...student.skills])
  );
  const sameAs = [
    student.links.github,
    student.links.linkedin,
    student.links.portfolio,
    student.links.other,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const personEntity: Record<string, unknown> = {
    "@type": "Person",
    name: student.name,
    url: profileUrl,
    mainEntityOfPage: profileUrl,
    jobTitle: student.isFeatured
      ? "Buildemics Researcher"
      : "Student Researcher",
  };

  if (student.isFeatured) {
    personEntity.award = "Buildemics Researcher";
  }

  const combinedDescription = [student.headline, student.bio]
    .filter(Boolean)
    .join(" — ");
  if (combinedDescription) {
    personEntity.description = combinedDescription;
  }
  if (student.school) {
    personEntity.affiliation = {
      "@type": "EducationalOrganization",
      name: student.school,
    };
  }
  if (student.email) {
    personEntity.email = student.email;
  }
  if (knowsAbout.length > 0) {
    personEntity.knowsAbout = knowsAbout;
  }
  if (sameAs.length > 0) {
    personEntity.sameAs = sameAs;
  }

  const creativeWorks = student.projects.map((project) => {
    const work: Record<string, unknown> = {
      "@type": "CreativeWork",
      name: project.title,
      genre: project.type === "research" ? "Research" : "Project",
    };
    if (project.description) {
      work.description = project.description;
    }
    if (project.link) {
      work.url = project.link;
    }
    if (project.tags && project.tags.length > 0) {
      work.keywords = project.tags.join(", ");
    }
    return work;
  });

  if (creativeWorks.length > 0) {
    personEntity.subjectOf = creativeWorks;
  }

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: profileUrl,
    dateModified: student.updatedAt,
    mainEntity: personEntity,
    ...(creativeWorks.length > 0 ? { hasPart: creativeWorks } : {}),
  };

  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  const metaItems = [student.grade, student.school].filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#1C1E21]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />

      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1E21]/65 transition-colors hover:text-[#5C1FD0]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to directory</span>
          </Link>

          <ShareProfileButton profileUrl={profileUrl} />
        </div>

        <article className="mt-5 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-xs">
          {/* Header with soft Buildemics lavender gradient */}
          <div className="border-b border-[#5C1FD0]/10 bg-gradient-to-br from-white via-[#F6F3FF] to-[#EBE3FF] p-5 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#5C1FD0]/20 bg-white text-base font-bold text-[#5C1FD0] shadow-xs sm:h-14 sm:w-14 sm:text-lg">
                  {getInitials(student.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="break-words text-2xl font-bold tracking-tight text-[#1C1E21] sm:text-3xl">
                      {student.name}
                    </h1>
                    {student.isFeatured && (
                      <span
                        title="Completed a Buildemics research programme"
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#5C1FD0] px-3 py-1 text-xs font-semibold text-white shadow-xs"
                      >
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        Buildemics Researcher
                      </span>
                    )}
                  </div>

                  {metaItems.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 break-words text-sm font-medium text-[#1C1E21]/70">
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#5C1FD0]" />
                      <span>{metaItems.join(" · ")}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {student.headline && (
              <p className="mt-5 break-words text-base font-medium leading-relaxed text-[#1C1E21] sm:text-lg">
                {student.headline}
              </p>
            )}
          </div>

          <div className="p-5 sm:p-8">
            {student.bio && (
              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#1C1E21]/75 sm:text-base">
                {student.bio}
              </p>
            )}

            {/* Contact / Links */}
            {(student.email || sameAs.length > 0) && (
              <div
                className={`flex flex-wrap items-center gap-2.5 ${
                  student.bio ? "mt-6 border-t border-ink/10 pt-5" : ""
                }`}
              >
                {student.email && (
                  <a
                    href={`mailto:${student.email}`}
                    className="inline-flex max-w-full items-center gap-1.5 break-all rounded-full border border-[#5C1FD0]/25 bg-[#F4F2FF] px-3.5 py-1.5 text-xs font-semibold text-[#5C1FD0] transition-colors hover:bg-[#5C1FD0] hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span>{student.email}</span>
                  </a>
                )}
                {student.links.github && (
                  <a
                    href={student.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1E21] transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {student.links.linkedin && (
                  <a
                    href={student.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1E21] transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {student.links.portfolio && (
                  <a
                    href={student.links.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1E21] transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>Portfolio</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {student.links.other && (
                  <a
                    href={student.links.other}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1E21] transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                  >
                    <span>Link</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* Subjects & Skills */}
            {(student.subjects.length > 0 || student.skills.length > 0) && (
              <div className="mt-6 grid gap-5 border-t border-ink/10 pt-6 sm:grid-cols-2">
                {student.subjects.length > 0 && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1C1E21]/50">
                      Research Subjects
                    </h2>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {student.subjects.map((subject) => (
                        <span
                          key={subject}
                          className="rounded-full bg-[#F8F9FA] px-3 py-1 text-xs font-medium text-[#1C1E21]/80 ring-1 ring-ink/10"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {student.skills.length > 0 && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1C1E21]/50">
                      Technical Skills &amp; Methods
                    </h2>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {student.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-[#5C1FD0]/20 bg-[#F4F2FF] px-3 py-1 text-xs font-medium text-[#2F1AA3]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Projects & Research */}
            {student.projects.length > 0 && (
              <div className="mt-8 border-t border-ink/10 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1C1E21]">
                    Research &amp; Projects ({student.projects.length})
                  </h2>
                </div>

                <div className="mt-4 grid gap-4">
                  {student.projects.map((project, idx) => (
                    <div
                      key={idx}
                      className="min-w-0 rounded-xl border border-ink/10 bg-[#F8F9FA] p-4 transition-colors hover:border-[#5C1FD0]/35 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="flex min-w-0 items-start gap-2 break-words text-base font-semibold text-[#1C1E21]">
                          {project.type === "research" ? (
                            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1FD0]" />
                          ) : (
                            <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1FD0]" />
                          )}
                          <span className="break-words">{project.title}</span>
                        </h3>
                        <span className="rounded-full bg-[#F4F2FF] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#5C1FD0]">
                          {project.type}
                        </span>
                      </div>

                      {project.description && (
                        <p className="mt-2.5 break-words text-sm leading-relaxed text-[#1C1E21]/75">
                          {project.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {(project.tags ?? []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#1C1E21]/75 ring-1 ring-ink/10"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1FD0] hover:underline"
                          >
                            <span>View {project.type}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
