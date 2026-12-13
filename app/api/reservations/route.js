import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { validateReservation, isHoneypot, haitiToday } from "@/lib/validate";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (isHoneypot(b)) return NextResponse.json({ id: "ok" });
  if (!(await rateLimit("resa:" + clientIp(req), 5, 3600e3))) return tooMany();
  const v = validateReservation(b, haitiToday());
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  const r = await prisma.reservation.create({ data: v.data });
  return NextResponse.json({ id: r.id });
}
export async function GET(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json(await prisma.reservation.findMany({ orderBy: { date: "asc" } }));
}
