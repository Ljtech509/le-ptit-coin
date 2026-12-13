import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveImages } from "../lib/media-core.js";
test("sans blob : images locales", () => {
  const r = resolveImages([], ["hero.jpg", "g2.jpg", "g1.jpg", "notes.txt"]);
  assert.equal(r.hero, "/images/hero.jpg");
  assert.deepEqual(r.gallery, ["/images/g1.jpg", "/images/g2.jpg"]);
});
test("blob remplace les photos de section et fournit la galerie", () => {
  const blobs = [
    { pathname: "site/hero.jpg", url: "https://b.vercel-storage.com/site/hero-x.jpg", uploadedAt: "2026-12-01" },
    { pathname: "gallery/b.jpg", url: "https://b/g/b.jpg", uploadedAt: "2026-12-02" },
    { pathname: "gallery/a.jpg", url: "https://b/g/a.jpg", uploadedAt: "2026-12-03" },
  ];
  const r = resolveImages(blobs, ["hero.jpg", "piscine.jpg", "gallery-1.jpg"]);
  assert.equal(r.hero, "https://b.vercel-storage.com/site/hero-x.jpg");
  assert.equal(r.piscine, "/images/piscine.jpg");
  assert.deepEqual(r.gallery, ["https://b/g/a.jpg", "https://b/g/b.jpg"]);
});
test("galerie locale gallery-* prioritaire sur g*", () =>
  assert.deepEqual(resolveImages([], ["g1.jpg", "gallery-1.jpg"]).gallery, ["/images/gallery-1.jpg"]));
test("photo de section avec suffixe aléatoire : la plus récente gagne", () => {
  const blobs = [
    { pathname: "site/piscine-aaa.jpg", url: "old", uploadedAt: "2026-12-01" },
    { pathname: "site/piscine-bbb.jpg", url: "new", uploadedAt: "2026-12-05" },
  ];
  assert.equal(resolveImages(blobs, []).piscine, "new");
});
test("dates de type Date triées chronologiquement", () => {
  const blobs = [
    { pathname: "gallery/x.jpg", url: "dec", uploadedAt: new Date("2026-12-01") },
    { pathname: "gallery/y.jpg", url: "fev", uploadedAt: new Date("2026-02-01") },
  ];
  assert.deepEqual(resolveImages(blobs, []).gallery, ["dec", "fev"]);
});
