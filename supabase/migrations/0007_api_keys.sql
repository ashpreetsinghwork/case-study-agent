-- Run once in the Supabase dashboard: Project > SQL Editor > New query >
-- paste this whole file > Run. Personal API keys for programmatic access
-- (the MCP server) — distinct from the cookie-session auth the web app
-- uses, since a coding agent calling in has no browser session.

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key_hash text not null unique,
  label text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

alter table public.api_keys enable row level security;

-- Only the service-role backend ever touches this table (key minting in
-- src/app/api/account/api-key/route.ts, lookups in src/lib/api-keys.ts),
-- and the service role bypasses RLS entirely — no policies needed for
-- anon/authenticated, which should never query this table directly.
