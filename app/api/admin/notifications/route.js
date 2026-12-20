import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

const deny = () => NextResponse.json({ error: "Non autorisé" }, { status: 401 });
export async function GET(req) {
  if (!(await isAdmin(req))) return deny();
  const [items, unreadMessages] = await Promise.all([
    prisma.adminNotification.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.message.count({ where: { fromAdmin: false, readByAdmin: false, hiddenForAdmin: false, deletedForAll: false } }),
    prisma.message.updateMany({ where: { fromAdmin: false, deliveredToAdmin: false }, data: { deliveredToAdmin: true } }).catch(() => {}),
  ]);
  return NextResponse.json({ items, unread: items.filter((n) => !n.read).length, unreadMessages });
}
// { id } pour une notification, sinon tout marquer comme lu ; DELETE { id } pour supprimer
export async function PATCH(req) {
  if (!(await isAdmin(req))) return deny();
  const { id } = await req.json().catch(() => ({}));
  await prisma.adminNotification.updateMany({ where: id ? { id: String(id) } : { read: false }, data: { read: true } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(req) {
  if (!(await isAdmin(req))) return deny();
  const { id } = await req.json().catch(() => ({}));
  await prisma.adminNotification.deleteMany({ where: { id: String(id || "") } });
  return NextResponse.json({ ok: true });
}
