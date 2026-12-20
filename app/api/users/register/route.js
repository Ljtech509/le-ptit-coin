import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setUserCookie, normEmail, validEmail } from "@/lib/users";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp, getSecret } from "@/lib/security";
const unavailable = () => NextResponse.json({ error: "Les comptes sont momentanément indisponibles. Réessayez plus tard ou écrivez-nous sur WhatsApp." }, { status: 503 });
export async function POST(req) {
  // Vérifie la clé des sessions AVANT de créer quoi que ce soit (sinon compte créé mais session impossible)
  try { getSecret(); } catch (e) { console.error(e.message); return unavailable(); }
  if (!(await rateLimit("reg:" + clientIp(req), 5, 3600e3))) return tooMany();
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim().slice(0, 80), email = normEmail(b.email), pw = String(b.password || "");
  if (!name || !validEmail(email)) return NextResponse.json({ error: "Nom ou e-mail invalide." }, { status: 400 });
  if (pw.length < 8 || pw.length > 200) return NextResponse.json({ error: "Mot de passe : 8 caractères minimum." }, { status: 400 });
  if (email === normEmail(process.env.ADMIN_EMAIL) || (await prisma.user.findUnique({ where: { email } })))
    return NextResponse.json({ error: "Un compte existe déjà avec cet e-mail." }, { status: 409 });
  const u = await prisma.user.create({ data: { name, email, passwordHash: hashPassword(pw),
    notifications: { create: { title: "Bienvenue au P’tit Coin", body: "Votre compte est créé. Vous recevrez ici les nouvelles de vos réservations." } } } });
  const res = NextResponse.json({ ok: true });
  setUserCookie(res, u.id);
  return res;
}
