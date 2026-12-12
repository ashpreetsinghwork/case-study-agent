// Where each statement's evidence can actually come from:
// "portfolio", observable in the homepage/case-study content itself, so an
//   uploaded-portfolio scan may answer it.
// "resume", needs the portfolio cross-referenced against a resume
//   (only the CV/LinkedIn/portfolio consistency check), so it's only ever
//   asked when a resume was uploaded.
// "self", not observable from any uploaded material (verbal skill,
//   outside recognition, LinkedIn), always the self-reported answer only,
//   an uploaded-portfolio/resume scan is never asked about these.
//
// weight: how bad it is for this statement to be true, 1 (minor) to 3
// (severe/trust-breaking). Drives the score directly, so a severe item
// being true costs more than three minor ones. Hand-tuned per item below;
// see the comment above each theme for the reasoning.
export const THEMES = [
  {
    name: "Building & shipping",
    why: "Hiring managers want proof you can get things out, not only draw them.",
    items: [
      { text: "Nothing in my portfolio is live, runnable or clickable beyond static screens.", source: "portfolio", weight: 2 },
      { text: "I can't say what shipped and what was only a mockup.", source: "portfolio", weight: 3 },
      { text: "No project shows a number or outcome after launch.", source: "portfolio", weight: 3 },
      { text: "I never mention engineering: constraints, handoff, or what changed in build.", source: "portfolio", weight: 2 },
      { text: "My latest project is more than a year old.", source: "portfolio", weight: 1 },
    ],
    fix: "Label every project shipped, prototype or concept. Add one outcome line to each.",
  },
  {
    name: "Judgment & taste",
    why: "AI makes everything look good. What you chose is what is left to hire.",
    items: [
      { text: "My case studies list process steps but not a single decision.", source: "portfolio", weight: 3 },
      { text: "Nothing shows what I chose not to build.", source: "portfolio", weight: 2 },
      { text: "No option I rejected, and why.", source: "portfolio", weight: 2 },
      { text: "I can't point to a moment I disagreed with a stakeholder, the data or myself.", source: "portfolio", weight: 2 },
      { text: 'Every project ends well. No miss, no "what I would change".', source: "portfolio", weight: 2 },
    ],
    fix: "Add a block to your best project: what I decided, what I dropped, what I would redo.",
  },
  {
    name: "Fluency with the new tools",
    why: "Not whether you use AI. Whether you can direct it, and judge it.",
    items: [
      { text: 'AI is missing, or appears as "used AI tools" and nothing more.', source: "portfolio", weight: 2 },
      { text: "I can't split what AI made from what I decided.", source: "portfolio", weight: 3 },
      { text: "No example of an AI output I rejected or rewrote.", source: "portfolio", weight: 2 },
      { text: "Only polished final screens. No rough versions or iterations.", source: "portfolio", weight: 1 },
      { text: "I can't name my workflow: what I generate, what I refine, what I never hand over.", source: "portfolio", weight: 2 },
    ],
    fix: "Show one real iteration trail. Mark what AI gave you and what you changed.",
  },
  {
    name: "Designing for AI products",
    why: "Interfaces for uncertain, probabilistic output are a different craft.",
    items: [
      { text: "No project involves AI as part of the product.", source: "portfolio", weight: 1 },
      { text: "None handles AI being wrong: errors, trust or fallback.", source: "portfolio", weight: 2 },
      { text: "No thinking on how users verify or correct the output.", source: "portfolio", weight: 2 },
      { text: "Nothing on latency, cost, or when AI should not be used.", source: "portfolio", weight: 1 },
      { text: "No view on what the user controls and what the system decides.", source: "portfolio", weight: 2 },
    ],
    fix: "Pick one flow you know and add an AI step. Design the failure states first.",
  },
  {
    name: "Communication & distribution",
    why: "A strong project nobody can follow, or find, scores zero.",
    items: [
      { text: "Case studies open with background and team, not the problem.", source: "portfolio", weight: 2 },
      { text: '"We" everywhere. My own role is unclear.', source: "portfolio", weight: 3 },
      { text: "A case study takes over five minutes to read, or is hard to read on a phone.", source: "portfolio", weight: 2 },
      { text: "No outcome stated at the top of each project.", source: "portfolio", weight: 3 },
      { text: "Nobody outside my portfolio has seen my work: no posts, talks or write-ups.", source: "portfolio", weight: 1 },
    ],
    fix: "Rewrite the first three lines of every case study: problem, my role, result.",
  },
  {
    name: "The person, not the portfolio",
    why: "Interviews are won on how you think out loud, not on screens.",
    items: [
      { text: 'My bio says "passionate designer who loves solving problems".', source: "portfolio", weight: 1 },
      { text: "I can't explain my best project in two minutes, aloud.", source: "self", weight: 3 },
      { text: "No point of view anywhere: no writing, no talk, no stance.", source: "self", weight: 2 },
      { text: "I can't name what I am best at, or what I am still learning.", source: "portfolio", weight: 2 },
      { text: "My CV, LinkedIn and portfolio tell three different stories.", source: "resume", weight: 3 },
    ],
    fix: "Record yourself explaining your best project in two minutes. Rewrite the page to match.",
  },
] as const;

export type ItemSource = "portfolio" | "resume" | "self";

// Bands are keyed by the minimum percent (0-100, higher is better) a
// portfolio needs to land in them, checked highest-first. Percent-based
// rather than raw-problem-count-based so the cut points don't need
// re-tuning whenever an item's weight changes.
export const BANDS = [
  {
    minPercent: 80,
    name: "Strong",
    msg: "Your portfolio reads as someone who thinks. Interviewers will go deeper, so sharpen how you talk about the AI parts.",
  },
  {
    minPercent: 60,
    name: "Fixable",
    msg: "The work is there, the story is not. Two or three fixes in your highest theme change the first impression.",
  },
  {
    minPercent: 35,
    name: "Getting skimmed",
    msg: "A hiring manager decides before page two. Fix your top two themes before you apply anywhere.",
  },
  {
    minPercent: 0,
    name: "Scrolled past",
    msg: "Do not polish. Rebuild one project around a decision, a result and your role. Start there.",
  },
] as const;

export const FLAT = THEMES.flatMap((theme, themeIndex) =>
  theme.items.map((item, itemIndex) => ({
    key: `${themeIndex}_${itemIndex}`,
    theme,
    themeIndex,
    item,
  }))
);

export const TOTAL = FLAT.length;

// Max weighted "problem score" a theme (or the whole checklist) can reach,
// i.e. every one of its items being true. The denominator for percent.
export const THEME_MAX_WEIGHT = THEMES.map((t) => t.items.reduce((sum, item) => sum + item.weight, 0));
export const MAX_WEIGHT = THEME_MAX_WEIGHT.reduce((a, b) => a + b, 0);

// Display-only: a 0-maxWeight "problem score" (lower is better) converted
// to a conventional 0-100 health score (higher is better).
function toPercent(problems: number, possible: number) {
  return Math.round(((possible - problems) / possible) * 100);
}

// Each band's percent floor re-expressed as the range a visitor would
// actually see, for the progress-bar labels, computed once here instead of
// hand-maintained, so it can't drift from BANDS.
export const BAND_PERCENT_LABELS = BANDS.map((b, i) => {
  const hi = i === 0 ? 100 : BANDS[i - 1].minPercent - 1;
  return `${b.minPercent}–${hi}`;
});

export type Answers = Record<string, boolean>;

// Shared by both the self-reported quiz (scoreOf) and an AI-scored live
// portfolio scan (src/app/api/score/analyze): same 6 per-theme weighted
// problem scores in, same band/top-fixes/percent/tldr logic out, regardless
// of where the scores came from.
export function summarize(scores: number[]) {
  const total = scores.reduce((a, b) => a + b, 0);
  const percent = toPercent(total, MAX_WEIGHT);
  const band = BANDS.find((b) => percent >= b.minPercent) ?? BANDS[BANDS.length - 1];
  const bandIndex = BANDS.indexOf(band);
  const themePercents = THEMES.map((t, i) => toPercent(scores[i], THEME_MAX_WEIGHT[i]));
  const topFixes = THEMES.map((t, i) => ({ ...t, score: scores[i], percent: themePercents[i] }))
    .sort((a, b) => b.score - a.score)
    .filter((t) => t.score > 0)
    .slice(0, 3);
  const tldr = `${percent}/100 (${band.name}): ${band.msg}`;
  return { scores, total, band, bandIndex, percent, themePercents, topFixes, tldr };
}

export function scoreOf(answers: Answers) {
  const scores = THEMES.map((t, i) =>
    t.items.reduce((sum, item, j) => sum + (answers[`${i}_${j}`] ? item.weight : 0), 0)
  );
  return summarize(scores);
}
