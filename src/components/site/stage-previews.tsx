// Floating-card mockup images (see scripts/generate-pipeline-light.mjs) —
// replaced the earlier DOM-rendered skeleton-text versions after feedback
// that small real text wasn't readable. Isometric, transparent background,
// composited directly onto whatever panel renders them.
import { BookOpen } from "@phosphor-icons/react/dist/ssr";
import { LightWindow } from "@/components/site/mock-window";

function MockupImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
    </div>
  );
}

export function OrganiserPreview() {
  return (
    <MockupImage
      src="/generated/mockup-organiser.png"
      alt="Three stacked claim cards, each with a claim ID badge and a short pain-point label"
    />
  );
}

export function StrategistPreview() {
  return (
    <MockupImage
      src="/generated/mockup-strategist.png"
      alt="Two option cards side by side, one highlighted and checked as chosen"
    />
  );
}

export function ArchitectPreview() {
  return (
    <MockupImage
      src="/generated/mockup-architect.png"
      alt="A document card titled Case Study with body text lines and three stat chips"
    />
  );
}

export function ReviewerPreview() {
  return (
    <MockupImage
      src="/generated/mockup-reviewer.png"
      alt="Four small scorecard tiles, each with a score out of five and a lens label"
    />
  );
}

// The two previews below are for Offerings (src/components/site/
// offerings.tsx) — same light LightWindow chrome as the rest of the
// (light-mode) homepage.

export function ScorecardPreview() {
  return (
    <LightWindow label="review_portfolio_upload">
      <div className="flex w-full max-w-[220px] flex-col items-center gap-4">
        <div className="relative size-20">
          <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
            <circle cx="40" cy="40" r="35" fill="none" stroke="var(--border)" strokeWidth="6" />
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke="#49c98a"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 35}
              strokeDashoffset={2 * Math.PI * 35 * 0.03}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xl font-semibold tabular-nums text-foreground">
            97
          </div>
        </div>
        <div className="w-full space-y-2">
          {[
            { label: "Building & shipping", pct: 82 },
            { label: "Communication", pct: 100 },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-2 text-[11px]">
              <span className="w-24 shrink-0 truncate text-muted-foreground">{row.label}</span>
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${row.pct}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </LightWindow>
  );
}

// Design Book doesn't exist yet — this card is honest about that instead
// of inventing a feature, same "SOON" convention /mcp uses for
// generate_case_study.
export function DesignBookPreview() {
  return (
    <LightWindow label="design_book">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <BookOpen size={24} weight="light" />
        </span>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          Coming soon
        </span>
      </div>
    </LightWindow>
  );
}
