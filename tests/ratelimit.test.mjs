import { test } from "node:test";
import assert from "node:assert/strict";
import { step } from "../lib/ratelimit-core.js";
test("5 essais autorisés puis blocage, puis nouvelle fenêtre", () => {
  let row = null; const now = 1000, W = 60000;
  for (let i = 0; i < 5; i++) { const r = step(row, now, 5, W); assert.equal(r.allowed, true); row = r.row; }
  assert.equal(step(row, now, 5, W).allowed, false);
  assert.equal(step(row, now + W + 1, 5, W).allowed, true);
});
