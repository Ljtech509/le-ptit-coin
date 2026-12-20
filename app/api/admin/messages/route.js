import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

// Liste des conversations (une par client), la plus récente en premier
export async function GET(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const last = await prisma.message.groupBy({ by: ["userId"], _max: { createdAt: true }, orderBy: { _max: { createdAt: "desc" } }, take: 200 });
  const ids = last.map((l) => l.userId);
  const [users, unread, lastMsgs] = await Promise.all([
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true, whatsapp: true } }),
    prisma.message.groupBy({ by: ["userId"], where: { userId: { in: ids }, fromAdmin: false, readByAdmin: false, hiddenForAdmin: false, deletedForAll: false }, _count: { _all: true } }),
    prisma.message.findMany({ where: { userId: { in: ids }, hiddenForAdmin: false }, orderBy: { createdAt: "desc" }, distinct: ["userId"], select: { userId: true, body: true, fromAdmin: true, deletedForAll: true, createdAt: true } }),
  ]);
  const U = Object.fromEntries(users.map((u) => [u.id, u])), N = Object.fromEntries(unread.map((x) => [x.userId, x._count._all])), M = Object.fromEntries(lastMsgs.map((m) => [m.userId, m]));
  const conversations = ids.filter((id) => U[id]).map((id) => ({ user: U[id], unread: N[id] || 0,
    last: M[id] ? { text: M[id].deletedForAll ? "Message supprimé" : M[id].body.slice(0, 90), fromAdmin: M[id].fromAdmin, createdAt: M[id].createdAt } : null }));
  return NextResponse.json({ conversations });
}
