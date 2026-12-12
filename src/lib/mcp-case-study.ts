import { randomUUID } from "node:crypto";
import { intakeSchema, type Intake } from "@/schemas/intake";
import { manifestSchema } from "@/schemas/manifest";
import { selectionSchema } from "@/schemas/strategy";
import type { ExtractedUploads } from "@/lib/extract";
import { putProjectFile, getProjectFile } from "@/lib/storage";
import { getDb } from "@/lib/db";
import { consumeQuota } from "@/lib/quota";
import { recordNewProject, markProjectStatus } from "@/lib/projects";
import { isProjectOwner } from "@/lib/ownership";
import { parseAndDecompose, writeContextFiles, markOrganiserDone } from "@/pipeline/organiser";
import { buildEvidenceMatrixAndOptions, writeStrategyFiles, markStrategistDone } from "@/pipeline/strategist";
import { runArchitect } from "@/pipeline/architect";
import { runReviewWithAutoFix } from "@/pipeline/reviewer";
import { notifyCaseStudyReady } from "@/pipeline/notify";

// Same two-stage pipeline the web form at /new drives (organiser then
// strategist, pausing for a human A/B pick before the rest runs) — an MCP
// agent plays the same "pick a direction" role a person does on the web,
// just over two tool calls (this one, then finalizeCaseStudyFromChat)
// instead of a page reload. Reuses the real pipeline functions verbatim,
// not a reimplementation, so output quality/behavior can't drift from the
// web flow's.
//
// The one real difference from the web flow: there are no file uploads
// here. `rawMaterial` (pasted notes, docs, whatever the agent has in its
// own context) stands in for them, wrapped as a single synthetic
// ExtractedUploads source instead of calling extractUploads(projectId)
// (which only knows how to read uploads/* in Storage).
export async function generateCaseStudyFromChat(userId: string, input: Intake & { rawMaterial?: string }) {
  const { rawMaterial, ...intakeInput } = input;
  const intake = intakeSchema.parse(intakeInput);

  const db = getDb();
  const granted = await consumeQuota(db, userId);
  if (!granted) {
    throw new Error("You've used all your case study attempts. Ask for more if you need them.");
  }

  const projectId = randomUUID();
  const manifest = manifestSchema.parse({
    projectId,
    pipelineVersion: "0.1.0",
    stages: {
      organiser: { status: "pending" },
      strategist: { status: "pending" },
      architect: { status: "pending" },
      reviewer: { status: "pending" },
    },
  });

  await Promise.all([
    putProjectFile(projectId, "00_intake.json", JSON.stringify(intake, null, 2)),
    putProjectFile(projectId, "manifest.json", JSON.stringify(manifest, null, 2)),
    putProjectFile(projectId, "owner.json", JSON.stringify({ userId })),
    recordNewProject(projectId, userId, intake.projectTitle),
  ]);

  const uploads: ExtractedUploads = rawMaterial?.trim()
    ? {
        sources: [{ id: "S-001", type: "text", title: "Material from chat" }],
        content: [{ type: "input_text", text: rawMaterial }],
        unsupportedNotes: [],
      }
    : { sources: [], content: [], unsupportedNotes: [] };

  const context = await parseAndDecompose(intake, uploads);
  await writeContextFiles(projectId, context);
  await markOrganiserDone(projectId);

  const strategy = await buildEvidenceMatrixAndOptions(projectId);
  await writeStrategyFiles(projectId, strategy);
  await markStrategistDone(projectId);

  return {
    projectId,
    status: "awaiting_selection" as const,
    optionA: strategy.optionA,
    optionB: strategy.optionB,
  };
}

// Second half: a direction has been picked (by the agent, standing in for
// the web flow's human A/B gate), so draft and review the actual case
// study — the same runArchitect / runReviewWithAutoFix the web flow calls
// from POST /api/projects/[id]/select, just invoked directly instead of
// fired-and-forgotten in the background, since an MCP tool call has to
// return the finished result, not a "check back later" status.
export async function finalizeCaseStudyFromChat(
  userId: string,
  { projectId, chosenOption, edits }: { projectId: string; chosenOption: "A" | "B"; edits?: string }
) {
  if (!(await isProjectOwner(projectId, userId))) {
    throw new Error("Project not found.");
  }

  const selection = selectionSchema.parse({ chosenOption, edits });
  await putProjectFile(projectId, "02_strategy/selection.json", JSON.stringify(selection, null, 2));

  try {
    await runArchitect(projectId);
    await runReviewWithAutoFix(projectId);
  } catch (err) {
    await markProjectStatus(projectId, "failed");
    throw err;
  }

  await markProjectStatus(projectId, "ready");
  await notifyCaseStudyReady(projectId).catch(() => {});

  const [caseStudyFile, summaryFile, scorecardFile] = await Promise.all([
    getProjectFile(projectId, "03_draft/case_study.md"),
    getProjectFile(projectId, "03_draft/summary.md"),
    getProjectFile(projectId, "04_review/scorecard.json"),
  ]);

  if (caseStudyFile.error || !caseStudyFile.data) {
    throw new Error("Case study was generated but could not be read back.");
  }

  return {
    projectId,
    caseStudyMarkdown: await caseStudyFile.data.text(),
    summary: summaryFile.data ? await summaryFile.data.text() : undefined,
    scorecard:
      !scorecardFile.error && scorecardFile.data ? JSON.parse(await scorecardFile.data.text()) : undefined,
  };
}
