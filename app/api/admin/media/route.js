import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { blobEnabled, listForAdmin, uploadImage, deleteGalleryImage, SLOTS } from "@/lib/media";

export const runtime = "nodejs";
const TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const deny = () => NextResponse.json({ error: "Non autorisé" }, { status: 401 });
const notConfigured = () => NextResponse.json({ configured: false, error: "Stockage photos non configuré : créez un stockage Blob dans Vercel (Storage) et redéployez." }, { status: 503 });

export async function GET(req) {
  if (!(await isAdmin(req))) return deny();
  if (!blobEnabled()) return NextResponse.json({ configured: false, slots: [], gallery: [] });
  try { return NextResponse.json({ configured: true, ...(await listForAdmin()) }); }
  catch (e) { console.error("blob", e); return NextResponse.json({ configured: true, error: "Stockage photos indisponible pour le moment. Vérifiez le stockage Blob dans Vercel.", slots: [], gallery: [] }, { status: 502 }); }
}
export async function POST(req) {
  if (!(await isAdmin(req))) return deny();
  if (!blobEnabled()) return notConfigured();
  const form = await req.formData().catch(() => null);
  const file = form?.get("file"), slot = String(form?.get("slot") || "gallery");
  if (!file || typeof file.arrayBuffer !== "function") return NextResponse.json({ error: "Choisissez une photo." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Formats acceptés : JPG, PNG, WebP." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Photo trop lourde (maximum 4 Mo)." }, { status: 400 });
  if (slot !== "gallery" && !SLOTS.includes(slot)) return NextResponse.json({ error: "Emplacement inconnu." }, { status: 400 });
  let url;
  try { url = await uploadImage(slot, file, ext); }
  catch (e) { console.error("blob put", e); return NextResponse.json({ error: "Envoi impossible : stockage photos indisponible." }, { status: 502 }); }
  revalidatePath("/");
  return NextResponse.json({ url });
}
export async function DELETE(req) {
  if (!(await isAdmin(req))) return deny();
  if (!blobEnabled()) return notConfigured();
  const { url } = await req.json().catch(() => ({}));
  if (typeof url !== "string" || !(await deleteGalleryImage(url))) return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
