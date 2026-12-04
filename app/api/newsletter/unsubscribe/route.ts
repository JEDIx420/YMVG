import { NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { verifyUnsubscribeToken } from "@/lib/email/newsletterToken";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get("email") || "").trim().toLowerCase();
  const token = searchParams.get("token") || "";

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    return new NextResponse(
      "<html><body style='font-family:sans-serif;padding:40px;text-align:center'><h2>Invalid unsubscribe link</h2><p>Please contact swir2627@gmail.com if you wish to unsubscribe.</p></body></html>",
      { status: 400, headers: { "Content-Type": "text/html" } }
    );
  }

  const supabase = createAdminClient();
  await supabase
    .from("profiles")
    .update({ newsletter_subscribed: false })
    .eq("email", email);

  return new NextResponse(
    `<html><body style="font-family:sans-serif;padding:48px;text-align:center;color:#0f172a">
      <h2>You've been unsubscribed</h2>
      <p>${email} will no longer receive automated Victory Web newsletter digests.</p>
      <p><a href="https://ysmenswir-v.com" style="color:#1d4ed8">Return to Victory Web</a></p>
    </body></html>`,
    { status: 200, headers: { "Content-Type": "text/html" } }
  );
}
