"use client";

import { useState, type FormEvent } from "react";
import { Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TokenReveal } from "@/components/mcp/token-reveal";
import { EXPIRY_DAYS, type ExpiryDays, type ApiKeySummary } from "@/lib/api-keys";

function formatDate(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function StatusBadge({ status }: { status: ApiKeySummary["status"] }) {
  if (status === "active") {
    return (
      <span className="rounded-full bg-[#163726] px-2 py-0.5 text-xs font-medium text-[#49c98a]">Active</span>
    );
  }
  const label = status === "expired" ? "Expired" : "Revoked";
  return <span className="rounded-full bg-[#3a1515] px-2 py-0.5 text-xs font-medium text-[#e8605a]">{label}</span>;
}

// Open → "form" (name + expiry, nothing created yet) → "reveal" (the real
// key, shown once) → closed (re-fetches the list so the table only ever
// shows the masked preview the server stored).
type DialogStep = "closed" | "form" | "reveal";

export function ApiKeysTable({
  initialKeys,
  usageLimit,
}: {
  initialKeys: ApiKeySummary[];
  usageLimit: string;
}) {
  const [keys, setKeys] = useState(initialKeys);
  const [step, setStep] = useState<DialogStep>("closed");
  const [name, setName] = useState("");
  const [expiryDays, setExpiryDays] = useState<ExpiryDays>(30);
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

  function openCreateForm() {
    setName("");
    setExpiryDays(30);
    setError(null);
    setDarkRoot(document.getElementById("api-keys-dark-root"));
    setStep("form");
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/account/api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: name.trim() || undefined, expiresInDays: expiryDays }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not create a key.");
      setRevealToken(data.key);
      setStep("reveal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a key.");
    } finally {
      setCreating(false);
    }
  }

  function handleDialogChange(open: boolean) {
    if (!open) {
      const wasRevealing = step === "reveal";
      setStep("closed");
      setRevealToken(null);
      if (wasRevealing) void refreshKeys();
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
        <Button onClick={openCreateForm}>Create new key</Button>
      </div>
      {error && step === "closed" && (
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
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 font-medium">Last used</th>
                <th className="px-4 py-3 font-medium">Usage limit</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{key.label ?? "Unnamed key"}</td>
                  {/* Always masked, never the stored preview — key.keyPreview
                      exists only so a future "reveal briefly" affordance is
                      possible, not to be shown by default in this table. */}
                  <td className="px-4 py-3 font-mono text-xs tracking-widest text-muted-foreground">
                    ••••••••••••
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={key.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(key.createdAt)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(key.expiresAt)}</td>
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

      <Dialog open={step !== "closed"} onOpenChange={handleDialogChange}>
        <DialogContent container={darkRoot ?? undefined}>
          {step === "form" ? (
            <>
              <DialogHeader>
                <DialogTitle>Create an API key</DialogTitle>
                <DialogDescription>Name it so you remember what it&apos;s for, and pick how long it lasts.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-5">
                <div>
                  <Label htmlFor="key-name">Name</Label>
                  <Input
                    id="key-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Claude Code on my laptop"
                    className="mt-1.5"
                    autoFocus
                  />
                </div>
                <div>
                  <Label>Expires in</Label>
                  <div className="mt-1.5 flex gap-2">
                    {EXPIRY_DAYS.map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setExpiryDays(days)}
                        className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                          expiryDays === days
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {days} day{days === 1 ? "" : "s"}
                      </button>
                    ))}
                  </div>
                </div>
                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-destructive">
                    <Warning size={14} /> {error}
                  </p>
                )}
                <Button type="submit" disabled={creating} className="w-full">
                  {creating ? "Creating..." : "Create key"}
                </Button>
              </form>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Your new API key</DialogTitle>
                <DialogDescription>Connect it to Claude, Cursor, or any other agent below.</DialogDescription>
              </DialogHeader>
              {revealToken && <TokenReveal token={revealToken} />}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
