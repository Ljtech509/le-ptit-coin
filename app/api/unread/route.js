import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { userIdFromReq } from "@/lib/users";
import { unreadAdmin, unreadUser } from "@/lib/unread";

// Non-lus de l'appareil : ?role=admin pour la gestion, sinon le compte client connecté (marque aussi « reçu »)
export async function GET(req) {
  if (new URL(req.url).searchParams.get("role") === "admin") {
    if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    const [u] = await Promise.all([unreadAdmin(), prisma.message.updateMany({ where: { fromAdmin: false, deliveredToAdmin: false }, data: { deliveredToAdmin: true } }).catch(() => {})]);
    return NextResponse.json(u);
  }
  const uid = userIdFromReq(req);
  if (!uid) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const [u] = await Promise.all([unreadUser(uid), prisma.message.updateMany({ where: { userId: uid, fromAdmin: true, deliveredToUser: false }, data: { deliveredToUser: true } }).catch(() => {})]);
  return NextResponse.json(u);
}
