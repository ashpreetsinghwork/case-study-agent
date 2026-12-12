-- Run once in the Supabase dashboard: Project > SQL Editor > New query >
-- paste this whole file > Run.
--
-- Every key created from here on gets a mandatory expiry (1, 7, or 30
-- days, chosen at creation — src/components/account/create-key-dialog.tsx)
-- instead of living forever. Nullable so existing keys (created before
-- this column existed) keep working with no expiry until revoked by hand.

alter table public.api_keys add column if not exists expires_at timestamptz;
