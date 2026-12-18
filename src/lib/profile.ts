import { prisma } from "@/lib/prisma";

export async function getProfileForUser(userId: string) {
  return prisma.profile.findUnique({
    where: { userId },
    include: { sessions: { orderBy: { createdAt: "asc" } } },
  });
}

export async function ensureProfile(userId: string) {
  const existing = await prisma.profile.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.profile.create({
    data: { userId, academyName: "", phone1: "", profileComplete: false },
  });
}

export function isProfileComplete(profile: {
  academyName: string;
  phone1: string;
  sessions: { id: string }[];
}): boolean {
  return (
    profile.academyName.trim().length > 0 &&
    profile.phone1.trim().length > 0 &&
    profile.sessions.length > 0
  );
}
