import Link from "next/link";
import { ChartBar } from "@phosphor-icons/react/dist/ssr";
import { Reveal, RevealGroup } from "@/components/site/reveal";
import { LightWindow } from "@/components/site/mock-window";

function GeneratePreview() {
  return (
    <LightWindow label="organiser_pipeline">
      <div className="w-full max-w-[200px] rounded-xl border border-border bg-background p-4 shadow-sm">
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          <ChartBar size={11} weight="bold" />
          Outcome
        </span>
        <p className="mt-2 text-lg font-semibold text-foreground">12% → 61%</p>
        <div className="mt-3 space-y-1.5">
          {[80, 60, 70].map((w, i) => (
            <span key={i} className="block h-1 rounded-full bg-muted" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </LightWindow>
  );
}

export function ScorePreview() {
  return (
    <LightWindow label="score_portfolio">
      <div className="flex flex-col items-center gap-3">
        <div className="relative size-24">
          <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
            <circle cx="48" cy="48" r="42" fill="none" stroke="var(--border)" strokeWidth="7" />
            <circle
              cx="48"
              cy="48"
              r="42"
              fill="none"
              stroke="#49c98a"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 42}
              strokeDashoffset={2 * Math.PI * 42 * 0.03}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums text-foreground">
            97
          </div>
        </div>
        <span className="rounded-full bg-[#e3f7ec] px-3 py-1 text-xs font-semibold text-[#1d8a52]">Strong</span>
      </div>
    </LightWindow>
  );
}

function ReviewPreview() {
  return (
    <LightWindow label="review_portfolio_upload">
      <div className="flex flex-col items-center gap-3">
        <span className="rounded-full bg-muted px-4 py-2 text-sm text-foreground">review my portfolio</span>
        <span className="flex items-center gap-2 rounded-lg bg-muted/60 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="size-1.5 shrink-0 rounded-full bg-[#49c98a]" />
          <code className="font-mono">review_portfolio_upload</code>
        </span>
      </div>
    </LightWindow>
  );
}

const ITEMS = [
  {
    name: "Generate",
    tagline: "Draft it from your notes",
    body: "Upload notes, decks and screenshots — the agent drafts, structures and cites every claim.",
    href: "#pipeline",
    cta: "See how it works",
    preview: GeneratePreview,
  },
  {
    name: "Score",
    tagline: "Check it yourself",
    body: "A 90-second self-check against the same hiring-panel rubric. No upload, no account.",
    href: "/score",
    cta: "Score your portfolio",
    preview: ScorePreview,
  },
  {
    name: "Review",
    tagline: "Hand it to your agent",
    body: "Connect once over MCP, then ask Claude or Cursor to review your portfolio directly.",
    href: "/mcp",
    cta: "Connect your agent",
    preview: ReviewPreview,
  },
];

export function Capabilities() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Reveal className="text-center">
        <h2 className="mx-auto max-w-xl text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Three ways to a better portfolio
        </h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-pretty text-muted-foreground">
          Generate the draft, score it yourself anytime, or let your own agent
          review it in depth — pick whichever fits where you are.
        </p>
      </Reveal>

      <RevealGroup className="mt-16 grid gap-6 sm:grid-cols-3" stagger={0.1}>
        {ITEMS.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-[0_24px_60px_-28px_color-mix(in_oklch,var(--foreground),transparent_82%)] transition-transform hover:-translate-y-1"
          >
            <div className="relative h-64 bg-card p-5">
              <item.preview />
            </div>
            <div className="border-t border-border px-6 py-6">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {item.tagline}
              </span>
              <h3 className="mt-1.5 text-lg font-medium text-foreground">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                {item.cta} →
              </span>
            </div>
          </Link>
        ))}
      </RevealGroup>
    </section>
  );
}
