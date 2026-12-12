import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createApiKey } from "@/lib/api-keys";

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
  const label = typeof body?.label === "string" ? body.label : undefined;

  const key = await createApiKey(user.id, label);
  return NextResponse.json({ key });
}
