export const MEDIA_FIELDS = ["logo_url", "primary_image_url", "brochure_url"] as const;
export type MediaField = typeof MEDIA_FIELDS[number];
export type UploadField = MediaField | "receipt";

export const FILE_PREFIX = "/api/swir-files/";
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function isUploadField(value: unknown): value is UploadField {
  return value === "receipt" || MEDIA_FIELDS.some(field => field === value);
}

export function assetField(url: string): UploadField | null {
  const match = /^\/api\/swir-files\/([a-z_]+)-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.exec(url);
  return match && isUploadField(match[1]) ? match[1] : null;
}

export function canReviewReceipt(role: unknown) {
  return role === "super_admin" || role === "review_admin";
}

export function acceptsFile(field: UploadField, file: Blob): boolean {
  return file.size > 0 && file.size <= MAX_FILE_SIZE &&
    (IMAGE_TYPES.includes(file.type) || (field === "brochure_url" && file.type === "application/pdf"));
}

// Check the bytes as well as the browser's content type. Never serve HTML or SVG.
export async function validFile(field: UploadField, file: Blob) {
  if (!acceptsFile(field, file)) return false;
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const starts = (...prefix: number[]) => prefix.every((b, i) => header[i] === b);
  switch (file.type) {
    case "image/jpeg": return starts(255, 216, 255);
    case "image/png": return starts(137, 80, 78, 71, 13, 10, 26, 10);
    case "image/webp": return starts(82, 73, 70, 70) && String.fromCharCode(...header.slice(8)) === "WEBP";
    case "application/pdf": return starts(37, 80, 68, 70, 45);
    default: return false;
  }
}

export async function storePrivateFile(field: UploadField, file: File, businessId?: string) {
  const data = new FormData();
  data.set("field", field);
  data.set("file", file, "upload");
  if (businessId) data.set("businessId", businessId);
  const response = await fetch(FILE_PREFIX + "upload", {
    method: "POST", body: data, headers: { "X-SWIR-Upload": "1" },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.url || assetField(result.url) !== field) {
    throw new Error(result?.error || "Could not save your file. Check your connection and try again.");
  }
  return result.url as string;
}
