import { createClient as anonymousClient } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import {
  assetField, canReviewReceipt, FILE_PREFIX, isUploadField, MAX_FILE_SIZE, validFile,
} from "@/lib/swir-files";

const bucket = "swir-files";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, noarchive",
  "Content-Security-Policy": "default-src 'none'; sandbox",
};
const missing = () => new Response(null, { status: 404, headers });
type Context = { params: Promise<{ asset: string }> };

export async function POST(request: Request, { params }: Context) {
  const fail = (error: string, status = 400) => Response.json({ error }, { status, headers });
  if ((await params).asset !== "upload") return missing();
  // Custom header requires a same-origin request. No cross-origin preflight is allowed.
  if (request.headers.get("X-SWIR-Upload") !== "1" ||
      request.headers.get("Sec-Fetch-Site") === "cross-site") return fail("Invalid request.", 403);
  if (Number(request.headers.get("content-length")) > MAX_FILE_SIZE + 65536) {
    return fail("Choose a file up to 5 MB.", 413);
  }
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return fail("Sign in again to save this file.", 401);
  const { data: profile } = await client.from("profiles").select("app_role,account_approved_at")
    .eq("user_id", user.id).single();
  if (!profile?.account_approved_at) return fail("Approved membership required.", 403);

  const body = await request.formData().catch(() => null);
  const file = body?.get("file");
  const field = body?.get("field");
  const businessId = body?.get("businessId");
  if (!isUploadField(field) || !(file instanceof File) || !(await validFile(field, file))) {
    return fail("Choose a JPEG, PNG or WebP up to 5 MB. Brochures may also be PDF.");
  }
  let owner = user.id;
  if (businessId || field === "receipt") {
    if (typeof businessId !== "string") return fail("Select a business.");
    const { data: business } = await client.from("businesses").select("owner_id").eq("id", businessId).single();
    const canEdit = field !== "receipt" && profile.app_role === "super_admin";
    if (!business?.owner_id || (business.owner_id !== user.id && !canEdit)) return missing();
    owner = business.owner_id;
  }
  // Only the server has bucket access. A staged file does not grant read access.
  const key = field + "-" + crypto.randomUUID();
  const { error } = await createAdminClient().storage.from(bucket)
    .upload(owner + "/" + key, await file.arrayBuffer(), {
      contentType: file.type, upsert: false, cacheControl: "0",
    });
  if (error) return fail("File storage is unavailable. Please try again.", 503);
  return Response.json({ url: FILE_PREFIX + key }, { headers });
}

export async function GET(_request: Request, { params }: Context) {
  const { asset } = await params;
  const url = FILE_PREFIX + asset;
  const field = assetField(url);
  if (!field) return missing();

  let businessId: string;
  if (field === "receipt") {
    const client = await createClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return missing();
    const { data: profile } = await client.from("profiles").select("app_role,account_approved_at")
      .eq("user_id", user.id).single();
    if (!profile?.account_approved_at || !canReviewReceipt(profile.app_role)) return missing();
    const { data: campaign } = await client.from("ad_campaigns").select("business_id")
      .eq("payment_proof_url", url).single();
    if (!campaign) return missing();
    businessId = campaign.business_id;
  } else {
    // Always consult the public view without caller privileges. Removed references stop resolving.
    const directory = anonymousClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data: listing } = await directory.from("public_businesses").select("id").eq(field, url).single();
    if (!listing) return missing();
    businessId = listing.id;
  }

  // The lookup, never a caller-supplied storage path, determines the owner folder.
  const admin = createAdminClient();
  const { data: listing } = await admin.from("businesses").select("owner_id").eq("id", businessId).single();
  if (!listing?.owner_id) return missing();
  const { data: file } = await admin.storage.from(bucket).download(listing.owner_id + "/" + asset);
  if (!file || !(await validFile(field, file))) return missing();
  return new Response(file, { headers: {
    ...headers, "Content-Type": file.type,
    "Content-Disposition": file.type === "application/pdf" ? 'attachment; filename="brochure.pdf"' : "inline",
  } });
}
