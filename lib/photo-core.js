// Photo envoyée par le navigateur : seulement depuis le stockage Blob, dans le dossier de l'emplacement
// Hôte du stockage de CE projet, déduit du jeton (vercel_blob_rw_<id>_<secret>)
export function blobHost(token = "") {
  const id = String(token).split("_")[3];
  return id && /^[a-z0-9]+$/i.test(id) ? `${id.toLowerCase()}.public.blob.vercel-storage.com` : null;
}
export function isBlobUrl(url, slot, token = typeof process !== "undefined" ? process.env.BLOB_READ_WRITE_TOKEN : "") {
  try {
    const u = new URL(url), host = blobHost(token);
    const okHost = host ? u.hostname === host : /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/i.test(u.hostname);
    return u.protocol === "https:" && okHost && u.pathname.startsWith(`/${slot}/`);
  } catch { return false; }
}
// Nouvel ordre après avoir monté (-1) ou descendu (1) une photo
export function reorder(ids, id, dir) {
  const i = ids.indexOf(id), j = i + dir, out = [...ids];
  if (i < 0 || j < 0 || j >= ids.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
export function sharpness(slot, w, h) {
  if (!w || !h) return "unknown";
  return slot === "hero" ? (w >= 1600 ? "ok" : "low") : (Math.max(w, h) >= 1200 ? "ok" : "low");
}
export function targetSize(w, h, max = 2560) {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * k), h: Math.round(h * k) };
}
