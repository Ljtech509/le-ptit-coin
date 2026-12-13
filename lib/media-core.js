export const SLOTS = ["hero", "piscine", "reunion", "anniversaire", "autre"];
const IMG = /\.(jpe?g|png|webp)$/i;
const newest = (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();

// blobs : liste Vercel Blob ; files : noms dans public/images
export function resolveImages(blobs = [], files = []) {
  const out = {};
  for (const s of SLOTS) {
    const re = new RegExp(`^site/${s}(-[\\w]+)?\\.(jpe?g|png|webp)$`, "i");
    const b = blobs.filter((x) => re.test(x.pathname)).sort(newest)[0];
    out[s] = b ? b.url : `/images/${s}.jpg`;
  }
  const g = blobs.filter((x) => x.pathname.startsWith("gallery/") && IMG.test(x.pathname))
    .sort(newest).map((x) => x.url);
  const local = (re) => files.filter((f) => re.test(f)).sort().map((f) => `/images/${encodeURIComponent(f)}`);
  out.gallery = g.length ? g : (local(/^gallery-[\w.-]+\.(jpe?g|png|webp)$/i).length ? local(/^gallery-[\w.-]+\.(jpe?g|png|webp)$/i) : local(/^g\d+\.(jpe?g|png|webp)$/i));
  return out;
}
