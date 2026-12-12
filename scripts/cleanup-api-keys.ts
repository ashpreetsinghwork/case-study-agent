// One-off: revoke every API key for a given user except the oldest one.
// Run: npx tsx --env-file=.env scripts/cleanup-api-keys.ts <email>
import { getDb } from "../src/lib/db";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npx tsx --env-file=.env scripts/cleanup-api-keys.ts <email>");
    process.exit(1);
  }

  const db = getDb();

  const { data: userList, error: usersError } = await db.auth.admin.listUsers();
  if (usersError) {
    console.error("Could not fetch users:", usersError.message);
    process.exit(1);
  }

  const user = userList.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) {
    console.error(`No user found with email ${email}`);
    process.exit(1);
  }

  const { data: keys, error: keysError } = await db
    .from("api_keys")
    .select("id, label, created_at, revoked_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (keysError || !keys) {
    console.error("Could not fetch keys:", keysError?.message);
    process.exit(1);
  }

  if (keys.length === 0) {
    console.log("No keys found for this user.");
    return;
  }

  const [keep, ...rest] = keys;
  console.log(`Keeping: ${keep.label ?? "(unnamed)"} (created ${keep.created_at})`);

  const toRevoke = rest.filter((k) => !k.revoked_at);
  if (toRevoke.length === 0) {
    console.log("Nothing else to revoke — all other keys are already revoked.");
    return;
  }

  console.log(`Revoking ${toRevoke.length} key(s):`);
  toRevoke.forEach((k) => console.log(`  - ${k.label ?? "(unnamed)"} (created ${k.created_at})`));

  const { error: updateError } = await db
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .in(
      "id",
      toRevoke.map((k) => k.id)
    );

  if (updateError) {
    console.error("Could not revoke keys:", updateError.message);
    process.exit(1);
  }
  console.log("Done.");
}

main();
