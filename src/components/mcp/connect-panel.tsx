"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

// Generating and revealing a key now happens on its own page
// (/account/api-keys, where it's shown once in a dialog then masked in a
// table) rather than inline here — this panel's only job is routing a
// visitor to the right next step: sign in, or go generate one.
export function ConnectPanel({ initialEmail }: { initialEmail: string | null }) {
  const [email, setEmail] = useState(initialEmail);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="mx-auto w-full max-w-2xl">
      {!email ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/55">Sign in once. The same token works everywhere.</p>
          <Button asChild className="h-11 px-6">
            <Link href="/login?next=/mcp">Sign in</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/55">Signed in as {email}</p>
          <Button asChild className="h-11 px-6">
            <Link href="/account/api-keys">Generate API key</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
