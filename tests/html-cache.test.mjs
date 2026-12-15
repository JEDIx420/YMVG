import { test } from "node:test";
import assert from "node:assert/strict";
import { preserveHtml } from "../lib/html-cache.ts";

test("regional HTML opts out of rewriting without changing private cache rules, cookies or body", async () => {
  const page = new Response("<p>Private</p>", {
    status: 403, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-cache, no-store" },
  });
  page.headers.append("Set-Cookie", "one=fixture; HttpOnly");
  page.headers.append("Set-Cookie", "two=fixture; HttpOnly");
  const result = preserveHtml(page);
  assert.equal(result.headers.get("Cache-Control"), "private, no-cache, no-store, no-transform");
  assert.equal(result.status, 403);
  assert.deepEqual(result.headers.getSetCookie(), page.headers.getSetCookie());
  assert.equal(preserveHtml(result), result);
  assert.equal(await result.text(), "<p>Private</p>");
});

test("other content stays untouched and missing HTML directives never imply public caching", () => {
  for (const type of ["application/json","text/x-component","image/png","application/pdf"]) {
    const res = new Response("", { headers: {"Content-Type":type} });
    assert.equal(preserveHtml(res), res);
  }
  const html = new Response("", { headers: { "Content-Type":"text/html" } });
  assert.equal(preserveHtml(html).headers.get("Cache-Control"), "no-transform");
});
