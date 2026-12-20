// Abonnement envoyé par le navigateur : https, clés présentes, tailles raisonnables
export function validSubscription(s) {
  const e = s?.endpoint, p = s?.keys?.p256dh, a = s?.keys?.auth;
  if (typeof e !== "string" || typeof p !== "string" || typeof a !== "string") return null;
  if (!e.startsWith("https://") || e.length > 1000 || p.length > 200 || a.length > 100 || !p || !a) return null;
  let host; try { host = new URL(e).hostname; } catch { return null; }
  if (!PUSH_HOSTS.some((h) => (h.startsWith(".") ? host.endsWith(h) : host === h))) return null;
  return { endpoint: e, p256dh: p, auth: a };
}
// Services de notification des navigateurs (Chrome/Android, Apple, Firefox, Edge)
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", ".push.apple.com", "updates.push.services.mozilla.com", ".notify.windows.com"];
export const pushSendOptions = () => ({ TTL: 86400, urgency: "high", timeout: 4000 });
// Un même appareil peut recevoir les notifications admin et celles d'un compte client
export const withRole = (row, role, userId) => ({ isAdmin: role === "admin" ? true : Boolean(row?.isAdmin), userId: role === "user" ? userId : row?.userId ?? null });
export const withoutRole = (row, role) => ({ isAdmin: role === "admin" ? false : Boolean(row?.isAdmin), userId: role === "user" ? null : row?.userId ?? null });
// Contenu des notifications (jamais le texte des messages)
export function pushPayload(kind, d = {}) {
  switch (kind) {
    case "admin-message": return { title: "Nouveau message", body: `${d.name || "Un client"} vous a écrit.`, url: "/admin#messages", tag: "msg" };
    case "admin-reservation": return { title: "Nouvelle réservation", body: `${d.name || "Un client"}, le ${d.date || "?"}.`, url: "/admin#all", tag: "resa" };
    case "user-message": return { title: "Le P’tit Coin vous a répondu", body: "Ouvrez vos messages pour lire la réponse.", url: "/compte#messages", tag: "msg" };
    case "user-status": return { title: "Votre réservation", body: `Votre réservation du ${d.date || "?"} est ${d.label || "mise à jour"}.`, url: "/compte#resa", tag: "resa" };
    default: return { title: "Le P’tit Coin", body: d.body || "Nouvelle notification.", url: d.url || "/", tag: "info" };
  }
}
