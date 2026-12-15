// Invites a user (invite-only signup: this is the only way a new user is
// ever created) and sets their initial quota.
// Run: npx tsx --env-file=.env scripts/invite-user.ts <email> [maxAttempts]
import { getDb } from "../src/lib/db";

const email = process.argv[2];
const maxAttempts = Number(process.argv[3] ?? 3);

if (!email) {
  console.error("Usage: invite-user.ts <email> [maxAttempts=3]");
  process.exit(1);
}

async function main() {
  const db = getDb();

  // Must happen BEFORE inviteUserByEmail: the "Before User Created" hook
  // (supabase/migrations/0011_invited_emails_allowlist.sql) fires for this
  // very call too, not just a later Google sign-in, so the allow-list row
  // has to already exist by the time Supabase checks it — the hook has
  // nothing to join against the auth.users row this call is about to create.
  const { error: allowlistError } = await db
    .from("invited_emails")
    .upsert({ email: email.toLowerCase() });
  if (allowlistError) {
    console.error(`Could not add ${email} to the invite allow-list:`, allowlistError.message);
    process.exit(1);
  }

  const { data, error } = await db.auth.admin.inviteUserByEmail(email);
  if (error || !data.user) {
    console.error(`Could not invite ${email}:`, error?.message);
    process.exit(1);
  }

  const { error: quotaError } = await db
    .from("user_quota")
    .upsert({ user_id: data.user.id, max_attempts: maxAttempts, used_attempts: 0 });
  if (quotaError) {
    console.error(`Invited ${email}, but could not set quota:`, quotaError.message);
    process.exit(1);
  }

  console.log(`Invited ${email} with ${maxAttempts} case study attempts. Invite email sent.`);
}

main();
