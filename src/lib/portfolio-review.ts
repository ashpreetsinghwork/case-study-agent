import type { ResponseInputMessageContentList } from "openai/resources/responses/responses";
import { generateStructured } from "@/lib/llm";
import { portfolioAnalysisSchema, type PortfolioAnalysis } from "@/schemas/portfolio-analysis";
import { FLAT, scoreOf, type Answers } from "@/lib/portfolio-score";

const MAX_TEXT_CHARS = 20000;

// ponytail: regex tag-strip rather than a real HTML/AST parser, good enough
// for feeding visible text to the LLM; swap in cheerio/babel if entity,
// structure, or JSX-expression fidelity ever matters. Also handles raw
// component source (JSX/TSX/Vue) read straight from a codebase, not just
// rendered HTML, since that's the MCP tool's main input now.
export function htmlToText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/^\s*(import|export)\s.*$/gm, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT_CHARS);
}

export interface AnalyzePortfolioInput {
  homepageHtml: string;
  caseStudyHtml: string;
  answers: Answers;
  hasResume: boolean;
  // Already-extracted resume content as model-ready input parts: a plain
  // text part for a .txt resume, or a PDF data-URL part for a .pdf one.
  // Callers build this (see resumeContent() in score/analyze/route.ts)
  // since how a resume was supplied — file upload vs. plain text — is
  // caller-specific, not something this judging step should know about.
  resumeContent?: ResponseInputMessageContentList;
}

export interface AnalyzePortfolioResult {
  scores: ReturnType<typeof scoreOf>["scores"];
  percent: number;
  grade: string;
  gradeMessage: string;
  gradeIndex: number;
  themePercents: number[];
  tldr: string;
  summary: string;
  accessible: boolean;
  themeFixes: PortfolioAnalysis["themeFixes"];
  topFixes: { name: string; fix: string; percent: number }[];
}

// Cross-checks a saved homepage + case study (and optionally a resume)
// against the self-reported checklist answers, via the LLM, then merges
// the result back into a score. Shared by the website's /score upload
// flow and the MCP review_portfolio_upload tool — same judging logic
// either way, only how the content was obtained differs.
export async function analyzePortfolioContent({
  homepageHtml,
  caseStudyHtml,
  answers,
  hasResume,
  resumeContent,
}: AnalyzePortfolioInput): Promise<AnalyzePortfolioResult> {
  const homepageText = htmlToText(homepageHtml);
  const caseStudyText = htmlToText(caseStudyHtml);

  // Only statements an uploaded portfolio (and, if provided, a resume) can
  // actually speak to are ever sent for judging. Everything tagged "self"
  // (verbal skill, outside recognition, LinkedIn) never reaches the model
  // at all and always keeps the self-reported answer.
  const askedItems = FLAT.filter(
    (f) => f.item.source === "portfolio" || (f.item.source === "resume" && hasResume)
  );
  const askedKeys = new Set(askedItems.map((f) => f.key));

  const statementList = askedItems
    .map((f) => `${f.key} [${f.theme.name}]: ${f.item.text}`)
    .join("\n");

  const systemPrompt = `You cross-check a specific list of statements from a portfolio self-assessment
checklist against real evidence: the owner's portfolio homepage, their best case study, and, if
provided, their resume. All are saved/extracted content, not live pages; judge them exactly as if
you were reading the rendered page or document.

You are given ONLY the statements below to judge. The rest of the checklist is intentionally out
of scope for you and is left to the owner's own self-report, so do not comment on or infer anything
beyond this list. A statement being TRUE of the portfolio is a problem (it costs a point); this
mirrors a checklist where ticking a box means "this is true of my portfolio", so lower is better.

For each statement: decide if it's true based only on the material provided. If that material
doesn't give you enough to tell either way, set found to false for it instead of guessing. Never
infer from silence alone. Only set found to true when you actually saw evidence confirming or
clearly contradicting the statement.
${hasResume ? `\nOne statement ("My CV, LinkedIn and portfolio tell three different stories.") mentions LinkedIn, which you do not have access to. Judge it only by comparing the resume against the portfolio (role, dates, project ownership, claims). Treat LinkedIn as simply not checkable; its absence alone is not a mismatch.\n` : ""}
If ALL of the provided material is essentially unusable (blank, unrelated, a loading shell, or a
login wall), set accessible to false and leave every itemVerdicts entry as found:false (they will
be ignored), and explain in one plain sentence why nothing could be judged. Never imply the
portfolio itself scored badly. Otherwise set accessible to true.

Statements to judge (use these exact keys):
${statementList}

Write summary as 1-3 short, plain sentences describing the portfolio directly to its owner, the
way a human reviewer would, for example: "Your case study states a clear outcome and names your
role, and walks through one option you rejected. It's thin on how you used AI, though." Never use
words like "statements", "checklist", "evidence", "verdict", or say something was "true"/"false"/
"contradicted"; describe what you actually saw (or didn't), not how you scored it. Do not use em
dashes in the summary; use a period or comma instead. Keep it under 400 characters.

Also write themeFixes: for every theme that has at least one statement you found TRUE, add one
entry with that theme's exact name (copy it verbatim from the "[Theme Name]" tag next to its
statements above) and a pinpointed fix. The fix must be specific to what you actually saw: name
the real project, section, or missing detail, and say exactly what to add or change, e.g. "Your
'TaskFlow' case study ends at launch with no numbers after, add one line stating what changed for
users or the business once it shipped" rather than generic advice they could get without you
reading their portfolio. Skip a theme entirely if none of its statements came back found and true.
Do not use em dashes.`;

  const userPrompt: string | ResponseInputMessageContentList =
    hasResume && resumeContent
      ? [
          { type: "input_text", text: `Homepage (saved HTML, text-only):\n${homepageText}` },
          { type: "input_text", text: `Best case study (saved HTML, text-only):\n${caseStudyText}` },
          ...resumeContent,
        ]
      : `Homepage (saved HTML, text-only):\n${homepageText}\n\nBest case study (saved HTML, text-only):\n${caseStudyText}`;

  let analysis: PortfolioAnalysis;
  try {
    analysis = await generateStructured({
      systemPrompt,
      userPrompt,
      schema: portfolioAnalysisSchema,
      schemaName: "portfolio_analysis",
      temperature: 0,
    });
  } catch {
    throw new Error("Could not analyze those pages right now");
  }

  // Start from the self-report, then only override the items we actually
  // asked about and got real evidence for. Never trust a "couldn't read it"
  // result: if the whole upload was unusable, the merge is a no-op and we
  // keep the self-report exactly as given.
  const merged: Answers = { ...answers };
  if (analysis.accessible) {
    for (const verdict of analysis.itemVerdicts) {
      if (askedKeys.has(verdict.key) && verdict.found) {
        merged[verdict.key] = verdict.isTrue;
      }
    }
  }

  const { scores, percent, band, bandIndex, themePercents, tldr, topFixes } = scoreOf(merged);
  const themeFixes = analysis.accessible ? analysis.themeFixes : [];
  // Swap in the model's pinpointed fix for a theme over its generic static
  // one, same precedence the PDF download already uses.
  const mergedTopFixes = topFixes.map((t) => {
    const override = themeFixes.find((f) => f.themeName === t.name)?.fix;
    return { name: t.name, fix: override ?? t.fix, percent: t.percent };
  });
  return {
    scores,
    percent,
    grade: band.name,
    gradeMessage: band.msg,
    gradeIndex: bandIndex,
    themePercents,
    tldr,
    summary: analysis.summary,
    accessible: analysis.accessible,
    themeFixes,
    topFixes: mergedTopFixes,
  };
}
