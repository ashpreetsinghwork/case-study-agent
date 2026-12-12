import type { ReactNode } from "react";
import { Target, Compass, ShieldCheck, ArrowCounterClockwise, FileText, Rocket } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/site/reveal";

const H2 = "text-4xl font-semibold tracking-tight text-foreground sm:text-5xl";
const H3 = "text-3xl font-semibold tracking-tight text-foreground sm:text-4xl";

// A page from the handbook, not an app window — this is a book, so the
// previews read as a torn-out page (a spine accent, a caption, nothing
// resembling software chrome) rather than the dotted-titlebar style used
// for actual product screenshots elsewhere on the site.
function PageCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative flex h-full w-full overflow-hidden rounded-r-2xl rounded-l-sm border border-border bg-card shadow-[0_24px_60px_-28px_color-mix(in_oklch,var(--foreground),transparent_82%)]">
      <div className="w-1.5 shrink-0 bg-[#5703bd]" />
      <div className="flex flex-1 flex-col p-6">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</span>
        <div className="mt-4 flex flex-1 items-center justify-center">{children}</div>
      </div>
    </div>
  );
}

function LayersPreview() {
  const layers = ["Intent", "Context", "Model", "Product system", "Experience"];
  return (
    <PageCard label="From the handbook">
      <div className="w-full max-w-[200px] space-y-2">
        {layers.map((layer, i) => (
          <div key={layer} className="flex items-center gap-2.5 rounded-lg bg-muted px-3 py-2 text-sm">
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
            <span className="text-foreground">{layer}</span>
          </div>
        ))}
      </div>
    </PageCard>
  );
}

function TrustStatesPreview() {
  return (
    <PageCard label="From the handbook">
      <div className="flex w-full max-w-[200px] flex-col items-center gap-4">
        <div className="flex gap-2">
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">Draft</span>
          <span className="rounded-full bg-[#e3f7ec] px-3 py-1 text-xs font-semibold text-[#1d8a52]">
            Auto-apply
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          <ArrowCounterClockwise size={13} />
          <span>Undo available</span>
        </div>
      </div>
    </PageCard>
  );
}

function StarterKitPreview() {
  const files = [
    "01-product-context.md",
    "02-task-brief.md",
    "03-prompt-recipe.md",
    "04-evaluation.md",
    "05-workflow.md",
    "06-decision-log.md",
  ];
  return (
    <PageCard label="From the handbook">
      <div className="w-full max-w-[220px] space-y-1.5">
        {files.map((file) => (
          <div key={file} className="flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1.5 text-xs">
            <FileText size={13} className="shrink-0 text-muted-foreground" />
            <code className="truncate font-mono text-foreground">{file}</code>
          </div>
        ))}
      </div>
    </PageCard>
  );
}

const BENEFITS = [
  {
    heading: "Stop guessing where AI actually helps",
    bullets: [
      {
        icon: Target,
        t: "Diagnose the right layer",
        d: "Intent, context, model, product system, or experience — know which one is actually broken.",
      },
      {
        icon: Compass,
        t: "A rule you can reuse",
        d: "One sentence template turns any task into a bounded, reviewable AI job.",
      },
    ],
    preview: <LayersPreview />,
  },
  {
    heading: "Ship AI features without the trust gap",
    bullets: [
      {
        icon: ShieldCheck,
        t: "Match the promise to reliability",
        d: "Call a draft a draft — overstated language creates a trust gap no polish fixes.",
      },
      {
        icon: ArrowCounterClockwise,
        t: "Plan for the moment it's wrong",
        d: "Design the undo path before you ship the automation, not after.",
      },
    ],
    preview: <TrustStatesPreview />,
  },
  {
    heading: "Go from reading to doing in one sitting",
    bullets: [
      {
        icon: FileText,
        t: "Six files, ready to copy",
        d: "Context, brief, prompt, evaluation, workflow, decision log — reusable in any tool.",
      },
      {
        icon: Rocket,
        t: "One real project to run it on",
        d: "Build a traceable research assistant end to end, not just read about one.",
      },
    ],
    preview: <StarterKitPreview />,
  },
];

export function Benefits() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <Reveal className="text-center">
        <h2 className={H2}>What it changes about how you work</h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-pretty text-muted-foreground">
          Not a list of chapters — the actual calls this handbook makes easier.
        </p>
      </Reveal>

      <div className="mt-20 flex flex-col gap-24">
        {BENEFITS.map((item, i) => (
          <Reveal key={item.heading}>
            <div className="grid items-center gap-10 sm:grid-cols-[1fr_auto]">
              <div className={i % 2 === 1 ? "sm:order-2" : ""}>
                <h3 className={H3}>{item.heading}</h3>
                <dl className="mt-8 space-y-6">
                  {item.bullets.map((bullet) => (
                    <div key={bullet.t} className="flex gap-4">
                      <bullet.icon size={26} weight="light" className="mt-0.5 shrink-0 text-muted-foreground" />
                      <div>
                        <dt className="text-lg font-medium text-foreground">{bullet.t}</dt>
                        <dd className="mt-1 text-muted-foreground">{bullet.d}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
              <div className={`aspect-[3/2] w-full sm:w-[22rem] ${i % 2 === 1 ? "sm:order-1" : ""}`}>
                {item.preview}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
