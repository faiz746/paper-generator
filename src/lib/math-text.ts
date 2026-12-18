import katex from "katex";
import "katex/contrib/mhchem";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderLatexToHtml(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: true,
    });
  } catch {
    return `<span class="katex-error">${escapeHtml(tex)}</span>`;
  }
}

/**
 * Renders mixed plain text + LaTeX.
 * Inline: $E=mc^2$
 * Display: $$\frac{a}{b}$$
 * Chemistry: $\ce{H2SO4}$ / $\ce{2H2 + O2 -> 2H2O}$
 */
export function renderMathText(text: string): string {
  if (!text) return "";

  const pattern = /\$\$([\s\S]+?)\$\$|\$((?:\\\$|[^$])+?)\$/g;
  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      result += renderLatexToHtml(match[1].trim(), true);
    } else if (match[2] !== undefined) {
      result += renderLatexToHtml(match[2].trim(), false);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    result += escapeHtml(text.slice(lastIndex));
  }

  return result || escapeHtml(text);
}
