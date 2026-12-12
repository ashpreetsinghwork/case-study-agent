import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { z } from "zod";
import type { ResponseInputMessageContentList } from "openai/resources/responses/responses";
import { resolveApiKey } from "@/lib/api-keys";
import { analyzePortfolioContent } from "@/lib/portfolio-review";
import { scoreOf, type Answers } from "@/lib/portfolio-score";
import { renderPortfolioScorePdf } from "@/lib/portfolio-pdf";
import { generateCaseStudyFromChat, finalizeCaseStudyFromChat } from "@/lib/mcp-case-study";

// Every tool here is advisory only (suggestions, never pass/fail gates) —
// see the case-study-agent MCP conversation. All of them require a
// personal API key (src/app/api/account/api-key/route.ts) purely for
// attribution/billing, not because any of today's tools are metered yet.
const handler = createMcpHandler((server) => {
  server.registerTool(
    "score_portfolio",
    {
      title: "Score a portfolio self-assessment",
      description:
        "Scores a self-declared checklist of portfolio statements (tickbox answers, no portfolio content needed). Use this for a quick self-check; use review_portfolio_upload instead when you have the actual homepage/case-study source to check claims against.",
      inputSchema: z.object({
        answers: z
          .record(z.string(), z.boolean())
          .describe('Checklist answers keyed by item key (e.g. "0_3"), true meaning the statement is true of the portfolio.'),
        includePdf: z
          .boolean()
          .optional()
          .describe("Also return a one-page PDF scorecard as base64 in reportPdfBase64. Default true."),
      }),
    },
    async ({ answers, includePdf }) => {
      const { scores, total, percent, band, bandIndex, themePercents, tldr, topFixes } = scoreOf(
        answers as Answers
      );
      const result: Record<string, unknown> = {
        scores,
        total,
        percent,
        grade: band.name,
        tldr,
      };
      if (includePdf !== false) {
        const pdf = await renderPortfolioScorePdf({ percent, themePercents, band, bandIndex, topFixes });
        result.reportPdfBase64 = pdf.toString("base64");
      }
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.registerTool(
    "review_portfolio_upload",
    {
      title: "Review portfolio source",
      description:
        "Cross-checks a portfolio homepage + case-study page (and optionally resume text) against the full checklist, judging every item the content can actually speak to directly from that content, no self-declared answers needed. Returns a score plus specific, evidence-grounded fixes. Advisory only. Meant to be run from inside the portfolio's own codebase: pass the raw page source read straight off disk — a .tsx/.jsx component, a template, or plain/rendered HTML all work, since only the visible copy is extracted. This tool never fetches a URL itself, so don't pass a link.",
      inputSchema: z.object({
        homepageSource: z.string().describe("Source of the portfolio homepage: component/template file contents (JSX, TSX, Vue, etc.) or HTML, read directly from the codebase."),
        caseStudySource: z.string().describe("Source of the best case study page, same format options as homepageSource."),
        answers: z
          .record(z.string(), z.boolean())
          .optional()
          .describe("Self-declared answers for the handful of checklist items no page content could ever confirm (verbal fluency, having a point of view, CV consistency). Omit entirely if you don't have them; those items then default to not-a-problem instead of blocking the scan."),
        resumeText: z.string().optional().describe("Plain-text resume content, for the CV-consistency check. Use this or resumePdfBase64, not both."),
        resumePdfBase64: z.string().optional().describe("Resume PDF, base64-encoded (no data: prefix), read straight off disk. Optional — preferred over resumeText when the resume is a PDF, since it's read as-is instead of needing text extraction."),
        includePdf: z
          .boolean()
          .optional()
          .describe("Also return a one-page PDF scorecard as base64 in reportPdfBase64. Default true."),
      }),
    },
    async ({ homepageSource, caseStudySource, answers, resumeText, resumePdfBase64, includePdf }) => {
      const hasResume = Boolean(resumePdfBase64) || (typeof resumeText === "string" && resumeText.length > 0);
      const resumeContent: ResponseInputMessageContentList | undefined = resumePdfBase64
        ? [
            { type: "input_file", filename: "resume.pdf", file_data: `data:application/pdf;base64,${resumePdfBase64}` },
            { type: "input_text", text: "The file above is the owner's resume." },
          ]
        : resumeText
        ? [{ type: "input_text", text: `Resume (text):\n${resumeText}` }]
        : undefined;
      try {
        const result = await analyzePortfolioContent({
          homepageHtml: homepageSource,
          caseStudyHtml: caseStudySource,
          answers: (answers ?? {}) as Answers,
          hasResume,
          resumeContent,
        });
        const output: Record<string, unknown> = { ...result };
        if (includePdf !== false) {
          const pdf = await renderPortfolioScorePdf({
            percent: result.percent,
            themePercents: result.themePercents,
            band: { name: result.grade, msg: result.gradeMessage },
            bandIndex: result.gradeIndex,
            topFixes: result.topFixes,
          });
          output.reportPdfBase64 = pdf.toString("base64");
        }
        return { content: [{ type: "text", text: JSON.stringify(output, null, 2) }] };
      } catch {
        return {
          isError: true,
          content: [{ type: "text", text: "Could not analyze that portfolio right now." }],
        };
      }
    }
  );

  server.registerTool(
    "generate_case_study",
    {
      title: "Generate a portfolio case study, step 1 of 2",
      description:
        "Drafts two distinct narrative directions (angle, thesis, tone) for a case study, built from project details and whatever material you have (notes, a brief, pasted doc content). The same pipeline the web app's intake form runs, just without a file upload — pass raw material as text instead. Returns a projectId and both options; review them, pick one (optionally with edits), and call finalize_case_study next to actually write the case study. Costs one case-study attempt against the caller's quota.",
      inputSchema: z.object({
        projectTitle: z.string().min(1),
        studentRole: z.string().min(1).describe("The caller's role on the project (e.g. \"Lead product designer\")."),
        teamSizeAndComposition: z.string().min(1),
        duration: z.string().min(1),
        problemStatement: z.string().min(1),
        outcomesAndMetrics: z.string().optional(),
        targetAudience: z.string().min(1).describe("Who this case study is written for (e.g. \"Design hiring managers at mid-size product companies\")."),
        ndaConstraints: z.string().min(1).describe("What can't be shared due to NDA, or \"None\" if nothing is restricted."),
        relevantLinks: z.array(z.string().url()).optional(),
        rawMaterial: z
          .string()
          .optional()
          .describe("Any notes, briefs, Slack threads, or other project material you have in this conversation, pasted as plain text. The richer this is, the better the draft."),
      }),
    },
    async (input, extra) => {
      const userId = extra.http?.authInfo?.clientId;
      if (!userId) {
        return { isError: true, content: [{ type: "text", text: "Not authenticated." }] };
      }
      try {
        const result = await generateCaseStudyFromChat(userId, input);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : "Could not generate a draft right now." }],
        };
      }
    }
  );

  server.registerTool(
    "finalize_case_study",
    {
      title: "Generate a portfolio case study, step 2 of 2",
      description:
        "Writes the actual case study once a direction has been picked from generate_case_study's two options, then scores and auto-fixes it against the same hiring-panel rubric review_portfolio_upload uses. Returns the finished case study as Markdown, a short summary, and the scorecard.",
      inputSchema: z.object({
        projectId: z.string().describe("The projectId returned by generate_case_study."),
        chosenOption: z.enum(["A", "B"]),
        edits: z.string().optional().describe("Any changes to the chosen direction before drafting (e.g. \"lean more technical\", \"drop the third claim\")."),
      }),
    },
    async ({ projectId, chosenOption, edits }, extra) => {
      const userId = extra.http?.authInfo?.clientId;
      if (!userId) {
        return { isError: true, content: [{ type: "text", text: "Not authenticated." }] };
      }
      try {
        const result = await finalizeCaseStudyFromChat(userId, { projectId, chosenOption, edits });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : "Could not finalize that case study right now." }],
        };
      }
    }
  );
});

async function verifyToken(_req: Request, bearerToken?: string) {
  if (!bearerToken) return undefined;
  const userId = await resolveApiKey(bearerToken);
  if (!userId) return undefined;
  return { token: bearerToken, clientId: userId, scopes: [], extra: { userId } };
}

const authedHandler = withMcpAuth(handler, verifyToken, { required: true });

export { authedHandler as GET, authedHandler as POST };
