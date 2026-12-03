"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FolderGit2,
  Globe,
  GraduationCap,
  Mail,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { PublicStudent } from "@/lib/students";

interface DirectoryBrowserProps {
  students: PublicStudent[];
  initialQuery?: string;
  initialSubject?: string;
  initialGrade?: string;
}

const GRADE_ORDER = [
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "B";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DirectoryBrowser({
  students,
  initialQuery = "",
  initialSubject = "all",
  initialGrade = "all",
}: DirectoryBrowserProps) {
  const { subjects, skills, grades, projectTitles } = useMemo(() => {
    const subjectSet = new Set<string>();
    const skillSet = new Set<string>();
    const gradeSet = new Set<string>();
    const projectTitleSet = new Set<string>();

    for (const s of students) {
      for (const subj of s.subjects) subjectSet.add(subj);
      for (const sk of s.skills) skillSet.add(sk);
      if (s.grade?.trim()) gradeSet.add(s.grade.trim());
      for (const p of s.projects) {
        if (p.title?.trim()) projectTitleSet.add(p.title.trim());
      }
    }

    const sortedGrades = Array.from(gradeSet).sort((a, b) => {
      const idxA = GRADE_ORDER.indexOf(a);
      const idxB = GRADE_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return {
      subjects: Array.from(subjectSet).sort((a, b) => a.localeCompare(b)),
      skills: Array.from(skillSet).sort((a, b) => a.localeCompare(b)),
      grades: sortedGrades,
      projectTitles: Array.from(projectTitleSet).sort((a, b) =>
        a.localeCompare(b)
      ),
    };
  }, [students]);

  const resolvedInitialSubject = useMemo(() => {
    const trimmed = initialSubject.trim();
    if (!trimmed || trimmed.toLowerCase() === "all") return "all";
    return (
      subjects.find((s) => s.toLowerCase() === trimmed.toLowerCase()) ?? trimmed
    );
  }, [initialSubject, subjects]);

  const resolvedInitialGrade = useMemo(() => {
    const trimmed = initialGrade.trim();
    if (!trimmed || trimmed.toLowerCase() === "all") return "all";
    return (
      grades.find((g) => g.toLowerCase() === trimmed.toLowerCase()) ?? trimmed
    );
  }, [initialGrade, grades]);

  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [selectedSubject, setSelectedSubject] = useState(
    resolvedInitialSubject
  );
  const [selectedSkill, setSelectedSkill] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState(resolvedInitialGrade);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [previewStudent, setPreviewStudent] = useState<PublicStudent | null>(
    null
  );

  useEffect(() => {
    if (!previewStudent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewStudent(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewStudent]);

  async function copyProfileLink(
    slug: string,
    e?: MouseEvent<HTMLButtonElement>
  ) {
    e?.stopPropagation();
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/students/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopiedSlug(slug);
    setTimeout(() => {
      setCopiedSlug((prev) => (prev === slug ? null : prev));
    }, 2000);
  }

  // Keep ?q=, ?subject=, and ?grade= synced in URL for shareable & crawlable views
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    } else {
      params.delete("q");
    }

    if (selectedSubject !== "all") {
      params.set("subject", selectedSubject);
    } else {
      params.delete("subject");
    }

    if (selectedGrade !== "all") {
      params.set("grade", selectedGrade);
    } else {
      params.delete("grade");
    }

    const qs = params.toString();
    const targetUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (targetUrl !== currentUrl) {
      window.history.replaceState(null, "", targetUrl);
    }
  }, [query, selectedSubject, selectedGrade]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return students
      .filter((s) => {
        if (featuredOnly && !s.isFeatured) {
          return false;
        }

        if (
          selectedSubject !== "all" &&
          !s.subjects.some(
            (sub) => sub.toLowerCase() === selectedSubject.toLowerCase()
          )
        ) {
          return false;
        }

        if (
          selectedSkill !== "all" &&
          !s.skills.some(
            (sk) => sk.toLowerCase() === selectedSkill.toLowerCase()
          )
        ) {
          return false;
        }

        if (
          selectedGrade !== "all" &&
          (s.grade ?? "").trim().toLowerCase() !== selectedGrade.toLowerCase()
        ) {
          return false;
        }

        if (selectedProjectFilter === "research") {
          if (!s.projects.some((p) => p.type === "research")) return false;
        } else if (selectedProjectFilter === "project") {
          if (!s.projects.some((p) => p.type === "project")) return false;
        } else if (selectedProjectFilter === "has-projects") {
          if (s.projects.length === 0) return false;
        } else if (selectedProjectFilter.startsWith("title:")) {
          const targetTitle = selectedProjectFilter.slice(6).toLowerCase();
          if (!s.projects.some((p) => p.title.toLowerCase() === targetTitle)) {
            return false;
          }
        }

        if (!q) return true;

        const haystack = [
          s.name,
          s.grade ?? "",
          s.school ?? "",
          s.headline ?? "",
          s.bio ?? "",
          ...s.skills,
          ...s.subjects,
          ...s.projects.flatMap((p) => [
            p.title,
            p.description,
            p.type,
            ...(p.tags ?? []),
          ]),
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [
    students,
    query,
    selectedSubject,
    selectedSkill,
    selectedGrade,
    selectedProjectFilter,
    featuredOnly,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedSubject !== "all" ||
    selectedSkill !== "all" ||
    selectedGrade !== "all" ||
    selectedProjectFilter !== "all" ||
    featuredOnly;

  function clearAllFilters() {
    setQuery("");
    setSelectedSubject("all");
    setSelectedSkill("all");
    setSelectedGrade("all");
    setSelectedProjectFilter("all");
    setFeaturedOnly(false);
  }

  return (
    <div className="space-y-5">
      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students, research topics, skills, or projects..."
              aria-label="Search student directory"
              className="w-full rounded-full border border-ink/15 bg-[#F8F9FA] py-2.5 pr-4 pl-10 text-sm text-[#1C1E21] outline-none transition-colors placeholder:text-ink/45 focus:border-[#5C1FD0] focus:bg-white focus:ring-2 focus:ring-[#5C1FD0]/15"
            />
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:flex lg:items-center">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Filter by subject"
              className="min-w-0 w-full rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1C1E21] outline-none focus:border-[#5C1FD0] lg:w-auto"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>

            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              aria-label="Filter by skill"
              className="min-w-0 w-full rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1C1E21] outline-none focus:border-[#5C1FD0] lg:w-auto"
            >
              <option value="all">All Skills</option>
              {skills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>

            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              aria-label="Filter by grade"
              className="min-w-0 w-full rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1C1E21] outline-none focus:border-[#5C1FD0] lg:w-auto"
            >
              <option value="all">All Grades</option>
              {grades.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>

            <select
              value={selectedProjectFilter}
              onChange={(e) => setSelectedProjectFilter(e.target.value)}
              aria-label="Filter by project"
              className="min-w-0 w-full rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1C1E21] outline-none focus:border-[#5C1FD0] lg:w-auto lg:max-w-[190px]"
            >
              <option value="all">All Projects</option>
              <option value="research">Research Projects</option>
              <option value="project">Engineering Builds</option>
              <option value="has-projects">Has Any Project</option>
              {projectTitles.length > 0 && (
                <optgroup label="Specific Projects">
                  {projectTitles.map((title) => (
                    <option key={title} value={`title:${title}`}>
                      {title.length > 42 ? `${title.slice(0, 42)}…` : title}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {/* Quick Subject Pills & Results Count */}
        <div className="mt-3.5 flex flex-col gap-3 border-t border-ink/8 pt-3 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pb-0.5">
            <span className="inline-flex shrink-0 items-center gap-1 pr-1 text-xs font-medium text-ink/50">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Topics:
            </span>
            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              title="Filter by Buildemics Researcher status"
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                featuredOnly
                  ? "bg-[#5C1FD0] text-white shadow-xs"
                  : "border border-[#5C1FD0]/25 bg-[#F4F2FF] text-[#5C1FD0] hover:bg-[#5C1FD0] hover:text-white"
              }`}
            >
              <Award className="h-3.5 w-3.5 shrink-0" />
              <span>Buildemics Researcher</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedSubject("all")}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedSubject === "all"
                  ? "bg-[#5C1FD0] text-white shadow-xs"
                  : "border border-ink/12 bg-white text-ink/75 hover:border-[#5C1FD0]/40 hover:text-[#5C1FD0]"
              }`}
            >
              All
            </button>
            {subjects.slice(0, 8).map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() =>
                  setSelectedSubject(
                    selectedSubject === subject ? "all" : subject
                  )
                }
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedSubject === subject
                    ? "bg-[#5C1FD0] text-white shadow-xs"
                    : "border border-ink/12 bg-white text-ink/75 hover:border-[#5C1FD0]/40 hover:text-[#5C1FD0]"
                }`}
              >
                {subject}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 text-xs text-ink/60 md:justify-end">
            <span>
              Showing <strong className="text-ink">{filtered.length}</strong> of{" "}
              {students.length} researcher{students.length === 1 ? "" : "s"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-spark hover:text-deep"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-white p-10 text-center shadow-xs">
          <h2 className="text-base font-semibold text-ink">
            No matching student researchers
          </h2>
          <p className="mt-1.5 text-sm text-ink/65">
            Try clearing a filter or searching for a broader skill, subject, or
            project keyword.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#5C1FD0] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2F1AA3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((student) => {
            const leadProject = student.projects[0];
            const metaLine = [student.grade, student.school]
              .filter(Boolean)
              .join(" · ");
            const isCopied = copiedSlug === student.slug;

            return (
              <article
                key={student.id}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest("button, a")) return;
                  router.push(`/students/${student.slug}`);
                }}
                className="group flex min-w-0 cursor-pointer flex-col justify-between rounded-2xl border border-ink/10 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#5C1FD0]/40 hover:shadow-lg hover:shadow-purple-900/5"
              >
                <div>
                  {student.isFeatured && (
                    <div className="mb-2.5 flex items-center">
                      <span
                        title="Completed a Buildemics research programme"
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-semibold text-spark"
                      >
                        <Award className="h-3 w-3 shrink-0" />
                        Buildemics Researcher
                      </span>
                    </div>
                  )}

                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lilac/40 bg-lavender text-xs font-bold text-spark">
                        {getInitials(student.name)}
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold text-ink transition-colors group-hover:text-[#5C1FD0]">
                          <Link
                            href={`/students/${student.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:underline"
                          >
                            {student.name}
                          </Link>
                        </h2>
                        {metaLine && (
                          <p className="truncate text-xs font-medium text-ink/60">
                            {metaLine}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => void copyProfileLink(student.slug, e)}
                      aria-label={`Copy profile link for ${student.name}`}
                      title={
                        isCopied
                          ? "Copied profile link!"
                          : "Copy profile link"
                      }
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-[#F8F9FA] text-ink/60 transition-colors hover:border-[#5C1FD0]/35 hover:bg-[#F4F2FF] hover:text-[#5C1FD0]"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Headline */}
                  {student.headline && (
                    <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-ink/80">
                      {student.headline}
                    </p>
                  )}

                  {/* Lead Project Preview */}
                  {leadProject && (
                    <div className="mt-3.5 rounded-xl border border-ink/8 bg-chalk/55 px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-spark">
                        {leadProject.type === "research" ? (
                          <BookOpen className="h-3 w-3 shrink-0" />
                        ) : (
                          <FolderGit2 className="h-3 w-3 shrink-0" />
                        )}
                        <span>{leadProject.type}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-ink">
                        {leadProject.title}
                      </p>
                    </div>
                  )}

                  {/* Subjects & Interactive Skills */}
                  {student.subjects.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {student.subjects.slice(0, 2).map((subject) => (
                        <span
                          key={subject}
                          className="rounded-md bg-chalk px-2 py-0.5 text-xs font-medium text-ink/75"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  )}

                  {student.skills.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {student.skills.slice(0, 4).map((skill) => {
                        const isActiveSkill =
                          selectedSkill.toLowerCase() === skill.toLowerCase();
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSkill(isActiveSkill ? "all" : skill);
                            }}
                            title={`Filter by ${skill}`}
                            className={`cursor-pointer rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                              isActiveSkill
                                ? "border-[#5C1FD0] bg-[#5C1FD0] text-white"
                                : "border-lilac/40 bg-lavender/60 text-deep hover:border-[#5C1FD0] hover:bg-[#5C1FD0] hover:text-white"
                            }`}
                          >
                            {skill}
                          </button>
                        );
                      })}
                      {student.skills.length > 4 && (
                        <span className="rounded-md border border-ink/10 bg-chalk px-2 py-0.5 text-xs font-medium text-ink/60">
                          +{student.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-ink/8 pt-3 text-xs">
                  <span className="text-ink/55">
                    {student.projects.length} project
                    {student.projects.length === 1 ? "" : "s"}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewStudent(student);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/12 bg-[#F8F9FA] px-2.5 py-1 text-[11px] font-semibold text-ink/75 transition-colors hover:border-[#5C1FD0]/40 hover:bg-[#F4F2FF] hover:text-[#5C1FD0]"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Quick Preview</span>
                    </button>

                    <Link
                      href={`/students/${student.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-[#5C1FD0] hover:underline"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick-Peek Preview Modal */}
      {previewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#090614]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-preview-title"
          onClick={() => setPreviewStudent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-ink/10 bg-white shadow-2xl sm:rounded-2xl"
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#5C1FD0]/10 bg-gradient-to-br from-white via-[#F6F3FF] to-[#EBE3FF] p-5 sm:p-6">
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#5C1FD0]/20 bg-white text-sm font-bold text-[#5C1FD0] shadow-xs">
                  {getInitials(previewStudent.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="quick-preview-title"
                      className="break-words text-lg font-bold text-[#1C1E21] sm:text-xl"
                    >
                      {previewStudent.name}
                    </h2>
                    {previewStudent.isFeatured && (
                      <span
                        title="Completed a Buildemics research programme"
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#5C1FD0] px-2.5 py-0.5 text-[11px] font-semibold text-white"
                      >
                        <Award className="h-3 w-3 shrink-0" />
                        Buildemics Researcher
                      </span>
                    )}
                  </div>
                  {(previewStudent.grade || previewStudent.school) && (
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#1C1E21]/70">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#5C1FD0]" />
                      <span>
                        {[previewStudent.grade, previewStudent.school]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewStudent(null)}
                aria-label="Close preview modal"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/80 text-ink/65 transition-colors hover:bg-white hover:text-[#5C1FD0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-5 sm:p-6">
              {previewStudent.headline && (
                <p className="text-sm font-semibold leading-relaxed text-[#1C1E21] sm:text-base">
                  {previewStudent.headline}
                </p>
              )}

              {previewStudent.bio && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#1C1E21]/75">
                  {previewStudent.bio}
                </p>
              )}

              {/* Contact / Links */}
              {(previewStudent.email ||
                previewStudent.links.github ||
                previewStudent.links.linkedin ||
                previewStudent.links.portfolio ||
                previewStudent.links.other) && (
                <div className="flex flex-wrap gap-2">
                  {previewStudent.email && (
                    <a
                      href={`mailto:${previewStudent.email}`}
                      className="inline-flex items-center gap-1.5 break-all rounded-full border border-[#5C1FD0]/25 bg-[#F4F2FF] px-3 py-1 text-xs font-semibold text-[#5C1FD0]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>{previewStudent.email}</span>
                    </a>
                  )}
                  {previewStudent.links.github && (
                    <a
                      href={previewStudent.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold text-ink hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {previewStudent.links.linkedin && (
                    <a
                      href={previewStudent.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold text-ink hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {previewStudent.links.portfolio && (
                    <a
                      href={previewStudent.links.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold text-ink hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                    >
                      <Globe className="h-3 w-3" />
                      Portfolio <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {previewStudent.links.other && (
                    <a
                      href={previewStudent.links.other}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold text-ink hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                    >
                      Link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              {/* All Skills */}
              {previewStudent.skills.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                    All Skills ({previewStudent.skills.length})
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {previewStudent.skills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          setSelectedSkill(skill);
                          setPreviewStudent(null);
                        }}
                        title={`Filter by ${skill}`}
                        className="cursor-pointer rounded-full border border-[#5C1FD0]/20 bg-[#F4F2FF] px-2.5 py-1 text-xs font-medium text-[#2F1AA3] transition-colors hover:bg-[#5C1FD0] hover:text-white"
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* All Projects */}
              {previewStudent.projects.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                    Research &amp; Projects ({previewStudent.projects.length})
                  </h3>
                  <div className="mt-2.5 space-y-3">
                    {previewStudent.projects.map((project, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-ink/10 bg-[#F8F9FA] p-3.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[#1C1E21]">
                            {project.title}
                          </h4>
                          <span className="rounded-full bg-[#F4F2FF] px-2 py-0.5 text-[11px] font-semibold capitalize text-[#5C1FD0]">
                            {project.type}
                          </span>
                        </div>
                        {project.description && (
                          <p className="mt-1.5 text-xs leading-relaxed text-ink/75">
                            {project.description}
                          </p>
                        )}
                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#5C1FD0] hover:underline"
                          >
                            <span>View {project.type}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-white px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => void copyProfileLink(previewStudent.slug)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
              >
                {copiedSlug === previewStudent.slug ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied Link</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#5C1FD0]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <Link
                href={`/students/${previewStudent.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#5C1FD0] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2F1AA3]"
              >
                <span>Open Full Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
