import { test } from "node:test";
import assert from "node:assert/strict";
import { validateReservation, isHoneypot } from "../lib/validate.js";
const T = "2026-12-14";
const ok = { name: "  Marie Joseph ", whatsapp: "+509 3700 0000", date: "2026-12-20", type: "piscine", adults: "4", kids: 2, services: ["Accès piscine"], payMode: "moncash", arrive: "10:00", depart: "18:30", email: "marie@example.com" };

test("réservation valide acceptée et nettoyée", () => {
  const r = validateReservation(ok, T);
  assert.equal(r.ok, true);
  assert.equal(r.data.name, "Marie Joseph");
  assert.equal(r.data.adults, 4);
  assert.equal(r.data.payMode, "moncash");
});
test("date passée refusée", () => assert.equal(validateReservation({ ...ok, date: "2020-01-01" }, T).ok, false));
test("date mal formée refusée", () => assert.equal(validateReservation({ ...ok, date: "demain" }, T).ok, false));
test("mode de paiement inconnu refusé", () => assert.equal(validateReservation({ ...ok, payMode: "bitcoin" }, T).ok, false));
test("e-mail invalide refusé", () => assert.equal(validateReservation({ ...ok, email: "pas-un-mail" }, T).ok, false));
test("heure impossible refusée", () => assert.equal(validateReservation({ ...ok, arrive: "25:00" }, T).ok, false));
test("trop de personnes refusé", () => assert.equal(validateReservation({ ...ok, adults: 600 }, T).ok, false));
test("services inconnus ignorés", () => assert.deepEqual(validateReservation({ ...ok, services: ["Accès piscine", "<x>"] }, T).data.services, ["Accès piscine"]));
test("message d'erreur en français", () => assert.match(validateReservation({ ...ok, whatsapp: "" }, T).error, /WhatsApp/));
test("champ piège détecté", () => { assert.equal(isHoneypot({ website: "spam.com" }), true); assert.equal(isHoneypot({}), false); });
