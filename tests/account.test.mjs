import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfile, notifKind, money, initials } from "../lib/account-core.js";
test("profil : nom obligatoire", () => assert.equal(validateProfile({ name: "  ", whatsapp: "" }).ok, false));
test("profil : WhatsApp trop court refusé", () => assert.match(validateProfile({ name: "Ana", whatsapp: "123" }).error, /WhatsApp/));
test("profil : WhatsApp vide accepté", () => assert.deepEqual(validateProfile({ name: " Ana ", whatsapp: "" }), { ok: true, data: { name: "Ana", whatsapp: null } }));
test("type de notification", () => {
  assert.equal(notifKind("Réservation confirmée"), "ok");
  assert.equal(notifKind("Réservation annulée"), "bad");
  assert.equal(notifKind("Bienvenue au P’tit Coin"), "info");
});
test("montants", () => assert.deepEqual(money({ price: 5000, deposit: 2000 }), { price: 5000, deposit: 2000, balance: 3000 }));
test("reste à payer jamais négatif", () => assert.equal(money({ price: 1000, deposit: 2000 }).balance, 0));
test("initiales", () => { assert.equal(initials("paklinho louis jean"), "PL"); assert.equal(initials("Ana"), "A"); assert.equal(initials(""), "?"); });
