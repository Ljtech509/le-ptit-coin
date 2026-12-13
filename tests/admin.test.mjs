import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAdminCredentials, tokenFromReq } from "../lib/admin-core.js";
const env = { ADMIN_EMAIL: "Admin@Coin.ht", ADMIN_PASSWORD: "motdepasse-solide" };
test("identifiants admin corrects acceptés (e-mail insensible à la casse)", () =>
  assert.equal(checkAdminCredentials(" admin@coin.ht ", "motdepasse-solide", env), true));
test("mauvais mot de passe refusé", () => assert.equal(checkAdminCredentials("admin@coin.ht", "x", env), false));
test("sans e-mail refusé", () => assert.equal(checkAdminCredentials("", "motdepasse-solide", env), false));
test("admin non configuré refusé", () => assert.equal(checkAdminCredentials("", "", {}), false));
test("jeton lu depuis Bearer ou cookie", () => {
  const h = (o) => ({ get: (k) => o[k.toLowerCase()] ?? null });
  assert.equal(tokenFromReq({ headers: h({ authorization: "Bearer abc" }), cookies: { get: () => undefined } }), "abc");
  assert.equal(tokenFromReq({ headers: h({}), cookies: { get: (n) => n === "ptc" ? { value: "def" } : undefined } }), "def");
  assert.equal(tokenFromReq({ headers: h({}), cookies: { get: () => undefined } }), "");
});
