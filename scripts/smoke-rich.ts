import fs from "fs";
import { renderRichHtml } from "../src/lib/rich-html";
import { renderPaperHtml } from "../src/lib/render-paper-html";
import { htmlToPdf } from "../src/lib/pdf";

async function main() {
  const q =
    '<p>Find <strong>x</strong> if <span data-math-inline="" data-latex="x^2=4">x^2=4</span></p>';
  const opt =
    '<p><span data-math-inline="" data-latex="E=mc^2">E=mc^2</span></p>';
  const html = renderPaperHtml({
    branding: {
      academyName: "STARS",
      logoPath: "/assets/sample-logo.png",
      phone1: "123",
      phone2: null,
    },
    className: "10",
    subject: "Physics",
    sessionLabel: "Winter",
    testTime: "30 Mins",
    mcqs: [
      {
        text: q,
        options: [opt, "<p>2</p>", "<p>3</p>", "<p>4</p>"],
      },
    ],
    subjective: [
      {
        text: "<p>Derive energy</p>",
        parts: [
          {
            text: '<p>Balance <span data-math-inline="" data-latex="\\ce{H2O}">ce</span></p>',
          },
        ],
        blankLines: 2,
      },
    ],
  });
  const pdf = await htmlToPdf(html);
  fs.writeFileSync("output-rich-smoke.pdf", pdf);
  console.log("rich ok", pdf.length, renderRichHtml(q).slice(0, 100));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
