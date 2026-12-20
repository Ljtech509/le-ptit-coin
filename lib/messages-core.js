export const MAX_MESSAGE = 2000;
export function validateMessage(body) {
  const text = String(body ?? "").trim();
  if (!text) return { ok: false, error: "Écrivez un message." };
  if (text.length > MAX_MESSAGE) return { ok: false, error: "Message trop long (2 000 caractères maximum)." };
  return { ok: true, text };
}
// side : "user" (client) ou "admin" (le bar) ; « pour tous » seulement sur ses propres messages
export function canDelete(msg, side, scope) {
  if (scope === "me") return true;
  if (scope !== "all" || msg.deletedForAll) return false;
  return side === "admin" ? msg.fromAdmin === true : msg.fromAdmin === false;
}
export function viewMessage(msg, side) {
  if (side === "user" ? msg.hiddenForUser : msg.hiddenForAdmin) return null;
  const mine = side === "admin" ? msg.fromAdmin : !msg.fromAdmin;
  // Coches (seulement sous ses propres messages) : lu par l'autre > reçu par l'autre > envoyé
  const other = side === "admin" ? { read: msg.readByUser, got: msg.deliveredToUser } : { read: msg.readByAdmin, got: msg.deliveredToAdmin };
  const status = mine ? (other.read ? "read" : other.got ? "delivered" : "sent") : undefined;
  return { id: msg.id, mine, text: msg.deletedForAll ? "" : msg.body, deleted: !!msg.deletedForAll, createdAt: msg.createdAt, status };
}

// Texte des notifications : jamais le contenu du message (il pourrait être supprimé « pour tous »)
export function messageNotice(name, fromAdmin) {
  return fromAdmin
    ? { title: "Nouveau message du P’tit Coin", body: "Le P’tit Coin vous a répondu. Ouvrez vos messages pour lire la réponse." }
    : { title: "Nouveau message", body: `${name || "Un client"} vous a écrit.` };
}
