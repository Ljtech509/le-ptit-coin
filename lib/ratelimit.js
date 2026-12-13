import { prisma } from "./db";
import { rateLimitWith } from "./ratelimit-core";

// Compteur atomique (une seule instruction) : des requêtes parallèles ne peuvent pas dépasser la limite.
const sql = (key, secs) => prisma.$queryRaw`
  INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, now() + make_interval(secs => ${secs}))
  ON CONFLICT ("key") DO UPDATE SET
    "count"   = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
    "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN now() + make_interval(secs => ${secs}) ELSE "RateLimit"."resetAt" END
  RETURNING "count"`;

// Renvoie false quand la limite est dépassée. Si la base est injoignable, on laisse passer (le site reste utilisable).
export async function rateLimit(key, max, windowMs) {
  try {
    if (Math.random() < 0.01) prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } }).catch(() => {});
    return await rateLimitWith(sql, key, max, windowMs);
  } catch (e) { console.error("rateLimit", e); return true; }
}
export const tooMany = () => Response.json({ error: "Trop d’essais. Réessayez dans quelques minutes." }, { status: 429 });
