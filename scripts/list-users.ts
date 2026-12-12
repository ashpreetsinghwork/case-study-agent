// Lists all users, their emails, and their quota usage.
// Run: npx tsx --env-file=.env scripts/list-users.ts
import { getDb } from "../src/lib/db";

async function main() {
  const db = getDb();

  const { data: userList, error: usersError } = await db.auth.admin.listUsers();
  if (usersError) {
    console.error("Could not fetch users:", usersError.message);
    process.exit(1);
  }

  const { data: quotas, error: quotaError } = await db
    .from("user_quota")
    .select("user_id, max_attempts, used_attempts");

  if (quotaError) {
    console.error("Could not fetch quotas:", quotaError.message);
    process.exit(1);
  }

  const quotaMap = new Map(quotas?.map((q) => [q.user_id, q]) ?? []);

  const results = userList.users.map((u) => {
    const q = quotaMap.get(u.id);
    const max = q?.max_attempts === null ? "unlimited" : (q?.max_attempts ?? "none");
    const used = q?.used_attempts ?? 0;
    return {
      Email: u.email ?? "(no email)",
      "Used / Max": `${used} / ${max}`,
      Status: u.confirmed_at ? "Confirmed" : "Invited",
      "User ID": u.id,
      "Last Sign In": u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : "Never",
    };
  });

  if (results.length === 0) {
    console.log("No users found.");
    return;
  }

  console.table(results);
}

main();
