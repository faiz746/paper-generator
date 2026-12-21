import { z } from "zod";
import { isRichContentEmpty } from "@/lib/rich-html";

const nonEmptyRich = (message: string) =>
  z.string().refine((v) => !isRichContentEmpty(v), { message });

export const mcqSchema = z.object({
  text: nonEmptyRich("Question text is required"),
  options: z.tuple([
    nonEmptyRich("Option A is required"),
    nonEmptyRich("Option B is required"),
    nonEmptyRich("Option C is required"),
    nonEmptyRich("Option D is required"),
  ]),
});

export const subjectivePartSchema = z.object({
  text: nonEmptyRich("Part text is required"),
});

export const subjectiveSchema = z
  .object({
    text: z.string().default(""),
    parts: z.array(subjectivePartSchema).default([]),
    blankLines: z.coerce.number().int().min(0).default(3),
  })
  .refine(
    (q) => !isRichContentEmpty(q.text) || q.parts.length > 0,
    {
      message: "Each subjective question needs text or at least one part",
    }
  );

export const paperInputSchema = z
  .object({
    className: z.string().min(1, "Class is required"),
    subject: z.string().min(1, "Subject is required"),
    sessionLabel: z.string().min(1, "Session is required"),
    testTime: z.string().min(1, "Test time is required"),
    mcqs: z.array(mcqSchema).default([]),
    subjective: z.array(subjectiveSchema).default([]),
  })
  .refine((data) => data.mcqs.length > 0 || data.subjective.length > 0, {
    message: "Add at least one MCQ or subjective question",
  });

export type Mcq = z.infer<typeof mcqSchema>;
export type SubjectiveQuestion = z.infer<typeof subjectiveSchema>;
export type PaperInput = z.infer<typeof paperInputSchema>;

export type Branding = {
  academyName: string;
  logoPath: string | null;
  logoDataUrl?: string | null;
  phone1: string;
  phone2: string | null;
};

export function partLabel(index: number): string {
  return String.fromCharCode(97 + index); // a, b, c...
}

export function subjectiveStartNumber(mcqCount: number): number {
  return mcqCount > 0 ? 2 : 1;
}

export function formatQNo(n: number): string {
  return `QNo. ${String(n).padStart(2, "0")}`;
}
