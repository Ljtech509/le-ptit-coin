import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, getSecret, safeEqual, clientIp } from "../lib/security.js";

test("escapeHtml neutralise les balises", () => {
  assert.equal(escapeHtml('<b>"x"&</b>'), "&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;");
  assert.equal(escapeHtml("<script>alert(1)</script>").includes("<"), false);
});
test("getSecret refuse l'absence de secret en production", () => {
  const env = { ...process.env };
  process.env.NODE_ENV = "production"; delete process.env.SESSION_SECRET;
  assert.throws(() => getSecret(), /SESSION_SECRET/);
  process.env.SESSION_SECRET = "court";
  assert.throws(() => getSecret(), /SESSION_SECRET/);
  process.env.SESSION_SECRET = "x".repeat(40);
  assert.equal(getSecret(), "x".repeat(40));
  Object.assign(process.env, env); if (!env.SESSION_SECRET) delete process.env.SESSION_SECRET;
});
test("safeEqual compare sans planter sur longueurs différentes", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abcd"), false);
  assert.equal(safeEqual("", undefined), false);
});
test("clientIp lit le premier x-forwarded-for", () => {
  const req = { headers: new Map([["x-forwarded-for", "1.2.3.4, 5.6.7.8"]]) };
  assert.equal(clientIp(req), "1.2.3.4");
  assert.equal(clientIp({ headers: new Map() }), "unknown");
});
