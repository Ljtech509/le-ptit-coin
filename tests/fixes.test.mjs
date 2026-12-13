import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { rateLimitWith } from "../lib/ratelimit-core.js";
import { adminLimitKey } from "../lib/admin-core.js";
import { siteUrl } from "../lib/site-url.js";

test("accueil sans régénération chronométrée (quota Blob)", () => {
  assert.doesNotMatch(fs.readFileSync("app/page.js", "utf8"), /revalidate\s*=\s*\d+/);
});
test("limiteur : une seule requête SQL et décision sur le compteur renvoyé", async () => {
  const calls = [];
  const q = (n) => async (...a) => { calls.push(a); return [{ count: n }]; };
  assert.equal(await rateLimitWith(q(5), "k", 5, 1000), true);
  assert.equal(await rateLimitWith(q(6), "k", 5, 1000), false);
  assert.equal(calls.length, 2);
});
test("clé admin = IP + e-mail normalisé", () => {
  assert.equal(adminLimitKey("1.2.3.4", " Admin@X.ht "), "admin:1.2.3.4:admin@x.ht");
});
test("adresse du site invalide → valeur par défaut au lieu de casser le build", () => {
  assert.equal(siteUrl("le-ptit-coin.vercel.app").href, "https://le-ptit-coin.vercel.app/");
  assert.equal(siteUrl("n'importe quoi ::").href, "https://le-ptit-coin.vercel.app/");
  assert.equal(siteUrl("https://ptitcoin.ht").href, "https://ptitcoin.ht/");
});
