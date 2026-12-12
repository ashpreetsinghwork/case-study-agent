import { randomBytes, createHash } from "node:crypto";
import { getDb } from "@/lib/db";

// Prefix makes a leaked key greppable/recognizable; the random part is the
// actual secret. Never store the raw key — only its hash (supabase/migrations/0007_api_keys.sql).
const KEY_PREFIX = "csa_";

function hashKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

// Returned once, at creation time. Callers must show it to the user
// immediately and never log or persist the raw value themselves.
export async function createApiKey(userId: string, label?: string): Promise<string> {
  const rawKey = `${KEY_PREFIX}${randomBytes(24).toString("hex")}`;
  const { error } = await getDb()
    .from("api_keys")
    .insert({ user_id: userId, key_hash: hashKey(rawKey), label: label ?? null });
  if (error) throw new Error("Could not create API key");
  return rawKey;
}

// Resolves a raw bearer token to the owning user_id, or null if it's
// missing, malformed, unknown, or revoked. Used by the MCP route's
// verifyToken — never trust a token this doesn't resolve.
export async function resolveApiKey(rawKey: string): Promise<string | null> {
  if (!rawKey.startsWith(KEY_PREFIX)) return null;

  const db = getDb();
  const keyHash = hashKey(rawKey);
  const { data, error } = await db
    .from("api_keys")
    .select("user_id")
    .eq("key_hash", keyHash)
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !data) return null;

  // Best-effort, fire-and-forget — a missed last_used_at update should
  // never fail or slow down the actual tool call.
  void db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("key_hash", keyHash);

  return data.user_id;
}
