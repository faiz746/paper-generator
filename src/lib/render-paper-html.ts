import fs from "fs";
import path from "path";
import type { Branding, Mcq, SubjectiveQuestion } from "@/lib/paper-schema";
import {
  formatQNo,
  partLabel,
  subjectiveStartNumber,
} from "@/lib/paper-schema";
import { renderRichHtml } from "@/lib/rich-html";

function fileToDataUrl(filePath: string): string | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const buf = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase().replace(".", "");
    const mime =
      ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
          ? "image/jpeg"
          : ext === "webp"
            ? "image/webp"
            : "application/octet-stream";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function resolvePublic(rel: string): string {
  const cleaned = rel.replace(/^\//, "");
  return path.join(process.cwd(), "public", cleaned);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type RenderPaperArgs = {
  branding: Branding;
  className: string;
  subject: string;
  sessionLabel: string;
  testTime: string;
  mcqs: Mcq[];
  subjective: SubjectiveQuestion[];
};

export function renderPaperHtml(args: RenderPaperArgs): string {
  const cssPath = path.join(
    process.cwd(),
    "src/components/paper/exam-paper.css"
  );
  const css = fs.readFileSync(cssPath, "utf8");
  const katexCssPath = path.join(
    process.cwd(),
    "node_modules/katex/dist/katex.min.css"
  );
  const katexCss = fs.existsSync(katexCssPath)
    ? fs.readFileSync(katexCssPath, "utf8")
    : "";
  const katexDist = path
    .join(process.cwd(), "node_modules/katex/dist")
    .replace(/\\/g, "/");
  const katexBaseHref = `file:///${katexDist}/`;

  const logoRel =
    args.branding.logoPath && !args.branding.logoPath.startsWith("/api/")
      ? args.branding.logoPath.replace(/^\//, "")
      : "assets/sample-logo.png";
  const logoData =
    args.branding.logoDataUrl ||
    fileToDataUrl(resolvePublic(logoRel)) ||
    fileToDataUrl(resolvePublic("assets/sample-logo.png")) ||
    "";
  const bubblesData =
    fileToDataUrl(resolvePublic("assets/mcq-bubbles.png")) || "";

  const phones = [args.branding.phone1, args.branding.phone2]
    .filter(Boolean)
    .join(", ");
  const startNo = subjectiveStartNumber(args.mcqs.length);

  const mcqSection =
    args.mcqs.length === 0
      ? ""
      : `
      <div class="exam-mcq-wrap">
        <table class="exam-mcq-table">
          <thead>
            <tr class="exam-mcq-title-row">
              <th colspan="5">Question 1. Choose the Correct Answer A/B/C/D.</th>
              <th colspan="1">Section- A (${String(args.mcqs.length).padStart(2, "0")})</th>
            </tr>
            <tr>
              <th class="col-q">Questions</th>
              <th class="col-opt">A</th>
              <th class="col-opt">B</th>
              <th class="col-opt">C</th>
              <th class="col-opt">D</th>
              <th class="col-bubbles"><span>A&nbsp;&nbsp;B&nbsp;&nbsp;C&nbsp;&nbsp;D</span></th>
            </tr>
          </thead>
          <tbody>
            ${args.mcqs
              .map(
                (q) => `
              <tr>
                <td class="col-q">${renderRichHtml(q.text)}</td>
                <td class="col-opt">${renderRichHtml(q.options[0])}</td>
                <td class="col-opt">${renderRichHtml(q.options[1])}</td>
                <td class="col-opt">${renderRichHtml(q.options[2])}</td>
                <td class="col-opt">${renderRichHtml(q.options[3])}</td>
                <td class="col-bubbles"><img class="exam-bubbles" src="${bubblesData}" alt="A B C D" /></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

  const subjectiveSection = args.subjective
    .map((q, i) => {
      const qNo = formatQNo(startNo + i);
      const lines = Math.max(0, q.blankLines ?? 3);
      const title = q.text
        ? `${escapeHtml(qNo)}: ${renderRichHtml(q.text)}`
        : escapeHtml(qNo);
      const parts = (q.parts || [])
        .map(
          (p, pi) =>
            `<div class="exam-part">${partLabel(pi)}. ${renderRichHtml(p.text)}</div>`
        )
        .join("");
      const lineHtml = Array.from({ length: lines })
        .map(() => `<div class="exam-line"></div>`)
        .join("");
      return `
        <div class="exam-q-block">
          <div class="exam-q-title">${title}</div>
          ${parts}
          <div class="exam-lines">${lineHtml}</div>
        </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <base href="${katexBaseHref}" />
  <style>
    @page { size: Legal; margin: 0.4in 0.25in 0.5in 0.4in; }
    body { margin: 0; background: #fff; }
    ${katexCss}
    ${css}
    .exam-paper .katex { font-size: 1.05em; }
  </style>
</head>
<body>
  <article class="exam-paper">
    <header class="exam-header">
      <img class="exam-logo" src="${logoData}" alt="Logo" />
      <div class="exam-header-center">
        <div class="exam-banner">${escapeHtml(args.branding.academyName)}</div>
        <div class="exam-session">${escapeHtml(args.sessionLabel)}</div>
        ${phones ? `<div class="exam-phones">${escapeHtml(phones)}</div>` : ""}
        <div class="exam-subject">Subject: ${escapeHtml(args.subject)}</div>
      </div>
      <div class="exam-class-box">Class: ${escapeHtml(args.className)}</div>
    </header>

    <table class="exam-student-table">
      <tbody>
        <tr>
          <td>Name: <span class="blank">&nbsp;</span></td>
          <td>Obtain Marks: <span class="blank">&nbsp;</span></td>
        </tr>
        <tr>
          <td>Father Name: <span class="blank">&nbsp;</span></td>
          <td>Test Time: ${escapeHtml(args.testTime)}</td>
        </tr>
      </tbody>
    </table>

    ${mcqSection}
    <div class="exam-subjective">${subjectiveSection}</div>
  </article>
</body>
</html>`;
}
