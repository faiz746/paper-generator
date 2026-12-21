import { prisma } from "@/lib/prisma";

export function logoSrcForProfile(profile: {
  logoPath: string | null;
  logoData?: Uint8Array | Buffer | null;
  updatedAt?: Date;
}): string | null {
  if (!profile.logoData && !profile.logoPath) return null;
  if (profile.logoData) {
    const stamp = profile.updatedAt ? profile.updatedAt.getTime() : Date.now();
    return `/api/profile/logo?v=${stamp}`;
  }
  return profile.logoPath;
}

export function logoDataUrlForProfile(profile: {
  logoMime: string | null;
  logoData: Uint8Array | Buffer | null;
}): string | null {
  if (!profile.logoData || !profile.logoMime) return null;
  const buf = Buffer.from(profile.logoData);
  return `data:${profile.logoMime};base64,${buf.toString("base64")}`;
}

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

export function toPublicProfile<
  T extends {
    logoPath: string | null;
    logoData?: Uint8Array | Buffer | null;
    logoMime?: string | null;
    updatedAt?: Date;
  },
>(profile: T) {
  const { logoData: _logoData, logoMime: _logoMime, ...rest } = profile;
  return {
    ...rest,
    logoPath: logoSrcForProfile(profile),
  };
}
