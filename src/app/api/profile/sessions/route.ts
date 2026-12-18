import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureProfile, isProfileComplete } from "@/lib/profile";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const label = String(body.label || "").trim();
  if (!label) {
    return NextResponse.json({ error: "Session label required" }, { status: 400 });
  }

  const profile = await ensureProfile(session.user.id);
  const created = await prisma.sessionOption.create({
    data: { profileId: profile.id, label },
  });

  const withSessions = await prisma.profile.findUnique({
    where: { id: profile.id },
    include: { sessions: true },
  });
  if (withSessions) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { profileComplete: isProfileComplete(withSessions) },
    });
  }

  return NextResponse.json(created);
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const profile = await ensureProfile(session.user.id);
  const existing = await prisma.sessionOption.findFirst({
    where: { id, profileId: profile.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.sessionOption.delete({ where: { id } });

  const withSessions = await prisma.profile.findUnique({
    where: { id: profile.id },
    include: { sessions: true },
  });
  if (withSessions) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { profileComplete: isProfileComplete(withSessions) },
    });
  }

  return NextResponse.json({ ok: true });
}
