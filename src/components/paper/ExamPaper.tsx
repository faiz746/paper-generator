import type { Branding, Mcq, SubjectiveQuestion } from "@/lib/paper-schema";
import {
  formatQNo,
  partLabel,
  subjectiveStartNumber,
} from "@/lib/paper-schema";
import { MathText } from "@/components/paper/MathText";
import "./exam-paper.css";

export type ExamPaperProps = {
  branding: Branding;
  className: string;
  subject: string;
  sessionLabel: string;
  testTime: string;
  mcqs: Mcq[];
  subjective: SubjectiveQuestion[];
  /** Absolute or public paths for images when rendering in browser */
  logoSrc?: string;
  bubblesSrc?: string;
};

export function ExamPaper({
  branding,
  className,
  subject,
  sessionLabel,
  testTime,
  mcqs,
  subjective,
  logoSrc,
  bubblesSrc = "/assets/mcq-bubbles.png",
}: ExamPaperProps) {
  const logo = logoSrc || branding.logoPath || "/assets/sample-logo.png";
  const phones = [branding.phone1, branding.phone2].filter(Boolean).join(", ");
  const startNo = subjectiveStartNumber(mcqs.length);

  return (
    <article className="exam-paper">
      <header className="exam-header">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="exam-logo" src={logo} alt="Logo" />
        <div className="exam-header-center">
          <div className="exam-banner">{branding.academyName}</div>
          <div className="exam-session">{sessionLabel}</div>
          {phones ? <div className="exam-phones">{phones}</div> : null}
          <div className="exam-subject">Subject: {subject}</div>
        </div>
        <div className="exam-class-box">Class: {className}</div>
      </header>

      <table className="exam-student-table">
        <tbody>
          <tr>
            <td>
              Name: <span className="blank">&nbsp;</span>
            </td>
            <td>
              Obtain Marks: <span className="blank">&nbsp;</span>
            </td>
          </tr>
          <tr>
            <td>
              Father Name: <span className="blank">&nbsp;</span>
            </td>
            <td>Test Time: {testTime}</td>
          </tr>
        </tbody>
      </table>

      {mcqs.length > 0 ? (
        <div className="exam-mcq-wrap">
          <table className="exam-mcq-table">
            <thead>
              <tr className="exam-mcq-title-row">
                <th colSpan={5}>
                  Question 1. Choose the Correct Answer A/B/C/D.
                </th>
                <th colSpan={1}>
                  Section- A ({String(mcqs.length).padStart(2, "0")})
                </th>
              </tr>
              <tr>
                <th className="col-q">Questions</th>
                <th className="col-opt">A</th>
                <th className="col-opt">B</th>
                <th className="col-opt">C</th>
                <th className="col-opt">D</th>
                <th className="col-bubbles">
                  <span>A&nbsp;&nbsp;B&nbsp;&nbsp;C&nbsp;&nbsp;D</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {mcqs.map((q, i) => (
                <tr key={i}>
                  <td className="col-q">
                    <MathText as="div" text={q.text} />
                  </td>
                  <td className="col-opt">
                    <MathText as="div" text={q.options[0]} />
                  </td>
                  <td className="col-opt">
                    <MathText as="div" text={q.options[1]} />
                  </td>
                  <td className="col-opt">
                    <MathText as="div" text={q.options[2]} />
                  </td>
                  <td className="col-opt">
                    <MathText as="div" text={q.options[3]} />
                  </td>
                  <td className="col-bubbles">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="exam-bubbles"
                      src={bubblesSrc}
                      alt="A B C D"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="exam-subjective">
        {subjective.map((q, i) => {
          const qNo = formatQNo(startNo + i);
          const lines = Math.max(0, q.blankLines ?? 3);
          return (
            <div className="exam-q-block" key={i}>
              <div className="exam-q-title">
                {qNo}
                {q.text ? (
                  <>
                    : <MathText as="div" className="inline" text={q.text} />
                  </>
                ) : null}
              </div>
              {q.parts?.length
                ? q.parts.map((p, pi) => (
                    <div className="exam-part" key={pi}>
                      {partLabel(pi)}.{" "}
                      <MathText as="div" className="inline" text={p.text} />
                    </div>
                  ))
                : null}
              <div className="exam-lines">
                {Array.from({ length: lines }).map((_, li) => (
                  <div className="exam-line" key={li} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
