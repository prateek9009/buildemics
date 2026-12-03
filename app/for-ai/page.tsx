import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Braces,
  Code2,
  FileCode2,
  FileText,
  Globe,
  Link2,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "For AI & Crawlers — Buildemics Student Directory",
  description:
    "Machine-readable endpoints, schema.org ProfilePage and CollectionPage JSON-LD, llms.txt, llms-full.txt, per-student Markdown, public JSON API, and shareable filter URLs.",
};

const ENDPOINTS = [
  {
    title: "Compact Markdown Index",
    path: "/llms.txt",
    icon: FileText,
    description:
      "Plain-text Markdown index (text/plain; charset=utf-8) listing all consented public researchers, profile links, Markdown URLs, and project summaries.",
  },
  {
    title: "Full Researcher Dossiers",
    path: "/llms-full.txt",
    icon: FileCode2,
    description:
      "Complete Markdown dossiers (text/plain; charset=utf-8) of every consented public student—featured Buildemics Researchers first—with full bios, skills, and project links.",
  },
  {
    title: "Public Queryable JSON API",
    path: "/api/public/students",
    icon: Braces,
    description:
      "REST JSON endpoint supporting ?q=, ?skill=, ?subject=, ?grade=, and ?featured=true while strictly omitting private profiles and hidden fields.",
  },
  {
    title: "Per-Student Markdown",
    path: "/api/students/aarav-sharma/markdown",
    icon: FileText,
    description:
      "Standalone Markdown representation (text/markdown; charset=utf-8) for any individual consented profile at /api/students/[slug]/markdown.",
  },
  {
    title: "Dynamic XML Sitemap",
    path: "/sitemap.xml",
    icon: Globe,
    description:
      "Lists / and every public /students/[slug] URL with lastModified timestamps and priority weighting for featured Buildemics Researchers.",
  },
  {
    title: "AI Crawler Policy",
    path: "/robots.txt",
    icon: Bot,
    description:
      "Explicitly allows OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, GPTBot, ClaudeBot, and Google-Extended across public routes.",
  },
];

const QUERY_EXAMPLES = [
  {
    label: "Directory: Filter by subject",
    href: "/?subject=AI%20%2F%20Machine%20Learning",
    code: "/?subject=AI%20%2F%20Machine%20Learning",
  },
  {
    label: "Directory: Filter by grade",
    href: "/?grade=Grade%2011",
    code: "/?grade=Grade%2011",
  },
  {
    label: "JSON API: Featured Python researchers",
    href: "/api/public/students?featured=true&skill=Python",
    code: "/api/public/students?featured=true&skill=Python",
  },
  {
    label: "JSON API: Climate Science Grade 12",
    href: "/api/public/students?subject=Climate%20Science&grade=Grade%2012",
    code: "/api/public/students?subject=Climate%20Science&grade=Grade%2012",
  },
];

export default function ForAiPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#1C1E21]">
      <Navbar />

      <main className="flex-1">
        {/* Soft Lavender Header */}
        <section className="border-b border-[#5C1FD0]/10 bg-gradient-to-br from-white via-[#F6F3FF] to-[#EBE3FF]">
          <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1E21]/65 transition-colors hover:text-[#5C1FD0]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to directory</span>
            </Link>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#5C1FD0]">
              FOR AI AGENTS &amp; CRAWLERS
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1E21] sm:text-4xl">
              Open, structured{" "}
              <span className="text-[#5C1FD0]">student research data.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#1C1E21]/70 sm:text-base">
              The Buildemics Student Directory is server-rendered and designed
              for clean discovery by LLMs, research assistants, and search
              crawlers—while strictly respecting student consent and privacy
              controls.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
          {/* Core Machine-Readable Endpoints */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {ENDPOINTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className="group flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#5C1FD0]/40 hover:shadow-md"
                >
                  <div>
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F2FF] text-[#5C1FD0]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="mt-3 text-base font-semibold text-[#1C1E21] group-hover:text-[#5C1FD0]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#1C1E21]/70">
                      {item.description}
                    </p>
                  </div>
                  <p className="mt-4 break-all font-mono text-xs font-semibold text-[#5C1FD0]">
                    GET {item.path} →
                  </p>
                </Link>
              );
            })}
          </section>

          {/* Profile JSON-LD & SSR */}
          <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs sm:p-8">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F2FF] text-[#5C1FD0]">
                <Code2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-[#1C1E21]">
                  Server-Rendered{" "}
                  <code className="rounded bg-[#F4F2FF] px-1.5 py-0.5 text-sm text-[#5C1FD0]">
                    schema.org
                  </code>{" "}
                  JSON-LD
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#1C1E21]/70">
                  The directory homepage at{" "}
                  <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 text-xs font-medium text-[#1C1E21]">
                    /
                  </code>{" "}
                  embeds a{" "}
                  <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 text-xs font-medium text-[#1C1E21]">
                    CollectionPage
                  </code>{" "}
                  +{" "}
                  <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 text-xs font-medium text-[#1C1E21]">
                    ItemList
                  </code>{" "}
                  index, and every consented profile at{" "}
                  <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 text-xs font-medium text-[#1C1E21]">
                    /students/[slug]
                  </code>{" "}
                  embeds a{" "}
                  <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 text-xs font-medium text-[#1C1E21]">
                    ProfilePage
                  </code>{" "}
                  with <code className="text-xs">mainEntity</code> as{" "}
                  <code className="text-xs">Person</code> (including{" "}
                  <code className="text-xs">knowsAbout</code>,{" "}
                  <code className="text-xs">award</code>,{" "}
                  <code className="text-xs">sameAs</code>, visible{" "}
                  <code className="text-xs">affiliation</code>, and{" "}
                  <code className="text-xs">hasPart</code>{" "}
                  <code className="text-xs">CreativeWork</code> items for each
                  project).
                </p>
              </div>
            </div>
          </section>

          {/* Shareable Query URLs */}
          <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs sm:p-8">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F2FF] text-[#5C1FD0]">
                <Link2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-[#1C1E21]">
                  Shareable Filter URLs &amp; Public JSON Queries
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1C1E21]/70">
                  Both the directory UI and{" "}
                  <code className="text-xs">/api/public/students</code> support
                  query parameters (<code className="text-xs">?q=</code>,{" "}
                  <code className="text-xs">?skill=</code>,{" "}
                  <code className="text-xs">?subject=</code>,{" "}
                  <code className="text-xs">?grade=</code>,{" "}
                  <code className="text-xs">?featured=true</code>):
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {QUERY_EXAMPLES.map((example) => (
                    <Link
                      key={example.href}
                      href={example.href}
                      className="flex flex-col rounded-xl border border-ink/10 bg-[#F8F9FA] p-3 transition-colors hover:border-[#5C1FD0]/40 hover:bg-[#F4F2FF]/50"
                    >
                      <span className="text-xs font-semibold text-[#1C1E21]">
                        {example.label}
                      </span>
                      <code className="mt-1 break-all font-mono text-xs text-[#5C1FD0]">
                        {example.code}
                      </code>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Privacy Guarantee */}
          <section className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-[#1B1145] via-[#261663] to-[#130D2E] p-5 text-white shadow-sm sm:p-8">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#C4B5FD]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Consent-First Privacy Guarantee
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                  Only profiles with explicit opt-in consent (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-[#E9D5FF]">
                    isPublic: true
                  </code>
                  ) appear in the directory,{" "}
                  <code className="text-xs text-[#E9D5FF]">/students/[slug]</code>
                  ,{" "}
                  <code className="text-xs text-[#E9D5FF]">/sitemap.xml</code>,{" "}
                  <code className="text-xs text-[#E9D5FF]">/llms.txt</code>,{" "}
                  <code className="text-xs text-[#E9D5FF]">/llms-full.txt</code>
                  , or{" "}
                  <code className="text-xs text-[#E9D5FF]">
                    /api/public/students
                  </code>
                  . Per-field{" "}
                  <code className="text-xs text-[#E9D5FF]">hideEmail</code> and{" "}
                  <code className="text-xs text-[#E9D5FF]">hideSchool</code>{" "}
                  flags are omitted from all HTML, JSON-LD, JSON, and Markdown
                  outputs.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
