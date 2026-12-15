"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { NOTICE_VERSION } from "@/lib/privacy";

// Historical subscribed=true values were database defaults. A positive, versioned
// member choice is also required for any future newsletter. This sends no email.
export async function setNewsletterChoice(enabled: boolean) {
  if (typeof enabled !== "boolean") return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const saveChoice = async () => {
    const { error } = await supabase.auth.updateUser({ data: {
      swir_newsletter: { enabled, version: NOTICE_VERSION, changed_at: new Date().toISOString() },
    } });
    return !error;
  };

  // Withdrawal is effective even if the second operation is interrupted.
  if (!enabled && !await saveChoice()) return false;
  const { data, error } = await supabase.from("profiles")
    .update({ newsletter_subscribed: enabled }).eq("user_id", user.id).select("id").single();
  if (error || !data) return false;
  if (enabled && !await saveChoice()) return false;
  revalidatePath("/dashboard/profile");
  return true;
}
