import { test } from "node:test";
import assert from "node:assert/strict";
import { effectiveAdmin, validateContact, contactFrom } from "../lib/settings-core.js";
const env = { ADMIN_EMAIL: "Boss@Coin.ht", ADMIN_PASSWORD: "ancien-mdp-123", NEXT_PUBLIC_WHATSAPP: "+509 3700-0000", NEXT_PUBLIC_PHONE: "" };

test("sans réglage en base : e-mail et mot de passe de Vercel", () =>
  assert.deepEqual(effectiveAdmin(null, env), { email: "boss@coin.ht", passwordHash: null, plainPassword: "ancien-mdp-123" }));
test("réglage en base prioritaire (e-mail changé, mot de passe haché)", () =>
  assert.deepEqual(effectiveAdmin({ email: "Nouveau@Coin.ht", passwordHash: "salt:hash" }, env), { email: "nouveau@coin.ht", passwordHash: "salt:hash", plainPassword: null }));
test("e-mail en base seulement : mot de passe de Vercel conservé", () =>
  assert.deepEqual(effectiveAdmin({ email: "x@y.ht", passwordHash: null }, env), { email: "x@y.ht", passwordHash: null, plainPassword: "ancien-mdp-123" }));
test("WhatsApp trop court refusé", () => assert.match(validateContact({ whatsapp: "1234", phone: "" }).error, /WhatsApp/));
test("WhatsApp vide accepté (boutons masqués)", () => assert.deepEqual(validateContact({ whatsapp: " ", phone: "" }), { ok: true, data: { whatsapp: "", phone: "" } }));
test("numéros nettoyés", () => assert.deepEqual(validateContact({ whatsapp: "+509 37 00-00 00", phone: "(509) 2222 3333" }).data, { whatsapp: "50937000000", phone: "+50922223333".slice(1) }));
test("contact : base prioritaire, sinon Vercel", () => {
  assert.deepEqual(contactFrom(null, env), { wa: "50937000000", tel: "50937000000" });
  assert.deepEqual(contactFrom({ whatsapp: "50944444444", phone: "50922222222" }, env), { wa: "50944444444", tel: "50922222222" });
  assert.deepEqual(contactFrom({ whatsapp: "", phone: "" }, env), { wa: "", tel: "" });
});
