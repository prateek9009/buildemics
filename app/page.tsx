import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SpotlightCarousel } from "@/components/SpotlightCarousel";
import { DirectoryBrowser } from "@/components/DirectoryBrowser";
import { getSiteUrl } from "@/lib/site-url";
import { getPublicStudents } from "@/lib/students";

export const instant = false;

function pickSearchParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    subject?: string | string[];
    grade?: string | string[];
  }>;
}) {
  const [resolvedParams, { students, dbConfigured }] = await Promise.all([
    searchParams,
    getPublicStudents(),
  ]);
  const initialQuery = pickSearchParam(resolvedParams.q);
  const initialSubject = pickSearchParam(resolvedParams.subject) || "all";
  const initialGrade = pickSearchParam(resolvedParams.grade) || "all";
  const featuredStudents = students.filter((s) => s.isFeatured);
  const siteUrl = getSiteUrl();
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Buildemics Student Public Directory",
    description:
      "Public, searchable directory of Grades 6–12 Buildemics student researchers paired with PhD mentors.",
    url: `${siteUrl}/`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: students.length,
      itemListElement: students.map((student, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: student.name,
        url: `${siteUrl}/students/${student.slug}`,
      })),
    },
  };
  const safeCollectionJsonLd = JSON.stringify(collectionJsonLd).replace(
    /</g,
    "\\u003c"
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#1C1E21]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeCollectionJsonLd }}
      />
      <Navbar />

      <main className="flex-1">
        {/* 1. Soft Lavender Hero */}
        <section className="border-b border-[#5C1FD0]/10 bg-gradient-to-br from-white via-[#F6F3FF] to-[#EBE3FF]">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5C1FD0]">
                  STUDENT RESEARCH DIRECTORY
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#1C1E21] sm:text-5xl sm:leading-[1.12]">
                  Where student curiosity{" "}
                  <span className="text-[#5C1FD0]">meets real research.</span>
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-[#1C1E21]/70 sm:text-base">
                  Discover Grades 6–12 researchers paired with PhD mentors
                  across AI/ML, biotechnology, climate science, economics, and
                  robotics.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/dashboard"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5C1FD0] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2F1AA3] sm:w-auto"
                >
                  <span>Build Your Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {students.length > 0 && (
                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#5C1FD0]/15 bg-white/85 px-4 py-2 text-xs font-medium text-[#1C1E21]/75 backdrop-blur-xs">
                    <span>
                      <strong className="text-[#1C1E21]">
                        {students.length}
                      </strong>{" "}
                      public
                    </span>
                    <span className="text-[#1C1E21]/30">·</span>
                    <span>
                      <strong className="text-[#5C1FD0]">
                        {featuredStudents.length}
                      </strong>{" "}
                      featured
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dark Violet Featured Researchers Spotlight Carousel */}
        {dbConfigured && featuredStudents.length > 0 && (
          <SpotlightCarousel students={featuredStudents} />
        )}

        {/* 3. Main Searchable Directory Section */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5C1FD0]">
              FULL DIRECTORY
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1C1E21] sm:text-3xl">
              Explore all{" "}
              <span className="text-[#5C1FD0]">student profiles.</span>
            </h2>
          </div>

          {!dbConfigured ? (
            <div className="rounded-2xl border border-dashed border-[#5C1FD0]/30 bg-[#F4F2FF] p-8 text-center">
              <h3 className="text-lg font-semibold text-[#1C1E21]">
                Database connection pending
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-ink/70">
                Add your PostgreSQL{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-xs font-medium text-[#5C1FD0]">
                  DATABASE_URL
                </code>{" "}
                in{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-xs font-medium text-[#5C1FD0]">
                  .env.local
                </code>
                , then run{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-xs font-medium text-[#5C1FD0]">
                  npm run db:push
                </code>{" "}
                and{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-xs font-medium text-[#5C1FD0]">
                  npm run db:seed
                </code>
                .
              </p>
            </div>
          ) : students.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center">
              <h3 className="text-lg font-semibold text-[#1C1E21]">
                No public student profiles yet
              </h3>
              <p className="mt-2 text-sm text-ink/70">
                Run{" "}
                <code className="rounded bg-chalk px-1.5 py-0.5 text-xs">
                  npm run db:seed
                </code>{" "}
                or publish your profile from the dashboard.
              </p>
            </div>
          ) : (
            <DirectoryBrowser
              students={students}
              initialQuery={initialQuery}
              initialSubject={initialSubject}
              initialGrade={initialGrade}
            />
          )}
        </section>

        {/* 4. Bottom CTA Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#5C1FD0] to-[#3B159E] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Profile Builder
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to showcase your research?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                Upload your resume PDF or project links and publish a structured,
                shareable researcher page in minutes—with full privacy control.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#5C1FD0] shadow-xs transition-colors hover:bg-[#F4F2FF] sm:w-auto"
            >
              <span>Create Your Profile</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
