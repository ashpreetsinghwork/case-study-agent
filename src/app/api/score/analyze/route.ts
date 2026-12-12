import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { ResponseInputMessageContentList } from "openai/resources/responses/responses";
import { putScorecardFile } from "@/lib/storage";
import { analyzePortfolioContent } from "@/lib/portfolio-review";
import { type Answers } from "@/lib/portfolio-score";

// Generous for a saved "Webpage, Complete" HTML file or a resume, since we
// only need the text/PDF content, not an arbitrary blob.
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_TEXT_CHARS = 20000;

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const homepageFile = formData?.get("homepage");
  const caseStudyFile = formData?.get("caseStudy");
  const resumeFile = formData?.get("resume");

  if (!(homepageFile instanceof File) || !(caseStudyFile instanceof File)) {
    return NextResponse.json(
      { error: "Upload both your homepage and a case study as HTML" },
      { status: 400 }
    );
  }
  if (homepageFile.size > MAX_FILE_BYTES || caseStudyFile.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Each file must be under 8MB" }, { status: 400 });
  }
  const hasResume = resumeFile instanceof File;
  if (hasResume && resumeFile.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Resume must be under 8MB" }, { status: 400 });
  }

  let answers: Answers = {};
  const answersRaw = formData?.get("answers");
  if (typeof answersRaw === "string") {
    try {
      answers = JSON.parse(answersRaw);
    } catch {
      // ignore malformed payload, fall back to an empty self-report
    }
  }

  const [homepageHtml, caseStudyHtml] = await Promise.all([homepageFile.text(), caseStudyFile.text()]);

  // Archive what was uploaded, kept forever for reference. Best-effort: a
  // storage hiccup shouldn't block someone from getting their score.
  const uploadId = randomUUID();
  const archiveUploads = [
    putScorecardFile(uploadId, "homepage.html", homepageHtml),
    putScorecardFile(uploadId, "case-study.html", caseStudyHtml),
  ];
  if (hasResume) {
    archiveUploads.push(
      putScorecardFile(uploadId, `resume-${resumeFile.name}`, await resumeFile.arrayBuffer())
    );
  }
  await Promise.all(archiveUploads).catch((err) =>
    console.error("Failed to archive uploaded portfolio files", err)
  );

  let result;
  try {
    result = await analyzePortfolioContent({
      homepageHtml,
      caseStudyHtml,
      answers,
      hasResume,
      resumeContent: hasResume ? await resumeContent(resumeFile) : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Could not analyze those pages right now" }, { status: 502 });
  }

  return NextResponse.json({ ...result, uploadId });
}

async function resumeContent(file: File): Promise<ResponseInputMessageContentList> {
  const ext = file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "text";
  if (ext === "pdf") {
    const buffer = Buffer.from(await file.arrayBuffer());
    return [
      {
        type: "input_file",
        filename: file.name,
        file_data: `data:application/pdf;base64,${buffer.toString("base64")}`,
      },
      { type: "input_text", text: "The file above is the owner's resume." },
    ];
  }
  const text = (await file.text()).slice(0, MAX_TEXT_CHARS);
  return [{ type: "input_text", text: `Resume (text):\n${text}` }];
}
