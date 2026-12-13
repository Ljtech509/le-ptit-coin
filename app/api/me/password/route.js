import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { userIdFromReq, verifyPassword, hashPassword } from "@/lib/users";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";

export async function POST(req) {
  const id = userIdFromReq(req);
  if (!id) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  if (!(await rateLimit("acct:" + clientIp(req) + ":" + id, 5, 900e3))) return tooMany();
  const b = await req.json().catch(() => ({}));
  const next = String(b.next || "");
  if (next.length < 8 || next.length > 200) return NextResponse.json({ error: "Nouveau mot de passe : 8 caractères minimum." }, { status: 400 });
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u || !verifyPassword(String(b.current || ""), u.passwordHash)) return NextResponse.json({ error: "Mot de passe actuel incorrect." }, { status: 400 });
  await prisma.user.update({ where: { id }, data: { passwordHash: hashPassword(next) } });
  await prisma.notification.create({ data: { userId: id, title: "Mot de passe modifié", body: "Votre mot de passe vient d’être changé." } });
  return NextResponse.json({ ok: true });
}
