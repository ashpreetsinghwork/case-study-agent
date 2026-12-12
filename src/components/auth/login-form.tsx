"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { GoogleLogo } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  // Invite-only here too — enforced on the Supabase side by the "before
  // user created" hook (supabase/migrations/0008_google_invite_only.sql),
  // since signInWithOAuth has no shouldCreateUser-style flag of its own.
  async function handleGoogle() {
    setGoogleError(null);
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (oauthError) {
      setGoogleError(oauthError.message || "Could not start Google sign-in.");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        // Invite-only: never silently create a new account from this form.
        shouldCreateUser: false,
      },
    });

    setSending(false);
    if (signInError) {
      // Show Supabase's actual reason (e.g. its rate-limit message) instead
      // of a generic guess — much faster to diagnose when something's off.
      setError(signInError.message || "Could not send a sign-in link. Check the email, or ask for an invite.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <p className="mt-8 text-sm text-foreground">
        Check <strong>{email}</strong> for a sign-in link.
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      <Button type="button" variant="outline" className="w-full" onClick={handleGoogle}>
        <GoogleLogo size={16} weight="bold" />
        Continue with Google
      </Button>
      {googleError && <p className="text-sm text-destructive">{googleError}</p>}

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Sending..." : "Send sign-in link"}
        </Button>
      </form>
    </div>
  );
}
