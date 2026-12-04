import * as React from "react";
import { NextResponse } from "next/server";
import { render } from "@react-email/render";
import { createAdminClient } from "@/utils/supabase/admin";
import { getResendClient, getEmailSenderConfig } from "@/lib/email/resend";
import { signUnsubscribeToken } from "@/lib/email/newsletterToken";
import { NewsletterEmail } from "@/components/emails/NewsletterEmail";

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();

    const [{ data: profiles }, { data: approvedRequests }, { data: businesses }] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase
        .from("registration_requests")
        .select("email, full_name, status")
        .eq("status", "approved"),
      supabase
        .from("public_businesses")
        .select("id, brand_name, category, city, tagline")
        .limit(50),
    ]);

    const recipientMap = new Map<string, string>();
    const unsubscribed = new Set<string>();

    for (const p of profiles || []) {
      const em = (p.email || "").trim().toLowerCase();
      if (!em) continue;
      if (p.newsletter_subscribed === false) {
        unsubscribed.add(em);
        continue;
      }
      recipientMap.set(em, p.full_name || "Member");
    }

    for (const r of approvedRequests || []) {
      const em = (r.email || "").trim().toLowerCase();
      if (!em || unsubscribed.has(em) || recipientMap.has(em)) continue;
      recipientMap.set(em, r.full_name || "Member");
    }

    const recipients = Array.from(recipientMap.entries());
    if (recipients.length === 0) {
      return NextResponse.json({ sent: 0, message: "No eligible recipients." });
    }

    const featured = (businesses || []).slice(0, 5);
    const totalBusinesses = (businesses || []).length;
    const resend = getResendClient();
    const { from, replyTo } = getEmailSenderConfig();

    let sentCount = 0;
    const BATCH_SIZE = 50;

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const chunk = recipients.slice(i, i + BATCH_SIZE);
      const batchPayload = await Promise.all(
        chunk.map(async ([email, name]) => {
          const token = signUnsubscribeToken(email);
          const unsubscribeUrl = `https://ysmenswir-v.com/api/newsletter/unsubscribe?email=${encodeURIComponent(
            email
          )}&token=${token}`;
          const html = await render(
            React.createElement(NewsletterEmail, {
              recipientName: name,
              businesses: featured,
              totalBusinesses,
              unsubscribeUrl,
            })
          );
          return {
            from,
            to: [email],
            replyTo,
            subject: "Victory Web Digest — Y's Men SWIR Business Directory",
            html,
          };
        })
      );

      const { error } = await resend.batch.send(batchPayload);
      if (error) {
        console.error("Newsletter batch send error:", error);
      } else {
        sentCount += chunk.length;
      }
    }

    return NextResponse.json({ sent: sentCount, totalEligible: recipients.length });
  } catch (err) {
    console.error("Newsletter cron failed:", err);
    return NextResponse.json({ error: "Newsletter dispatch failed." }, { status: 500 });
  }
}
