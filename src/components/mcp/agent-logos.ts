import { siClaude, siClaudecode, siCursor, siGooglegemini, siWindsurf, siReplit, siPerplexity } from "simple-icons";

export type ClientId = "claude" | "claude-code" | "cursor" | "gemini" | "windsurf" | "replit" | "perplexity";

// Real MCP clients this server actually works with — shared between the
// hero's hover popover, the Connect section's "works with" grid, and the
// setup sidebar's per-client steps, so the list can't drift between them.
//
// `color` is what actually renders, separate from the icon's own `.hex` —
// simple-icons has no dark-mode variant, and Cursor's and Windsurf's real
// brand colors are themselves near-black (#000000 and #0B100F), which
// vanish against the dark circle badges both grids use. Overridden to
// white for just those two; everyone else keeps their real brand color.
export const AGENT_LOGOS: { id: ClientId; icon: typeof siClaude; label: string; color: string }[] = [
  { id: "claude", icon: siClaude, label: "Claude", color: siClaude.hex },
  { id: "claude-code", icon: siClaudecode, label: "Claude Code", color: siClaudecode.hex },
  { id: "cursor", icon: siCursor, label: "Cursor", color: "ffffff" },
  { id: "gemini", icon: siGooglegemini, label: "Gemini", color: siGooglegemini.hex },
  { id: "windsurf", icon: siWindsurf, label: "Windsurf", color: "ffffff" },
  { id: "replit", icon: siReplit, label: "Replit", color: siReplit.hex },
  { id: "perplexity", icon: siPerplexity, label: "Perplexity", color: siPerplexity.hex },
];
