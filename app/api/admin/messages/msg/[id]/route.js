import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { canDelete } from "@/lib/messages-core";

export async function DELETE(req, { params }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { scope } = await req.json().catch(() => ({}));
  const m = await prisma.message.findUnique({ where: { id: String(params.id) } });
  if (!m) return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
  if (!canDelete(m, "admin", scope)) return NextResponse.json({ error: "Seuls vos propres messages peuvent être supprimés pour tous." }, { status: 403 });
  await prisma.message.update({ where: { id: m.id }, data: scope === "all" ? { deletedForAll: true, body: "" } : { hiddenForAdmin: true } });
  return NextResponse.json({ ok: true });
}
