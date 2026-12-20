import webpush from "web-push";
import { prisma } from "./db";
import { pushPayload, pushSendOptions } from "./push-core";
import { unreadAdmin, unreadUser } from "./unread";

const PUB = process.env.VAPID_PUBLIC_KEY || "", PRIV = process.env.VAPID_PRIVATE_KEY || "";
export const pushEnabled = () => Boolean(PUB && PRIV);
export const publicKey = () => PUB;
let ready = false;
function setup() {
  if (ready || !pushEnabled()) return ready;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:contact@le-ptit-coin.vercel.app", PUB, PRIV);
  return (ready = true);
}
async function sendTo(subs, payload) {
  if (!setup() || !subs.length) return;
  const body = JSON.stringify(payload);
  await Promise.all(subs.map((s) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, pushSendOptions())
    .catch(async (e) => { if (e.statusCode === 404 || e.statusCode === 410) await prisma.pushSubscription.delete({ where: { id: s.id } }).catch(() => {}); else console.error("push", e.statusCode || e.message); })));
}
// Ne lève jamais d'erreur : une notification ratée ne doit pas casser l'action principale
const total = (u) => u.messages + u.notifications;
const adminUnread = async () => total(await unreadAdmin());
const userUnread = async (userId) => total(await unreadUser(userId));
export async function notifyAdmins(kind, data) {
  try { if (pushEnabled()) await sendTo(await prisma.pushSubscription.findMany({ where: { isAdmin: true } }), { ...pushPayload(kind, data), count: await adminUnread() }); } catch (e) { console.error("push admins", e); }
}
export async function notifyUser(userId, kind, data) {
  try { if (pushEnabled() && userId) await sendTo(await prisma.pushSubscription.findMany({ where: { userId } }), { ...pushPayload(kind, data), count: await userUnread(userId) }); } catch (e) { console.error("push user", e); }
}
export async function notifyEndpoint(endpoint, kind, data) {
  try { if (pushEnabled()) await sendTo(await prisma.pushSubscription.findMany({ where: { endpoint } }), pushPayload(kind, data)); } catch (e) { console.error("push test", e); }
}
