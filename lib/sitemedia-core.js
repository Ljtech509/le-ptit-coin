export const SPACES = ["piscine", "reunion", "anniversaire", "autre"];
export const SLOTS = ["hero", ...SPACES, "gallery"];
const local = (files, re) => files.filter((f) => re.test(f)).sort().map((f) => `/images/${encodeURIComponent(f)}`);

// rows : [{ slot, url, position }] depuis la table SiteMedia ; files : noms dans public/images
export function groupMedia(rows = [], files = []) {
  const by = (slot) => rows.filter((r) => r.slot === slot).sort((a, b) => a.position - b.position).map((r) => r.url);
  const pick = (slot, fallback) => { const u = by(slot); return u.length ? u : fallback; };
  const gLocal = local(files, /^gallery-[\w.-]+\.(jpe?g|png|webp)$/i);
  return {
    hero: pick("hero", files.includes("hero.jpg") ? ["/images/hero.jpg"] : []),
    spaces: Object.fromEntries(SPACES.map((s) => [s, pick(s, files.includes(`${s}.jpg`) ? [`/images/${s}.jpg`] : [])])),
    gallery: pick("gallery", gLocal.length ? gLocal : local(files, /^g\d+\.(jpe?g|png|webp)$/i)),
  };
}
