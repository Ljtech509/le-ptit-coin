import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { userIdFromReq } from "@/lib/users";

// Appelé par le téléphone quand une notification de message arrive : passe les messages à « reçu » (✓✓ gris)
export async function POST(req) {
  const uid = userIdFromReq(req);
  if (uid) await prisma.message.updateMany({ where: { userId: uid, fromAdmin: true, deliveredToUser: false }, data: { deliveredToUser: true } }).catch(() => {});
  if (await isAdmin(req)) await prisma.message.updateMany({ where: { fromAdmin: false, deliveredToAdmin: false }, data: { deliveredToAdmin: true } }).catch(() => {});
  return NextResponse.json({ ok: true });
}
