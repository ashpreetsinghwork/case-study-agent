-- Run once in the Supabase dashboard: Project > SQL Editor > New query >
-- paste this whole file > Run.
--
-- api_keys only ever stored a hash of the raw key (0007_api_keys.sql), by
-- design — but that means there was nothing recognizable left to show in
-- a "my API keys" list after the one-time reveal closes. This adds a
-- short, non-secret preview computed at creation time (first 12 + last 6
-- characters of the raw key, e.g. "csa_f573d71c...dee015c68") purely for
-- display in that list — never anything an attacker could use to
-- authenticate, since the random middle section (the actual secret) is
-- never stored.

alter table public.api_keys add column if not exists key_preview text;
