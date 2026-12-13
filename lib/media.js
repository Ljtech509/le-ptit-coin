import fs from "node:fs/promises";
import path from "node:path";
import { list, put, del } from "@vercel/blob";
import { resolveImages, SLOTS } from "./media-core";
export { SLOTS };

const LOCAL = path.join(process.cwd(), "public", "images");
export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function allBlobs() {
  if (!blobEnabled()) return [];
  const out = []; let cursor;
  do { const r = await list({ cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
  return out;
}
const localFiles = () => fs.readdir(LOCAL).catch(() => []);

export async function getSiteImages() {
  const [blobs, files] = await Promise.all([allBlobs().catch((e) => { console.error("blob list", e); return []; }), localFiles()]);
  return resolveImages(blobs, files);
}
export async function listForAdmin() {
  const blobs = await allBlobs();
  const imgs = resolveImages(blobs, await localFiles());
  const gallery = blobs.filter((b) => b.pathname.startsWith("gallery/")).map((b) => ({ id: b.url, url: b.url }));
  return { slots: SLOTS.map((s) => ({ slot: s, url: imgs[s] })), gallery };
}
export async function uploadImage(slot, file, ext) {
  const pathname = SLOTS.includes(slot) ? `site/${slot}${ext}` : `gallery/photo${ext}`;
  const old = SLOTS.includes(slot) ? (await allBlobs()).filter((b) => b.pathname.startsWith(`site/${slot}`)).map((b) => b.url) : [];
  const r = await put(pathname, file, { access: "public", addRandomSuffix: true, contentType: file.type });
  if (old.length) await del(old).catch(() => {});
  return r.url;
}
export async function deleteGalleryImage(url) {
  const b = (await allBlobs()).find((x) => x.url === url && x.pathname.startsWith("gallery/"));
  if (!b) return false;
  await del(b.url);
  return true;
}
