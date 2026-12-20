import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { userIdFromReq } from "@/lib/users";
import { validSubscription, withRole, withoutRole } from "@/lib/push-core";
import { pushEnabled } from "@/lib/push";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";

async function who(req, role) {
  if (role === "admin") return (await isAdmin(req)) ? { ok: true } : null;
  const uid = userIdFromReq(req);
  const u = uid && (await prisma.user.findUnique({ where: { id: uid }, select: { id: true } }));
  return u ? { ok: true, userId: u.id } : null;
}
// { subscription, role: "admin" | "user" } — ajoute ce rôle à l'appareil (sans retirer l'autre)
export async function POST(req) {
  if (!pushEnabled()) return NextResponse.json({ error: "Notifications non configurées." }, { status: 503 });
  if (!(await rateLimit("pushsub:" + clientIp(req), 30, 3600e3))) return tooMany();
  const b = await req.json().catch(() => ({}));
  const sub = validSubscription(b.subscription), role = b.role === "admin" ? "admin" : "user";
  if (!sub) return NextResponse.json({ error: "Abonnement invalide." }, { status: 400 });
  const w = await who(req, role);
  if (!w) return NextResponse.json({ error: role === "admin" ? "Non autorisé" : "Connectez-vous pour activer les notifications." }, { status: 401 });
  const cur = await prisma.pushSubscription.findUnique({ where: { endpoint: sub.endpoint } });
  const data = { ...sub, ...withRole(cur, role, w.userId) };
  await prisma.pushSubscription.upsert({ where: { endpoint: sub.endpoint }, create: data, update: data });
  // 5 appareils maximum par client : les plus anciens sont retirés
  if (w.userId) {
    const extra = await prisma.pushSubscription.findMany({ where: { userId: w.userId }, orderBy: { createdAt: "desc" }, skip: 5, select: { id: true } });
    if (extra.length) await prisma.pushSubscription.deleteMany({ where: { id: { in: extra.map((x) => x.id) } } });
  }
  return NextResponse.json({ ok: true });
}
// { endpoint, role } — retire ce rôle de l'appareil ; supprime l'abonnement s'il n'en reste aucun
export async function DELETE(req) {
  const b = await req.json().catch(() => ({}));
  if (typeof b.endpoint !== "string") return NextResponse.json({ ok: true });
  const cur = await prisma.pushSubscription.findUnique({ where: { endpoint: b.endpoint } });
  if (!cur) return NextResponse.json({ ok: true });
  const next = withoutRole(cur, b.role === "admin" ? "admin" : "user");
  if (!next.isAdmin && !next.userId) await prisma.pushSubscription.delete({ where: { id: cur.id } });
  else await prisma.pushSubscription.update({ where: { id: cur.id }, data: next });
  return NextResponse.json({ ok: true, remaining: next });
}
