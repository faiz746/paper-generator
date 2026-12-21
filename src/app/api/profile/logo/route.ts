import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureProfile, logoSrcForProfile } from "@/lib/profile";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile?.logoData || !profile.logoMime) {
    return NextResponse.json({ error: "Logo not found" }, { status: 404 });
  }

  return new NextResponse(Buffer.from(profile.logoData), {
    status: 200,
    headers: {
      "Content-Type": profile.logoMime,
      "Cache-Control": "private, max-age=0, must-revalidate",
    },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File required" }, { status: 400 });
  }

  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Logo must be under 2MB" },
      { status: 400 }
    );
  }

  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json(
      { error: "Use PNG, JPEG, or WebP" },
      { status: 400 }
    );
  }

  const profile = await ensureProfile(session.user.id);
  const bytes = Buffer.from(await file.arrayBuffer());
  const updated = await prisma.profile.update({
    where: { id: profile.id },
    data: {
      logoMime: file.type,
      logoData: bytes,
      logoPath: "/api/profile/logo",
    },
  });

  return NextResponse.json({
    logoPath: logoSrcForProfile(updated),
  });
}
