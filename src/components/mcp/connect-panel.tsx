"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const MCP_URL = process.env.NEXT_PUBLIC_APP_URL
  ? `${process.env.NEXT_PUBLIC_APP_URL}/api/mcp`
  : "https://your-domain.example/api/mcp";

type ClientId = "claude-code" | "cursor" | "claude-desktop";

const CLIENTS: { id: ClientId; label: string }[] = [
  { id: "claude-code", label: "Claude Code" },
  { id: "cursor", label: "Cursor" },
  { id: "claude-desktop", label: "Claude Desktop" },
];

function configSnippet(client: ClientId, token: string) {
  const placeholderOrToken = token || "YOUR_TOKEN";
  if (client === "claude-desktop") {
    return `Settings → Connectors → Add custom connector

URL:   ${MCP_URL}
Header: Authorization: Bearer ${placeholderOrToken}`;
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

export function ConnectPanel({ initialEmail }: { initialEmail: string | null }) {
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState<string | null>(null);
  const [minting, setMinting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeClient, setActiveClient] = useState<ClientId>("claude-code");

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleGenerate() {
    setMinting(true);
    setError(null);
    try {
      const res = await fetch("/api/account/api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "Generated from /mcp" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not create a token.");
      setToken(data.key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a token.");
    } finally {
      setMinting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      {!email ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/55">Sign in once — the same token works everywhere.</p>
          <Button asChild className="h-11 px-6">
            <Link href="/login?next=/mcp">Sign in</Link>
          </Button>
        </div>
      ) : !token ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/55">Signed in as {email}</p>
          <Button onClick={handleGenerate} disabled={minting} className="h-11 px-6">
            {minting ? "Generating…" : "Generate API key"}
          </Button>
          {error && (
            <p className="flex items-center gap-1.5 text-sm text-destructive">
              <Warning size={14} /> {error}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
            <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
              <Warning size={14} /> Copy this now — it won&apos;t be shown again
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
      )}
    </div>
  );
}
