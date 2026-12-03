import { Suspense } from "react";
import type { Metadata } from "next";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  DashboardStudio,
  type DashboardProfileData,
} from "@/components/DashboardStudio";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/profile-schema";
import type { StudentLinks, StudentProject } from "@/lib/types";

export const metadata: Metadata = {
  title: "Student Dashboard — Buildemics",
  robots: {
    index: false,
    follow: false,
  },
};

async function DashboardContent() {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();
  const defaultName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
    user?.username ||
    "";
  const defaultEmail = user?.emailAddresses?.[0]?.emailAddress ?? "";

  let dbConfigured = Boolean(process.env.DATABASE_URL?.trim());
  let existing = null;

  if (dbConfigured) {
    try {
      existing = await prisma.studentProfile.findUnique({
        where: { userId },
      });
    } catch {
      dbConfigured = false;
    }
  }

  const initialProfile: DashboardProfileData = existing
    ? {
        id: existing.id,
        slug: existing.slug,
        isPublic: existing.isPublic,
        isFeatured: existing.isFeatured,
        hideSchool: existing.hideSchool,
        hideEmail: existing.hideEmail,
        name: existing.name,
        email: existing.email ?? defaultEmail,
        school: existing.school ?? "",
        grade: existing.grade ?? "",
        headline: existing.headline ?? "",
        bio: existing.bio ?? "",
        skills: existing.skills ?? [],
        subjects: existing.subjects ?? [],
        projects: Array.isArray(existing.projects)
          ? (existing.projects as unknown as StudentProject[])
          : [],
        links:
          existing.links && typeof existing.links === "object"
            ? (existing.links as unknown as StudentLinks)
            : {},
      }
    : {
        slug: slugify(defaultName),
        isPublic: false,
        isFeatured: false,
        hideSchool: false,
        hideEmail: true,
        name: defaultName,
        email: defaultEmail,
        school: "",
        grade: "",
        headline: "",
        bio: "",
        skills: [],
        subjects: [],
        projects: [],
        links: {},
      };

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2FF] px-3 py-1 text-xs font-semibold text-[#5C1FD0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Student Profile Studio
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#1C1E21] sm:text-3xl">
            Manage your{" "}
            <span className="text-[#5C1FD0]">buildemics profile.</span>
          </h1>
          <p className="mt-1 text-sm text-[#1C1E21]/65">
            Control directory visibility, generate your card from a resume PDF,
            and edit your research profile.
          </p>
        </div>
      </div>

      <DashboardStudio
        initialProfile={initialProfile}
        hasSavedRecord={Boolean(existing)}
        dbConfigured={dbConfigured}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#1C1E21]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1E21]/65 transition-colors hover:text-[#5C1FD0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to public directory
        </Link>

        <Suspense
          fallback={
            <div className="mt-6 space-y-4">
              <div className="h-44 animate-pulse rounded-2xl border border-ink/10 bg-white" />
              <div className="h-80 animate-pulse rounded-2xl border border-ink/10 bg-white" />
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
