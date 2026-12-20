import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { userIdFromReq } from "@/lib/users";
import { canDelete } from "@/lib/messages-core";

// Supprimer un message : { scope: "me" | "all" }
export async function DELETE(req, { params }) {
  const uid = userIdFromReq(req);
  if (!uid) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const { scope } = await req.json().catch(() => ({}));
  const m = await prisma.message.findUnique({ where: { id: String(params.id) } });
  if (!m || m.userId !== uid) return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
  if (!canDelete(m, "user", scope)) return NextResponse.json({ error: "Vous ne pouvez supprimer pour tous que vos propres messages." }, { status: 403 });
  await prisma.message.update({ where: { id: m.id }, data: scope === "all" ? { deletedForAll: true, body: "" } : { hiddenForUser: true } });
  return NextResponse.json({ ok: true });
}
