import { prisma } from "./prisma";
import { slugify } from "./profile-schema";

export async function resolveUniqueSlug(
  preferred: string,
  userId: string
): Promise<string> {
  const base = slugify(preferred) || `student-${userId.slice(-6).toLowerCase()}`;
  let candidate = base;

  for (let suffix = 2; suffix <= 25; suffix++) {
    const conflict = await prisma.studentProfile.findFirst({
      where: {
        slug: candidate,
        NOT: { userId },
      },
      select: { id: true },
    });

    if (!conflict) {
      return candidate;
    }

    candidate = `${base.slice(0, 56)}-${suffix}`;
  }

  return `${base.slice(0, 50)}-${Date.now().toString(36)}`;
}
