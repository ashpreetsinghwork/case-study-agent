-- Run once in the Supabase dashboard: Project > SQL Editor > New query >
-- paste this whole file > Run. Then wire it up: Authentication > Hooks >
-- "Before User Created" > Postgres function > public.before_user_created_invite_only.
--
-- scripts/invite-user.ts is the only way a user is meant to exist: it
-- pre-creates the auth.users row via admin.inviteUserByEmail, which is why
-- shouldCreateUser: false works for the magic-link flow (Supabase only
-- lets existing users through). Google OAuth has no such flag — by
-- default it auto-provisions a brand-new user for any Google account. This
-- hook closes that gap: it fires before a new auth user is inserted and
-- rejects anyone whose email isn't already an invited user_quota row.
--
-- An already-invited user signing in with Google for the first time is
-- NOT a new user from auth's point of view — Supabase links the Google
-- identity to their existing row by matching verified email, so this hook
-- never fires for them. It only fires for genuinely new emails.
--
-- IMPORTANT: verify this function's exact input/output shape against what
-- the dashboard's "Before User Created" hook setup screen shows you —
-- Supabase's hook payload contracts occasionally change, and this is
-- written from the documented pattern other Postgres auth hooks follow,
-- not a live-tested payload capture.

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
    select 1
    from public.user_quota uq
    join auth.users u on u.id = uq.user_id
    where lower(u.email) = lower(signup_email)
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
