import fs from "fs";
import { renderPaperHtml } from "../src/lib/render-paper-html";
import { htmlToPdf } from "../src/lib/pdf";

async function main() {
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
        text: String.raw`Evaluate $\int_{a}^{b} f(x)\,dx$`,
        options: [
          String.raw`$\frac{a}{b}$`,
          String.raw`$\frac{dy}{dx}$`,
          String.raw`$\sqrt{x}$`,
          String.raw`$\lim_{x \to 0} f(x)$`,
        ],
      },
    ],
    subjective: [
      {
        text: String.raw`Matrix: $$\begin{pmatrix} a & b \\ c & d \end{pmatrix}$$`,
        parts: [
          {
            text: String.raw`Chemistry: $2\mathrm{H}_{2} + \mathrm{O}_{2} \longrightarrow 2\mathrm{H}_{2}\mathrm{O}$`,
          },
        ],
        blankLines: 3,
      },
    ],
  });

  const pdf = await htmlToPdf(html);
  fs.writeFileSync("output-snippets-smoke.pdf", pdf);
  console.log("keyboard-style math pdf ok", pdf.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
