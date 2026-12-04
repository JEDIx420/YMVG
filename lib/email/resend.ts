import { Resend } from "resend";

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
