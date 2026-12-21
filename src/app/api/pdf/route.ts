import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paperInputSchema } from "@/lib/paper-schema";
import { getProfileForUser, logoDataUrlForProfile } from "@/lib/profile";
import { htmlToPdf } from "@/lib/pdf";
import { renderPaperHtml } from "@/lib/render-paper-html";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getProfileForUser(session.user.id);
  if (!profile?.profileComplete) {
    return NextResponse.json(
      { error: "Complete your profile before generating papers" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = paperInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid paper data" },
      { status: 400 }
    );
  }

  const data = parsed.data;

  await prisma.paper.create({
    data: {
      userId: session.user.id,
      className: data.className,
      subject: data.subject,
      sessionLabel: data.sessionLabel,
      testTime: data.testTime,
      mcqsJson: JSON.stringify(data.mcqs),
      subjectiveJson: JSON.stringify(data.subjective),
    },
  });

  const html = renderPaperHtml({
    branding: {
      academyName: profile.academyName,
      logoPath: profile.logoPath,
      logoDataUrl: logoDataUrlForProfile(profile),
      phone1: profile.phone1,
      phone2: profile.phone2,
    },
    className: data.className,
    subject: data.subject,
    sessionLabel: data.sessionLabel,
    testTime: data.testTime,
    mcqs: data.mcqs,
    subjective: data.subjective,
  });

  try {
    const pdf = await htmlToPdf(html);
    const filename = `${data.subject}_${data.className}.pdf`.replace(
      /[^\w.\-]+/g,
      "_"
    );
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        error:
          "PDF generation failed. Run `npx playwright install chromium` if browsers are missing.",
      },
      { status: 500 }
    );
  }
}
