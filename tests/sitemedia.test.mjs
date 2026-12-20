import { test } from "node:test";
import assert from "node:assert/strict";
import { groupMedia, SPACES } from "../lib/sitemedia-core.js";
test("sans photo en base : repli sur les photos locales", () => {
  const g = groupMedia([], ["hero.jpg", "piscine.jpg", "g2.jpg", "g1.jpg", "notes.txt"]);
  assert.deepEqual(g.hero, ["/images/hero.jpg"]);
  assert.deepEqual(g.spaces.piscine, ["/images/piscine.jpg"]);
  assert.deepEqual(g.gallery, ["/images/g1.jpg", "/images/g2.jpg"]);
});
test("photos en base triées par position, par emplacement", () => {
  const rows = [
    { slot: "hero", url: "h2", position: 2 }, { slot: "hero", url: "h1", position: 1 },
    { slot: "piscine", url: "p1", position: 1 }, { slot: "gallery", url: "g1", position: 5 },
  ];
  const g = groupMedia(rows, ["reunion.jpg"]);
  assert.deepEqual(g.hero, ["h1", "h2"]);
  assert.deepEqual(g.spaces.piscine, ["p1"]);
  assert.deepEqual(g.spaces.reunion, ["/images/reunion.jpg"]);
  assert.deepEqual(g.gallery, ["g1"]);
});
test("emplacements connus", () => assert.deepEqual(SPACES, ["piscine", "reunion", "anniversaire", "autre"]));
