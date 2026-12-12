import { createClient } from "@/lib/supabase/server";
import { getUserQuota } from "@/lib/quota";

// A small, inline usage line — split out of the old AuthBar so quota can
// sit next to a page's own heading instead of owning a whole bar; Nav now
// covers identity (avatar, email, sign out) consistently everywhere.
export async function QuotaBadge() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const quota = await getUserQuota(supabase, user.id);
  if (!quota) return null;

  return (
    <span className="text-sm text-muted-foreground">
      {quota.maxAttempts === null
        ? `${quota.usedAttempts} case studies started · unlimited`
        : `${quota.usedAttempts} of ${quota.maxAttempts} case studies used`}
    </span>
  );
}
