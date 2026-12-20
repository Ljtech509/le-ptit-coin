import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { validateReservation, isHoneypot, haitiToday } from "@/lib/validate";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";
import { userIdFromReq } from "@/lib/users";
import { notifyAdmins } from "@/lib/push";

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (isHoneypot(b)) return NextResponse.json({ id: "ok" });
  if (!(await rateLimit("resa:" + clientIp(req), 5, 3600e3))) return tooMany();
  const v = validateReservation(b, haitiToday());
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  const uid = userIdFromReq(req);
  const owner = uid && (await prisma.user.findUnique({ where: { id: uid }, select: { id: true } }));
  const r = await prisma.reservation.create({ data: { ...v.data, userId: owner ? owner.id : null } });
  await prisma.adminNotification.create({ data: { title: "Nouvelle réservation", body: `${v.data.name} — ${v.data.type}, le ${v.data.date} (${v.data.adults + v.data.kids} pers.)`, link: "reservations" } }).catch(() => {});
  await notifyAdmins("admin-reservation", { name: v.data.name, date: v.data.date });
  return NextResponse.json({ id: r.id });
}
export async function GET(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json(await prisma.reservation.findMany({ orderBy: { date: "asc" } }));
}
