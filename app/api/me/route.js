import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { userIdFromReq, verifyPassword } from "@/lib/users";
import { validateProfile } from "@/lib/account-core";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";

const RES = { id: true, type: true, date: true, arrive: true, depart: true, adults: true, kids: true, services: true, price: true, deposit: true, status: true, createdAt: true };
const noAuth = () => NextResponse.json({ error: "Non connecté" }, { status: 401 });

export async function GET(req) {
  const id = userIdFromReq(req);
  const user = id && (await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, whatsapp: true, createdAt: true } }));
  if (!user) return noAuth();
  const [notifications, reservations, unreadMessages] = await Promise.all([
    prisma.notification.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.reservation.findMany({ where: { userId: id }, orderBy: { date: "desc" }, take: 50, select: RES }),
    prisma.message.count({ where: { userId: id, fromAdmin: true, readByUser: false, hiddenForUser: false, deletedForAll: false } }),
    prisma.message.updateMany({ where: { userId: id, fromAdmin: true, deliveredToUser: false }, data: { deliveredToUser: true } }).catch(() => {}),
  ]);
  return NextResponse.json({ user, notifications, reservations, unread: notifications.filter((n) => !n.read).length, unreadMessages });
}

// actions : readAll (par défaut) | read {id} | profile {name, whatsapp}
export async function PATCH(req) {
  const id = userIdFromReq(req);
  if (!id) return noAuth();
  const b = await req.json().catch(() => ({}));
  if (b.action === "read") {
    await prisma.notification.updateMany({ where: { id: String(b.id || ""), userId: id }, data: { read: true } });
    return NextResponse.json({ ok: true });
  }
  if (b.action === "profile") {
    const v = validateProfile(b);
    if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
    const user = await prisma.user.update({ where: { id }, data: v.data, select: { name: true, whatsapp: true } });
    return NextResponse.json({ ok: true, user });
  }
  await prisma.notification.updateMany({ where: { userId: id, read: false }, data: { read: true } });
  return NextResponse.json({ ok: true });
}

// Suppression du compte : mot de passe exigé. Les réservations restent pour la gestion (lien retiré).
export async function DELETE(req) {
  const id = userIdFromReq(req);
  if (!id) return noAuth();
  if (!(await rateLimit("acct:" + clientIp(req) + ":" + id, 5, 900e3))) return tooMany();
  const { password } = await req.json().catch(() => ({}));
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u || !verifyPassword(String(password || ""), u.passwordHash)) return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 400 });
  await prisma.user.delete({ where: { id } });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ptu", "", { path: "/", maxAge: 0 });
  return res;
}
