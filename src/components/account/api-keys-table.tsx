"use client";

import { useState } from "react";
import { Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TokenReveal } from "@/components/mcp/token-reveal";
import type { ApiKeySummary } from "@/lib/api-keys";

function formatDate(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function StatusBadge({ status }: { status: ApiKeySummary["status"] }) {
  if (status === "revoked") {
    return (
      <span className="rounded-full bg-[#3a1515] px-2 py-0.5 text-xs font-medium text-[#e8605a]">Revoked</span>
    );
  }
  return (
    <span className="rounded-full bg-[#163726] px-2 py-0.5 text-xs font-medium text-[#49c98a]">Active</span>
  );
}

export function ApiKeysTable({
  initialKeys,
  usageLimit,
}: {
  initialKeys: ApiKeySummary[];
  usageLimit: string;
}) {
  const [keys, setKeys] = useState(initialKeys);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealToken, setRevealToken] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  // The dialog portals by default to document.body, outside this page's
  // ".dark" wrapper, which would render it in light-mode tokens on a dark
  // page. Looked up on click (a real event, not an effect) since it's only
  // ever needed once the create flow actually opens the dialog.
  const [darkRoot, setDarkRoot] = useState<HTMLElement | null>(null);

  async function refreshKeys() {
    const res = await fetch("/api/account/api-key");
    if (!res.ok) return;
    const data = await res.json();
    setKeys(data.keys ?? []);
  }

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/account/api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "Generated from account page" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not create a key.");
      setDarkRoot(document.getElementById("api-keys-dark-root"));
      setRevealToken(data.key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a key.");
    } finally {
      setCreating(false);
    }
  }

  // The raw key only ever lives in this one piece of state, for exactly as
  // long as the dialog is open — closing it (onOpenChange(false)) drops it
  // and re-fetches the list, so the table only ever shows the masked
  // preview the server stored, never the real value again.
  function handleDialogChange(open: boolean) {
    if (!open) {
      setRevealToken(null);
      void refreshKeys();
    }
  }

  async function handleRevoke(key: ApiKeySummary) {
    const label = key.label ?? "this key";
    if (!window.confirm(`Revoke ${label}? Anything still using it will stop working immediately.`)) return;

    setRevokingId(key.id);
    setError(null);
    try {
      const res = await fetch(`/api/account/api-key/${key.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Could not revoke that key.");
      }
      setKeys((prev) => prev.map((k) => (k.id === key.id ? { ...k, status: "revoked" } : k)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not revoke that key.");
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="text-sm text-muted-foreground">Usage limit: {usageLimit}</span>
        <Button onClick={handleCreate} disabled={creating}>
          {creating ? "Creating..." : "Create new key"}
        </Button>
      </div>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
          <Warning size={14} /> {error}
        </p>
      )}

      {keys.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">You don&apos;t have any API keys yet.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Last used</th>
                <th className="px-4 py-3 font-medium">Usage limit</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{key.label ?? "Unnamed key"}</td>
                  <td className="px-4 py-3 font-mono text-xs tracking-widest text-muted-foreground">
                    {key.keyPreview ?? "••••••••••••"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={key.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(key.createdAt)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(key.lastUsedAt)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{usageLimit}</td>
                  <td className="px-4 py-3 text-right">
                    {key.status === "active" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevoke(key)}
                        disabled={revokingId === key.id}
                      >
                        {revokingId === key.id ? "Revoking..." : "Revoke"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!revealToken} onOpenChange={handleDialogChange}>
        <DialogContent container={darkRoot ?? undefined}>
          <DialogHeader>
            <DialogTitle>Your new API key</DialogTitle>
            <DialogDescription>Connect it to Claude, Cursor, or any other agent below.</DialogDescription>
          </DialogHeader>
          {revealToken && <TokenReveal token={revealToken} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
