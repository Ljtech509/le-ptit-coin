import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { verifyAdmin, createAdminSession } from "@/lib/auth";
import { adminEmail } from "@/lib/settings";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { hashToken, normEmail, validEmail } from "@/lib/users";
import { sendMail } from "@/lib/mail";
import { escapeHtml, clientIp } from "@/lib/security";
import { adminLimitKey } from "@/lib/admin-core";
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = normEmail(b.email);
  if (!validEmail(email)) return NextResponse.json({ error: "E-mail invalide." }, { status: 400 });

  // Accès gestion : e-mail admin + mot de passe admin (variables Vercel)
  if (b.password && email === (await adminEmail())) {
    if (!(await rateLimit(adminLimitKey(clientIp(req), email), 5, 900e3))) return tooMany();
    if (await verifyAdmin(email, b.password)) {
      const res = NextResponse.json({ admin: true });
      await createAdminSession(res);
      return res;
    }
  }
  if (!(await rateLimit("forgot:" + clientIp(req), 5, 3600e3))) return tooMany();

  // Tout autre cas : lien de réinitialisation envoyé par e-mail (si un compte existe)
  await new Promise((r) => setTimeout(r, 600));
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
    await prisma.passwordReset.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3600e3) } });
    const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const link = `${base}/compte/reinitialiser?token=${token}`;
    try {
      await sendMail({ to: email, subject: "Réinitialisation de votre mot de passe - Le P’tit Coin",
        text: `Bonjour ${user.name},\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${link}\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez ce message.`,
        html: `<p>Bonjour ${escapeHtml(user.name)},</p><p>Pour choisir un nouveau mot de passe, cliquez ici (lien valable 1 heure) :</p><p><a href="${escapeHtml(link)}">Réinitialiser mon mot de passe</a></p><p>Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.</p>` });
    } catch (e) { console.error("Envoi e-mail échoué", e); }
  }
  return NextResponse.json({ sent: true });
}
