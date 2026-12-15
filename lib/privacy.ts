// Same regional reply mailbox used for approved membership support (lib/email/resend.ts).
export const REGION_EMAIL = "swir2627@gmail.com";
export const PRIVACY_REQUEST = `mailto:${REGION_EMAIL}?subject=Privacy%20request%20-%20Victory%20Web`;
export const NOTICE_VERSION = "2026-12-15";

export function hasNewsletterPermission(subscribed: unknown, record: unknown): boolean {
  if (subscribed !== true || !record || typeof record !== "object") return false;
  const choice = record as Record<string, unknown>;
  return choice.enabled === true && choice.version === NOTICE_VERSION &&
    typeof choice.changed_at === "string" && Number.isFinite(Date.parse(choice.changed_at));
}
