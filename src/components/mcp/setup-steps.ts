import { MCP_URL } from "@/lib/mcp-url";
import type { ClientId } from "@/components/mcp/agent-logos";

// Verified against each client's own current docs (Dec 2026) rather than
// guessed — field names (httpUrl vs serverUrl vs headers) differ slightly
// per client even though the underlying protocol is the same.
export const SETUP_STEPS: Record<ClientId, string[]> = {
  claude: [
    "Open Claude (claude.ai or the desktop app) and go to Settings, then Connectors.",
    "Click \"Add custom connector\".",
    `Paste the URL: ${MCP_URL}`,
    "Change \"Sign-in method\" from OAuth to \"API key\". This swaps in a header name and value field in place of the OAuth client fields.",
    "Set the header name to authorization. Pick Bearer from the value field's scheme selector, then paste just your token after it (not the full \"Bearer ...\" string yourself).",
    "Save, then ask Claude to review or score a portfolio.",
  ],
  "claude-code": [
    "Open ~/.claude.json in your editor (create it if it doesn't exist).",
    "Add an entry under \"mcpServers\" named \"portfolio-review\", with \"type\": \"http\", \"url\" set to this server's URL, and a \"headers\" object containing Authorization: Bearer, followed by your token.",
    `Server URL: ${MCP_URL}`,
    "Save, then restart Claude Code (or run /mcp to reconnect).",
  ],
  cursor: [
    "Open ~/.cursor/mcp.json (create it if it doesn't exist).",
    "Add the same kind of entry under \"mcpServers\": a \"portfolio-review\" server with \"type\": \"http\", this server's URL, and an Authorization header carrying your token.",
    `Server URL: ${MCP_URL}`,
    "Save. Cursor picks up the new server automatically.",
  ],
  gemini: [
    "Open ~/.gemini/settings.json, or run gemini mcp add portfolio-review, followed by the server URL below.",
    `Server URL: ${MCP_URL}`,
    "Under \"mcpServers\", the entry needs an \"httpUrl\" field (not \"url\") set to that address, plus a \"headers\" object with Authorization: Bearer, followed by your token.",
    "Run /mcp in a Gemini CLI session to confirm it connected.",
  ],
  windsurf: [
    "In Windsurf, open Manage MCP Servers, then \"View raw config\" (this edits ~/.codeium/windsurf/mcp_config.json directly).",
    "Add an entry with a \"serverUrl\" field (not \"url\") set to the address below, plus a headers object with Authorization: Bearer, followed by your token.",
    `Server URL: ${MCP_URL}`,
    "Restart Windsurf to pick up the change.",
  ],
  replit: [
    "In your Repl, open Manage integrations, then Add custom, then Add MCP server.",
    `Paste the server URL: ${MCP_URL}`,
    "Open Advanced settings and add a header: Authorization, value Bearer, followed by your token.",
    "Click Test and save, then ask Replit Agent to review or score a portfolio.",
  ],
  perplexity: [
    "In Perplexity (including Comet), open Connectors, then Add custom, then Add MCP connector, then Remote.",
    `Enter the server URL: ${MCP_URL}`,
    "Set authentication to API key or custom header, and add Authorization: Bearer, followed by your token.",
    "Save, then enable the connector from its card.",
  ],
};
