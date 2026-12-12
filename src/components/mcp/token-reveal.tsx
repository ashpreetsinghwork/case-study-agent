"use client";

import { useState } from "react";
import { Check, Copy, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { MCP_URL } from "@/lib/mcp-url";

type ClientId = "claude-code" | "cursor" | "claude-desktop";

const CLIENTS: { id: ClientId; label: string }[] = [
  { id: "claude-code", label: "Claude Code" },
  { id: "cursor", label: "Cursor" },
  { id: "claude-desktop", label: "Claude Desktop" },
];

function configSnippet(client: ClientId, token: string) {
  const placeholderOrToken = token || "YOUR_TOKEN";
  if (client === "claude-desktop") {
    // Claude's connector dialog defaults "Sign-in method" to OAuth, which
    // hides the header fields entirely — this is the one piece that trips
    // people up, so it's spelled out here rather than assumed.
    return `Settings -> Connectors -> Add custom connector

URL: ${MCP_URL}

Sign-in method: change this from OAuth to "API key"
  (this swaps in the header fields below)

Header name: authorization
Header value: pick "Bearer" from the scheme selector,
  then paste just your token after it
  (Claude adds the word "Bearer" for you here, don't type it)`;
  }
  const file = client === "cursor" ? "~/.cursor/mcp.json" : "~/.claude.json (mcpServers)";
  return `// ${file}
"portfolio-review": {
  "type": "http",
  "url": "${MCP_URL}",
  "headers": {
    "Authorization": "Bearer ${placeholderOrToken}"
  }
}`;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="shrink-0 border-border bg-transparent text-foreground hover:bg-accent"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

// The "here's your token, copy it now" + per-client setup snippet — used
// both inline on /mcp (ConnectPanel) and in the one-time reveal dialog on
// /account/api-keys, so the two flows can't show different (or
// differently wrong) instructions.
export function TokenReveal({ token }: { token: string }) {
  const [activeClient, setActiveClient] = useState<ClientId>("claude-code");

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
        <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
          <Warning size={14} /> Copy your API key and store it safely, it will not be shown again
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5">
        <code className="flex-1 overflow-x-auto font-mono text-sm text-foreground">{token}</code>
        <CopyButton text={token} />
      </div>

      <div>
        <div className="flex gap-1 border-b border-border">
          {CLIENTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveClient(c.id)}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                activeClient === c.id
                  ? "border-b-2 border-foreground text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-3">
          <pre className="flex-1 overflow-x-auto font-mono text-xs leading-relaxed text-foreground">
            {configSnippet(activeClient, token)}
          </pre>
          <CopyButton text={configSnippet(activeClient, token)} />
        </div>
      </div>
    </div>
  );
}
