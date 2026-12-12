import { siClaude, siClaudecode, siCursor, siGooglegemini, siWindsurf, siReplit, siPerplexity } from "simple-icons";

// Real MCP clients this server actually works with — shared between the
// hero's hover popover and the Connect section's "works with" grid so the
// list can't drift between the two.
export const AGENT_LOGOS = [
  { icon: siClaude, label: "Claude" },
  { icon: siClaudecode, label: "Claude Code" },
  { icon: siCursor, label: "Cursor" },
  { icon: siGooglegemini, label: "Gemini" },
  { icon: siWindsurf, label: "Windsurf" },
  { icon: siReplit, label: "Replit" },
  { icon: siPerplexity, label: "Perplexity" },
];
