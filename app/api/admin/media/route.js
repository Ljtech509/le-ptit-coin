import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { blobEnabled, listForAdmin, registerImage, replaceImage, removeImage, moveImage, SLOTS } from "@/lib/media";
import { isBlobUrl } from "@/lib/photo-core";

export const runtime = "nodejs";
const deny = () => NextResponse.json({ error: "Non autorisé" }, { status: 401 });
const fail = (e, msg) => { console.error("media", e); return NextResponse.json({ error: msg }, { status: 502 }); };
const refresh = () => { revalidatePath("/"); revalidatePath("/compte"); };
const dim = (n) => (Number.isInteger(n) && n > 0 && n < 20000 ? n : null);

export async function GET(req) {
  if (!(await isAdmin(req))) return deny();
  try { return NextResponse.json({ configured: blobEnabled(), slots: await listForAdmin() }); }
  catch (e) { return fail(e, "Photos indisponibles pour le moment."); }
}
// Enregistre une photo envoyée directement au stockage : { slot, url, pathname, width, height } ; { refresh: true } pour régénérer le site
export async function POST(req) {
  if (!(await isAdmin(req))) return deny();
  const b = await req.json().catch(() => ({}));
  if (b.refresh) { refresh(); return NextResponse.json({ ok: true }); }
  const slot = String(b.slot || "");
  if (!SLOTS.includes(slot)) return NextResponse.json({ error: "Emplacement inconnu." }, { status: 400 });
  if (!isBlobUrl(b.url, slot)) return NextResponse.json({ error: "Adresse de photo refusée." }, { status: 400 });
  try { const row = await registerImage({ slot, url: b.url, pathname: new URL(b.url).pathname.slice(1), width: dim(b.width), height: dim(b.height) }); return NextResponse.json({ ok: true, id: row.id }); }
  catch (e) { return fail(e, "Enregistrement impossible."); }
}
export async function DELETE(req) {
  if (!(await isAdmin(req))) return deny();
  const { id } = await req.json().catch(() => ({}));
  if (!(await removeImage(String(id || "")).catch(() => false))) return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  refresh();
  return NextResponse.json({ ok: true });
}
// { id, dir } pour déplacer ; { id, url, width, height } pour remplacer en gardant la place
export async function PATCH(req) {
  if (!(await isAdmin(req))) return deny();
  const b = await req.json().catch(() => ({}));
  const id = String(b.id || "");
  if (b.url) {
    const r = await replaceImage(id, (slot) => isBlobUrl(b.url, slot) ? { url: b.url, pathname: new URL(b.url).pathname.slice(1), width: dim(b.width), height: dim(b.height) } : null).catch(() => "err");
    if (r === "bad") return NextResponse.json({ error: "Adresse de photo refusée." }, { status: 400 });
    if (!r || r === "err") return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
    refresh(); return NextResponse.json({ ok: true });
  }
  if (!(await moveImage(id, b.dir < 0 ? -1 : 1).catch(() => false))) return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  refresh();
  return NextResponse.json({ ok: true });
}
