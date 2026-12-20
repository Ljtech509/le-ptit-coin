import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { isAdmin, verifyAdmin, revokeOtherAdmins } from "@/lib/auth";
import { getAdminRow, adminEmail } from "@/lib/settings";
import { contactFrom, validateContact } from "@/lib/settings-core";
import { hashPassword, validEmail } from "@/lib/users";
import { rateLimit, tooMany } from "@/lib/ratelimit";
import { clientIp } from "@/lib/security";

const deny = () => NextResponse.json({ error: "Non autorisé" }, { status: 401 });
const bad = (error) => NextResponse.json({ error }, { status: 400 });
const save = (data) => prisma.adminSetting.upsert({ where: { id: "main" }, create: { id: "main", ...data }, update: data });

export async function GET(req) {
  if (!(await isAdmin(req))) return deny();
  const row = await getAdminRow();
  const c = contactFrom(row);
  return NextResponse.json({ email: await adminEmail(), whatsapp: c.wa, phone: row?.phone ?? "", passwordInBase: Boolean(row?.passwordHash),
    secretOk: (process.env.SESSION_SECRET || "").length >= 32, pushOk: Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY), blobOk: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}

// action : email | password | contact | logoutOthers
export async function PATCH(req) {
  if (!(await isAdmin(req))) return deny();
  const b = await req.json().catch(() => ({}));
  if (b.action === "contact") {
    const v = validateContact(b);
    if (!v.ok) return bad(v.error);
    await save(v.data);
    revalidatePath("/"); revalidatePath("/compte");
    return NextResponse.json({ ok: true, ...v.data });
  }
  if (b.action === "logoutOthers") { await revokeOtherAdmins(req); return NextResponse.json({ ok: true }); }
  // Les changements d'identifiants exigent le mot de passe actuel
  if (!(await rateLimit("adminset:" + clientIp(req), 5, 900e3))) return tooMany();
  const current = await adminEmail();
  if (!(await verifyAdmin(current, b.current))) return bad("Mot de passe actuel incorrect.");
  if (b.action === "email") {
    const email = String(b.email || "").trim().toLowerCase();
    if (!validEmail(email) || email.length > 160) return bad("Adresse e-mail invalide.");
    await save({ email });
    return NextResponse.json({ ok: true, email });
  }
  if (b.action === "password") {
    const next = String(b.next || "");
    if (next.length < 8 || next.length > 200) return bad("Nouveau mot de passe : 8 caractères minimum.");
    await save({ passwordHash: hashPassword(next) });
    await revokeOtherAdmins(req);
    return NextResponse.json({ ok: true });
  }
  return bad("Action inconnue.");
}
