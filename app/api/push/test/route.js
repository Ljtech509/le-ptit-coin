import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { notifyEndpoint } from "@/lib/push";
import { rateLimit, tooMany } from "@/lib/ratelimit";
// Notification d'essai vers cet appareil (seulement s'il est déjà abonné)
export async function POST(req) {
  const { endpoint } = await req.json().catch(() => ({}));
  if (typeof endpoint !== "string") return NextResponse.json({ error: "Appareil inconnu." }, { status: 400 });
  if (!(await rateLimit("pushtest:" + endpoint.slice(-40), 5, 600e3))) return tooMany();
  const s = await prisma.pushSubscription.findUnique({ where: { endpoint } });
  if (!s) return NextResponse.json({ error: "Activez d’abord les notifications." }, { status: 404 });
  await notifyEndpoint(endpoint, "test", { body: "Les notifications fonctionnent sur cet appareil.", url: s.isAdmin ? "/admin#notif" : "/compte#notif" });
  return NextResponse.json({ ok: true });
}
