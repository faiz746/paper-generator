import { renderRichHtml } from "@/lib/rich-html";
import "katex/dist/katex.min.css";

type Props = {
  text: string;
  className?: string;
  as?: "span" | "div";
};

/** Renders rich HTML (TipTap) and/or legacy $...$ math text. */
export function MathText({ text, className, as = "span" }: Props) {
  const Tag = as;
  return (
    <Tag
      className={className}
      dangerouslySetInnerHTML={{ __html: renderRichHtml(text) }}
    />
  );
}
