import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ensureProfile,
  getProfileForUser,
  isProfileComplete,
  toPublicProfile,
} from "@/lib/profile";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureProfile(session.user.id);
  const profile = await getProfileForUser(session.user.id);
  return NextResponse.json(profile ? toPublicProfile(profile) : null);
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const academyName = String(body.academyName || "").trim();
  const phone1 = String(body.phone1 || "").trim();
  const phone2Raw = String(body.phone2 || "").trim();
  const phone2 = phone2Raw || null;

  if (!academyName) {
    return NextResponse.json(
      { error: "Academy name is required" },
      { status: 400 }
    );
  }
  if (!phone1) {
    return NextResponse.json({ error: "Phone 1 is required" }, { status: 400 });
  }

  const profile = await ensureProfile(session.user.id);
  const withSessions = await prisma.profile.update({
    where: { id: profile.id },
    data: { academyName, phone1, phone2 },
    include: { sessions: true },
  });

  const complete = isProfileComplete(withSessions);
  const updated = await prisma.profile.update({
    where: { id: profile.id },
    data: { profileComplete: complete },
    include: { sessions: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json(toPublicProfile(updated));
}
