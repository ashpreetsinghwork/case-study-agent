import Link from "next/link";
import {
  ArrowRight,
  Check,
  Warning,
  Rocket,
  Scales,
  Megaphone,
  Hexagon,
  MagnifyingGlass,
  Sparkle,
  PencilSimple,
  CaretRight,
} from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { AGENT_LOGOS } from "@/components/mcp/agent-logos";
import { ConnectPanel } from "@/components/mcp/connect-panel";
import { HeroHeading } from "@/components/mcp/hero-heading";
import TextLoop from "@/components/site/text-loop";

export const metadata = {
  title: "Portfolio Review MCP",
  description: "Score and review a design portfolio from inside Claude, Cursor, or any MCP client.",
};

// Shared heading size/weight for every section title on the page.
const H2 = "text-4xl font-semibold tracking-tight text-white sm:text-5xl";

const TOOLS: { kind: "review" | "score" | "generate"; title: string; body: string; soon?: boolean }[] = [
  {
    kind: "review",
    title: "Full portfolio review",
    body: "Cross-checks your homepage and best case study against a hiring-panel checklist, then grounds every fix in what your own copy actually says.",
  },
  {
    kind: "score",
    title: "Quick self-score",
    body: "A self-declared checklist for when you don't have the page source handy — same scoring and bands, just no upload.",
  },
  {
    kind: "generate",
    title: "Generate the case study",
    soon: true,
    body: "Pulls intake from your chat context instead of a form, you pick the direction, and it writes the case study itself — from inside the same conversation.",
  },
];

export default async function McpLandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="dark">
      <div className="min-h-dvh bg-background text-foreground">
        <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2 text-sm font-medium text-foreground">
              <img src="/logo.png" alt="" className="size-6" />
              The Convergence
            </Link>
            <span className="text-xs text-muted-foreground">
              {user ? user.email : "Portfolio Review MCP"}
            </span>
          </div>
        </header>

        <main>
          {/* Hero — plain black, animated heading, and the product demo
              sitting right in the hero (Spline's pattern: headline, CTAs,
              then the real editor UI, all on the same black canvas). */}
          <section className="bg-black px-4 pt-24 pb-20 sm:px-6">
            <HeroHeading />
            <div className="mx-auto mt-5 max-w-2xl text-center">
              <p className="mx-auto max-w-[46ch] text-pretty text-lg text-white/55">
                Connect once, then ask your agent to review your portfolio — a
                hiring-panel-grade scorecard with fixes you can act on.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#connect"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Get your token <ArrowRight size={16} />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex h-11 items-center rounded-lg border border-white/15 px-6 text-base font-medium text-white transition-colors hover:bg-white/10"
                >
                  See how it works
                </a>
              </div>
            </div>

            <div id="how-it-works" className="mx-auto mt-16 max-w-7xl scroll-mt-20">
              <ProductDemo />
            </div>
          </section>

          {/* Features — three cards, each a zoomed-in crop of the actual
              chat UI mid-tool-call (coded, not a generated screenshot —
              text in generated images never renders cleanly), title and
              body below. */}
          <section className="bg-black px-4 py-28 sm:px-6">
            <div className="mx-auto max-w-7xl">
              <h2 className={`text-center ${H2}`}>Everything the MCP already does</h2>

              <div className="mt-14 grid gap-14 sm:grid-cols-3">
                {TOOLS.map((tool) => (
                  <div key={tool.title}>
                    <FeatureVisual kind={tool.kind} />
                    <div className="mt-5 flex items-center gap-2">
                      <p className="font-medium text-white">{tool.title}</p>
                      {tool.soon && (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/60">
                          SOON
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/55">{tool.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* What actually gets checked — two points, bigger, a normal
              contained (not edge-bleeding) mockup beside them. */}
          <section className="bg-black py-24 px-4 sm:px-6">
            <div className="mx-auto grid max-w-5xl items-center gap-12 sm:grid-cols-[1fr_auto]">
              <div>
                <h2 className={H2}>What actually gets checked</h2>
                <dl className="mt-8 space-y-8">
                  {[
                    { icon: Rocket, t: "Building & shipping", d: "Proof it actually shipped." },
                    { icon: Megaphone, t: "Communication & distribution", d: "A project nobody can follow scores zero." },
                  ].map((item) => (
                    <div key={item.t} className="flex gap-4">
                      <item.icon size={26} weight="light" className="mt-0.5 shrink-0 text-white/50" />
                      <div>
                        <dt className="text-xl font-medium text-white">{item.t}</dt>
                        <dd className="mt-1 text-base text-white/55">{item.d}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="w-full sm:w-[22rem]">
                <ChecklistMockup />
              </div>
            </div>
          </section>

          {/* How the score adds up — mirrored, same treatment. */}
          <section className="bg-black py-24 px-4 sm:px-6">
            <div className="mx-auto grid max-w-5xl items-center gap-12 sm:grid-cols-[auto_1fr]">
              <div className="order-2 sm:order-1 w-full sm:w-[22rem]">
                <ThemeBarsMockup />
              </div>
              <div className="order-1 sm:order-2">
                <h2 className={H2}>How the score adds up</h2>
                <dl className="mt-8 space-y-8">
                  {[
                    { icon: Scales, t: "Weighted severity", d: "A missing outcome number costs three times a stale project date." },
                    { icon: Hexagon, t: "Six themes, one score", d: "Combined into a single 0–100 read." },
                  ].map((item) => (
                    <div key={item.t} className="flex gap-4">
                      <item.icon size={26} weight="light" className="mt-0.5 shrink-0 text-white/50" />
                      <div>
                        <dt className="text-xl font-medium text-white">{item.t}</dt>
                        <dd className="mt-1 text-base text-white/55">{item.d}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Connect */}
          <section id="connect" className="bg-black px-4 py-28 sm:px-6">
            <h2 className={`text-center ${H2}`}>Set up in under a minute</h2>
            <p className="mx-auto mt-3 max-w-sm text-center text-sm text-white/55">
              One token. Works with every client below.
            </p>

            <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-start justify-center gap-x-10 gap-y-8">
              {AGENT_LOGOS.map(({ icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-3">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white/35">
                    <svg viewBox="0 0 24 24" className="size-7" fill={`#${icon.hex}`}>
                      <path d={icon.path} />
                    </svg>
                  </span>
                  <span className="text-sm text-white/60">{label}</span>
                </div>
              ))}
            </div>

            <div className="mt-14">
              <ConnectPanel initialEmail={user?.email ?? null} />
            </div>
          </section>
        </main>

        <footer>
          <div className="aspect-[1200/520] w-full bg-background">
            <TextLoop
              text="Portfolio Review MCP ✦ Score it before you ship it"
              shape="wave"
              speed={40}
              separator="✦"
              curviness={90}
              fontSize={34}
              fontWeight={800}
              letterSpacing={1}
              color="#f1efe9"
              separatorColor="#726c82"
              ribbon
              ribbonColor="#15131c"
              ribbonWidth={90}
              pauseOnHover
            />
          </div>
        </footer>
      </div>
    </div>
  );
}

// A zoomed-in crop of the chat UI mid-tool-call — coded, not a generated
// screenshot, so the tool name and result line stay crisp. Claude's own
// terracotta marks an active call; "generate" is still unreleased, so its
// chip sits muted/disabled instead.
const FEATURE_VISUALS = {
  review: { icon: MagnifyingGlass, tool: "review_portfolio_upload", line: "Found 1 gap — Building & shipping", active: true },
  score: { icon: Sparkle, tool: "score_portfolio", line: "82 / 100 — Strong", active: true },
  generate: { icon: PencilSimple, tool: "generate_case_study", line: "Not available yet", active: false },
} as const;

function FeatureVisual({ kind }: { kind: keyof typeof FEATURE_VISUALS }) {
  const { icon: Icon, tool, line, active } = FEATURE_VISUALS[kind];
  return (
    <div className="flex aspect-[16/11] w-full flex-col justify-center gap-5 overflow-hidden rounded-2xl bg-[#0e0d12] px-7">
      <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3.5">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
            active ? "bg-[#d97757]" : "bg-white/10"
          }`}
        >
          <Icon size={16} weight="bold" className={active ? "text-[#0b0a0f]" : "text-white/40"} />
        </span>
        <code className="flex-1 truncate font-mono text-sm text-white/80">{tool}</code>
        <CaretRight size={14} className="shrink-0 text-white/25" />
      </div>
      <p className={`pl-1 text-sm ${active ? "text-white/55" : "text-white/30"}`}>{line}</p>
    </div>
  );
}

// Coded UI mockup (not a generated image — generated text never renders
// legibly) for "What actually gets checked": a compact, contained review
// window, no edge-bleeding — small and quiet beside the two points.
function ChecklistMockup() {
  const rows = [
    { label: "Role clarity", ok: true },
    { label: "Outcomes stated", ok: true },
    { label: "Engineering handoff", ok: false },
  ];
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e0d12]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-xs text-white/40">review_portfolio_upload</span>
      </div>
      <div className="space-y-2.5 p-5">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm ${
              row.ok ? "bg-white/[0.03]" : "bg-[#3a2a13]"
            }`}
          >
            {row.ok ? (
              <Check size={14} weight="bold" className="shrink-0 text-[#49c98a]" />
            ) : (
              <Warning size={14} weight="bold" className="shrink-0 text-[#e8ad51]" />
            )}
            <span className={row.ok ? "text-white/70" : "text-[#e8ad51]"}>{row.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Coded UI mockup for "How the score adds up": the real six-theme breakdown
// from the worked example, same numbers used in the hero demo's scorecard —
// same compact, contained treatment as ChecklistMockup above.
function ThemeBarsMockup() {
  const rows = [
    { name: "Building & shipping", pct: 82 },
    { name: "Judgment & taste", pct: 100 },
    { name: "Fluency with AI tools", pct: 100 },
    { name: "Designing for AI products", pct: 100 },
    { name: "Communication & distribution", pct: 100 },
    { name: "The person, not the portfolio", pct: 100 },
  ];
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e0d12]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-xs text-white/40">score_portfolio</span>
      </div>
      <div className="space-y-3 p-5">
        {rows.map((row) => (
          <div key={row.name} className="flex items-center gap-3 text-xs">
            <span className="w-28 shrink-0 text-white/55">{row.name}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-white/70" style={{ width: `${row.pct}%` }} />
            </span>
            <span className="w-8 shrink-0 text-right tabular-nums text-white/40">{row.pct}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TOOL_CALLS = [
  { tool: "read_file", detail: "homepage.html" },
  { tool: "read_file", detail: "case-study.html" },
  { tool: "review_portfolio_upload", detail: null },
];

// The product demo, built to sit directly in the hero like an editor
// screenshot: a conversation log on the left (prompt, tool calls, verdict)
// and a "canvas" on the right showing the actual tool result, framed like
// a selected object — the same move Spline's own hero makes.
function ProductDemo() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e0d12] shadow-[0_60px_160px_-40px_rgba(255,255,255,0.15)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="text-xs text-white/50">portfolio-review.mcp</span>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-white/40">
          <span className="size-1.5 rounded-full bg-[#49c98a]" />
          connected
        </span>
      </div>

      <div className="grid sm:grid-cols-[300px_1fr]">
        <div className="border-b border-white/10 p-6 sm:border-b-0 sm:border-r">
          <span className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-xs text-white">
            review my portfolio
          </span>
          <p className="mt-4 text-[11px] text-white/35">Thought for 2s</p>
          <div className="mt-2.5 space-y-2.5">
            {TOOL_CALLS.map((call, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <Check size={12} weight="bold" className="shrink-0 text-[#49c98a]" />
                <span className="font-mono text-white/75">{call.tool}</span>
                {call.detail && <span className="truncate text-white/35">{call.detail}</span>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-white/55">
            97/100 — strong. One gap: you never mention engineering handoff or build constraints.
          </p>
        </div>

        <div className="relative flex items-center justify-center p-8 [background:radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.06),transparent_60%)]">
          <span className="absolute left-6 top-6 flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[10px] font-semibold text-[#0b0a0f]">
            review_portfolio_upload <span className="opacity-60">· 97 × 100</span>
          </span>
          <div className="relative w-full max-w-md rounded-xl border border-white/10 bg-[#15131c] p-7">
            {[
              "-left-1 -top-1",
              "-right-1 -top-1",
              "-left-1 -bottom-1",
              "-right-1 -bottom-1",
            ].map((pos) => (
              <span
                key={pos}
                className={`absolute size-2 rounded-[2px] border border-white/40 bg-[#0e0d12] ${pos}`}
              />
            ))}
            <ExampleScorecard />
          </div>
        </div>
      </div>
    </div>
  );
}

// Static recreation of the scorecard the tools actually return, embedded
// as a tool-result bubble inside ChatDemo above — no border/padding of its
// own so it sits flush inside the bubble that wraps it.
function ExampleScorecard() {
  return (
    <div>
      <div className="flex items-center gap-6">
        <div className="relative size-24 shrink-0">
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
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold tabular-nums">97</span>
          </div>
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#163726] px-3 py-1 text-xs font-semibold text-[#49c98a]">
            Strong
          </span>
          <p className="mt-2 text-sm text-muted-foreground">
            &ldquo;Your portfolio reads as someone who thinks. Interviewers will go deeper, so sharpen how you talk about the AI parts.&rdquo;
          </p>
        </div>
      </div>
      <div className="mt-6 space-y-2 border-t border-border pt-6">
        {[
          { name: "Building & shipping", pct: 82 },
          { name: "Everything else", pct: 100 },
        ].map((row) => (
          <div key={row.name} className="flex items-center gap-3 text-sm">
            <span className="w-40 shrink-0 text-muted-foreground">{row.name}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-foreground/70"
                style={{ width: `${row.pct}%` }}
              />
            </span>
            <span className="w-16 shrink-0 text-right tabular-nums text-muted-foreground">{row.pct}/100</span>
          </div>
        ))}
      </div>
    </div>
  );
}
