import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { validateMessage, viewMessage, messageNotice } from "@/lib/messages-core";
import { notifyUser } from "@/lib/push";

const deny = () => NextResponse.json({ error: "Non autorisé" }, { status: 401 });
export async function GET(req, { params }) {
  if (!(await isAdmin(req))) return deny();
  const userId = String(params.userId);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, whatsapp: true } });
  if (!user) return NextResponse.json({ error: "Client introuvable." }, { status: 404 });
  const rows = await prisma.message.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, take: 300 });
  await prisma.message.updateMany({ where: { userId, fromAdmin: false, readByAdmin: false }, data: { readByAdmin: true, deliveredToAdmin: true } });
  return NextResponse.json({ user, messages: rows.map((m) => viewMessage(m, "admin")).filter(Boolean) });
}
// Réponse du bar
export async function POST(req, { params }) {
  if (!(await isAdmin(req))) return deny();
  const userId = String(params.userId);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "Client introuvable." }, { status: 404 });
  const v = validateMessage((await req.json().catch(() => ({}))).body);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  const m = await prisma.message.create({ data: { userId, fromAdmin: true, body: v.text, readByAdmin: true, deliveredToAdmin: true } });
  await prisma.notification.create({ data: { userId, ...messageNotice("", true) } }).catch(() => {});
  await notifyUser(userId, "user-message");
  return NextResponse.json({ message: viewMessage(m, "admin") });
}
