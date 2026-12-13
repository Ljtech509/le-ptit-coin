// Fenêtre fixe : row = { count, resetAt (ms) } ou null
export function step(row, now, max, windowMs) {
  if (!row || row.resetAt <= now) return { allowed: true, row: { count: 1, resetAt: now + windowMs } };
  const count = row.count + 1;
  return { allowed: count <= max, row: { count, resetAt: row.resetAt } };
}

// query(key, windowSeconds) exécute UNE instruction SQL atomique et renvoie [{ count }].
export async function rateLimitWith(query, key, max, windowMs) {
  const rows = await query(key, Math.ceil(windowMs / 1000));
  return Number(rows?.[0]?.count ?? 0) <= max;
}
