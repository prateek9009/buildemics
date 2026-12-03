"use client";

import Image from "next/image";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { Sparkles, LayoutDashboard } from "lucide-react";

export function Navbar() {
  return (
    <div className="sticky top-0 z-40">
      <div className="bg-[#141418] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-white/90 sm:text-xs">
        Buildemics Student Research Directory · Grades 6–12 · Open &amp;
        LLM-Indexable
      </div>

      <header className="border-b border-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-[#5C1FD0] sm:gap-2.5 sm:text-lg"
          >
            <Image
              alt="Buildemics"
              className="h-7 w-7 rounded-lg sm:h-8 sm:w-8"
              height={32}
              src="/buildemics-icon.jpg"
              width={32}
            />
            <span className="font-bold tracking-tight text-[#5C1FD0]">
              buildemics
            </span>
            <span className="hidden rounded-full bg-[#F4F2FF] px-2.5 py-0.5 text-xs font-medium text-[#5C1FD0] sm:inline-flex">
              Directory
            </span>
          </Link>

          <nav className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              href="/"
              className="hidden text-sm font-medium text-[#1C1E21]/75 transition-colors hover:text-[#5C1FD0] sm:inline-block"
            >
              Directory
            </Link>
            <Link
              href="/llms.txt"
              className="hidden text-sm font-medium text-[#1C1E21]/75 transition-colors hover:text-[#5C1FD0] md:inline-block"
            >
              llms.txt
            </Link>

            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium text-[#1C1E21]/80 transition-colors hover:bg-[#F4F2FF] hover:text-[#5C1FD0] sm:px-4 sm:py-2 sm:text-sm"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#5C1FD0] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2F1AA3] sm:px-5 sm:py-2 sm:text-sm"
              >
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Join Directory</span>
              </Link>
            </Show>

            <Show when="signed-in">
              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F4F2FF] px-3 py-1.5 text-xs font-semibold text-[#5C1FD0] transition-colors hover:bg-[#5C1FD0] hover:text-white sm:px-4 sm:py-2 sm:text-sm"
              >
                <LayoutDashboard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Dashboard</span>
              </Link>
              <UserButton />
            </Show>
          </nav>
        </div>
      </header>
    </div>
  );
}
