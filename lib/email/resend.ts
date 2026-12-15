import { Resend } from "resend";
import { createAdminClient } from "@/utils/supabase/admin";

export type EmailType = "welcome_approved" | "lead" | "access_request" | "other";

export interface SendOrQueueOptions {
  to: string | string[];
  subject: string;
  html: string;
  emailType?: EmailType;
  from?: string;
  replyTo?: string;
  bcc?: string | string[];
}

export interface SendOrQueueResult {
  success: boolean;
  status: "sent" | "queued" | "failed";
  id?: string;
  error?: string;
}

const DEFAULT_DAILY_SAFE_CAP = 95;

export function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }
  return new Resend(apiKey);
}

export function getEmailSenderConfig() {
  const fromEmail = process.env.RESEND_FROM_EMAIL || "noreply@ysmenswir-v.com";
  const fromName = process.env.RESEND_FROM_NAME || "Y's Men SWIR Victory Web";
  const replyTo = process.env.RESEND_REPLY_TO || "swir2627@gmail.com";
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "swir2627@gmail.com";

  return {
    from: `${fromName} <${fromEmail}>`,
    replyTo,
    adminEmail,
  };
}

function getDailySafeCap(): number {
  const parsed = Number(process.env.RESEND_DAILY_CAP);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DAILY_SAFE_CAP;
}

function startOfCurrentUtcDayIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)).toISOString();
}

function nextUtcResetIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 5, 0, 0)).toISOString();
}

function isQuotaOrRateError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { statusCode?: number; name?: string; message?: string };
  if (e.statusCode === 429) return true;
  const msg = `${e.name || ""} ${e.message || ""}`.toLowerCase();
  return (
    msg.includes("quota") ||
    msg.includes("daily") ||
    msg.includes("rate_limit") ||
    msg.includes("rate limit") ||
    msg.includes("too many requests")
  );
}

async function getSentCountTodayUtc(): Promise<{ count: number; tableMissing: boolean }> {
  try {
    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from("email_queue")
      .select("id", { count: "exact", head: true })
      .eq("status", "sent")
      .gte("sent_at", startOfCurrentUtcDayIso());

    if (error) {
      if (error.message?.toLowerCase().includes("email_queue") || error.code === "42P01") {
        return { count: 0, tableMissing: true };
      }
      console.error("Failed reading email_queue sent count:", error);
      return { count: 0, tableMissing: false };
    }
    return { count: count ?? 0, tableMissing: false };
  } catch (err) {
    console.error("getSentCountTodayUtc error:", err);
    return { count: 0, tableMissing: true };
  }
}

// Daily delivery limits need a status and time, never the recipient or original HTML.
const deliveryReceipt = {
  to_email: "", from_email: "", reply_to: null, bcc_email: null,
  subject: "", html: "", last_error: null,
};

export async function sendOrQueueEmail(options: SendOrQueueOptions): Promise<SendOrQueueResult> {
  const { from: defaultFrom, replyTo: defaultReplyTo } = getEmailSenderConfig();
  const toList = Array.isArray(options.to) ? options.to : [options.to];
  const toEmail = toList.join(",");
  const bccList = options.bcc ? (Array.isArray(options.bcc) ? options.bcc : [options.bcc]) : undefined;
  const bccEmail = bccList ? bccList.join(",") : null;
  const fromEmail = options.from || defaultFrom;
  const replyTo = options.replyTo || defaultReplyTo;
  const emailType = options.emailType || "other";

  const cap = getDailySafeCap();
  const { count: sentToday, tableMissing } = await getSentCountTodayUtc();

  const supabase = tableMissing ? null : createAdminClient();

  if (!tableMissing && sentToday >= cap) {
    const scheduledFor = nextUtcResetIso();
    const { data: queuedRow, error: queueErr } = await supabase!
      .from("email_queue")
      .insert({
        to_email: toEmail,
        from_email: fromEmail,
        reply_to: replyTo,
        bcc_email: bccEmail,
        subject: options.subject,
        html: options.html,
        email_type: emailType,
        status: "queued",
        scheduled_for: scheduledFor,
        last_error: `Deferred: daily cap (${cap}) reached`,
      })
      .select("id")
      .single();

    if (queueErr) {
      console.error("Failed to enqueue deferred email:", queueErr);
      return { success: false, status: "failed", error: queueErr.message };
    }

    return { success: true, status: "queued", id: queuedRow?.id };
  }

  try {
    const resend = getResendClient();
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: toList,
      replyTo,
      ...(bccList ? { bcc: bccList } : {}),
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      if (isQuotaOrRateError(error) && supabase) {
        const scheduledFor = nextUtcResetIso();
        const { data: queuedRow } = await supabase
          .from("email_queue")
          .insert({
            to_email: toEmail,
            from_email: fromEmail,
            reply_to: replyTo,
            bcc_email: bccEmail,
            subject: options.subject,
            html: options.html,
            email_type: emailType,
            status: "queued",
            attempts: 1,
            scheduled_for: scheduledFor,
            last_error: "Delivery deferred",
          })
          .select("id")
          .single();

        return { success: true, status: "queued", id: queuedRow?.id };
      }

      console.error("Resend delivery failed.");
      return { success: false, status: "failed", error: error.message };
    }

    if (supabase) {
      await supabase.from("email_queue").insert({
        ...deliveryReceipt,
        email_type: emailType,
        status: "sent",
        attempts: 1,
        resend_email_id: data?.id || null,
        sent_at: new Date().toISOString(),
      });
    }

    return { success: true, status: "sent", id: data?.id };
  } catch (err) {
    if (isQuotaOrRateError(err) && supabase) {
      const scheduledFor = nextUtcResetIso();
      const { data: queuedRow } = await supabase
        .from("email_queue")
        .insert({
          to_email: toEmail,
          from_email: fromEmail,
          reply_to: replyTo,
          bcc_email: bccEmail,
          subject: options.subject,
          html: options.html,
          email_type: emailType,
          status: "queued",
          attempts: 1,
          scheduled_for: scheduledFor,
          last_error: "Delivery deferred",
        })
        .select("id")
        .single();

      return { success: true, status: "queued", id: queuedRow?.id };
    }

    console.error("sendOrQueueEmail exception:", err);
    return {
      success: false,
      status: "failed",
      error: err instanceof Error ? err.message : "Email dispatch failed.",
    };
  }
}

export async function drainEmailQueue(): Promise<{
  sent: number;
  requeued: number;
  failed: number;
  remainingQuota: number;
}> {
  const cap = getDailySafeCap();
  const { count: sentToday, tableMissing } = await getSentCountTodayUtc();
  if (tableMissing) {
    return { sent: 0, requeued: 0, failed: 0, remainingQuota: cap };
  }

  const remainingQuota = Math.max(0, cap - sentToday);
  if (remainingQuota === 0) {
    return { sent: 0, requeued: 0, failed: 0, remainingQuota: 0 };
  }

  const supabase = createAdminClient();
  const nowIso = new Date().toISOString();

  const { data: queuedRows, error: fetchErr } = await supabase
    .from("email_queue")
    .select("*")
    .eq("status", "queued")
    .lte("scheduled_for", nowIso)
    .order("created_at", { ascending: true })
    .limit(remainingQuota);

  if (fetchErr || !queuedRows || queuedRows.length === 0) {
    if (fetchErr) console.error("Failed reading email_queue:", fetchErr);
    return { sent: 0, requeued: 0, failed: 0, remainingQuota };
  }

  // Prioritize leads & access_requests before bulk welcome emails
  const priorityRank = (t: string) => (t === "lead" ? 0 : t === "access_request" ? 1 : 2);
  queuedRows.sort((a, b) => priorityRank(a.email_type) - priorityRank(b.email_type));

  const resend = getResendClient();
  let sent = 0;
  let requeued = 0;
  let failed = 0;

  // Send in Resend batch chunks (<=100 per API call) so Cloudflare Workers'
  // 50-subrequest limit never cuts off the daily 95-email cron drain.
  const BATCH_SIZE = 100;
  for (let offset = 0; offset < queuedRows.length; offset += BATCH_SIZE) {
    const chunk = queuedRows.slice(offset, offset + BATCH_SIZE);
    const payloads = chunk.map((row) => {
      const toList = String(row.to_email)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const bccList = row.bcc_email
        ? String(row.bcc_email)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

      return {
        from: row.from_email,
        to: toList,
        replyTo: row.reply_to || undefined,
        ...(bccList ? { bcc: bccList } : {}),
        subject: row.subject,
        html: row.html,
      };
    });

    const chunkIds = chunk.map((r) => r.id);

    try {
      const { data, error } = await resend.batch.send(payloads, {
        batchValidation: "permissive",
      });

      if (error) {
        if (isQuotaOrRateError(error)) {
          await supabase
            .from("email_queue")
            .update({
              scheduled_for: nextUtcResetIso(),
              last_error: "Delivery deferred",
            })
            .in("id", chunkIds);
          requeued += chunk.length;
          break;
        }

        for (const row of chunk) {
          const nextAttempts = (row.attempts || 0) + 1;
          await supabase
            .from("email_queue")
            .update({
              status: nextAttempts >= 3 ? "failed" : "queued",
              ...(nextAttempts >= 3 ? deliveryReceipt : {}),
              attempts: nextAttempts,
              last_error: "Delivery unsuccessful",
            })
            .eq("id", row.id);
          if (nextAttempts >= 3) failed += 1;
          else requeued += 1;
        }
        continue;
      }

      const batchErrors = data?.errors ?? [];
      const errorByIndex = new Map<number, string>(
        batchErrors.map((item) => [item.index, item.message || "Send failed"])
      );
      const succeededIds: string[] = [];
      let quotaStopped = false;

      for (let i = 0; i < chunk.length; i++) {
        const row = chunk[i];
        const rowErr = errorByIndex.get(i);
        if (!rowErr) {
          succeededIds.push(row.id);
          continue;
        }

        if (rowErr.toLowerCase().includes("quota") || rowErr.toLowerCase().includes("daily")) {
          quotaStopped = true;
          await supabase
            .from("email_queue")
            .update({
              scheduled_for: nextUtcResetIso(),
              last_error: "Delivery unsuccessful",
            })
            .eq("id", row.id);
          requeued += 1;
        } else {
          const nextAttempts = (row.attempts || 0) + 1;
          await supabase
            .from("email_queue")
            .update({
              status: nextAttempts >= 3 ? "failed" : "queued",
              ...(nextAttempts >= 3 ? deliveryReceipt : {}),
              attempts: nextAttempts,
              last_error: "Delivery unsuccessful",
            })
            .eq("id", row.id);
          if (nextAttempts >= 3) failed += 1;
          else requeued += 1;
        }
      }

      if (succeededIds.length > 0) {
        const sentAt = new Date().toISOString();
        const returnedIds = data?.data ?? [];
        const singleBatchEmailId =
          batchErrors.length === 0 && returnedIds.length === 1 ? returnedIds[0]?.id ?? null : null;

        await supabase
          .from("email_queue")
          .update({
            ...deliveryReceipt,
            status: "sent",
            sent_at: sentAt,
            last_error: null,
            ...(singleBatchEmailId ? { resend_email_id: singleBatchEmailId } : {}),
          })
          .in("id", succeededIds);
        sent += succeededIds.length;
      }

      if (quotaStopped) {
        break;
      }
    } catch (err) {
      if (isQuotaOrRateError(err)) {
        await supabase
          .from("email_queue")
          .update({
            scheduled_for: nextUtcResetIso(),
            last_error: "Delivery deferred",
          })
          .in("id", chunkIds);
        requeued += chunk.length;
        break;
      }

      for (const row of chunk) {
        const nextAttempts = (row.attempts || 0) + 1;
        await supabase
          .from("email_queue")
          .update({
            status: nextAttempts >= 3 ? "failed" : "queued",
            ...(nextAttempts >= 3 ? deliveryReceipt : {}),
            attempts: nextAttempts,
            last_error: "Delivery unsuccessful",
          })
          .eq("id", row.id);
        if (nextAttempts >= 3) failed += 1;
        else requeued += 1;
      }
    }
  }

  return { sent, requeued, failed, remainingQuota: Math.max(0, remainingQuota - sent) };
}
