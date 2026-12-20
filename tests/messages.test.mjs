import { test } from "node:test";
import assert from "node:assert/strict";
import { validateMessage, canDelete, viewMessage } from "../lib/messages-core.js";
import { STATUSES, STATUS_LABEL } from "../lib/validate.js";
const m = (o) => ({ id: "m", fromAdmin: false, body: "Bonjour", createdAt: "2026-12-19", deletedForAll: false, hiddenForUser: false, hiddenForAdmin: false, ...o });

test("message vide refusé", () => assert.equal(validateMessage("   ").ok, false));
test("message de 2001 caractères refusé", () => assert.match(validateMessage("a".repeat(2001)).error, /2 000/));
test("texte nettoyé", () => assert.deepEqual(validateMessage("  Salut \n "), { ok: true, text: "Salut" }));
test("client ne peut pas supprimer pour tous un message du bar", () => assert.equal(canDelete(m({ fromAdmin: true }), "user", "all"), false));
test("bar peut supprimer pour tous ses messages", () => assert.equal(canDelete(m({ fromAdmin: true }), "admin", "all"), true));
test("bar ne peut pas supprimer pour tous un message du client", () => assert.equal(canDelete(m(), "admin", "all"), false));
test("« pour moi » toujours permis", () => { assert.equal(canDelete(m({ fromAdmin: true }), "user", "me"), true); assert.equal(canDelete(m(), "admin", "me"), true); });
test("message masqué pour l'utilisateur → invisible pour lui seulement", () => {
  assert.equal(viewMessage(m({ hiddenForUser: true }), "user"), null);
  assert.equal(viewMessage(m({ hiddenForUser: true }), "admin").text, "Bonjour");
});
test("supprimé pour tous → deleted, texte vide", () => assert.deepEqual(viewMessage(m({ deletedForAll: true }), "admin"), { id: "m", mine: false, text: "", deleted: true, createdAt: "2026-12-19", status: undefined }));
test("mine selon le côté", () => { assert.equal(viewMessage(m(), "user").mine, true); assert.equal(viewMessage(m(), "admin").mine, false); });
test("statut en cours de vérification", () => { assert.ok(STATUSES.includes("verifying")); assert.equal(STATUS_LABEL.verifying, "En cours de vérification"); });
import { messageNotice } from "../lib/messages-core.js";
import fs from "node:fs";
test("notification de message sans le texte (suppression pour tous respectée)", () => {
  const n = messageNotice("Marie Joseph", false);
  assert.equal(n.title, "Nouveau message");
  assert.doesNotMatch(n.body, /secret/);
  assert.match(n.body, /Marie Joseph/);
  assert.equal(messageNotice("", true).title, "Nouveau message du P’tit Coin");
});
test("import Blob unique : le site est régénéré après l'import", () => {
  const s = fs.readFileSync("lib/media.js", "utf8");
  assert.match(s, /createMany[\s\S]{0,200}revalidatePath\("\/"\)/);
});
test("coches : envoyé, reçu, lu (côté client)", () => {
  assert.equal(viewMessage(m(), "user").status, "sent");
  assert.equal(viewMessage(m({ deliveredToAdmin: true }), "user").status, "delivered");
  assert.equal(viewMessage(m({ deliveredToAdmin: true, readByAdmin: true }), "user").status, "read");
  assert.equal(viewMessage(m({ readByAdmin: true }), "user").status, "read");
});
test("coches : côté bar", () => {
  assert.equal(viewMessage(m({ fromAdmin: true, deliveredToUser: true }), "admin").status, "delivered");
  assert.equal(viewMessage(m({ fromAdmin: true }), "user").status, undefined);
});
test("coches : message du bar lu par le client", () => assert.equal(viewMessage(m({ fromAdmin: true, readByUser: true }), "admin").status, "read"));
