import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createApiKey, listApiKeys, EXPIRY_DAYS, type ExpiryDays } from "@/lib/api-keys";

// Mints a new personal API key for the signed-in user, for connecting the
// MCP server (src/app/api/mcp/route.ts) to a coding agent. Shown once in
// the response — the raw value is never stored or retrievable again, only
// its hash (supabase/migrations/0007_api_keys.sql).
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const label = typeof body?.label === "string" && body.label.trim() ? body.label.trim() : undefined;
  const expiresInDays = EXPIRY_DAYS.includes(body?.expiresInDays) ? (body.expiresInDays as ExpiryDays) : 30;

  const key = await createApiKey(user.id, label, expiresInDays);
  return NextResponse.json({ key });
}

// Lists the signed-in user's own keys for the /account/api-keys table —
// previews only (supabase/migrations/0009_api_key_preview.sql), never a
// raw key or its hash.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const keys = await listApiKeys(user.id);
  return NextResponse.json({ keys });
}
