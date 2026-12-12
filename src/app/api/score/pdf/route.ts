import { NextResponse } from "next/server";
import { scoreOf, summarize, type Answers } from "@/lib/portfolio-score";
import { renderPortfolioScorePdf } from "@/lib/portfolio-pdf";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    answers?: Answers;
    scores?: number[];
    themeFixes?: { themeName: string; fix: string }[];
  };
  const scored = body.scores ? summarize(body.scores) : scoreOf(body.answers ?? {});
  const topFixes = scored.topFixes.map((t) => {
    const override = body.themeFixes?.find((f) => f.themeName === t.name)?.fix;
    return { name: t.name, fix: override ?? t.fix, percent: t.percent };
  });

  const buffer = await renderPortfolioScorePdf({ ...scored, topFixes });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="portfolio-score.pdf"',
    },
  });
}
