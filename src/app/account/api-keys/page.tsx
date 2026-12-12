import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Nav } from "@/components/site/nav";
import { createClient } from "@/lib/supabase/server";
import { listApiKeys } from "@/lib/api-keys";
import { getUserQuota } from "@/lib/quota";
import { ApiKeysTable } from "@/components/account/api-keys-table";

export const metadata: Metadata = { title: "API keys" };

export default async function ApiKeysPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Proxy already guarantees a session here — this is just a type-narrowing
  // belt-and-suspenders, not the real gate.
  if (!user) redirect("/login?next=/account/api-keys");

  const [keys, quota] = await Promise.all([listApiKeys(user.id), getUserQuota(supabase, user.id)]);

  const usageLimit = quota
    ? quota.maxAttempts === null
      ? "Unlimited"
      : `${quota.usedAttempts} of ${quota.maxAttempts} used`
    : "N/A";

  return (
    <div id="api-keys-dark-root" className="dark">
      <div className="min-h-dvh bg-background text-foreground">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h1 className="text-2xl font-semibold text-foreground">API keys</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            For connecting the MCP server to Claude, Cursor, or any other agent.
          </p>

          <div className="mt-8">
            <ApiKeysTable initialKeys={keys} usageLimit={usageLimit} />
          </div>
        </main>
      </div>
    </div>
  );
}
