export type MathSnippet = {
  id: string;
  label: string;
  latex: string;
};

export const MATH_SNIPPETS: MathSnippet[] = [
  { id: "fraction", label: "Fraction", latex: String.raw`\frac{a}{b}` },
  { id: "sqrt", label: "Square root", latex: String.raw`\sqrt{x}` },
  {
    id: "integral",
    label: "Integral",
    latex: String.raw`\int_{a}^{b} f(x)\,dx`,
  },
  { id: "derivative", label: "Derivative", latex: String.raw`\frac{dy}{dx}` },
  {
    id: "limit",
    label: "Limit",
    latex: String.raw`\lim_{x \to 0} f(x)`,
  },
  {
    id: "sum",
    label: "Sum",
    latex: String.raw`\sum_{n=1}^{n} a_n`,
  },
  {
    id: "matrix",
    label: "Matrix 2×2",
    latex: String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`,
  },
  {
    id: "chemistry",
    // Expand to normal TeX (not \ce{...}) so MathLive can edit atoms/subscripts.
    // KaTeX still renders this correctly on preview/PDF.
    label: "Chemistry",
    latex: String.raw`2\mathrm{H}_{2} + \mathrm{O}_{2} \longrightarrow 2\mathrm{H}_{2}\mathrm{O}`,
  },
];
