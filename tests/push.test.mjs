import { test } from "node:test";
import assert from "node:assert/strict";
import { validSubscription, pushPayload } from "../lib/push-core.js";
const sub = { endpoint: "https://fcm.googleapis.com/fcm/send/abc", keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) } };
test("abonnement valide accepté", () => assert.deepEqual(validSubscription(sub), { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth }));
test("endpoint non https refusé", () => assert.equal(validSubscription({ ...sub, endpoint: "http://x.y/z" }), null));
test("clés manquantes refusées", () => assert.equal(validSubscription({ endpoint: sub.endpoint, keys: {} }), null));
test("endpoint trop long refusé", () => assert.equal(validSubscription({ ...sub, endpoint: "https://x.y/" + "a".repeat(2000) }), null));
test("notification admin : nouveau message", () => assert.deepEqual(pushPayload("admin-message", { name: "Marie" }), { title: "Nouveau message", body: "Marie vous a écrit.", url: "/admin#messages", tag: "msg" }));
test("notification admin : nouvelle réservation", () => assert.equal(pushPayload("admin-reservation", { name: "Jean", date: "2027-01-10" }).url, "/admin#all"));
test("notification client : réponse du bar", () => assert.equal(pushPayload("user-message").url, "/compte#messages"));
test("notification client : statut", () => assert.match(pushPayload("user-status", { label: "confirmée", date: "2027-01-10" }).body, /confirmée/));
import { pushSendOptions, withRole, withoutRole } from "../lib/push-core.js";
test("envoi limité dans le temps (ne bloque pas la réservation)", () => assert.ok(pushSendOptions().timeout <= 5000));
test("seuls les services de notification connus sont acceptés", () => {
  assert.equal(validSubscription({ ...sub, endpoint: "https://victime.example/hook" }), null);
  assert.ok(validSubscription({ ...sub, endpoint: "https://web.push.apple.com/abc" }));
  assert.ok(validSubscription({ ...sub, endpoint: "https://updates.push.services.mozilla.com/wpush/v2/x" }));
  assert.ok(validSubscription({ ...sub, endpoint: "https://wns2-par02p.notify.windows.com/w/?token=x" }));
});
test("un appareil peut être admin ET client sans perdre l'un des deux", () => {
  assert.deepEqual(withRole({ isAdmin: true, userId: null }, "user", "u1"), { isAdmin: true, userId: "u1" });
  assert.deepEqual(withRole({ isAdmin: false, userId: "u1" }, "admin"), { isAdmin: true, userId: "u1" });
  assert.deepEqual(withoutRole({ isAdmin: true, userId: "u1" }, "user"), { isAdmin: true, userId: null });
  assert.deepEqual(withoutRole({ isAdmin: true, userId: null }, "admin"), { isAdmin: false, userId: null });
});
