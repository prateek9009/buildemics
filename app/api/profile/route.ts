import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth, currentUser } from "@clerk/nextjs/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { resolveUniqueSlug } from "@/lib/slug";
import {
  cleanStringList,
  normalizeLinks,
  normalizeProjects,
  ProfileSaveSchema,
  ProfileSettingsPatchSchema,
} from "@/lib/profile-schema";

export async function GET() {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
    });
    return NextResponse.json({ profile });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Unable to load profile from database. Verify DATABASE_URL." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ProfileSettingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings payload" },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.studentProfile.findUnique({
      where: { userId },
    });

    let saved;
    if (existing) {
      saved = await prisma.studentProfile.update({
        where: { userId },
        data: {
          ...(parsed.data.isPublic !== undefined
            ? { isPublic: parsed.data.isPublic }
            : {}),
          ...(parsed.data.hideSchool !== undefined
            ? { hideSchool: parsed.data.hideSchool }
            : {}),
          ...(parsed.data.hideEmail !== undefined
            ? { hideEmail: parsed.data.hideEmail }
            : {}),
        },
      });
    } else {
      const user = await currentUser();
      const defaultName =
        [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
        user?.username ||
        "Student Researcher";
      const defaultEmail = user?.emailAddresses?.[0]?.emailAddress ?? "";
      const slug = await resolveUniqueSlug(defaultName, userId);

      saved = await prisma.studentProfile.create({
        data: {
          userId,
          slug,
          name: defaultName,
          email: defaultEmail,
          isPublic: parsed.data.isPublic ?? false,
          hideSchool: parsed.data.hideSchool ?? false,
          hideEmail: parsed.data.hideEmail ?? true,
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/students/${saved.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");

    return NextResponse.json({ profile: saved });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to update privacy settings. Check your PostgreSQL connection.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ProfileSaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const existing = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { slug: true },
    });

    const slug = await resolveUniqueSlug(data.slug || data.name, userId);
    const cleanedSkills = cleanStringList(data.skills);
    const cleanedSubjects = cleanStringList(data.subjects);
    const cleanedProjects = normalizeProjects(data.projects);
    const cleanedLinks = normalizeLinks(data.links);

    const saved = await prisma.studentProfile.upsert({
      where: { userId },
      update: {
        slug,
        isPublic: data.isPublic,
        hideSchool: data.hideSchool,
        hideEmail: data.hideEmail,
        name: data.name,
        email: data.email || null,
        school: data.school || null,
        grade: data.grade || null,
        headline: data.headline || null,
        bio: data.bio || null,
        skills: cleanedSkills,
        subjects: cleanedSubjects,
        projects: cleanedProjects as unknown as Prisma.InputJsonValue,
        links: cleanedLinks as unknown as Prisma.InputJsonValue,
      },
      create: {
        userId,
        slug,
        isPublic: data.isPublic,
        isFeatured: false,
        hideSchool: data.hideSchool,
        hideEmail: data.hideEmail,
        name: data.name,
        email: data.email || null,
        school: data.school || null,
        grade: data.grade || null,
        headline: data.headline || null,
        bio: data.bio || null,
        skills: cleanedSkills,
        subjects: cleanedSubjects,
        projects: cleanedProjects as unknown as Prisma.InputJsonValue,
        links: cleanedLinks as unknown as Prisma.InputJsonValue,
      },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/students/${saved.slug}`);
    if (existing?.slug && existing.slug !== saved.slug) {
      revalidatePath(`/students/${existing.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");

    return NextResponse.json({ profile: saved });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to save profile. Check your PostgreSQL connection and try again.",
      },
      { status: 500 }
    );
  }
}
