import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword, setUserCookie, normEmail } from "@/lib/users";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp, getSecret } from "@/lib/security";
const unavailable = () => NextResponse.json({ error: "Les comptes sont momentanément indisponibles. Réessayez plus tard ou écrivez-nous sur WhatsApp." }, { status: 503 });
export async function POST(req) {
  // Vérifie la clé des sessions AVANT de créer quoi que ce soit (sinon compte créé mais session impossible)
  try { getSecret(); } catch (e) { console.error(e.message); return unavailable(); }
  const b = await req.json().catch(() => ({}));
  if (!(await rateLimit("login:" + clientIp(req) + ":" + normEmail(b.email), 5, 900e3))) return tooMany();
  const u = await prisma.user.findUnique({ where: { email: normEmail(b.email) } });
  if (!u || !verifyPassword(String(b.password || ""), u.passwordHash)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "E-mail ou mot de passe incorrect." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  setUserCookie(res, u.id);
  return res;
}
