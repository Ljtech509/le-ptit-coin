// Compare deux relevés de non-lus : sonner seulement quand quelque chose de nouveau arrive
export function alertDiff(prev, cur) {
  const total = (cur.messages || 0) + (cur.notifications || 0);
  if (!prev) return { ring: false, newMessages: 0, total };
  const newMessages = Math.max(0, (cur.messages || 0) - (prev.messages || 0));
  const ring = newMessages > 0 || (cur.notifications || 0) > (prev.notifications || 0);
  return { ring, newMessages, total };
}
