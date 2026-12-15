-- Run once in the Supabase dashboard: Project > SQL Editor > New query >
-- paste this whole file > Run.
--
-- Fixes a chicken-and-egg bug in 0008_google_invite_only.sql: the "Before
-- User Created" hook fires for EVERY new-user creation path, including
-- admin.inviteUserByEmail itself (confirmed against Supabase's own docs,
-- not assumed) — not just the Google OAuth self-signup it was written to
-- close the gap on. The old check (user_quota joined to auth.users.id) can
-- never match during that very invite call, since the auth.users row the
-- join needs doesn't exist yet — so scripts/invite-user.ts was blocking
-- itself with the same "invite-only" error it was supposed to issue.
--
-- Fix: an allow-list keyed by email (not user_id), populated BEFORE the
-- invite call, so the hook has something to check against that doesn't
-- depend on the very row it's deciding whether to create.

create table if not exists public.invited_emails (
  email text primary key,
  invited_at timestamptz not null default now()
);

alter table public.invited_emails enable row level security;
-- Only the service-role backend touches this table (scripts/invite-user.ts,
-- the hook function below) — same reasoning as api_keys/user_quota.

-- Backfill: every email already invited via the old user_quota path stays
-- invited under the new check.
insert into public.invited_emails (email)
select lower(u.email)
from public.user_quota uq
join auth.users u on u.id = uq.user_id
where u.email is not null
on conflict (email) do nothing;

create or replace function public.before_user_created_invite_only(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  signup_email text := event #>> '{user,email}';
  already_invited boolean;
begin
  select exists (
    select 1 from public.invited_emails where email = lower(signup_email)
  ) into already_invited;

  if already_invited then
    return jsonb_build_object();
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'This app is invite-only. Ask for an invite, then try again.'
    )
  );
end;
$$;

revoke execute on function public.before_user_created_invite_only from public, anon, authenticated;
grant execute on function public.before_user_created_invite_only to supabase_auth_admin;
