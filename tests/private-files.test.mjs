import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { assetField, FILE_PREFIX, MAX_FILE_SIZE, validFile } from "../lib/swir-files.ts";

// Load the actual handlers with in-memory clients. No account, network or production data.
const member = { id: "synthetic-member" };
const state = { user: member, approved: true, role: "member", listed: null, campaign: null };
const objects = new Map();
function query(table) {
  const filters = {};
  return {
    select() { return this; },
    eq(field, value) { filters[field] = value; return this; },
    async single() {
      if (table === "profiles") return { data: {
        app_role: state.role, account_approved_at: state.approved ? "fixture" : null,
      }};
      if (table === "businesses") return { data: { owner_id: filters.id === "biz" ? member.id : "other" } };
      if (table === "public_businesses") {
        const match = state.listed && filters[assetField(state.listed)] === state.listed;
        return { data: match ? { id: "biz" } : null };
      }
      if (table === "ad_campaigns") {
        return { data: filters.payment_proof_url === state.campaign ? { business_id: "biz" } : null };
      }
      throw new Error("Unexpected table");
    },
  };
}
const client = {
  auth: { async getUser() { return { data: { user: state.user } }; } },
  from: query,
  storage: { from(bucket) {
    assert.equal(bucket, "swir-files");
    return {
      async upload(key, contents, options) {
        assert.equal(options.upsert, false);
        objects.set(key, new Blob([contents], { type: options.contentType }));
        return { error: null };
      },
      async download(key) { return { data: objects.get(key) }; },
    };
  }},
};
globalThis.swirFixtureClient = client;
const fake = "data:text/javascript," + encodeURIComponent(
  "export const createClient = () => globalThis.swirFixtureClient; export const createAdminClient = createClient;"
);
const hooks = registerHooks({resolve(name, ctx, next) {
  if (name === "@/lib/swir-files") return { url: new URL("../lib/swir-files.ts", import.meta.url).href, shortCircuit: true };
  if (["@supabase/supabase-js", "@/utils/supabase/admin", "@/utils/supabase/server"].includes(name)) {
    return { url: fake, shortCircuit: true };
  }
  return next(name, ctx);
}});
const { POST, GET } = await import("../app/api/swir-files/[asset]/route.ts");
hooks.deregister();
const png = new File([Uint8Array.from([137,80,78,71,13,10,26,10])], "sample.png", { type: "image/png" });
async function upload(field, businessId) {
  const form = new FormData();
  form.set("file", png);
  form.set("field", field);
  if (businessId) form.set("businessId", businessId);
  return POST(new Request("https://test.invalid" + FILE_PREFIX + "upload", {
    method: "POST", headers: { "X-SWIR-Upload": "1" }, body: form,
  }), { params: Promise.resolve({asset:"upload"}) });
}
const read = url => GET(new Request("https://test.invalid" + url), {
  params: Promise.resolve({asset:url.slice(FILE_PREFIX.length)}),
});

test("selection only makes a local preview, with upload under the approved submit branch", () => {
  const s = readFileSync(new URL("../components/forms/BusinessProfileForm.tsx", import.meta.url), "utf8");
  assert.match(s, /URL\.createObjectURL/);
  assert.match(s, /URL\.revokeObjectURL/);
  assert.doesNotMatch(s, /getPublicUrl|\.storage/);
  assert.doesNotMatch(s.split("const onSubmit =")[0], /storePrivateFile\(/);
  assert.match(s, /if \(!approved \|\| isSubmitting\) return;[\s\S]+await storePrivateFile/);
  assert.match(s, /if \(draft === null\) media\[field\] = null/);
});
test("only supported files and fields pass", async () => {
  const pdf = new Blob(["%PDF-1.4"], {type:"application/pdf"});
  assert(await validFile("brochure_url", pdf));
  assert(!await validFile("receipt",pdf));
  assert(!await validFile("logo_url",new Blob(["hello"],{type:"image/png"})));
  assert(!await validFile("logo_url",new Blob([new ArrayBuffer(MAX_FILE_SIZE+1)],{type:"image/png"})));
  assert.equal(assetField("/api/swir-files/no-such-kind"), null);
});
test("anonymous, unapproved and wrong-business requests cannot stage files", async () => {
  state.user = null;
  assert.equal((await upload("logo_url")).status,401);
  state.user = member; state.approved = false;
  assert.equal((await upload("logo_url")).status,403);
  state.approved = true;
  assert.equal((await upload("primary_image_url","not-my-business")).status,404);
  assert.equal(objects.size,0);
});
test("draft stays private until published and removing the reference immediately blocks reads", async () => {
  for (const field of ["logo_url","primary_image_url","brochure_url"]) {
    const saved = await upload(field);
    assert.equal(saved.status,200);
    const {url} = await saved.json();
    assert.equal(assetField(url),field);
    assert.equal((await read(url)).status,404);
    state.listed = url;
    const shown = await read(url);
    assert.equal(shown.status,200);
    assert.match(shown.headers.get("Cache-Control"), /no-store/);
    state.listed = null;
    assert.equal((await read(url)).status,404);
  }
});
test("receipt access needs a campaign, authentication and an approved reviewer role", async () => {
  const {url} = await (await upload("receipt","biz")).json();
  state.role = "review_admin";
  assert.equal((await read(url)).status,404);
  state.campaign = url; state.user = null;
  assert.equal((await read(url)).status,404);
  state.user = member;
  for (const role of ["member","business_owner","review_admin","super_admin"]) {
    state.role = role;
    assert.equal((await read(url)).status,role.endsWith("_admin") ? 200 : 404);
  }
  state.approved = false;
  assert.equal((await read(url)).status,404);
});
