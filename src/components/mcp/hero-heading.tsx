"use client";

import { useState } from "react";
import RotatingText from "@/components/mcp/reactbits/RotatingText";
import { AGENT_LOGOS } from "@/components/mcp/agent-logos";

// What the portfolio-review MCP actually is, restated as one shuffling
// word instead of three separate nouns.
const ROTATING = ["reviewer", "scorer", "critic", "coach"];

// A short preview on hover — the full list lives in the Connect section.
const AGENTS = AGENT_LOGOS.slice(0, 6);

const HEADING_SIZE = "text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl";

export function HeroHeading() {
  const [hovering, setHovering] = useState(false);
  const fade = `transition-opacity duration-300 ${hovering ? "opacity-30" : "opacity-100"}`;

  return (
    <div className="mx-auto max-w-3xl text-center text-white">
      {/* Two explicit rows (not one wrapped sentence) so the animated
          rotating-word block aligns by flex cross-axis instead of fighting
          inline-baseline layout with plain text. */}
      <div className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 ${HEADING_SIZE} ${fade}`}>
        <span>The portfolio</span>
        <RotatingText
          texts={ROTATING}
          effect="slide"
          direction="up"
          highlight
          highlightColor="#7c85e8"
          staggerFrom="last"
          staggerDuration={0.02}
          splitLevelClassName="overflow-hidden pb-0.5"
          rotationInterval={2200}
          style={{ display: "inline-flex" }}
        />
      </div>

      <div className={`mt-1 flex flex-wrap items-center justify-center gap-x-3 ${HEADING_SIZE}`}>
        <span className={fade}>for your</span>
        <span
          className="relative inline-block cursor-default underline decoration-white/30 underline-offset-4"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          agent.
          <span
            role="tooltip"
            className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#141318] px-3 py-2 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] transition-[opacity,transform] duration-300 ease-out ${
              hovering ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            {AGENTS.map(({ icon, label, color }, i) => (
              <span
                key={label}
                className="flex size-7 items-center justify-center rounded-full bg-white/10 transition-[opacity,transform] duration-200 ease-out"
                style={{
                  transitionDelay: hovering ? `${150 + i * 60}ms` : "0ms",
                  opacity: hovering ? 1 : 0,
                  transform: hovering ? "scale(1)" : "scale(0.5)",
                }}
                title={label}
              >
                <svg viewBox="0 0 24 24" className="size-4" fill={`#${color}`}>
                  <path d={icon.path} />
                </svg>
              </span>
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}
