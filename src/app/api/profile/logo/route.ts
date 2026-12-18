import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureProfile } from "@/lib/profile";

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

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";

  const profile = await ensureProfile(session.user.id);
  const dir = path.join(process.cwd(), "public", "uploads", session.user.id);
  await mkdir(dir, { recursive: true });
  const filename = `logo.${ext}`;
  const abs = path.join(dir, filename);
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(abs, bytes);

  const logoPath = `/uploads/${session.user.id}/${filename}`;
  await prisma.profile.update({
    where: { id: profile.id },
    data: { logoPath },
  });

  return NextResponse.json({ logoPath });
}
