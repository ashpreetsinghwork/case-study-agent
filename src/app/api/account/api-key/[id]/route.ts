import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { revokeApiKey } from "@/lib/api-keys";

// Revokes one of the signed-in user's own API keys (never deletes the
// row — it stays in the list with status "revoked", same reasoning as
// api_keys.revoked_at from the start: a history, not a disappearing act).
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  await revokeApiKey(user.id, id);
  return NextResponse.json({ ok: true });
}
