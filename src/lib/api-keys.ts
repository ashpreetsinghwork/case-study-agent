import { randomBytes, createHash } from "node:crypto";
import { getDb } from "@/lib/db";

// Prefix makes a leaked key greppable/recognizable; the random part is the
// actual secret. Never store the raw key — only its hash (supabase/migrations/0007_api_keys.sql).
const KEY_PREFIX = "csa_";

export const EXPIRY_DAYS = [1, 7, 30] as const;
export type ExpiryDays = (typeof EXPIRY_DAYS)[number];

function hashKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

// First 12 + last 6 characters, e.g. "csa_f573d71c...dee015c68" — enough
// to recognize a key again in a list, never enough to reconstruct the
// secret (supabase/migrations/0009_api_key_preview.sql).
function previewOf(rawKey: string): string {
  return `${rawKey.slice(0, 12)}...${rawKey.slice(-6)}`;
}

export interface ApiKeySummary {
  id: string;
  label: string | null;
  keyPreview: string | null;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  status: "active" | "revoked" | "expired";
}

// Returned once, at creation time. Callers must show it to the user
// immediately and never log or persist the raw value themselves. Every
// key now gets a mandatory expiry (supabase/migrations/0010_api_key_expiry.sql)
// chosen at creation, rather than living forever.
export async function createApiKey(userId: string, label: string | undefined, expiresInDays: ExpiryDays): Promise<string> {
  const rawKey = `${KEY_PREFIX}${randomBytes(24).toString("hex")}`;
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString();
  const { error } = await getDb().from("api_keys").insert({
    user_id: userId,
    key_hash: hashKey(rawKey),
    key_preview: previewOf(rawKey),
    label: label ?? null,
    expires_at: expiresAt,
  });
  if (error) throw new Error("Could not create API key");
  return rawKey;
}

function statusOf(row: { revoked_at: string | null; expires_at: string | null }): ApiKeySummary["status"] {
  if (row.revoked_at) return "revoked";
  if (row.expires_at && new Date(row.expires_at) <= new Date()) return "expired";
  return "active";
}

// The signed-in user's own keys, for the /account/api-keys table — never
// the raw key or its hash, only what's safe to display. Includes revoked
// and expired keys (shown with their own badge rather than removed) so the
// table is a real history, not just the currently-usable set.
export async function listApiKeys(userId: string): Promise<ApiKeySummary[]> {
  const { data, error } = await getDb()
    .from("api_keys")
    .select("id, label, key_preview, created_at, last_used_at, expires_at, revoked_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    label: row.label,
    keyPreview: row.key_preview,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
    expiresAt: row.expires_at,
    status: statusOf(row),
  }));
}

// Revokes a key so it can no longer authenticate (resolveApiKey already
// filters on revoked_at being null) — scoped to the caller's own user_id so
// one user can never revoke another's key via a guessed id.
export async function revokeApiKey(userId: string, keyId: string): Promise<void> {
  const { error } = await getDb()
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", keyId)
    .eq("user_id", userId);
  if (error) throw new Error("Could not revoke that key");
}

// Resolves a raw bearer token to the owning user_id, or null if it's
// missing, malformed, unknown, revoked, or expired. Used by the MCP
// route's verifyToken — never trust a token this doesn't resolve.
export async function resolveApiKey(rawKey: string): Promise<string | null> {
  if (!rawKey.startsWith(KEY_PREFIX)) return null;

  const db = getDb();
  const keyHash = hashKey(rawKey);
  const { data, error } = await db
    .from("api_keys")
    .select("user_id, expires_at")
    .eq("key_hash", keyHash)
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !data) return null;
  if (data.expires_at && new Date(data.expires_at) <= new Date()) return null;

  // Best-effort, fire-and-forget — a missed last_used_at update should
  // never fail or slow down the actual tool call.
  void db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("key_hash", keyHash);

  return data.user_id;
}
