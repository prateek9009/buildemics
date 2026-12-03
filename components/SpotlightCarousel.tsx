"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  FolderGit2,
} from "lucide-react";
import type { PublicStudent } from "@/lib/students";

interface SpotlightCarouselProps {
  students: PublicStudent[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "B";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SpotlightCarousel({ students }: SpotlightCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const carryRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isManualPausedRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const pauseTemporarily = useCallback(() => {
    isManualPausedRef.current = true;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
    }
    pauseTimerRef.current = window.setTimeout(() => {
      isManualPausedRef.current = false;
      pauseTimerRef.current = null;
    }, 800);
  }, []);

  const hasMultiple = students.length > 1;
  const trackItems = hasMultiple ? [...students, ...students] : students;

  const getLoopWidth = useCallback((el: HTMLDivElement): number => {
    if (students.length <= 1) return el.scrollWidth / 2;
    const first = el.children[0] as HTMLElement | undefined;
    const secondSetFirst = el.children[students.length] as
      | HTMLElement
      | undefined;
    if (first && secondSetFirst) {
      return secondSetFirst.offsetLeft - first.offsetLeft;
    }
    return el.scrollWidth / 2;
  }, [students.length]);

  const syncActiveDot = useCallback(() => {
    const el = trackRef.current;
    if (!el || students.length === 0) return;

    const loopWidth = getLoopWidth(el);
    const normalizedLeft =
      loopWidth > 0 ? el.scrollLeft % loopWidth : el.scrollLeft;

    const firstSet = Array.from(el.children).slice(
      0,
      students.length
    ) as HTMLElement[];
    if (firstSet.length === 0) return;

    const baseOffset = firstSet[0].offsetLeft;
    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < firstSet.length; i++) {
      const cardOffset = firstSet[i].offsetLeft - baseOffset;
      const dist = Math.abs(cardOffset - normalizedLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, [getLoopWidth, students.length]);

  useEffect(() => {
    if (!hasMultiple || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      const el = trackRef.current;
      const paused =
        prefersReducedMotion ||
        isHoveredRef.current ||
        isTouchingRef.current ||
        isFocusedRef.current ||
        isManualPausedRef.current;

      if (el && !paused) {
        // ~0.5px per 16.67ms frame (~30px/sec), accumulated cleanly across subpixels
        carryRef.current += 0.5 * (dt / 16.667);
        if (carryRef.current >= 1) {
          const px = Math.floor(carryRef.current);
          carryRef.current -= px;
          el.scrollLeft += px;

          const loopWidth = getLoopWidth(el);
          if (loopWidth > 0 && el.scrollLeft >= loopWidth) {
            el.scrollLeft -= loopWidth;
          }
          syncActiveDot();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [getLoopWidth, hasMultiple, syncActiveDot]);

  function scrollByDirection(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;

    pauseTemporarily();
    carryRef.current = 0;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const secondCard = el.children[1] as HTMLElement | undefined;
    const step =
      firstCard && secondCard
        ? secondCard.offsetLeft - firstCard.offsetLeft
        : firstCard
          ? firstCard.offsetWidth + 16
          : 326;
    const loopWidth = getLoopWidth(el);

    if (hasMultiple && loopWidth > 0) {
      if (direction === -1 && el.scrollLeft <= 8) {
        el.scrollLeft += loopWidth;
      } else if (direction === 1 && el.scrollLeft >= loopWidth) {
        el.scrollLeft -= loopWidth;
      }
    }

    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function scrollToIndex(index: number) {
    const el = trackRef.current;
    if (!el) return;

    pauseTemporarily();
    carryRef.current = 0;

    const target = el.children[index] as HTMLElement | undefined;
    const first = el.children[0] as HTMLElement | undefined;
    if (!target || !first) return;

    el.scrollTo({
      left: target.offsetLeft - first.offsetLeft,
      behavior: "smooth",
    });
    setActiveIndex(index);
  }

  return (
    <section
      className="relative overflow-hidden bg-[#090614] text-white"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      onTouchStart={() => {
        isTouchingRef.current = true;
      }}
      onTouchEnd={() => {
        isTouchingRef.current = false;
        pauseTemporarily();
      }}
      onTouchCancel={() => {
        isTouchingRef.current = false;
      }}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          isFocusedRef.current = false;
        }
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.38),_transparent_70%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Header + Carousel Controls */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C4B5FD]">
              SPOTLIGHT COHORT
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured{" "}
              <span className="text-[#C4B5FD]">Buildemics Researchers.</span>
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-purple-200/75 sm:text-sm">
              Students recognized for original mentor-guided research,
              publications, and open-source engineering.
            </p>
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                aria-label="Previous featured researcher"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-colors hover:border-purple-300/40 hover:bg-white/15"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                aria-label="Next featured researcher"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-colors hover:border-purple-300/40 hover:bg-white/15"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Seamless Infinite Track + Desktop Edge Fades */}
        <div className="relative -mx-4 mt-8 sm:-mx-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-[#090614] to-transparent md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-16 bg-gradient-to-l from-[#090614] to-transparent md:block"
          />

          <div
            ref={trackRef}
            onScroll={syncActiveDot}
            className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar sm:px-6"
          >
            {trackItems.map((student, index) => {
              const leadProject = student.projects[0];

              return (
                <Link
                  key={`${student.id}-${index}`}
                  href={`/students/${student.slug}`}
                  className="group relative flex w-[275px] shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-purple-300/20 bg-gradient-to-b from-[#1E1740] to-[#140F2D] text-white shadow-[0_16px_40px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/50 sm:w-[310px]"
                >
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-400/60 to-transparent" />

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="mb-3 flex items-center">
                        <span
                          title="Completed a Buildemics research programme"
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-purple-300/25 bg-[#5C1FD0]/40 px-2.5 py-0.5 text-[11px] font-medium text-[#E9D5FF]"
                        >
                          <Award className="h-3 w-3 shrink-0" />
                          Buildemics Researcher
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-purple-300/30 bg-[#5C1FD0] text-xs font-bold text-white shadow-xs">
                          {getInitials(student.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-white transition-colors group-hover:text-[#C4B5FD] sm:text-base">
                            {student.name}
                          </h3>
                          {student.grade && (
                            <p className="truncate text-[11px] font-medium text-purple-200/75">
                              {student.grade}
                            </p>
                          )}
                        </div>
                      </div>

                      {student.headline && (
                        <p className="mt-3.5 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-white/85 sm:text-sm">
                          {student.headline}
                        </p>
                      )}

                      {leadProject && (
                        <div className="mt-3.5 rounded-xl border border-purple-400/20 border-l-2 border-l-[#8B5CF6] bg-[#0E0A21]/90 px-3 py-2.5">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#C4B5FD]">
                            {leadProject.type === "research" ? (
                              <BookOpen className="h-3 w-3 shrink-0" />
                            ) : (
                              <FolderGit2 className="h-3 w-3 shrink-0" />
                            )}
                            <span>{leadProject.type}</span>
                          </div>
                          <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-white">
                            {leadProject.title}
                          </p>
                        </div>
                      )}

                      {student.skills.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {student.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-white/10 bg-white/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-purple-100"
                            >
                              {skill}
                            </span>
                          ))}
                          {student.skills.length > 3 && (
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-purple-200/70">
                              +{student.skills.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                      <span className="text-[11px] text-purple-200/65">
                        {student.projects.length} project
                        {student.projects.length === 1 ? "" : "s"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C4B5FD] group-hover:text-white">
                        <span>View Profile</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Clickable Progress Dots */}
        {hasMultiple && (
          <div className="mt-2 flex items-center justify-center gap-2">
            {students.map((student, idx) => (
              <button
                key={student.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Jump to ${student.name}`}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  activeIndex === idx
                    ? "w-6 bg-[#C4B5FD]"
                    : "w-2 bg-white/25 hover:bg-white/45"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
