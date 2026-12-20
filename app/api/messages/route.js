import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { userIdFromReq } from "@/lib/users";
import { validateMessage, viewMessage, messageNotice } from "@/lib/messages-core";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { notifyAdmins } from "@/lib/push";

const noAuth = () => NextResponse.json({ error: "Connectez-vous pour écrire au P’tit Coin." }, { status: 401 });
async function owner(req) {
  const id = userIdFromReq(req);
  return id && (await prisma.user.findUnique({ where: { id }, select: { id: true, name: true } }));
}
// Conversation du client connecté avec le bar
export async function GET(req) {
  const u = await owner(req);
  if (!u) return noAuth();
  const rows = await prisma.message.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" }, take: 300 });
  await prisma.message.updateMany({ where: { userId: u.id, fromAdmin: true, readByUser: false }, data: { readByUser: true, deliveredToUser: true } });
  return NextResponse.json({ messages: rows.map((m) => viewMessage(m, "user")).filter(Boolean) });
}
export async function POST(req) {
  const u = await owner(req);
  if (!u) return noAuth();
  if (!(await rateLimit("msg:" + u.id, 20, 600e3))) return tooMany();
  const v = validateMessage((await req.json().catch(() => ({}))).body);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  const m = await prisma.message.create({ data: { userId: u.id, body: v.text, readByUser: true, deliveredToUser: true } });
  await prisma.adminNotification.create({ data: { ...messageNotice(u.name, false), link: "messages:" + u.id } }).catch(() => {});
  await notifyAdmins("admin-message", { name: u.name });
  return NextResponse.json({ message: viewMessage(m, "user") });
}
