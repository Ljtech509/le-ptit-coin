import { test } from "node:test";
import assert from "node:assert/strict";
import { isBlobUrl, sharpness, targetSize } from "../lib/photo-core.js";
test("URL du stockage Blob acceptée dans le bon dossier", () =>
  assert.equal(isBlobUrl("https://abc123.public.blob.vercel-storage.com/hero/photo-xyz.jpg", "hero"), true));
test("URL d'un autre site refusée", () => {
  assert.equal(isBlobUrl("https://evil.com/hero/photo.jpg", "hero"), false);
  assert.equal(isBlobUrl("https://abc.public.blob.vercel-storage.com.evil.com/hero/a.jpg", "hero"), false);
  assert.equal(isBlobUrl("http://abc.public.blob.vercel-storage.com/hero/a.jpg", "hero"), false);
});
test("URL du mauvais dossier refusée", () => assert.equal(isBlobUrl("https://abc.public.blob.vercel-storage.com/gallery/a.jpg", "hero"), false));
test("netteté : petite photo d'accueil = risque de flou", () => assert.equal(sharpness("hero", 800, 600), "low"));
test("netteté : grande photo d'accueil = nette", () => assert.equal(sharpness("hero", 2400, 1600), "ok"));
test("netteté : galerie 1200 px sur le grand côté = nette", () => assert.equal(sharpness("gallery", 900, 1200), "ok"));
test("netteté : taille inconnue", () => assert.equal(sharpness("gallery", null, null), "unknown"));
test("réduction à 2560 px max en gardant les proportions", () => {
  assert.deepEqual(targetSize(4000, 3000), { w: 2560, h: 1920 });
  assert.deepEqual(targetSize(1600, 1200), { w: 1600, h: 1200 });
});
import { blobHost, reorder } from "../lib/photo-core.js";
import fs from "node:fs";
test("hôte Blob déduit du jeton du projet", () => {
  assert.equal(blobHost("vercel_blob_rw_AbC123xYz_secretpart"), "abc123xyz.public.blob.vercel-storage.com");
  assert.equal(blobHost(""), null);
});
test("URL d'un autre stockage Blob refusée quand le jeton est connu", () => {
  assert.equal(isBlobUrl("https://autre999.public.blob.vercel-storage.com/hero/a.jpg", "hero", "vercel_blob_rw_abc123_s"), false);
  assert.equal(isBlobUrl("https://abc123.public.blob.vercel-storage.com/hero/a.jpg", "hero", "vercel_blob_rw_abc123_s"), true);
});
test("réordonner : monter, descendre, bords", () => {
  assert.deepEqual(reorder(["a", "b", "c"], "b", -1), ["b", "a", "c"]);
  assert.deepEqual(reorder(["a", "b", "c"], "b", 1), ["a", "c", "b"]);
  assert.deepEqual(reorder(["a", "b", "c"], "a", -1), ["a", "b", "c"]);
});
test("lien Appeler avec l'indicatif international (+)", () => {
  assert.match(fs.readFileSync("app/page.js", "utf8"), /href=\{`tel:\+\$\{TEL\}`\}/);
});
