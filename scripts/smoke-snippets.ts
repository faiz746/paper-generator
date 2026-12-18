import fs from "fs";
import { MATH_SNIPPETS } from "../src/lib/math-snippets";
import { renderPaperHtml } from "../src/lib/render-paper-html";
import { htmlToPdf } from "../src/lib/pdf";

async function main() {
  const byId = Object.fromEntries(MATH_SNIPPETS.map((s) => [s.id, s.latex]));

  const html = renderPaperHtml({
    branding: {
      academyName: "STARS ACADEMY",
      logoPath: "/assets/sample-logo.png",
      phone1: "0342-5508386",
      phone2: null,
    },
    className: "10",
    subject: "Math",
    sessionLabel: "Winter Session 2026-27",
    testTime: "30 Mins",
    mcqs: [
      {
        text: `<p>Evaluate <span data-math-inline="" data-latex="${byId.integral.replace(/\\/g, "\\\\")}">x</span></p>`,
        options: [
          `<p><span data-math-inline="" data-latex="${byId.fraction.replace(/\\/g, "\\\\")}">f</span></p>`,
          `<p><span data-math-inline="" data-latex="${byId.derivative.replace(/\\/g, "\\\\")}">d</span></p>`,
          `<p><span data-math-inline="" data-latex="${byId.sqrt.replace(/\\/g, "\\\\")}">s</span></p>`,
          `<p><span data-math-inline="" data-latex="${byId.limit.replace(/\\/g, "\\\\")}">l</span></p>`,
        ],
      },
    ],
    subjective: [
      {
        text: `<p>Write the matrix <span data-math-inline="" data-latex="${byId.matrix.replace(/\\/g, "\\\\")}">m</span></p>`,
        parts: [
          {
            text: `<p>Balance <span data-math-inline="" data-latex="${byId.chemistry.replace(/\\/g, "\\\\")}">c</span></p>`,
          },
        ],
        blankLines: 3,
      },
    ],
  });

  // Prefer building nodes via renderRichHtml path with proper attrs (no double-escape mess)
  const html2 = renderPaperHtml({
    branding: {
      academyName: "STARS ACADEMY",
      logoPath: "/assets/sample-logo.png",
      phone1: "0342-5508386",
      phone2: null,
    },
    className: "10",
    subject: "Math",
    sessionLabel: "Winter Session 2026-27",
    testTime: "30 Mins",
    mcqs: [
      {
        text: `Evaluate $${byId.integral}$`,
        options: [
          `$${byId.fraction}$`,
          `$${byId.derivative}$`,
          `$${byId.sqrt}$`,
          `$${byId.limit}$`,
        ],
      },
    ],
    subjective: [
      {
        text: `Matrix: $$${byId.matrix}$$`,
        parts: [{ text: `Chemistry: $${byId.chemistry}$` }],
        blankLines: 3,
      },
    ],
  });

  void html;
  const pdf = await htmlToPdf(html2);
  fs.writeFileSync("output-snippets-smoke.pdf", pdf);
  console.log(
    "snippets pdf ok",
    pdf.length,
    "count",
    MATH_SNIPPETS.length
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
