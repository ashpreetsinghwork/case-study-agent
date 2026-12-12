import type { ReactNode } from "react";

// The one dark window-chrome mockup style (traffic lights + title bar)
// used everywhere a "here's the product" preview is needed — /mcp's
// ChecklistMockup/ThemeBarsMockup/ProductDemo, and this site's Capabilities
// and Offerings sections. Keeping it in one place is what keeps them
// actually identical instead of drifting apart.
export function MockWindow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e0d12]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-xs text-white/40">{label}</span>
      </div>
      <div className="flex h-[calc(100%-2.75rem)] items-center justify-center p-6">{children}</div>
    </div>
  );
}

// Same window-chrome idea as MockWindow, but light — for previews that sit
// directly on the (light) homepage instead of inside a dark hero.
export function LightWindow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="flex h-[calc(100%-2.75rem)] items-center justify-center p-6">{children}</div>
    </div>
  );
}
