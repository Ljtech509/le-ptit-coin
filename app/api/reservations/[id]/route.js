import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
export async function PATCH(req, { params }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const b = await req.json().catch(() => ({})), d = {};
  if (["pending", "confirmed", "cancelled"].includes(b.status)) d.status = b.status;
  if (b.price != null) d.price = Math.min(1e9, Math.max(0, Math.floor(+b.price || 0)));
  if (b.deposit != null) d.deposit = Math.min(1e9, Math.max(0, Math.floor(+b.deposit || 0)));
  if (["cash", "moncash", "natcash"].includes(b.payMode)) d.payMode = b.payMode;
  const r = await prisma.reservation.update({ where: { id: String(params.id) }, data: d }).catch(() => null);
  if (!r) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  // Notification seulement au compte qui a fait la réservation (l'e-mail n'est pas vérifié).
  if (d.status && r.userId) {
    const L = { confirmed: "confirmée", cancelled: "annulée", pending: "en attente" };
    await prisma.notification.create({ data: { userId: r.userId, title: "Réservation " + L[d.status], body: `Votre réservation du ${r.date} est ${L[d.status]}.` } }).catch(() => {});
  }
  return NextResponse.json(r);
}
export async function DELETE(req, { params }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  await prisma.reservation.delete({ where: { id: String(params.id) } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
