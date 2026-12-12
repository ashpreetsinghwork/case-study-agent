// Lists all scorecard submissions, matching logged-in users, uploaded resumes/portfolios, and scores.
// Run: npx tsx --env-file=.env scripts/list-scorecard-submissions.ts
import { getDb } from "../src/lib/db";

async function main() {
  const db = getDb();

  const { data: submissions, error: subError } = await db
    .from("scorecard_submissions")
    .select("id, created_at, session_id, user_id, total, percent, band, summary, upload_id, joined_community")
    .order("created_at", { ascending: false });

  if (subError) {
    console.error("Could not fetch submissions:", subError.message);
    process.exit(1);
  }

  if (!submissions || submissions.length === 0) {
    console.log("No scorecard submissions found.");
    return;
  }

  // Fetch users for resolving user_id -> email
  const { data: userList } = await db.auth.admin.listUsers();
  const userMap = new Map(userList?.users.map((u) => [u.id, u.email ?? ""]) ?? []);

  // For submissions with an upload_id, check for uploaded resume/portfolio files
  const rows = await Promise.all(
    submissions.map(async (s) => {
      let uploadedFiles = "None (manual quiz)";
      if (s.upload_id) {
        const { data: files } = await db.storage
          .from("case-study-projects")
          .list(`scorecard/${s.upload_id}`);
        if (files && files.length > 0) {
          uploadedFiles = files.map((f) => f.name).join(", ");
        }
      }

      const email = s.user_id ? userMap.get(s.user_id) ?? s.user_id : "(Anonymous)";

      return {
        Submitted: new Date(s.created_at).toLocaleString(),
        User: email,
        Score: `${s.percent}% (${s.band})`,
        Files: uploadedFiles,
        "Joined Comm.?": s.joined_community ? "Yes" : "No",
        UploadId: s.upload_id ?? "-",
      };
    })
  );

  console.table(rows);
}

main();
