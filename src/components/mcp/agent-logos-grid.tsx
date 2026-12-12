"use client";

import { useState } from "react";
import { AGENT_LOGOS, type ClientId } from "@/components/mcp/agent-logos";
import { SETUP_STEPS } from "@/components/mcp/setup-steps";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

export function AgentLogosGrid() {
  const [active, setActive] = useState<ClientId | null>(null);
  const activeLogo = AGENT_LOGOS.find((logo) => logo.id === active);

  // The sheet portals by default to document.body, outside this page's
  // ".dark" wrapper, which would make it render in light-mode tokens on a
  // dark page. Portaling into that wrapper directly instead keeps it dark —
  // looked up on click (a real event, not an effect) since it's only ever
  // needed once a logo is actually clicked.
  const [darkRoot, setDarkRoot] = useState<HTMLElement | null>(null);

  return (
    <>
      <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-start justify-center gap-x-10 gap-y-8">
        {AGENT_LOGOS.map(({ id, icon, label, color }) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              setActive(id);
              setDarkRoot(document.getElementById("mcp-dark-root"));
            }}
            className="flex flex-col items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/15">
              <svg viewBox="0 0 24 24" className="size-7" fill={`#${color}`}>
                <path d={icon.path} />
              </svg>
            </span>
            <span className="text-sm text-white/60">{label}</span>
          </button>
        ))}
      </div>

      <Sheet open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <SheetContent container={darkRoot ?? undefined}>
          <SheetHeader>
            <SheetTitle>Connect {activeLogo?.label}</SheetTitle>
            <SheetDescription>Step by step, using the token you generate below.</SheetDescription>
          </SheetHeader>
          <ol className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6">
            {active &&
              SETUP_STEPS[active].map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {i + 1}
                  </span>
                  <span className="text-pretty text-foreground">{step}</span>
                </li>
              ))}
          </ol>
        </SheetContent>
      </Sheet>
    </>
  );
}
