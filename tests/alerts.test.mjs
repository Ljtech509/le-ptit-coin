import { test } from "node:test";
import assert from "node:assert/strict";
import { alertDiff } from "../lib/alerts-core.js";
test("premier chargement : pas de son", () => assert.deepEqual(alertDiff(null, { messages: 3, notifications: 1 }), { ring: false, newMessages: 0, total: 4 }));
test("nouveau message : son", () => assert.deepEqual(alertDiff({ messages: 1, notifications: 0 }, { messages: 2, notifications: 0 }), { ring: true, newMessages: 1, total: 2 }));
test("nouvelle notification sans message : son", () => assert.equal(alertDiff({ messages: 0, notifications: 0 }, { messages: 0, notifications: 1 }).ring, true));
test("messages lus (compteur qui baisse) : pas de son", () => assert.equal(alertDiff({ messages: 3, notifications: 0 }, { messages: 0, notifications: 0 }).ring, false));
