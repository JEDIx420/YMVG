/**
 * Helpers to detect placeholder or incomplete member profile fields
 * (e.g. bulk-imported members whose roster lacked a mobile number).
 */

export function isMissingPhone(phone?: string | null): boolean {
  if (!phone) return true;
  const trimmed = phone.trim();
  if (trimmed.length < 5) return true;
  if (trimmed.toLowerCase() === "not provided") return true;
  // Require at least 5 digits so placeholder tokens like "-91" don't count as valid numbers
  return trimmed.replace(/\D/g, "").length < 5;
}

export function sanitizePhoneInput(phone?: string | null): string {
  return isMissingPhone(phone) ? "" : (phone || "").trim();
}
