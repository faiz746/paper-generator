import { renderMathText, renderLatexToHtml } from "@/lib/math-text";

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "sub",
  "sup",
]);

function decodeHtmlAttr(s: string): string {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/** Strip tags for emptiness / validation checks. */
export function plainTextFromHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function isRichContentEmpty(html: string): boolean {
  if (/data-math-/i.test(html)) return false;
  return plainTextFromHtml(html).length === 0;
}

/**
 * Sanitize TipTap HTML and render math nodes + legacy $...$ text.
 */
export function renderRichHtml(html: string): string {
  if (!html) return "";

  if (!/<[a-z][\s\S]*>/i.test(html)) {
    return renderMathText(html);
  }

  const slots: string[] = [];
  const park = (fragment: string) => {
    const i = slots.length;
    slots.push(fragment);
    return `@@MATH${i}@@`;
  };

  let out = html
    .replace(
      /<span[^>]*data-math-inline[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/span>/gi,
      (_m, latex: string) =>
        park(renderLatexToHtml(decodeHtmlAttr(latex), false))
    )
    .replace(
      /<span[^>]*data-latex="([^"]*)"[^>]*data-math-inline[^>]*>[\s\S]*?<\/span>/gi,
      (_m, latex: string) =>
        park(renderLatexToHtml(decodeHtmlAttr(latex), false))
    )
    .replace(
      /<div[^>]*data-math-display[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/div>/gi,
      (_m, latex: string) =>
        park(renderLatexToHtml(decodeHtmlAttr(latex), true))
    )
    .replace(
      /<div[^>]*data-latex="([^"]*)"[^>]*data-math-display[^>]*>[\s\S]*?<\/div>/gi,
      (_m, latex: string) =>
        park(renderLatexToHtml(decodeHtmlAttr(latex), true))
    );

  out = sanitizeBasicHtml(out);

  // Legacy $...$ inside text segments
  out = out.replace(/>([^<]+)</g, (_m, text: string) => {
    return `>${renderMathText(text.replace(/&nbsp;/g, " "))}<`;
  });

  out = out.replace(/@@MATH(\d+)@@/g, (_m, idx: string) => {
    return slots[Number(idx)] || "";
  });

  return out;
}

function sanitizeBasicHtml(html: string): string {
  return html.replace(
    /<\/?([a-zA-Z0-9]+)(\s[^>]*)?>/g,
    (full, tagName: string) => {
      const tag = tagName.toLowerCase();
      const closing = full.startsWith("</");
      if (tag.startsWith("@@")) return full;
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (closing) return `</${tag}>`;
      if (tag === "br") return "<br />";
      return `<${tag}>`;
    }
  );
}
