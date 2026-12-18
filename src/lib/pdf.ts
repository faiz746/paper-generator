import { chromium } from "playwright";

export async function htmlToPdf(html: string): Promise<Buffer> {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
    });
    const pdf = await page.pdf({
      format: "Legal",
      printBackground: true,
      margin: {
        top: "0.4in",
        right: "0.25in",
        bottom: "0.5in",
        left: "0.4in",
      },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
