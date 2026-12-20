import fs from "node:fs/promises";
import path from "node:path";
import { list, del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { groupMedia, SLOTS } from "./sitemedia-core";
import { reorder } from "./photo-core";
export { SLOTS };

const LOCAL = path.join(process.cwd(), "public", "images");
// Photos fournies avec le site : connues même si le dossier n'est pas lisible au moment de l'exécution
const KNOWN = ["hero.jpg", "piscine.jpg", "reunion.jpg", "anniversaire.jpg", "autre.jpg"];
export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const localFiles = async () => [...new Set([...KNOWN, ...(await fs.readdir(LOCAL).catch(() => []))])];

// Lecture pour le site public : base de données seulement (jamais list() du Blob → pas de quota consommé)
export async function getSiteImages() {
  const rows = await prisma.siteMedia.findMany({ orderBy: { position: "asc" }, select: { slot: true, url: true, position: true } }).catch(() => []);
  return groupMedia(rows, await localFiles());
}

// Import unique des photos déjà envoyées dans le Blob avant cette version
async function importOnce() {
  if (!blobEnabled() || (await prisma.siteMedia.count()) > 0) return;
  const blobs = []; let cursor;
  do { const r = await list({ cursor, limit: 1000 }); blobs.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
  const slotOf = (p) => p.startsWith("gallery/") ? "gallery" : (p.match(/^site\/(hero|piscine|reunion|anniversaire|autre)/) || [])[1];
  const rows = blobs.map((b) => ({ slot: slotOf(b.pathname), url: b.url, pathname: b.pathname, createdAt: new Date(b.uploadedAt) }))
    .filter((r) => r.slot).sort((a, b) => a.createdAt - b.createdAt).map((r, i) => ({ ...r, position: i + 1 }));
  if (rows.length) { await prisma.siteMedia.createMany({ data: rows }); revalidatePath("/"); revalidatePath("/compte"); }
}

export async function listForAdmin() {
  await importOnce().catch((e) => console.error("import blob", e));
  const rows = await prisma.siteMedia.findMany({ orderBy: [{ slot: "asc" }, { position: "asc" }, { createdAt: "asc" }], select: { id: true, slot: true, url: true, position: true, width: true, height: true } });
  return Object.fromEntries(SLOTS.map((s) => [s, rows.filter((r) => r.slot === s)]));
}
export async function registerImage({ slot, url, pathname, width, height }) {
  const max = await prisma.siteMedia.aggregate({ where: { slot }, _max: { position: true } });
  return prisma.siteMedia.create({ data: { slot, url, pathname, width, height, position: (max._max.position || 0) + 1 } });
}
// make(slot) renvoie les nouvelles données ou null si l'adresse est refusée
export async function replaceImage(id, make) {
  const row = await prisma.siteMedia.findUnique({ where: { id } });
  if (!row) return null;
  const data = make(row.slot);
  if (!data) return "bad";
  await prisma.siteMedia.update({ where: { id }, data });
  await del(row.url).catch(() => {});
  return "ok";
}
export async function removeImage(id) {
  const row = await prisma.siteMedia.findUnique({ where: { id } });
  if (!row) return false;
  await del(row.url).catch(() => {});
  await prisma.siteMedia.delete({ where: { id } });
  return true;
}
// dir : -1 (monter) ou 1 (descendre) ; renumérote tout l'emplacement (corrige aussi d'éventuels doublons)
export async function moveImage(id, dir) {
  const row = await prisma.siteMedia.findUnique({ where: { id } });
  if (!row) return false;
  const rows = await prisma.siteMedia.findMany({ where: { slot: row.slot }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const ids = reorder(rows.map((r) => r.id), id, dir);
  await prisma.$transaction(ids.map((rid, i) => prisma.siteMedia.update({ where: { id: rid }, data: { position: i + 1 } })));
  return true;
}
