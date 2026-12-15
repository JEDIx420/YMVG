import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import { avatarPath } from "../lib/avatar-path.ts";
import { hasNewsletterPermission, NOTICE_VERSION, REGION_EMAIL, PRIVACY_REQUEST } from "../lib/privacy.ts";
import { registrationRequestSchema } from "../lib/validation/registration.ts";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const id = "12345678-ABCD-4242-8888-123456789ABC";
const origin = "https://test.supabase.co";

test("historical newsletter defaults are insufficient and withdrawal takes priority", () => {
  const record = {enabled: true, version: NOTICE_VERSION, changed_at: "2026-12-15T00:00:00Z"};
  assert.ok(hasNewsletterPermission(true, record));
  assert.equal(hasNewsletterPermission(true, null), false);
  assert.equal(hasNewsletterPermission(false, record), false);
  assert.equal(hasNewsletterPermission(true, {...record, enabled:false}), false);
  assert.equal(hasNewsletterPermission(true, {...record, version:"old"}), false);
});
test("old and new avatar files are scoped to this account and origin", () => {
  const base = origin + "/storage/v1/object/public/avatars/" + id + "/";
  for (const photo of ["avatar-1765000000100.jpg", "avatar-" + id + ".webp"]) {
    assert.equal(avatarPath(base+photo, id, origin), id+"/"+photo);
    assert.equal(avatarPath(base+photo, id.toLowerCase(), origin), null);
    assert.equal(avatarPath(base+photo, id, "https://other.example"), null);
  }
  assert.equal(avatarPath(base+"other.pdf",id,origin),null);
});
test("membership requires explicit permission without optional biographical details", () => {
  const application = {full_name:"Sample Applicant", email:"example@test.invalid", phone:"000000", club_id:id};
  assert.equal(registrationRequestSchema.safeParse(application).success,false);
  assert.equal(registrationRequestSchema.safeParse({...application,permission:false}).success,false);
  assert.equal(registrationRequestSchema.safeParse({...application,permission:true}).success,true);
});
test("public signup, footer, contact, directory and publication forms protect visitor choices", () => {
  const signup = read("app/signup/SignupForm.tsx");
  assert.doesNotMatch(signup,/name="(address|city|education|job_title|country)"/);
  assert.match(signup,/name="permission"/);
  for (const page of ["/privacy", "/terms"]) assert.ok(read("components/Footer.tsx").includes('href="'+page+'"'));
  assert.match(read("app/contact/page.tsx"), /PRIVACY_REQUEST/);
  assert.doesNotMatch(read("components/forms/BusinessProfileForm.tsx"), /init\.(phone|email)\b/);
  for (const op of ["addBusiness","updateBusiness"]) assert.match(read("app/actions/"+op+".ts"), /publish: z.literal\(true\)/);
  for (const file of ["app/directory/[id]/page.tsx", "app/dashboard/referrals/ReferralsClient.tsx","app/dashboard/components/MemberView.tsx"]) {
    assert.doesNotMatch(read(file), /logAnalyticsEvent|[?]ref=/);
  }
});
test("completed delivery receipts discard addresses, subject, message text and last error", () => {
  const lib = read("lib/email/resend.ts");
  assert.equal(lib.match(/\.\.\.deliveryReceipt/g)?.length,2);
  assert.equal(lib.match(/nextAttempts >= 3 [?] deliveryReceipt/g)?.length,3);
  for (const field of ["to_email", "from_email", "reply_to", "bcc_email", "subject", "html", "last_error"]) {
    assert.ok(read("supabase/migrations/030_private_directory_defaults.sql").includes("NEW."+field+" :="));
  }
});

test("privacy links point to the regional member support address", () => {
  assert.ok(PRIVACY_REQUEST.startsWith("mailto:" + REGION_EMAIL + "?"));
  assert.ok(read("lib/email/resend.ts").includes(REGION_EMAIL));
  for (const path of ["components/Footer.tsx","app/contact/page.tsx","components/RegionalNotice.tsx"]) {
    assert.ok(read(path).includes("REGION_EMAIL"));
  }
});
